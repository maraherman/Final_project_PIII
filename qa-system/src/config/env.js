export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export const API_TIMEOUT_MS = Number(
  import.meta.env.VITE_API_TIMEOUT_MS ?? "15000"
);

export const API_WITH_CREDENTIALS =
  String(import.meta.env.VITE_API_WITH_CREDENTIALS ?? "false").toLowerCase() ===
  "true";

function toWsUrl(httpUrl) {
  try {
    const u = new URL(httpUrl);
    u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    const base = u.toString().replace(/\/$/, "");
    return base + "/ws";
  } catch {
    return null;
  }
}

export const WS_URL =
  (import.meta.env.VITE_WS_URL && String(import.meta.env.VITE_WS_URL)) ||
  toWsUrl(API_BASE_URL) ||
  "ws://localhost:8080/ws";

export const WS_RECONNECT_INITIAL_MS = Number(
  import.meta.env.VITE_WS_RECONNECT_INITIAL_MS ?? "500"
);

export const WS_RECONNECT_MAX_MS = Number(
  import.meta.env.VITE_WS_RECONNECT_MAX_MS ?? "5000"
);



