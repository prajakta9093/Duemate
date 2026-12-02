/**
 * Layout.jsx – Root application shell.
 *
 * Renders:
 *  - Sidebar (collapsible on desktop, overlay on mobile)
 *  - Navbar (sticky top bar)
 *  - <main> content area where child routes render via <Outlet>
 *
 * State:
 *  - sidebarCollapsed – toggled by the collapse button in Sidebar
 *  - mobileOpen       – toggled by hamburger in Navbar
 */
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('duemate_sidebar_collapsed');
    return saved === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem('duemate_sidebar_collapsed', sidebarCollapsed);
  }, [sidebarCollapsed]);

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = (e) => { if (e.matches) setMobileOpen(false); };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Navbar onMobileMenuToggle={() => setMobileOpen((o) => !o)} />

        <main id="main-content" className="page-content" role="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
