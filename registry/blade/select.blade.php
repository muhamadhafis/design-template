@props([
  'name' => null,
  'options' => [],
  'value' => '',
  'multiple' => false,
  'searchable' => false,
  'searchPlaceholder' => 'Search...',
  'debounceMs' => 300,
  'placeholder' => 'Select option...',
  'size' => 'md',
  'color' => 'default',
  'disabled' => false,
])

<div
  x-data="{
    open: false,
    multiple: @js($multiple),
    searchable: @js($searchable),
    query: '',
    debouncedQuery: '',
    debounceTimer: null,
    selected: @js($multiple ? (is_array($value) ? $value : ($value ? [$value] : [])) : $value),
    options: @js($options),
    updateSearch(val) {
      this.query = val;
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.debouncedQuery = val;
        this.$dispatch('select-search', { query: val });
      }, @js($debounceMs));
    },
    get groupedOptions() {
      const q = this.debouncedQuery.trim().toLowerCase();
      const filtered = q
        ? this.options.filter(o => o.label.toLowerCase().includes(q) || (o.category && o.category.toLowerCase().includes(q)))
        : this.options;
      const groups = [];
      const map = {};
      for (const opt of filtered) {
        const key = opt.category || '';
        if (!map[key]) {
          map[key] = [];
          groups.push({ category: opt.category || null, items: map[key] });
        }
        map[key].push(opt);
      }
      return groups;
    },
    isSelected(val) {
      return this.multiple ? this.selected.includes(val) : this.selected === val;
    },
    toggle(val) {
      if (!this.multiple) {
        this.selected = val;
        this.open = false;
        return;
      }
      if (this.selected.includes(val)) {
        this.selected = this.selected.filter(v => v !== val);
      } else {
        this.selected = [...this.selected, val];
      }
    },
    labelFor(val) {
      const found = this.options.find(o => o.value === val);
      return found ? found.label : val;
    },
    get selectedLabel() {
      const found = this.options.find(o => o.value === this.selected);
      return found ? found.label : @js($placeholder);
    }
  }"
  x-on:click.outside="open = false"
  x-on:keydown.escape.window="open = false"
  {{ $attributes->merge(['class' => 'ui-select']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  @if($name && !$multiple)
    <input type="hidden" name="{{ $name }}" x-model="selected" />
  @elseif($name && $multiple)
    <template x-for="val in selected" :key="val">
      <input type="hidden" name="{{ $name }}[]" x-bind:value="val" />
    </template>
  @endif

  <button
    type="button"
    class="ui-select-trigger"
    aria-haspopup="listbox"
    x-bind:aria-expanded="open ? 'true' : 'false'"
    x-on:click="open = !open"
    @if($disabled) disabled @endif
  >
    <template x-if="!multiple">
      <span x-text="selectedLabel"></span>
    </template>
    <template x-if="multiple">
      <span class="ui-select-chips">
        <span x-show="selected.length === 0" style="color: var(--ui-muted-fg);">{{ $placeholder }}</span>
        <template x-for="val in selected" :key="val">
          <span class="ui-select-chip">
            <span x-text="labelFor(val)"></span>
            <span
              role="button"
              tabindex="0"
              class="ui-select-chip-remove"
              x-on:click.stop="toggle(val)"
              aria-label="Remove item"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </span>
          </span>
        </template>
      </span>
    </template>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>

  <div class="ui-select-content ui-select-popover" role="listbox" x-bind:aria-multiselectable="multiple ? 'true' : 'false'" x-show="open" x-cloak>
    <template x-if="searchable">
      <div class="ui-select-search-wrap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--ui-muted-fg); flex-shrink: 0;" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          class="ui-select-search-input"
          x-bind:value="query"
          x-on:input="updateSearch($event.target.value)"
          placeholder="{{ $searchPlaceholder }}"
        />
        <button
          type="button"
          class="ui-select-chip-remove"
          aria-label="Clear search"
          x-show="query.length > 0"
          x-on:click="updateSearch('')"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </template>

    <template x-if="groupedOptions.length === 0">
      <div class="ui-select-empty">Tidak ada hasil</div>
    </template>

    <template x-for="(group, gIdx) in groupedOptions" :key="group.category || gIdx">
      <div>
        <div class="ui-select-group-label" x-show="group.category" x-text="group.category"></div>
        <template x-for="opt in group.items" :key="opt.value">
          <div
            role="option"
            class="ui-select-item"
            x-bind:data-state="isSelected(opt.value) ? 'checked' : 'unchecked'"
            x-on:click="toggle(opt.value)"
          >
            <span x-text="opt.label"></span>
            <svg x-show="isSelected(opt.value)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </template>
      </div>
    </template>
  </div>
</div>
