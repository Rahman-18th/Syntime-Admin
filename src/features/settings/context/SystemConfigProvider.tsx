import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "../../auth/context/useAuth";
import { getPublicSettings, getSettings } from "../api/settings.api";
import type { SystemSettings } from "../types/settings.types";
import {
  DEFAULT_SYSTEM_CONFIG,
  SystemConfigContext,
} from "./SystemConfigContext";

export function SystemConfigProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [systemConfig, setSystemConfig] = useState<SystemSettings>(
    DEFAULT_SYSTEM_CONFIG
  );

  const refreshSystemConfig = useCallback(async () => {
    try {
      if (isAuthenticated) {
        const full = await getSettings();
        setSystemConfig(full);
      } else {
        const pub = await getPublicSettings();
        setSystemConfig((prev) => ({
          ...prev,
          system_name: pub.system_name || prev.system_name,
          timezone: pub.timezone || prev.timezone,
        }));
      }
    } catch {
      // Keep fallback defaults when offline
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshSystemConfig();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshSystemConfig]);

  useEffect(() => {
    const brand = systemConfig.system_name?.trim() || "SynTime";
    document.title = `${brand} — Workforce & Attendance Admin`;
  }, [systemConfig.system_name]);

  const value = useMemo(
    () => ({
      systemConfig,
      refreshSystemConfig,
    }),
    [systemConfig, refreshSystemConfig]
  );

  return (
    <SystemConfigContext.Provider value={value}>
      {children}
    </SystemConfigContext.Provider>
  );
}
