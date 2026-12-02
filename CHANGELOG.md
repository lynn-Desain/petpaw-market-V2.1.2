# Catatan Perbaikan Petpaw 1.1.0

Tanggal: 2 Desember 2026

## Tampilan dan pengalaman pelanggan
- Formulir ulasan diperbaiki menjadi satu kolom vertikal dengan label yang jelas, jarak konsisten, kontrol selebar modal, dan textarea yang nyaman.
- Modal ulasan diberi struktur dialog yang aksesibel, label dan deskripsi yang terhubung, pilihan penyedia layanan opsional, dan styling mode gelap serta layar kecil.
- Checkout WhatsApp membuka tab pada saat interaksi pengguna dimulai agar lebih tahan terhadap pemblokir pop-up; bila tab baru tidak tersedia, alur menggunakan tab aktif.

## Booking dan antrean
- Validasi tanggal, waktu, nomor WhatsApp, jam operasional 08.00–20.00 WITA, dan alamat antar-jemput Samarinda diperiksa di server.
- Booking grooming memeriksa benturan durasi; perubahan jadwal oleh admin juga memeriksa waktu lampau dan benturan.
- Nomor tiket antrean dibuat berdasarkan nomor terbesar yang telah tersimpan agar tidak mengulang nomor.
- Status pembayaran booking ditampilkan di akun pelanggan dan dashboard admin. Pembayaran yang ditandai lunas tercatat sekali dalam pemasukan layanan.

## Pesanan, stok, dan keuangan
- Jumlah produk dengan ID yang sama diagregasi sebelum pemeriksaan stok untuk mencegah pengakalan batas stok melalui baris ganda.
- Stok yang telah direservasi pesanan belum lunas dilindungi dari penjualan keluar manual maupun perubahan stok yang terlalu rendah.
- Saat order dilunasi, sistem mengurangi stok, mencatat barang keluar, dan memasukkan pemasukan satu kali.
- Perubahan status pembayaran berulang tidak menggandakan pencatatan transaksi atau pengurangan stok.
- Status lunas tidak dapat diubah kembali ke belum dibayar melalui endpoint admin biasa; pengembalian dana harus dicatat sebagai proses terpisah.

## Chat, ulasan, dan penyedia
- Balasan admin dikirim ke thread pelanggan yang sedang dipilih, bukan thread umum.
- Thread chat pelanggan dipisah per akun dan pelanggan tidak dapat membaca thread pelanggan lain.
- Rata-rata peringkat penyedia menghitung rating awal yang sudah ada bersama ulasan baru, bukan menghapus hitungan sebelumnya.
- Ulasan memvalidasi layanan, teks 5–1.000 karakter, rating 1–5, dan penyedia yang dipilih.

## Validasi dan integrasi
- Link WhatsApp dibatasi ke HTTPS `wa.me`; nomor telepon Indonesia dinormalisasi ke format internasional untuk Cloud API.
- Foto produk hanya menerima HTTPS atau data URI PNG/JPEG/WebP dengan batas ukuran.
- Tanggal transaksi laporan menggunakan zona waktu Asia/Makassar.
- Pemeriksaan sintaks Node.js dan pengujian API terisolasi: 40 skenario lulus.

## Batasan yang masih memerlukan kredensial dan hardening produksi
- WhatsApp Cloud API, Midtrans, VAPID push notification, dan backup cloud S3 harus diaktifkan memakai kredensial akun pemilik.
- Pembayaran booking masih dicatat manual oleh admin; jalur pembayaran otomatis yang tersedia baru untuk order produk melalui Midtrans.
- Validasi area antar-jemput Samarinda masih mengandalkan teks alamat; belum menggunakan geofence/koordinat.
- Sinkronisasi lintas perangkat menggunakan polling berkala, belum WebSocket.
- Enkripsi end-to-end belum tersedia. Sebelum produksi, gunakan HTTPS, secret acak, database terkelola, rate limiting, perlindungan CSRF, audit log, dan proses backup/restore yang teruji.

## 1.2.0 — 2 Desember 2026 — Vercel deployment

- Memisahkan frontend ke output statis `public/` melalui `npm run build`.
- Menambahkan fungsi catch-all Node.js untuk endpoint `/api/*`.
- Mengganti sesi dalam-memory menjadi cookie sesi HMAC yang tetap dapat diverifikasi lintas invokasi serverless.
- Menambahkan penyimpanan persisten Supabase REST untuk database aplikasi; mode Vercel tidak membaca/menulis `data/db.json`.
- Menambahkan skema SQL untuk state dan snapshot backup Supabase.
- Menambahkan endpoint `/api/cron` yang dilindungi `CRON_SECRET`, konfigurasi Vercel Cron harian, dan dukungan backup S3-compatible.
- Menambahkan security headers, `.vercelignore`, file contoh environment variable, pemeriksaan build, smoke test serverless, dan panduan `DEPLOY_VERCEL.md`.
- Menghapus ketergantungan pada sesi memori proses dan filesystem function yang tidak persisten saat dihosting Vercel.
