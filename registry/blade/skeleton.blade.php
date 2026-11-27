@props([
  'width' => '100%',
  'height' => '1rem',
])

<div
  {{ $attributes->merge(['class' => 'ui-skeleton']) }}
  style="width: {{ $width }}; height: {{ $height }};"
  aria-hidden="true"
></div>
