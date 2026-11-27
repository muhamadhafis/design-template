import * as React from "react";

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  status?: "default" | "success" | "warning" | "critical";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  className?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  status = "default",
  size = "md",
  color = "default",
  className = "",
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      className={`ui-progress ${className}`.trim()}
      data-status={status}
      data-size={size}
      data-color={color === "default" ? undefined : color}
    >
      {label ? (
        <div className="ui-progress-header">
          <span>{label}</span>
          <span>{Math.round(pct)}%</span>
        </div>
      ) : null}
      <div
        className="ui-progress-track"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className="ui-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
