@props([
  'name' => null,
  'mode' => 'single',
  'months' => 1,
  'value' => null,
  'minDate' => null,
  'maxDate' => null,
  'disabledDates' => [],
  'disabledWeekends' => false,
])

<div
  x-data="{
    mode: @js($mode),
    months: @js((int) $months),
    value: @js($value),
    rangeStart: null,
    rangeEnd: null,
    dragAnchor: null,
    dragCurrent: null,
    hoverDate: null,
    didDrag: false,
    skipClick: false,
    minDate: @js($minDate),
    maxDate: @js($maxDate),
    disabledSet: new Set(@js($disabledDates)),
    disabledWeekends: @js((bool) $disabledWeekends),
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    years: Array.from({ length: 61 }, (_, i) => new Date().getFullYear() - 50 + i),
    monthNames: ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],
    pad(n) { return String(n).padStart(2, '0'); },
    ymd(y, m, d) { return `${y}-${this.pad(m + 1)}-${this.pad(d)}`; },
    shift(delta) {
      const d = new Date(this.year, this.month + delta, 1);
      this.year = d.getFullYear();
      this.month = d.getMonth();
    },
    jumpToday() {
      const now = new Date();
      this.year = now.getFullYear();
      this.month = now.getMonth();
      const str = this.ymd(this.year, this.month, now.getDate());
      if (!this.isDisabled(str, now.getDay())) {
        if (this.mode === 'single') {
          this.value = str;
        } else {
          this.rangeStart = str;
          this.rangeEnd = str;
        }
      }
    },
    isDisabled(dateStr, weekday) {
      if (this.disabledSet.has(dateStr)) return true;
      if (this.disabledWeekends && (weekday === 0 || weekday === 6)) return true;
      if (this.minDate && dateStr < this.minDate) return true;
      if (this.maxDate && dateStr > this.maxDate) return true;
      return false;
    },
    startDrag(e, dateStr, disabled) {
      if (this.mode !== 'range' || disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.dragAnchor = dateStr;
      this.dragCurrent = dateStr;
      this.didDrag = false;
    },
    moveDrag(e) {
      if (!this.dragAnchor) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-date]');
      const targetDate = hit?.getAttribute('data-date');
      if (targetDate && !hit.hasAttribute('disabled')) {
        if (targetDate !== this.dragAnchor) this.didDrag = true;
        this.dragCurrent = targetDate;
      }
    },
    endDrag() {
      if (!this.dragAnchor) return;
      if (this.didDrag && this.dragCurrent) {
        this.rangeStart = this.dragAnchor <= this.dragCurrent ? this.dragAnchor : this.dragCurrent;
        this.rangeEnd = this.dragAnchor <= this.dragCurrent ? this.dragCurrent : this.dragAnchor;
        this.skipClick = true;
        setTimeout(() => { this.skipClick = false; }, 0);
      }
      this.dragAnchor = null;
      this.dragCurrent = null;
    },
    select(dateStr) {
      if (this.skipClick) return;
      if (this.mode === 'single') { this.value = dateStr; return; }
      if (!this.rangeStart || (this.rangeStart && this.rangeEnd)) {
        this.rangeStart = dateStr; this.rangeEnd = null;
      } else if (dateStr < this.rangeStart) {
        this.rangeEnd = this.rangeStart; this.rangeStart = dateStr;
      } else {
        this.rangeEnd = dateStr;
      }
    },
    stateOf(dateStr) {
      if (this.mode === 'single') return this.value === dateStr ? 'selected' : null;
      let start = this.rangeStart;
      let end = this.rangeEnd;
      if (this.dragAnchor && this.dragCurrent && this.didDrag) {
        start = this.dragAnchor <= this.dragCurrent ? this.dragAnchor : this.dragCurrent;
        end = this.dragAnchor <= this.dragCurrent ? this.dragCurrent : this.dragAnchor;
      } else if (this.rangeStart && !this.rangeEnd && this.hoverDate) {
        start = this.rangeStart <= this.hoverDate ? this.rangeStart : this.hoverDate;
        end = this.rangeStart <= this.hoverDate ? this.hoverDate : this.rangeStart;
      }
      if (start === dateStr && end === dateStr) return 'range-single';
      if (start === dateStr) return 'range-start';
      if (end === dateStr) return 'range-end';
      if (start && end && dateStr > start && dateStr < end) return 'in-range';
      return null;
    },
    buildMonth(offset) {
      const d = new Date(this.year, this.month + offset, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const blanks = Array.from({ length: d.getDay() });
      const total = new Date(y, m + 1, 0).getDate();
      const days = Array.from({ length: total }, (_, i) => {
        const day = i + 1;
        const str = this.ymd(y, m, day);
        const wd = new Date(y, m, day).getDay();
        return { day, str, disabled: this.isDisabled(str, wd) };
      });
      return { title: `${this.monthNames[m]} ${y}`, blanks, days };
    }
  }"
  x-on:pointermove.window="moveDrag($event)"
  x-on:pointerup.window="endDrag()"
  x-on:pointercancel.window="endDrag()"
  data-mode="{{ $mode }}"
  {{ $attributes->merge(['class' => 'ui-calendar']) }}
