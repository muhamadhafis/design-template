@props([
  'title',
  'description' => null,
  'size' => 'md',
  'showCloseButton' => true,
  'isDirty' => false,
  'discardConfirmTitle' => 'Batalkan dan buang perubahan?',
  'discardConfirmDescription' => 'Anda memiliki data yang belum disimpan. Jika membatalkan sekarang, semua input akan hilang.',
])

<div
  x-data="{
    open: false,
    isDirty: @js($isDirty),
    showDiscard: false,
    requestClose() {
      if (this.isDirty) {
        this.showDiscard = true;
      } else {
        this.open = false;
      }
    },
    confirmDiscard() {
      this.showDiscard = false;
      this.open = false;
      this.$dispatch('discard');
    }
  }"
  x-on:keydown.escape.window="if (open) { if (showDiscard) { showDiscard = false; } else { requestClose(); } }"
>
  @isset($trigger)
    <div x-on:click="open = true" style="display: inline-block;">
      {{ $trigger }}
    </div>
  @endisset

  <div
    class="ui-dialog-overlay"
    x-bind:data-state="open ? 'open' : 'closed'"
    x-show="open"
    x-on:click.self="requestClose()"
    role="dialog"
    aria-modal="true"
  >
    <div class="ui-dialog-content" data-size="{{ $size }}">
      <div class="ui-dialog-header">
        <div>
          <h3 class="ui-dialog-title">{{ $title }}</h3>
          @if($description)
            <p class="ui-dialog-description">{{ $description }}</p>
          @endif
        </div>
        @if($showCloseButton)
          <button type="button" class="ui-dialog-close" x-on:click="requestClose()" aria-label="Close dialog">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        @endif
      </div>

      <div>{{ $slot }}</div>

      @isset($footer)
        <div class="ui-dialog-footer">
          {{ $footer }}
        </div>
      @endisset

      <!-- Discard Confirmation Overlay for Blade -->
      <div
        class="ui-dialog-overlay"
        x-show="showDiscard"
        style="z-index: calc(var(--ui-z-modal, 1000) + 10);"
        x-on:click.self="showDiscard = false"
      >
        <div class="ui-dialog-content" data-size="sm">
          <div class="ui-dialog-header">
            <div>
              <h3 class="ui-dialog-title">{{ $discardConfirmTitle }}</h3>
              <p class="ui-dialog-description">{{ $discardConfirmDescription }}</p>
            </div>
          </div>
          <div class="ui-dialog-footer">
            <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" x-on:click="showDiscard = false">
              Lanjutkan Mengedit
            </button>
            <button type="button" class="ui-btn ui-btn-destructive ui-btn-sm" x-on:click="confirmDiscard()">
              Ya, Buang Perubahan
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
