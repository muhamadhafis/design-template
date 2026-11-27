import * as React from "react";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  required?: boolean;
}

export function Label({
  size = "md",
  required = false,
  className = "",
  children,
  ...props
}: LabelProps) {
  return (
    <label className={`ui-label ${className}`.trim()} data-size={size} {...props}>
      {children}
      {required ? <span className="ui-label-required" aria-hidden="true">*</span> : null}
    </label>
  );
}
