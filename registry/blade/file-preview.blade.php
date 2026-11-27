@props([
  'files' => [],
])

<div
  x-data="{
    files: @js($files),
    activeIndex: null,
    get active() { return this.activeIndex !== null ? (this.files[this.activeIndex] || null) : null; },
    prevPreview() {
      if (this.activeIndex === null || this.files.length <= 1) return;
      this.openPreview((this.activeIndex - 1 + this.files.length) % this.files.length);
    },
    nextPreview() {
      if (this.activeIndex === null || this.files.length <= 1) return;
      this.openPreview((this.activeIndex + 1) % this.files.length);
    },
    openPreview(idx) {
      this.activeIndex = idx;
      this.$nextTick(() => {
        const el = this.$refs.galleryStrip?.querySelector('[data-active=\'true\']');
        if (el) el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      });
    }
  }"
  x-on:keydown.escape.window="activeIndex = null"
  x-on:keydown.left.window="if (activeIndex !== null) { $event.preventDefault(); prevPreview(); }"
  x-on:keydown.right.window="if (activeIndex !== null) { $event.preventDefault(); nextPreview(); }"
>
  <div {{ $attributes->merge(['class' => 'ui-file-list']) }}>
    @foreach($files as $idx => $file)
      <div class="ui-file-item">
        <div class="ui-file-thumb">
          @if(($file['type'] ?? 'doc') === 'image')
            <img src="{{ $file['url'] }}" alt="{{ $file['name'] }}" />
          @else
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          @endif
        </div>
        <div class="ui-file-meta">
          <p class="ui-file-name">{{ $file['name'] }}</p>
          @if(!empty($file['size']))
            <p class="ui-file-size">{{ $file['size'] }}</p>
          @endif
        </div>
        <div class="ui-file-actions">
          <x-ui.button variant="ghost" size="xs" :icon-only="true" aria-label="Preview {{ $file['name'] }}" x-on:click="openPreview({{ $idx }})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </x-ui.button>
          <a href="{{ $file['url'] }}" download="{{ $file['name'] }}" class="ui-file-icon-btn" aria-label="Download {{ $file['name'] }}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>
        </div>
      </div>
    @endforeach
  </div>

  <div class="ui-dialog-overlay" x-show="activeIndex !== null" x-bind:data-state="active ? 'open' : 'closed'" x-on:click.self="activeIndex = null" role="dialog" aria-modal="true" x-cloak>
    <div class="ui-dialog-content" data-size="xl">
      <div class="ui-dialog-header">
        <div>
          <h3 class="ui-dialog-title" x-text="active ? active.name : ''"></h3>
          <p class="ui-dialog-description" x-show="active" x-text="active ? `${activeIndex + 1} / ${files.length}${active.size ? ' · ' + active.size : ''}` : ''"></p>
        </div>
        <button type="button" class="ui-dialog-close" x-on:click="activeIndex = null" aria-label="Close preview">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <template x-if="active && active.type === 'image'">
        <img x-bind:src="active.url" x-bind:alt="active.name" class="ui-file-preview-media" />
      </template>
      <template x-if="active && active.type === 'video'">
        <video x-bind:src="active.url" controls playsinline class="ui-file-preview-media"></video>
      </template>
      <template x-if="active && active.type === 'pdf'">
        <iframe x-bind:src="active.url" class="ui-file-preview-media" style="height: 68vh; border: none;"></iframe>
      </template>
      <div class="ui-file-gallery-bar" x-show="files.length > 0">
        <button type="button" class="ui-file-nav-btn" x-show="files.length > 1" x-on:click="prevPreview()" aria-label="File sebelumnya">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div class="ui-file-gallery-strip" x-ref="galleryStrip">
          <template x-for="(file, idx) in files" :key="file.id || idx">
            <button
              type="button"
              class="ui-file-gallery-thumb"
              x-bind:data-active="idx === activeIndex ? 'true' : 'false'"
              x-bind:title="file.name"
              x-on:click="openPreview(idx)"
            >
              <img x-show="file.type === 'image'" x-bind:src="file.url" x-bind:alt="file.name" />
              <span x-show="file.type !== 'image'" x-text="(file.type || 'doc').toUpperCase()"></span>
            </button>
          </template>
        </div>
        <button type="button" class="ui-file-nav-btn" x-show="files.length > 1" x-on:click="nextPreview()" aria-label="File berikutnya">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</div>
