import { ShieldAlert } from "lucide-react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/context/useAuth";

interface ProtectedRouteProps {
  requiredPermission?: string;
}

export default function ProtectedRoute({ requiredPermission }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, hasPermission } = useAuth();

  if (isInitializing) {
    return (
      <div className="loading-state" style={{ minHeight: "100vh" }}>
        <div className="spinner" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="empty-state">
        <div
          className="stat-card-icon"
          style={{ marginBottom: "12px", background: "#ffedef", color: "#b42332" }}
        >
          <ShieldAlert size={22} />
        </div>
        <h3>Access Restricted</h3>
        <p>
          You do not have the required permission ({requiredPermission}) to view this
          page.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
