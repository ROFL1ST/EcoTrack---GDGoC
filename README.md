# EcoTrack — Pelacak Jejak Karbon & Kebiasaan Hijau Harian

Submission **Weekly 2 — Google Developer Groups on Campus (GDGoC) Universitas Gunadarma**  
Tema: **Tech for Good** (*Solve Social & Green Issues*)  
Repositori GitHub: <https://github.com/ROFL1ST/EcoTrack---GDGoC>

## Ringkasan Project
**EcoTrack** adalah web app sederhana tanpa dependensi eksternal (Vanilla HTML5, CSS3, dan JavaScript) untuk membantu pengguna menghitung jejak karbon harian, memantau kebiasaan ramah lingkungan, melihat tren 7 hari terakhir, dan memperoleh rekomendasi pengurangan emisi yang terukur.

## Struktur File
- [`index.html`](index.html) — Aplikasi web utama EcoTrack.
- [`styles.css`](styles.css) — Sistem desain (CSS custom properties, layout responsif, aksesibilitas).
- [`app.js`](app.js) — Logika kalkulasi emisi, penyimpanan `localStorage`, grafik SVG 7 hari, mesin rekomendasi, data demo, dan ekspor CSV.
- [`PERANCANGAN.md`](PERANCANGAN.md) — Dokumen perancangan lengkap format Markdown.
- [`perancangan.html`](perancangan.html) — Versi dokumen perancangan siap presentasi & cetak PDF.

## Cara Menjalankan
1. Buka langsung file `index.html` di browser modern (Chrome, Edge, Firefox), atau jalankan local server ringan:
   ```bash
   npx serve .
   ```
2. Klik tombol **Muat Data Demo** di kanan atas untuk langsung melihat simulasi data 7 hari penuh.
3. Klik **Dokumen Perancangan** di kanan atas untuk berpindah ke `perancangan.html` saat presentasi.

## Fitur Utama
- **Ringkasan & Target Harian** dengan progress bar status (*Di bawah target*, *Mendekati batas*, *Melebihi target*).
- **Pencatat Aktivitas Emisi** dalam 4 kategori (*Transportasi, Energi, Pangan, Limbah*) dengan pratinjau rumus real-time (`Jumlah × Faktor Emisi`).
- **Checklist Kebiasaan Hijau** harian yang otomatis menghitung penghematan `kg CO2e`.
- **Grafik Tren 7 Hari** berbasis SVG murni tanpa library chart.
- **Rekomendasi Aksi Otomatis** berdasarkan kategori penyumbang emisi terbesar hari ini.
- **Riwayat, Filter Kategori & Ekspor CSV** dengan penyimpanan otomatis di `localStorage`.
