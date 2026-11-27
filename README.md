# Design Template

Koleksi komponen UI multi-framework (**Vanilla CSS + React TSX + Laravel Blade/Alpine.js**) dengan arsitektur copy-owned. Setiap komponen disalin langsung ke repositori aplikasi menggunakan CLI sehingga tim dapat menyesuaikan tampilan dan perilaku tanpa bergantung pada rilis paket eksternal.

## Struktur Utama

- `registry/css/` — Design tokens (`tokens.css`), base reset (`base.css`), dan stylesheet per komponen (`components/*.css`).
- `registry/react/` — Adapter komponen React (TypeScript / TSX).
- `registry/blade/` — Adapter komponen Laravel Blade + Alpine.js.
- `registry/index.json` — Daftar komponen beserta `registryDependencies` (komponen internal) dan `dependencies` (paket eksternal).
- `packages/cli/` — CLI `@team/ui-template-cli` (`ui-template`).
- `apps/showcase/` — Aplikasi preview interaktif untuk seluruh komponen dan template.

---

## Menjalankan Showcase & Pengujian Lokal

```bash
npm install
npm run dev
```

Perintah verifikasi:

```bash
npm test
npm run build
```

---

## Setup CLI (`ui-template`)

Clone repositori ini lalu pilih salah satu cara menjalankan CLI di folder project target:

### Opsi 1: Link Global (Sekali Saja)

```bash
cd /path/to/design-template/packages/cli
npm link
```

Setelah di-link, jalankan langsung `ui-template` di folder project mana pun.

### Opsi 2: Jalankan Langsung via Node

```bash
node /path/to/design-template/packages/cli/src/index.mjs <command>
```

### Perintah CLI

| Perintah | Fungsi |
| --- | --- |
| `ui-template list` | Menampilkan seluruh komponen yang tersedia beserta dependensi internalnya. |
| `ui-template init --framework react` | Membuat `ui-template.json`, menyalin `tokens.css` & `base.css`, serta membuat barrel `src/styles/ui/ui.css`. |
| `ui-template init --framework blade` | Membuat `ui-template.json`, menyalin `tokens.css` & `base.css` ke `resources/css/ui/`, serta menyiapkan `resources/views/components/ui/`. |
| `ui-template add <komponen...>` | Menyalin CSS & adapter komponen beserta seluruh `registryDependencies` dan menambahkan import ke `ui.css`. File yang sudah ada dilewati agar modifikasi lokal tidak tertimpa. |
| `ui-template add <komponen...> --force` | Menimpa ulang file komponen yang sudah ada. |

---

## Cara Pakai di React / Vite / Next.js

### 1. Inisialisasi & Tambah Komponen

Jalankan di root project React atau Next.js:

```bash
ui-template init --framework react
ui-template add button input select table dialog auth-card navbar app-shell account-profile
```

CLI otomatis menyalin komponen internal yang dibutuhkan (misalnya `auth-card` otomatis menyalin `button`, `card`, `checkbox`, `field`, `label`, `input`, dan `tabs`).

### 2. Install Peer Dependencies (Sesuai Komponen yang Dipakai)

Periksa output CLI `Peer dependencies required: ...` setelah `add`. Daftar paket opsional per komponen:

- `select`, `time-picker`, `calendar`: `@radix-ui/react-select`
- `dialog`, `file-preview`, `input-media`: `@radix-ui/react-dialog`
- `tabs`, `auth-card`: `@radix-ui/react-tabs`
- `toast`: `@radix-ui/react-toast`
- `chart`: `chart.js`
- `input-media`: `xlsx`, `mammoth`

Contoh instalasi:

```bash
npm install @radix-ui/react-select @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-toast
```

### 3. Import Stylesheet Utama

**React (Vite)** di `src/main.tsx`:

```tsx
import "./styles/ui/ui.css";
```

**Next.js (App Router)** di `app/layout.tsx`:

