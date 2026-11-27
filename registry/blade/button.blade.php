@props([
  'variant' => 'solid',
  'color' => 'default',
  'size' => 'md',
  'type' => 'button',
  'iconOnly' => false,
  'loading' => false,
])

<button
  type="{{ $type }}"
  {{ $attributes->merge(['class' => 'ui-btn']) }}
  data-variant="{{ $variant }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
  data-size="{{ $size }}"
  @if($iconOnly) data-icon-only="true" @endif
  @if($loading) data-loading="true" disabled aria-busy="true" @endif
>
  @if($loading)
    <svg class="ui-btn-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  @else
    @isset($leftIcon){{ $leftIcon }}@endisset
  @endif
  {{ $slot }}
  @if(!$loading)
    @isset($rightIcon){{ $rightIcon }}@endisset
  @endif
</button>
