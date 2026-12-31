import { API_BASE_URL } from "./Constants";

const TTL_MS = 15_000;
let cache = null;
let exp = 0;
let inFlight = null;

const reset = () => {
  cache = null;
  exp = 0;
  inFlight = null;
};

if (typeof window !== "undefined") {
  window.addEventListener("store_settings_updated", reset);
}

// Share one in-flight request across components.
export const fetchStoreSettings = async ({ force = false } = {}) => {
  if (typeof fetch === "undefined") return null;
  if (!force && cache && Date.now() < exp) return cache;
  if (!force && inFlight) return inFlight;

  const req = Promise.resolve()
    .then(() => fetch(`${API_BASE_URL}/settings`))
    .then((res) => (res && res.ok !== false && typeof res.json === "function" ? res.json() : null))
    .then((data) => {
      if (!data?.settings) return null;
      cache = data.settings;
      exp = Date.now() + TTL_MS;
      return cache;
    })
    .catch(() => null)
    .finally(() => {
      if (inFlight === req) inFlight = null;
    });

  inFlight = req;
  return req;
};
