export function omkarPosts(input) {
  const root = typeof input === 'string' ? JSON.parse(input) : input;
  const posts = new Map();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (typeof value.text === 'string' && (value.code || value.id) && value.author) {
      const code = String(value.code || '');
      const id = String(value.id || code);
      if (!id) return;
      const username = String(value.author?.username || '');
      const link = String(value.link || '');
      const permalink = /^https:\/\/(?:www\.)?threads\.com\//i.test(link) ? link :
        (/^[A-Za-z0-9_-]+$/.test(code) ? 'https://www.threads.com/t/' + code : '');
      if (!posts.has(id)) posts.set(id, { id: 'omkar-' + id, text: value.text, username,
        permalink, timestamp: Number.isFinite(Date.parse(value.published_at)) ? new Date(value.published_at).toISOString() : new Date().toISOString() });
      return;
    }
    for (const key of ['threads', 'posts', 'items', 'data', 'results']) visit(value[key]);
  }
  visit(root);
  return [...posts.values()];
}
