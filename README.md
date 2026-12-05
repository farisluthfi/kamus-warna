# Kamus Warna — Digitalisasi Daftar Istilah Warna (1984)

Digitalisasi interaktif dari buku referensi historis **Daftar Istilah Warna (1984)** yang diterbitkan oleh Pusat Pembinaan dan Pengembangan Bahasa, Departemen Pendidikan dan Kebudayaan Republik Indonesia. Proyek ini menghadirkan katalog istilah warna dalam tiga bahasa (**Bahasa Indonesia**, **Bahasa Inggris**, dan **Bahasa Malaysia**) lengkap dengan representasi visual digital, konversi kode warna, pengelompokan spektrum, dan pencocokan warna perseptual.

## Fitur Utama

* **Basis Data Trilingual Lengkap (212 Entri):** Seluruh istilah warna dari tabel utama (halaman buku 3–14) dengan padanan Bahasa Indonesia, Inggris, dan Malaysia sesuai ejaan asli sumber tahun 1984.
* **Representasi Visual & Kode Warna Digital:** Setiap entri dilengkapi pemetaan warna digital dalam format **HEX**, **RGB**, dan **HSL** beserta status verifikasi dan catatan sumber halaman.
* **Pencarian, Filter & Pengurutan Cerdas:**
  * Pencarian real-time lintas tiga bahasa, kategori, maupun kode HEX.
  * Filter prioritas bahasa pencarian dan 14 kategori spektrum warna.
  * Pengurutan berdasarkan Alfabetis (A–Z / Z–A), Spektrum Warna, Nilai Hue (0°–360°), dan Tingkat Kecerahan.
* **Color Picker & Pencocokan CIELAB ΔE2000:** Pemilihan warna visual serta konversi otomatis dua arah antara HEX, RGB, dan HSL untuk menemukan istilah warna terdekat dalam katalog 1984 menggunakan rumus jarak warna perseptual **CIEDE2000**.
* **Salin Kode Cepat & Modal Detail:** Menyalin nilai HEX, RGB, HSL, atau seluruh informasi entri dalam satu klik dengan fallback Clipboard API.
* **Ekspor & Impor Data Mandiri:** Mendukung unduhan basis data ke format **JSON** dan **CSV**, serta fitur **Import JSON** tervalidasi.
* **Antarmuka Editorial & Mode Tema:** Desain minimalis berbasis tipografi serif (*Libre Baskerville* & *Gloock*) dengan dukungan **Light Mode** dan **Dark Mode** yang tersimpan otomatis di `localStorage`.

## Struktur Direktori

```text
kamus-warna/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── app.js
    ├── color-utils.js
    ├── database.js
    ├── export-import.js
    ├── picker.js
    └── search.js
```

## Cara Menjalankan Secara Lokal

1. Unduh atau klon repositori ini:
   ```bash
   git clone https://github.com/farisluthfi/kamus-warna.git
   ```
2. Buka berkas `index.html` secara langsung menggunakan peramban web modern (Chrome, Firefox, Edge, atau Safari).
3. Proyek ini dibangun menggunakan **HTML5**, **CSS3**, dan **Vanilla JavaScript** murni sehingga tidak memerlukan proses *build*, Node.js, maupun server tambahan.

## Identitas & Daftar Pustaka Sumber Primer

* **Judul:** Daftar Istilah Warna
* **Tahun Terbit:** 1984
* **Penyusun (Staf Inti Proyek Pusat):** Dra. Sri Sukesi Adiwimarta (Pemimpin), Drs. Hasjmi Dini (Bendaharawan), Drs. Lukman Hakim (Sekretaris), Prof. Dr. Haryati Soebadio, Prof. Dr. Amran Halim, dan Dr. Astrid Sutanto (Konsultan)
* **Penerbit:** Pusat Pembinaan dan Pengembangan Bahasa, Departemen Pendidikan dan Kebudayaan, Jakarta

> **Catatan Transparansi & Hak Cipta:** Nama istilah dan padanan bahasa ditranskripsikan dari dokumen *Daftar Istilah Warna (1984)* yang hak ciptanya berada pada Departemen Pendidikan dan Kebudayaan. Representasi warna visual serta nilai HEX, RGB, dan HSL merupakan hasil pemetaan dan interpretasi digital untuk kebutuhan tampilan antarmuka web, bukan bagian yang tercetak pada dokumen asli tahun 1984.
