import test from 'node:test';
import assert from 'node:assert/strict';
import { omkarPosts, searchUrl } from './omkar.mjs';
test('search URL encodes the query and requests recent posts', () => {
  const url = searchUrl('http://localhost:8000/', 'наша новинка');
  assert.equal(url.pathname, '/search/posts');
  assert.equal(url.searchParams.get('query'), 'наша новинка');
  assert.equal(url.searchParams.get('sort'), 'recent');
});
test('Omkar search results are normalized and deduplicated', () => {
  const post = { id: '123', code: 'Ab_C', text: 'Наша новинка', author: { username: 'brand' }, published_at: '2026-12-01T10:00:00Z' };
  const posts = omkarPosts({ threads: [{ posts: [post, post, { ...post, id: '124', is_reply: true }] }] });
  assert.equal(posts.length, 1);
  assert.equal(posts[0].username, 'brand');
  assert.equal(posts[0].permalink, 'https://www.threads.com/t/Ab_C');
});