```tsx
import "../src/styles/ui/ui.css";
```

### 4. Catatan Khusus Next.js App Router

Komponen yang menggunakan React state, event handler, atau Radix UI (seperti `Select`, `Dialog`, `Tabs`, `ToastProvider`, `DataTable`, `AuthCard`, `AppShell`, `AccountProfile`) merupakan Client Component. Tambahkan direktif `"use client";` di baris pertama halaman/komponen pemanggil atau di file komponen terkait di `src/components/ui/`.

### 5. Contoh Penggunaan (React / Next.js)

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { InputEmail } from "@/components/ui/input";
import { AuthCard } from "@/components/ui/auth-card";

export function ExamplePage() {
  return (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "28rem" }}>
      <Field label="Email Notifikasi" htmlFor="email">
        <InputEmail id="email" placeholder="ops@perusahaan.id" />
      </Field>
      <Button size="md">Simpan</Button>
      <AuthCard onLogin={(data) => console.log(data)} />
    </div>
  );
}
```

---

## Cara Pakai di Laravel (Blade + Vite + Alpine.js)

### 1. Inisialisasi & Tambah Komponen

Jalankan di root project Laravel:

```bash
ui-template init --framework blade
ui-template add button input select table dialog auth-card navbar app-shell account-profile
```

File akan disalin ke:
- CSS: `resources/css/ui/ui.css`, `resources/css/ui/tokens.css`, `resources/css/ui/base.css`, `resources/css/ui/components/*.css`
- Blade: `resources/views/components/ui/*.blade.php`

### 2. Import CSS di Vite (`resources/css/app.css`)

```css
@import "./ui/ui.css";
```

### 3. Pastikan Alpine.js Aktif (`resources/js/app.js`)

Komponen interaktif (`select`, `table`, `dialog`, `toast`, `tabs`, `calendar`, `time-picker`, `app-shell`, `account-profile`, `file-preview`, `input-media`) membutuhkan Alpine.js:

```bash
npm install alpinejs
```

```js
import Alpine from "alpinejs";

window.Alpine = Alpine;
Alpine.start();
```

Jika memakai `<x-ui.chart>`, install juga `chart.js` dan ekspos ke `window.Chart`.

### 4. Contoh Penggunaan di Blade

```blade
<x-ui.navbar :links="[
  ['label' => 'Dashboard', 'href' => '/', 'active' => true],
  ['label' => 'Laporan', 'href' => '/reports'],
]">
  <x-slot:brand>OpsConsole</x-slot:brand>
  <x-slot:actions>
    <x-ui.account-profile name="Budi Santoso" role="Admin" />
  </x-slot:actions>
</x-ui.navbar>

<x-ui.field label="Email" for="email">
  <x-ui.input type="email" id="email" name="email" placeholder="ops@perusahaan.id" />
</x-ui.field>

<x-ui.table variant="bordered" :page="1" :total-items="25" :page-size="10">
  <thead>
    <tr>
      <th>Node</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node-jkt-001</td>
      <td>online</td>
    </tr>
  </tbody>
</x-ui.table>
```

---

## Tema, Aksen Warna & Kustomisasi Tim

### Mengganti Tema & Aksen

Atur atribut pada elemen `<html>` atau container root:

```html
<html data-theme="dark" data-accent="blue">
```

- `data-theme`: `light` (default) atau `dark`.
- `data-accent`: `default` (merah), `blue`, `green`, `yellow`.

### Mengubah Design Tokens & Komponen

1. **Global Theme**: ubah variabel `--ui-*` di `src/styles/ui/tokens.css` (React/Next) atau `resources/css/ui/tokens.css` (Laravel).
2. **Modifikasi Per Komponen**: edit langsung file CSS di `components/*.css` atau adapter di `components/ui/*`. Menjalankan `ui-template add` ulang tidak akan menimpa file yang sudah Anda ubah kecuali Anda menambahkan `--force`.
