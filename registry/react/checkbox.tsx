import * as React from "react";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  label?: string;
  indeterminate?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
}

export function Checkbox({
  label,
  checked = false,
  indeterminate = false,
  disabled = false,
  size = "md",
  color = "default",
  className = "",
  onChange,
  ...props
}: CheckboxProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const state = indeterminate ? "indeterminate" : checked ? "checked" : "unchecked";

  return (
    <label
      className={`ui-checkbox-label ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
      data-disabled={disabled || undefined}
    >
      <span className="ui-checkbox" data-state={state}>
        <input
          ref={inputRef}
          type="checkbox"
          className="ui-checkbox-input"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          {...props}
        />
        {indeterminate ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M5 12h14" />
          </svg>
        ) : checked ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : null}
      </span>
      {label ? <span>{label}</span> : null}
    </label>
  );
}
