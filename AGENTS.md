# AGENTS.md (Kontrak Agen)
Proyek: SIMODUL, MI Sirojul Huda. Fase aktif: **Fase 2 — Full-Stack PHP 8.2 REST API + MySQL (XAMPP) + Upload Lokal**.

## Wajib
1. Baca `docs/SOT-01..04` sebelum mengubah apa pun. SOT menang atas asumsi.
2. Kerjakan hanya fitur berkode Mx-yy di SOT-01. Jangan menambah fitur di luar SOT.
3. Stack tetap: React-Vite, TailwindCSS 3, react-router-dom, dan backend PHP 8.2 PDO REST API (`api/`) + MySQL (`simodul_db`) via `src/services/api.js`. Hijau dan putih, token di SOT-03.
4. Gunakan `src/services/api.js` untuk CRUD data & autentikasi bcrypt ke MySQL lokal XAMPP, dengan `src/data.js` sebagai fallback aman jika `database/simodul_mysql.sql` belum diimpor.
5. Ubah SOT lebih dulu jika perlu mengubah cakupan, lalu ubah kode.

## Hemat token
- Baca file yang relevan saja; edit dengan diff kecil, bukan menulis ulang file.
- Jangan ulang isi SOT di jawaban. Rujuk dengan kode fitur.
- Laporan akhir maksimal 5 baris: yang berubah, kode fitur, cara cek.

## Selesai jika
- `npm run build` dan `php -l api/*.php` berhasil, tanpa error konsol.
- RBAC sesuai SOT-02, tiga peran dicoba.
- Status fitur di SOT-01 diperbarui.
