import { Menu, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../../features/auth/context/useAuth";
import { useSystemConfig } from "../../features/settings/context/useSystemConfig";

interface TopbarProps {
  onOpenMobileMenu?: () => void;
}

export default function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user } = useAuth();
  const { systemConfig } = useSystemConfig();

  const brandName = systemConfig.system_name?.trim() || "SynTime";

  const displayName = user?.employee
    ? [user.employee.firstName, user.employee.lastName]
        .filter(Boolean)
        .join(" ")
    : user?.email ?? "Workspace User";

  const role = user?.roles?.[0] ?? "Staff";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="topbar-modern">
      <div className="topbar-context">
        {onOpenMobileMenu && (
          <button
            type="button"
            className="topbar-menu-button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        )}

        <span className="topbar-system-pill">
          <span className="topbar-status-dot" />
          <span>{brandName} Workspace</span>
        </span>
      </div>

      <div className="topbar-right">
        <div className="topbar-role-badge">
          <ShieldCheck size={14} />
          <span>{role}</span>
        </div>

        <div className="topbar-user-card">
          <div className="topbar-avatar" title={displayName}>
            {initial || <User size={16} />}
          </div>
          <div className="topbar-user-info">
            <strong className="topbar-user-name">{displayName}</strong>
            <span className="topbar-user-role">
              {user?.email ?? "Connected"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
