# PRD — Multi-Framework Design Template

## 1. Tujuan
Menyediakan sistem design template internal tim berbasis model copy-paste/CLI (ala shadcn/ui) dengan **Vanilla CSS** sebagai single source of truth untuk styling, serta adapter tipis untuk **React** dan **Laravel/Blade**.

## 2. Target Pengguna
- Frontend Engineer (React + TypeScript)
- Fullstack / Backend Engineer (Laravel + Blade + Alpine.js)

## 3. Spesifikasi Visual & Token
- **Mode Tema**: Light Mode (default) dan Dark Mode (`[data-theme="dark"]` / `.dark`).
- **Warna Aksen**: Default Merah (`#cc232a`), serta varian `blue`, `green`, `amber` (kuning gelap `#b45309`), dan `purple` via `[data-accent]` atau `[data-color]`.
- **Skala Ukuran**: `xs`, `sm`, `md` (default), `lg`, `xl` via `data-size`.
- **Responsif**: Mobile (`< 640px`), Tablet (`640px–1023px`), Desktop (`>= 1024px`).

## 4. Scope Komponen v1
- **Statis & Layout**: `button`, `card`, `alert`, `label`, `field`, `table`, `progress`, `skeleton`, `empty-state`
- **Monitoring & Telemetry**: `stat-card`, `status`, `chart` (`line`, `bar`, `stacked-bar`, `pie`, `donut` — vertical & horizontal)
- **Form & Input**: `input`, `textarea`, `search`, `input-media`
- **Interaktif**: `select`, `dialog`, `tabs`, `toast`
