// Small JSON wrapper around localStorage. Everything still works when storage is blocked:
// reads fall back to the default and writes are dropped.
const PREFIX = "humpsos:";

export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch { /* storage unavailable */ }
  }
};
