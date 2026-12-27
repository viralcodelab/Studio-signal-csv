import test from 'node:test';
import assert from 'node:assert/strict';
import { searchBatch } from './omkar-batch.mjs';
test('all queries run with bounded concurrency and partial failures', async () => {
  let active = 0, peak = 0;
  const results = await searchBatch(['a','b','c','d'], async keyword => {
    active++; peak = Math.max(peak, active);
    await new Promise(resolve => setTimeout(resolve, 5));
    active--;
    if (keyword === 'b') throw new Error('test failure');
    return [keyword];
  }, 2);
  assert.equal(peak, 2);
  assert.deepEqual(results.map(r => r.keyword), ['a','b','c','d']);
  assert.equal(results[1].error, 'test failure');
  assert.deepEqual(results[3].posts, ['d']);
});

test('stops remaining searches after repeated matching errors', async () => {
  let calls = 0;
  const results = await searchBatch(Array.from({ length: 20 }, (_, i) => String(i)), async () => {
    calls++;
    throw new Error('upstream returned no data');
  }, 3, { stopOnError: message => message.includes('returned no data') });
  assert.ok(calls < 20);
  assert.equal(results.filter(r => r.skipped).length, 20 - calls);
});
