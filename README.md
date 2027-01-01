# Resecret

Juego de deducción lógica para una persona, en español y para el navegador. Hay que descubrir un código secreto de tres valores del 1 al 6 usando tarjetas perforadas.

## Cómo se juega

1. Elige tres tarjetas, una de cada color: Luna, Ola y Rayo. Al apilarlas, un solo agujero atraviesa las tres.
2. Ponlas sobre una ficha tocando su letra. Por el agujero verás ✓ si tu código cumple la regla de esa ficha o ✗ si no la cumple.
3. Cada ficha muestra varias preguntas de sí o no, pero solo comprueba una de ellas. Averigua cuál.
4. Con las mismas tarjetas puedes hacer hasta tres comprobaciones por ronda.
5. Da la solución cuando la tengas. Dispones de tres intentos.

Las reglas de todas las fichas juntas dejan un único código, y ninguna ficha sobra.

## Qué incluye

- Tres niveles: fácil (4 fichas), media (5) y difícil (6).
- 52 familias de fichas en seis categorías: valor, orden, sumas, recuentos, pasos y relaciones. En un reto no se repite categoría.
- Reto del día y códigos como `M-K7P2Q`, para que varias personas jueguen el mismo reto.
- Partida guiada para aprender y ayuda con ejemplos en cada ficha.
- Un rival: ganas si igualas o mejoras a la máquina sin pistas. Cuenta la racha de victorias.
- Pistas razonadas y notas.
- La partida y el marcador se guardan solo en el navegador.

## Usarlo

Abre `index.html` en un navegador. No hay que instalar ni compilar nada. La letra se carga de Google Fonts; sin conexión se usa una del sistema.

## Archivos

- `index.html`: interfaz.
- `motor.js`: fichas, generador de retos, pistas y rival automático.
- `tests/`: pruebas del motor. Se ejecutan con `node --test tests/*.test.js` (Node 18 o posterior).

## Origen

Resecret es un juego original, con reglas de fichas, símbolos, diseño y generador propios. Pertenece al género de los juegos de deducción con tarjetas perforadas, que popularizó el juego de mesa *Turing Machine*. No está relacionado con sus autores ni con su editorial, y no utiliza sus materiales.
