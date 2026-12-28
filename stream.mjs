// Непрерывный поиск: по одной фразе, результаты обрабатываются сразу.
export function createStream({ jobs, run, enabled = () => true, minGap = 45, maxGap = 300, onError = () => {}, now = Date.now }) {
  const state = jobs.map((job, order) => ({ ...job, order, last: 0, runs: 0, hits: 0 }));
  let gap = minGap, nextAt = 0, streak = 0, busy = false, lastError = '', lastOk = 0;

  // Чем дольше фразу не проверяли и чем чаще она давала лиды, тем раньше её очередь.
  function pick() {
    const t = now();
    const priority = j => (j.last ? t - j.last : 1e15) * (j.weight || 1) * (1 + Math.min(j.hits, 3) / 2);
    return state.reduce((best, j) => priority(j) > priority(best) ? j : best);
  }

  async function step({ force = false } = {}) {
    if (busy || (!force && (!enabled() || now() < nextAt))) return null;
    busy = true;
    const job = pick();
    try {
      const result = await run(job, job.runs);
      job.hits += result?.added || 0;
      lastError = ''; lastOk = now();
      if (++streak >= 40) { gap = Math.max(minGap, gap * 0.9); streak = 0; }
      nextAt = now() + gap * 1000;
      return result;
    } catch (error) {
      streak = 0;
      const message = String(error.message || error);
      const wait = error.retryAfter || Number(message.match(/paused for (\d+) s/)?.[1]) || 0;
      if (wait || /rate limit|429|1675004/i.test(message)) gap = Math.min(maxGap, gap * 1.5);
      nextAt = now() + Math.max(wait, gap) * 1000;
      if (message.replace(/\d+/g, '') !== lastError.replace(/\d+/g, '')) onError(error);
      lastError = message;
      throw error;
    } finally {
      job.last = now(); job.runs++; busy = false;
    }
  }

  return { step, status: () => ({ gap: Math.round(gap), nextAt, lastOk, lastError }) };
}
