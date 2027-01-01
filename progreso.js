// Progreso de Resecret: recompensas, estrellas, días jugados y logros. Sin dependencias del navegador.
const Progreso = (() => {
  /* La sala tiene 23 accesos en tres grupos, uno por nivel de dificultad, y cada grupo se abre en orden.
     Se guarda cuántos hay abiertos de cada grupo: [fácil, medio, difícil]. Con todos llega el control total. */
  const ACCESOS = ['Luces de emergencia', 'Corriente', 'Ventilación', 'Balizas del suelo', 'Consola de guardia', 'Consola de registro',
    'Servidor de correo', 'Servidor de identidades', 'Servidor de copias', 'Servidor de archivos', 'Servidor de planos', 'Servidor de claves',
    'Cámara del pasillo', 'Cámara del garaje', 'Cámara del muelle', 'Cámara del almacén', 'Radar', 'Satélite',
    'Comunicaciones', 'Sensores', 'Mesa táctica', 'Puesto de mando', 'Pantalla principal'];
  const GRUPOS = [{ nivel: 'F', n: 'Perímetro', de: 0, hay: 6 }, { nivel: 'M', n: 'Servidores y vigilancia', de: 6, hay: 12 }, { nivel: 'D', n: 'Mando', de: 18, hay: 5 }];
  const TOTAL = ACCESOS.length, ESPERA = 6 * 3600e3;

  // Accesos abiertos. Quien jugó la versión de los 24 retos en orden conserva los que tenía.
  const sala = marca => marca.sala ??= GRUPOS.map(g => Array.from({ length: g.hay }, (_, i) => g.de + i).filter(i => marca.ruta?.[i]?.e).length);
  const hechos = marca => sala(marca).reduce((a, b) => a + b, 0);
  const grupo = i => GRUPOS.findIndex(g => i >= g.de && i < g.de + g.hay);
  const tiene = (sa, i) => i >= TOTAL ? sa.reduce((a, b) => a + b, 0) === TOTAL : sa[grupo(i)] > i - GRUPOS[grupo(i)].de;
  // Próximo acceso de un nivel: si ya están todos, del inmediatamente inferior, y así hacia abajo. null si no queda ninguno.
  function proximo(sa, k) { for (; k >= 0; k--) if (sa[k] < GRUPOS[k].hay) return { k, i: GRUPOS[k].de + sa[k] }; return null; }
  // Milisegundos hasta que se pueda ganar otra recompensa. Si el reloj se ha atrasado, no se espera.
  const espera = (marca, ahora) => { const d = ahora - (marca.turno?.t ?? -Infinity); return d >= 0 && d < ESPERA ? ESPERA - d : 0; };
  // Nivel de la recompensa: el del reto, menos uno por cada pista. Por debajo de fácil no hay.
  const rango = (nivel, pistas) => GRUPOS.findIndex(g => g.nivel === nivel) - pistas;
  // Durante la espera, nivel más bajo que mejoraría la última recompensa, o -1.
  const mejora = marca => GRUPOS.findIndex((_, k) => (proximo(sala(marca), k)?.k ?? -1) > marca.turno.k);

  /* Entrega la recompensa de un reto resuelto. Solo hay una cada 6 horas; en ese tiempo, un reto que dé
     otra de mayor nivel la sustituye. Devuelve { i, k, pide, quita } o { no: motivo }. */
  function premiar(marca, { nivel, pistas, repetido, ahora }) {
    const sa = sala(marca), pide = rango(nivel, pistas);
    if (hechos(marca) === TOTAL) return { no: 'todo' };
    if (repetido) return { no: 'repetido' };
    if (pide < 0) return { no: 'pistas' };
    const x = proximo(sa, pide), t = marca.turno, queda = espera(marca, ahora);
    if (!x) return { no: 'nivel' };
    if (queda && x.k <= t.k) return { no: 'espera' };
    let quita; if (queda) quita = GRUPOS[t.k].de + --sa[t.k];
    sa[x.k]++; marca.turno = { t: queda ? t.t : ahora, k: x.k };
    return { ...x, pide, quita };
  }

  const estrellas = ({ ganado, victoria, pistas, rondas, meta }) => !ganado ? 0 : pistas ? 1 : victoria ? 3 : rondas <= meta + 1 ? 2 : 1;

  const clave = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const dia = (hoy, atras) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - atras);
  // Días seguidos con el reto diario resuelto. Si el de hoy falta, la cuenta de ayer sigue viva.
  function seguidos(dias, hoy) {
    let i = dias[clave(hoy)] ? 0 : 1, n = 0;
    while (dias[clave(dia(hoy, i))]) { n++; i++; }
    return n;
  }

  // Logros: [id, nombre, qué hay que hacer, condición(reto, marca), avance opcional]
  const LOGROS = [
    ['primero', 'Primer acceso', 'Descifra un código.', p => p.ganado],
    ['maquina', 'Mejor que la máquina', 'Gana a la máquina.', p => p.victoria],
    ['tino', 'Sin dudar', 'Descifra un reto medio o difícil al primer intento y sin pistas.', p => p.ganado && !p.fallos && !p.pistas && p.nivel !== 'F'],
    ['apurado', 'Por los pelos', 'Descifra un código en tu tercer intento.', p => p.ganado && p.fallos === 2],
    ['ahorro', 'Sin dejar rastro', 'Gana un reto medio o difícil con 5 comprobaciones o menos.', p => p.victoria && p.nivel !== 'F' && p.comprobaciones <= 5],
    ['cumbre', 'Nervios de acero', 'Gana a la máquina en nivel difícil.', p => p.victoria && p.nivel === 'D'],
    ['racha3', 'Tres de tres', 'Gana 3 veces seguidas.', (p, m) => (m.racha?.m || 0) >= 3, m => [m.racha?.m || 0, 3]],
    ['racha7', 'Imparable', 'Gana 7 veces seguidas.', (p, m) => (m.racha?.m || 0) >= 7, m => [m.racha?.m || 0, 7]],
    ['dias5', 'Costumbre', 'Resuelve el reto de hoy 5 días, seguidos o no.', (p, m) => Object.keys(m.dias || {}).length >= 5, m => [Object.keys(m.dias || {}).length, 5]],
    ['fichas', 'Experiencia', 'Resuelve retos con 30 comandos distintos.', (p, m) => (m.fam || []).length >= 30, m => [(m.fam || []).length, 30]],
    ['medio', 'Media sala', 'Ten abiertos 12 accesos de la sala.', (p, m) => hechos(m) >= 12, m => [hechos(m), 12]],
    ['tapiz', 'Control total', `Abre los ${TOTAL} accesos de la sala.`, (p, m) => hechos(m) >= TOTAL, m => [hechos(m), TOTAL]]
  ].map(([id, n, d, si, av]) => ({ id, n, d, si, av }));

  /* Apunta el final de un reto en la marca y devuelve { estrellas, nuevos, premio }.
     p: { ganado, victoria, pistas, fallos, rondas, meta, comprobaciones, nivel, fichas, hoy, repetido, ahora } */
  function apuntar(marca, p) {
    const e = estrellas(p), premio = p.ganado ? premiar(marca, p) : null;
    if (p.hoy && p.ganado) (marca.dias ??= {})[p.hoy] = Math.max(marca.dias[p.hoy] || 0, e);
    if (p.ganado) marca.fam = [...new Set([...(marca.fam || []), ...p.fichas])];
    const ya = marca.logros ??= [], nuevos = LOGROS.filter(l => !ya.includes(l.id) && l.si(p, marca));
    ya.push(...nuevos.map(l => l.id));
    return { estrellas: e, nuevos, premio };
  }
  return { ACCESOS, GRUPOS, TOTAL, ESPERA, LOGROS, sala, hechos, grupo, tiene, proximo, espera, rango, mejora, premiar, estrellas, clave, dia, seguidos, apuntar };
})();
if (typeof module !== 'undefined') module.exports = Progreso;
