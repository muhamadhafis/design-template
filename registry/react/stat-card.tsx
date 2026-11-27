import * as React from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  compact?: boolean;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  sentiment?: "positive" | "negative" | "neutral";
  color?: "default" | "blue" | "green" | "yellow";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

function formatCompactId(raw: string | number): string {
  const num = typeof raw === "number" ? raw : Number(String(raw).replace(/,/g, ""));
  if (!Number.isFinite(num)) return String(raw);
  const abs = Math.abs(num);
  const units = [
    { threshold: 1e15, suffix: "Kt" },
    { threshold: 1e12, suffix: "T" },
    { threshold: 1e9, suffix: "M" },
    { threshold: 1e6, suffix: "jt" },
    { threshold: 1e3, suffix: "rb" },
  ];
  for (const unit of units) {
    if (abs >= unit.threshold) {
      const scaled = (num / unit.threshold).toFixed(1).replace(/\.0$/, "").replace(".", ",");
      return `${scaled} ${unit.suffix}`;
    }
  }
  return num.toLocaleString("id-ID");
}

export function StatCard({
  label,
  value,
  compact = false,
  delta,
  trend = "neutral",
  sentiment,
  color = "default",
  size = "md",
  className = "",
}: StatCardProps) {
  const resolvedSentiment =
    sentiment ?? (trend === "up" ? "positive" : trend === "down" ? "negative" : "neutral");
  const fullValue = typeof value === "number" ? value.toLocaleString("en-US") : String(value);
  const displayValue = compact ? formatCompactId(value) : String(value);

  return (
    <div
      className={`ui-stat-card ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
    >
      <div className="ui-stat-card-top">
        <span className="ui-stat-card-label" title={label}>{label}</span>
        {delta ? (
          <div className="ui-stat-card-trend" data-trend={trend} data-sentiment={resolvedSentiment}>
            {trend === "up" ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            ) : trend === "down" ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M7 7 17 17M17 7v10H7" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            )}
            <span>{delta}</span>
          </div>
        ) : null}
      </div>
      <div className="ui-stat-card-value" title={fullValue}>
        {displayValue}
      </div>
    </div>
  );
}
