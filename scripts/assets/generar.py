#!/usr/bin/env python3
"""Genera ilustraciones, objetos sueltos y texturas de una pieza con ComfyUI, todas con el mismo estilo.

    python3 scripts/assets/generar.py --style ejemplos/style.json --assets ejemplos/assets.json

Entrada:
  style.json   dirección de arte de la pieza (ver README.md): prompt de estilo, paleta, referencia opcional,
               negativo y modelo.
  assets.json  lista de assets: id, descripcion, tipo (objeto | fondo | textura | boceto), tamano [ancho, alto] y
               semilla opcional. También puede venir dentro de style.json en la clave "assets".

Salida: studio/public/assets/<pieza>/<id>.png y manifest.json (id, archivo, prompt, negativo, semilla, modelo,
pasos, cfg, tamaño) para regenerar exactamente lo mismo. La semilla es fija por asset: si no se da, sale del
nombre de la pieza y del id.

No instala nada: usa los modelos que ya están en ComfyUI y falla con un mensaje claro si falta alguno.
Política de kb/12: nunca texto ni cifras dentro de la imagen (el texto lo pone Remotion).
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comun import (  # noqa: E402
    PUBLIC,
    ErrorComfy,
    comfy_ejecutar,
    comfy_json,
    comfy_opciones,
    comfy_subir,
    comfy_tiene_entrada,
    escribir_json,
    leer_json,
    semilla_de,
)

# Siempre se excluye, diga lo que diga el style.json.
NEGATIVO_FIJO = (
    "text, letters, words, numbers, digits, typography, captions, labels, signage, logo, watermark, signature, "
    "handwriting, UI text, subtitles"
)
# Con cfg 1 el negativo no actúa, así que la exclusión también va siempre en positivo.
SIN_TEXTO = "No text, no letters, no numbers, no logos anywhere in the image; every surface, screen and label is blank."

ENCUADRE = {
    "objeto": (
        "A single isolated object, centered, the whole object inside the frame with clear margin on all sides, "
        "on a plain flat uniform {fondo} background, no floor, no cast shadow on the background, no other objects."
    ),
    "fondo": "Full-frame background scene, no main subject in the center, calm areas left empty for overlays.",
    "textura": "Full-frame flat seamless surface texture, evenly lit, no objects, no perspective, no vignette.",
    # Viñeta de storyboard: el cuadro completo con el sujeto donde lo pide la descripción (references/storyboard.md).
    "boceto": "Full-frame storyboard panel showing the whole composition exactly as described, clear staging and silhouettes, generous empty space where overlays will go.",
}

# Perfiles de los modelos que ya están en la máquina con GPU (flujos zimage_api.json y flux2klein_api.json del stack).
MODELOS = {
    "zimage": {
        "nombre": "Z-Image Turbo (int8)",
        "unet": "z_image_turbo_int8_convrot.safetensors",
        "clip": "qwen_3_4b_fp8_mixed.safetensors",
        "clip_tipo": "lumina2",
        "vae": "ae.safetensors",
        "pasos": 8,
        # Medido 2026-11-10: con cfg 1 el negativo no actúa y salen cifras (esfera de reloj) y derivas a foto;
        # con cfg 2 no. Con cfg 3 aparecen marcos y sobresaturación.
        "cfg": 2.0,
        "referencia": False,
    },
    "klein": {
        "nombre": "FLUX.2 klein 4B (fp8)",
        "unet": "flux-2-klein-4b-fp8.safetensors",
        "clip": "qwen_3_4b_fp8_mixed.safetensors",
        "clip_tipo": "flux2",
        "vae": "flux2-vae.safetensors",
        "pasos": 4,
        "cfg": 1.0,
        "referencia": True,
    },
}


def componer_prompt(estilo: dict, asset: dict) -> tuple[str, str]:
    tipo = asset.get("tipo", "objeto")
    if tipo not in ENCUADRE:
        raise SystemExit(f"Asset {asset.get('id')}: tipo '{tipo}' no existe (objeto | fondo | textura | boceto)")
    paleta = ", ".join(c["nombre"] for c in estilo.get("paleta", []) if c.get("nombre"))
    partes = [
        asset["descripcion"].strip().rstrip(".") + ".",
        estilo["prompt_estilo"].strip().rstrip(".") + ".",
        f"Limited color palette: {paleta}." if paleta else "",
        ENCUADRE[tipo].format(fondo=estilo.get("fondo_recorte", "light gray")),
        SIN_TEXTO,
    ]
    negativo = ", ".join(x for x in [NEGATIVO_FIJO, estilo.get("negativo", "").strip()] if x)
    return " ".join(p for p in partes if p), negativo


def grafo(perfil: dict, prompt: str, negativo: str, semilla: int, ancho: int, alto: int, pasos: int, cfg: float,
          referencia: str | None) -> dict:
    g = {
        "unet": {"class_type": "UNETLoader", "inputs": {"unet_name": perfil["unet"], "weight_dtype": "default"}},
        "clip": {"class_type": "CLIPLoader", "inputs": {"clip_name": perfil["clip"], "type": perfil["clip_tipo"], "device": "default"}},
        "vae": {"class_type": "VAELoader", "inputs": {"vae_name": perfil["vae"]}},
        "pos": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["clip", 0], "text": prompt}},
        "dec": {"class_type": "VAEDecode", "inputs": {"samples": ["muestra", 0], "vae": ["vae", 0]}},
        "out": {"class_type": "SaveImage", "inputs": {"images": ["dec", 0], "filename_prefix": "master-motion/asset"}},
    }
    # Con cfg 1 el muestreador ignora el negativo: se pone a cero, como en los flujos del servidor.
    if cfg > 1:
        g["neg"] = {"class_type": "CLIPTextEncode", "inputs": {"clip": ["clip", 0], "text": negativo}}
    else:
        g["neg"] = {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["pos", 0]}}
    pos, neg = ["pos", 0], ["neg", 0]

    if perfil["clip_tipo"] == "flux2":
        if referencia:
            escala = {"image": ["ref", 0], "upscale_method": "lanczos", "megapixels": 1.0}
            if comfy_tiene_entrada("ImageScaleToTotalPixels", "resolution_steps"):
                escala["resolution_steps"] = 16
            g["ref"] = {"class_type": "LoadImage", "inputs": {"image": referencia}}
            g["ref_esc"] = {"class_type": "ImageScaleToTotalPixels", "inputs": escala}
            g["ref_lat"] = {"class_type": "VAEEncode", "inputs": {"pixels": ["ref_esc", 0], "vae": ["vae", 0]}}
            g["pos_ref"] = {"class_type": "ReferenceLatent", "inputs": {"conditioning": pos, "latent": ["ref_lat", 0]}}
            g["neg_ref"] = {"class_type": "ReferenceLatent", "inputs": {"conditioning": neg, "latent": ["ref_lat", 0]}}
            pos, neg = ["pos_ref", 0], ["neg_ref", 0]
        g["lat"] = {"class_type": "EmptyFlux2LatentImage", "inputs": {"width": ancho, "height": alto, "batch_size": 1}}
        g["guia"] = {"class_type": "CFGGuider", "inputs": {"model": ["unet", 0], "positive": pos, "negative": neg, "cfg": cfg}}
        g["samp"] = {"class_type": "KSamplerSelect", "inputs": {"sampler_name": "euler"}}
        g["sig"] = {"class_type": "Flux2Scheduler", "inputs": {"steps": pasos, "width": ancho, "height": alto}}
        g["ruido"] = {"class_type": "RandomNoise", "inputs": {"noise_seed": semilla}}
        g["muestra"] = {
            "class_type": "SamplerCustomAdvanced",
            "inputs": {"noise": ["ruido", 0], "guider": ["guia", 0], "sampler": ["samp", 0], "sigmas": ["sig", 0], "latent_image": ["lat", 0]},
        }
    else:
        g["lat"] = {"class_type": "EmptySD3LatentImage", "inputs": {"width": ancho, "height": alto, "batch_size": 1}}
        g["flujo"] = {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["unet", 0], "shift": 3}}
        g["muestra"] = {
            "class_type": "KSampler",
            "inputs": {
                "model": ["flujo", 0], "positive": pos, "negative": neg, "latent_image": ["lat", 0], "seed": semilla,
                "steps": pasos, "cfg": cfg, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1,
            },
        }
    return g


def comprobar_modelos(perfil: dict) -> None:
    faltan = [
        f"{etq}: {perfil[k]}"
        for etq, nodo, entrada, k in (("modelo", "UNETLoader", "unet_name", "unet"), ("codificador de texto", "CLIPLoader", "clip_name", "clip"), ("VAE", "VAELoader", "vae_name", "vae"))
        if perfil[k] not in comfy_opciones(nodo, entrada)
    ]
    if faltan:
        raise SystemExit("Faltan modelos en ComfyUI (no se instala nada sin OK; ver PENDIENTE-INSTALAR.md):\n  " + "\n  ".join(faltan))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--style", required=True, type=Path, help="style.json de la pieza")
    ap.add_argument("--assets", type=Path, help="lista de assets (si no viene dentro del style.json)")
    ap.add_argument("--pieza", help="nombre de la carpeta de salida (por defecto, 'pieza' del style.json)")
    ap.add_argument("--salida", type=Path, help="carpeta de salida (por defecto studio/public/assets/<pieza>)")
    ap.add_argument("--solo", help="ids separados por coma")
    ap.add_argument("--forzar", action="store_true", help="regenera aunque el archivo exista")
    ap.add_argument("--dry-run", action="store_true", help="muestra prompts y semillas sin llamar a ComfyUI")
    a = ap.parse_args()

    estilo = leer_json(a.style)
    lista = leer_json(a.assets) if a.assets else estilo.get("assets")
    lista = lista.get("assets", lista) if isinstance(lista, dict) else lista
    if not lista:
        raise SystemExit("No hay assets: pasa --assets o agrega la clave 'assets' al style.json")
    pieza = a.pieza or estilo.get("pieza")
    if not pieza:
        raise SystemExit("Falta el nombre de la pieza (--pieza o 'pieza' en el style.json)")
    salida = a.salida or PUBLIC / "assets" / pieza
    solo = set(a.solo.split(",")) if a.solo else None

    ref_ruta = estilo.get("referencia") or None
    if ref_ruta:
        ref_ruta = (a.style.parent / ref_ruta).resolve() if not Path(ref_ruta).is_absolute() else Path(ref_ruta)
        if not ref_ruta.exists():
            raise SystemExit(f"No existe la imagen de referencia: {ref_ruta}")
    clave = estilo.get("modelo", "auto")
    if clave == "auto":
        clave = "klein" if ref_ruta else "zimage"
    if clave not in MODELOS:
        raise SystemExit(f"Modelo '{clave}' desconocido. Opciones: auto, {', '.join(MODELOS)}")
    perfil = MODELOS[clave]
    if ref_ruta and not perfil["referencia"]:
        raise SystemExit(f"{perfil['nombre']} no acepta imagen de referencia: usa \"modelo\": \"klein\" o quita 'referencia'")
    pasos, cfg = int(estilo.get("pasos", perfil["pasos"])), float(estilo.get("cfg", perfil["cfg"]))

    version, ref_comfy, ref_hash = None, None, None
    if not a.dry_run:
        comprobar_modelos(perfil)
        version = comfy_json("/system_stats")["system"].get("comfyui_version")
        if ref_ruta:
            ref_comfy = comfy_subir(ref_ruta)
    if ref_ruta:
        ref_hash = hashlib.sha256(ref_ruta.read_bytes()).hexdigest()[:16]

    salida.mkdir(parents=True, exist_ok=True)
    ruta_manifest = salida / "manifest.json"
    manifest = leer_json(ruta_manifest) if ruta_manifest.exists() else {"pieza": pieza, "assets": []}
    por_id = {e["id"]: e for e in manifest["assets"]}
    manifest.update(pieza=pieza, estilo={k: estilo.get(k) for k in ("prompt_estilo", "paleta", "negativo", "fondo_recorte")})

    ids = [x["id"] for x in lista]
    if len(ids) != len(set(ids)):
        raise SystemExit("Hay ids repetidos en la lista de assets")
    for asset in lista:
        if solo and asset["id"] not in solo:
            continue
        ancho, alto = (int(round(v / 16)) * 16 for v in asset.get("tamano", [1024, 1024]))
        semilla = int(asset.get("semilla", semilla_de(pieza, asset["id"])))
        prompt, negativo = componer_prompt(estilo, asset)
        archivo = salida / f"{asset['id']}.png"
        if a.dry_run:
            print(f"\n[{asset['id']}] {clave} · {ancho}x{alto} · semilla {semilla} · pasos {pasos} · cfg {cfg}\n  + {prompt}\n  - {negativo}")
            continue
        previo = por_id.get(asset["id"])
        igual = previo and (previo["prompt"], previo["negativo"], previo["semilla"], previo["modelo"]["clave"], previo["pasos"], previo["cfg"]) == (
            prompt, negativo, semilla, clave, pasos, cfg)
        if archivo.exists() and igual and not a.forzar:
            print(f"= {asset['id']}: ya existe con el mismo prompt, semilla y ajustes (usa --forzar para rehacer)")
            continue
        print(f"> {asset['id']}: {perfil['nombre']} {ancho}x{alto} semilla {semilla} …", flush=True)
        try:
            imagen = comfy_ejecutar(grafo(perfil, prompt, negativo, semilla, ancho, alto, pasos, cfg, ref_comfy))[0]
        except ErrorComfy as e:
            raise SystemExit(f"{asset['id']}: {e}")
        archivo.write_bytes(imagen)
        por_id[asset["id"]] = {
            "id": asset["id"],
            "tipo": asset.get("tipo", "objeto"),
            "archivo": archivo.name,
            "descripcion": asset["descripcion"],
            "prompt": prompt,
            "negativo": negativo,
            "negativo_activo": cfg > 1,
            "semilla": semilla,
            "modelo": {"clave": clave, "nombre": perfil["nombre"], "unet": perfil["unet"], "clip": perfil["clip"], "vae": perfil["vae"]},
            "pasos": pasos,
            "cfg": cfg,
            "tamano": [ancho, alto],
            "referencia_sha256": ref_hash,
            "comfyui": version,
            "fecha": datetime.date.today().isoformat(),
        }
        manifest["assets"] = [por_id[i] for i in dict.fromkeys([*[e["id"] for e in manifest["assets"]], *ids]) if i in por_id]
        escribir_json(ruta_manifest, manifest)
        print(f"  {archivo}")
    if not a.dry_run:
        print(f"manifest: {ruta_manifest}")


if __name__ == "__main__":
    main()
