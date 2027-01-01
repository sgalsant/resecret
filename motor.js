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

  // Tipo de cada una de las 30 familias anteriores, en orden.
  const BASE = FAM.length;
  ['valor', 'par', 'valor', 'par', 'valor', 'par', ...Array(3).fill(['versus', 'suma2', 'dist']).flat(), 'suma3', 'resto', 'podio', 'podio', 'par', 'primos', 'rep', 'cuenta', 'orden', 'dist', 'valor', 'valor', 'cuenta', 'cuenta', 'cuenta']
    .forEach((g, i) => { FAM[i].g = g; });

  // Segunda edición: familias más variadas. Las avanzadas (av) no salen en nivel fácil.
  const mas = (g, av, t, nota, ...leyes) => FAM.push({ t, leyes, g, av, nota });
  const par = x => x % 2 === 0, PARES = [[0, 1], [1, 2], [0, 2]], X = D.map(d => `{${d}}`);
  const LETRAS = [0, 3, 3, 4, 6, 5, 4], UNOS = [0, 1, 1, 2, 1, 2, 2];
  const suma = (c, t) => sum(c.map(x => t[x])), num = c => c[0] * 100 + c[1] * 10 + c[2];
  const seguidos = c => { const u = [...new Set(c)].sort(); return u.slice(1).filter((x, i) => x - u[i] === 1).length; };
  const rueda = (a, b) => Math.min(Math.abs(a - b), 6 - Math.abs(a - b));
  const media = c => cnt(c, x => 3 * x > sum(c));

  mas('medio', 0, 'El valor de en medio', '', ...D.map((d, i) => [`${X[i]} queda entre los otros dos`, c => c[i] > min(c) && c[i] < max(c)]));
  mas('igualan', 0, 'Dos igualan al tercero', '', ...[[1, 2, 0], [0, 2, 1], [0, 1, 2]].map(([a, b, t]) => [`${X[a]} + ${X[b]} = ${X[t]}`, c => c[a] + c[b] === c[t]]));
  mas('rep', 0, 'Una pareja igual', '', ...PARES.map(([a, b]) => [`${X[a]} = ${X[b]}`, c => c[a] === c[b]]));
  mas('seguidos', 0, 'Números seguidos', 'En cualquier orden: 4 2 3 son tres seguidos.', ['No hay dos seguidos', c => seguidos(c) === 0], ['Solo hay una pareja de seguidos', c => seguidos(c) === 1], ['Los tres son seguidos', c => seguidos(c) === 2]);
  mas('doble', 0, 'El doble', 'Como 1 y 2, 2 y 4 o 3 y 6.', ['Algún valor es el doble de otro', c => c.some(x => c.includes(2 * x))], ['Ninguno es el doble de otro', c => !c.some(x => c.includes(2 * x))]);
  mas('letras', 0, 'Letras al escribirlos', 'Uno 3, dos 3, tres 4, cuatro 6, cinco 5, seis 4.', ['Entre los tres, 11 letras o menos', c => suma(c, LETRAS) < 12], ['Entre los tres, 12 o 13 letras', c => suma(c, LETRAS) === 12 || suma(c, LETRAS) === 13], ['Entre los tres, 14 letras o más', c => suma(c, LETRAS) > 13]);
  mas('numero', 0, `El número ${X.join('')}`, 'Lee las tres cifras juntas: 1 2 4 es 124.', ['Es múltiplo de 3', c => num(c) % 3 === 0], ['Es múltiplo de 4', c => num(c) % 4 === 0], ['Es mayor que 400', c => num(c) > 400]);
  PARES.forEach(([a, b]) => {
    mas('rueda', 0, `Pasos en la rueda entre ${X[a]} y ${X[b]}`, 'La rueda va del 1 al 6, y del 6 vuelve al 1.', ['Están a 0 o 1 pasos', c => rueda(c[a], c[b]) < 2], ['Están a 2 pasos', c => rueda(c[a], c[b]) === 2], ['Están a 3 pasos', c => rueda(c[a], c[b]) === 3]);
    mas('gemelos', 0, `Paridad de ${X[a]} y ${X[b]}`, '', ['Los dos pares o los dos impares', c => par(c[a]) === par(c[b])], ['Uno par y otro impar', c => par(c[a]) !== par(c[b])]);
  });
  mas('balanza', 0, 'La balanza', 'Un valor pesa contra los otros dos juntos.', ...[[0, 1, 2], [1, 0, 2], [2, 0, 1]].map(([t, a, b]) => [`${X[t]} pesa más que ${X[a]} + ${X[b]}`, c => c[t] > c[a] + c[b]]));
  mas('si', 1, 'Si pasa esto, pasa lo otro', 'Si el primero es impar, la regla se cumple.', ...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => [`Si ${X[a]} es par, ${X[b]} también`, c => !par(c[a]) || par(c[b])]));
  mas('basta', 1, 'Basta con uno', 'Se cumple si uno de los dos, o ambos, lo es.', ...PARES.map(([a, b]) => [`${X[a]} o ${X[b]} es 6`, c => c[a] === 6 || c[b] === 6]));
  mas('ambos', 1, 'Los dos a la vez', '', ...PARES.map(([a, b]) => [`${X[a]} y ${X[b]} son 4 o más`, c => c[a] > 3 && c[b] > 3]));
  mas('divide', 1, 'Múltiplos', 'Todo número es múltiplo de sí mismo y de 1.', ...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => [`${X[b]} es múltiplo de ${X[a]}`, c => c[b] % c[a] === 0]));
  mas('media', 1, 'Por encima de la media', 'La media es la suma entre 3.', ['Ningún valor la supera', c => media(c) === 0], ['La supera uno solo', c => media(c) === 1], ['La superan dos', c => media(c) === 2]);
  mas('producto', 1, 'Producto de los tres', 'Multiplícalos: 2 3 4 da 24.', ['Da menos de 20', c => c[0] * c[1] * c[2] < 20], ['Da de 20 a 60', c => c[0] * c[1] * c[2] >= 20 && c[0] * c[1] * c[2] <= 60], ['Da más de 60', c => c[0] * c[1] * c[2] > 60]);
  mas('clase', 1, 'Qué clase de número es la suma', 'Primos: 3, 5, 7, 11, 13, 17. Cuadrados: 4, 9, 16.', ['Es un número primo', c => [3, 5, 7, 11, 13, 17].includes(sum(c))], ['Es un cuadrado', c => [4, 9, 16].includes(sum(c))], ['No es primo ni cuadrado', c => ![3, 5, 7, 11, 13, 17, 4, 9, 16].includes(sum(c))]);
  mas('binario', 1, 'Unos en binario', '1 es 1, 2 es 10, 3 es 11, 4 es 100, 5 es 101 y 6 es 110.', ['Entre los tres, 3 o 4 unos', c => suma(c, UNOS) < 5], ['Entre los tres, 5 unos', c => suma(c, UNOS) === 5], ['Entre los tres, 6 unos', c => suma(c, UNOS) === 6]);

  // Categoría visual de cada tipo. En un reto, cada ficha es de una categoría distinta.
  const CAT = { valor: 'valor', par: 'valor', ambos: 'valor', basta: 'valor', versus: 'orden', podio: 'orden', orden: 'orden', medio: 'orden', media: 'orden', balanza: 'suma', suma2: 'suma', suma3: 'suma', resto: 'suma', igualan: 'suma', producto: 'suma', clase: 'suma', cuenta: 'cuenta', primos: 'cuenta', letras: 'cuenta', binario: 'cuenta', dist: 'pasos', rueda: 'pasos', seguidos: 'pasos', rep: 'pareja', doble: 'pareja', divide: 'pareja', gemelos: 'pareja', si: 'pareja', numero: 'cuenta' };
  FAM.forEach((f, i) => { f.cat = CAT[f.g]; f.nueva = i >= BASE; });

  FAM.forEach(f => { f.v = f.leyes.map(l => CODES.map(c => l[1](c))); f.s = f.v.map(a => a.reduce((s, x, i) => x ? s | 1n << BigInt(i) : s, 0n)); });

  const NIV = {
    F: { n: 'Fácil', k: 4, nuevas: 2, min: 5, max: 14 },
    M: { n: 'Media', k: 5, nuevas: 3, r: 2, min: 12, max: 40 },
    D: { n: 'Difícil', k: 6, nuevas: 3, r: 2, min: 25, max: 110 }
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

  // Fichas de un reto. La edición 1 (solo las 30 primeras) se conserva para las partidas ya empezadas.
  function sortear(nivel, r, ed) {
    const { k, nuevas } = NIV[nivel], tubos = [];
    const bolsa = FAM.map((_, i) => i).filter(i => ed === 1 ? i < BASE : nivel !== 'F' || !FAM[i].av);
    while (tubos.length < k) {
      const i = bolsa.splice(r() * bolsa.length | 0, 1)[0], f = FAM[i];
      if (ed === 1 || !tubos.some(t => FAM[t].cat === f.cat)) tubos.push(i);
    }
    return ed === 1 || tubos.filter(t => FAM[t].nueva).length >= nuevas ? tubos : null;
  }

  function crear(nivel, semilla, ed = 2) {
    const { min, max, r: rmin = 1 } = NIV[nivel], r = azar(nivel + '-' + semilla);
    for (let n = 0; n < 20000; n++) {
      const tubos = sortear(nivel, r, ed);
      if (!tubos) continue;
      tubos.sort((a, b) => a - b);
      const v = validas(tubos), d = distintos(v);
      if (d < min || d > max) continue;
      const sol = v[r() * v.length | 0];
      const par = maquina(tubos, v, sol);
      if (par.r < rmin) continue;
      return { nivel, semilla, ed, tubos, ley: sol.ley, code: CODES[sol.c], v, par };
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
  // Reto fijo de la partida guiada: paridad de Luna, suma de Luna y Ola, y recorrido.
  function guiada() {
    const tubos = [1, 7, 23], ley = [1, 2, 0], v = validas(tubos), sol = v.find(x => String(x.ley) === String(ley));
    return { nivel: 'F', semilla: '', ed: 2, tubos, ley, code: CODES[sol.c], v, par: maquina(tubos, v, sol) };
  }

  // Ejemplos para la ayuda de una ficha. Salen de la familia, no del reto, así que no dan pistas.
  function ejemplos(f) {
    const F = FAM[f], cod = CODES.map((c, i) => ({ c, si: F.v.map((v, l) => v[i] ? l : -1).filter(l => l >= 0) }));
    const elige = (...filtros) => { for (const q of filtros) { const x = cod.filter(q); if (x.length) return x[Math.floor(x.length * .4)].c; } };
    const varios = x => new Set(x.c).size === 3;
    return {
      leyes: F.leyes.map((_, l) => ({
        si: elige(x => varios(x) && x.si.length === 1 && x.si[0] === l, x => x.si.length === 1 && x.si[0] === l, x => x.si.includes(l)),
        no: elige(x => varios(x) && x.si.length && !x.si.includes(l), x => !x.si.includes(l))
      })),
      doble: cod.find(x => varios(x) && x.si.length > 1) || cod.find(x => x.si.length > 1),
      nada: cod.find(x => varios(x) && !x.si.length) || cod.find(x => !x.si.length)
    };
  }

  // Comprobaciones que bastan jugando como la máquina, sea cual sea la solución.
  function suficientes(g) {
    const vistos = new Set();
    return Math.max(...g.v.filter(x => !vistos.has(x.c) && vistos.add(x.c)).map(x => maquina(g.tubos, g.v, x).q));
  }

  const prueba = (g, t, code) => FAM[g.tubos[t]].v[g.ley[t]][idx(code)];
  // Lo que sigue siendo posible tras las respuestas (obs: {t, code, a}) y las transmisiones fallidas.
  const quedan = (g, obs, fallos) => g.v.filter(x => obs.every(o => FAM[g.tubos[o.t]].v[x.ley[o.t]][idx(o.code)] === o.a) && !fallos.some(f => idx(f) === x.c));
  return { N, NOM, FAM, NIV, CODES, crear, guiada, ejemplos, suficientes, prueba, quedan, distintos, mejor, idx };
})();
if (typeof module !== 'undefined') module.exports = Motor;
