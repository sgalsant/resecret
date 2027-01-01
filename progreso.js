// Progreso de Resecret: misión de 24 retos, estrellas, días jugados y logros. Sin dependencias del navegador.
const Progreso = (() => {
  // 24 retos de dificultad creciente. Regla: 'uno' = un solo intento; 'max' = comprobaciones contadas.
  const CAPITULOS = ['Perímetro', 'Servidores', 'Vigilancia', 'Mando'];
  // Lo que abre cada reto en la sala de control, en el mismo orden que RUTA.
  const ACCESOS = ['Luces de emergencia', 'Corriente', 'Ventilación', 'Balizas del suelo', 'Consola de guardia', 'Consola de registro',
    'Servidor de correo', 'Servidor de identidades', 'Servidor de copias', 'Servidor de archivos', 'Servidor de planos', 'Servidor de claves',
    'Cámara del pasillo', 'Cámara del garaje', 'Cámara del muelle', 'Cámara del almacén', 'Radar', 'Satélite',
    'Comunicaciones', 'Sensores', 'Mesa táctica', 'Puesto de mando', 'Pantalla principal', 'Control total'];
  const RUTA = [
    ['F-H027'], ['F-H026'], ['F-H237'], ['F-H001'], ['F-H063'], ['F-H103', 'uno'],
    ['F-H102'], ['F-H029'], ['F-H069'], ['F-H090', 'max'], ['M-H035'], ['M-H078', 'uno'],
    ['M-H045'], ['M-H069'], ['M-H192'], ['M-H277', 'max'], ['M-H191'], ['M-H073', 'uno'],
    ['D-H006'], ['D-H008'], ['D-H027', 'max'], ['D-H033'], ['D-H018'], ['D-H019', 'uno']
  ].map(([cod, regla = '']) => ({ cod, regla }));

  // Al repetir un reto se usa otro código, porque el anterior ya se conoce.
  const codigo = (i, veces) => RUTA[i].cod + (veces ? 'V' + veces : '');
  const estrellas = ({ ganado, victoria, pistas, rondas, meta }) => !ganado ? 0 : pistas ? 1 : victoria ? 3 : rondas <= meta + 1 ? 2 : 1;
  const abierto = (ruta, i) => i === 0 || (ruta[i - 1]?.e || 0) > 0;
  const hechos = ruta => RUTA.filter((_, i) => ruta[i]?.e).length;
  const suma = ruta => RUTA.reduce((n, _, i) => n + (ruta[i]?.e || 0), 0);
  const siguiente = ruta => { const i = RUTA.findIndex((_, i) => !ruta[i]?.e); return i < 0 ? null : i; };

  const clave = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const dia = (hoy, atras) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - atras);
  // Días seguidos con el reto diario resuelto. Si el de hoy falta, la cuenta de ayer sigue viva.
  function seguidos(dias, hoy) {
    let i = dias[clave(hoy)] ? 0 : 1, n = 0;
    while (dias[clave(dia(hoy, i))]) { n++; i++; }
    return n;
  }

  // Logros: [id, nombre, qué hay que hacer, condición(partida, marca), avance opcional]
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
    ['medio', 'Media sala', 'Abre 12 accesos de la misión.', (p, m) => hechos(m.ruta || {}) >= 12, m => [hechos(m.ruta || {}), 12]],
    ['tapiz', 'Control total', 'Abre los 24 accesos de la misión.', (p, m) => hechos(m.ruta || {}) >= 24, m => [hechos(m.ruta || {}), 24]]
  ].map(([id, n, d, si, av]) => ({ id, n, d, si, av }));

  /* Apunta el final de una partida en la marca y devuelve { estrellas, nuevos, primera }.
     p: { ganado, victoria, pistas, fallos, rondas, meta, comprobaciones, nivel, fichas, ruta, hoy } */
  function apuntar(marca, p) {
    const e = estrellas(p), primera = p.ganado && p.ruta !== undefined && !marca.ruta?.[p.ruta]?.e;
    if (p.ruta !== undefined) { const r = (marca.ruta ??= {})[p.ruta] ??= { e: 0, n: 0 }; r.n++; r.e = Math.max(r.e, e); }
    if (p.hoy && p.ganado) (marca.dias ??= {})[p.hoy] = Math.max(marca.dias[p.hoy] || 0, e);
    if (p.ganado) marca.fam = [...new Set([...(marca.fam || []), ...p.fichas])];
    const ya = marca.logros ??= [], nuevos = LOGROS.filter(l => !ya.includes(l.id) && l.si(p, marca));
    ya.push(...nuevos.map(l => l.id));
    return { estrellas: e, nuevos, primera };
  }
  return { CAPITULOS, ACCESOS, RUTA, LOGROS, codigo, estrellas, abierto, hechos, suma, siguiente, clave, dia, seguidos, apuntar };
})();
if (typeof module !== 'undefined') module.exports = Progreso;
