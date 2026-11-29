@props([
  'variant' => 'default',
  'size' => 'md',
  'dot' => false,
])

<span
  {{ $attributes->merge(['class' => 'ui-badge']) }}
  data-variant="{{ $variant }}"
  data-size="{{ $size }}"
>
  @if($dot)
    <span class="ui-badge-dot" aria-hidden="true"></span>
  @endif
  {{ $slot }}
</span>
