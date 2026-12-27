export function omkarPosts(root) {
  const posts = new Map();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (typeof value.text === 'string' && (value.code || value.id) && value.author) {
      if (value.is_reply || value.is_unavailable || value.author.is_private) return;
      const id = String(value.id || value.code);
      const code = String(value.code || '');
      const link = String(value.link || '');
      const permalink = /^https:\/\/(?:www\.)?threads\.com\//i.test(link) ? link :
        (/^[A-Za-z0-9_-]+$/.test(code) ? 'https://www.threads.com/t/' + code : '');
      if (!id || !permalink || !value.text.trim()) return;
      const stamp = Date.parse(value.published_at);
      posts.set(id, { id, text: value.text, username: String(value.author.username || ''), permalink,
        timestamp: Number.isFinite(stamp) ? new Date(stamp).toISOString() : '' });
      return;
    }
    for (const key of ['threads', 'posts', 'items', 'data', 'results']) visit(value[key]);
  }
  visit(root);
  return [...posts.values()];
}

export function searchUrl(base, query) {
  const url = new URL(base.replace(/\/+$/, '') + '/search/posts');
  url.searchParams.set('query', query);
  url.searchParams.set('sort', 'recent');
  return url;
}
