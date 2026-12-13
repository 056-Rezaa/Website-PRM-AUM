# Website AUM Muhammadiyah — Masjid Al Mujahidin Ketaon

Tugas 2 — Pemrograman Web berbasis Framework (TIF1336): Membangun Website PRM/AUM dengan arsitektur terpisah menggunakan **Django REST Framework (DRF)** dan **Vite + React**.

---

## Identitas Mahasiswa

| No | Nama Lengkap | NIM | Peran Utama |
|---|---|---|---|
| 1 | **Reza Dimas Putra** | `L200240056` | Frontend Development, UI/UX, Integrasi API, & Konfigurasi Domain |
| 2 | **Akmal Zaidan Zidna Azizi** | `L200240019` | Backend Development (Django + DRF), Database, Autentikasi JWT, & Deployment API |

---

## Tabel Kontribusi Anggota

| Komponen / Modul | Penanggung Jawab | Rincian Kontribusi |
|---|---|---|
| **Backend & REST API (`backend/`)** | Akmal Zaidan Zidna Azizi | Perancangan model data Django, serializer & validasi DRF, endpoint publik & `/api/kelola/`, autentikasi JWT (`simplejwt`), throttling, dokumentasi Swagger (`drf-spectacular`), `seed_data`, dan unit testing (`APITestCase`). |
| **Frontend SPA (`frontend/`)** | Reza Dimas Putra | Pengembangan antarmuka publik (`/`, `/profil`, `/layanan`, `/berita`, `/agenda`, `/kontak`, `/404`), dashboard pengurus (`/masuk`, `/kelola`), manajemen state & JWT di browser, form upload gambar, dan responsivitas mobile. |
| **Database & Storage** | Akmal Zaidan Zidna Azizi | Konfigurasi PostgreSQL dan Object Storage (S3-compatible) pada Supabase untuk penyimpanan data serta media permanen. |
| **Docker & Deployment** | Reza Dimas Putra & Akmal Zaidan Zidna Azizi | Penyusunan `Dockerfile` & `compose.yaml`, deployment frontend dan backend ke Vercel, serta konfigurasi custom domain `rezadp.my.id`. |

---

## Objek AUM yang Dipilih

- **Nama:** Masjid Al Mujahidin Ketaon
- **Jenis:** AUM Lainnya (Masjid & Pusat Dakwah)
- **Wilayah:** Desa Ketaon, Kecamatan Banyudono, Kabupaten Boyolali, Jawa Tengah 57373
- **Organisasi Induk:** PCM Banyudono / PDM Boyolali
- **Pengurus / Narasumber Izin Data:** *(Isi nama pengurus jika ada izin langsung, atau tulis: "Menggunakan data publik resmi dari website & sekretariat Masjid Al Mujahidin Ketaon")*

### Tabel Sumber Data

| Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil, Sambutan, Dasar Pemikiran, Maksud & Tujuan | https://masjidalmujahidinketaon.com/sambutan/, `/dasar-pemikiran/`, `/maksud-dan-tujuan/` | 1 Desember 2026 |
| Susunan Pengurus / Panitia Pembangunan | https://masjidalmujahidinketaon.com/susunan-panitia/ | 1 Desember 2026 |
| Layanan / Program (Pengajian, TPA, ZIS, Ekonomi Umat) | https://masjidalmujahidinketaon.com/ dan `/nama-program/` | 1 Desember 2026 |
| Estimasi Dana Renovasi & Rekening Bank Jateng Syariah | https://masjidalmujahidinketaon.com/estimasi-dana/ & `/rekening-bank/` | 1 Desember 2026 |
| Berita & Pengumuman (8 artikel) | https://masjidalmujahidinketaon.com/category/news/ | 1 Desember 2026 |
| Kontak Resmi Sekretariat | https://masjidalmujahidinketaon.com/kontak/ | 1 Desember 2026 |
| Jadwal Adzan & Shalat Harian (Boyolali/Banyudono) | Kemenag RI via Aladhan API (`method=20`) dengan fallback lokal | 1 Desember 2026 |
| Logo Muhammadiyah | Wikimedia Commons (`File:Muhammadiyah.svg`, lisensi CC BY-SA 4.0) | 1 Desember 2026 |

