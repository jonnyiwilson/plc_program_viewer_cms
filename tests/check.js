'use strict';

const { strict: assert } = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { evaluate, points } = require('../model.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// Order is physical open limit, closed limit. Compare against the requirements,
// independently of the branches in the implementation.
const expected = [
  [false, false, 3, 3],
  [false, true,  2, 4],
  [true,  false, 4, 2],
  [true,  true,  1, 1]
];
let count = 0;
for (const [open, closed, normal, reversed] of expected) {
  for (const valid of [false, true]) {
    for (const fresh of [false, true]) {
      for (const swapped of [false, true]) {
        const scenario = { open, closed, valid, fresh, swapped };
        const result = evaluate(scenario);
        const code = valid ? (swapped ? reversed : normal) : 0;
        const label = JSON.stringify(scenario);
        assert.equal(result.plc, code, label);
        assert.equal(result.display, fresh ? code : 'stale', label);
        assert.equal(result.proved, fresh && code === 4, label);
        assert.deepEqual(result.inputs, swapped ? [closed, open] : [open, closed]);
        count++;
      }
    }
  }
}
assert.throws(() => evaluate({ open: 'false' }), TypeError);
const rows = read('electrical/signals.csv').trim().split(/\r?\n/).slice(1);
assert.equal(rows.length, points.length);
rows.forEach((row, i) => {
  const [tag, , terminal, channel, variable] = row.split(',');
  assert.deepEqual({ tag, terminal, channel, variable }, points[i]);
});
const st = read('plc/ValveStatus.st');
for (const {variable} of points) assert.match(st, new RegExp('\\b' + variable + '\\s*:\\s*BOOL'));
console.log('PASS: %d simulator combinations, invalid input, I/O cross-reference and ST declarations.', count);
