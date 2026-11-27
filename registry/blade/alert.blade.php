@props([
  'title',
  'description' => null,
  'variant' => 'default',
  'color' => 'default',
])

<div
  {{ $attributes->merge(['class' => 'ui-alert']) }}
  role="alert"
  data-variant="{{ $variant }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  <div>
    <h4 class="ui-alert-title">{{ $title }}</h4>
    @if($description)
      <p class="ui-alert-description">{{ $description }}</p>
    @endif
  </div>
</div>
