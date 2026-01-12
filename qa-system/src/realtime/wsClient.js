import {
  WS_RECONNECT_INITIAL_MS,
  WS_RECONNECT_MAX_MS,
  WS_URL,
} from "../config/env";
import { getAccessToken } from "../api/storage";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

// Minimal JSON-over-WebSocket client:
// - auto reconnect with backoff
// - token passed via query string (?token=...) by default
// - emits/receives messages shaped like: { type: string, payload?: any }
export function createWsClient({
  url = WS_URL,
  getToken = getAccessToken,
  reconnectInitialMs = WS_RECONNECT_INITIAL_MS,
  reconnectMaxMs = WS_RECONNECT_MAX_MS,
  protocols,
} = {}) {
  let ws = null;
  let closedByUser = false;
  let connectPromise = null;
  let reconnectDelay = reconnectInitialMs;

  const listeners = new Map(); // type -> Set(fn)

  const emitLocal = (type, payload) => {
    const set = listeners.get(type);
    if (!set) return;
    for (const fn of set) fn(payload);
  };

  const buildUrl = () => {
    const token = getToken?.();
    const u = new URL(url);
    if (token) {
      u.searchParams.set("token", token);
      console.log("[WebSocket] Building URL with token");
    } else {
      console.warn(
        "[WebSocket] No token available - connection may be rejected"
      );
    }
    const finalUrl = u.toString();
    console.log(
      "[WebSocket] Connecting to:",
      finalUrl.replace(/token=[^&]+/, "token=***")
    );
    return finalUrl;
  };

  const connectOnce = () =>
    new Promise((resolve, reject) => {
      try {
        const socket = new WebSocket(buildUrl(), protocols);
        ws = socket;

        // Protect against races: an old socket closing after a reconnect must NOT null out the new socket.
        const isStale = () => ws !== socket;

        socket.onopen = () => {
          if (isStale()) return;
          console.log("[WebSocket] Connection opened successfully");
          reconnectDelay = reconnectInitialMs;
          emitLocal("open");
          resolve();
        };

        socket.onmessage = (event) => {
          if (isStale()) return;
          try {
            const msg = JSON.parse(event.data);
            console.log("[WebSocket] Message received:", msg);
            if (msg?.type) emitLocal(msg.type, msg.payload);
            emitLocal("message", msg);
          } catch {
            console.log("[WebSocket] Non-JSON message received:", event.data);
            emitLocal("message", event.data);
          }
        };

        socket.onerror = (err) => {
          if (isStale()) return;
          console.error("[WebSocket] Error occurred:", err);
          emitLocal("error", err);
        };

        socket.onclose = (ev) => {
          if (isStale()) return;
          console.log("[WebSocket] Connection closed:", {
            code: ev.code,
            reason: ev.reason,
            wasClean: ev.wasClean,
          });
          emitLocal("close", ev);
          ws = null;
          if (!closedByUser) {
            console.log(
              `[WebSocket] Will attempt reconnect in ${reconnectDelay}ms`
            );
            emitLocal("reconnecting", { delayMs: reconnectDelay });
            // fire-and-forget reconnect loop
            void reconnectLoop();
          }
        };
      } catch (e) {
        reject(e);
        return;
      }
    });

  async function reconnectLoop() {
    // Avoid parallel reconnect attempts
    if (connectPromise) return connectPromise;

    connectPromise = (async () => {
      while (!closedByUser) {
        try {
          await sleep(reconnectDelay);
          await connectOnce();
          break;
        } catch (e) {
          emitLocal("reconnect_failed", e);
          reconnectDelay = clamp(
            reconnectDelay * 2,
            reconnectInitialMs,
            reconnectMaxMs
          );
        }
      }
    })();

    try {
      await connectPromise;
    } finally {
      connectPromise = null;
    }
  }

  return {
    async connect() {
      console.log("[WebSocket] connect() called");
      closedByUser = false;
      if (ws && ws.readyState === WebSocket.OPEN) {
        console.log("[WebSocket] Already connected");
        return;
      }
      if (connectPromise) {
        console.log("[WebSocket] Connection already in progress, waiting...");
        return await connectPromise;
      }
      console.log("[WebSocket] Starting new connection...");
      connectPromise = connectOnce();
      try {
        await connectPromise;
        console.log("[WebSocket] Connection established");
      } catch (err) {
        console.error("[WebSocket] Connection failed:", err);
        throw err;
      } finally {
        connectPromise = null;
      }
    },

    disconnect(code = 1000, reason = "client_disconnect") {
      closedByUser = true;
      if (ws) ws.close(code, reason);
      ws = null;
    },

    on(type, handler) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(handler);
      return () => this.off(type, handler);
    },

    off(type, handler) {
      const set = listeners.get(type);
      if (!set) return;
      set.delete(handler);
      if (set.size === 0) listeners.delete(type);
    },

    send(type, payload) {
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        console.warn(
          `[WebSocket] Cannot send message: WebSocket is not connected (state: ${this.state})`
        );
        return false;
      }
      try {
        ws.send(JSON.stringify({ type, payload }));
        return true;
      } catch (err) {
        console.error("[WebSocket] Error sending message:", err);
        return false;
      }
    },

    get state() {
      if (!ws) return "closed";
      if (ws.readyState === WebSocket.CONNECTING) return "connecting";
      if (ws.readyState === WebSocket.OPEN) return "open";
      if (ws.readyState === WebSocket.CLOSING) return "closing";
      return "closed";
    },
  };
};