import test from 'node:test';
import assert from 'node:assert/strict';
import { prospectPrompt, parseProspectReviews } from './prospect-ai.mjs';

test('prompt includes both reference cases and treats posts as data', () => {
  const prompt = prospectPrompt([{ text: 'Тестовый пост' }]);
  assert.match(prompt, /Пекарня/);
  assert.match(prompt, /клубнику в шоколаде/);
  assert.match(prompt, /Тестовый пост/);
});
test('validates verdicts and rejects low scores', () => {
  const reviews = parseProspectReviews(JSON.stringify({ results: [
    { id: 1, accept: true, score: 40, reason: 'Личный пост' },
    { id: 0, accept: true, score: 80, reason: 'Продажа десертов' }
  ] }), 2);
  assert.equal(reviews[0].accept, true);
  assert.equal(reviews[1].accept, false);
  assert.throws(() => parseProspectReviews('{"results":[]}', 1));
  assert.throws(() => parseProspectReviews('{"results":[{"id":0,"accept":"true","score":90,"reason":"x"}]}', 1));
});
