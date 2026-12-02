# Deploy Petpaw ke Vercel

Paket ini sudah disiapkan untuk Vercel: frontend dibangun sebagai file statis, endpoint `/api/*` dijalankan sebagai Node.js Function, sesi login ditandatangani (tidak lagi disimpan di memori proses), dan data disimpan di Supabase agar tidak hilang saat Function berhenti.

> **Penting untuk data produksi:** Vercel Functions memiliki filesystem read-only; folder `/tmp` pun hanya sementara dan tidak dapat dipakai sebagai database persisten. Karena itu, mode Vercel wajib memakai Supabase. Lihat dokumentasi resmi Vercel tentang [filesystem Functions](https://vercel.com/docs/functions/runtimes#file-system-support).

## A. Siapkan database Supabase

1. Buat project di [Supabase](https://supabase.com/dashboard).
2. Buka **SQL Editor → New query**.
3. Salin seluruh isi file `supabase-schema.sql`, jalankan (**Run**).
4. Buka **Project Settings → API / Data API**.
5. Salin **Project URL** dan **service_role / secret key**. Simpan key ini sebagai rahasia; jangan pernah menaruhnya di `app.js`, `index.html`, atau variabel `NEXT_PUBLIC_*`.

Petpaw memakai Supabase Data REST API untuk membaca/menyimpan state aplikasi pada tabel privat `petpaw_state`, dan `petpaw_backups` untuk snapshot backup. Supabase menyediakan REST API otomatis untuk tabel database: [Supabase Data REST API](https://supabase.com/docs/guides/api).

## B. Masukkan proyek ke GitHub

1. Ekstrak `Petpaw_Vercel.zip` ke komputer.
2. Buat repository GitHub baru. Gunakan repository **Private** untuk menjaga file konfigurasi proyek.
3. Unggah isi folder hasil ekstrak ke root repository. Jangan unggah `.env`, `node_modules`, `data/db.json`, atau file backup lokal.

Alternatif menggunakan Vercel CLI dari folder proyek:

```bash
npm install
npm run build
npx vercel login
npx vercel
npx vercel --prod
```

## C. Import ke Vercel

1. Buka [Vercel Dashboard](https://vercel.com/dashboard) → **Add New → Project**.
2. Import repository GitHub Petpaw.
3. Framework Preset: **Other**.
4. Build Command: `npm run build`.
5. Output Directory: `public`.
6. Install Command: `npm install`.
7. Tambahkan Environment Variables berikut di **Project → Settings → Environment Variables**. Pilih Production (dan Preview bila perlu).

| Variable | Isi |
|---|---|
| `SUPABASE_URL` | Project URL dari Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key Supabase |
| `SESSION_SECRET` | Secret acak minimal 32 karakter |
| `ADMIN_EMAIL` | Email admin pertama, contoh `admin@petpaw.id` |
| `ADMIN_PASSWORD` | Password admin awal minimal 12 karakter |
| `CRON_SECRET` | Secret acak lain untuk endpoint scheduler |

Gunakan password dan secret berbeda, panjang, dan unik. Jangan menyalin contoh rahasia dari dokumentasi ini sebagai secret produksi.

8. Klik **Deploy**.
9. Setelah deploy selesai, buka `https://nama-proyek.vercel.app/api/health`. Hasil normal: JSON dengan `"ok": true`.
10. Buka halaman utama, lalu masuk menu Admin menggunakan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang Anda simpan di Vercel. Pelanggan dapat membuat akun melalui formulir Daftar.

Pada akses API pertama, jika tabel `petpaw_state` masih kosong, server membuat data awal dan akun admin berdasarkan dua environment variable admin di atas. Setelah database terisi, perubahan selanjutnya tidak mengulang proses seed.

## D. Hubungkan domain dan integrasi

- Domain: **Project → Settings → Domains**. Ikuti petunjuk DNS Vercel.
- Midtrans: isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_IS_PRODUCTION`; set notifikasi Midtrans ke `https://domain-anda/api/webhooks/midtrans`.
- WhatsApp Cloud API: isi `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, dan `WHATSAPP_API_VERSION`. Link konsultasi `wa.me` tetap tersedia tanpa Cloud API.
- Push notification: isi `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
- Backup: tanpa konfigurasi S3, snapshot backup otomatis disimpan di tabel `petpaw_backups` di Supabase. Untuk salinan terpisah dari database utama, isi kelima `CLOUD_BACKUP_*` sesuai layanan S3-compatible.

## E. Scheduler dan paket Vercel

Konfigurasi default `vercel.json` menjalankan `/api/cron` setiap hari pukul **07.00 WITA** (23.00 UTC hari sebelumnya). Endpoint dilindungi `CRON_SECRET` dan memeriksa pengingat janji temu serta backup harian.

Jadwal harian dipilih agar kompatibel dengan cadence Cron Hobby yang dibatasi sekali per hari. Untuk pengingat lebih sering, pada paket yang mendukung jadwal per jam, ubah ekspresi cron di `vercel.json` menjadi:

```json
"schedule": "0 * * * *"
```

Vercel Hobby diperuntukkan untuk penggunaan personal/non-komersial. Karena Petpaw ditujukan untuk operasional petshop, gunakan Vercel Pro atau Enterprise saat dipakai untuk bisnis nyata/komersial. Periksa [ketentuan Hobby Vercel](https://vercel.com/legal/terms) sebelum memilih paket.

## F. Tes setelah deploy

- `GET /api/health` → `200` dan `ok: true`.
- `GET /api/state` → katalog dan layanan tampil.
- Login admin → dashboard admin terbuka.
- Daftar akun pelanggan → pelanggan dapat login.
- Buat booking uji → tiket antrean muncul.
- Buat pesanan uji → pesanan masuk ke dashboard admin.
- Verifikasi status pembayaran/booking → riwayat tersimpan setelah halaman dimuat ulang.
- Buka `Project → Logs` pada Vercel bila API menampilkan `503`.

## Batasan teknis yang perlu diketahui

- Untuk kompatibilitas cepat dengan aplikasi lama, data bisnis disimpan sebagai satu dokumen JSONB dalam satu baris Supabase. Ini cocok untuk MVP satu toko dan trafik rendah; bukan rancangan transaksi relasional untuk beban bersamaan yang tinggi. Untuk volume pesanan besar, pindahkan pengguna, produk, booking, order, transaksi, chat, dan inventaris ke tabel relasional terpisah dengan transaksi database.
- Data lokal yang tersimpan di `data/db.json` pada komputer tidak ikut terunggah (file itu sengaja dikecualikan). Untuk migrasi data yang sudah nyata, ekspor dan impor snapshot secara terencana sebelum membuka situs ke pelanggan.
- Vercel menjalankan satu Function untuk API; WebSocket tidak tersedia sebagai server yang terus hidup. Chat dan status memakai sinkronisasi berkala yang sudah ada.
- Enkripsi end-to-end aplikasi belum diterapkan. HTTPS dan penyimpanan terenkripsi tidak sama dengan E2EE.
- Deployment file belum otomatis dibuat di akun Vercel Anda. Import repository / login CLI dan pengisian rahasia tetap harus dilakukan oleh pemilik akun.
