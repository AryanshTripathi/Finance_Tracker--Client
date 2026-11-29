const KEY = 'ft.token';

function readExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: number };
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** JWT persisted in localStorage. Expired tokens are treated as absent. */
export const tokenStore = {
  get(): string | null {
    let token: string | null;
    try {
      token = localStorage.getItem(KEY);
    } catch {
      return null;
    }
    if (!token) return null;
    const exp = readExpiry(token);
    if (exp !== null && exp <= Date.now()) {
      this.clear();
      return null;
    }
    return token;
  },
  set(token: string) {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      /* storage unavailable (private mode) — user will need to sign in again on reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
