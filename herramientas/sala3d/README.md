# Sala de control en 3D

Programas que crean las fotos de la sala y los vídeos de las cámaras de Resecret. **El juego no los necesita**: usa directamente los archivos ya hechos de la carpeta `sala/`. Solo hacen falta para cambiar o añadir algo.

## Preparación

Hacen falta Linux, Node 18 o posterior y Python 3.11. Blender se instala como paquete de Python.

```bash
cd herramientas/sala3d
python3.11 -m venv venv
venv/bin/pip install -r requirements.txt
npm install
npx playwright install chromium
```

## Uso

```bash
RAPIDO=1 ./hacer.sh   # prueba pequeña, para comprobar que todo funciona
./hacer.sh            # calidad final: unos 35 minutos con 4 núcleos
```

El resultado queda en `salida/`. Revísalo y copia los archivos `.webp`, `.webm` y `.mp4` a la carpeta `sala/` del juego.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `texturas.js` | Mapa, radar, gráficos, servidores y teclados |
| `escenarios.py` | Pasillo, garaje, muelle y almacén, sin personas |
| `personas.py` | Cuerpo, ropa, postura y forma de andar |
| `camaras.py` | Quién aparece en cada cámara y qué hace |
| `montaje.py` | Une los fotogramas en vídeos |
| `sala.py` | La sala de control y sus luces |
| `revela.py` | Suma las luces de cada nivel (`f`, `m` y `d`) y da el acabado de cada foto. El juego apila las tres |
| `base.py` | Piezas comunes |

## Cambios habituales

- **Otra acción o persona en una cámara:** función `escena` de `camaras.py`. Para que el vídeo enlace sin salto, cada persona debe entrar y salir del plano, o repetir su gesto un número entero de veces en 10 segundos.
- **Acercar o mover una cámara:** la línea `cam[0]=` de `camaras.py` (posición, punto al que mira y zoom).
- **Más o menos luz en un acceso:** su apartado en `sala.py`, numerado del 1 al 24 (1 a 6, fácil; 7 a 18, medio; 19 a 23, difícil; 24, sala completa).
- **Si mueves los monitores o la cámara de la sala:** copia las medidas de `salida/monitores.txt` a `MONITOR`, en `sala.js`, y revisa allí `ZONAS`.

El mapamundi usa datos de Natural Earth (dominio público), a través del paquete `world-atlas`.
