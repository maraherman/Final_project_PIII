import { http } from "./http";
import { clearAccessToken, setAccessToken } from "./storage";

// Endpoints below are conventional; adjust paths/fields to match your backend.

export async function login({ email, password }) {
  // Expected response shape (example): { user: {...}, accessToken: "..." }
  return await http.post("/auth/login", { email, password });
}

export async function logout() {
  // Spring backend is stateless JWT; logout is client-side token clear.
  return { ok: true };
}

export async function me() {
  return await http.get("/auth/me");
}

export function persistAccessToken(token) {
  setAccessToken(token);
}

export function clearSession() {
  clearAccessToken();
}


