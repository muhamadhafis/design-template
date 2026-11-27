@props([
  'size' => 'md',
  'variant' => 'default',
  'page' => null,
  'totalItems' => null,
  'pageSize' => 10,
  'pageSizeOptions' => [5, 10, 25, 50],
  'ajaxUrl' => null,
  'columns' => [],
  'searchable' => true,
  'searchPlaceholder' => 'Cari data...',
])

@if($ajaxUrl && count($columns) > 0)
  <div
    class="ui-table-card"
    data-variant="{{ $variant }}"
    x-data="{
      ajaxUrl: @js($ajaxUrl),
      columns: @js($columns),
      rows: [],
      recordsTotal: 0,
      recordsFiltered: 0,
      search: '',
      filters: {},
      sortCol: null,
      sortDir: 'asc',
      page: 1,
      pageSize: {{ (int) $pageSize }},
      loading: false,
      draw: 0,
      timer: null,
      ctrl: null,
      get hasFilters() { return this.columns.some(c => !!c.filterType); },
      get totalPages() { return Math.max(1, Math.ceil(this.recordsFiltered / Math.max(1, this.pageSize))); },
      get pageStart() { return this.recordsFiltered === 0 ? 0 : (this.page - 1) * this.pageSize + 1; },
      get pageEnd() { return Math.min(this.recordsFiltered, this.page * this.pageSize); },
      pageRange(mobile) {
        const tp = this.totalPages;
        const cp = Math.min(Math.max(1, this.page), tp);
        if (mobile) {
          if (tp <= 5) return Array.from({ length: tp }, (_, i) => i + 1);
          if (cp <= 2) return [1, 2, '...', tp];
          if (cp >= tp - 1) return [1, '...', tp - 1, tp];
          return [1, '...', cp, '...', tp];
        }
        if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1);
        if (cp <= 3) return [1, 2, 3, '...', tp - 1, tp];
        if (cp >= tp - 2) return [1, 2, '...', tp - 2, tp - 1, tp];
        return [1, '...', cp - 1, cp, cp + 1, '...', tp];
      },
      queueLoad() {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => { this.page = 1; this.load(); }, 300);
      },
      toggleSort(idx) {
        if (this.columns[idx]?.orderable === false) return;
        this.page = 1;
        if (this.sortCol === idx) {
          if (this.sortDir === 'asc') this.sortDir = 'desc';
          else { this.sortCol = null; this.sortDir = 'asc'; }
        } else {
          this.sortCol = idx; this.sortDir = 'asc';
        }
        this.load();
      },
      async load() {
        if (this.ctrl) this.ctrl.abort();
        this.ctrl = new AbortController();
        const currentDraw = ++this.draw;
        const qs = new URLSearchParams();
        qs.set('draw', String(currentDraw));
        qs.set('start', String((this.page - 1) * this.pageSize));
        qs.set('length', String(this.pageSize));
        qs.set('search[value]', this.search);
        qs.set('search[regex]', 'false');
        if (this.sortCol !== null) {
          qs.set('order[0][column]', String(this.sortCol));
          qs.set('order[0][dir]', this.sortDir);
        }
        this.columns.forEach((c, i) => {
          qs.set(`columns[${i}][data]`, c.data);
          qs.set(`columns[${i}][name]`, c.name || c.data);
          qs.set(`columns[${i}][searchable]`, String(c.searchable !== false));
          qs.set(`columns[${i}][orderable]`, String(c.orderable !== false));
          qs.set(`columns[${i}][search][value]`, this.filters[c.data] || '');
          qs.set(`columns[${i}][search][regex]`, 'false');
        });
        this.loading = true;
        try {
          const sep = this.ajaxUrl.includes('?') ? '&' : '?';
          const res = await fetch(`${this.ajaxUrl}${sep}${qs.toString()}`, {
            signal: this.ctrl.signal,
            headers: { 'Accept': 'application/json' }
          });
          const json = await res.json();
          if (json.draw !== undefined && Number(json.draw) < this.draw) return;
          this.rows = json.data || [];
          this.recordsTotal = Number(json.recordsTotal || 0);
          this.recordsFiltered = Number(json.recordsFiltered || 0);
        } catch (e) {
          if (e.name !== 'AbortError') this.rows = [];
        } finally {
          if (!this.ctrl.signal.aborted) this.loading = false;
        }
      },
      init() { this.load(); }
    }"
  >
    @isset($bulk)
      <div class="ui-table-bulk">{{ $bulk }}</div>
    @endisset

    @if($searchable)
      <div class="ui-table-toolbar">
        <div class="ui-table-search">
          <x-ui.input type="search" size="sm" :required="false" x-model="search" x-on:input="queueLoad()" placeholder="{{ $searchPlaceholder }}" />
        </div>
        <span class="ui-table-info" x-text="recordsFiltered === recordsTotal ? `Total ${recordsTotal} entri` : `${recordsFiltered} cocok dari ${recordsTotal} entri`"></span>
      </div>
    @endif

    <div class="ui-table-loading" x-show="loading">Memuat data...</div>

    <div class="ui-table-wrap" data-size="{{ $size }}" data-variant="{{ $variant }}">
      <table {{ $attributes->merge(['class' => 'ui-table']) }}>
        <thead>
          <tr>
            <template x-for="(col, idx) in columns" :key="col.data">
              <th x-bind:style="col.align ? `text-align:${col.align}` : ''">
                <template x-if="col.orderable !== false">
                  <x-ui.button variant="ghost" size="xs" class="ui-table-sort-btn" x-on:click="toggleSort(idx)">
                    <span x-text="col.label"></span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path x-show="sortCol === idx && sortDir === 'asc'" d="m18 15-6-6-6 6" />
                      <path x-show="sortCol === idx && sortDir === 'desc'" d="m6 9 6 6 6-6" />
                      <path x-show="sortCol !== idx" d="m7 15 5 5 5-5M7 9l5-5 5 5" />
                    </svg>
                  </x-ui.button>
                </template>
                <template x-if="col.orderable === false">
                  <span x-text="col.label"></span>
                </template>
              </th>
            </template>
          </tr>
          <tr class="ui-table-filter-row" x-show="hasFilters">
            <template x-for="col in columns" :key="'f-' + col.data">
              <th>
                <template x-if="col.filterType === 'select'">
                  <select class="ui-select-trigger" data-size="sm" x-model="filters[col.data]" x-on:change="page = 1; load()">
                    <option value="">Semua</option>
                    <template x-for="opt in (col.filterOptions || [])" :key="opt.value">
                      <option x-bind:value="opt.value" x-text="opt.label"></option>
                    </template>
                  </select>
                </template>
                <template x-if="col.filterType === 'text'">
                  <x-ui.input type="text" size="sm" :required="false" x-model="filters[col.data]" x-on:input="queueLoad()" x-bind:placeholder="`Filter ${col.label}...`" />
                </template>
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr x-show="!loading && rows.length === 0">
            <td x-bind:colspan="columns.length" class="ui-table-empty">
              <x-ui.empty-state title="Tidak ada data" description="Coba ubah kata kunci atau filter pencarian." />
            </td>
          </tr>
          <template x-for="(row, rIdx) in rows" :key="row.id ?? rIdx">
            <tr>
              <template x-for="col in columns" :key="col.data">
                <td x-bind:style="col.align ? `text-align:${col.align}` : ''">
                  <span x-text="row[col.data] ?? ''"></span>
                </td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div class="ui-table-footer">
      <div class="ui-table-limit">
        <span>Tampilkan</span>
        <select x-model.number="pageSize" x-on:change="page = 1; load()">
          @foreach($pageSizeOptions as $opt)
            <option value="{{ $opt }}">{{ $opt }}</option>
          @endforeach
        </select>
        <span x-text="`${pageStart}-${pageEnd} dari ${recordsFiltered}`"></span>
      </div>
      <nav class="ui-pagination" aria-label="Pagination">
        <span class="ui-page-edge">
          <x-ui.button variant="outline" size="sm" :icon-only="true" x-bind:disabled="page <= 1" x-on:click="page = 1; load()" aria-label="First page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
            </svg>
          </x-ui.button>
        </span>
        <x-ui.button variant="outline" size="sm" x-bind:disabled="page <= 1" x-on:click="page--; load()" aria-label="Previous page">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span class="ui-page-label">Prev</span>
        </x-ui.button>
        <div class="ui-page-numbers-desktop">
          <template x-for="(p, idx) in pageRange(false)" :key="'d-' + idx">
            <template x-if="p === '...'">
              <span class="ui-page-ellipsis">...</span>
            </template>
            <template x-if="p !== '...'">
              <button type="button" class="ui-page-btn" x-bind:data-active="p === page ? 'true' : null" x-on:click="page = p; load()" x-text="p"></button>
            </template>
          </template>
        </div>
        <div class="ui-page-numbers-mobile">
          <template x-for="(p, idx) in pageRange(true)" :key="'m-' + idx">
            <template x-if="p === '...'">
              <span class="ui-page-ellipsis">...</span>
            </template>
            <template x-if="p !== '...'">
              <button type="button" class="ui-page-btn" x-bind:data-active="p === page ? 'true' : null" x-on:click="page = p; load()" x-text="p"></button>
            </template>
          </template>
        </div>
        <x-ui.button variant="outline" size="sm" x-bind:disabled="page >= totalPages" x-on:click="page++; load()" aria-label="Next page">
          <span class="ui-page-label">Next</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </x-ui.button>
        <span class="ui-page-edge">
          <x-ui.button variant="outline" size="sm" :icon-only="true" x-bind:disabled="page >= totalPages" x-on:click="page = totalPages; load()" aria-label="Last page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
            </svg>
          </x-ui.button>
        </span>
      </nav>
    </div>
  </div>
