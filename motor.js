// Motor de Resecret: fichas, generador de retos y deducción. Sin dependencias del navegador.
// Un código son tres valores del 1 al 6: [luna, ola, rayo]. {L} {O} {R} se pintan como símbolos.
const Motor = (() => {
  const N = 6, D = ['L', 'O', 'R'], NOM = ['Luna', 'Ola', 'Rayo'];
  const CODES = [];
  for (let a = 1; a <= N; a++) for (let b = 1; b <= N; b++) for (let c = 1; c <= N; c++) CODES.push([a, b, c]);
  const sum = c => c[0] + c[1] + c[2], max = c => Math.max(...c), min = c => Math.min(...c);
  const cnt = (c, f) => c.filter(f).length, solo = (c, v) => cnt(c, x => x === v) === 1;

  // Cada familia: título y sus leyes posibles [texto, función]. Cada válvula obedece solo a una.
  const FAM = [];
  const fam = (t, ...leyes) => FAM.push({ t, leyes });
  D.forEach((d, i) => {
    fam(`Valor de {${d}}`, [`{${d}} es 1 o 2`, c => c[i] < 3], [`{${d}} es 3 o 4`, c => c[i] === 3 || c[i] === 4], [`{${d}} es 5 o 6`, c => c[i] > 4]);
    fam(`Paridad de {${d}}`, [`{${d}} es par`, c => c[i] % 2 === 0], [`{${d}} es impar`, c => c[i] % 2 === 1]);
  });
  [[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => {
    const a = `{${D[i]}}`, b = `{${D[j]}}`;
    fam(`${a} frente a ${b}`, [`${a} es menor que ${b}`, c => c[i] < c[j]], [`${a} es igual a ${b}`, c => c[i] === c[j]], [`${a} es mayor que ${b}`, c => c[i] > c[j]]);
    fam(`Suma de ${a} y ${b}`, [`${a} + ${b} es menos de 7`, c => c[i] + c[j] < 7], [`${a} + ${b} es 7`, c => c[i] + c[j] === 7], [`${a} + ${b} es más de 7`, c => c[i] + c[j] > 7]);
    fam(`Distancia entre ${a} y ${b}`, ['Se llevan 0 o 1', c => Math.abs(c[i] - c[j]) < 2], ['Se llevan 2', c => Math.abs(c[i] - c[j]) === 2], ['Se llevan 3 o más', c => Math.abs(c[i] - c[j]) > 2]);
  });
  fam('Suma de los tres valores', ['Suman 8 o menos', c => sum(c) < 9], ['Suman de 9 a 12', c => sum(c) > 8 && sum(c) < 13], ['Suman 13 o más', c => sum(c) > 12]);
  fam('Resto de dividir la suma entre 3', ['El resto es 0', c => sum(c) % 3 === 0], ['El resto es 1', c => sum(c) % 3 === 1], ['El resto es 2', c => sum(c) % 3 === 2]);
  fam('El valor más alto', ...D.map((d, i) => [`{${d}} supera a los otros dos`, c => c[i] === max(c) && solo(c, c[i])]));
  fam('El valor más bajo', ...D.map((d, i) => [`{${d}} queda por debajo de los otros dos`, c => c[i] === min(c) && solo(c, c[i])]));
  fam('Cantidad de valores pares', ...[0, 1, 2, 3].map(k => [k ? k === 3 ? 'Los tres son pares' : `Exactamente ${k === 1 ? 'uno' : 'dos'}` : 'Ninguno', c => cnt(c, x => x % 2 === 0) === k]));
  fam('Cantidad de primos (2, 3 o 5)', ...[0, 1, 2, 3].map(k => [k ? k === 3 ? 'Los tres son primos' : `Exactamente ${k === 1 ? 'uno' : 'dos'}` : 'Ninguno', c => cnt(c, x => x === 2 || x === 3 || x === 5) === k]));
  fam('Valores repetidos', ['Los tres son distintos', c => new Set(c).size === 3], ['Hay justo una pareja', c => new Set(c).size === 2], ['Los tres son iguales', c => new Set(c).size === 1]);
  fam('Cantidad de valores que son 1 o 6', ...[0, 1, 2].map(k => [['Ninguno', 'Exactamente uno', 'Dos o tres'][k], c => Math.min(2, cnt(c, x => x === 1 || x === 6)) === k]));
  fam('Recorrido {L} {O} {R}', ['Siempre sube', c => c[0] < c[1] && c[1] < c[2]], ['Siempre baja', c => c[0] > c[1] && c[1] > c[2]], ['Ni sube ni baja siempre', c => !(c[0] < c[1] && c[1] < c[2]) && !(c[0] > c[1] && c[1] > c[2])]);
  fam('Diferencia entre el mayor y el menor', ['Se llevan 0, 1 o 2', c => max(c) - min(c) < 3], ['Se llevan 3', c => max(c) - min(c) === 3], ['Se llevan 4 o 5', c => max(c) - min(c) > 3]);
  fam('Un valor alto', ...D.map((d, i) => [`{${d}} es 4 o más`, c => c[i] > 3]));
  fam('Un valor central', ...D.map((d, i) => [`{${d}} es 3 o 4`, c => c[i] === 3 || c[i] === 4]));
  [2, 4, 5].forEach(v => fam(`Cantidad de ${v}`, ['Ninguno', c => cnt(c, x => x === v) === 0], ['Exactamente uno', c => cnt(c, x => x === v) === 1], ['Dos o tres', c => cnt(c, x => x === v) > 1]));

  FAM.forEach(f => { f.v = f.leyes.map(l => CODES.map(c => l[1](c))); f.s = f.v.map(a => a.reduce((s, x, i) => x ? s | 1n << BigInt(i) : s, 0n)); });

  const NIV = {
    F: { n: 'Fácil', k: 4, min: 5, max: 14 },
    M: { n: 'Media', k: 5, r: 2, min: 12, max: 40 },
    D: { n: 'Difícil', k: 6, r: 2, min: 25, max: 110 }
  };
  const idx = c => (c[0] - 1) * 36 + (c[1] - 1) * 6 + c[2] - 1;
  const uno = s => s && !(s & (s - 1n));

  function azar(txt) {
    let h = 2166136261;
    for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // Combinaciones válidas: dejan un único código y ninguna válvula sobra.
  function validas(tubos) {
    const out = [], k = tubos.length, ley = [];
    const ir = (i, s) => {
      if (!s) return;
      if (i === k) {
        if (!uno(s)) return;
        for (let q = 0; q < k; q++) {
          let r = -1n;
          for (let j = 0; j < k; j++) if (j !== q) r &= FAM[tubos[j]].s[ley[j]];
          if (uno(r)) return;
        }
        out.push({ ley: ley.slice(), c: s.toString(2).length - 1 });
        return;
      }
      FAM[tubos[i]].s.forEach((x, l) => { ley[i] = l; ir(i + 1, s & x); });
    };
    ir(0, -1n);
    return out;
  }
  const distintos = v => new Set(v.map(x => x.c)).size;

  function crear(nivel, semilla) {
    const { k, min, max, r: rmin = 1 } = NIV[nivel], r = azar(nivel + '-' + semilla);
    for (let n = 0; n < 4000; n++) {
      const bolsa = FAM.map((_, i) => i), tubos = [];
      while (tubos.length < k) tubos.push(bolsa.splice(r() * bolsa.length | 0, 1)[0]);
      tubos.sort((a, b) => a - b);
      const v = validas(tubos), d = distintos(v);
      if (d < min || d > max) continue;
      const sol = v[r() * v.length | 0];
      const par = maquina(tubos, v, sol);
      if (par.r < rmin) continue;
      return { nivel, semilla, tubos, ley: sol.ley, code: CODES[sol.c], v, par };
    }
    throw new Error('sin reto');
  }

  // Mejor siguiente ronda: el código y hasta tres válvulas que más reparten lo que queda.
  function mejor(tubos, v) {
    const vivos = new Set(v.map(x => x.c));
    let b = null;
    for (let c = 0; c < 216; c++) {
      let grupos = [v], usados = [], nota = Infinity;
      for (let q = 0; q < 3; q++) {
        let m = null;
        tubos.forEach((f, t) => {
          if (usados.includes(t)) return;
          const g = [];
          for (const x of grupos) { const a = [], z = []; for (const y of x) (FAM[f].v[y.ley[t]][c] ? a : z).push(y); if (a.length) g.push(a); if (z.length) g.push(z); }
          const n = g.reduce((s, x) => s + distintos(x) ** 2, 0);
          if (!m || n < m.n) m = { n, t, g };
        });
        if (m.n >= nota) break;
        nota = m.n; grupos = m.g; usados.push(m.t);
      }
      const n = nota - (vivos.has(c) ? .5 : 0);
      if (!b || n < b.n) b = { n, c, t: usados };
    }
    return b;
  }
  function maquina(tubos, v, sol) {
    let r = 0, q = 0;
    while (distintos(v) > 1 && r < 12) {
      const m = mejor(tubos, v); r++;
      for (const t of m.t) {
        if (distintos(v) < 2) break;
        const F = FAM[tubos[t]].v, a = F[sol.ley[t]][m.c]; q++;
        v = v.filter(x => F[x.ley[t]][m.c] === a);
      }
    }
    return { r, q };
  }
  const prueba = (g, t, code) => FAM[g.tubos[t]].v[g.ley[t]][idx(code)];
  // Lo que sigue siendo posible tras las respuestas (obs: {t, code, a}) y las transmisiones fallidas.
  const quedan = (g, obs, fallos) => g.v.filter(x => obs.every(o => FAM[g.tubos[o.t]].v[x.ley[o.t]][idx(o.code)] === o.a) && !fallos.some(f => idx(f) === x.c));
  return { N, NOM, FAM, NIV, CODES, crear, prueba, quedan, distintos, mejor, idx };
})();
if (typeof module !== 'undefined') module.exports = Motor;
