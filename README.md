# Resecret

Juego de deducción lógica para una persona, en español y para el navegador. Has recibido una misión: entrar en el sistema. Cada acceso está protegido por un código secreto de tres valores del 1 al 6, que se descubre con tarjetas de acceso perforadas.

![Sala de control con todos los accesos abiertos](sala/final.webp)

## Cómo se juega

1. Elige tres tarjetas de acceso, una de cada color: Luna, Ola y Rayo. Al apilarlas, un solo agujero atraviesa las tres.
2. Envíalas a un comando tocando su letra. Por el agujero verás ✓ si tu código cumple la regla de ese comando o ✗ si no la cumple.
3. Cada comando muestra varias preguntas de sí o no, pero solo comprueba una de ellas. Averigua cuál.
4. Con las mismas tarjetas puedes hacer hasta tres comprobaciones por ronda.
5. Da la solución cuando la tengas. Dispones de tres intentos.

Las reglas de todos los comandos juntas dejan un único código, y ningún comando sobra.

## Qué incluye

- Una sola misión que no termina: cada reto resuelto abre un acceso y va iluminando la sala de control.
- Cuatro cámaras de vigilancia con escenas en movimiento, entre las recompensas de nivel medio.
- Logros y calendario semanal del reto de hoy.
- Tres niveles: fácil (4 comandos), medio (5) y difícil (6).
- 52 familias de comandos en seis categorías: valor, orden, sumas, recuentos, pasos y relaciones. En un reto no se repite categoría.
- Reto del día y códigos como `M-K7P2Q`, para que varias personas jueguen el mismo reto.
- Entrenamiento para aprender y ayuda con ejemplos en cada comando.
- Un rival: ganas si igualas o mejoras a la máquina sin pistas. Cuenta la racha de victorias.
- Pistas razonadas y notas.
- El reto en curso y el marcador se guardan solo en el navegador.

## Recompensas

| Reto resuelto | Sin pistas | 1 pista | 2 pistas |
|---|---|---|---|
| Difícil | Mando (5 accesos) | nivel medio | nivel fácil |
| Medio | Servidores y vigilancia (12) | nivel fácil | nada |
| Fácil | Perímetro (6) | nada | nada |

- Si ya están todos los accesos de un nivel, se abre uno del inmediatamente inferior, y así hacia abajo.
- Hay una recompensa cada 6 horas. Durante la espera, un reto que dé otra de mayor nivel la cambia: se abre la nueva y se desactiva la anterior. El plazo cuenta desde la primera.
- Valen todos los retos, también el de hoy y los recibidos, pero cada código solo una vez.
- Con los 23 accesos abiertos se ilumina la sala entera.

## Usarlo

Juega en https://sgalsant.github.io/resecret/. Desde el botón del QR puedes:

- **Pasar la dirección a otra persona**, con o sin el reto que estás jugando. Un enlace como `.../resecret/#M-K7P2Q` abre ese reto.
- **Instalar el juego** en el móvil, la tableta o el ordenador. Después funciona sin conexión.

También puedes descargar el repositorio y abrir `index.html`. No hay que compilar nada ni se carga nada de otros servidores.

## Archivos

- `index.html`: interfaz.
- `motor.js`: comandos, generador de retos, pistas y rival automático.
- `sw.js` y `manifest.webmanifest`: instalación y juego sin conexión. Si añades un archivo que use la página, inclúyelo en la lista de `sw.js`.
- `iconos/`: iconos de la aplicación.
- `externo/`: componentes de terceros con su propia licencia: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, de Kazuhiko Arase (MIT), y la letra [Rubik](https://github.com/googlefonts/rubik) (SIL Open Font License, en `rubik-OFL.txt`).
- `progreso.js`: recompensas, estrellas, días y logros.
- `sala.js` y `sala/`: sala de control y cámaras. Las imágenes y los vídeos son modelos 3D propios, calculados con Blender. El mapamundi usa datos de [Natural Earth](https://www.naturalearthdata.com/) (dominio público).
- `herramientas/sala3d/`: programas que crean la sala y las cámaras en 3D. El juego no los necesita.
- `tests/`: pruebas del motor. Se ejecutan con `node --test tests/*.test.js` (Node 18 o posterior).

## Origen

Resecret es un juego original, con reglas, símbolos, ambientación, diseño y generador propios. Pertenece al género de los juegos de deducción con tarjetas perforadas, que popularizó el juego de mesa *Turing Machine*. No está relacionado con sus autores ni con su editorial, y no utiliza sus materiales.
