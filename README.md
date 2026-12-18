# SIMODUL — MI Sirojul Huda

Sistem Informasi Penyimpanan Modul Ajar dan Administrasi Guru MI Sirojul Huda berbasis **SOT-Driven Development** (dokumen acuan di `docs/SOT-01..04` dan `AGENTS.md`).

## Arsitektur & Stack
- **Frontend:** React 18, Vite 5, TailwindCSS 3, `react-router-dom` 6 (`src/services/api.js`)
- **Backend:** PHP 8.2 Native REST API dengan PDO (`api/health.php`, `api/bootstrap.php`, `api/auth.php`, `api/crud.php`, `api/upload.php`)
- **Database:** MySQL / MariaDB (`simodul_db`, 14 tabel relasional + hash sandi bcrypt)
- **Penyimpanan Berkas:** Folder lokal `uploads/` (PDF, DOCX, PPTX maks 10 MB)

## Cara Menjalankan (XAMPP Lokal)
1. Letakkan folder proyek ini di direktori `htdocs/sirojul-huda` milik XAMPP, lalu nyalakan **Apache** dan **MySQL**.
2. Buka `http://localhost/phpmyadmin`, kemudian impor file `database/simodul_mysql.sql` untuk membuat database `simodul_db` beserta data awal (seed).
3. Verifikasi API PHP berjalan dengan membuka `http://localhost/sirojul-huda/api/health.php` (pastikan `"ready": true`).
4. Salin `.env.example` menjadi `.env` (opsional, default memakai proxy `/api`).
5. Jalankan frontend Vite:
   ```bash
   npm install
   npm run dev
   ```
6. Buka `http://localhost:5173`. Pastikan indikator pojok kiri bawah sidebar bertuliskan **MySQL Aktif**.

## Akun Demo (Sandi: `123456`)
| Peran | Username | Email |
|---|---|---|
| Operator TU | `rizal.hakim` | `rizal.hakim@sirojulhuda.sch.id` |
| Kepala Madrasah | `ahmad.fauzi` | `ahmad.fauzi@sirojulhuda.sch.id` |
| Guru PAI | `siti.aminah` | `siti.aminah@sirojulhuda.sch.id` |
| Guru Matematika | `budi.santoso` | `budi.santoso@sirojulhuda.sch.id` |
| Guru Bahasa Arab | `umi.kulsum` | `umi.kulsum@sirojulhuda.sch.id` |

## Dokumentasi SOT & API
- `docs/SOT-01-PRD.md` — Peta modul (`M1`–`M8`) & aturan bisnis
- `docs/SOT-02-ARSITEKTUR.md` — Struktur modular & matriks RBAC 3 aktor
- `docs/SOT-03-DESIGN.md` — Token desain & komponen antarmuka
- `docs/SOT-04-API.md` — Kontrak endpoint REST API PHP
- `AGENTS.md` — Kontrak pengerjaan berbasis SOT
