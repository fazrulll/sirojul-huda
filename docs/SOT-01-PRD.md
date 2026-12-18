# SOT-01 PRD dan Cakupan (v0.2)
Sumber kebenaran fitur. Kode fitur (Mx-yy) dipakai di UI, commit, dan tugas agen.

**Produk:** SIMODUL, sistem informasi penyimpanan modul ajar dan administrasi guru MI Sirojul Huda.
**Aktor:** Operator (TU), Kepala Madrasah, Guru, Sistem.
**Fase 2 (Aktif):** Full-Stack PHP 8.2 REST API (PDO) + MySQL (`simodul_db` di XAMPP) + folder `uploads/`.

## Peta modul, rute, dan status fase 2
| Modul | Rute | Fitur | Status fase 2 (Backend PHP + MySQL) |
|---|---|---|---|
| M1 Login dan Hak Akses | login, /profil | M1-01..08 | ✅ Terhubung ke API PHP `api/auth.php` & tabel `users` MySQL (hash bcrypt, status Aktif/Nonaktif, reset/ubah sandi, foto profil `photo_url`) |
| M2 Dasbor | / | M2-01..08 | ✅ Terhubung ke data live MySQL via `api/bootstrap.php` (metrik, grafik modul, widget kalender, `notifikasi`, `log_aktivitas`) |
| M3 Modul Ajar | /modul | M3-01..09 | ✅ CRUD penuh tabel `modul_ajar` + unggah/unduh berkas ke folder `uploads/` via `api/upload.php` & PDF generator |
| M4 Guru dan Mapel | /guru, /jadwal, /mapel | M4-01..08 | ✅ CRUD penuh ke tabel `guru`, `mapel`, `jadwal` di MySQL (Guru mode lihat mapel & filter jadwal pribadi) |
| M5 Pembelajaran | /siswa, /jurnal, /nilai, /kalender | M5-01..08 | ✅ CRUD penuh ke tabel `siswa`, `jurnal`, `nilai` (`nilai_akhir` kolom generated MySQL), dan `kalender` |
| M6 Monitoring | /monitoring | M6-01..07 | ✅ Verifikasi Setujui/Revisi langsung PATCH `modul_ajar`, catat ke `riwayat_modul`, kirim `notifikasi` & `log_aktivitas` |
| M7 Sistem | /sistem (tab: Pengguna, Madrasah, Backup, Log) | M7-01..06 | ✅ CRUD `users` + reset sandi bcrypt, update `madrasah`, backup/restore JSON (`backup_log`), dan audit `log_aktivitas` |
| M8 Laporan | /laporan | M8-01..05 | ✅ Membaca seluruh data live MySQL untuk rekap modul, jurnal, leger nilai per siswa, guru, aktivitas sistem & cetak PDF |

## Aturan bisnis
- Status modul: Draft, Diajukan, Disetujui, Revisi. Alur: Draft ke Diajukan; Diajukan ke Disetujui atau Revisi; Revisi ke Diajukan.
- Catatan revisi wajib diisi saat Kepala meminta revisi.
- File modul: PDF, DOCX, PPTX, maksimal 10 MB.
- Login gagal 5 kali mengunci akun. Sesi habis setelah 15 menit tanpa aktivitas.
- Kata sandi pengguna disimpan menggunakan `password_hash()` (bcrypt) dan diverifikasi di server PHP (tidak pernah dikirim ke klien).

## Di luar lingkup fase 2
JWT/cookie sesi lintas domain, impor Excel, backup `.sql` otomatis dari UI, migrasi cloud hosting.
