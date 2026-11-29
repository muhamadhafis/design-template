@props([
  'name' => null,
  'checked' => false,
  'disabled' => false,
  'size' => 'md',
])

<button
  type="button"
  role="switch"
  x-data="{ checked: @js((bool) $checked) }"
  :aria-checked="checked.toString()"
  :data-state="checked ? 'checked' : 'unchecked'"
  @click="if(!{{ $disabled ? 'true' : 'false' }}) checked = !checked"
  {{ $attributes->merge(['class' => 'ui-switch']) }}
  data-size="{{ $size }}"
  @if($disabled) disabled aria-disabled="true" @endif
>
  <span class="ui-switch-thumb" aria-hidden="true"></span>
  @if($name)
    <input type="hidden" name="{{ $name }}" :value="checked ? '1' : '0'" />
  @endif
</button>
