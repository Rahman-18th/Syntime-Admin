import { createContext } from "react";
import type { LoginUser } from "../types/auth.types";

export interface AuthContextValue {
  user: LoginUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (token: string, user: LoginUser) => void;
  logout: () => void;
  hasPermission: (...requiredPermissions: string[]) => boolean;
  getDefaultRoute: (targetUser?: LoginUser | null) => string;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
