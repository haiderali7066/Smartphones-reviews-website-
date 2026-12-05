interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface PublicCacheStore {
  entries: Map<string, CacheEntry<unknown>>;
  inflight: Map<string, Promise<unknown>>;
}

const globalForCache = globalThis as typeof globalThis & {
  __nexarenaPublicCache?: PublicCacheStore;
};

function getStore(): PublicCacheStore {
  if (!globalForCache.__nexarenaPublicCache) {
    globalForCache.__nexarenaPublicCache = {
      entries: new Map(),
      inflight: new Map(),
    };
  }
  return globalForCache.__nexarenaPublicCache;
}

/**
 * Coalesces concurrent requests and caches verified MongoDB public reads
 * for a short TTL (15s by default) so streaming sections & navigations resolve fast.
 */
export async function getCachedOrFetch<T>(
  key: string,
  fetcher: () => Promise<{ value: T; cacheable: boolean }>,
  ttlMs = 15_000
): Promise<T> {
  const store = getStore();
  const now = Date.now();
  const existing = store.entries.get(key);
  if (existing && existing.expiresAt > now) {
    return existing.value as T;
  }

  const pending = store.inflight.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const run = fetcher()
    .then(({ value, cacheable }) => {
      if (cacheable) {
        store.entries.set(key, {
          value,
          expiresAt: Date.now() + ttlMs,
        });
      }
      return value;
    })
    .finally(() => {
      store.inflight.delete(key);
    });

  store.inflight.set(key, run);
  return run;
}

export function invalidatePublicCache(prefix?: string): void {
  const store = getStore();
  if (!prefix) {
    store.entries.clear();
    return;
  }
  for (const key of store.entries.keys()) {
    if (key.startsWith(prefix)) {
      store.entries.delete(key);
    }
  }
}
