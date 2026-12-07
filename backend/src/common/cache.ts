/**
 * Tiny in-memory TTL cache with in-flight de-duplication.
 *
 * Stores the pending promise (not just the resolved value), so concurrent calls
 * for the same key share one upstream request — this is what prevents a burst
 * of identical provider calls from tripping rate limits. A rejected promise is
 * evicted immediately so the next call retries instead of caching the failure.
 */
type Entry = { value: Promise<unknown>; expires: number };

const store = new Map<string, Entry>();

export function cached<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expires > now) {
    return hit.value as Promise<T>;
  }

  const value = fn();
  store.set(key, { value, expires: now + ttlMs });
  value.catch(() => {
    // don't cache failures — let the next call try again
    if (store.get(key)?.value === value) store.delete(key);
  });
  return value;
}

/** Clear the cache (tests / manual refresh). */
export function clearCache(): void {
  store.clear();
}
