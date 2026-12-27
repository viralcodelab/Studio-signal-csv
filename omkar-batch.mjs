export async function searchBatch(terms, search, concurrency = 3, { stopOnError = () => false, failureLimit = 3 } = {}) {
  const results = new Array(terms.length);
  let next = 0;
  let stopped = false;
  let matchingFailures = 0;
  async function worker() {
    while (!stopped && next < terms.length) {
      const index = next++;
      const keyword = terms[index];
      try {
        results[index] = { keyword, posts: await search(keyword) };
        matchingFailures = 0;
      }
      catch (error) {
        const message = String(error.message || error);
        results[index] = { keyword, error: message };
        if (stopOnError(message) && ++matchingFailures >= failureLimit) stopped = true;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(terms.length, Math.max(1, concurrency)) }, worker));
  for (let i = 0; i < terms.length; i++) {
    if (!results[i]) results[i] = { keyword: terms[i], skipped: true };
  }
  return results;
}
