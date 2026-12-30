'use strict';

// A read-only model. These addresses and tags exist only in this demonstration.
const points = [
  { tag: 'ZSO-101', terminal: 'X1:11-12', channel: 'DI-00', variable: 'OpenFb' },
  { tag: 'ZSC-101', terminal: 'X1:13-14', channel: 'DI-01', variable: 'ClosedFb' }
];

const cases = {
  0: ['Input quality bad', 'Neither limit can be confirmed. Check the input quality for both channels.', 'fault'],
  1: ['Limits disagree', 'Both position switches are on. The two signals do not establish a valid position.', 'fault'],
  2: ['Waiting for XV-101', 'Closed feedback is present. The simulated pump requires open feedback from ZSO-101.', 'wait'],
  3: ['No end position', 'Neither limit is on. A moving valve and a missing signal look the same in this snapshot.', 'wait'],
  4: ['Open feedback received', 'The valve condition is satisfied. Other pump conditions are outside this example.', 'pass'],
  stale: ['Data out of date', 'The operator display cannot confirm the current position. Last values are hidden.', 'fault']
};

// Mirror of plc/ValveStatus.st. The display handles loss of updates separately.
function valveStatus(valid, open, closed) {
  if (!valid) return 0;
  if (open && closed) return 1;
  if (closed) return 2;
  if (open) return 4;
  return 3;
}

function evaluate({ open, closed, valid, fresh, swapped }) {
  if (![open, closed, valid, fresh, swapped].every(x => typeof x === 'boolean')) {
    throw new TypeError('All five simulator inputs must be Boolean');
  }
  const inputs = swapped ? [closed, open] : [open, closed];
  const plc = valveStatus(valid, ...inputs);
  const display = fresh ? plc : 'stale';
  return { plc, display, inputs, message: cases[display], proved: display === 4 };
}

if (typeof module !== 'undefined') module.exports = { points, valveStatus, evaluate };
