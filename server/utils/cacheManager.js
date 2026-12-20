/**
 * Simple bounded in-memory TTL cache for small catalog collections.
 * Preserves the createCache / getOrLoad / invalidate / invalidatePrefix API.
 */
const createCache = ({
  name = "default",
  maxEntries = 150,
  defaultTtlMs = 45_000,
} = {}) => {
  const store = new Map();
  let hits = 0;
  let misses = 0;

  const set = (key, value, ttlMs = defaultTtlMs) => {
    if (store.has(key)) {
      store.delete(key);
    } else if (store.size >= maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) store.delete(oldestKey);
    }
    store.set(key, { value, expiresAt: Date.now() + Math.max(50, ttlMs) });
  };

  const get = (key) => {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      return undefined;
    }
    return entry.value;
  };

  const getOrLoad = async (key, loader, options = {}) => {
    const cached = get(key);
    if (cached !== undefined) {
      hits += 1;
      return cached;
    }
    misses += 1;
    const value = await loader();
    set(key, value, options.ttlMs ?? defaultTtlMs);
    return value;
  };

  const invalidate = (key) => {
    store.delete(key);
  };

  const invalidatePrefix = (prefix) => {
    for (const key of store.keys()) {
      if (key.startsWith(prefix)) store.delete(key);
    }
  };

  const clear = () => {
    store.clear();
    hits = 0;
    misses = 0;
  };

  const getStats = () => ({ name, size: store.size, hits, misses });

  return { get, set, getOrLoad, invalidate, invalidatePrefix, clear, getStats };
};

module.exports = { createCache };
