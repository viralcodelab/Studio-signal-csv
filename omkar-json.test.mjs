import test from 'node:test';
import assert from 'node:assert/strict';
import { omkarPosts } from './omkar-json.mjs';
test('imports nested Omkar example and deduplicates posts', () => {
  const post = { id: '123', code: 'Ab_C', text: 'Наша новинка', author: { username: 'brand' }, published_at: '2026-12-01T10:00:00Z' };
  const result = omkarPosts({ threads: [{ posts: [post, post] }] });
  assert.equal(result.length, 1);
  assert.equal(result[0].username, 'brand');
  assert.equal(result[0].timestamp, post.published_at.replace('00Z','00.000Z'));
});
