@props([
  'tabs' => [],
  'defaultTab' => null,
  'size' => 'md',
])

@php
  $initial = $defaultTab ?? ($tabs[0]['id'] ?? '');
@endphp

<div x-data="{ active: @js($initial) }" {{ $attributes->merge(['class' => 'ui-tabs']) }} data-size="{{ $size }}">
  <div class="ui-tabs-list" role="tablist">
    @foreach($tabs as $tab)
      <button
        type="button"
        role="tab"
        class="ui-tabs-trigger"
        x-bind:aria-selected="active === @js($tab['id']) ? 'true' : 'false'"
        x-bind:data-state="active === @js($tab['id']) ? 'active' : 'inactive'"
        x-on:click="active = @js($tab['id'])"
      >
        {{ $tab['label'] }}
      </button>
    @endforeach
  </div>
  <div>
    {{ $slot }}
  </div>
</div>
