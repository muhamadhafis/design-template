@props([
  'title' => null,
  'variant' => 'default',
  'color' => 'default',
])

<div
  {{ $attributes->merge(['class' => 'ui-card']) }}
  @if($variant !== 'default') data-variant="{{ $variant }}" @endif
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  @if($title)
    <div class="ui-card-header">
      <h3 class="ui-card-title">{{ $title }}</h3>
    </div>
  @endif

  <div class="ui-card-body">
    {{ $slot }}
  </div>

  @isset($footer)
    <div class="ui-card-footer">
      {{ $footer }}
    </div>
  @endisset
</div>
