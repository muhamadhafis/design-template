@props([
  'title',
  'description' => null,
  'size' => 'md',
  'showCloseButton' => true,
])

<div x-data="{ open: false }" x-on:keydown.escape.window="open = false">
  @isset($trigger)
    <div x-on:click="open = true" style="display: inline-block;">
      {{ $trigger }}
    </div>
  @endisset

  <div
    class="ui-dialog-overlay"
    x-bind:data-state="open ? 'open' : 'closed'"
    x-show="open"
    x-on:click.self="open = false"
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
          <button type="button" class="ui-dialog-close" x-on:click="open = false" aria-label="Close dialog">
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
    </div>
  </div>
</div>
