import { createContext } from "react";
import type { SystemSettings } from "../types/settings.types";

export interface SystemConfigContextValue {
  systemConfig: SystemSettings;
  refreshSystemConfig: () => Promise<void>;
}

export const DEFAULT_SYSTEM_CONFIG: SystemSettings = {
  timezone: "Asia/Jakarta",
  default_company_id: "",
  default_office_id: "",
  default_attendance_radius: "150",
  system_name: "SynTime",
};

export const SystemConfigContext =
  createContext<SystemConfigContextValue | null>(null);
