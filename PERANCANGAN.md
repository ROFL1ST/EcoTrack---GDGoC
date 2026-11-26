# Dokumen Perancangan Web App — EcoTrack

**Program:** Google Developer Groups on Campus (GDGoC) Universitas Gunadarma  
**Tugas:** Weekly 2 — Membuat 1 Project Web Apps Sederhana beserta Perancangannya  
**Tema Pilihan:** **Tech for Good** (*Solve Social & Green Issues*)  
**Nama Aplikasi:** **EcoTrack** — Pelacak Jejak Karbon & Kebiasaan Hijau Harian  
**Repositori GitHub:** <https://github.com/ROFL1ST/EcoTrack---GDGoC>

---

## 1. Latar Belakang & Rumusan Masalah

Emisi karbon personal dari aktivitas sehari-hari — seperti perjalanan menggunakan kendaraan bermotor, pemakaian AC/listrik kamar, pilihan makanan, hingga kemasan plastik sekali pakai — sering kali tidak disadari karena dampaknya tidak terlihat secara langsung. Di lingkungan mahasiswa dan pekerja muda di Indonesia, sudah banyak yang ingin hidup lebih ramah lingkungan, tetapi menghadapi tiga hambatan utama:

1. **Kurangnya visibilitas angka:** Sulit memperkirakan seberapa besar emisi (`kg CO2e`) dari kebiasaan harian yang tampak sepele.
2. **Alat yang terlalu rumit:** Banyak kalkulator karbon meminta data tahunan yang panjang (tagihan listrik setahun, penerbangan internasional), sehingga tidak relevan untuk refleksi harian.
3. **Minim umpan balik aksi:** Pengguna tidak tahu langkah kecil mana yang memberi dampak pengurangan emisi terbesar untuk kondisi mereka hari ini.

### Solusi yang Dirancang
**EcoTrack** adalah web app sederhana berbasis browser yang memungkinkan pengguna:
- Mencatat aktivitas harian dalam 4 kategori utama (*Transportasi, Energi, Pangan, Limbah*) dengan estimasi emisi langsung (*live preview*).
- Menetapkan target batas emisi harian (`kg CO2e`) dan memantau statusnya secara visual.
- Mencentang **Kebiasaan Hijau** harian yang langsung mengurangi total emisi bersih (*net emission*).
- Melihat **Tren 7 Hari Terakhir** dan mendapatkan **Rekomendasi Aksi Otomatis** berdasarkan kategori penyumbang emisi terbesar hari ini.

---

## 2. Target Pengguna & User Persona

| Persona | Profil | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Mahasiswa Aktif (18–23 tahun)** | Komuter ke kampus (motor/KRL), tinggal di kost ber-AC, sering jajan minuman kemasan. | Ingin tahu aktivitas mana yang paling boros karbon dan kebiasaan sederhana apa yang bisa dimulai minggu ini. |
| **Pekerja Muda / Komunitas Lingkungan** | Peduli isu *sustainability* dan ingin memantau progres mingguan pribadi. | Membutuhkan pencatatan cepat tanpa login, grafik 7 hari, serta ekspor CSV untuk rekap pribadi. |

---

## 3. Ruang Lingkup Fitur (MVP)

### Fitur Fungsional
1. **Ringkasan & Target Harian:** Menampilkan total emisi bersih (`kg CO2e`), emisi tercatat, total penghematan dari kebiasaan hijau, progress bar terhadap target harian, dan input ubah target.
2. **Pencatat Aktivitas Emisi:** Pilihan 4 kategori (*Transportasi, Energi, Pangan, Limbah*), dropdown jenis aktivitas beserta faktor emisinya, input jumlah, catatan opsional, dan kalkulasi langsung (*real-time preview*) sebelum disimpan.
3. **Checklist Kebiasaan Hijau:** 6 aksi praktis harian (*bawa tumbler, naik transportasi umum, hemat AC, menu nabati, tolak plastik, cabut charger*) dengan estimasi penghematan karbon masing-masing.
4. **Grafik Tren 7 Hari:** Visualisasi batang SVG murni yang membandingkan emisi bersih 7 hari terakhir terhadap garis batas target harian.
5. **Mesin Rekomendasi Dinamis & Proporsi Kategori:** Menganalisis kategori penyumbang emisi terbesar hari ini lalu menampilkan saran konkret lengkap dengan potensi penghematannya.
6. **Riwayat, Filter, Ekspor CSV & Data Demo:** Tabel riwayat hari ini yang bisa difilter per kategori, hapus per item, ekspor ke file `.csv`, serta tombol **Muat Data Demo** untuk mempermudah presentasi.

