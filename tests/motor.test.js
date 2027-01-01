const test = require('node:test');
const assert = require('node:assert/strict');
const Motor = require('../motor.js');
const P = require('../progreso.js');

for (const nivel of Object.keys(Motor.NIV)) {
  test(`nivel ${nivel}: solución única, sin fichas sobrantes y reto repetible`, () => {
    for (let i = 0; i < 100; i++) {
      const g = Motor.crear(nivel, 'TEST' + i);
      const cumplen = salvo => Motor.CODES.filter(c => g.tubos.every((_, t) => t === salvo || Motor.prueba(g, t, c)));
      assert.equal(g.tubos.length, Motor.NIV[nivel].k);
      assert.deepEqual(cumplen(-1), [g.code]);
      g.tubos.forEach((_, t) => assert.ok(cumplen(t).length > 1, `sobra la ficha ${t} en ${nivel}-TEST${i}`));
      assert.deepEqual(Motor.crear(nivel, 'TEST' + i).code, g.code);
    }
  });
}

test('las respuestas nunca descartan la solución', () => {
  const g = Motor.crear('M', 'TEST');
  const obs = g.tubos.flatMap((_, t) => [[1, 2, 3], [6, 5, 1], [4, 4, 2]].map(code => ({ t, code, a: Motor.prueba(g, t, code) })));
  assert.ok(Motor.quedan(g, obs, []).some(x => x.c === Motor.idx(g.code)));
});

test('segunda edición: no repite categoría de ficha y trae familias nuevas', () => {
  for (const nivel of Object.keys(Motor.NIV)) for (let i = 0; i < 60; i++) {
    const f = Motor.crear(nivel, 'VAR' + i).tubos.map(t => Motor.FAM[t]);
    assert.equal(new Set(f.map(x => x.cat)).size, f.length);
    assert.ok(f.filter(x => x.nueva).length >= Motor.NIV[nivel].nuevas);
    if (nivel === 'F') assert.ok(!f.some(x => x.av));
  }
});

test('todas las opciones se cumplen con algún código y fallan con otro', () => {
  for (const f of Motor.FAM) f.v.forEach((v, i) => assert.ok(v.includes(true) && v.includes(false), f.t + ': ' + f.leyes[i][0]));
});

test('la primera edición sigue dando los mismos retos', () => {
  assert.deepEqual(Motor.crear('F', '8W4H6', 1).code, [5, 6, 2]);
});

test('partida guiada: solución única y respuestas del guion', () => {
  const g = Motor.guiada();
  assert.deepEqual(g.code, [3, 5, 6]);
  assert.deepEqual(Motor.CODES.filter(c => g.tubos.every((_, t) => Motor.prueba(g, t, c))), [[3, 5, 6]]);
  assert.deepEqual([0, 1, 2].map(t => Motor.prueba(g, t, [1, 2, 3])), [true, false, true]);
  const si7 = Motor.CODES.filter(c => c[0] % 2 && c[0] + c[1] === 7 && c[0] < c[1] && c[1] < c[2]);
  assert.deepEqual(si7, [[3, 4, 5], [3, 4, 6]]);
});

test('los ejemplos de ayuda son correctos en todas las familias', () => {
  Motor.FAM.forEach((F, f) => {
    const e = Motor.ejemplos(f);
    e.leyes.forEach((x, l) => { assert.ok(F.leyes[l][1](x.si)); assert.ok(!F.leyes[l][1](x.no)); });
    if (e.doble) assert.ok(F.leyes.filter(l => l[1](e.doble.c)).length > 1);
    if (e.nada) assert.ok(!F.leyes.some(l => l[1](e.nada.c)));
  });
});

test('sin conexión: existen todos los archivos que se guardan y los iconos del manifiesto', () => {
  const fs = require('node:fs'), path = require('node:path'), raiz = path.join(__dirname, '..');
  const lista = [...fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').match(/ARCHIVOS = \[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const iconos = JSON.parse(fs.readFileSync(path.join(raiz, 'manifest.webmanifest'), 'utf8')).icons.map(i => i.src);
  for (const a of [...lista, ...iconos]) assert.ok(fs.existsSync(path.join(raiz, a)), a);
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  for (const [, a] of html.matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g)) assert.ok(lista.includes(a), 'falta en sw.js: ' + a);
});

const H = 3600e3, gana = (m, nivel, ahora, x = {}) => P.premiar(m, { nivel, pistas: 0, repetido: false, ahora, ...x });

test('recompensas: según el nivel, en orden y bajando cuando se agotan', () => {
  const m = {}; let t = 0; const da = n => gana(m, n, t += 6 * H);
  assert.deepEqual([0, 1, 2, 3, 4].map(() => da('D').i), [18, 19, 20, 21, 22]);
  assert.equal(da('D').i, 6);
  for (let i = 0; i < 6; i++) assert.equal(da('F').i, i);
  assert.deepEqual(da('F'), { no: 'nivel' });
  for (let i = 7; i < 18; i++) assert.equal(da('M').i, i);
  assert.equal(P.hechos(m), P.TOTAL); assert.ok(P.tiene(P.sala(m), P.TOTAL));
  assert.deepEqual(da('D'), { no: 'todo' });
});

