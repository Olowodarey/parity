/** Minimal JSON fetch with timeout, one retry, and descriptive errors. Uses global fetch (Node 18+). */
export async function fetchJson<T = unknown>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000,
  retries = 1,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`); // transient — retry
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        // 4xx (except 429) is not retryable
        throw new NonRetryableError(
          `HTTP ${res.status} ${res.statusText} for ${redactUrl(url)}${body ? ` — ${body.slice(0, 200)}` : ''}`,
        );
      }
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      if (err instanceof NonRetryableError) throw err;
      if (attempt < retries) {
        await delay(300 * (attempt + 1));
        continue;
      }
      throw describe(err, url, timeoutMs);
    } finally {
      clearTimeout(timer);
    }
  }

  throw describe(lastError, url, timeoutMs);
}

class NonRetryableError extends Error {}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function describe(err: unknown, url: string, timeoutMs: number): Error {
  const safeUrl = redactUrl(url);
  if (err instanceof Error) {
    if (err.name === 'AbortError')
      return new Error(`Request timed out after ${timeoutMs}ms: ${safeUrl}`);
    const cause = (err as { cause?: { code?: string } }).cause;
    if (cause?.code)
      return new Error(`${err.message} (${cause.code}) for ${safeUrl}`);
    // The raw error message can embed the full URL (e.g. "fetch failed" wrappers);
    // never propagate it verbatim since it may carry a key in the query string.
    return new Error(`${err.message} for ${safeUrl}`);
  }
  return new Error(`Request failed for ${safeUrl}`);
}

/**
 * Strip the query string and any credentials from a URL before it goes into a
 * log or error message. Upstream URLs can carry an API key as a query param
 * (e.g. a `?token=` or `?apikey=`), which must never reach a client or a log.
 */
export function redactUrl(url: string): string {
  try {
    const u = new URL(url);
    u.username = '';
    u.password = '';
    const q = u.search ? '?[redacted]' : '';
    return `${u.origin}${u.pathname}${q}`;
  } catch {
    return url.split('?')[0];
  }
}
