@props([
  'name' => 'q',
  'value' => '',
  'placeholder' => 'Search...',
  'debounceMs' => 300,
  'size' => 'md',
  'color' => 'default',
])

<div
  x-data="{
    query: @js($value),
    timer: null,
    emitDebounced() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.$dispatch('search-change', { query: this.query });
      }, @js($debounceMs));
    },
    clear() {
      this.query = '';
      clearTimeout(this.timer);
      this.$dispatch('search-change', { query: '' });
    }
  }"
  {{ $attributes->merge(['class' => 'ui-search']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  <svg class="ui-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
  <input
    type="search"
    name="{{ $name }}"
    x-model="query"
    x-on:input="emitDebounced()"
    placeholder="{{ $placeholder }}"
    class="ui-search-input"
  />
  <button
    type="button"
    x-show="query.length > 0"
    x-on:click="clear()"
    class="ui-search-clear"
    aria-label="Clear search"
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  </button>
</div>