### Fitur Non-Fungsional
- **Zero-dependency & Explainable:** Dibangun murni dengan HTML5, CSS3, dan Vanilla JavaScript tanpa library eksternal agar alur kode mudah dijelaskan baris demi baris.
- **Privasi Lokal:** Seluruh data disimpan di `localStorage` browser pengguna tanpa perlu registrasi atau server.
- **Aksesibilitas (WCAG AA) & Responsif:** Mendukung navigasi keyboard, kontras warna tinggi, atribut ARIA (`progressbar`, `radiogroup`, `live region`), dan tata letak responsif untuk desktop maupun ponsel.

---

## 4. Alur Pengguna (User Flow)

```mermaid
flowchart LR
    A[Buka EcoTrack] --> B{Data lokal tersedia?}
    B -- Tidak --> C[Tampilkan status kosong / Muat Data Demo]
    B -- Ya --> D[Muat data dari localStorage]
    C --> E[Atur Target Harian]
    D --> E
    E --> F[Catat Aktivitas Emisi]
    F --> G[Hitung: Jumlah x Faktor Emisi]
    G --> H[Simpan ke State & localStorage]
    H --> I[Update Ringkasan, Grafik 7 Hari, Rekomendasi & Riwayat]
    E --> J[Centang Kebiasaan Hijau]
    J --> H
    I --> K[Filter Riwayat / Ekspor CSV]
```

---

## 5. Perancangan Antarmuka (Wireframe & Hierarki Layout)

EcoTrack menggunakan tata letak **asimetris 2 kolom** pada desktop (berubah menjadi 1 kolom vertikal pada layar `< 920px`):

```text
+-----------------------------------------------------------------------+
| [EcoTrack]    Ringkasan  Catat Emisi  Kebiasaan  Riwayat   [Demo][Doc]|
+-----------------------------------------------------------------------+
| Jejak Karbon Hari Ini                          Target harian: [6.0]   |
| [ 3.42 kg CO2e bersih | Tercatat: 4.31 | Hemat: -0.89 | Status: Aman ]|
| [=========================-------------------] 57% dari 6.0 kg        |
+-----------------------------------------------------------------------+
|  KOLOM KIRI (Utama, 1.45fr)          |  KOLOM KANAN (Pendukung, 1fr)  |
|  +--------------------------------+  |  +--------------------------+  |
|  | Catat Aktivitas Emisi          |  |  | Kebiasaan Hijau (3/6)    |  |
|  | [Transp][Energi][Pangan][Limb] |  |  | [x] Bawa tumbler  -0.22  |  |
|  | [Jenis Aktivitas v] [Qty]      |  |  | [x] Hemat AC      -0.55  |  |
|  | [Catatan opsional            ] |  |  | [ ] Menu nabati   -0.70  |  |
|  | Estimasi: 0.72 kg   [+ Tambah] |  |  | Total hemat: 0.77 kg     |  |
|  +--------------------------------+  |  +--------------------------+  |
|  +--------------------------------+  |  +--------------------------+  |
|  | Tren Emisi 7 Hari Terakhir     |  |  | Rekomendasi Aksi         |  |
|  |  |   |  [Grafik Batang SVG]    |  |  | Saran otomatis kategori  |  |
|  |  |___|___--- Target ---___     |  |  | penyumbang terbesar +    |  |
|  +--------------------------------+  |  | proporsi per kategori    |  |
|                                      |  +--------------------------+  |
+-----------------------------------------------------------------------+
| Riwayat Aktivitas Hari Ini      [Semua][Transp][Energi]... [CSV][Clr] |
| Waktu | Kategori | Aktivitas | Jumlah | Emisi | Aksi                  |
+-----------------------------------------------------------------------+
```

### Sistem Visual
- **Palet Warna:** Mengusung palet *alpine-sage* terang agar nyaman dipakai sepanjang hari — latar mineral sage (`#EDF2EF`), panel putih bersih (`#FFFFFF`), teks hutan gelap (`#132018`), dan aksen hijau pinus (`#166534`). Status peringatan memakai amber (`#CA8A04`) dan merah bata (`#DC2626`) bila melebihi target.
- **Tipografi:** `IBM Plex Sans` untuk antarmuka yang bersih dan mudah dibaca, serta `IBM Plex Mono` (dengan `tabular-nums`) khusus untuk angka emisi, rumus, dan satuan agar sejajar rapi.

---

## 6. Arsitektur Teknis & Struktur File

```text
week2/
├── index.html          # Struktur semantik HTML5 aplikasi EcoTrack
├── styles.css          # Design tokens (CSS Variables), layout grid, responsif
├── app.js              # Logika aplikasi: katalog emisi, state, kalkulasi, SVG chart
├── PERANCANGAN.md      # Dokumen perancangan format Markdown
├── perancangan.html    # Versi dokumen perancangan siap presentasi & cetak PDF
└── README.md           # Panduan singkat menjalankan project
```

