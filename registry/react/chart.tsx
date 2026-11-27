import * as React from "react";
import Chart, { type Plugin } from "chart.js/auto";

export type ChartType = "line" | "bar" | "stacked-bar" | "pie" | "donut" | "combo";
export type ChartOrientation = "vertical" | "horizontal";
export type LineStyle = "curve" | "sharp";

interface ChartValueGroup {
  groupLabel?: string;
  items: { label: string; value: string; color: string }[];
}

interface ChartTableData {
  headers: { label: string; color?: string }[];
  rows: { label: string; color?: string; cells: string[] }[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  type?: "bar" | "line";
}

export interface UiChartProps {
  title?: string;
  type: ChartType;
  orientation?: ChartOrientation;
  lineStyle?: LineStyle;
  valueFormat?: "number" | "percent";
  circularLabelMode?: "percent" | "value";
  valuePrefix?: string;
  valueSuffix?: string;
  showValues?: boolean;
  allowTableToggle?: boolean;
  yMin?: number;
  labels: string[];
  datasets: ChartDataset[];
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

function contrastTextColor(color: string): string {
  const c = color.trim();
  let r = 0, g = 0, b = 0;
  if (c.startsWith("#")) {
    const hex = c.slice(1);
    const full = hex.length === 3 ? hex.split("").map((x) => x + x).join("") : hex;
    if (full.length >= 6) {
      r = parseInt(full.slice(0, 2), 16);
      g = parseInt(full.slice(2, 4), 16);
      b = parseInt(full.slice(4, 6), 16);
    }
  } else {
    const m = c.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
    if (m) {
      r = Number(m[1]);
      g = Number(m[2]);
      b = Number(m[3]);
    }
  }
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#18181b" : "#ffffff";
}

function readThemePalette(target: HTMLElement) {
  const styles = getComputedStyle(target);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  const colors = [
    read("--ui-chart-1", read("--ui-primary", "#cc232a")),
    read("--ui-chart-2", "#facc15"),
    read("--ui-chart-3", "#fb923c"),
    read("--ui-chart-4", "#881337"),
    read("--ui-chart-5", "#fda4af"),
    read("--ui-chart-6", "#b45309"),
    read("--ui-chart-7", "#f43f5e"),
    read("--ui-chart-8", "#ca8a04"),
  ];
  return {
    colors,
    surface: read("--ui-surface", "#ffffff"),
    fg: read("--ui-fg", "#18181b"),
    text: read("--ui-muted-fg", "#71717a"),
    border: read("--ui-border", "#e4e4e7"),
    font: read("--ui-font-sans", "Inter, system-ui, sans-serif"),
  };
}

export function UiChart({
  title,
  type,
  orientation = "vertical",
  lineStyle = "curve",
  valueFormat = "number",
  circularLabelMode = "percent",
  valuePrefix = "",
  valueSuffix = "",
  showValues,
  allowTableToggle = true,
  yMin,
  labels,
  datasets,
  size = "md",
  className = "",
}: UiChartProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [themeTick, setThemeTick] = React.useState(0);
  const [isMobile, setIsMobile] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false
  );
  const [viewMode, setViewMode] = React.useState<"chart" | "table">("chart");
  const [valueGroups, setValueGroups] = React.useState<ChartValueGroup[]>([]);
  const [tableData, setTableData] = React.useState<ChartTableData>({ headers: [], rows: [] });

