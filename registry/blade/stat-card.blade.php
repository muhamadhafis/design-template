@props([
  'label',
  'value',
  'compact' => false,
  'delta' => null,
  'trend' => 'neutral',
  'sentiment' => null,
  'color' => 'default',
  'size' => 'md',
])

@php
  $resolvedSentiment = $sentiment ?? ($trend === 'up' ? 'positive' : ($trend === 'down' ? 'negative' : 'neutral'));
  $fullValue = is_numeric($value) ? number_format((float) $value) : (string) $value;
  $displayValue = (string) $value;
  if ($compact && is_numeric($value)) {
    $num = (float) $value;
    $abs = abs($num);
    $units = [[1e15, 'Kt'], [1e12, 'T'], [1e9, 'M'], [1e6, 'jt'], [1e3, 'rb']];
    foreach ($units as [$threshold, $suffix]) {
      if ($abs >= $threshold) {
        $scaled = str_replace('.', ',', rtrim(rtrim(number_format($num / $threshold, 1, '.', ''), '0'), '.'));
        $displayValue = $scaled . ' ' . $suffix;
        break;
      }
    }
  }
@endphp

<div
  {{ $attributes->merge(['class' => 'ui-stat-card']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  <div class="ui-stat-card-top">
    <span class="ui-stat-card-label" title="{{ $label }}">{{ $label }}</span>
    @if($delta)
      <div class="ui-stat-card-trend" data-trend="{{ $trend }}" data-sentiment="{{ $resolvedSentiment }}">
        @if($trend === 'up')
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        @elseif($trend === 'down')
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M7 7 17 17M17 7v10H7" />
          </svg>
        @else
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M5 12h14" />
          </svg>
        @endif
        <span>{{ $delta }}</span>
      </div>
    @endif
  </div>
  <div class="ui-stat-card-value" title="{{ $fullValue }}">{{ $displayValue }}</div>
</div>