### Alur Data di `app.js` (Unidirectional Data Flow)
1. **State:** Disimpan pada objek `state = { dailyTarget, activities, habitsByDate }` dan disinkronkan ke `localStorage` dengan kunci `ecotrack_gdgoc_v1`.
2. **Pure Calculation (`computeDaySummary`):** Menghitung `gross`, `saved`, `net = max(0, gross - saved)`, dan agregasi per kategori tanpa efek samping.
3. **Render (`renderAll`):** Setiap aksi pengguna (tambah aktivitas, centang kebiasaan, ubah target, hapus item) memperbarui state, menyimpan ke `localStorage`, lalu merender ulang komponen UI secara konsisten.

---

## 7. Model Data & Rumus Perhitungan Emisi

### Rumus Dasar
```text
Emisi Aktivitas (kg CO2e) = Jumlah × Faktor Emisi
Emisi Bersih Harian       = max(0, Total Emisi Tercatat − Total Penghematan Kebiasaan Hijau)
```

### Contoh Faktor Emisi yang Digunakan
| Kategori | Aktivitas | Satuan | Faktor Emisi (`kg CO2e`) |
| :--- | :--- | :--- | :---: |
| Transportasi | Sepeda Motor (BBM) | km | `0.072` |
| Transportasi | Mobil Pribadi (Bensin) | km | `0.192` |
| Transportasi | KRL Commuter Line | km | `0.028` |
| Energi | AC Kamar (1 PK) | jam | `0.620` |
| Energi | Laptop / PC Kerja | jam | `0.055` |
| Pangan | Menu Daging Sapi | porsi | `3.300` |
| Pangan | Menu Daging Ayam | porsi | `0.850` |
| Pangan | Menu Nabati (Tahu/Tempe) | porsi | `0.250` |
| Limbah | Botol Minum Plastik (600ml) | botol | `0.082` |
| Limbah | Sisa Makanan Terbuang | porsi | `0.450` |

> *Catatan:* Faktor emisi diadaptasi dari referensi terbuka (DEFRA GHG Conversion Factors, estimasi grid listrik Jawa–Bali ~0.78 kg CO2e/kWh, dan Our World in Data) untuk tujuan edukasi personal.

### Struktur JSON di `localStorage`
```json
{
  "dailyTarget": 6.0,
  "activities": [
    {
      "id": "act-1764169200000-a1b2",
      "dateKey": "2026-11-26",
      "createdAt": 1764169200000,
      "category": "transport",
      "presetId": "motor",
      "presetName": "Sepeda Motor (BBM)",
      "unit": "km",
      "factor": 0.072,
      "quantity": 12,
      "emissionKg": 0.864,
      "note": "PP kampus Gunadarma"
    }
  ],
  "habitsByDate": {
    "2026-11-26": ["tumbler", "ac_saving"]
  }
}
```

---

## 8. Skenario Pengujian & Panduan Presentasi

### Checklist Verifikasi Fungsional
- [x] Mengganti kategori pada form otomatis memperbarui daftar aktivitas, satuan, dan estimasi langsung.
- [x] Validasi menolak input kosong atau nilai `<= 0` dengan pesan error yang jelas.
- [x] Menambah aktivitas langsung memperbarui angka ringkasan, progress bar, grafik 7 hari, proporsi kategori, rekomendasi, dan tabel riwayat.
- [x] Mencentang kebiasaan hijau langsung memotong angka emisi bersih hari ini.
- [x] Data tetap bertahan setelah halaman dimuat ulang (*refresh*) karena tersimpan di `localStorage`.
- [x] Filter riwayat, hapus item, muat data demo, dan ekspor CSV berjalan tanpa error.

### Alur Presentasi 3 Menit (Explainable & Presentable)
1. **Mulai dari Masalah (30 detik):** Buka `perancangan.html` untuk memaparkan latar belakang tema *Tech for Good* dan mengapa jejak karbon harian perlu dibuat mudah dilihat.
2. **Tunjukkan Perancangan (45 detik):** Jelaskan alur pengguna, wireframe, rumus perhitungan, dan mengapa dipilih Vanilla HTML/CSS/JS + `localStorage`.
3. **Demo Langsung EcoTrack (90 detik):** Klik tombol **"Buka Aplikasi EcoTrack"** → tekan **"Muat Data Demo"** untuk langsung menampilkan tren 7 hari → tambahkan 1 aktivitas baru (misal *Menu Daging Sapi* atau *Motor 10 km*) → centang 1 kebiasaan hijau untuk menunjukkan perubahan emisi bersih & rekomendasi secara instan → ekspor CSV.
4. **Penutup & Pengembangan Lanjutan (15 detik):** Jelaskan potensi iterasi berikutnya (sinkronisasi akun cloud, tantangan hijau antar mahasiswa kampus, integrasi peta jarak otomatis).
