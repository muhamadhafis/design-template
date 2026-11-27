@props([
  'title',
  'description' => null,
  'href' => null,
  'actionLabel' => null,
  'undoLabel' => null,
  'variant' => 'default',
  'duration' => 4000,
])

<div
  x-data="{
    state: 'open',
    visible: true,
    close() {
      if (this.state === 'closed') return;
      this.state = 'closed';
      setTimeout(() => { this.visible = false; }, 165);
    },
    init() {
      const ms = Number(@js($duration));
      if (ms > 0) setTimeout(() => this.close(), ms);
    }
  }"
  x-show="visible"
  x-bind:data-state="state"
  {{ $attributes->merge(['class' => 'ui-toast']) }}
  data-variant="{{ $variant }}"
  role="status"
>
  @if($href)
    <a href="{{ $href }}" class="ui-toast-link">
      <h4 class="ui-toast-title">{{ $title }}</h4>
      @if($description)
        <p class="ui-toast-description">{{ $description }}</p>
      @endif
      @if($actionLabel)
        <span class="ui-toast-action">
          <span>{{ $actionLabel }}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </span>
      @endif
    </a>
  @else
    <div style="flex: 1;">
      <h4 class="ui-toast-title">{{ $title }}</h4>
      @if($description)
        <p class="ui-toast-description">{{ $description }}</p>
      @endif
    </div>
  @endif

  @if($undoLabel)
    <x-ui.button variant="outline" size="xs" x-on:click="$dispatch('toast-undo'); close()">
      {{ $undoLabel }}
    </x-ui.button>
  @endif

  <button type="button" class="ui-dialog-close" x-on:click="close()" aria-label="Close notification">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  </button>
</div>
