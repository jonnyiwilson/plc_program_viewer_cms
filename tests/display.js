'use strict';

// Headless view checks against a minimal DOM. No layout engine or network.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
class Element {
  constructor() {
    this.children = [];
    this.listeners = {};
  }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  append(...items) { this.children.push(...items); }
  replaceChildren() { this.children = []; }
  insertRow() {
    const row = new Element();
    row.cells = row.children;
    this.append(row);
    return row;
  }
  insertCell() {
    const cell = new Element();
    this.append(cell);
    return cell;
  }
}
const elements = new Map();
for (const [, id, attrs] of read('index.html').matchAll(/ id="([^"]+)"([^>]*)>/g)) {
  assert(!elements.has(id));
  const el = new Element();
  el.checked = attrs.includes('checked');
  elements.set(id, el);
}
const get = id => elements.get(id);
const document = {getElementById: get, createElement: () => new Element(), createTextNode: s => s};
const context = vm.createContext({document});
for (const file of ['model.js', 'view.js']) vm.runInContext(read(file), context, {filename: file});
assert.equal(get('headline').textContent, 'Waiting for XV-101');
const headings = ['No end position', 'Waiting for XV-101', 'Open feedback received', 'Limits disagree'];
for (let n = 0; n < 32; n++) {
  const [open, closed, valid, fresh, swapped] = [1, 2, 4, 8, 16].map(bit => Boolean(n & bit));
  for (const [name, value] of Object.entries({open, closed, valid, fresh, swapped})) {
    get(name).checked = value;
    get(name).listeners.change();
  }
  const index = swapped ? 2 * closed + open : 2 * open + closed;
  const expected = !fresh ? 'Data out of date' : !valid ? 'Input quality bad' : headings[index];
  assert.equal(get('headline').textContent, expected);
  assert.equal(get('feedback').textContent === 'Hidden', !fresh || !valid);
  assert.equal(get('condition').textContent === 'Satisfied', valid && fresh && index === 2);
  assert.equal(get('signals').children[0].cells[3].textContent, swapped ? 'ClosedFb' : 'OpenFb');
  assert.equal(get('branches').children.filter(e => e.className === 'active').length, 1);
}
get('reset').listeners.click();
assert.equal(get('headline').textContent, 'Waiting for XV-101');
assert.equal(get('swapped').checked, false);
console.log('PASS: initial display, 32 combinations and reset using a simulated DOM.');
