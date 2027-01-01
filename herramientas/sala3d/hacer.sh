#!/bin/bash
# Crea todas las imágenes y vídeos en salida/. Con RAPIDO=1 hace una prueba pequeña y de poca calidad.
set -e
cd "$(dirname "$0")"
PY=${PY:-venv/bin/python}
if [ -n "$RAPIDO" ]; then A_CAM=112; export MUESTRAS=1; A_SALA=180; M_SALA=2; M_HOLO=2; else A_CAM=560; export MUESTRAS=24; A_SALA=1080; M_SALA=150; M_HOLO=60; fi
rm -rf c2 p4 p5 f4 salida; mkdir -p c2 p4 p5 f4 salida
echo '1/5 Pantallas'; node texturas.js
echo '2/5 Cámaras'; ids=()
for c in 1 2 3 4; do "$PY" camaras.py "$PWD" $c 'range(0,50)' c2 $A_CAM > c2/$c.log 2>&1 & ids+=($!); done
for i in "${ids[@]}"; do wait "$i"; done
echo '3/5 Vídeos'; "$PY" montaje.py salida
echo '4/5 Sala'; "$PY" sala.py "$PWD" $A_SALA $M_SALA "$PWD/p4" > p4/sala.log 2>&1; "$PY" sala.py "$PWD" $A_SALA $M_HOLO "$PWD/p5" holo > p5/sala.log 2>&1
grep -h '^CAMARA' p4/sala.log > salida/monitores.txt; cp p5/g20_* p4/
echo '5/5 Revelado'; "$PY" revela.py p4 f4 $A_SALA > f4/revela.log 2>&1
"$PY" -c "
import glob, os
from PIL import Image
for f in glob.glob('f4/*.png'): Image.open(f).save('salida/'+os.path.basename(f)[:-4]+'.webp', quality=82, method=6)"
echo "Listo: $(ls salida | wc -l) archivos en salida/"
