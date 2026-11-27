@props([
  'size' => 'md',
  'color' => 'default',
  'invalid' => false,
  'required' => true,
  'type' => 'text',
])

@php
  $hasPrefix = isset($icon) || in_array($type, ['password', 'email', 'tel'], true);
  $hasSuffix = $type === 'password';
@endphp

@if($type === 'password')
  <div class="ui-input-wrap" data-has-prefix="true" data-has-suffix="true" x-data="{ show: false }">
    <span class="ui-input-prefix" aria-hidden="true">
      @if(isset($icon))
        {{ $icon }}
      @else
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      @endif
    </span>
    <input
      x-bind:type="show ? 'text' : 'password'"
      {{ $attributes->merge(['class' => 'ui-input']) }}
      data-size="{{ $size }}"
      @if($color !== 'default') data-color="{{ $color }}" @endif
      @if($invalid) aria-invalid="true" @endif
      @if($required) required @endif
    />
    <button type="button" class="ui-input-toggle" x-on:click="show = !show" aria-label="Toggle password visibility">
      <svg x-show="!show" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <svg x-show="show" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.78 21.78 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    </button>
  </div>
@elseif($hasPrefix)
  <div
    class="ui-input-wrap"
    data-has-prefix="true"
    @if($type === 'email')
      x-data="{ touched: false, emailInvalid: {{ $invalid ? 'true' : 'false' }}, checkEmail(v) { const t = v.trim(); const ok = t === '' ? {{ $required ? 'false' : 'true' }} : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t); if (this.touched || ok) this.emailInvalid = !ok; } }"
    @endif
  >
    <span class="ui-input-prefix" aria-hidden="true">
      @if(isset($icon))
        {{ $icon }}
      @elseif($type === 'email')
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      @elseif($type === 'tel')
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.86 19.86 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      @endif
    </span>
    <input
      type="{{ $type }}"
      @if($type === 'tel')
        inputmode="numeric"
        pattern="[0-9]*"
        oninput="this.value = this.value.replace(/\D/g, '')"
      @elseif($type === 'email')
        inputmode="email"
        x-on:blur="touched = true; checkEmail($event.target.value)"
        x-on:input="checkEmail($event.target.value)"
        x-bind:aria-invalid="emailInvalid ? 'true' : null"
      @endif
      {{ $attributes->merge(['class' => 'ui-input']) }}
      data-size="{{ $size }}"
      @if($color !== 'default') data-color="{{ $color }}" @endif
      @if($invalid && $type !== 'email') aria-invalid="true" @endif
      @if($required) required @endif
    />
  </div>
@else
  <input
    type="{{ $type }}"
    {{ $attributes->merge(['class' => 'ui-input']) }}
    data-size="{{ $size }}"
    @if($color !== 'default') data-color="{{ $color }}" @endif
    @if($invalid) aria-invalid="true" @endif
    @if($required) required @endif
  />
@endif
