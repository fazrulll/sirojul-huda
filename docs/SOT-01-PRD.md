# SOT-01 PRD dan Cakupan (v0.1)
Sumber kebenaran fitur. Kode fitur (Mx-yy) dipakai di UI, commit, dan tugas agen.

**Produk:** SIMODUL, sistem informasi penyimpanan modul ajar dan administrasi guru MI Sirojul Huda.
**Aktor:** Operator (TU), Kepala Madrasah, Guru, Sistem.
**Fase 1:** front-end saja, data dummy, tanpa backend.

## Peta modul, rute, dan status fase 1
| Modul | Rute | Fitur | Status fase 1 |
|---|---|---|---|
| M1 Login dan Hak Akses | login, /profil | M1-01..08 | Interaktif: 01, 02, 03, 04, 07 (lupa sandi), 08. Tabel dummy: 05, 06 |
| M2 Dasbor | / | M2-01..07 | ✅ Interaktif semua (per peran). M2-06 notifikasi dinamis, M2-07 widget kalender visual |
| M3 Modul Ajar | /modul | M3-01..09 | ✅ Interaktif: 01, 03 (hapus draft + edit metadata + ganti file), 04, 05 (modal pratinjau dokumen), 06, 07, 08. Butuh backend: 02, 09 |
| M4 Guru dan Mapel | /guru, /jadwal, /mapel | M4-01..08 | ✅ CRUD lokal (tambah, edit, hapus via modal). M4-08 CRUD mata pelajaran |
| M5 Pembelajaran | /siswa, /jurnal, /nilai, /kalender | M5-01..08 | ✅ CRUD lokal. Nilai akhir = 20% harian + 20% tugas + 30% UTS + 30% UAS |
| M6 Monitoring | /monitoring | M6-01..07 | ✅ Interaktif: 01, 02, 03, 04 (kelengkapan), 05 (grafik progres), 06 (rekap monitoring jurnal), 07 (riwayat persetujuan) |
| M7 Sistem | /sistem (tab: Pengguna, Madrasah, Backup, Log) | M7-01..06 | ✅ Tab view. Pengguna CRUD lokal. Madrasah/backup/log tabel dummy. 04 dan 05 butuh backend |
| M8 Laporan | /laporan | M8-01..05 | ✅ Interaktif: Cetak rekapitulasi modul, guru, jurnal, dan leger nilai dengan kop resmi madrasah (print-friendly view) |

## Aturan bisnis
- Status modul: Draft, Diajukan, Disetujui, Revisi. Alur: Draft ke Diajukan; Diajukan ke Disetujui atau Revisi; Revisi ke Diajukan.
- Catatan revisi wajib diisi saat Kepala meminta revisi.
- File modul: PDF, DOCX, PPTX, maksimal 10 MB.
- Login gagal 5 kali mengunci akun. Sesi habis setelah 15 menit tanpa aktivitas.

## Di luar lingkup fase 1
Backend, database, penyimpanan file nyata, bcrypt, impor Excel, backup SQL.
