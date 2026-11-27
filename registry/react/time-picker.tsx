import * as React from "react";
import { Button } from "./button";
import { Select } from "./select";

export interface TimePickerProps {
  value?: string;
  onValueChange?: (hhmm: string) => void;
  minuteStep?: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  disabled?: boolean;
  showNowButton?: boolean;
  className?: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function TimePicker({
  value = "09:00",
  onValueChange,
  minuteStep = 1,
  size = "md",
  color = "default",
  disabled = false,
  showNowButton = true,
  className = "",
}: TimePickerProps) {
  const [rawH = "09", rawM = "00"] = value.split(":");
  const hour = /^\d{2}$/.test(rawH) ? rawH : "09";
  const minute = /^\d{2}$/.test(rawM) ? rawM : "00";

  const hours = React.useMemo(
    () => Array.from({ length: 24 }, (_, i) => ({ value: pad2(i), label: pad2(i) })),
    []
  );

  const minutes = React.useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const list: { value: string; label: string }[] = [];
    for (let m = 0; m < 60; m += step) {
      const s = pad2(m);
      list.push({ value: s, label: s });
    }
    return list;
  }, [minuteStep]);

  const setNow = () => {
    const now = new Date();
    onValueChange?.(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`);
  };

  return (
    <div className={`ui-time-picker ${className}`.trim()}>
      <span className="ui-time-picker-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </span>
      <div className="ui-time-picker-field">
        <Select
          size={size}
          color={color}
          searchable
          disabled={disabled}
          value={hour}
          onValueChange={(nextH) => onValueChange?.(`${nextH}:${minute}`)}
          options={hours}
          searchPlaceholder="Jam..."
        />
      </div>
      <span className="ui-time-picker-sep">:</span>
      <div className="ui-time-picker-field">
        <Select
          size={size}
          color={color}
          searchable
          disabled={disabled}
          value={minute}
          onValueChange={(nextM) => onValueChange?.(`${hour}:${nextM}`)}
          options={minutes}
          searchPlaceholder="Menit..."
        />
      </div>
      {showNowButton ? (
        <Button type="button" variant="outline" size={size} disabled={disabled} onClick={setNow}>
          Sekarang
        </Button>
      ) : null}
    </div>
  );
}
