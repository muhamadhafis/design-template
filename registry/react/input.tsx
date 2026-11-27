import * as React from "react";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  invalid?: boolean;
  icon?: React.ReactNode;
  suffix?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size = "md",
      color = "default",
      invalid = false,
      required = true,
      icon,
      suffix,
      className = "",
      ...props
    },
    ref
  ) => {
    const inputEl = (
      <input
        ref={ref}
        required={required}
        className={`ui-input ${className}`.trim()}
        data-size={size}
        data-color={color === "default" ? undefined : color}
        aria-invalid={invalid || undefined}
        {...props}
      />
    );

    if (!icon && !suffix) return inputEl;

    return (
      <div
        className="ui-input-wrap"
        data-has-prefix={icon ? "true" : undefined}
        data-has-suffix={suffix ? "true" : undefined}
      >
        {icon ? (
          <span className="ui-input-prefix" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {inputEl}
        {suffix ?? null}
      </div>
    );
  }
);

Input.displayName = "Input";

export const InputPassword = React.forwardRef<HTMLInputElement, Omit<InputProps, "type" | "suffix">>(
  ({ icon, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);

    const lockIcon = icon ?? (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    );

    const toggleBtn = (
      <button
        type="button"
        className="ui-input-toggle"
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.78 21.78 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    );

    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        icon={lockIcon}
        suffix={toggleBtn}
        {...props}
      />
    );
  }
);

InputPassword.displayName = "InputPassword";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailFormat(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return EMAIL_PATTERN.test(trimmed);
}

export interface InputEmailProps extends Omit<InputProps, "type"> {
  onValidChange?: (valid: boolean, value: string) => void;
}

export const InputEmail = React.forwardRef<HTMLInputElement, InputEmailProps>(
  ({ icon, invalid, onChange, onBlur, onValidChange, required = true, ...props }, ref) => {
    const [touched, setTouched] = React.useState(false);
    const [formatInvalid, setFormatInvalid] = React.useState(false);

    const evaluate = (val: string, shouldShowError: boolean) => {
      const trimmed = val.trim();
      const valid = trimmed === "" ? !required : isValidEmailFormat(trimmed);
      if (shouldShowError) {
        setFormatInvalid(!valid);
      } else if (valid) {
        setFormatInvalid(false);
      }
      onValidChange?.(valid, val);
    };

    return (
      <Input
        ref={ref}
        type="email"
        inputMode="email"
        autoComplete="email"
        required={required}
        invalid={invalid ?? formatInvalid}
        icon={
          icon ?? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-10 6L2 7" />
            </svg>
          )
        }
        onChange={(e) => {
          evaluate(e.target.value, touched);
          onChange?.(e);
        }}
        onBlur={(e) => {
          setTouched(true);
          evaluate(e.target.value, true);
          onBlur?.(e);
        }}
        {...props}
      />
    );
  }
);

InputEmail.displayName = "InputEmail";

export const InputPhone = React.forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  ({ icon, onChange, ...props }, ref) => (
    <Input
      ref={ref}
      type="tel"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="tel"
      icon={
        icon ?? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.86 19.86 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        )
      }
      onChange={(e) => {
        e.target.value = e.target.value.replace(/\D/g, "");
        onChange?.(e);
      }}
      {...props}
    />
  )
);

InputPhone.displayName = "InputPhone";
