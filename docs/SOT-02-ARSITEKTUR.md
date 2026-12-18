# SOT-02 Arsitektur Full-Stack (v0.4)
**Stack:** React 18, Vite 5, TailwindCSS 3, react-router-dom 6, **PHP 8.2 Native REST API (PDO) + MySQL (`simodul_db` via XAMPP)** + penyimpanan berkas lokal (`uploads/`).

## Struktur Modular
```
api/                        Backend PHP 8.2 REST API (lihat docs/SOT-04-API.md)
  config.php                Koneksi PDO MySQL, CORS, helper JSON & validasi error 409
  health.php                Cek status koneksi PHP + MySQL (jumlah tabel 14/14)
  auth.php                  Login bcrypt, lupa kata sandi, ubah sandi mandiri
  bootstrap.php             Ambil seluruh 14 tabel untuk sinkronisasi awal frontend
  crud.php                  Endpoint CRUD allow-listed (POST/PATCH/DELETE) 14 tabel
  upload.php                Unggah berkas PDF/DOCX/PPTX (maks 10 MB) ke ../uploads/
database/simodul_mysql.sql  Skrip pembuatan database simodul_db, 14 tabel relasional, & seed bcrypt
uploads/                    Penyimpanan berkas modul ajar (eksekusi PHP dimatikan via .htaccess)
src/main.jsx                entry + BrowserRouter
src/App.jsx                 Splash, Login, Shell (sinkronisasi API PHP + session persistence)
src/services/api.js         Lapisan client REST API & Upload ke backend PHP (`VITE_API_URL` / proxy `/api`)
src/data.js                 Konfigurasi navigasi, WA kontak, skema tabel, & fallback data awal
src/components/common/      CommonUI.jsx, ActorProfileCard.jsx, ForgotPasswordModal.jsx
src/pages/guru/             DashboardGuru, NilaiGuru, JurnalGuru, JadwalGuru
src/pages/kepala/           DashboardKepala, MonitoringKepala, JurnalKepala, GuruKepala
src/pages/operator/         DashboardOperator, SistemOperator, SiswaOperator, GuruOperator, JadwalOperator
src/pages/shared/           ModulAjar, ProfilUser, KalenderAkademik, MapelPage, LaporanPage, GenericTable
```
## RBAC (sumber: `nav` di data.js, kolom ke-4)
| Rute | Operator | Kepala | Guru |
|---|---|---|---|
| /, /modul, /kalender, /profil, /mapel, /laporan | ya | ya | ya |
| /monitoring | ya | ya | - |
| /guru | ya | ya | - |
| /jadwal | ya | - | ya |
| /jurnal | - | ya | ya |
| /nilai | - | - | ya |
| /siswa, /sistem | ya | - | - |

Rute tanpa izin dialihkan ke `/`.

## Aturan
- Menambah halaman tabel baru: cukup tambah entri di `pages` dan `nav`, lalu daftarkan resource di allowlist `api/crud.php`.
- Proxy dev di `vite.config.js` meneruskan `/api` dan `/uploads` ke `http://localhost/sirojul-huda`. Untuk deploy cPanel/hosting lain, cukup isi `VITE_API_URL` di `.env`.
- Akun demo: `rizal.hakim`/`operator`, `ahmad.fauzi`/`kepala`, `siti.aminah`/`guru`, `budi.santoso`, `umi.kulsum`; sandi awal `123456` (disimpan bcrypt di MySQL).
- Seluruh operasi CRUD lintas 8 modul memakai PDO prepared statements ke MySQL secara real-time.