> **Catatan Privasi & Atribusi:** Tidak ada nomor HP pribadi, alamat rumah pengurus, maupun foto anak/santri yang menampilkan wajah secara langsung. Kontak menggunakan nomor resmi sekretariat masjid (`08161351040`). Logo Muhammadiyah menggunakan aset resmi dari Wikimedia Commons tanpa diubah sesuai ketentuan lisensi CC BY-SA 4.0.

---

## Arsitektur Sistem

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        Browser Pengguna                              │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ HTTPS
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Frontend (Vite + React SPA)                                         │
│  Platform : Vercel                                                   │
│  Domain   : https://www.rezadp.my.id                                 │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ REST API (JSON + Bearer JWT)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Backend API (Django 6.x + Django REST Framework)                    │
│  Platform : Vercel (Serverless Python)                               │
│  Domain   : https://website-prm-aum.vercel.app                       │
└───────────────┬──────────────────────────────────┬───────────────────┘
                │ PostgreSQL (SSL)                 │ S3 Protocol
                ▼                                  ▼
┌───────────────────────────────┐  ┌───────────────────────────────────┐
│  Database Produksi            │  │  Object Storage (Media Unggahan)  │
│  Platform : Supabase          │  │  Platform : Supabase Storage      │
│  Engine   : PostgreSQL        │  │  Bucket   : media / public        │
└───────────────────────────────┘  └───────────────────────────────────┘
```

*(Catatan: Backend juga terhubung ke Aladhan API untuk jadwal shalat harian Boyolali dengan mekanisme cache 6 jam dan fallback lokal).*

---

## URL Produksi & Pemilihan Platform

### Daftar URL Produksi
- **Frontend (Domain Kustom):** https://www.rezadp.my.id
- **Backend REST API:** https://website-prm-aum.vercel.app/api/
- **Dokumentasi API (Swagger UI):** https://website-prm-aum.vercel.app/api/docs/
- **OpenAPI Schema:** https://website-prm-aum.vercel.app/api/schema/
- **Django Admin:** https://website-prm-aum.vercel.app/admin/

### Alasan Pemilihan Platform
1. **Vercel (Frontend & Backend):** Mendukung deployment otomatis langsung dari monorepo GitHub (`frontend/` dan `backend/`), menyediakan sertifikat SSL/HTTPS gratis, CDN global yang cepat untuk aset statis Vite + React, serta mendukung runtime Python serverless untuk menjalankan aplikasi Django + DRF tanpa biaya server bulanan.
2. **Supabase (Database PostgreSQL & Object Storage):** Menyediakan database PostgreSQL terkelola (*managed database*) yang andal beserta layanan **Supabase Storage** yang kompatibel dengan protokol S3 (`django-storages`), sehingga file gambar berita/pengurus tetap tersimpan secara permanen meskipun serverless function di Vercel melakukan *redeploy* atau *cold start*.

---

## Informasi Domain & Konfigurasi DNS

- **Nama Domain:** `rezadp.my.id` (Subdomain aktif: `www.rezadp.my.id`)
- **Registrar:** *(Isi nama registrar tempat membeli domain, mis. Niagahoster / Rumahweb / Domainesia / IDCloudHost)*
- **Nameserver / Pengelola DNS:** *(Isi pengelola DNS, mis. DNS Registrar / Cloudflare / Vercel DNS)*

### Tabel Record DNS

| Tipe Record | Name / Host | Value / Target | TTL | Keterangan |
|---|---|---|---|---|
| `CNAME` | `www` | `cname.vercel-dns.com` | Auto / 3600 | Mengarahkan `www.rezadp.my.id` ke deployment Frontend Vercel |
| `A` / `ALIAS` | `@` *(opsional)* | `76.76.21.21` *(sesuaikan dengan dashboard Vercel)* | Auto / 3600 | Mengarahkan root domain `rezadp.my.id` ke Vercel |

*(Sesuaikan isi tabel DNS di atas jika Anda menambahkan record lain di dashboard registrar/DNS Anda).*

---

## Variabel Environment & Penyimpanan Token

### Daftar Variabel Environment
Konfigurasi lengkap tanpa nilai rahasia tersedia pada template [`backend/.env.example`](backend/.env.example) dan [`frontend/.env.example`](frontend/.env.example).

#### 1. Backend (`backend/.env` & Vercel Backend Environment Variables)
| Variabel | Keterangan |
|---|---|
| `SECRET_KEY` | Kunci rahasia kriptografi Django (wajib diisi nilai acak kuat di produksi) |
| `DEBUG` | `True` saat pengembangan lokal, wajib `False` di produksi |
| `ALLOWED_HOSTS` | Hostname yang diizinkan melayani Django, mis. `website-prm-aum.vercel.app,localhost,127.0.0.1` |
| `CSRF_TRUSTED_ORIGINS` | Origin tepercaya untuk CSRF Django Admin, mis. `https://www.rezadp.my.id,https://*.vercel.app` |
| `CORS_ALLOWED_ORIGINS` | Daftar domain frontend yang diizinkan mengakses API, mis. `https://www.rezadp.my.id,http://localhost:3000` |
| `DATABASE_URL` | Connection string PostgreSQL Supabase di produksi (kosongkan di lokal untuk menggunakan SQLite) |
| `AWS_ACCESS_KEY_ID` / `SUPABASE_S3_ACCESS_KEY` | Access key untuk koneksi S3 Supabase Storage *(sesuaikan nama variabel di `.env.example`)* |
| `AWS_SECRET_ACCESS_KEY` / `SUPABASE_S3_SECRET_KEY` | Secret key untuk koneksi S3 Supabase Storage |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket media di Supabase Storage |
| `AWS_S3_ENDPOINT_URL` | Endpoint S3 Supabase Storage |

