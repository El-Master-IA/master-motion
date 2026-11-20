#!/usr/bin/env bash
# Prepara el estudio en esta máquina y dice cómo dejarlo disponible en cualquier sesión de Claude Code.
#
#   bash scripts/instalar.sh
#
# 1. Revisa lo que hace falta: Node 22 o más nuevo, ffmpeg y Python 3.
# 2. Instala las dependencias de studio/ (npm install) si faltan.
# 3. Comprueba que el catálogo se puede leer (node scripts/catalogo.mjs --check).
# 4. Imprime los dos pasos que quedan: la variable MASTER_MOTION_HOME y el alta del plugin en Claude Code,
#    desde el repo de GitHub (la carpeta local como origen falla en Windows: copia node_modules y worktrees).
# No instala nada del sistema ni toca la configuración de Claude Code: eso lo decide la persona.
set -uo pipefail
raiz=$(cd "$(dirname "$0")/.." && pwd)
cd "$raiz"
faltan=0

revisar() { # nombre, comando de versión, nota
  if command -v "$1" >/dev/null 2>&1; then
    echo "ok    $1 · $($2 2>&1 | head -1)"
  else
    echo "FALTA $1 · $3"
    faltan=1
  fi
}
revisar node "node --version" "instala Node 22 o más nuevo"
revisar ffmpeg "ffmpeg -version" "hace falta para hojas de fotogramas y master"
if command -v python3 >/dev/null 2>&1; then revisar python3 "python3 --version" ""; else revisar python "python --version" "hace falta para medir renders y armar el sonido"; fi

if command -v node >/dev/null 2>&1; then
  mayor=$(node -p 'process.versions.node.split(".")[0]')
  [ "$mayor" -ge 22 ] || { echo "FALTA node 22 o más nuevo (hay $mayor)"; faltan=1; }
fi
[ "$faltan" -eq 0 ] || { echo; echo "Instala lo que falta y vuelve a correr este script."; exit 1; }

if [ ! -d studio/node_modules/remotion ]; then
  echo "instalando dependencias de studio/ …"
  (cd studio && npm install) || { echo "FALLA npm install en studio/"; exit 1; }
else
  echo "ok    dependencias de studio/"
fi

node scripts/catalogo.mjs --check || echo "aviso: el catálogo no está al día; corre: node scripts/catalogo.mjs"

# Origen del plugin: el repo de GitHub de donde salió esta carpeta (dueño/nombre).
repo=$(git remote get-url origin 2>/dev/null | sed -E 's#^(git@github\.com:|https://github\.com/)##; s#\.git$##')
case "$repo" in */*) ;; *) repo="AlexanderKast/master-motion" ;; esac

cat <<FIN

Listo en: $raiz

Para usarlo desde cualquier sesión de Claude Code faltan dos pasos, una sola vez:

1. Decirle a las sesiones dónde está el estudio (agrega esta línea a tu ~/.bashrc o a las variables de entorno):

     export MASTER_MOTION_HOME="$raiz"

   Sin la variable también funciona si la carpeta es ~/estudio-motion o /srv/data/repos/master-motion.

2. Dar de alta el plugin desde GitHub. En esta terminal:

     claude plugin marketplace add $repo
     claude plugin install master-motion@master-motion

   (Dentro de una sesión de Claude Code son los mismos comandos escritos como /plugin ...)
   No uses esta carpeta como origen: Claude Code la copia entera, con node_modules y .claude/worktrees,
   y en Windows falla con "EPERM ... symlink".

   El plugin se actualiza desde main en GitHub. Después de cambiar un comando, una skill o un agente:
     1. sube "version" en .claude-plugin/plugin.json y marketplace.json (sin eso dice "ya está al día")
     2. git push
     3. claude plugin marketplace update master-motion
        claude plugin update master-motion@master-motion

Después, en una sesión nueva y en cualquier carpeta: /mm-catalogo  ·  /mm-plantilla  ·  /master-motion
FIN
