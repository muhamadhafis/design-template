import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Field } from "./field";

export interface SelectOption {
  value: string;
  label: string;
  category?: string;
}

interface BaseSelectProps {
  options: SelectOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  debounceMs?: number;
  onSearchChange?: (query: string) => void;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  disabled?: boolean;
  className?: string;
}

export interface SingleSelectProps extends BaseSelectProps {
  multiple?: false;
  value?: string;
  onValueChange?: (value: string) => void;
}

export interface MultiSelectProps extends BaseSelectProps {
  multiple: true;
  value?: string[];
  onValueChange?: (value: string[]) => void;
}

export type SelectProps = SingleSelectProps | MultiSelectProps;

function groupOptions(options: SelectOption[]) {
  const groups: Array<{ category: string | null; items: SelectOption[] }> = [];
  const map = new Map<string, SelectOption[]>();
  for (const opt of options) {
    const key = opt.category ?? "";
    if (!map.has(key)) {
      const list: SelectOption[] = [];
      map.set(key, list);
      groups.push({ category: opt.category ?? null, items: list });
    }
    map.get(key)!.push(opt);
  }
  return groups;
}

export function Select(props: SelectProps) {
  const {
    options,
    placeholder = "Select option...",
    searchable = false,
    searchPlaceholder = "Search...",
    debounceMs = 300,
    onSearchChange,
    size = "md",
    color = "default",
    disabled = false,
    className = "",
  } = props;

  const [open, setOpen] = React.useState(false);
  const [searchInput, setSearchInput] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const onSearchChangeRef = React.useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;
  const lastEmittedRef = React.useRef("");

  const useCustomPopover = Boolean(props.multiple || searchable);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      if (searchInput !== lastEmittedRef.current) {
        lastEmittedRef.current = searchInput;
        onSearchChangeRef.current?.(searchInput);
      }
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [searchInput, debounceMs]);

  React.useEffect(() => {
    if (!useCustomPopover || !open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [useCustomPopover, open]);

  if (useCustomPopover) {
    const normalized = debouncedQuery.trim().toLowerCase();
    const filtered = normalized
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(normalized) ||
            (o.category && o.category.toLowerCase().includes(normalized))
        )
      : options;
    const grouped = groupOptions(filtered);

    const isSelected = (val: string) =>
      props.multiple ? (props.value ?? []).includes(val) : props.value === val;

    const handleSelect = (val: string) => {
      if (props.multiple) {
        const current = props.value ?? [];
        const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
        props.onValueChange?.(next);
      } else {
        props.onValueChange?.(val);
        setOpen(false);
      }
    };

    const selectedList = props.multiple ? props.value ?? [] : [];
    const singleLabel = !props.multiple
      ? options.find((o) => o.value === props.value)?.label ?? placeholder
      : placeholder;

    return (
      <div
        ref={containerRef}
        className={`ui-select ${className}`.trim()}
        data-size={size}
        data-color={color === "default" ? undefined : color}
      >
        <button
          type="button"
          className="ui-select-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
        >
          {props.multiple ? (
            <span className="ui-select-chips">
              {selectedList.length === 0 ? (
                <span style={{ color: "var(--ui-muted-fg)" }}>{placeholder}</span>
              ) : (
                selectedList.map((val) => {
                  const label = options.find((o) => o.value === val)?.label ?? val;
                  return (
                    <span key={val} className="ui-select-chip">
                      <span>{label}</span>
                      <span
                        role="button"
                        tabIndex={0}
                        className="ui-select-chip-remove"
                        aria-label={`Remove ${label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(val);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            handleSelect(val);
                          }
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      </span>
                    </span>
                  );
                })
              )}
            </span>
          ) : (
            <span style={!props.value ? { color: "var(--ui-muted-fg)" } : undefined}>{singleLabel}</span>
          )}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {open ? (
          <div
            className="ui-select-content ui-select-popover"
            role="listbox"
            aria-multiselectable={props.multiple || undefined}
          >
            {searchable ? (
              <div className="ui-select-search-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--ui-muted-fg)", flexShrink: 0 }} aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  className="ui-select-search-input"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                />
                {searchInput ? (
                  <button
                    type="button"
                    className="ui-select-chip-remove"
                    aria-label="Clear search"
                    onClick={() => setSearchInput("")}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                ) : null}
              </div>
            ) : null}

            {grouped.length === 0 ? (
              <div className="ui-select-empty">Tidak ada hasil</div>
            ) : (
              grouped.map((group, gIdx) => (
                <div key={group.category ?? `group-${gIdx}`}>
                  {group.category ? <div className="ui-select-group-label">{group.category}</div> : null}
                  {group.items.map((opt) => {
                    const checked = isSelected(opt.value);
                    return (
                      <div
                        key={opt.value}
                        role="option"
                        aria-selected={checked}
                        className="ui-select-item"
                        data-state={checked ? "checked" : "unchecked"}
                        onClick={() => handleSelect(opt.value)}
                      >
                        <span>{opt.label}</span>
                        {checked ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    );
  }

  const singleProps = props as SingleSelectProps;

  return (
    <div
      className={`ui-select ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
    >
      <SelectPrimitive.Root
        value={singleProps.value}
        onValueChange={singleProps.onValueChange}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger className="ui-select-trigger">
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content className="ui-select-content" position="popper" sideOffset={4}>
            <SelectPrimitive.Viewport>
              {options.map((opt) => (
                <SelectPrimitive.Item key={opt.value} value={opt.value} className="ui-select-item">
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}

export interface CascadingLevel {
  key: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  searchable?: boolean;
  getOptions: (values: Record<string, string>) => SelectOption[] | Promise<SelectOption[]>;
}

export interface CascadingSelectProps {
  levels: CascadingLevel[];
  value?: Record<string, string>;
  onValueChange?: (value: Record<string, string>) => void;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  cols?: 1 | 2 | 3 | 4;
  disabled?: boolean;
  className?: string;
}

export function CascadingSelect({
  levels,
  value,
  onValueChange,
  size = "md",
  color = "default",
  cols,
  disabled = false,
  className = "",
}: CascadingSelectProps) {
  const [internalValue, setInternalValue] = React.useState<Record<string, string>>({});
  const currentValue = value ?? internalValue;
  const [optionsByLevel, setOptionsByLevel] = React.useState<Record<string, SelectOption[]>>({});
  const [loadingByLevel, setLoadingByLevel] = React.useState<Record<string, boolean>>({});
  const requestSeqRef = React.useRef<Record<string, number>>({});

  const setNextValue = (next: Record<string, string>) => {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };

  const parentSignature = levels.map((l) => `${l.key}:${currentValue[l.key] ?? ""}`).join("|");

  React.useEffect(() => {
    let active = true;

    levels.forEach((level, idx) => {
      const hasParents = idx === 0 || levels.slice(0, idx).every((p) => Boolean(currentValue[p.key]));
      if (!hasParents) {
        setOptionsByLevel((prev) => (prev[level.key]?.length ? { ...prev, [level.key]: [] } : prev));
        setLoadingByLevel((prev) => (prev[level.key] ? { ...prev, [level.key]: false } : prev));
        return;
      }

      const seq = (requestSeqRef.current[level.key] ?? 0) + 1;
      requestSeqRef.current[level.key] = seq;

      const result = level.getOptions(currentValue);
      if (result instanceof Promise) {
        setLoadingByLevel((prev) => ({ ...prev, [level.key]: true }));
        result
          .then((opts) => {
            if (!active || requestSeqRef.current[level.key] !== seq) return;
            setOptionsByLevel((prev) => ({ ...prev, [level.key]: opts }));
          })
          .finally(() => {
            if (!active || requestSeqRef.current[level.key] !== seq) return;
            setLoadingByLevel((prev) => ({ ...prev, [level.key]: false }));
          });
      } else {
        setOptionsByLevel((prev) => ({ ...prev, [level.key]: result }));
        setLoadingByLevel((prev) => ({ ...prev, [level.key]: false }));
      }
    });

    return () => {
      active = false;
    };
  }, [parentSignature, levels.length]);

  const gridCols = cols ?? Math.min(Math.max(levels.length, 1), 4);

  return (
    <div className={`ui-grid ${className}`.trim()} data-cols={gridCols}>
      {levels.map((level, idx) => {
        const hasParents = idx === 0 || levels.slice(0, idx).every((p) => Boolean(currentValue[p.key]));
        const isLoading = Boolean(loadingByLevel[level.key]);
        const levelDisabled = disabled || !hasParents || isLoading;
        const opts = optionsByLevel[level.key] ?? [];
        const placeholder = isLoading
          ? "Memuat..."
          : !hasParents && idx > 0
          ? `Pilih ${levels[idx - 1].label} dulu...`
          : level.placeholder ?? `Pilih ${level.label}...`;

        return (
          <Field key={level.key} label={level.label} required={level.required ?? true}>
            <Select
              size={size}
              color={color}
              searchable={level.searchable}
              disabled={levelDisabled}
              placeholder={placeholder}
              options={opts}
              value={currentValue[level.key] ?? ""}
              onValueChange={(nextVal) => {
                const nextRecord: Record<string, string> = {
                  ...currentValue,
                  [level.key]: nextVal,
                };
                for (let c = idx + 1; c < levels.length; c++) {
                  delete nextRecord[levels[c].key];
                }
                setNextValue(nextRecord);
              }}
            />
          </Field>
        );
      })}
    </div>
  );
}