#### 2. Frontend (`frontend/.env` & Vercel Frontend Environment Variables)
| Variabel | Keterangan |
|---|---|
| `VITE_API_URL` | Base URL backend API (lokal: `http://localhost:8000`, produksi: `https://website-prm-aum.vercel.app`) |

### Penyimpanan Token Autentikasi (JWT)
- **Lokasi Penyimpanan:** Token JWT disimpan di **`localStorage`** browser pada key `mujahidin_access_token` dan `mujahidin_refresh_token`, lalu dikirim pada setiap permintaan endpoint terproteksi melalui HTTP header `Authorization: Bearer <token>`.
- **Risiko Keamanan:** Penyimpanan di `localStorage` dapat dibaca oleh JavaScript yang berjalan pada origin yang sama, sehingga berisiko terhadap serangan **Cross-Site Scripting (XSS)** jika terdapat celah injeksi skrip. Untuk memitigasi risiko tersebut, seluruh input pengguna divalidasi di backend, React melakukan *auto-escaping* pada rendering DOM, dan masa berlaku *access token* dibatasi.
- **Penanganan Token Kedaluwarsa:** Masa berlaku *access token* dibatasi (2 jam). Apabila token kedaluwarsa dan API mengembalikan respons `401 Unauthorized` saat mengakses `/api/kelola/*`, frontend secara otomatis menghapus token dari `localStorage` dan mengarahkan pengguna kembali ke halaman `/masuk` untuk melakukan login ulang.

---

## Cara Menjalankan di Laptop (Pengembangan Lokal)

### 1. Backend (Django + DRF + `uv`)
Pastikan Python 3.12+ dan `uv` sudah terpasang:
```bash
cd backend
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver 8000
```
- API berjalan di: `http://localhost:8000/api/`
- Dokumentasi Swagger UI: `http://localhost:8000/api/docs/`

### 2. Frontend (Vite + React)
Pastikan Node.js versi LTS sudah terpasang:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev -- --port 3000
```
- Frontend berjalan di: `http://localhost:3000`

### 3. Menjalankan Pengujian Otomatis Backend
```bash
cd backend
uv run python manage.py test
```

---

## Cara Menjalankan dengan Docker

Pastikan Docker dan Docker Compose sudah berjalan, lalu jalankan perintah berikut dari root folder repositori:

```bash
docker compose up --build
```

Setelah seluruh container (`db`, `api`, dan `web`) berjalan sehat, jalankan perintah berikut di terminal baru untuk mengisi data awal dan membuat akun admin:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000/api/`
- **Swagger UI:** `http://localhost:8000/api/docs/`

---
