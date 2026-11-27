# UI/UX & Component Engineering Rules

Aturan standar untuk seluruh developer dan AI Agent yang bekerja pada repository ini maupun project turunannya (React & Laravel/Blade).

## 1. 4-State Rule (Wajib untuk Semua Data-Fetching UI)
Setiap fitur atau komponen yang menampilkan data wajib menangani 4 kondisi:
1. **Loading**: Gunakan `Skeleton` atau `Button` `loading`.
2. **Empty**: Gunakan `EmptyState` dengan aksi lanjutan yang jelas.
3. **Error**: Gunakan `EmptyState` (`variant="error"`) atau `Alert` (`variant="destructive"`) disertai tombol `Retry`.
4. **Success**: Tampilkan data utama dengan hierarchy visual yang jelas.

## 2. Error Prevention & Guardrails
- Matikan tombol submit saat mutasi async berlangsung (`loading={true}` / `disabled`) untuk mencegah *double-submission*.
- Aksi destruktif wajib memakai konfirmasi `Dialog` atau **Optimistic Delete dengan Toast Undo (5 detik)**.

## 3. Graceful Degradation & Fallback
- Gambar pada `FilePreview` / media wajib memiliki fallback `onError` agar tidak menampilkan icon gambar rusak bawaan browser.
- Route atau section tingkat halaman di React dibungkus Error Boundary dengan UI fallback dan tombol Retry.

## 4. Form Validation & Accessibility (A11y)
- Validasi form wajib tampil inline di bawah input terkait melalui `Field` (`error` + `aria-invalid="true"`).
- Semua kontrol interaktif wajib dapat diakses via keyboard (`Tab`, `Enter`, `Escape`) dengan `:focus-visible` ring (`--ui-ring`) dan kontras WCAG AA.

## 5. Design Tokens, 8pt Grid & Single Source of Truth (SSOT)
- **Dilarang menggunakan raw hex color** (seperti `#ef4444`) di dalam CSS komponen (`registry/css/components/*.css`). Selalu gunakan semantic token (`--ui-primary`, `--ui-surface`, `--ui-border`, `--ui-destructive`, dll.).
- Gunakan layout primitives (`.ui-container`, `.ui-stack`, `.ui-grid`) dan token jarak kelipatan 4px/8px (`--ui-space-*`).
- Seluruh komponen dasar bersumber tunggal dari `registry/` (diinstal ke `src/components/ui` atau `resources/views/components/ui` via CLI).

## 6. Atomic Design, Composition & Strict Props API
- Pisahkan `components/ui` (dumb/presentational, tanpa logika bisnis/API) dari `features/*/components` (smart/container).
- Utamakan **Composition over Configuration** (`<Card><CardHeader/><CardBody/><CardFooter/></Card>`) daripada puluhan boolean props.
- Gunakan union types TypeScript dan `data-variant` / `data-size` / `data-color` / `data-state` secara ketat.