@else
<div class="ui-table-card" data-variant="{{ $variant }}">
  @isset($bulk)
    <div class="ui-table-bulk">
      {{ $bulk }}
    </div>
  @endisset

  <div class="ui-table-wrap" data-size="{{ $size }}" data-variant="{{ $variant }}">
    <table {{ $attributes->merge(['class' => 'ui-table']) }}>
      {{ $slot }}
    </table>
  </div>

  @if($page !== null && $totalItems !== null)
    @php
      $totalPages = max(1, (int) ceil($totalItems / max(1, $pageSize)));
      $safePage = min(max(1, (int) $page), $totalPages);
      $start = $totalItems === 0 ? 0 : ($safePage - 1) * $pageSize + 1;
      $end = min($totalItems, $safePage * $pageSize);
      if ($totalPages <= 7) {
        $pages = range(1, $totalPages);
      } elseif ($safePage <= 3) {
        $pages = [1, 2, 3, '...', $totalPages - 1, $totalPages];
      } elseif ($safePage >= $totalPages - 2) {
        $pages = [1, 2, '...', $totalPages - 2, $totalPages - 1, $totalPages];
      } else {
        $pages = [1, '...', $safePage - 1, $safePage, $safePage + 1, '...', $totalPages];
      }
      if ($totalPages <= 5) {
        $mobilePages = range(1, $totalPages);
      } elseif ($safePage <= 2) {
        $mobilePages = [1, 2, '...', $totalPages];
      } elseif ($safePage >= $totalPages - 1) {
        $mobilePages = [1, '...', $totalPages - 1, $totalPages];
      } else {
        $mobilePages = [1, '...', $safePage, '...', $totalPages];
      }
    @endphp
    <div class="ui-table-footer">
      <div class="ui-table-limit">
        <span>Tampilkan</span>
        <select onchange="const u=new URL(window.location);u.searchParams.set('per_page',this.value);u.searchParams.set('page','1');window.location=u;">
          @foreach($pageSizeOptions as $opt)
            <option value="{{ $opt }}" @if($opt == $pageSize) selected @endif>{{ $opt }}</option>
          @endforeach
        </select>
        <span>{{ $start }}-{{ $end }} dari {{ $totalItems }}</span>
      </div>

      <nav class="ui-pagination" aria-label="Pagination">
        <span class="ui-page-edge">
          <a class="ui-page-btn" href="{{ $safePage > 1 ? request()->fullUrlWithQuery(['page' => 1]) : '#' }}" @if($safePage <= 1) aria-disabled="true" @endif aria-label="First page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
            </svg>
          </a>
        </span>
        <a class="ui-page-btn" href="{{ $safePage > 1 ? request()->fullUrlWithQuery(['page' => $safePage - 1]) : '#' }}" @if($safePage <= 1) aria-disabled="true" @endif>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span class="ui-page-label">Prev</span>
        </a>
        <div class="ui-page-numbers-desktop">
          @foreach($pages as $p)
            @if($p === '...')
              <span class="ui-page-ellipsis">...</span>
            @else
              <a class="ui-page-btn" href="{{ request()->fullUrlWithQuery(['page' => $p]) }}" @if($p === $safePage) data-active="true" aria-current="page" @endif>{{ $p }}</a>
            @endif
          @endforeach
        </div>
        <div class="ui-page-numbers-mobile">
          @foreach($mobilePages as $p)
            @if($p === '...')
              <span class="ui-page-ellipsis">...</span>
            @else
              <a class="ui-page-btn" href="{{ request()->fullUrlWithQuery(['page' => $p]) }}" @if($p === $safePage) data-active="true" aria-current="page" @endif>{{ $p }}</a>
            @endif
          @endforeach
        </div>
        <a class="ui-page-btn" href="{{ $safePage < $totalPages ? request()->fullUrlWithQuery(['page' => $safePage + 1]) : '#' }}" @if($safePage >= $totalPages) aria-disabled="true" @endif>
          <span class="ui-page-label">Next</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </a>
        <span class="ui-page-edge">
          <a class="ui-page-btn" href="{{ $safePage < $totalPages ? request()->fullUrlWithQuery(['page' => $totalPages]) : '#' }}" @if($safePage >= $totalPages) aria-disabled="true" @endif aria-label="Last page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
            </svg>
          </a>
        </span>
      </nav>
    </div>
  @endif
</div>
@endif
