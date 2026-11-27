import * as React from "react";

export interface SearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onDebouncedChange?: (value: string) => void;
  debounceMs?: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
}

export function Search({
  value,
  onChange,
  onDebouncedChange,
  debounceMs = 300,
  size = "md",
  color = "default",
  placeholder = "Search...",
  className = "",
  ...props
}: SearchProps) {
  const onDebouncedRef = React.useRef(onDebouncedChange);
  onDebouncedRef.current = onDebouncedChange;
  const lastEmittedRef = React.useRef(value);

  React.useEffect(() => {
    if (value === lastEmittedRef.current) return;
    const timer = window.setTimeout(() => {
      lastEmittedRef.current = value;
      onDebouncedRef.current?.(value);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [value, debounceMs]);

  return (
    <div
      className={`ui-search ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
    >
      <svg className="ui-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="search"
        className="ui-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        {...props}
      />
      {value ? (
        <button
          type="button"
          className="ui-search-clear"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
