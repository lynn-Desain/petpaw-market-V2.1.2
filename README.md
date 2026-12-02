# Petpaw — Petshop & Grooming Samarinda

Petpaw adalah MVP aplikasi web responsif untuk petshop, grooming, penitipan, katalog produk, booking dengan tiket antrean, live chat, antar-jemput di Samarinda, dashboard admin, inventaris, kas, dan laporan. **Build Vercel 1.2.0 (2 Desember 2026)** merapikan formulir ulasan, memperbaiki percakapan admin, validasi booking dan stok, serta pencatatan pembayaran agar idempoten.

Build ini telah diuji pada salinan database uji terisolasi: **40 skenario API dan alur admin/pelanggan lulus**. Uji tersebut mencakup login/otorisasi, booking dan benturan jadwal, pembayaran, stok, ulasan, chat privat, ekspor CSV, serta validasi input.

## 1. Jalankan secara lokal

Persyaratan: Node.js 20 atau lebih baru (disarankan Node.js 22).

1. Ekstrak ZIP ke folder, misalnya `C:\Petpaw`.
2. Buka terminal pada folder tersebut.
3. Jalankan:

   ```bash
   npm install
   npm start
   ```

4. Buka `http://localhost:3000` di browser.
5. Pelanggan dapat membuat akun dari tombol **Masuk → Daftar**. Form ulasan sudah memakai tata letak satu kolom yang responsif, dengan pilihan layanan dan penyedia layanan.
6. Login admin melalui tombol **Admin** di footer.

Mode lokal menyimpan data demo pada `data/db.json`. Mode Vercel tidak memakai file JSON lokal; semua data persisten dibaca dan disimpan di Supabase. Ikuti `DEPLOY_VERCEL.md` sebelum deploy.

## 2. Akun demo admin

- Email: `admin@petpaw.id`
- Password: `PetpawAdmin#2026`

**Penting:** akun di atas hanya untuk uji coba lokal. Pada Vercel, akun admin pertama dibuat dari environment variable `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang Anda atur sendiri. Jangan menerbitkan aplikasi dengan kredensial demo.

## 3. Alur uji coba

**Pelanggan:** daftar → masuk → cari produk → tambah ke keranjang → checkout via WhatsApp. Untuk booking, pilih layanan, isi nama hewan, tanggal dan jam, lalu kirim. Tiket antrean akan muncul pada menu Akun saya → Booking & tiket.

**Admin:** masuk melalui footer → Admin → verifikasi booking → ubah status → perbarui pesanan → catat barang masuk/keluar → catat uang masuk/keluar → unduh laporan CSV atau cetak ke PDF.

Admin dapat memperbarui foto produk melalui menu Inventaris → Harga / foto → pilih Cancel pada prompt harga untuk mengunggah foto. Format gambar JPG/PNG/WebP, maksimal 1,5 MB per produk.

## 4. Isi katalog

Katalog berisi 23 baris produk mengikuti tabel pada PDF yang diberikan, termasuk dua baris rentang harga untuk sisir grooming dan litter box. Harga adalah angka perkiraan dari dokumen awal, bukan harga live. Obat hewan tidak dibuat sebagai rekomendasi produk karena dokumen menyatakan pemilihan dan dosis obat harus mengikuti dokter hewan.

Sebagian gambar produk dicocokkan dari foto publik berdasarkan nama produk. PDF sumber hanya berisi tabel teks produk, bukan foto katalog. Produk yang belum memiliki foto spesifik ditampilkan dengan placeholder dan dapat diganti admin melalui unggah foto. Untuk penggunaan bisnis, gunakan foto produk milik toko/supplier atau foto yang telah memperoleh izin penggunaan. Lihat `IMAGE-SOURCES.md` untuk daftar sumber foto eksternal.

## 5. Integrasi opsional

Salin `.env.example` menjadi `.env`. Pada Node.js 20.6+ atau 22, jalankan dengan:

```bash
node --env-file=.env server.js
```

Biarkan nilai kosong jika hanya ingin mencoba demo lokal.

### WhatsApp Cloud API

- `WHATSAPP_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_API_VERSION`

Link konsultasi pelanggan telah diarahkan ke link WhatsApp yang diberikan pemilik: `https://wa.me/message/XWLGMJADSJGKL1`. Tanpa kredensial Cloud API, pelanggan tetap dapat membuka WhatsApp melalui link tersebut. Pengiriman template/notifikasi otomatis dari server membutuhkan akun WhatsApp Business Platform yang sudah diverifikasi dan konfigurasi template/persetujuan pesan sesuai ketentuan Meta.

### Pembayaran Midtrans

- `MIDTRANS_SERVER_KEY`
- `MIDTRANS_IS_PRODUCTION=false` untuk sandbox atau `true` untuk produksi.
- Set URL notifikasi Midtrans ke `https://domain-anda/api/webhooks/midtrans` setelah deployment HTTPS.

Endpoint Snap backend disediakan. Pembayaran tidak aktif sebelum server key dan konfigurasi akun Midtrans diisi. Uji dulu dengan sandbox; jangan memasukkan secret key ke kode frontend.

