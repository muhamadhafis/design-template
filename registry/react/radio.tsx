import * as React from "react";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  label?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
}

export function Radio({
  label,
  checked = false,
  disabled = false,
  size = "md",
  color = "default",
  className = "",
  onChange,
  ...props
}: RadioProps) {
  return (
    <label
      className={`ui-radio-label ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
      data-disabled={disabled || undefined}
    >
      <span className="ui-radio" data-state={checked ? "checked" : "unchecked"}>
        <input
          type="radio"
          className="ui-radio-input"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          {...props}
        />
        <span className="ui-radio-dot" aria-hidden="true" />
      </span>
      {label ? <span>{label}</span> : null}
    </label>
  );
}

export interface RadioGroupProps {
  name?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  options: RadioOption[];
  orientation?: "vertical" | "horizontal";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  className?: string;
}

export function RadioGroup({
  name,
  value,
  onValueChange,
  options,
  orientation = "vertical",
  size = "md",
  color = "default",
  className = "",
}: RadioGroupProps) {
  const autoName = React.useId();
  const groupName = name ?? `ui-radio-${autoName}`;

  return (
    <div
      role="radiogroup"
      className={`ui-radio-group ${className}`.trim()}
      data-orientation={orientation}
    >
      {options.map((opt) => (
        <Radio
          key={opt.value}
          name={groupName}
          value={opt.value}
          label={opt.label}
          checked={value === opt.value}
          disabled={opt.disabled}
          size={size}
          color={color}
          onChange={() => onValueChange?.(opt.value)}
        />
      ))}
    </div>
  );
}
