import test from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, loadSpending, saveSpending } from '../spending-store.js';

const values = { groceries:400, gas:150, online:321, dining:250, entertainment:100, other:500 };

test('valid spending survives serialization and can be cleared', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  assert.equal(loadSpending(storage), null);
  assert.equal(saveSpending(storage, values), true);
  assert.deepEqual(loadSpending(storage), values);
  data.delete(STORAGE_KEY);
  assert.equal(loadSpending(storage), null);
});

test('malformed or invalid saved data cannot become an estimate', () => {
  for (const raw of ['no json', 'null', '{}', '[]', JSON.stringify({...values, online:-50}), JSON.stringify({...values, online:100001}), JSON.stringify({...values, online:1.5}), JSON.stringify({...values, online:'321'})]) {
    assert.equal(loadSpending({getItem: () => raw}), null);
  }
});

test('denied or exhausted device storage never prevents calculations', () => {
  const denied = {getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); }};
  assert.equal(loadSpending(denied), null);
  assert.equal(saveSpending(denied, values), false);
  assert.equal(loadSpending(undefined), null);
  assert.equal(saveSpending(undefined, values), false);
});
