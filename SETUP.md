# Panduan setup DoksliVirall

## 1. Persiapan
- Node.js 20 atau lebih baru
- Project Supabase yang sudah dibuat
- Repository GitHub

## 2. Jalankan aplikasi publik
Masuk ke folder `apps/public`, lalu:
```bash
npm install
cp .env.example .env
npm run dev
```

Isi `.env` dengan:
- `VITE_SUPABASE_URL`: Project URL Supabase
- `VITE_SUPABASE_ANON_KEY`: Publishable key Supabase

## 3. Jalankan aplikasi admin
Masuk ke folder `apps/admin`, lalu:
```bash
npm install
cp .env.example .env
npm run dev
```
Gunakan URL dan publishable key Supabase yang sama.

## 4. Catatan penting
- Jangan pernah memasukkan `service_role` atau secret key ke frontend.
- Pastikan akun admin sudah dibuat di Supabase Authentication dan UID-nya sudah dimasukkan ke `public.admin_users`.
- Deploy `apps/public` dan `apps/admin` sebagai dua project Vercel terpisah.
- Set Root Directory masing-masing menjadi `apps/public` dan `apps/admin`.
- Isi Environment Variables pada masing-masing project Vercel dengan URL dan publishable key Supabase.

## 5. Fitur tahap awal
Aplikasi publik menampilkan tautan yang berstatus published.
Panel admin menyediakan login dan formulir tambah tautan sederhana.
