# Architecture Design Document

Sistem UI Komponen Multi-Framework (`design-template`) dibangun di atas arsitektur **copy-owned** (mirip shadcn/ui), mengutamakan kustomisasi penuh, kemandirian tim, dan zero CSS-runtime conflict.

---

## 1. Filosofi Copy-Owned vs NPM Monolith

Dalam sistem UI berbasis paket npm konvensional, setiap perubahan style atau perilaku minor memerlukan pull request, rilis versi baru, dan upgrade dependensi across project.

Model **copy-owned** memecahkan masalah ini dengan:
- Menyalin kode sumber komponen dan stylesheet langsung ke dalam repositori target melalui CLI `ui-template`.
- Memberikan kepemilikan penuh kepada tim pengembang aplikasi untuk menyesuaikan tampilan tanpa menunggu rilis upstream.
- Single source of truth tetap berada di repositori registry ini untuk standarisasi awal.

---

## 2. Lapisan Styling & Token Kontrak

Menggunakan Vanilla CSS modern dengan `@layer` untuk mencegah tabrakan spesifisitas gaya:

```css
@layer tokens, base, components;
```

1. **`@layer tokens` (`registry/css/tokens.css`)**:
   - Mendefinisikan seluruh variabel desain dasar: warna latar, teks, garis tepi, warna aksen (`--ui-primary`), status warna, radius sudut, jarak, dan skala tipografi.
   - Variasi tema gelap diatur murni via `[data-theme="dark"]` atau `.dark`.
   - Varian warna aksen (`blue`, `green`, `amber`, `purple`) diatur via `[data-accent="..."]`.
2. **`@layer base` (`registry/css/base.css`)**:
   - Reset CSS modern ringan yang ramah aksesibilitas.
3. **`@layer components` (`registry/css/components/*.css`)**:
   - Stylesheet independen per komponen dengan namespace `.ui-*`.
   - **Aturan Ketat**: Nol nilai heksadesimal mentah (`#...`). Seluruh warna wajib mengonsumsi variabel token (`var(--ui-*)`).

---

## 3. Paritas Dual-Framework (React & Blade)

Komponen interaktif harus memiliki DOM tree dan state attributes yang 100% identik di kedua ekosistem:

| Ekosistem | Library Pendukung | Pendekatan Interaktivitas |
| :--- | :--- | :--- |
| **React** | Radix UI / Native ARIA | Headless primitives, keyboard navigation, controlled/uncontrolled state |
| **Laravel / Blade** | Alpine.js | Reaktivitas deklaratif via `x-data`, `:aria-*`, dan `:data-state` |

Keduanya menghasilkan:
- Prefix kelas yang sama: `.ui-<component>`
- Atribut state yang sama: `data-state="checked|unchecked"`, `data-variant`, `data-size`
- Karakteristik ARIA yang sama: `role="switch"`, `aria-checked`, `role="dialog"`

---

## 4. Mekanisme Internal CLI (`packages/cli`)

Generator CLI `@team/ui-template-cli` bekerja dengan logika:
1. **`init`**: Membaca framework target (`react` atau `blade`), membuat struktur folder target, menyalin `tokens.css` dan `base.css`, serta menginisialisasi barrel file `ui.css` dan konfigurasi `ui-template.json`.
2. **`add <component...>`**:
   - Membaca graf `registryDependencies` di `registry/index.json`.
   - Menyelesaikan resolusi dependensi transitif secara otomatis (misal: `auth-card` otomatis menyertakan `button`, `card`, `checkbox`, `field`, `input`, `tabs`).
   - Menyalin file adapter sesuai framework target dan stylesheet terkait.
   - Mengupdate barrel file `ui.css` dengan impor `@import "./components/<name>.css";`.
   - Mencegah overwrite file yang telah dimodifikasi secara lokal kecuali flag `--force` diberikan.
