import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/common/Topbar";

export default function AdminLayout() {
  const location = useLocation();
  const [openForPath, setOpenForPath] = useState<string | null>(null);

  const mobileMenuOpen = openForPath === location.pathname;

  return (
    <div className="admin-shell">
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpenForPath(null)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setOpenForPath(null)}
      />

      <div className="admin-main">
        <Topbar onOpenMobileMenu={() => setOpenForPath(location.pathname)} />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
