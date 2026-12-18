# SOT-04 Kontrak REST API PHP (v0.1)
Basis URL lokal (XAMPP): `http://localhost/sirojul-huda/api` (diakses via proxy `/api` saat `npm run dev` atau `VITE_API_URL` di `.env`).

## Format Respon & Error
- Sukses: JSON (`200` / `201`).
- Error: `{ "error": "pesan", "code": "..." }`. Duplikat kunci unik MySQL (`1062`) mengembalikan HTTP `409` (`code: "23505"`). Database/tabel belum siap mengembalikan HTTP `503` (`code: "SETUP_NEEDED"`).

## Endpoint
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health.php` | Cek status PHP, koneksi MySQL `simodul_db`, dan jumlah tabel (`14/14`) |
| GET | `/bootstrap.php` | Mengambil seluruh 14 tabel (kolom `password_hash` disensor) |
| POST | `/auth.php?action=login` | Verifikasi `identifier` + `password` via `password_verify()`, blokir status `Nonaktif` (`403`) |
| POST | `/auth.php?action=forgot_reset` | Reset sandi mandiri (`newPassword` min 6 char), simpan bcrypt, catat log |
| POST | `/auth.php?action=change_password` | Ubah sandi mandiri (`oldPassword` wajib cocok bcrypt) |
| POST | `/upload.php` | Upload `multipart/form-data` (`file`), validasi PDF/DOCX/PPTX maks 10 MB ke `uploads/` |
| POST | `/crud.php?resource={tbl}` | Insert baris baru ke `{tbl}` (allowlist 14 tabel) |
| PATCH | `/crud.php?resource={tbl}&id={id}` | Update kolom baris `{id}` (`users` mendukung `resetPassword: true`) |
| PATCH | `/crud.php?resource=notifikasi&action=mark_read` | Tandai dibaca untuk array `ids` |
| DELETE | `/crud.php?resource={tbl}&id={id}` | Hapus baris `{id}` |

## Resource Allowlist (`crud.php`)
`madrasah`, `users`, `guru`, `siswa`, `mapel`, `modul_ajar`, `riwayat_modul`, `jadwal`, `jurnal`, `nilai`, `kalender`, `notifikasi`, `log_aktivitas`, `backup_log`.
