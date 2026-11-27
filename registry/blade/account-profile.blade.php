@props([
  'name',
  'role' => null,
  'email' => null,
  'avatarUrl' => null,
  'variant' => 'inline',
])

@php
  $parts = preg_split('/\s+/', trim((string) $name)) ?: [];
  $initials = count($parts) >= 2
    ? strtoupper(substr($parts[0], 0, 1) . substr(end($parts), 0, 1))
    : strtoupper(substr((string) $name, 0, 2));
@endphp

<div {{ $attributes->merge(['class' => 'ui-profile']) }} data-variant="{{ $variant }}">
  <span class="ui-profile-avatar" aria-hidden="true" x-data="{ imgError: false }">
    @if($avatarUrl)
      <img x-show="!imgError" src="{{ $avatarUrl }}" alt="{{ $name }}" x-on:error="imgError = true" />
      <span x-show="imgError">{{ $initials }}</span>
    @else
      <span>{{ $initials }}</span>
    @endif
  </span>
  <div class="ui-profile-info">
    <span class="ui-profile-name">{{ $name }}</span>
    @if($role)
      <span class="ui-profile-role">{{ $role }}</span>
    @endif
    @if($email)
      <span class="ui-profile-email">{{ $email }}</span>
    @endif
  </div>
  @isset($actions)
    <div class="ui-profile-actions">
      {{ $actions }}
    </div>
  @endisset
</div>
