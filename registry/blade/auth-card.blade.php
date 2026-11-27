@props([
  'defaultMode' => 'login',
  'title' => 'Portal Akun',
  'subtitle' => 'Masuk atau buat akun baru untuk melanjutkan.',
  'forgotPasswordHref' => '#forgot-password',
  'size' => 'md',
  'loginAction' => '#',
  'registerAction' => '#',
])

<x-ui.card {{ $attributes->merge(['class' => 'ui-auth-card']) }}>
  <x-slot:header>
    <h3 class="ui-card-title">{{ $title }}</h3>
    @if($subtitle)
      <p class="ui-auth-subtitle">{{ $subtitle }}</p>
    @endif
  </x-slot:header>

  <x-ui.tabs :default-value="$defaultMode" :items="[['value' => 'login', 'label' => 'Masuk'], ['value' => 'register', 'label' => 'Daftar']]">
    <div x-show="tab === 'login'">
      <form method="POST" action="{{ $loginAction }}" class="ui-auth-form">
        @csrf
        <x-ui.field label="Email" for="auth-login-email">
          <x-ui.input type="email" id="auth-login-email" name="email" :size="$size" placeholder="nama@perusahaan.com" />
        </x-ui.field>
        <x-ui.field label="Password" for="auth-login-password">
          <x-ui.input type="password" id="auth-login-password" name="password" :size="$size" placeholder="Masukkan password..." />
        </x-ui.field>
        <div class="ui-auth-row">
          <x-ui.checkbox name="remember" label="Ingat saya" :size="$size" />
          <a href="{{ $forgotPasswordHref }}" class="ui-auth-link">Lupa password?</a>
        </div>
        <x-ui.button type="submit" :size="$size">Masuk</x-ui.button>
      </form>
    </div>

    <div x-show="tab === 'register'" x-cloak>
      <form method="POST" action="{{ $registerAction }}" class="ui-auth-form">
        @csrf
        <x-ui.field label="Nama Lengkap" for="auth-reg-name">
          <x-ui.input id="auth-reg-name" name="name" :size="$size" placeholder="Budi Santoso" />
        </x-ui.field>
        <x-ui.field label="Email" for="auth-reg-email">
          <x-ui.input type="email" id="auth-reg-email" name="email" :size="$size" placeholder="nama@perusahaan.com" />
        </x-ui.field>
        <x-ui.field label="Password" for="auth-reg-password">
          <x-ui.input type="password" id="auth-reg-password" name="password" :size="$size" placeholder="Minimal 8 karakter..." />
        </x-ui.field>
        <x-ui.field label="Konfirmasi Password" for="auth-reg-confirm">
          <x-ui.input type="password" id="auth-reg-confirm" name="password_confirmation" :size="$size" placeholder="Ulangi password..." />
        </x-ui.field>
        <x-ui.button type="submit" :size="$size">Buat Akun</x-ui.button>
      </form>
    </div>
  </x-ui.tabs>
</x-ui.card>
