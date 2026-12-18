// Data dummy. Ganti dengan API pada fase backend (lihat docs/SOT-02).
const A=["operator","kepala","guru"];
export const users={
  operator:{name:"Rizal Hakim",role:"operator",label:"Operator TU",username:"rizal.hakim",email:"rizal.hakim@sirojulhuda.sch.id",nuptk:"8234761662200013"},
  kepala:{name:"H. Ahmad Fauzi, S.Pd.I",role:"kepala",label:"Kepala Madrasah",username:"ahmad.fauzi",email:"ahmad.fauzi@sirojulhuda.sch.id",nip:"197508242000031002"},
  guru:{name:"Siti Aminah, S.Pd",role:"guru",label:"Guru PAI",username:"siti.aminah",email:"siti.aminah@sirojulhuda.sch.id",nuptk:"1234761663200012"},
  budi:{name:"Budi Santoso, S.Pd",role:"guru",label:"Guru Matematika",username:"budi.santoso",email:"budi.santoso@sirojulhuda.sch.id",nuptk:"2345761664200014"},
  umi:{name:"Umi Kulsum, S.Pd.I",role:"guru",label:"Guru Bahasa Arab",username:"umi.kulsum",email:"umi.kulsum@sirojulhuda.sch.id",nuptk:"3456761665200015"}
};

