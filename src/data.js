// Data dummy. Ganti dengan API pada fase backend (lihat docs/SOT-02).
const A=["operator","kepala","guru"];
export const users={
  operator:{name:"Rizal Hakim",role:"operator",label:"Operator TU"},
  kepala:{name:"H. Ahmad Fauzi, S.Pd.I",role:"kepala",label:"Kepala Madrasah"},
  guru:{name:"Siti Aminah, S.Pd",role:"guru",label:"Guru PAI"},
  budi:{name:"Budi Santoso, S.Pd",role:"guru",label:"Guru Matematika"},
  umi:{name:"Umi Kulsum, S.Pd.I",role:"guru",label:"Guru Bahasa Arab"}
};
export const nav=[["/","Dasbor","M2",A],["/modul","Modul Ajar","M3",A],["/monitoring","Verifikasi Modul","M6",["kepala","operator"]],["/mapel","Mata Pelajaran","M4",A],["/guru","Data Guru","M4",["operator","kepala"]],["/jadwal","Jadwal Mengajar","M4",["operator","guru"]],["/siswa","Data Siswa","M5",["operator"]],["/jurnal","Jurnal Mengajar","M5",["guru","kepala"]],["/nilai","Nilai","M5",["guru"]],["/kalender","Kalender Akademik","M5",A],["/laporan","Laporan Rekap","M8",A],["/sistem","Sistem","M7",["operator"]],["/profil","Profil dan Sandi","M1",A]];
export const modulesInit=[
{id:1,judul:"Fiqih: Thaharah",mapel:"Fiqih",kelas:"4",guru:"Siti Aminah, S.Pd",ta:"2026/2027",status:"Diajukan",file:"fiqih-thaharah.pdf",tujuan:"Ada",materi:"Ada",asesmen:"Ada"},
{id:2,judul:"Matematika: Pecahan",mapel:"Matematika",kelas:"5",guru:"Budi Santoso, S.Pd",ta:"2026/2027",status:"Disetujui",file:"matematika-pecahan.docx",tujuan:"Ada",materi:"Ada",asesmen:"Ada"},
{id:3,judul:"Akidah Akhlak: Jujur",mapel:"Akidah Akhlak",kelas:"3",guru:"Siti Aminah, S.Pd",ta:"2026/2027",status:"Draft",file:"akidah-jujur.pdf",tujuan:"Ada",materi:"Belum",asesmen:"Belum"},
{id:4,judul:"Bahasa Arab: Mufradat",mapel:"Bahasa Arab",kelas:"6",guru:"Umi Kulsum, S.Pd.I",ta:"2026/2027",status:"Revisi",catatan:"Lengkapi tujuan pembelajaran.",file:"bahasa-arab-mufradat.pptx",tujuan:"Belum",materi:"Ada",asesmen:"Ada"},
{id:5,judul:"IPAS: Ekosistem",mapel:"IPAS",kelas:"5",guru:"Budi Santoso, S.Pd",ta:"2026/2027",status:"Diajukan",file:"ipas-ekosistem.pdf",tujuan:"Ada",materi:"Ada",asesmen:"Belum"}];
// M6-07 Riwayat persetujuan
export const historyInit=[
{id:1,modulId:2,judul:"Matematika: Pecahan",aksi:"Disetujui",oleh:"H. Ahmad Fauzi, S.Pd.I",waktu:"30 Okt 2026 10:15",catatan:""},
{id:2,modulId:2,judul:"Matematika: Pecahan",aksi:"Diajukan",oleh:"Budi Santoso, S.Pd",waktu:"29 Okt 2026 14:00",catatan:""},
{id:3,modulId:4,judul:"Bahasa Arab: Mufradat",aksi:"Revisi",oleh:"H. Ahmad Fauzi, S.Pd.I",waktu:"28 Okt 2026 09:30",catatan:"Lengkapi tujuan pembelajaran."},
{id:4,modulId:4,judul:"Bahasa Arab: Mufradat",aksi:"Diajukan",oleh:"Umi Kulsum, S.Pd.I",waktu:"27 Okt 2026 08:00",catatan:""},
{id:5,modulId:1,judul:"Fiqih: Thaharah",aksi:"Diajukan",oleh:"Siti Aminah, S.Pd",waktu:"26 Okt 2026 11:20",catatan:""}];
export const notifsInit=[["Modul baru diajukan: Fiqih Thaharah",["kepala"]],["Modul Bahasa Arab perlu revisi",["guru"]],["Modul Matematika disetujui",["guru","operator"]]];
export const logs=[["siti","Ajukan modul","Modul Ajar","31 Okt 10:42","192.168.1.12"],["kepala","Setujui modul","Verifikasi","31 Okt 10:15","192.168.1.5"],["rizal","Tambah guru","Guru","31 Okt 09:30","192.168.1.2"]];
// CRUD-ready data for M4/M5
export const mapelInit=[
{id:1,kode:"FQH",nama:"Fiqih",kelompok:"PAI",tingkat:"Kelas 1-6",guru:"Siti Aminah, S.Pd"},
{id:2,kode:"AKH",nama:"Akidah Akhlak",kelompok:"PAI",tingkat:"Kelas 1-6",guru:"Siti Aminah, S.Pd"},
{id:3,kode:"ARB",nama:"Bahasa Arab",kelompok:"PAI",tingkat:"Kelas 1-6",guru:"Umi Kulsum, S.Pd.I"},
{id:4,kode:"MTK",nama:"Matematika",kelompok:"Umum",tingkat:"Kelas 1-6",guru:"Budi Santoso, S.Pd"},
{id:5,kode:"IPS",nama:"IPAS",kelompok:"Umum",tingkat:"Kelas 4-6",guru:"Budi Santoso, S.Pd"},
{id:6,kode:"IND",nama:"Bahasa Indonesia",kelompok:"Umum",tingkat:"Kelas 1-6",guru:"Siti Aminah, S.Pd"},
{id:7,kode:"SND",nama:"Bahasa Sunda",kelompok:"Muatan Lokal",tingkat:"Kelas 1-6",guru:"Umi Kulsum, S.Pd.I"}];
export const guruInit=[
{id:1,nuptk:"1234567",nama:"Siti Aminah, S.Pd",jabatan:"Guru Kelas",status:"PNS",mapel:"Fiqih, Akidah",aktif:"Aktif"},
{id:2,nuptk:"2345678",nama:"Budi Santoso, S.Pd",jabatan:"Guru Mapel",status:"GTY",mapel:"Matematika, IPAS",aktif:"Aktif"},
{id:3,nuptk:"3456789",nama:"Umi Kulsum, S.Pd.I",jabatan:"Guru Mapel",status:"GTT",mapel:"Bahasa Arab",aktif:"Nonaktif"}];
export const jadwalInit=[
{id:1,hari:"Senin",jam:"07.00-08.10",kelas:"4",mapel:"Fiqih",guru:"Siti Aminah"},
{id:2,hari:"Selasa",jam:"08.10-09.20",kelas:"5",mapel:"Matematika",guru:"Budi Santoso"},
{id:3,hari:"Rabu",jam:"09.40-10.50",kelas:"6",mapel:"Bahasa Arab",guru:"Umi Kulsum"}];
export const siswaInit=[
{id:1,nisn:"0112345678",nama:"Ahmad Zaki",lp:"L",kelas:"4"},
{id:2,nisn:"0112345679",nama:"Nur Aisyah",lp:"P",kelas:"4"},
{id:3,nisn:"0112345680",nama:"Fatimah Zahra",lp:"P",kelas:"5"}];
export const jurnalInit=[
{id:1,tanggal:"29 Okt 2026",kelas:"4",mapel:"Fiqih",materi:"Wudhu",hadir:"28/30"},
{id:2,tanggal:"28 Okt 2026",kelas:"5",mapel:"Matematika",materi:"Pecahan",hadir:"29/30"},
{id:3,tanggal:"27 Okt 2026",kelas:"3",mapel:"Akidah Akhlak",materi:"Jujur",hadir:"30/30"}];
export const nilaiInit=[
{id:1,siswa:"Ahmad Zaki",harian:80,tugas:85,uts:78,uas:82},
{id:2,siswa:"Nur Aisyah",harian:90,tugas:88,uts:85,uas:90},
{id:3,siswa:"Fatimah Zahra",harian:75,tugas:80,uts:70,uas:76}];
export const kalenderInit=[
{id:1,tanggal:"10 Nov 2026",agenda:"Hari Pahlawan",jenis:"Libur"},
{id:2,tanggal:"16 Nov 2026",agenda:"Rapat Evaluasi Guru",jenis:"Agenda"},
{id:3,tanggal:"25 Nov 2026",agenda:"Hari Guru Nasional",jenis:"Kegiatan"},
{id:4,tanggal:"7 Des 2026",agenda:"UAS Ganjil",jenis:"Ujian"},
{id:5,tanggal:"19 Des 2026",agenda:"Rapat Pleno Semester",jenis:"Agenda"},
{id:6,tanggal:"20 Des 2026",agenda:"Pembagian Rapor",jenis:"Agenda"},
{id:7,tanggal:"21 Des 2026",agenda:"Libur Semester Ganjil",jenis:"Libur"}];
export const penggunaInit=[
{id:1,username:"operator",nama:"Rizal Hakim",peran:"Operator",status:"Aktif"},
{id:2,username:"kepala",nama:"H. Ahmad Fauzi",peran:"Kepala",status:"Aktif"},
{id:3,username:"guru",nama:"Siti Aminah",peran:"Guru",status:"Aktif"}];
// Static table pages (read-only, no CRUD)
export const pages={
madrasah:{t:"Data Madrasah",f:["M7-02","M7-03"],b:"Edit",c:["Data","Isi"],r:[["Nama","MI Sirojul Huda"],["NPSN","60000000 (dummy)"],["Kepala","H. Ahmad Fauzi, S.Pd.I"],["Tahun ajaran","2026/2027 Ganjil"]]},
backup:{t:"Backup dan Restore",f:["M7-04","M7-05"],b:"Backup sekarang",c:["File","Ukuran","Waktu"],r:[["backup-2026-10-30.sql","2.4 MB","30 Okt 2026"],["backup-2026-10-23.sql","2.3 MB","23 Okt 2026"]]},
log:{t:"Log Aktivitas",f:["M7-06"],b:"Ekspor",c:["User","Aksi","Modul","Waktu","IP"],r:logs}};
// CRUD table configs (key → { title, featureCodes, columns (key+label), emptyRow })
export const crudConfig={
mapel:{t:"Mata Pelajaran",f:["M4-08"],cols:[["kode","Kode"],["nama","Nama Mapel"],["kelompok","Kelompok"],["tingkat","Tingkat"],["guru","Guru Pengampu"]],opts:{kelompok:["PAI","Umum","Muatan Lokal"],tingkat:["Semua Kelas","Kelas 1-3","Kelas 4-6","Kelas 1-6"]}},
guru:{t:"Data Guru",f:["M4-01","M4-02","M4-05","M4-06"],cols:[["nuptk","NUPTK"],["nama","Nama"],["jabatan","Jabatan"],["status","Status"],["mapel","Mapel"],["aktif","Aktif"]],opts:{jabatan:["Guru Kelas","Guru Mapel","Wakil Kepala"],status:["PNS","GTY","GTT","Honorer"],aktif:["Aktif","Nonaktif"]}},
jadwal:{t:"Jadwal Mengajar",f:["M4-03","M4-04"],cols:[["hari","Hari"],["jam","Jam"],["kelas","Kelas"],["mapel","Mapel"],["guru","Guru"]],opts:{hari:["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"]}},
siswa:{t:"Data Siswa",f:["M5-02","M5-03","M5-04"],cols:[["nisn","NISN"],["nama","Nama"],["lp","L/P"],["kelas","Kelas"]],opts:{lp:["L","P"],kelas:["1","2","3","4","5","6"]}},
jurnal:{t:"Jurnal Mengajar",f:["M5-01","M6-06"],cols:[["tanggal","Tanggal"],["kelas","Kelas"],["mapel","Mapel"],["materi","Materi"],["hadir","Hadir"]],opts:{}},
nilai:{t:"Input dan Rekap Nilai",f:["M5-05","M5-06"],cols:[["siswa","Siswa"],["harian","Harian"],["tugas","Tugas"],["uts","UTS"],["uas","UAS"]],opts:{}},
kalender:{t:"Kalender Akademik",f:["M5-07","M5-08"],cols:[["tanggal","Tanggal"],["agenda","Agenda"],["jenis","Jenis"]],opts:{jenis:["Libur","Ujian","Agenda","Kegiatan"]}},
pengguna:{t:"Manajemen Pengguna",f:["M7-01","M1-06"],cols:[["username","Username"],["nama","Nama"],["peran","Peran"],["status","Status"]],opts:{peran:["Operator","Kepala","Guru"],status:["Aktif","Nonaktif"]}}};
