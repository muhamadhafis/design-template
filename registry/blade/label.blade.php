@props([
  'size' => 'md',
  'required' => false,
])

<label {{ $attributes->merge(['class' => 'ui-label']) }} data-size="{{ $size }}">
  {{ $slot }}
  @if($required)
    <span class="ui-label-required" aria-hidden="true">*</span>
  @endif
</label>
