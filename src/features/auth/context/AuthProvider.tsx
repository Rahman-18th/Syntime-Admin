import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AUTH_TOKEN_KEY,
  AUTH_UNAUTHORIZED_EVENT,
  AUTH_USER_KEY,
} from "../../../api/axios";
import { getCurrentUser } from "../api/auth.api";
import type { LoginUser } from "../types/auth.types";
import { AuthContext } from "./AuthContext";

const ROUTE_PERMISSION_PRIORITY: Array<{ path: string; permission: string }> = [
  { path: "/dashboard", permission: "dashboard.view" },
  { path: "/employees", permission: "employees.view" },
  { path: "/schedules", permission: "master_data.view" },
  { path: "/master-data", permission: "master_data.view" },
  { path: "/attendance", permission: "attendance.view" },
  { path: "/requests", permission: "requests.view" },
  { path: "/payslips", permission: "payslips.view" },
  { path: "/announcements", permission: "announcements.view" },
  { path: "/notifications", permission: "notifications.view" },
  { path: "/access-control", permission: "rbac.view" },
  { path: "/audit-logs", permission: "audit_logs.view" },
  { path: "/settings", permission: "settings.view" },
];

function readStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function readStoredUser(): LoginUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as LoginUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [user, setUser] = useState<LoginUser | null>(readStoredUser);
  const [isInitializing, setIsInitializing] = useState<boolean>(() =>
    Boolean(readStoredToken())
  );

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setToken(null);
    setUser(null);
    setIsInitializing(false);
  }, []);

  const login = useCallback((nextToken: string, nextUser: LoginUser) => {
    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      logout();
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout]);

  useEffect(() => {
    const currentToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!currentToken) {
      return;
    }

    let active = true;

    async function verifySession() {
      try {
        const freshUser = await getCurrentUser();
        if (!active) {
          return;
        }
        if ((freshUser.permissions?.length ?? 0) === 0) {
          logout();
          return;
        }
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshUser));
        setUser(freshUser);
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, [logout]);

  const permissionSet = useMemo(
    () => new Set(user?.permissions ?? []),
    [user?.permissions]
  );

  const hasPermission = useCallback(
    (...requiredPermissions: string[]) => {
      if (requiredPermissions.length === 0) {
        return true;
      }
      return requiredPermissions.some((perm) => permissionSet.has(perm));
    },
    [permissionSet]
  );

  const getDefaultRoute = useCallback(
    (targetUser?: LoginUser | null) => {
      const effectiveUser = targetUser === undefined ? user : targetUser;
      const perms = new Set(effectiveUser?.permissions ?? []);
      const match = ROUTE_PERMISSION_PRIORITY.find((item) =>
        perms.has(item.permission)
      );
      return match?.path ?? "/dashboard";
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isInitializing,
      login,
      logout,
      hasPermission,
      getDefaultRoute,
    }),
    [user, token, isInitializing, login, logout, hasPermission, getDefaultRoute]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
