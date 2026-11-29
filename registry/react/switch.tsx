import * as React from "react";

export type SwitchSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
}

export function Switch({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  disabled = false,
  className = "",
  ...props
}: SwitchProps) {
  const isControlled = controlledChecked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = React.useState(defaultChecked);
  const isChecked = isControlled ? controlledChecked : uncontrolledChecked;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleClick(e as unknown as React.MouseEvent<HTMLButtonElement>);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      data-state={isChecked ? "checked" : "unchecked"}
      data-size={size}
      disabled={disabled}
      className={`ui-switch ${className}`.trim()}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <span className="ui-switch-thumb" aria-hidden="true" />
    </button>
  );
}