### Push notification

- Atur `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, dan `VAPID_SUBJECT`.
- Buat key dengan `npx web-push generate-vapid-keys`.
- Pengguna masuk ke Akun saya → Notifikasi → Aktifkan push, lalu pilih jenis pembaruan yang ingin diterima.

Tanpa VAPID, notifikasi browser hanya berjalan ketika aplikasi terbuka/masih aktif dan melakukan sinkronisasi berkala. Push background memerlukan HTTPS (kecuali localhost) serta VAPID yang valid.

### Cadangan cloud otomatis (S3-compatible)

Atur semua nilai `CLOUD_BACKUP_BUCKET`, `CLOUD_BACKUP_REGION`, `CLOUD_BACKUP_ACCESS_KEY`, `CLOUD_BACKUP_SECRET_KEY`; `CLOUD_BACKUP_ENDPOINT` bersifat opsional untuk layanan S3-compatible. Mode lokal membuat backup file harian. Mode Vercel menyimpan snapshot ke tabel `petpaw_backups` di Supabase, atau ke bucket S3-compatible bila kredensial tersedia.

## 6. Lokasi antar jemput

Alamat antar jemput dan pengantaran divalidasi agar mencantumkan **Samarinda**. Dashboard admin menampilkan peta area Samarinda dan tautan Google Maps Directions menuju alamat pelanggan. Ini pembatasan berbasis alamat yang diketik, bukan geofence GPS; admin tetap perlu memeriksa alamat dan cakupan layanan sebelum menyetujui rute.

## 7. Data CSV

- `data/katalog_produk.csv` — 23 baris katalog dari PDF.
- `data/penyedia_layanan.csv` — contoh data profil penyedia.
- `data/riwayat_transaksi.csv` — header untuk pencatatan transaksi; data transaksi nyata akan muncul setelah digunakan dan dapat diunduh dari dashboard.

Dashboard admin juga memiliki endpoint ekspor CSV dan tombol laporan bulanan yang dapat disimpan sebagai PDF melalui dialog cetak browser (**Save as PDF**).

## 8. Batasan demo dan hardening produksi

- Sinkronisasi multi-perangkat berjalan melalui satu server bersama dengan polling berkala sekitar 5 detik; bukan WebSocket.
- Chat privat dipisah per akun pelanggan. Admin harus memilih thread pelanggan di inbox sebelum membalas; percakapan tidak dicampur ke thread umum. Pesan disimpan di database server.
- Password di-hash dengan scrypt dan endpoint admin memerlukan sesi admin. Untuk produksi, wajib gunakan HTTPS, cookie `Secure`, secret acak, database terkelola dengan backup/restore teruji, rate limiting, audit log, proteksi CSRF yang sesuai, validasi lebih ketat, dan pemantauan.
- **Enkripsi end-to-end belum diterapkan.** HTTPS dapat mengenkripsi data saat transit, dan storage dapat dienkripsi saat tersimpan, tetapi itu tidak sama dengan E2EE. E2EE membutuhkan desain pertukaran kunci pengguna-penyedia, pemulihan akun, dan pengelolaan kunci yang benar sebelum data sensitif dikirim.
- Penyimpanan Vercel saat ini menggunakan satu dokumen JSONB dalam satu baris Supabase agar cocok dengan MVP yang sudah ada. Ini bukan skema transaksi relasional untuk trafik tinggi atau operasi bersamaan dalam jumlah besar.
- Multi-bahasa pada build ini baru mencakup label navigasi utama; penerjemahan seluruh konten dapat diperluas.
- Peta memakai Google Maps URL/embed; pembatasan area di server masih berdasarkan teks alamat yang mengandung kata “Samarinda”. Untuk validasi radius yang akurat, tambahkan Places/Geocoding API dan koordinat batas layanan.
- Ulasan dan peringkat tersedia. Ulasan pelanggan dapat ditambahkan setelah login; penyedia layanan dapat dipilih opsional dan nilai rata-rata penyedia diperbarui dari ulasan tersebut. Booking memvalidasi waktu, jam operasional 08.00–20.00 WITA, dan benturan waktu grooming di server. Pesanan memeriksa stok yang tersedia setelah memperhitungkan pesanan belum dibayar; stok disesuaikan saat pembayaran tercatat, dan transaksi pembayaran dijaga agar tidak tercatat dua kali.

## 9. Deploy ke Vercel

Lihat **`DEPLOY_VERCEL.md`** untuk langkah lengkap menyiapkan Supabase, mengisi Environment Variables, menghubungkan GitHub, mengatur build, dan menerbitkan aplikasi di Vercel.

## 10. Struktur proyek

```text
petpaw/
├── index.html
├── styles.css
├── app.js
├── server.js
├── api/
│   └── [...path].js
├── vercel.json
├── supabase-schema.sql
├── DEPLOY_VERCEL.md
├── sw.js
├── manifest.webmanifest
├── .env.example
├── assets/
│   └── petpaw-mark.svg
└── data/
    ├── katalog_produk.csv
    ├── penyedia_layanan.csv
    └── riwayat_transaksi.csv
```
