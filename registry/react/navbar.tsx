import * as React from "react";

export interface NavbarLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavbarProps {
  brand: React.ReactNode;
  links?: NavbarLink[];
  actions?: React.ReactNode;
  bordered?: boolean;
  className?: string;
  onNavigate?: (link: NavbarLink, e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function Navbar({
  brand,
  links = [],
  actions,
  bordered = true,
  className = "",
  onNavigate,
}: NavbarProps) {
  return (
    <nav
      className={`ui-navbar ${className}`.trim()}
      data-bordered={bordered ? "true" : undefined}
      aria-label="Main navigation"
    >
      <div className="ui-navbar-brand">{brand}</div>
      {links.length > 0 ? (
        <div className="ui-navbar-links">
          {links.map((link) => (
            <a
              key={link.href + link.label}
              href={link.href}
              className="ui-navbar-link"
              data-active={link.active ? "true" : undefined}
              onClick={onNavigate ? (e) => onNavigate(link, e) : undefined}
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
      {actions ? <div className="ui-navbar-actions">{actions}</div> : null}
    </nav>
  );
}
