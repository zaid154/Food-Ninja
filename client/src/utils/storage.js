export const readStorage = (key, fallback) => {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
};

export const readArrayStorage = (key) => {
    const value = readStorage(key, []);
    return Array.isArray(value) ? value : [];
};

export const writeStorage = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {}
};