  React.useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((t) => t + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent", "class"],
    });
    const mq = window.matchMedia("(max-width: 639px)");
    const onMediaChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onMediaChange);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", onMediaChange);
    };
  }, []);

  React.useEffect(() => {
    const isCircular = type === "pie" || type === "donut";
    const palette = readThemePalette(canvasRef.current ?? document.documentElement);
    const formatValue = (val: number) =>
      valueFormat === "percent"
        ? `${val}%`
        : `${valuePrefix}${val.toLocaleString("id-ID")}${valueSuffix}`;

    const totals = datasets.map((ds) => ds.data.reduce((a, b) => a + Number(b || 0), 0) || 1);
    setTableData({
      headers: datasets.map((ds, dsIdx) => ({
        label: ds.label,
        color: !isCircular ? palette.colors[dsIdx % palette.colors.length] : undefined,
      })),
      rows: labels.map((lbl, idx) => ({
        label: lbl,
        color: isCircular ? palette.colors[idx % palette.colors.length] : undefined,
        cells: datasets.map((ds, dsIdx) => {
          const raw = Number(ds.data[idx] ?? 0);
          if (isCircular && valueFormat !== "percent") {
            const share = ((raw / totals[dsIdx]) * 100).toFixed(1);
            return `${formatValue(raw)} (${share}%)`;
          }
          return formatValue(raw);
        }),
      })),
    });

    if (viewMode !== "chart") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const baseType =
      type === "donut" ? "doughnut" : type === "stacked-bar" || type === "combo" ? "bar" : type;
    const isStacked = type === "stacked-bar";
    const isHorizontal = !isCircular && orientation === "horizontal";
    const tension = lineStyle === "sharp" ? 0 : 0.35;
    const shouldShowValues = showValues ?? (type !== "line" && type !== "combo");

    const valueLabelsPlugin: Plugin = {
      id: "uiValueLabels",
      afterDatasetsDraw(chart) {
        if (!shouldShowValues) return;
        const { ctx } = chart;
        ctx.save();
        ctx.font = `600 11px ${palette.font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        chart.data.datasets.forEach((ds, dsIdx) => {
          const meta = chart.getDatasetMeta(dsIdx);
          if (meta.hidden) return;
          const total = (ds.data as number[]).reduce((a, b) => a + Number(b || 0), 0) || 1;

          meta.data.forEach((el, idx) => {
            const raw = Number((ds.data as number[])[idx] ?? 0);
            if (isCircular) {
              const arc = el as unknown as {
                startAngle: number;
                endAngle: number;
                tooltipPosition: () => { x: number; y: number };
              };
              if (arc.endAngle - arc.startAngle < 0.25) return;
              const pos = arc.tooltipPosition();
              const share = Math.round((raw / total) * 100);
              const text =
                valueFormat === "percent" || circularLabelMode === "percent"
                  ? `${share}%`
                  : formatValue(raw);
              ctx.fillStyle = contrastTextColor(palette.colors[idx % palette.colors.length]);
              ctx.fillText(text, pos.x, pos.y);
              return;
            }

            const text = formatValue(raw);
            if (isStacked) {
              const box = el as unknown as {
                x: number;
                y: number;
                base: number;
                height?: number;
                width?: number;
              };
              if (isHorizontal && Math.abs(box.x - box.base) < 26) return;
              if (!isHorizontal && Math.abs(box.base - box.y) < 16) return;
              const cx = isHorizontal ? (box.x + box.base) / 2 : box.x;
              const cy = isHorizontal ? box.y : (box.y + box.base) / 2;
              ctx.fillStyle = contrastTextColor(palette.colors[dsIdx % palette.colors.length]);
              ctx.fillText(text, cx, cy);
              return;
            }

            const pos = el.tooltipPosition(true);
            if (pos.x == null || pos.y == null) return;
            if (isHorizontal) {
              ctx.fillStyle = palette.fg;
              ctx.textAlign = "left";
              ctx.fillText(text, pos.x + 6, pos.y);
              ctx.textAlign = "center";
            } else {
              ctx.fillStyle = palette.fg;
              ctx.fillText(text, pos.x, pos.y - 10);
            }
          });
        });

        ctx.restore();
      },
    };

    const showValueStrip = valueFormat === "percent" || isCircular;
    if (showValueStrip) {
      if (isCircular) {
        setValueGroups(
          datasets.map((ds) => {
            const total = ds.data.reduce((a, b) => a + Number(b || 0), 0) || 1;
            return {
              groupLabel: datasets.length > 1 ? ds.label : undefined,
              items: labels.map((lbl, idx) => {
                const raw = Number(ds.data[idx] ?? 0);
                const pct = Math.round((raw / total) * 100);
                return {
                  label: lbl,
                  value: valueFormat === "percent" ? `${pct}%` : formatValue(raw),
                  color: palette.colors[idx % palette.colors.length],
                };
              }),
            };
          })
        );
      } else {
        setValueGroups([
          {
            items: datasets.map((ds, dsIdx) => {
              const sum = ds.data.reduce((a, b) => a + Number(b || 0), 0);
              const avg = ds.data.length ? Math.round(sum / ds.data.length) : 0;
              return {
                label: ds.label,
                value: `${avg}%`,
                color: palette.colors[dsIdx % palette.colors.length],
              };
            }),
          },
        ]);
      }
    } else {
      setValueGroups([]);
    }

    const instance = new Chart(canvas, {
      type: baseType,
      data: {
        labels,
        datasets: datasets.map((ds, idx) => {
          const dsType = type === "combo" ? (ds.type ?? (idx === 0 ? "bar" : "line")) : undefined;
          const isLine = type === "line" || dsType === "line";
          const color = palette.colors[idx % palette.colors.length];
          return {
            ...(dsType ? { type: dsType } : {}),
            label: ds.label,
            data: ds.data,
            order: isLine && type === "combo" ? 0 : 1,
            backgroundColor: isCircular ? palette.colors : color,
            borderColor: isCircular ? palette.surface : color,
            borderWidth: isCircular ? 4 : isLine ? 2 : 0,
            borderRadius: isCircular ? 6 : type === "bar" || dsType === "bar" ? 8 : isStacked ? 4 : 0,
            borderSkipped: type === "bar" || dsType === "bar" ? false : undefined,
            spacing: isCircular ? 3 : 0,
            tension: isLine ? tension : 0,
            ...(isLine ? { pointHitRadius: 12, pointHoverRadius: 5 } : {}),
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHorizontal ? "y" : "x",
        ...(type === "donut" ? ({ cutout: "42%" } as object) : {}),
        interaction:
          type === "line" || type === "combo"
            ? { mode: "index", intersect: true }
            : { mode: "nearest", intersect: true },
        layout: {
          padding: {
            top: shouldShowValues && !isCircular && !isHorizontal && !isStacked ? 18 : 4,
            right: shouldShowValues && isHorizontal && !isStacked ? 36 : 8,
          },
        },
        plugins: {
          legend: {
            display: !isMobile,
            position: isCircular ? "right" : "top",
            labels: {
              color: palette.text,
              font: { family: palette.font },
            },
          },
          tooltip: {
            position: "nearest",
            callbacks: {
              label: (ctx) => {
                const raw = Number(ctx.raw ?? 0);
                if (valueFormat !== "percent") {
                  if (isCircular) {
                    const total = (ctx.dataset.data as number[]).reduce((a, b) => a + Number(b || 0), 0) || 1;
                    const share = ((raw / total) * 100).toFixed(1);
                    return `${ctx.dataset.label ? `${ctx.dataset.label} · ` : ""}${ctx.label}: ${formatValue(raw)} (${share}%)`;
                  }
                  return `${ctx.dataset.label || ctx.label}: ${formatValue(raw)}`;
                }
                if (isCircular) {
                  const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0) || 1;
                  const share = ((raw / total) * 100).toFixed(1);
                  return `${ctx.dataset.label ? `${ctx.dataset.label} · ` : ""}${ctx.label}: ${share}% (${raw})`;
                }
                return `${ctx.dataset.label}: ${raw}%`;
              },
            },
          },
        },
        scales: isCircular
          ? undefined
          : {
              x: {
                stacked: isStacked,
                ...(isHorizontal && yMin !== undefined ? { min: yMin } : {}),
                ticks: {
                  color: palette.text,
                  font: { family: palette.font },
                  ...(isHorizontal && (valueFormat === "percent" || valuePrefix || valueSuffix)
                    ? {
                        callback: (val: string | number) =>
                          valueFormat === "percent"
                            ? `${val}%`
                            : `${valuePrefix}${val}${valueSuffix}`,
                      }
                    : {}),
                },
                grid: { color: palette.border },
              },
              y: {
                stacked: isStacked,
                ...(!isHorizontal && yMin !== undefined ? { min: yMin } : {}),
                ticks: {
                  color: palette.text,
                  font: { family: palette.font },
                  ...(!isHorizontal && (valueFormat === "percent" || valuePrefix || valueSuffix)
                    ? {
                        callback: (val: string | number) =>
                          valueFormat === "percent"
                            ? `${val}%`
                            : `${valuePrefix}${val}${valueSuffix}`,
                      }
                    : {}),
                },
                grid: { color: palette.border },
              },
            },
      },
      plugins: [valueLabelsPlugin],
    });

    return () => instance.destroy();
  }, [type, orientation, lineStyle, valueFormat, circularLabelMode, valuePrefix, valueSuffix, showValues, yMin, labels, datasets, themeTick, viewMode, isMobile]);

  return (
    <div className={`ui-chart ${className}`.trim()} data-size={size}>
      {title || allowTableToggle ? (
        <div className="ui-chart-header">
          {title ? <h4 className="ui-chart-title">{title}</h4> : <span />}
          {allowTableToggle ? (
            <button
              type="button"
              className="ui-chart-toggle"
              aria-label={viewMode === "chart" ? "Tampilkan tabel data" : "Tampilkan grafik"}
              title={viewMode === "chart" ? "Lihat Tabel" : "Lihat Grafik"}
              onClick={() => setViewMode((m) => (m === "chart" ? "table" : "chart"))}
            >
              {viewMode === "chart" ? (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
                  <path d="M2 6.5h12M6.5 6.5v7" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2.5 13.5h11M4.5 13.5V9M8 13.5V5M11.5 13.5V7" strokeLinecap="round" />
                </svg>
              )}
            </button>
          ) : null}
        </div>
      ) : null}
      {viewMode === "chart" ? (
        <>
          <div className="ui-chart-canvas-wrap">
            <canvas ref={canvasRef} />
          </div>
          {valueGroups.length > 0 ? (
            <div className="ui-chart-values">
              {valueGroups.map((group, gIdx) => (
                <div key={gIdx} className="ui-chart-value-group">
                  {group.groupLabel ? <span className="ui-chart-value-group-label">{group.groupLabel}</span> : null}
                  <div className="ui-chart-value-items">
                    {group.items.map((item, iIdx) => (
                      <span key={iIdx} className="ui-chart-value-item">
                        <span className="ui-chart-value-dot" style={{ backgroundColor: item.color }} />
                        <span>{item.label}:</span>
                        <span className="ui-chart-value-num">{item.value}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <div className="ui-chart-table-wrap">
          <table className="ui-chart-table">
            <thead>
              <tr>
                <th>Label</th>
                {tableData.headers.map((h, hIdx) => (
                  <th key={hIdx} className="ui-chart-table-num">
                    <span className="ui-chart-table-label">
                      {h.color ? <span className="ui-chart-value-dot" style={{ backgroundColor: h.color }} /> : null}
                      <span>{h.label}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  <td>
                    <span className="ui-chart-table-label">
                      {row.color ? <span className="ui-chart-value-dot" style={{ backgroundColor: row.color }} /> : null}
                      <span>{row.label}</span>
                    </span>
                  </td>
                  {row.cells.map((cell, cIdx) => (
                    <td key={cIdx} className="ui-chart-table-num">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
