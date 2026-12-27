export async function searchBatch(terms, search, concurrency = 3) {
  const results = new Array(terms.length);
  let next = 0;
  async function worker() {
    while (next < terms.length) {
      const index = next++;
      const keyword = terms[index];
      try { results[index] = { keyword, posts: await search(keyword) }; }
      catch (error) { results[index] = { keyword, error: String(error.message || error) }; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(terms.length, Math.max(1, concurrency)) }, worker));
  return results;
}
