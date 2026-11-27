@props([
  'name' => 'media',
  'accept' => 'image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv',
  'multiple' => true,
  'maxSizeMb' => 10,
  'size' => 'md',
  'color' => 'default',
  'label' => 'Drop gambar, video, PDF, Excel, atau Word di sini',
])

<div
  x-data="{
    dragging: false,
    items: [],
    error: '',
    activeIndex: null,
    get active() {
      return this.activeIndex !== null ? (this.items[this.activeIndex] || null) : null;
    },
    sheets: [],
    activeSheet: 0,
    docxHtml: '',
    previewNote: '',
    getExt(name) {
      const i = name.lastIndexOf('.');
      return i >= 0 ? name.slice(i + 1).toLowerCase() : '';
    },
    detectKind(f) {
      const ext = this.getExt(f.name);
      const mime = (f.type || '').toLowerCase();
      if (mime.startsWith('image/') || ['png','jpg','jpeg','gif','webp','svg'].includes(ext)) return 'image';
      if (mime.startsWith('video/') || ['mp4','webm','mov','mkv'].includes(ext)) return 'video';
      if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
      if (['xls','xlsx','csv'].includes(ext) || mime.includes('spreadsheet') || mime.includes('excel')) return 'excel';
      if (['doc','docx'].includes(ext) || mime.includes('wordprocessing') || mime === 'application/msword') return 'word';
      return 'other';
    },
    formatBytes(bytes) {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / 1048576).toFixed(2)} MB`;
    },
    matchesAccept(f) {
      const acc = '{{ $accept }}';
      if (!acc || acc.trim() === '*') return true;
      const ext = '.' + this.getExt(f.name);
      const mime = (f.type || '').toLowerCase();
      return acc.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).some((tok) => {
        if (tok.startsWith('.')) {
          if (ext === tok) return true;
          if (tok === '.pdf' && mime === 'application/pdf') return true;
          if ((tok === '.xls' || tok === '.xlsx') && (mime.includes('spreadsheet') || mime.includes('excel'))) return true;
          if (tok === '.csv' && (mime === 'text/csv' || mime === 'application/csv')) return true;
          if ((tok === '.doc' || tok === '.docx') && (mime.includes('wordprocessing') || mime === 'application/msword')) return true;
          return false;
        }
        if (tok.endsWith('/*')) return mime.startsWith(tok.slice(0, -1));
        return mime === tok;
      });
    },
    async readFileBuffer(f) {
      if (typeof f.arrayBuffer === 'function') {
        try { return await f.arrayBuffer(); } catch {}
      }
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
        reader.readAsArrayBuffer(f);
      });
    },
    addFiles(fileList) {
      const maxBytes = {{ (float) $maxSizeMb }} * 1024 * 1024;
      const errs = [];
      const valid = [];
      Array.from(fileList || []).forEach((f) => {
        if (!this.matchesAccept(f)) { errs.push(`${f.name}: tipe file tidak didukung.`); return; }
        if (f.size > maxBytes) { errs.push(`${f.name}: melebihi batas {{ $maxSizeMb }} MB.`); return; }
        valid.push({
          file: f,
          name: f.name,
          sizeLabel: this.formatBytes(f.size),
          kind: this.detectKind(f),
          ext: (this.getExt(f.name) || 'FILE').toUpperCase(),
          url: URL.createObjectURL(f),
        });
      });
      this.error = errs.join(' ');
      if (valid.length === 0) return;
      if (!{{ $multiple ? 'true' : 'false' }}) {
        this.items.forEach((it) => URL.revokeObjectURL(it.url));
        this.items = valid.slice(0, 1);
      } else {
        this.items = [...this.items, ...valid];
      }
    },
    removeAt(idx) {
      const target = this.items[idx];
      if (target) {
        URL.revokeObjectURL(target.url);
      }
      if (this.activeIndex !== null) {
        if (idx === this.activeIndex) this.activeIndex = null;
        else if (idx < this.activeIndex) this.activeIndex -= 1;
      }
      this.items.splice(idx, 1);
    },
    prevPreview() {
      if (this.activeIndex === null || this.items.length <= 1) return;
      this.openPreview((this.activeIndex - 1 + this.items.length) % this.items.length);
    },
    nextPreview() {
      if (this.activeIndex === null || this.items.length <= 1) return;
      this.openPreview((this.activeIndex + 1) % this.items.length);
    },
    async openPreview(idx) {
      const item = this.items[idx];
      if (!item) return;
      this.activeIndex = idx;
      this.$nextTick(() => {
        const el = this.$refs.galleryStrip?.querySelector('[data-active=\'true\']');
        if (el) el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      });
      this.sheets = [];
      this.activeSheet = 0;
      this.docxHtml = '';
      this.previewNote = '';
      if (item.kind === 'excel' && window.XLSX) {
        try {
          const buf = await this.readFileBuffer(item.file);
          const wb = window.XLSX.read(buf, { type: 'array' });
          this.sheets = wb.SheetNames.map((name) => ({
            name,
            rows: window.XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' }).slice(0, 200),
          }));
        } catch (e) { this.previewNote = 'Gagal membaca file Excel/CSV' + (e?.message ? `: ${e.message}` : '.'); }
      } else if (item.kind === 'excel') {
        this.previewNote = 'Muat window.XLSX untuk preview isi spreadsheet.';
      } else if (item.kind === 'word' && item.ext === 'DOCX' && window.mammoth) {
        try {
          const buf = await this.readFileBuffer(item.file);
          const res = await window.mammoth.convertToHtml({ arrayBuffer: buf });
          this.docxHtml = res.value;
        } catch (e) { this.previewNote = 'Gagal membaca dokumen Word' + (e?.message ? `: ${e.message}` : '.'); }
      } else if (item.kind === 'word') {
        this.previewNote = 'Muat window.mammoth untuk preview dokumen .docx.';
      }
    }
  }"
  x-on:keydown.escape.window="activeIndex = null"
  x-on:keydown.left.window="if (activeIndex !== null) { $event.preventDefault(); prevPreview(); }"
  x-on:keydown.right.window="if (activeIndex !== null) { $event.preventDefault(); nextPreview(); }"
  {{ $attributes->merge(['class' => 'ui-media']) }}
  data-size="{{ $size }}"
  @if($color !== 'default') data-color="{{ $color }}" @endif
>
  <div
    class="ui-media-dropzone"
    x-bind:data-dragging="dragging ? 'true' : 'false'"
    x-on:dragover.prevent="dragging = true"
    x-on:dragleave="dragging = false"
    x-on:drop.prevent="dragging = false; addFiles($event.dataTransfer.files)"
  >
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
    <span>{{ $label }}</span>
    <input
      type="file"
      name="{{ $multiple ? $name . '[]' : $name }}"
      accept="{{ $accept }}"
      @if($multiple) multiple @endif
      class="ui-media-input"
      x-on:change="const el = $event.target; addFiles(el.files); setTimeout(() => { el.value = ''; }, 0)"
    />
  </div>

  <p class="ui-media-error" x-show="error" x-text="error" role="alert"></p>

  <div class="ui-media-previews" x-show="items.length > 0">
    <template x-for="(item, idx) in items" :key="item.url">
      <div class="ui-media-item">
        <button type="button" class="ui-media-trigger" x-on:click="openPreview(idx)" aria-label="Preview file">
          <img x-show="item.kind === 'image'" x-bind:src="item.url" x-bind:alt="item.name" class="ui-media-thumb" />
          <div x-show="item.kind !== 'image'" class="ui-media-doc">
            <span class="ui-media-badge" x-bind:data-kind="item.kind" x-text="item.ext"></span>
            <div class="ui-media-meta">
              <p class="ui-media-name" x-text="item.name"></p>
              <p class="ui-media-size" x-text="item.sizeLabel"></p>
            </div>
          </div>
        </button>
        <div class="ui-media-actions">
          <button type="button" class="ui-media-action-btn" x-on:click="openPreview(idx)" aria-label="Preview file">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
          <button type="button" class="ui-media-remove" x-on:click="removeAt(idx)" aria-label="Remove media">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </template>
  </div>

  <div class="ui-dialog-overlay" x-show="activeIndex !== null" x-bind:data-state="active ? 'open' : 'closed'" x-on:click.self="activeIndex = null" role="dialog" aria-modal="true" x-cloak>
    <div class="ui-dialog-content" data-size="xl">
      <div class="ui-dialog-header">
        <div>
          <h3 class="ui-dialog-title" x-text="active ? active.name : ''"></h3>
          <p class="ui-dialog-description" x-show="active" x-text="active ? `${activeIndex + 1} / ${items.length} · ${active.ext} · ${active.sizeLabel}` : ''"></p>
        </div>
        <button type="button" class="ui-dialog-close" x-on:click="activeIndex = null" aria-label="Close preview">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="ui-media-preview-box" x-show="active">
        <template x-if="active && active.kind === 'image'">
          <img x-bind:src="active.url" x-bind:alt="active.name" class="ui-media-preview-media" />
        </template>
        <template x-if="active && active.kind === 'video'">
          <video x-bind:src="active.url" controls playsinline class="ui-media-preview-media"></video>
        </template>
        <template x-if="active && active.kind === 'pdf'">
          <iframe x-bind:src="active.url" class="ui-media-preview-media" style="height: 68vh; border: none;"></iframe>
        </template>
        <template x-if="active && active.kind === 'excel' && sheets.length > 0">
          <div>
            <div class="ui-media-sheet-tabs" x-show="sheets.length > 1">
              <template x-for="(s, sIdx) in sheets" :key="s.name">
                <button type="button" class="ui-media-sheet-tab" x-bind:data-active="sIdx === activeSheet ? 'true' : 'false'" x-on:click="activeSheet = sIdx" x-text="s.name"></button>
              </template>
            </div>
            <div class="ui-media-sheet-wrap">
              <table class="ui-media-sheet-table" x-if="sheets[activeSheet]">
                <thead>
                  <tr>
                    <template x-for="(cell, cIdx) in (sheets[activeSheet].rows[0] || [])" :key="cIdx">
                      <th x-text="cell || `Kolom ${cIdx + 1}`"></th>
                    </template>
                  </tr>
                </thead>
                <tbody>
                  <template x-for="(row, rIdx) in sheets[activeSheet].rows.slice(1)" :key="rIdx">
                    <tr>
                      <template x-for="(cell, cIdx) in row" :key="cIdx">
                        <td x-text="cell"></td>
                      </template>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </template>
        <template x-if="active && active.kind === 'word' && docxHtml">
          <div class="ui-media-docx-view" x-html="docxHtml"></div>
        </template>
        <template x-if="previewNote">
          <p class="ui-media-preview-note" x-text="previewNote"></p>
        </template>
        <div class="ui-media-gallery-bar" x-show="items.length > 0">
          <button type="button" class="ui-media-nav-btn" x-show="items.length > 1" x-on:click="prevPreview()" aria-label="File sebelumnya">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div class="ui-media-gallery-strip" x-ref="galleryStrip">
            <template x-for="(item, idx) in items" :key="item.url">
              <button
                type="button"
                class="ui-media-gallery-thumb"
                x-bind:data-active="idx === activeIndex ? 'true' : 'false'"
                x-bind:title="item.name"
                x-on:click="openPreview(idx)"
              >
                <img x-show="item.kind === 'image'" x-bind:src="item.url" x-bind:alt="item.name" />
                <span x-show="item.kind !== 'image'" class="ui-media-badge" x-bind:data-kind="item.kind" x-text="item.ext"></span>
              </button>
            </template>
          </div>
          <button type="button" class="ui-media-nav-btn" x-show="items.length > 1" x-on:click="nextPreview()" aria-label="File berikutnya">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
