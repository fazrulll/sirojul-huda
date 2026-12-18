# SOT-03 Desain (v0.7)
**Arah:** Admin panel bersih dan fungsional, hijau-putih dengan aksen slate, logo resmi madrasah (`public/logo.png`) dan foto gedung sekolah (`public/sekolah.jpg`) terintegrasi responsif (layar terbelah penuh pada laptop dan spanduk foto di atas lembar formulir putih pada ponsel), tanpa kartu mengambang di atas foto dan tanpa efek glass/blur, sudut membulat ringan (`rounded-lg`). Kesan rapi buatan sendiri, bukan template.

## Token
| Nama | Nilai |
|---|---|
| brand-900 | #064e3b (sidebar, splash, panel institusi) |
| brand-700 | #047857 (angka, judul, aksen) |
| brand-600 | #059669 (tombol utama) |
| brand-500 | #10b981 (aksen, grafik) |
| brand-50 | #ecfdf5 (hover, chip) |
| Latar | foto sekolah bergradien hijau tua di sisi showcase & putih solid `bg-white` di sisi form (portal masuk), slate-50 (dasbor), kartu putih solid (`bg-white`) |
| Font | Plus Jakarta Sans |

Status: Draft abu-abu, Diajukan kuning, Disetujui hijau, Revisi merah.

## Komponen
Splash (latar hijau solid, logo madrasah statis, progress 1.5 detik), Login layar terbelah responsif (panel kiri foto gedung sekolah bergradien & identitas madrasah pada desktop / spanduk foto atas ringkas pada ponsel; panel kanan putih solid berisi header ringkas `SIMODUL`, formulir masuk berikon tampilkan sandi, serta footer ringkas), Sidebar hijau solid berlogo dengan garis aktif kiri, Topbar putih dengan info madrasah dan lonceng notifikasi, kartu sambutan aktor ringkas pada dasbor dengan tautan cepat ke `/profil`, Kop Surat berlogo pada Laporan, kartu `.card` (solid) & `.card-stat` beraksen garis kiri selaras warna metrik, tabel, badge status, modal, tombol `.btn`.

## Aturan
- Teks antarmuka bahasa Indonesia, kalimat biasa, tombol berupa kata kerja ("Unggah modul").
- Tombol mengambang WhatsApp (M2-08) tampil di pojok kanan bawah untuk bantuan teknis dan konfirmasi modul ajar.
- Label kode fitur (M3-01 dst.) disembunyikan dari UI agar tampilan bersih untuk pengguna akhir.
- Responsif sampai mobile; sidebar menjadi drawer. Animasi hanya di splash; hormati reduced motion.
