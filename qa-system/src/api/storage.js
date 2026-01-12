const ACCESS_TOKEN_KEY = "access_token";
const USER_KEY = "user";

export function getAccessToken() {
  try {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) return token;

    const userRaw = localStorage.getItem(USER_KEY);
    if (!userRaw) return null;
    const user = JSON.parse(userRaw);
    return user?.accessToken ?? user?.token ?? null;
  } catch {
    return null;
  }
}

export function setAccessToken(token) {
  if (!token) return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}


