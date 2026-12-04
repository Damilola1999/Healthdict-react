import { useState, type ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "./authContext";
import { clearSession, getSession, saveSession, type Session } from "../services/session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => getSession());

  const value: AuthContextValue = {
    session,
    login: (next) => {
      saveSession(next);
      setSession(next);
    },
    logout: () => {
      clearSession();
      setSession(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
