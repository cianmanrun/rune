import test from 'node:test';
import assert from 'node:assert/strict';
import {allocation, solToLamports, etchingFile} from '../web/rules.mjs';
const quote = total => allocation({order: 7n,total,lots: 10n,price: 2n,minimum: 8n});
test('minimum demand refunds the whole order', () => assert.deepEqual(quote(7n), {filled:0n,cost:0n,refund:14n}));
test('an exact fill settles the fixed price', () => assert.deepEqual(quote(10n), {filled:7n,cost:14n,refund:0n}));
test('excess demand rounds down and refunds the rest', () => assert.deepEqual(quote(20n), {filled:3n,cost:6n,refund:8n}));
test('prices preserve lamport precision', () => {
  assert.equal(solToLamports('1.000000001'),1000000001n);
  assert.throws(() => solToLamports('0.0000000001'));
});
test('etching plan contains the chosen rune and fixed supply', () => {
  assert.match(etchingFile('RUNE•BELL','750'), /rune: RUNE•BELL[\s\S]*premine: 750/);
});
