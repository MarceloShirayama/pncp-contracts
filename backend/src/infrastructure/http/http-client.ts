function computeDelay(attempt: number): number {
  const baseDelay = 1000;
  const maxDelay = 30000;
  const exponentialDelay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
  const jitter = Math.floor(Math.random() * 1001) - 500;
  return Math.max(1, exponentialDelay + jitter);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const TIMEOUT_MS = 60_000;

function mergeSignal(externalSignal: AbortSignal | undefined, timeout: number): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeout);
  if (!externalSignal) return timeoutSignal;
  if (externalSignal.aborted) return externalSignal;
  return AbortSignal.any([externalSignal, timeoutSignal]);
}

export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = 10,
  shouldAbort?: () => boolean,
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    if (shouldAbort?.()) throw new Error('Importação cancelada');

    try {
      const mergedSignal = mergeSignal(options?.signal, TIMEOUT_MS);
      const response = await fetch(url, { ...options, signal: mergedSignal });

      const isRetryable = response.status === 429 || response.status >= 500;
      if (!isRetryable) {
        return response;
      }

      if (attempt === retries) {
        throw new Error(`HTTP ${response.status} after ${retries} retries`);
      }

      const retryAfter = response.headers.get('Retry-After');
      const delayMs = retryAfter ? Number.parseInt(retryAfter, 10) * 1000 : computeDelay(attempt);

      console.warn(`[fetchWithRetry] attempt=${attempt}/${retries} status=${response.status} delay=${delayMs}ms`);

      await delay(delayMs);
      lastError = null;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (shouldAbort?.()) throw new Error('Importação cancelada');

      if (attempt === retries) {
        throw lastError;
      }

      const delayMs = computeDelay(attempt);
      console.warn(`[fetchWithRetry] attempt=${attempt}/${retries} error=${lastError.message} delay=${delayMs}ms`);

      await delay(delayMs);
    }
  }

  throw lastError ?? new Error('Unexpected retry exhaustion');
}