test('recompensas: una cada 6 horas, y en la espera solo la cambia otra de mayor nivel', () => {
  const m = {};
  assert.equal(gana(m, 'F', 1000).i, 0);
  assert.equal(P.mejora(m), 1);
  assert.deepEqual(gana(m, 'F', 1000 + H), { no: 'espera' });
  const a = gana(m, 'M', 1000 + 2 * H); assert.equal(a.i, 6); assert.equal(a.quita, 0); assert.deepEqual(P.sala(m), [0, 1, 0]);
  assert.deepEqual(gana(m, 'M', 1000 + 3 * H), { no: 'espera' });
  const b = gana(m, 'D', 1000 + 4 * H); assert.equal(b.i, 18); assert.equal(b.quita, 6); assert.deepEqual(P.sala(m), [0, 0, 1]);
  assert.equal(P.mejora(m), -1);
  assert.equal(P.espera(m, 1000 + 4 * H), 2 * H); // la espera cuenta desde la primera
  assert.equal(P.espera(m, 1000 + 6 * H), 0);
  const c = gana(m, 'F', 1000 + 6 * H); assert.equal(c.i, 0); assert.equal(c.quita, undefined); assert.deepEqual(P.sala(m), [1, 0, 1]);
});

test('recompensas: en la espera no se cambia por otra del mismo nivel aunque el reto sea mayor', () => {
  const m = { sala: [0, 0, 5] };
  assert.equal(gana(m, 'M', 0).i, 6);
  assert.deepEqual(gana(m, 'D', H), { no: 'espera' });
  assert.deepEqual(P.sala(m), [0, 1, 5]);
});

test('recompensas: cada pista baja un nivel y los retos repetidos no cuentan', () => {
  const con = (n, pistas) => gana({}, n, 0, { pistas }).i ?? 'no';
  assert.deepEqual([0, 1, 2, 3].map(p => con('D', p)), [18, 6, 0, 'no']);
  assert.deepEqual([0, 1, 2].map(p => con('M', p)), [6, 0, 'no']);
  assert.deepEqual([0, 1].map(p => con('F', p)), [0, 'no']);
  assert.deepEqual(gana({}, 'D', 0, { repetido: true }), { no: 'repetido' });
});

test('se conservan los accesos de la versión anterior y el reloj atrasado no bloquea', () => {
  const ruta = {}; for (let i = 0; i < 20; i++) ruta[i] = { e: 1, n: 1 }; ruta[20] = { e: 0, n: 2 };
  assert.deepEqual(P.sala({ ruta }), [6, 12, 2]);
  assert.deepEqual(P.sala({}), [0, 0, 0]);
  assert.equal(P.espera({ turno: { t: 5 * H, k: 0 } }, H), 0);
});

test('estrellas y logros', () => {
  const m = {}, base = { ganado: true, victoria: true, pistas: 0, fallos: 0, rondas: 2, meta: 2, comprobaciones: 4, nivel: 'M', fichas: [1, 2], hoy: '', repetido: false, ahora: 0 };
  assert.equal(P.estrellas({ ...base, ganado: false }), 0);
  assert.equal(P.estrellas({ ...base, pistas: 1, victoria: false }), 1);
  assert.equal(P.estrellas({ ...base, victoria: false, rondas: 3 }), 2);
  assert.equal(P.estrellas({ ...base, victoria: false, rondas: 4 }), 1);
  const a = P.apuntar(m, base);
  assert.equal(a.estrellas, 3); assert.equal(a.premio.i, 6);
  assert.ok(a.nuevos.some(l => l.id === 'primero'));
  const b = P.apuntar(m, { ...base, ganado: false, victoria: false });
  assert.equal(b.nuevos.length, 0); assert.equal(b.premio, null);
});

test('días seguidos: cruza de año y aguanta hasta jugar hoy', () => {
  const d = { 20261230: 1, 20261231: 3 };
  assert.equal(P.seguidos(d, new Date(2027, 0, 1)), 2);
  d['20270101'] = 2;
  assert.equal(P.seguidos(d, new Date(2027, 0, 1)), 3);
  assert.equal(P.seguidos(d, new Date(2027, 0, 3)), 0);
});

test('sala: una foto por nivel y cantidad, cuatro cámaras y todo se guarda sin conexión', () => {
  const fs = require('node:fs'), path = require('node:path'), raiz = path.join(__dirname, '..'), sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
  assert.equal(P.ACCESOS.length, P.GRUPOS.reduce((n, g) => n + g.hay, 0));
  const SALA = eval(/const SALA = (\[.*\]);/.exec(sw)[1]);
  assert.deepEqual([...SALA].sort(), fs.readdirSync(path.join(raiz, 'sala')).map(f => 'sala/' + f).sort());
});
