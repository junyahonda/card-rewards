import test from 'node:test';
import assert from 'node:assert/strict';
import { purchaseRates, rankCandidates, quarterIsCurrent, normalizeSpending } from '../rewards.js';
const q4 = new Date('2026-12-06T12:00:00Z');
const spend = values => ({groceries:0,gas:0,online:0,dining:0,entertainment:0,other:0,...values});
test('Q4 category bonuses and dining stack use separate activation/cap settings', () => {
  assert.deepEqual(purchaseRates('dining',true,true,q4),{chase:7,discover:5});
  assert.deepEqual(purchaseRates('dining',false,true,q4),{chase:3,discover:5});
  assert.deepEqual(purchaseRates('dining',false,false,q4),{chase:3,discover:1});
  assert.deepEqual(purchaseRates('groceries',true,true,q4),{chase:5,discover:1});
  assert.deepEqual(purchaseRates('entertainment',true,true,q4),{chase:1,discover:5});
  assert.deepEqual(purchaseRates('utilities',true,false,q4),{chase:1,discover:1});
  assert.deepEqual(purchaseRates('drugstores',true,true,q4),{chase:3,discover:1});
  assert.deepEqual(purchaseRates('travel',true,true,q4),{chase:5,discover:1});
});
test('expired quarter cannot silently recommend old bonuses', () => {
  assert.equal(quarterIsCurrent(new Date('2027-01-02')),false);
  assert.equal(quarterIsCurrent(new Date('2026-09-30')),false);
  assert.deepEqual(purchaseRates('dining',true,true,new Date('2027-01-02')),{chase:3,discover:1});
});
test('picker honors independent Amex caps and optimal use of existing dining card', () => {
  const ranked = rankCandidates(spend({groceries:1000,gas:1000,online:1000,dining:1000}));
  assert.equal(ranked.find(c => c.id === 'amex').extra,360);
  assert.equal(ranked.find(c => c.id === 'citi').extra,360);
  assert.equal(ranked.find(c => c.id === 'savor').extra,240);
  assert.ok(rankCandidates(spend({dining:1000})).every(c => c.extra === 0));
});
test('ranking changes with spending and empty wallet spend is zero', () => {
  assert.equal(rankCandidates(spend({groceries:400,gas:150,online:200,dining:250,entertainment:100,other:500}))[0].id,'amex');
  assert.equal(rankCandidates(spend({other:2000}))[0].id,'citi');
  assert.equal(rankCandidates(spend({entertainment:2000}))[0].id,'savor');
  assert.ok(rankCandidates(spend({})).every(c => c.extra === 0));
});
test('invalid inputs never create negative, infinite or misleading estimates', () => {
  for (const bad of [-1,NaN,Infinity,100001,'bad',1.5]) assert.throws(() => normalizeSpending(spend({gas:bad})),RangeError);
});
