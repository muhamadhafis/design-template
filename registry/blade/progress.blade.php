@props([
  'value' => 0,
  'max' => 100,
  'label' => null,
  'status' => 'default',
  'size' => 'md',
  'color' => 'default',
])

@php
  $pct = min(100, max(0, ($value / max(1, $max)) * 100));
@endphp

<div
  {{ $attributes->merge(['class' => 'ui-progress']) }}
  data-status="{{ $status }}"
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  @if($label)
    <div class="ui-progress-header">
      <span>{{ $label }}</span>
      <span>{{ round($pct) }}%</span>
    </div>
  @endif
  <div class="ui-progress-track" role="progressbar" aria-valuenow="{{ $value }}" aria-valuemin="0" aria-valuemax="{{ $max }}">
    <div class="ui-progress-fill" style="width: {{ $pct }}%"></div>
  </div>
</div>
