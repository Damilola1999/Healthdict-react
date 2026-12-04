import { createContext } from "react";
import type { Session } from "../services/session";

export interface AuthContextValue {
  session: Session | null;
  login: (session: Session) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
