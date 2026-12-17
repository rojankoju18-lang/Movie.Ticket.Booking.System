const test = require('node:test');
const assert = require('node:assert/strict');
const { getSeatLabels } = require('../src/utils/seatLabels');

test('creates seat labels from capacity with ten seats per row', () => {
  assert.deepEqual(getSeatLabels(3), ['A1', 'A2', 'A3']);
  assert.equal(getSeatLabels(11)[9], 'A10');
  assert.equal(getSeatLabels(11)[10], 'B1');
});

test('continues row labels after Z', () => {
  assert.equal(getSeatLabels(261)[260], 'AA1');
});
