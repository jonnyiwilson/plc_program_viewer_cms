'use strict';
const el = id => document.getElementById(id);
const initial = { open: false, closed: true, valid: true, fresh: true, swapped: false };

const branches = [
  [0, 'NOT InputsValid', 'Input quality bad'],
  [1, 'OpenFb AND ClosedFb', 'Conflict'],
  [2, 'ClosedFb', 'Closed only'],
  [4, 'OpenFb', 'Open only'],
  [3, 'ELSE', 'No limit']
];

function update() {
  const x = Object.fromEntries(Object.keys(initial).map(key => [key, el(key).checked]));
  const state = evaluate(x);
  const [heading, message, colour] = state.message;
  el('display').className = colour;
  el('headline').textContent = heading;
  el('message').textContent = message;
  el('condition').textContent = state.proved ? 'Satisfied' :
    (!x.fresh || !x.valid ? 'Unknown' : 'Not proved');
  el('feedback').textContent = x.fresh && x.valid ?
    ['—', 'Both limits', 'Closed only', 'Neither', 'Open only'][state.plc] : 'Hidden';
  el('quality').textContent = !x.fresh ? 'Stale' : x.valid ? 'Current' : 'Invalid';
  el('mapping').textContent = x.swapped ? 'Mapping reversed' : 'As scheduled';
  el('mapping').className = x.swapped ? 'warn' : '';
  el('signals').replaceChildren();
  for (const [i, point] of points.entries()) {
    const row = el('signals').insertRow();
    const target = x.swapped ? 1 - i : i;
    const bit = Number(state.inputs[target]);
    for (const v of [point.tag, point.terminal, point.channel, points[target].variable, bit]) {
      row.insertCell().textContent = v;
    }
    if (x.swapped) row.cells[3].className = 'warn';
  }
  el('detail').textContent = x.swapped ?
    'ZSC-101 now feeds OpenFb. Compare each field tag with its destination, even when the display looks plausible.' :
    'The bench shows the raw bits even when the HMI cannot use them. ZSO-101 feeds OpenFb via DI-00.';
  el('code').textContent = 'ValveStatus = ' + state.plc;
  el('branches').replaceChildren();
  for (const [code, test, result] of branches) {
    const item = document.createElement('div');
    const name = document.createElement('code');
    name.textContent = test;
    item.append(name, document.createTextNode(result));
    if (code === state.plc) item.className = 'active';
    el('branches').append(item);
  }
}
for (const id of Object.keys(initial)) el(id).addEventListener('change', update);
el('reset').addEventListener('click', () => {
  for (const [id, val] of Object.entries(initial)) el(id).checked = val;
  update();
});
update();
