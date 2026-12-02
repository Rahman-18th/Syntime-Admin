import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../features/auth/pages/LoginPage";
import AdminLayout from "../layouts/AdminLayout";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import ProtectedRoute from "./ProtectedRoute";
import AnnouncementPage from "../features/announcements/pages/AnnouncementPage";
import EmployeePage from "../features/employees/pages/EmployeePage";
import AttendancePage from "../features/attendance/pages/AttendancePage";
import RequestPage from "../features/requests/pages/RequestPage";
import PayslipPage from "../features/payslips/pages/PayslipPage";
import MasterDataPage from "../features/master-data/pages/MasterDataPage";
import NotificationPage from "../features/notifications/pages/NotificationPage";
import RbacPage from "../features/rbac/pages/RbacPage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import AuditLogPage from "../features/audit-logs/pages/AuditLogPage";
import SchedulePage from "../features/schedules/pages/SchedulePage";
import { useAuth } from "../features/auth/context/useAuth";

function DefaultIndexRedirect() {
  const { isAuthenticated, getDefaultRoute } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getDefaultRoute()} replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DefaultIndexRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route element={<ProtectedRoute requiredPermission="dashboard.view" />}>
              <Route path="/dashboard" element={<DashboardPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="employees.view" />}>
              <Route path="/employees" element={<EmployeePage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="master_data.view" />}>
              <Route path="/schedules" element={<SchedulePage />} />
              <Route path="/master-data" element={<MasterDataPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="attendance.view" />}>
              <Route path="/attendance" element={<AttendancePage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="requests.view" />}>
              <Route path="/requests" element={<RequestPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="payslips.view" />}>
              <Route path="/payslips" element={<PayslipPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="announcements.view" />}>
              <Route path="/announcements" element={<AnnouncementPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="notifications.view" />}>
              <Route path="/notifications" element={<NotificationPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="settings.view" />}>
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="rbac.view" />}>
              <Route path="/access-control" element={<RbacPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredPermission="audit_logs.view" />}>
              <Route path="/audit-logs" element={<AuditLogPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<DefaultIndexRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
