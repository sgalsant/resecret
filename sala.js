// Sala de control: se ilumina con cada acceso y muestra cuatro cámaras en movimiento.
const Sala = (() => {
  const $ = i => document.getElementById(i), P = Progreso;
  const LUGAR = ['Pasillo', 'Garaje', 'Muelle', 'Almacén'], CAM = 12; // las cámaras son los accesos 12 a 15 (ver Progreso.ACCESOS)
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Zonas de la foto, en centésimas del ancho y del alto: [acceso, x0, y0, x1, y1]. Gana la primera que coincide.
  const ZONAS = [[16, 19, 22, 35, 33], [17, 65, 22, 81, 33], [2, 34, 5, 66, 14], [20, 39, 53, 61, 76], [22, 31, 32, 69, 45], [12, 29, 45, 39.7, 52], [13, 39.7, 45, 50, 52], [14, 50, 45, 60.3, 52], [15, 60.3, 45, 71, 52], [4, 27, 51, 43, 60], [5, 57, 51, 74, 60], [1, 43, 52, 57, 55],
    [0, 5, 38, 29, 43], [0, 71, 38, 95, 43], [6, 5, 43, 18, 62], [7, 18, 43, 24, 62], [8, 24, 43, 29, 62], [9, 71, 43, 76, 62], [10, 76, 43, 82, 62], [11, 82, 43, 95, 62], [18, 0, 60, 31, 82], [19, 69, 60, 100, 82], [21, 33, 77, 67, 100], [3, 27, 65, 73, 100], [23, 0, 0, 100, 38]];
  // Posición de cada monitor en la foto, en centésimas: izquierda, arriba, ancho y alto
  const MONITOR = [[29.541, 45.443, 9.908, 6.226], [39.906, 45.443, 9.825, 6.226], [50.269, 45.443, 9.825, 6.226], [60.552, 45.443, 9.908, 6.226]];
  let sa = [0, 0, 0], cam = -1, reloj = 0;

  // Cada grupo de accesos tiene su propia foto de luz. Sumadas con mezcla «screen» forman cualquier combinación.
  const fotos = a => a.reduce((x, y) => x + y) === P.TOTAL ? ['final'] : ['f' + a[0], a[1] && 'm' + a[1], a[2] && 'd' + a[2]].filter(Boolean);
  const capa = a => { const d = document.createElement('div'); d.className = 'luz'; d.append(...fotos(a).map(f => Object.assign(new Image(1080, 1200), { alt: '', src: `sala/${f}.webp` }))); return d; };
  function enciende(el, a, desde) { // con «desde», parpadea al pasar de una luz a la otra
    el.querySelectorAll('.luz').forEach(x => x.remove());
    const luz = capa(a); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Sala de control con ${a.reduce((x, y) => x + y)} de ${P.TOTAL} accesos abiertos`);
    if (!desde) return el.prepend(luz);
    luz.classList.add('sobre'); el.prepend(capa(desde), luz);
    Promise.all([...luz.children].map(f => f.decode().catch(() => {}))).then(() => setTimeout(() => luz.classList.add('nuevo'), quieto ? 0 : 500));
  }
  // Altura de la foto que conviene enseñar en el recorte, para que se vea lo que se acaba de encender.
  function encuadre(i, proporcion) { const z = ZONAS.find(z => z[0] === i), v = 90 / proporcion, y = (z[2] + z[4]) / 2; return Math.max(0, Math.min(100, (y - v / 2) / (100 - v) * 100)); }

  $('cams').innerHTML = LUGAR.map((x, i) => `<button id="k${i}" data-k="${i}"><video muted loop playsinline preload="none" poster="sala/cam${i + 1}.webp" hidden></video><span>${i + 1}. ${x}</span></button>`).join('');
  const VI = [...document.querySelectorAll('#cams video')], FI = [];
  const MO = MONITOR.map(m => { const c = document.createElement('canvas'); c.width = 280; c.height = 198; c.className = 'mo'; ['left', 'top', 'width', 'height'].forEach((k, j) => { c.style[k] = m[j] + '%'; }); $('sala').append(c); return c; });

  // Con la aplicación instalada, el vídeo se pide entero para que la copia guardada sirva sin conexión.
  async function carga(v, i) {
    if (v.dataset.ya) return; v.dataset.ya = 1;
    FI[i] = Object.assign(new Image(), { src: v.poster });
    const dir = `sala/cam${i + 1}.${v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4'}`;
    try { if (!navigator.serviceWorker?.controller) throw 0; const r = await fetch(dir); if (!r.ok) throw 0; v.src = URL.createObjectURL(await r.blob()); } catch { v.src = dir; }
    if (!quieto && $('dP').open) v.play().catch(() => {});
  }
  const copia = (c, i) => { const v = VI[i], f = v.readyState > 1 ? v : FI[i]; if (f) try { c.getContext('2d').drawImage(f, 0, 0, c.width, c.height); } catch {} };
  const abiertas = () => [0, 1, 2, 3].filter(i => P.tiene(sa, CAM + i));
  function pinta() {
    for (const i of abiertas()) copia(MO[i], i);
    if (cam < 0) return;
    copia($('gr'), cam); $('ho').textContent = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'medium' });
    if (!quieto) { const x = $('ru').getContext('2d'), d = x.createImageData(280, 198); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
  }
  function muestra(a) { // abre la sala con esos accesos encendidos
    sa = a; enciende($('sala'), a);
    VI.forEach((v, i) => { const on = P.tiene(sa, CAM + i), b = v.parentNode; v.hidden = !on; b.disabled = !on; b.className = on ? 'on' : ''; b.setAttribute('aria-label', `Cámara ${i + 1}, ${LUGAR[i].toLowerCase()}${on ? '' : ', sin señal'}`); MO[i].hidden = !on; if (on) { carga(v, i); if (!quieto && v.src) v.play().catch(() => {}); } });
    if (!$('dP').open) $('dP').showModal();
    clearInterval(reloj); reloj = setInterval(pinta, 100);
  }
  function verCam(i) { cam = i; $('cn').textContent = `CÁMARA ${i + 1}, ${LUGAR[i].toUpperCase()}`; $('ca').disabled = $('cz').disabled = abiertas().length < 2; pinta(); if (!$('dV').open) $('dV').showModal(); }
  const otra = d => { const a = abiertas(); verCam(a[(a.indexOf(cam) + d + a.length) % a.length]); };
  $('ca').onclick = () => otra(-1); $('cz').onclick = () => otra(1);
  $('dV').onclose = () => { cam = -1; };
  $('dP').addEventListener('close', () => { clearInterval(reloj); VI.forEach(v => v.pause()); });
  $('cams').onclick = e => { const b = e.target.closest('button'); if (b) verCam(+b.dataset.k); };
  $('sala').onclick = e => {
    const q = $('sala').getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 100, y = (e.clientY - q.top) / q.height * 100, z = ZONAS.find(z => x >= z[1] && x <= z[3] && y >= z[2] && y <= z[4]);
    if (!z) return;
    const k = z[0], on = P.tiene(sa, k);
    if (on && k >= CAM && k < CAM + 4) return verCam(k - CAM);
    $('pP').innerHTML = k === P.TOTAL ? `<b>Control total.</b> ${on ? 'La sala es tuya.' : `La sala se ilumina entera al abrir los ${P.TOTAL} accesos.`}` : `<b>${P.ACCESOS[k]}.</b> ${on ? 'Acceso abierto.' : `Se abre con retos de nivel ${['fácil', 'medio', 'difícil'][P.GRUPOS.findIndex(g => k < g.de + g.hay)]}.`}`;
  };
  return { enciende, encuadre, muestra, verCam, esCam: i => i >= CAM && i < CAM + 4 ? i - CAM : -1 };
})();
