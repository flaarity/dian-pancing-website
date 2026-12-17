<div align="center">

# 🎣 Dian Pancing Solo

**Website e-commerce dan komunitas pemancing modern**

*Terpercaya Sejak 2015 · Jl. Slamet Riyadi No. 214, Surakarta, Jawa Tengah*

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

Dibangun sebagai proyek **Minor Project Information Systems** di Binus University

</div>

---

## 👥 Tim DataHolics

| Nama | NIM |
| --- | --- |
| Raden Ajeng Filia Lavina Alana Arsa | 2802560340 |
| Nathania Hasna Griselda | 2802467842 |
| Eveline Gracia | 2802442852 |
| Mechtildis Sevira | 2802409773 |
| Sherly Octaviani | 2802392993 |

---

## 📖 Tentang Proyek

**Dian Pancing Solo** adalah website e-commerce dan komunitas pemancing untuk toko pancing Dian Pancing Solo di Surakarta. Pengguna bisa berbelanja alat pancing dengan keranjang, voucher, dan checkout bertahap, membuat ulasan produk, serta bergabung di komunitas pemancing dengan feed, grup, dan chat. Website ini juga menyediakan rekomendasi produk berbasis AI, chatbot asisten "Fishiey", program affiliator dengan komisi berjenjang, dan panel admin untuk mengelola produk, pesanan, voucher, serta laporan.

---

