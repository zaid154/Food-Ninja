import { API_BASE_URL } from "./Constants";

const TOKEN = "fn_token";
const USER = "loggedUser";
const ADMIN_FLAG = "adminAuth";

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN) || sessionStorage.getItem(TOKEN) || "";
  } catch {
    return "";
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (token, user) => {
  try {
    if (token) localStorage.setItem(TOKEN, token);
    if (user) localStorage.setItem(USER, JSON.stringify(user));
    sessionStorage.removeItem(ADMIN_FLAG);
    localStorage.removeItem(ADMIN_FLAG);
  } catch {}
};

export const clearAuthSession = () => {
  try {
    [TOKEN, USER, ADMIN_FLAG].forEach((k) => localStorage.removeItem(k));
    [TOKEN, ADMIN_FLAG].forEach((k) => sessionStorage.removeItem(k));
  } catch {}
};

export const authFetch = (url, opts = {}) => {
  const token = getAuthToken();
  const headers = { ...opts.headers };
  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;
  return fetch(url, { ...opts, headers, credentials: "include" });
};

export const fetchCurrentSessionUser = async () => {
  const res = await authFetch(`${API_BASE_URL}/users/me`);
  if (!res.ok) return null;
  const data = await res.json().catch(() => ({}));
  return data?.user || null;
};

export const logoutFromServer = async () => {
  try {
    await authFetch(`${API_BASE_URL}/users/logout`, { method: "POST" });
  } catch {}
  clearAuthSession();
};
