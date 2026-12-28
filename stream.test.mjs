import test from 'node:test';
import assert from 'node:assert/strict';
import { createStream } from './stream.mjs';

test('runs every phrase in turn and respects the gap', async () => {
  let t = 1_000_000; const seen = [];
  const s = createStream({ jobs: [{ term: 'a' }, { term: 'b' }, { term: 'c' }], minGap: 45, now: () => t, run: async j => { seen.push(j.term); return { added: 0 }; } });
  await s.step(); assert.equal(await s.step(), null);
  for (let i = 0; i < 2; i++) { t += 45_000; await s.step(); }
  assert.deepEqual(seen, ['a', 'b', 'c']);
});
test('waits out a pause, slows down, reports it once', async () => {
  let t = 1_000_000, errors = 0, calls = 0;
  const s = createStream({ jobs: [{ term: 'a' }], minGap: 40, now: () => t, onError: () => errors++,
    run: async () => { calls++; throw new Error('HTTP 503: paused for ' + (900 - calls) + ' s'); } });
  await assert.rejects(s.step());
  t += 800_000; assert.equal(await s.step(), null);
  t += 100_000; await assert.rejects(s.step());
  assert.equal(errors, 1); assert.equal(s.status().gap, 90);
});
