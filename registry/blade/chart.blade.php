@props([
  'title' => null,
  'type' => 'line',
  'orientation' => 'vertical',
  'lineStyle' => 'curve',
  'valueFormat' => 'number',
  'circularLabelMode' => 'percent',
  'valuePrefix' => '',
  'valueSuffix' => '',
  'showValues' => null,
  'allowTableToggle' => true,
  'yMin' => null,
  'labels' => [],
  'datasets' => [],
  'size' => 'md',
])

<div
  x-data="{
    chart: null,
    viewMode: 'chart',
    isMobile: window.matchMedia('(max-width: 639px)').matches,
    valueGroups: [],
    tableHeaders: [],
    tableRows: [],
    toggleView() {
      this.viewMode = this.viewMode === 'chart' ? 'table' : 'chart';
      if (this.viewMode === 'chart') {
        this.$nextTick(() => this.renderChart());
      }
    },
    contrastTextColor(color) {
      const c = (color || '').trim();
      let r = 0, g = 0, b = 0;
      if (c.startsWith('#')) {
        const hex = c.slice(1);
        const full = hex.length === 3 ? hex.split('').map((x) => x + x).join('') : hex;
        if (full.length >= 6) {
          r = parseInt(full.slice(0, 2), 16);
          g = parseInt(full.slice(2, 4), 16);
          b = parseInt(full.slice(4, 6), 16);
        }
      } else {
        const m = c.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
        if (m) { r = Number(m[1]); g = Number(m[2]); b = Number(m[3]); }
      }
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#18181b' : '#ffffff';
    },
    readPalette() {
      const s = getComputedStyle(this.$refs.canvas || document.documentElement);
      const get = (k, f) => s.getPropertyValue(k).trim() || f;
      return {
        colors: [
          get('--ui-chart-1', get('--ui-primary', '#cc232a')),
          get('--ui-chart-2', '#facc15'),
          get('--ui-chart-3', '#fb923c'),
          get('--ui-chart-4', '#881337'),
          get('--ui-chart-5', '#fda4af'),
          get('--ui-chart-6', '#b45309'),
          get('--ui-chart-7', '#f43f5e'),
          get('--ui-chart-8', '#ca8a04'),
        ],
        surface: get('--ui-surface', '#ffffff'),
        fg: get('--ui-fg', '#18181b'),
        text: get('--ui-muted-fg', '#71717a'),
        border: get('--ui-border', '#e4e4e7'),
        font: get('--ui-font-sans', 'Inter, system-ui, sans-serif'),
      };
    },
    renderChart() {
      if (this.chart) this.chart.destroy();
      const type = @js($type);
      const orientation = @js($orientation);
      const lineStyle = @js($lineStyle);
      const valueFormat = @js($valueFormat);
      const circularLabelMode = @js($circularLabelMode);
      const valuePrefix = @js($valuePrefix);
      const valueSuffix = @js($valueSuffix);
      const formatValue = (val) => valueFormat === 'percent' ? `${val}%` : `${valuePrefix}${Number(val).toLocaleString('id-ID')}${valueSuffix}`;
      const rawShowValues = @js($showValues);
      const shouldShowValues = rawShowValues !== null ? Boolean(rawShowValues) : (type !== 'line' && type !== 'combo');
      const yMin = @js($yMin);
      const isCircular = type === 'pie' || type === 'donut';
      const baseType = type === 'donut' ? 'doughnut' : (type === 'stacked-bar' || type === 'combo') ? 'bar' : type;
      const isStacked = type === 'stacked-bar';
      const isHorizontal = !isCircular && orientation === 'horizontal';
      const tension = lineStyle === 'sharp' ? 0 : 0.35;
      const palette = this.readPalette();
      const contrastColor = (c) => this.contrastTextColor(c);

      const uiValueLabels = {
        id: 'uiValueLabels',
        afterDatasetsDraw(chart) {
          if (!shouldShowValues) return;
          const { ctx } = chart;
          ctx.save();
          ctx.font = `600 11px ${palette.font}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          chart.data.datasets.forEach((ds, dsIdx) => {
            const meta = chart.getDatasetMeta(dsIdx);
            if (meta.hidden) return;
            const total = ds.data.reduce((a, b) => a + Number(b || 0), 0) || 1;
            meta.data.forEach((el, idx) => {
              const raw = Number(ds.data[idx] ?? 0);
              if (isCircular) {
                if (el.endAngle - el.startAngle < 0.25) return;
                const pos = el.tooltipPosition();
                const share = Math.round((raw / total) * 100);
                ctx.fillStyle = contrastColor(palette.colors[idx % palette.colors.length]);
                ctx.fillText((valueFormat === 'percent' || circularLabelMode === 'percent') ? `${share}%` : formatValue(raw), pos.x, pos.y);
                return;
              }
              const text = formatValue(raw);
              if (isStacked) {
                if (isHorizontal && Math.abs(el.x - el.base) < 26) return;
                if (!isHorizontal && Math.abs(el.base - el.y) < 16) return;
                const cx = isHorizontal ? (el.x + el.base) / 2 : el.x;
                const cy = isHorizontal ? el.y : (el.y + el.base) / 2;
                ctx.fillStyle = contrastColor(palette.colors[dsIdx % palette.colors.length]);
                ctx.fillText(text, cx, cy);
                return;
              }
              const pos = el.tooltipPosition(true);
              if (pos.x == null || pos.y == null) return;
              if (isHorizontal) {
                ctx.fillStyle = palette.fg;
                ctx.textAlign = 'left';
                ctx.fillText(text, pos.x + 6, pos.y);
                ctx.textAlign = 'center';
              } else {
                ctx.fillStyle = palette.fg;
                ctx.fillText(text, pos.x, pos.y - 10);
              }
            });
          });
          ctx.restore();
        }
      };

      const rawLabels = @js($labels);
      const rawDatasets = @js($datasets);
      const totals = rawDatasets.map((ds) => ds.data.reduce((a, b) => a + Number(b || 0), 0) || 1);
      this.tableHeaders = rawDatasets.map((ds, dsIdx) => ({
        label: ds.label,
        color: !isCircular ? palette.colors[dsIdx % palette.colors.length] : '',
      }));
      this.tableRows = rawLabels.map((lbl, idx) => ({
        label: lbl,
        color: isCircular ? palette.colors[idx % palette.colors.length] : '',
        cells: rawDatasets.map((ds, dsIdx) => {
          const raw = Number(ds.data[idx] ?? 0);
          if (isCircular && valueFormat !== 'percent') {
            const share = ((raw / totals[dsIdx]) * 100).toFixed(1);
            return `${formatValue(raw)} (${share}%)`;
          }
          return formatValue(raw);
        }),
      }));

      const showValueStrip = valueFormat === 'percent' || isCircular;
      if (showValueStrip) {
        if (isCircular) {
          this.valueGroups = rawDatasets.map((ds) => {
            const total = ds.data.reduce((a, b) => a + Number(b || 0), 0) || 1;
            return {
              groupLabel: rawDatasets.length > 1 ? ds.label : '',
              items: rawLabels.map((lbl, idx) => {
                const raw = Number(ds.data[idx] ?? 0);
                const pct = Math.round((raw / total) * 100);
                return {
                  label: lbl,
                  value: valueFormat === 'percent' ? `${pct}%` : formatValue(raw),
                  color: palette.colors[idx % palette.colors.length],
                };
              }),
            };
          });
        } else {
          this.valueGroups = [{
            groupLabel: '',
            items: rawDatasets.map((ds, dsIdx) => {
              const sum = ds.data.reduce((a, b) => a + Number(b || 0), 0);
              const avg = ds.data.length ? Math.round(sum / ds.data.length) : 0;
              return { label: ds.label, value: `${avg}%`, color: palette.colors[dsIdx % palette.colors.length] };
            }),
          }];
        }
      } else {
        this.valueGroups = [];
      }

      this.chart = new window.Chart(this.$refs.canvas, {
        type: baseType,
        data: {
          labels: rawLabels,
          datasets: rawDatasets.map((ds, idx) => {
            const dsType = type === 'combo' ? (ds.type || (idx === 0 ? 'bar' : 'line')) : undefined;
            const isLine = type === 'line' || dsType === 'line';
            const color = palette.colors[idx % palette.colors.length];
            return {
              ...(dsType ? { type: dsType } : {}),
              label: ds.label,
              data: ds.data,
              order: isLine && type === 'combo' ? 0 : 1,
              backgroundColor: isCircular ? palette.colors : color,
              borderColor: isCircular ? palette.surface : color,
              borderWidth: isCircular ? 4 : isLine ? 2 : 0,
              borderRadius: isCircular ? 6 : (type === 'bar' || dsType === 'bar') ? 8 : isStacked ? 4 : 0,
              borderSkipped: (type === 'bar' || dsType === 'bar') ? false : undefined,
              spacing: isCircular ? 3 : 0,
              tension: isLine ? tension : 0,
              ...(isLine ? { pointHitRadius: 12, pointHoverRadius: 5 } : {}),
            };
          }),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: isHorizontal ? 'y' : 'x',
          cutout: type === 'donut' ? '42%' : undefined,
          interaction: (type === 'line' || type === 'combo') ? { mode: 'index', intersect: true } : { mode: 'nearest', intersect: true },
          layout: {
            padding: {
              top: shouldShowValues && !isCircular && !isHorizontal && !isStacked ? 18 : 4,
              right: shouldShowValues && isHorizontal && !isStacked ? 36 : 8,
            },
          },
          plugins: {
            legend: {
              display: !this.isMobile,
              position: isCircular ? 'right' : 'top',
              labels: {
                color: palette.text,
                font: { family: palette.font },
              },
            },
            tooltip: {
              position: 'nearest',
              callbacks: {
                label: (ctx) => {
                  const raw = Number(ctx.raw ?? 0);
                  if (valueFormat !== 'percent') {
                    if (isCircular) {
                      const total = ctx.dataset.data.reduce((a, b) => a + Number(b || 0), 0) || 1;
                      const share = ((raw / total) * 100).toFixed(1);
                      return `${ctx.dataset.label ? ctx.dataset.label + ' · ' : ''}${ctx.label}: ${formatValue(raw)} (${share}%)`;
                    }
                    return `${ctx.dataset.label || ctx.label}: ${formatValue(raw)}`;
                  }
                  if (isCircular) {
                    const total = ctx.dataset.data.reduce((a, b) => a + b, 0) || 1;
                    const share = ((raw / total) * 100).toFixed(1);
                    return `${ctx.dataset.label ? ctx.dataset.label + ' · ' : ''}${ctx.label}: ${share}% (${raw})`;
                  }
                  return `${ctx.dataset.label}: ${raw}%`;
                }
              }
            }
          },
          scales: isCircular ? undefined : {
            x: {
              stacked: isStacked,
              ...(isHorizontal && yMin !== null ? { min: yMin } : {}),
              ticks: { color: palette.text, font: { family: palette.font }, ...(isHorizontal && (valueFormat === 'percent' || valuePrefix || valueSuffix) ? { callback: (v) => valueFormat === 'percent' ? `${v}%` : `${valuePrefix}${v}${valueSuffix}` } : {}) },
              grid: { color: palette.border },
            },
            y: {
              stacked: isStacked,
              ...(!isHorizontal && yMin !== null ? { min: yMin } : {}),
              ticks: { color: palette.text, font: { family: palette.font }, ...(!isHorizontal && (valueFormat === 'percent' || valuePrefix || valueSuffix) ? { callback: (v) => valueFormat === 'percent' ? `${v}%` : `${valuePrefix}${v}${valueSuffix}` } : {}) },
              grid: { color: palette.border },
            },
          },
        },
        plugins: [uiValueLabels],
      });
    },
    init() {
      this.renderChart();
      const observer = new MutationObserver(() => this.renderChart());
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-accent', 'class'] });
      const mq = window.matchMedia('(max-width: 639px)');
      mq.addEventListener('change', (e) => {
        this.isMobile = e.matches;
        if (this.viewMode === 'chart') this.renderChart();
      });
    }
  }"
  {{ $attributes->merge(['class' => 'ui-chart']) }}
  data-size="{{ $size }}"
>
  @if($title || $allowTableToggle)
    <div class="ui-chart-header">
      @if($title)<h4 class="ui-chart-title">{{ $title }}</h4>@else<span></span>@endif
      @if($allowTableToggle)
        <button
          type="button"
          class="ui-chart-toggle"
          :aria-label="viewMode === 'chart' ? 'Tampilkan tabel data' : 'Tampilkan grafik'"
          :title="viewMode === 'chart' ? 'Lihat Tabel' : 'Lihat Grafik'"
          @click="toggleView()"
        >
          <template x-if="viewMode === 'chart'">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
              <path d="M2 6.5h12M6.5 6.5v7" />
            </svg>
          </template>
          <template x-if="viewMode === 'table'">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M2.5 13.5h11M4.5 13.5V9M8 13.5V5M11.5 13.5V7" stroke-linecap="round" />
            </svg>
          </template>
        </button>
      @endif
    </div>
  @endif
  <div class="ui-chart-canvas-wrap" x-show="viewMode === 'chart'">
    <canvas x-ref="canvas"></canvas>
  </div>
  <template x-if="viewMode === 'chart' && valueGroups.length > 0">
    <div class="ui-chart-values">
      <template x-for="(group, gIdx) in valueGroups" :key="gIdx">
        <div class="ui-chart-value-group">
          <template x-if="group.groupLabel">
            <span class="ui-chart-value-group-label" x-text="group.groupLabel"></span>
          </template>
          <div class="ui-chart-value-items">
            <template x-for="(item, iIdx) in group.items" :key="iIdx">
              <span class="ui-chart-value-item">
                <span class="ui-chart-value-dot" :style="`background-color: ${item.color}`"></span>
                <span x-text="`${item.label}:`"></span>
                <span class="ui-chart-value-num" x-text="item.value"></span>
              </span>
            </template>
          </div>
        </div>
      </template>
    </div>
  </template>
  <template x-if="viewMode === 'table'">
    <div class="ui-chart-table-wrap">
      <table class="ui-chart-table">
        <thead>
          <tr>
            <th>Label</th>
            <template x-for="(h, hIdx) in tableHeaders" :key="hIdx">
              <th class="ui-chart-table-num">
                <span class="ui-chart-table-label">
                  <template x-if="h.color">
                    <span class="ui-chart-value-dot" :style="`background-color: ${h.color}`"></span>
                  </template>
                  <span x-text="h.label"></span>
                </span>
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <template x-for="(row, rIdx) in tableRows" :key="rIdx">
            <tr>
              <td>
                <span class="ui-chart-table-label">
                  <template x-if="row.color">
                    <span class="ui-chart-value-dot" :style="`background-color: ${row.color}`"></span>
                  </template>
                  <span x-text="row.label"></span>
                </span>
              </td>
              <template x-for="(cell, cIdx) in row.cells" :key="cIdx">
                <td class="ui-chart-table-num" x-text="cell"></td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </template>
</div>
