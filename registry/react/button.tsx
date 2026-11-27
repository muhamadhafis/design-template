import * as React from "react";

export type UiSize = "xs" | "sm" | "md" | "lg" | "xl";
export type UiColor = "default" | "blue" | "green" | "yellow";
export type ButtonVariant = "solid" | "outline" | "ghost" | "soft" | "destructive";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  color?: UiColor;
  size?: UiSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  iconOnly?: boolean;
  loading?: boolean;
}

export function Button({
  variant = "solid",
  color = "default",
  size = "md",
  leftIcon,
  rightIcon,
  iconOnly = false,
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`ui-btn ${className}`.trim()}
      data-variant={variant}
      data-color={color === "default" ? undefined : color}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      data-loading={loading || undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <svg className="ui-btn-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : (
        leftIcon
      )}
      {children}
      {!loading ? rightIcon : null}
    </button>
  );
}