export const resolveUser=(identifier,penggunaList)=>{
  if(!identifier) return null;
  const q=identifier.trim().toLowerCase();
  // Cek dari daftar pengguna dinamis Operator dulu bila tersedia
  if(Array.isArray(penggunaList)){
    const dyn=penggunaList.find(p=>p.username&&p.username.toLowerCase()===q);
    if(dyn){
      if(dyn.status==="Nonaktif") return {blocked:true,name:dyn.nama};
      const roleMap={Operator:"operator",Kepala:"kepala",Guru:"guru"};
      const role=roleMap[dyn.peran]||"guru";
      const base=Object.entries(users).find(([k,v])=>v.username===dyn.username||k===dyn.username);
      if(base) return {...base[1],name:dyn.nama,role,roleKey:base[0]};
      return {name:dyn.nama,role,label:dyn.peran==="Guru"?"Guru Mapel":dyn.peran==="Kepala"?"Kepala Madrasah":"Operator TU",username:dyn.username,email:`${dyn.username}@sirojulhuda.sch.id`,roleKey:dyn.username};
    }
  }
  // 1. Cek langsung kunci peran (guru, kepala, operator, budi, umi)
  if(users[q]){
    if(Array.isArray(penggunaList)){
      const st=penggunaList.find(p=>p.username===users[q].username||p.username===q);
      if(st&&st.status==="Nonaktif") return {blocked:true,name:users[q].name};
    }
    return {...users[q],roleKey:q};
  }
  // 2. Cek username nama pribadi & varian tanpa titik (misal: siti.aminah atau sitiaminah)
  for(const [key,val] of Object.entries(users)){
    const uName=(val.username||"").toLowerCase();
    const match=uName===q||uName.replace(/\./g,"")===q||(val.email&&val.email.toLowerCase()===q)||`${key}@sirojulhuda.sch.id`===q;
    if(match){
      if(Array.isArray(penggunaList)){
        const st=penggunaList.find(p=>p.username===val.username||p.username===key);
        if(st&&st.status==="Nonaktif") return {blocked:true,name:val.name};
      }
      return {...val,roleKey:key};
    }
  }
  return null;
};
// Kontak WhatsApp bantuan teknis & konfirmasi modul (ganti nomor 628... sesuai nomor asli madrasah)
export const waContacts={
  operator:{nama:"Rizal Hakim",jabatan:"Operator TU",phone:"6281234567890"},
  kepala:{nama:"H. Ahmad Fauzi, S.Pd.I",jabatan:"Kepala Madrasah",phone:"6281234567891"}
};
export const nav=[["/","Dasbor","M2",A],["/modul","Modul Ajar","M3",A],["/monitoring","Verifikasi Modul","M6",["kepala","operator"]],["/mapel","Mata Pelajaran","M4",A],["/guru","Data Guru","M4",["operator","kepala"]],["/jadwal","Jadwal Mengajar","M4",["operator","guru"]],["/siswa","Data Siswa","M5",["operator"]],["/jurnal","Jurnal Mengajar","M5",["guru","kepala"]],["/nilai","Nilai","M5",["guru"]],["/kalender","Kalender Akademik","M5",A],["/laporan","Laporan Rekap","M8",A],["/sistem","Sistem","M7",["operator"]],["/profil","Profil dan Sandi","M1",A]];
export const modulesInit=[
{id:1,guruKey:"guru",judul:"Fiqih: Thaharah",mapel:"Fiqih",kelas:"4",guru:"Siti Aminah, S.Pd",ta:"2026/2027",status:"Diajukan",file:"fiqih-thaharah.pdf",tujuan:"Ada",materi:"Ada",asesmen:"Ada"},
{id:2,guruKey:"budi",judul:"Matematika: Pecahan",mapel:"Matematika",kelas:"5",guru:"Budi Santoso, S.Pd",ta:"2026/2027",status:"Disetujui",file:"matematika-pecahan.docx",tujuan:"Ada",materi:"Ada",asesmen:"Ada"},
{id:3,guruKey:"guru",judul:"Akidah Akhlak: Jujur",mapel:"Akidah Akhlak",kelas:"3",guru:"Siti Aminah, S.Pd",ta:"2026/2027",status:"Draft",file:"akidah-jujur.pdf",tujuan:"Ada",materi:"Belum",asesmen:"Belum"},
{id:4,guruKey:"umi",judul:"Bahasa Arab: Mufradat",mapel:"Bahasa Arab",kelas:"6",guru:"Umi Kulsum, S.Pd.I",ta:"2026/2027",status:"Revisi",catatan:"Lengkapi tujuan pembelajaran.",file:"bahasa-arab-mufradat.pptx",tujuan:"Belum",materi:"Ada",asesmen:"Ada"},
{id:5,guruKey:"budi",judul:"IPAS: Ekosistem",mapel:"IPAS",kelas:"5",guru:"Budi Santoso, S.Pd",ta:"2026/2027",status:"Diajukan",file:"ipas-ekosistem.pdf",tujuan:"Ada",materi:"Ada",asesmen:"Belum"}];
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
{id:1,siswa:"Ahmad Zaki",mapel:"Fiqih",harian:80,tugas:85,uts:78,uas:82},
{id:2,siswa:"Ahmad Zaki",mapel:"Akidah Akhlak",harian:85,tugas:88,uts:84,uas:86},
{id:3,siswa:"Ahmad Zaki",mapel:"Matematika",harian:78,tugas:82,uts:75,uas:80},
{id:4,siswa:"Ahmad Zaki",mapel:"Bahasa Arab",harian:82,tugas:80,uts:84,uas:85},
{id:5,siswa:"Nur Aisyah",mapel:"Matematika",harian:90,tugas:88,uts:85,uas:90},
{id:6,siswa:"Nur Aisyah",mapel:"Fiqih",harian:88,tugas:92,uts:86,uas:89},
{id:7,siswa:"Nur Aisyah",mapel:"Akidah Akhlak",harian:92,tugas:90,uts:88,uas:91},
{id:8,siswa:"Nur Aisyah",mapel:"Bahasa Arab",harian:86,tugas:88,uts:85,uas:87},
{id:9,siswa:"Fatimah Zahra",mapel:"Fiqih",harian:75,tugas:80,uts:70,uas:76},
{id:10,siswa:"Fatimah Zahra",mapel:"Matematika",harian:82,tugas:85,uts:80,uas:84},
{id:11,siswa:"Fatimah Zahra",mapel:"IPAS",harian:84,tugas:82,uts:79,uas:85},
{id:12,siswa:"Fatimah Zahra",mapel:"Bahasa Arab",harian:80,tugas:84,uts:78,uas:82}];
export const kalenderInit=[
{id:1,tanggal:"10 Nov 2026",agenda:"Hari Pahlawan",jenis:"Libur"},
{id:2,tanggal:"16 Nov 2026",agenda:"Rapat Evaluasi Guru",jenis:"Agenda"},
{id:3,tanggal:"25 Nov 2026",agenda:"Hari Guru Nasional",jenis:"Kegiatan"},
{id:4,tanggal:"7 Des 2026",agenda:"UAS Ganjil",jenis:"Ujian"},
{id:5,tanggal:"19 Des 2026",agenda:"Rapat Pleno Semester",jenis:"Agenda"},
{id:6,tanggal:"20 Des 2026",agenda:"Pembagian Rapor",jenis:"Agenda"},
{id:7,tanggal:"21 Des 2026",agenda:"Libur Semester Ganjil",jenis:"Libur"}];
export const penggunaInit=[
{id:1,username:"rizal.hakim",nama:"Rizal Hakim",peran:"Operator",status:"Aktif"},
{id:2,username:"ahmad.fauzi",nama:"H. Ahmad Fauzi, S.Pd.I",peran:"Kepala",status:"Aktif"},
{id:3,username:"siti.aminah",nama:"Siti Aminah, S.Pd",peran:"Guru",status:"Aktif"},
{id:4,username:"budi.santoso",nama:"Budi Santoso, S.Pd",peran:"Guru",status:"Aktif"},
{id:5,username:"umi.kulsum",nama:"Umi Kulsum, S.Pd.I",peran:"Guru",status:"Aktif"}];
export const madrasahInit={
  nama:"MI Sirojul Huda",
  npsn:"60000000",
  nsm:"111232010000",
  kepala:"H. Ahmad Fauzi, S.Pd.I",
  nipKepala:"197508242000031002",
  tahun:"2026/2027 Ganjil",
  alamat:"Jl. Raya Sirojul Huda No. 12, Jawa Barat",
  email:"mi.sirojulhuda@kemenag.go.id"
};
// Static table pages (read-only fallback)
export const pages={
madrasah:{t:"Data Madrasah",b:"Edit",c:["Data","Isi"],r:[["Nama","MI Sirojul Huda"],["NPSN","60000000"],["Kepala","H. Ahmad Fauzi, S.Pd.I"],["Tahun ajaran","2026/2027 Ganjil"]]},
backup:{t:"Backup dan Restore",b:"Backup sekarang",c:["File","Ukuran","Waktu"],r:[["backup-2026-10-30.json","2.4 KB","30 Okt 2026"],["backup-2026-10-23.json","2.3 KB","23 Okt 2026"]]},
log:{t:"Log Aktivitas",b:"Ekspor",c:["User","Aksi","Modul","Waktu","IP"],r:logs}};
// CRUD table configs (key → { title, columns (key+label), opts })
export const crudConfig={
mapel:{t:"Mata Pelajaran",cols:[["kode","Kode"],["nama","Nama Mapel"],["kelompok","Kelompok"],["tingkat","Tingkat"],["guru","Guru Pengampu"]],opts:{kelompok:["PAI","Umum","Muatan Lokal"],tingkat:["Semua Kelas","Kelas 1-3","Kelas 4-6","Kelas 1-6"]}},
guru:{t:"Data Guru",cols:[["nuptk","NUPTK"],["nama","Nama"],["jabatan","Jabatan"],["status","Status"],["mapel","Mapel"],["aktif","Aktif"]],opts:{jabatan:["Guru Kelas","Guru Mapel","Wakil Kepala"],status:["PNS","GTY","GTT","Honorer"],aktif:["Aktif","Nonaktif"]}},
jadwal:{t:"Jadwal Mengajar",cols:[["hari","Hari"],["jam","Jam"],["kelas","Kelas"],["mapel","Mapel"],["guru","Guru"]],opts:{hari:["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"]}},
siswa:{t:"Data Siswa",cols:[["nisn","NISN"],["nama","Nama"],["lp","L/P"],["kelas","Kelas"]],opts:{lp:["L","P"],kelas:["1","2","3","4","5","6"]}},
jurnal:{t:"Jurnal Mengajar",cols:[["tanggal","Tanggal"],["kelas","Kelas"],["mapel","Mapel"],["materi","Materi"],["hadir","Hadir"]],opts:{kelas:["1","2","3","4","5","6"]}},
nilai:{t:"Input dan Rekap Nilai",cols:[["siswa","Siswa"],["mapel","Mata Pelajaran"],["harian","Harian"],["tugas","Tugas"],["uts","UTS"],["uas","UAS"]],opts:{}},
kalender:{t:"Kalender Akademik",cols:[["tanggal","Tanggal"],["agenda","Agenda"],["jenis","Jenis"]],opts:{jenis:["Libur","Ujian","Agenda","Kegiatan"]}},
pengguna:{t:"Manajemen Pengguna",cols:[["username","Username"],["nama","Nama"],["peran","Peran"],["status","Status"]],opts:{peran:["Operator","Kepala","Guru"],status:["Aktif","Nonaktif"]}}};
