@props([
  'title',
  'description' => null,
  'variant' => 'default',
])

<div
  {{ $attributes->merge(['class' => 'ui-empty']) }}
  @if($variant !== 'default') data-variant="{{ $variant }}" @endif
  @if($variant === 'error') role="alert" @endif
>
  <h4 class="ui-empty-title">{{ $title }}</h4>
  @if($description)
    <p class="ui-empty-description">{{ $description }}</p>
  @endif
  @if($slot->isNotEmpty())
    <div class="ui-empty-actions">{{ $slot }}</div>
  @endif
</div>
