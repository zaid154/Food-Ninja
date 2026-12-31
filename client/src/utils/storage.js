export const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const readArrayStorage = (key) => {
  const val = readStorage(key, []);
  return Array.isArray(val) ? val : [];
};

export const writeStorage = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
};

export const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {}
};