>
  @if($name && $mode === 'single')
    <input type="hidden" name="{{ $name }}" x-model="value" />
  @elseif($name && $mode === 'range')
    <input type="hidden" name="{{ $name }}_start" x-model="rangeStart" />
    <input type="hidden" name="{{ $name }}_end" x-model="rangeEnd" />
  @endif

  <div class="ui-calendar-header">
    <x-ui.button variant="outline" size="sm" :icon-only="true" aria-label="Previous month" x-on:click="shift(-1)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
    </x-ui.button>

    <div class="ui-calendar-controls">
      <select class="ui-calendar-select ui-calendar-month-select" aria-label="Pilih bulan" x-model.number="month">
        <template x-for="(mName, idx) in monthNames" :key="idx">
          <option x-bind:value="idx" x-text="mName"></option>
        </template>
      </select>
      <select class="ui-calendar-select ui-calendar-year-select" aria-label="Pilih tahun" x-model.number="year">
        <template x-for="yr in years" :key="yr">
          <option x-bind:value="yr" x-text="yr"></option>
        </template>
      </select>
      <x-ui.button variant="outline" size="sm" x-on:click="jumpToday()">Hari Ini</x-ui.button>
    </div>

    <x-ui.button variant="outline" size="sm" :icon-only="true" aria-label="Next month" x-on:click="shift(1)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="m9 18 6-6-6-6" />
      </svg>
    </x-ui.button>
  </div>

  <div class="ui-calendar-months" x-on:mouseleave="hoverDate = null">
    <template x-for="offset in (months === 2 ? [0, 1] : [0])" :key="offset">
      <div class="ui-calendar-month" x-data="{ get mData() { return buildMonth(offset); } }">
        <h4 class="ui-calendar-month-title" x-text="mData.title"></h4>
        <div class="ui-calendar-grid">
          <div class="ui-calendar-weekday">Su</div>
          <div class="ui-calendar-weekday">Mo</div>
          <div class="ui-calendar-weekday">Tu</div>
          <div class="ui-calendar-weekday">We</div>
          <div class="ui-calendar-weekday">Th</div>
          <div class="ui-calendar-weekday">Fr</div>
          <div class="ui-calendar-weekday">Sa</div>
          <template x-for="(_, b) in mData.blanks" :key="'b' + b"><div></div></template>
          <template x-for="item in mData.days" :key="item.str">
            <button
              type="button"
              class="ui-calendar-day"
              x-bind:disabled="item.disabled"
              x-bind:data-date="item.str"
              x-bind:data-state="stateOf(item.str)"
              x-on:pointerdown="startDrag($event, item.str, item.disabled)"
              x-on:pointerenter="if (mode === 'range' && !item.disabled) hoverDate = item.str"
              x-on:click="select(item.str)"
              x-text="item.day"
            ></button>
          </template>
        </div>
      </div>
    </template>
  </div>
</div>