## 📑 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Tech Stack](#-tech-stack)
- [Struktur Proyek](#-struktur-proyek)
- [Memulai di Lokal](#-memulai-di-lokal)
- [Akun Demo](#-akun-demo)
- [Deploy ke Vercel](#-deploy-ke-vercel)
- [Environment Variables](#-environment-variables)

---

## ✨ Fitur Utama

### 🛒 Belanja & Checkout
- Katalog produk dengan filter kategori, pencarian, dan urutan harga
- Detail produk dengan catatan kustom
- Keranjang per pelanggan
- Redeem voucher: diskon persen, nominal, dan potongan ongkir
- Checkout 3 langkah dengan simulasi pembayaran Virtual Account (webhook internal)
- Riwayat pesanan dan ulasan produk (khusus pesanan berstatus `Diterima`)

### 🐟 Komunitas Pemancing
- Feed ala X dengan infinite scroll, unggah foto, like, dan reply
- Buat grup komunitas baru tanpa approval
- Grup chat dengan polling otomatis setiap 4 detik

### 🤖 Rekomendasi AI (`/rekomendasi`)
- Kuesioner personalisasi yang dicocokkan dengan katalog
- Diproses AI server-side, dengan fallback rule-based otomatis bila `AI_API_KEY` kosong

### 💬 Chatbot Asisten "Fishiey"
- Asisten pemancing mengambang di pojok kanan bawah
- Terhubung ke katalog produk dan voucher aktif
- AI dengan fallback FAQ

### 🤝 Program Affiliator (`/affiliator`)
- Pendaftaran affiliator dan pembuatan tautan unik `/r/KODE`
- Pelacakan klik dan diskon untuk pembeli
- Komisi berjenjang: **5%**, **7%**, dan **10%** saat pembayaran berhasil

### 🛠️ Panel Admin (`/admin`)
- Dashboard ringkasan
- CRUD produk dan penambahan stok
- Pengelolaan status pesanan dan voucher
- Laporan tren pemesanan dan aktivitas transaksi AI, lengkap dengan ringkasan otomatis

---

## 🧰 Tech Stack

| Kategori | Teknologi |
| --- | --- |
| **Framework** | Next.js 16 (App Router) + TypeScript |
| **Styling** | Tailwind CSS + Plus Jakarta Sans |
| **Database & ORM** | PostgreSQL + Prisma 7 (`@prisma/adapter-pg`) |
| **Autentikasi** | Email & password (`bcryptjs`) + JWT cookie HttpOnly (`jose`) |
| **Media Storage** | Vercel Blob (dengan fallback placeholder lokal) |

---

## 📁 Struktur Proyek

```
DianPancingWeb/
├── prisma/            # Schema, migrasi, dan seed data
├── public/            # Aset statis (gambar, ikon)
├── src/
│   ├── app/           # Routing App Router (halaman & API)
│   ├── components/    # Komponen UI
│   ├── lib/           # Prisma client, auth, helper
│   └── generated/     # Output Prisma client
├── .env.example       # Template environment variables
└── next.config.ts
```

---

## 🚀 Memulai di Lokal

### 1. Instal dependensi

```bash
npm install
```

### 2. Siapkan environment variable

```bash
cp .env.example .env
```

Isi minimal `DATABASE_URL` dan `AUTH_SECRET`. Variabel `AI_API_KEY` dan `BLOB_READ_WRITE_TOKEN` bersifat opsional di lokal, karena sistem otomatis memakai fallback.

### 3. Jalankan database PostgreSQL (opsional, via Prisma Dev)

Jika belum punya PostgreSQL lokal:

```bash
npx prisma dev --name dianpancing --db-port 51214 --port 51213 --shadow-db-port 51215
```

Lalu atur `DATABASE_URL` di `.env`:

```
postgres://postgres:postgres@localhost:51214/template1?sslmode=disable
```

### 4. Migrasi, generate client, dan seed

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

### 5. Jalankan server pengembangan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### 6. Build produksi

```bash
npm run build
npm run start
```

---

## 🔐 Akun Demo

Akun berikut tersedia setelah proses seed:

| Peran | Nama | Email | Kata Sandi | Keterangan |
| --- | --- | --- | --- | --- |
| 🛡️ **ADMIN** | Dian Admin Solo | `admin@dianpancing.test` | `Admin123!` | Akses penuh ke `/admin` |
| 👤 **PELANGGAN** | Budi Santoso | `budi@dianpancing.test` | `Pelanggan123!` | Punya pesanan `Diterima` yang belum direview |
| 👤 **PELANGGAN** | Siti Rahmawati | `siti@dianpancing.test` | `Pelanggan123!` | Pelanggan demo |
| 👤 **PELANGGAN** | Agus Prasetyo | `agus@dianpancing.test` | `Pelanggan123!` | Pelanggan demo |
| 🤝 **AFFILIATOR** | Raka Wijaya | `raka@dianpancing.test` | `Pelanggan123!` | Affiliator aktif |

---

## ☁️ Deploy ke Vercel

### 1. Siapkan database PostgreSQL serverless
Buat database di **Neon** atau **Vercel Postgres** (tab *Storage* di proyek Vercel), lalu salin connection string ke `DATABASE_URL`.

### 2. Buat Vercel Blob store
Di dashboard proyek Vercel: **Storage → Create Database → Blob**, lalu hubungkan ke proyek. Token `BLOB_READ_WRITE_TOKEN` akan terisi otomatis.

### 3. Atur environment variables
Tambahkan di **Settings → Environment Variables** (lihat tabel di bawah).

### 4. Migrasi dan seed database produksi

```bash
npx prisma migrate deploy
npx prisma db seed
```

### 5. Deploy
Hubungkan repositori ke Vercel lalu klik **Deploy**, atau jalankan:

```bash
vercel --prod
```

> Build command default `npm run build` sudah menjalankan `prisma generate && next build`.

---

## 🔑 Environment Variables

| Variabel | Wajib | Keterangan |
| --- | :---: | --- |
| `DATABASE_URL` | ✅ | Connection string PostgreSQL (Neon / Vercel Postgres) |
| `AUTH_SECRET` | ✅ | String acak minimal 32 karakter untuk signing JWT |
| `AI_API_KEY` | ❌ | API key Gemini atau OpenAI (kosong = fallback rule-based) |
| `AI_MODEL` | ❌ | Contoh: `gemini-2.5-flash` atau `gpt-4o-mini` |
| `BLOB_READ_WRITE_TOKEN` | ❌ | Token Vercel Blob untuk unggah gambar |
| `PEXELS_API_KEY` | ❌ | Saran gambar produk otomatis di panel admin |

---

<div align="center">

Dibuat dengan ❤️ oleh **Tim DataHolics** untuk **Dian Pancing Solo**

</div>