# Panduan Menambahkan Komponen Baru

Gunakan checklist 6 langkah berikut saat menambahkan komponen UI baru ke dalam `design-template`:

---

## Checklist 6 Langkah Kontribusi

### 1. Buat Stylesheet Komponen (`registry/css/components/<name>.css`)
- [ ] Dibungkus dalam blok `@layer components { ... }`.
- [ ] Kelas pertama yang didefinisikan wajib menjadi root class `.ui-<name>`.
- [ ] **DILARANG menggunakan kode warna heksadesimal mentah (`#...`)**. Selalu gunakan token: `var(--ui-bg)`, `var(--ui-fg)`, `var(--ui-primary)`, `var(--ui-border)`, dll.
- [ ] Gunakan atribut `data-variant`, `data-size`, dan `data-state` untuk membedakan gaya.

### 2. Buat Adapter React (`registry/react/<name>.tsx`)
- [ ] Wajib menggunakan root class `.ui-<name>`.
- [ ] Berikan tipe TypeScript yang lengkap (`export interface <Name>Props`).
- [ ] **DILARANG menggunakan simbol teks terlarang**: `×`, `↑`, `↓`, `•`. Gunakan SVG icon atau pseudo-element CSS.
- [ ] Jika mengimpor komponen registry internal lain, gunakan format `from "./<dep>"` dan catat di `registryDependencies`.

### 3. Buat Adapter Blade (`registry/blade/<name>.blade.php`)
- [ ] Awali dengan direktif `@props([...])`.
- [ ] Wajib menggunakan root class `.ui-<name>`.
- [ ] Pastikan seluruh direktif Blade seimbang: `@if` / `@endif`, `@foreach` / `@endforeach`, `@isset` / `@endisset`.
- [ ] **DILARANG menggunakan simbol teks terlarang**: `×`, `↑`, `↓`, `•`.
- [ ] Gunakan Alpine.js (`x-data`, `@click`, dll) jika memerlukan interaktivitas.

### 4. Daftarkan di Manifest (`registry/index.json`)
- [ ] Tambahkan entri baru di bawah key `components`:
  ```json
  "<name>": {
    "css": "registry/css/components/<name>.css",
    "react": "registry/react/<name>.tsx",
    "blade": "registry/blade/<name>.blade.php",
    "registryDependencies": [],
    "dependencies": { "react": [], "blade": [] }
  }
  ```

### 5. Integrasikan ke Showcase (`apps/showcase/`)
- [ ] Tambahkan `@import "../../../registry/css/components/<name>.css";` di `apps/showcase/src/showcase.css`.
- [ ] Impor dan buat demo interaktif di `apps/showcase/src/App.tsx`.

### 6. Verifikasi & Pengujian
- [ ] Jalankan automated tests:
  ```bash
  npm test
  ```
- [ ] Jalankan build verification:
  ```bash
  npm run build
  ```
- [ ] Jalankan E2E testing:
  ```bash
  npx playwright test
  ```
