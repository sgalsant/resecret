const test = require('node:test');
const assert = require('node:assert/strict');
const Motor = require('../motor.js');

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
