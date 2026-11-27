@props([
  'size' => 'md',
  'color' => 'default',
  'invalid' => false,
  'required' => true,
])

<textarea
  {{ $attributes->merge(['class' => 'ui-textarea']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
  @if($invalid) aria-invalid="true" @endif
  @if($required) required @endif
>{{ $slot }}</textarea>
