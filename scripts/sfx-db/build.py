"""Construye la DB de SFX de Master Motion (correr en la máquina con GPU con el venv de earshot).

  python scripts/sfx-db/build.py ~/estudio-motion-datos/sfx/db

1. Renderiza los 252 sonidos del banco de earshot (MIT, hechos en código) a WAV 48 kHz y los pasa a OGG.
2. Suma los efectos CC0 que ya estaban en studio/public/sfx (Kenney y opengameart).
3. Mide cada archivo (duración, pico de muestra, loudness momentáneo máximo) y escribe index.json con
   roles, categoría, descripción, momento del pico, nota y licencia.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf

out = Path(sys.argv[1])
repo = Path(__file__).resolve().parents[2]
wav_dir, ogg_dir = out / "wav", out / "ogg"
wav_dir.mkdir(parents=True, exist_ok=True)
ogg_dir.mkdir(parents=True, exist_ok=True)

bank = json.loads(subprocess.check_output(["earshot", "sfx", "list", "--json"], stderr=subprocess.DEVNULL))
meter = pyln.Meter(48000, block_size=0.1)

# Roles del estudio (kb/12 §5) a partir de los "kinds" de earshot.
ROLE_MAP = {
    "click": "click", "tick": "tick", "tick.crisp": "tick", "pop": "pop", "land": "land", "land.light": "land",
    "bell": "bell", "hit": "hit", "drop": "hit", "snap": "snap", "riser": "riser", "whoosh.short": "whoosh.short",
    "whoosh.long": "whoosh.long", "swell": "riser", "glitch": "glitch", "key": "key", "key.space": "key",
    "text": "tick", "tock": "click", "notify": "bell", "sting": "hit",
}


def measure(path: Path) -> dict:
    data, sr = sf.read(path, always_2d=True)
    mono = data.mean(axis=1)
    peak = float(np.max(np.abs(mono))) or 1e-9
    try:
        if sr != 48000:
            raise ValueError
        loud = float(meter.integrated_loudness(mono)) if len(mono) > sr * 0.4 else None
    except Exception:
        loud = None
    return {
        "dur_s": round(len(mono) / sr, 3),
        "peak_dbfs": round(20 * np.log10(peak), 1),
        "lufs_i": None if loud is None or not np.isfinite(loud) else round(loud, 1),
    }


entries = []
for s in bank["sounds"]:
    sid = s["id"]
    wav = wav_dir / f"{sid.replace('/', '__')}.wav"
    ogg = ogg_dir / sid.split("/")[0] / f"{'__'.join(sid.split('/')[1:])}.ogg"
    ogg.parent.mkdir(parents=True, exist_ok=True)
    if not wav.exists():
        subprocess.run(["earshot", "sfx", "render", sid, "-o", str(wav), "--sr", "48000"], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not ogg.exists():
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-c:a", "libvorbis", "-q:a", "5", str(ogg)],
                       check=True)
    roles = sorted({ROLE_MAP.get(k, k) for k in s.get("kinds", [])})
    entries.append({
        "id": f"earshot/{sid}",
        "file": f"sfx-db/{ogg.relative_to(ogg_dir).as_posix()}",
        "category": s["category"],
        "roles": roles,
        "desc": s.get("notes", ""),
        "peak_s": s.get("peak_s"),
        "onset_s": s.get("onset_s"),
        "attack_ms": s.get("attack_ms"),
        "brightness_hz": s.get("centroid_hz"),
        "note": ((s.get("knobs") or {}).get("pitch") or {}).get("note"),
        "knobs": {k: v for k, v in (s.get("knobs") or {}).items() if k in ("dur", "apex")},
        "source": "earshot (Leonxlnx/earshot @ 4ac3d2a), sonido generado en código",
        "license": "MIT",
        **measure(wav),
    })
    print("ok", sid, flush=True)

# Efectos CC0 que ya estaban en el repo.
CC0_ROLES = {"impact": ["hit"], "interface": ["click", "tick"], "ui": ["click", "pop"], "keyboard": ["key"], "casino": ["pop", "bell"]}
legacy = repo / "studio/public/sfx"
for f in sorted(legacy.rglob("*.ogg")) + sorted(legacy.rglob("*.wav")):
    cat = f.relative_to(legacy).parts[0]
    entries.append({
        "id": f"cc0/{f.relative_to(legacy).with_suffix('').as_posix()}",
        "file": f"sfx/{f.relative_to(legacy).as_posix()}",
        "category": cat,
        "roles": CC0_ROLES.get(cat, []),
        "desc": f"{cat} (librería CC0 heredada de motion-architect)",
        "source": "Kenney / opengameart (third_party/NOTICES.md)",
        "license": "CC0",
        **measure(f),
    })

index = {
    "version": 1,
    "built": subprocess.check_output(["date", "-Iseconds"]).decode().strip(),
    "count": len(entries),
    "roles": sorted({r for e in entries for r in e["roles"]}),
    "sounds": entries,
}
(out / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1))
print(f"DB lista: {len(entries)} sonidos")
