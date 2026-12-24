/** Runs `fn` until it resolves, up to `attempts` times, waiting `baseMs * 2^n` with jitter between tries. */
export async function withRetry(fn, { attempts = 3, baseMs = 200, retryIf = () => true } = {}) {
  for (let n = 0; ; n++) {
    try {
      return await fn();
    } catch (error) {
      if (n + 1 >= attempts || !retryIf(error)) throw error;
      await new Promise((r) => setTimeout(r, baseMs * 2 ** n * (0.5 + Math.random() / 2)));
    }
  }
}
