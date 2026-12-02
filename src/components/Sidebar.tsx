import {
  Bell,
  Building2,
  CalendarDays,
  ClipboardList,
  Clock3,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ReceiptText,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/context/useAuth";
import { useSystemConfig } from "../features/settings/context/useSystemConfig";

type MenuItem = {
  label: string;
  path: string;
  permission: string;
  icon: ComponentType<{ size?: number }>;
};

const mainMenu: MenuItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    permission: "dashboard.view",
    icon: LayoutDashboard,
  },
  {
    label: "Employees",
    path: "/employees",
    permission: "employees.view",
    icon: UserRound,
  },
  {
    label: "Schedules",
    path: "/schedules",
    permission: "master_data.view",
    icon: CalendarDays,
  },
  {
    label: "Master Data",
    path: "/master-data",
    permission: "master_data.view",
    icon: Building2,
  },
  {
    label: "Attendance",
    path: "/attendance",
    permission: "attendance.view",
    icon: Clock3,
  },
  {
    label: "Requests",
    path: "/requests",
    permission: "requests.view",
    icon: ClipboardList,
  },
  {
    label: "Payslips",
    path: "/payslips",
    permission: "payslips.view",
    icon: ReceiptText,
  },
];

const communicationMenu: MenuItem[] = [
  {
    label: "Announcements",
    path: "/announcements",
    permission: "announcements.view",
    icon: Megaphone,
  },
  {
    label: "Notifications",
    path: "/notifications",
    permission: "notifications.view",
    icon: Bell,
  },
];

const securityMenu: MenuItem[] = [
  {
    label: "Access Control",
    path: "/access-control",
    permission: "rbac.view",
    icon: ShieldCheck,
  },
  {
    label: "Audit Logs",
    path: "/audit-logs",
    permission: "audit_logs.view",
    icon: History,
  },
];

function formatRoleLabel(roleName?: string): string {
  if (!roleName) {
    return "Staff";
  }
  return roleName
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const navigate = useNavigate();
  const { user, logout, hasPermission } = useAuth();
  const { systemConfig } = useSystemConfig();

  const brandName = systemConfig.system_name?.trim() || "SynTime";

  const displayName = user?.employee
    ? [user.employee.firstName, user.employee.lastName]
        .filter(Boolean)
        .join(" ")
    : user?.email ?? "Admin User";

  const roleLabel = formatRoleLabel(user?.roles?.[0]);

  const visibleMainMenu = mainMenu.filter((item) =>
    hasPermission(item.permission)
  );
  const visibleCommunicationMenu = communicationMenu.filter((item) =>
    hasPermission(item.permission)
  );
  const visibleSecurityMenu = securityMenu.filter((item) =>
    hasPermission(item.permission)
  );

  function handleLogout() {
    logout();
    onCloseMobile?.();
    navigate("/login", {
      replace: true,
    });
  }

  function renderMenu(items: MenuItem[]) {
    return items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => onCloseMobile?.()}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <span className="sidebar-link-icon">
            <Icon size={18} />
          </span>
          <span>{item.label}</span>
        </NavLink>
      );
    });
  }

  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-mobile-open" : ""}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo">{brandName.charAt(0).toUpperCase()}</div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="sidebar-brand-title">{brandName}</div>
          <div className="sidebar-brand-subtitle">Admin Workspace</div>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {visibleMainMenu.length > 0 && (
        <div className="sidebar-section">
          <div className="sidebar-section-label">Workspace</div>
          <nav className="sidebar-nav">{renderMenu(visibleMainMenu)}</nav>
        </div>
      )}

      {visibleCommunicationMenu.length > 0 && (
        <div className="sidebar-section">
          <div className="sidebar-section-label">Communication</div>
          <nav className="sidebar-nav">
            {renderMenu(visibleCommunicationMenu)}
          </nav>
        </div>
      )}

      {visibleSecurityMenu.length > 0 && (
        <div className="sidebar-section">
          <div className="sidebar-section-label">Security</div>
          <nav className="sidebar-nav">{renderMenu(visibleSecurityMenu)}</nav>
        </div>
      )}

      <div className="sidebar-footer">
        <div className="sidebar-user-glance">
          <span className="sidebar-user-avatar">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <div className="sidebar-user-meta">
            <span className="sidebar-user-name">{displayName}</span>
            <span className="sidebar-user-sub">{roleLabel}</span>
          </div>
        </div>

        {hasPermission("settings.view") && (
          <NavLink
            to="/settings"
            onClick={() => onCloseMobile?.()}
            className={({ isActive }) =>
              `sidebar-secondary-button ${isActive ? "sidebar-link-active" : ""}`
            }
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-logout"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
