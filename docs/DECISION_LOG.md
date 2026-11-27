# Decision Log

## ADR-001: Vanilla CSS dengan `@layer` dan `data-*` Attributes
- **Keputusan**: Menggunakan Vanilla CSS modern (`@layer tokens, base, components;`) dengan prefix `.ui-*` dan atribut `data-variant`, `data-color`, `data-size`, `data-state`.
- **Alasan**: Menghilangkan ketergantungan build tool Tailwind/PostCSS antar project React dan Laravel/Blade serta mencegah collision CSS.

## ADR-002: Interaktivitas Lintas Framework (Radix UI + Alpine.js)
- **Keputusan**: Komponen interaktif (`dialog`, `select`, `tabs`, `toast`) menggunakan Radix UI di React dan Alpine.js di Laravel/Blade dengan DOM & `data-state` yang identik.
- **Alasan**: Mempertahankan aksesibilitas (keyboard navigation, focus trap, ARIA) di kedua ekosistem tanpa memaksa React di dalam Blade.

## ADR-003: Chart.js + MutationObserver untuk Visualisasi Data
- **Keputusan**: Menggunakan `chart.js` di React dan Blade yang membaca CSS Custom Properties serta mengamati perubahan `[data-theme]` / `[data-accent]`.
- **Alasan**: Satu pustaka grafik ringan yang bekerja di kedua framework dan otomatis mengikuti tema Light/Dark serta warna aksen.
