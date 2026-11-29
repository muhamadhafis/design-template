import * as React from "react";
import { Button } from "./button";

export interface AppShellProps {
  sidebar: React.ReactNode;
  topbar?: React.ReactNode;
  defaultSidebarOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function SidebarGroup({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ui-sidebar-group">
      {label ? <div className="ui-sidebar-group-label">{label}</div> : null}
      <nav className="ui-sidebar-nav">{children}</nav>
    </div>
  );
}

export function SidebarLink({
  href = "#",
  active = false,
  icon,
  children,
  onClick,
}: {
  href?: string;
  active?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href={href}
      className="ui-sidebar-link"
      data-active={active ? "true" : undefined}
      onClick={onClick}
    >
      {icon}
      <span>{children}</span>
    </a>
  );
}

export function SidebarSublink({
  href = "#",
  active = false,
  children,
  onClick,
}: {
  href?: string;
  active?: boolean;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href={href}
      className="ui-sidebar-sublink"
      data-active={active ? "true" : undefined}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export function SidebarSubmenu({
  label,
  icon,
  defaultOpen = false,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        className="ui-sidebar-trigger"
        data-open={open ? "true" : "false"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="ui-sidebar-trigger-main">
          {icon}
          <span>{label}</span>
        </span>
        <svg
          className="ui-sidebar-chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open ? <div className="ui-sidebar-submenu">{children}</div> : null}
    </div>
  );
}

export function SidebarFooter({ children }: { children: React.ReactNode }) {
  return <div className="ui-sidebar-footer">{children}</div>;
}

export function AppShell({
  sidebar,
  topbar,
  defaultSidebarOpen = true,
  children,
  className = "",
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(!defaultSidebarOpen);

  const isDesktop = () => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(min-width: 1024px)").matches;
  };

  const toggleSidebar = () => {
    if (isDesktop()) {
      setSidebarCollapsed((c) => !c);
    } else {
      setSidebarOpen((o) => !o);
    }
  };

  // Close mobile sidebar on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto-close mobile drawer when navigation links are clicked
  const handleSidebarClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktop()) {
      const target = e.target as HTMLElement;
      if (target.closest("a.ui-sidebar-link, a.ui-sidebar-sublink")) {
        setSidebarOpen(false);
      }
    }
  };

  return (
    <div
      className={`ui-shell ${className}`.trim()}
      data-sidebar-open={sidebarOpen}
      data-sidebar-collapsed={sidebarCollapsed}
    >
      <div className="ui-shell-backdrop" onClick={() => setSidebarOpen(false)} />
      <aside
        className="ui-shell-sidebar"
        aria-label="Sidebar navigation"
        onClick={handleSidebarClick}
      >
        {sidebar}
      </aside>
      <div className="ui-shell-main">
        <header className="ui-shell-topbar">
          <Button
            variant="outline"
            size="sm"
            iconOnly
            className="ui-shell-menu-btn"
            aria-label="Toggle navigation"
            onClick={toggleSidebar}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </Button>
          <div style={{ flex: 1, minWidth: 0, overflowX: "auto" }}>{topbar}</div>
        </header>
        <main className="ui-shell-content">{children}</main>
      </div>
    </div>
  );
}
