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

test('camino: retos distintos, variantes jugables y comprobaciones suficientes', () => {
  assert.equal(P.RUTA.length, 24);
  assert.equal(new Set(P.RUTA.map(r => r.cod)).size, 24);
  P.RUTA.forEach((r, i) => [0, 1, 2].forEach(n => {
    const cod = P.codigo(i, n), g = Motor.crear(cod[0], cod.slice(2));
    assert.match(cod, /^[FMD]-[A-Z0-9]{3,10}$/);
    if (r.regla === 'max') assert.ok(Motor.suficientes(g) >= g.par.q);
  }));
});

test('estrellas, desbloqueo y logros', () => {
  const m = {}, base = { ganado: true, victoria: true, pistas: 0, fallos: 0, rondas: 2, meta: 2, comprobaciones: 4, nivel: 'M', fichas: [1, 2], ruta: 0, hoy: '' };
  assert.equal(P.estrellas({ ...base, ganado: false }), 0);
  assert.equal(P.estrellas({ ...base, pistas: 1, victoria: false }), 1);
  assert.equal(P.estrellas({ ...base, victoria: false, rondas: 3 }), 2);
  assert.equal(P.estrellas({ ...base, victoria: false, rondas: 4 }), 1);
  assert.ok(!P.abierto({}, 1));
  const a = P.apuntar(m, base);
  assert.equal(a.estrellas, 3);
  assert.ok(a.nuevos.some(l => l.id === 'primero'));
  assert.ok(P.abierto(m.ruta, 1) && !P.abierto(m.ruta, 2));
  const b = P.apuntar(m, { ...base, ganado: false, victoria: false });
  assert.equal(b.nuevos.length, 0);
  assert.deepEqual(m.ruta[0], { e: 3, n: 2 });
});

test('días seguidos: cruza de año y aguanta hasta jugar hoy', () => {
  const d = { 20261230: 1, 20261231: 3 };
  assert.equal(P.seguidos(d, new Date(2027, 0, 1)), 2);
  d['20270101'] = 2;
  assert.equal(P.seguidos(d, new Date(2027, 0, 1)), 3);
  assert.equal(P.seguidos(d, new Date(2027, 0, 3)), 0);
});

test('sala: hay una foto por cada estado, cuatro cámaras y todo se guarda sin conexión', () => {
  const fs = require('node:fs'), path = require('node:path'), raiz = path.join(__dirname, '..'), sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
  assert.equal(P.ACCESOS.length, P.RUTA.length);
  const SALA = eval(/const SALA = (\[.*\]);/.exec(sw)[1]);
  assert.deepEqual([...SALA].sort(), fs.readdirSync(path.join(raiz, 'sala')).map(f => 'sala/' + f).sort());
});
