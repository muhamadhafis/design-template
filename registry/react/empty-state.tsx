import * as React from "react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  variant?: "default" | "error";
  actions?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  variant = "default",
  actions,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`ui-empty ${className}`.trim()}
      data-variant={variant === "default" ? undefined : variant}
      role={variant === "error" ? "alert" : undefined}
    >
      <h4 className="ui-empty-title">{title}</h4>
      {description ? <p className="ui-empty-description">{description}</p> : null}
      {actions ? <div className="ui-empty-actions">{actions}</div> : null}
    </div>
  );
}
