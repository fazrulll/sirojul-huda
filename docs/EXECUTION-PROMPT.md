# Prompt Eksekusi Awal (salin ke agen coding)
```
Baca AGENTS.md, lalu docs/SOT-01-PRD.md, SOT-02-ARSITEKTUR.md, SOT-03-DESIGN.md.

Tugas fase 1, kerjakan berurutan dan berhenti jika ada yang ambigu:
1. Jalankan `npm install` dan `npm run dev`. Perbaiki error build jika ada. Uji login tiga peran (operator, kepala, guru; sandi 123456), splash, timeout, dan kunci 5x gagal.
2. Verifikasi RBAC: setiap rute sesuai tabel SOT-02.
3. Lengkapi fitur "Belum" yang berstatus interaktif di SOT-01, urut: M3-03 (edit metadata dan ganti file), M6-04 dan M6-05 (kelengkapan dan grafik progres), M6-07 (riwayat persetujuan), M2-06 (notifikasi dinamis dari aksi).
4. Ubah halaman tabel M4 dan M5 menjadi CRUD lokal (form modal, state React) tanpa library baru.
5. Perbarui kolom "Status fase 1" di SOT-01.

Batasan: jangan menambah backend, library, atau fitur di luar SOT. Edit dengan diff kecil.
Laporan akhir maksimal 5 baris: perubahan, kode fitur, cara cek.
```
