const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "nadhari_token";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable (private mode); user simply stays logged in until reload */
  }
};

async function request(method, path, { body, raw, auth = true } = {}) {
  const headers = {};
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (raw) headers["Content-Type"] = raw.type || "application/octet-stream";

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---- auth ----
export async function signUp(email, password) {
  const data = await request("POST", "/api/auth/signup", { body: { email, password }, auth: false });
  setToken(data.token);
  return data.user;
}

export async function logIn(email, password) {
  const data = await request("POST", "/api/auth/login", { body: { email, password }, auth: false });
  setToken(data.token);
  return data.user;
}

export function logOut() {
  setToken(null);
}

// Returns the logged-in user, or null if there's no valid session.
export async function getCurrentUser() {
  if (!getToken()) return null;
  try {
    return (await request("GET", "/api/auth/me")).user;
  } catch (err) {
    if (err.status === 401) setToken(null);
    return null;
  }
}

export const requestPasswordReset = (email) =>
  request("POST", "/api/auth/forgot", { body: { email }, auth: false });

export async function resetPassword(token, password) {
  const data = await request("POST", "/api/auth/reset", { body: { token, password }, auth: false });
  setToken(data.token);
  return data.user;
}

// ---- listings ----
export const fetchListings = async () => (await request("GET", "/api/listings")).listings;
export const createListing = async (listing) =>
  (await request("POST", "/api/listings", { body: listing })).listing;
export const deleteListing = (id) => request("DELETE", `/api/listings/${encodeURIComponent(id)}`);

// ---- images ----
export async function uploadImageBlob(blob) {
  return (await request("POST", "/api/uploads", { raw: blob })).url;
}
export function deleteUploadedImage(url) {
  const file = String(url || "").match(/\/uploads\/([0-9a-f-]{36}\.jpg)$/)?.[1];
  if (!file) return Promise.resolve();
  return request("DELETE", `/api/uploads/${file}`).catch(() => {});
}

// ---- orders ----
export const fetchOrders = async () => (await request("GET", "/api/orders")).orders;
export const createOrder = async (items) =>
  (await request("POST", "/api/orders", {
    body: { items: items.map((i) => ({ id: i.id, quantity: i.quantity || 1 })) },
  })).order;