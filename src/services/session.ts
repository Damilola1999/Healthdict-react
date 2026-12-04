// The signed-in user (patient or admin). Stored in sessionStorage, so it clears when the tab closes.
export type Role = "patient" | "admin";

export interface Session {
  token: string;
  role: Role;
  email: string;
  name?: string;
}

const KEY = "nourishSession";

// Reads the "exp" claim from a JWT so expired sessions are treated as logged out.
function tokenExpiry(token: string): number | null {
  try {
    const seg = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(seg + "=".repeat((4 - (seg.length % 4)) % 4)));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as Session;
    const exp = tokenExpiry(session.token);
    if (exp !== null && exp * 1000 < Date.now()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(session: Session) {
  sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(KEY);
}
