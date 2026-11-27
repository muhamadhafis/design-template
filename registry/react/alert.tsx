import * as React from "react";

export interface AlertProps {
  title: string;
  description?: string;
  variant?: "default" | "soft" | "success" | "warning" | "destructive";
  color?: "default" | "blue" | "green" | "yellow";
  className?: string;
}

export function Alert({
  title,
  description,
  variant = "default",
  color = "default",
  className = "",
}: AlertProps) {
  return (
    <div
      className={`ui-alert ${className}`.trim()}
      role="alert"
      data-variant={variant}
      data-color={color === "default" ? undefined : color}
    >
      <div>
        <h4 className="ui-alert-title">{title}</h4>
        {description ? <p className="ui-alert-description">{description}</p> : null}
      </div>
    </div>
  );
}
