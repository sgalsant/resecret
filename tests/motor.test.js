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
