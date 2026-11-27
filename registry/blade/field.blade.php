@props([
  'label' => null,
  'for' => null,
  'hint' => null,
  'error' => null,
  'required' => true,
])

<div {{ $attributes->merge(['class' => 'ui-field']) }}>
  @if($label)
    <x-ui.label :for="$for" :required="$required">{{ $label }}</x-ui.label>
  @endif

  {{ $slot }}

  @if($error)
    <p class="ui-field-error" role="alert">{{ $error }}</p>
  @elseif($hint)
    <p class="ui-field-hint">{{ $hint }}</p>
  @endif
</div>
