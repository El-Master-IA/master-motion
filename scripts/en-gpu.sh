#!/usr/bin/env bash
# Corre un comando del estudio donde esté la GPU.
#
#   bash scripts/en-gpu.sh 'node scripts/catalogo.mjs --miniaturas'
#
# Sin configurar nada, corre en este equipo. Si tienes otra máquina con GPU, define MASTER_MOTION_HOST=usuario@servidor y
# el comando viaja por ssh a la carpeta del estudio en esa máquina (~/estudio-motion, o la de MASTER_MOTION_HOME_REMOTO).
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
if [ -n "${MASTER_MOTION_HOST:-}" ]; then
  carpeta="${MASTER_MOTION_HOME_REMOTO:-estudio-motion}"
  exec ssh "$MASTER_MOTION_HOST" "cd '$carpeta' && $*"
fi
cd "$(dirname "$0")/.."
exec bash -c "$*"
