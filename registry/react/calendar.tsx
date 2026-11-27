import * as React from "react";
import { Button } from "./button";
import { Select } from "./select";

export interface DateRange {
  start: string | null;
  end: string | null;
}

export interface CalendarProps {
  mode?: "single" | "range";
  months?: 1 | 2;
  value?: string | null;
  range?: DateRange;
  onValueChange?: (ymd: string) => void;
  onRangeChange?: (range: DateRange) => void;
  minDate?: string;
  maxDate?: string;
  minYear?: number;
  maxYear?: number;
  disabledDates?: string[];
  disabledWeekends?: boolean;
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatYmd(y: number, m: number, d: number) {
  const mm = String(m + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

export function Calendar({
  mode = "single",
  months = 1,
  value = null,
  range = { start: null, end: null },
  onValueChange,
  onRangeChange,
  minDate,
  maxDate,
  minYear,
  maxYear,
  disabledDates = [],
  disabledWeekends = false,
  className = "",
}: CalendarProps) {
  const nowDate = React.useMemo(() => new Date(), []);
  const today = React.useMemo(
    () => formatYmd(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()),
    [nowDate]
  );

  const startYear = minYear ?? nowDate.getFullYear() - 50;
  const endYear = maxYear ?? nowDate.getFullYear() + 10;
  const years = React.useMemo(
    () => Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i),
    [startYear, endYear]
  );

  const [cursor, setCursor] = React.useState(() => ({
    year: nowDate.getFullYear(),
    month: nowDate.getMonth(),
  }));
  const [dragAnchor, setDragAnchor] = React.useState<string | null>(null);
  const [dragCurrent, setDragCurrent] = React.useState<string | null>(null);
  const [hoverDate, setHoverDate] = React.useState<string | null>(null);
  const didDragRef = React.useRef(false);
  const skipNextClickRef = React.useRef(false);

  const disabledSet = React.useMemo(() => new Set(disabledDates), [disabledDates]);

  const isDisabled = (ymd: string, weekday: number) => {
    if (disabledSet.has(ymd)) return true;
    if (disabledWeekends && (weekday === 0 || weekday === 6)) return true;
    if (minDate && ymd < minDate) return true;
    if (maxDate && ymd > maxDate) return true;
    return false;
  };

  React.useEffect(() => {
    if (!dragAnchor) return;
    const onMove = (e: PointerEvent) => {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-date]");
      const targetDate = hit?.dataset.date;
      if (targetDate && !hit.hasAttribute("disabled")) {
        if (targetDate !== dragAnchor) didDragRef.current = true;
        setDragCurrent(targetDate);
      }
    };
    const onUp = () => {
      if (didDragRef.current && dragCurrent) {
        const start = dragAnchor <= dragCurrent ? dragAnchor : dragCurrent;
        const end = dragAnchor <= dragCurrent ? dragCurrent : dragAnchor;
        onRangeChange?.({ start, end });
        skipNextClickRef.current = true;
        window.setTimeout(() => {
          skipNextClickRef.current = false;
        }, 0);
      }
      setDragAnchor(null);
      setDragCurrent(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragAnchor, dragCurrent, onRangeChange]);

  const handleSelect = (ymd: string) => {
    if (skipNextClickRef.current) return;
    if (mode === "single") {
      onValueChange?.(ymd);
      return;
    }
    if (!range.start || (range.start && range.end)) {
      onRangeChange?.({ start: ymd, end: null });
    } else if (ymd < range.start) {
      onRangeChange?.({ start: ymd, end: range.start });
    } else {
      onRangeChange?.({ start: range.start, end: ymd });
    }
  };

  const getState = (ymd: string) => {
    if (mode === "single") {
      return value === ymd ? "selected" : undefined;
    }
    let start = range.start;
    let end = range.end;
    if (dragAnchor && dragCurrent && didDragRef.current) {
      start = dragAnchor <= dragCurrent ? dragAnchor : dragCurrent;
      end = dragAnchor <= dragCurrent ? dragCurrent : dragAnchor;
    } else if (range.start && !range.end && hoverDate) {
      start = range.start <= hoverDate ? range.start : hoverDate;
      end = range.start <= hoverDate ? hoverDate : range.start;
    }
    if (start === ymd && end === ymd) return "range-single";
    if (start === ymd) return "range-start";
    if (end === ymd) return "range-end";
    if (start && end && ymd > start && ymd < end) return "in-range";
    return undefined;
  };

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const jumpToday = () => {
    const now = new Date();
    const ymd = formatYmd(now.getFullYear(), now.getMonth(), now.getDate());
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    if (!isDisabled(ymd, now.getDay())) {
      if (mode === "single") {
        onValueChange?.(ymd);
      } else {
        onRangeChange?.({ start: ymd, end: ymd });
      }
    }
  };

  const monthOffsets = months === 2 ? [0, 1] : [0];

  return (
    <div className={`ui-calendar ${className}`.trim()} data-mode={mode}>
      <div className="ui-calendar-header">
        <Button variant="outline" size="sm" iconOnly aria-label="Previous month" onClick={() => shiftMonth(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Button>

        <div className="ui-calendar-controls">
          <div className="ui-calendar-month-select">
            <Select
              size="sm"
              value={String(cursor.month)}
              onValueChange={(v) => setCursor((prev) => ({ ...prev, month: Number(v) }))}
              options={MONTH_NAMES.map((mName, idx) => ({ value: String(idx), label: mName }))}
            />
          </div>
          <div className="ui-calendar-year-select">
            <Select
              size="sm"
              searchable
              value={String(cursor.year)}
              onValueChange={(v) => setCursor((prev) => ({ ...prev, year: Number(v) }))}
              options={years.map((yr) => ({ value: String(yr), label: String(yr) }))}
            />
          </div>
          <Button variant="outline" size="sm" onClick={jumpToday}>
            Hari Ini
          </Button>
        </div>

        <Button variant="outline" size="sm" iconOnly aria-label="Next month" onClick={() => shiftMonth(1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button>
      </div>

      <div className="ui-calendar-months" onMouseLeave={() => setHoverDate(null)}>
        {monthOffsets.map((offset) => {
          const d = new Date(cursor.year, cursor.month + offset, 1);
          const y = d.getFullYear();
          const m = d.getMonth();
          const firstWeekday = d.getDay();
          const daysInMonth = new Date(y, m + 1, 0).getDate();

          return (
            <div key={`${y}-${m}`} className="ui-calendar-month">
              <h4 className="ui-calendar-month-title">{MONTH_NAMES[m]} {y}</h4>
              <div className="ui-calendar-grid">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="ui-calendar-weekday">{w}</div>
                ))}
                {Array.from({ length: firstWeekday }, (_, i) => (
                  <div key={`pad-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const ymd = formatYmd(y, m, day);
                  const weekday = new Date(y, m, day).getDay();
                  const disabled = isDisabled(ymd, weekday);
                  return (
                    <button
                      key={ymd}
                      type="button"
                      className="ui-calendar-day"
                      disabled={disabled}
                      data-date={ymd}
                      data-state={getState(ymd)}
                      data-today={ymd === today || undefined}
                      onPointerDown={(e) => {
                        if (mode !== "range" || disabled) return;
                        if (e.pointerType === "mouse" && e.button !== 0) return;
                        setDragAnchor(ymd);
                        setDragCurrent(ymd);
                        didDragRef.current = false;
                      }}
                      onPointerEnter={() => {
                        if (mode === "range" && !disabled) setHoverDate(ymd);
                      }}
                      onClick={() => handleSelect(ymd)}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
