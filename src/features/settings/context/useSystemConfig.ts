import { useContext } from "react";
import {
  DEFAULT_SYSTEM_CONFIG,
  SystemConfigContext,
} from "./SystemConfigContext";

export function useSystemConfig() {
  const context = useContext(SystemConfigContext);
  if (!context) {
    return {
      systemConfig: DEFAULT_SYSTEM_CONFIG,
      refreshSystemConfig: async () => {},
    };
  }
  return context;
}
