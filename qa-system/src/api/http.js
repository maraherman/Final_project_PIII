import axios from "axios";
import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  API_WITH_CREDENTIALS,
} from "../config/env";
import { getAccessToken } from "./storage";

export class ApiError extends Error {
  constructor(message, { status, code, data, headers } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
    this.headers = headers;
  }
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  withCredentials: API_WITH_CREDENTIALS,
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data;
    const headers = error?.response?.headers;
    const code = error?.code;

    // Optional hook for auth flows
    if (status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }

    const message =
      data?.message || data?.error || error?.message || "Request failed";

    return Promise.reject(
      new ApiError(message, { status, code, data, headers })
    );
  }
);
