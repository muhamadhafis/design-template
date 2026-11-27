@props([
  'name' => 'radio_group',
  'value' => null,
  'options' => [],
  'orientation' => 'vertical',
  'size' => 'md',
  'color' => 'default',
])

<div
  role="radiogroup"
  x-data="{ selected: @js($value) }"
  {{ $attributes->merge(['class' => 'ui-radio-group']) }}
  data-orientation="{{ $orientation }}"
>
  @foreach($options as $opt)
    @php
      $optVal = is_array($opt) ? $opt['value'] : $opt;
      $optLabel = is_array($opt) ? $opt['label'] : $opt;
      $optDisabled = is_array($opt) && !empty($opt['disabled']);
    @endphp
    <label
      class="ui-radio-label"
      data-size="{{ $size }}"
      @if($color !== 'default') data-color="{{ $color }}" @endif
      @if($optDisabled) data-disabled="true" @endif
    >
      <span class="ui-radio" x-bind:data-state="selected === @js($optVal) ? 'checked' : 'unchecked'">
        <input
          type="radio"
          name="{{ $name }}"
          value="{{ $optVal }}"
          class="ui-radio-input"
          x-model="selected"
          @if($optDisabled) disabled @endif
        />
        <span class="ui-radio-dot" aria-hidden="true"></span>
      </span>
      <span>{{ $optLabel }}</span>
    </label>
  @endforeach
</div>
