@props([
  'name' => null,
  'value' => '1',
  'label' => null,
  'checked' => false,
  'disabled' => false,
  'size' => 'md',
  'color' => 'default',
])

<label
  x-data="{ checked: @js((bool) $checked) }"
  {{ $attributes->merge(['class' => 'ui-checkbox-label']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
  @if($disabled) data-disabled="true" @endif
>
  <span class="ui-checkbox" x-bind:data-state="checked ? 'checked' : 'unchecked'">
    <input
      type="checkbox"
      class="ui-checkbox-input"
      @if($name) name="{{ $name }}" @endif
      value="{{ $value }}"
      x-model="checked"
      @if($disabled) disabled @endif
    />
    <svg x-show="checked" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  </span>
  @if($label)
    <span>{{ $label }}</span>
  @elseif($slot->isNotEmpty())
    <span>{{ $slot }}</span>
  @endif
</label>
