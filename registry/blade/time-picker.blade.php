@props([
  'name' => null,
  'value' => '09:00',
  'minuteStep' => 1,
  'size' => 'md',
  'color' => 'default',
  'disabled' => false,
  'showNowButton' => true,
])

@php
  $parts = explode(':', $value ?? '09:00');
  $initHour = $parts[0] ?? '09';
  $initMin = $parts[1] ?? '00';
  $step = max(1, min(30, (int) $minuteStep));
@endphp

<div
  x-data="{
    hour: @js($initHour),
    minute: @js($initMin),
    get formatted() { return `${this.hour}:${this.minute}`; },
    setNow() {
      const d = new Date();
      this.hour = String(d.getHours()).padStart(2, '0');
      this.minute = String(d.getMinutes()).padStart(2, '0');
    }
  }"
  {{ $attributes->merge(['class' => 'ui-time-picker']) }}
>
  @if($name)
    <input type="hidden" name="{{ $name }}" x-bind:value="formatted" />
  @endif

  <span class="ui-time-picker-icon" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  </span>

  <div class="ui-time-picker-field">
    <select class="ui-select-trigger" data-size="{{ $size }}" @if($color !== 'default') data-color="{{ $color }}" @endif x-model="hour" @if($disabled) disabled @endif aria-label="Pilih jam">
      @for($h = 0; $h < 24; $h++)
        @php $hs = str_pad((string) $h, 2, '0', STR_PAD_LEFT); @endphp
        <option value="{{ $hs }}">{{ $hs }}</option>
      @endfor
    </select>
  </div>

  <span class="ui-time-picker-sep">:</span>

  <div class="ui-time-picker-field">
    <select class="ui-select-trigger" data-size="{{ $size }}" @if($color !== 'default') data-color="{{ $color }}" @endif x-model="minute" @if($disabled) disabled @endif aria-label="Pilih menit">
      @for($m = 0; $m < 60; $m += $step)
        @php $ms = str_pad((string) $m, 2, '0', STR_PAD_LEFT); @endphp
        <option value="{{ $ms }}">{{ $ms }}</option>
      @endfor
    </select>
  </div>

  @if($showNowButton)
    <x-ui.button type="button" variant="outline" :size="$size" :disabled="$disabled" x-on:click="setNow()">Sekarang</x-ui.button>
  @endif
</div>
