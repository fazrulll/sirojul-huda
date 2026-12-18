import {useState} from "react";
import {Head,Th,Badge,inp} from "../../components/common/CommonUI.jsx";
import {guruInit,jurnalInit,nilaiInit,siswaInit,madrasahInit,logs} from "../../data.js";

const allTabs=[
  {k:"modul",label:"Rekap Modul Ajar",roles:["operator","kepala","guru"]},
  {k:"jurnal",label:"Rekap Jurnal Mengajar",roles:["operator","kepala","guru"]},
  {k:"nilai",label:"Leger Nilai Siswa",roles:["operator","kepala","guru"]},
  {k:"guru",label:"Rekap Tenaga Pendidik",roles:["operator","kepala"]},
  {k:"log",label:"Rekap Aktivitas Sistem",roles:["operator","kepala"]}
];

const getPredikat=n=>n>=85?"A (Sangat Baik)":n>=75?"B (Baik)":n>=65?"C (Cukup)":"D (Perlu Bimbingan)";

export function LaporanPage({modules,gurus=guruInit,jurnals=jurnalInit,nilais=nilaiInit,siswas=siswaInit,auditLogs=logs,madrasah=madrasahInit,user}){
  const visibleTabs=allTabs.filter(t=>t.roles.includes(user.role));
  const [tab,setTab]=useState("modul");
  const [q,setQ]=useState("");
  const [selectedSiswa,setSelectedSiswa]=useState("");
  const [nilaiView,setNilaiView]=useState("perSiswa"); // "perSiswa" | "gabungan"

  const activeTab=visibleTabs.some(t=>t.k===tab)?tab:"modul";

  const printReport=()=>{
    window.print();
  };

  const approvedCount=modules.filter(m=>m.status==="Disetujui").length;
  const pendingCount=modules.filter(m=>m.status==="Diajukan").length;

  // Bangun daftar unik siswa beserta profil & kumpulan nilainya untuk Leger Individu
  const siswaNames=[...new Set([...siswas.map(s=>s.nama),...nilais.map(n=>n.siswa)])];
  const legerPerSiswa=siswaNames.map(nama=>{
    const profil=siswas.find(s=>s.nama.toLowerCase()===nama.toLowerCase())||{nisn:"-",lp:"-",kelas:"-"};
    const items=nilais.filter(n=>n.siswa.toLowerCase()===nama.toLowerCase());
    const scores=items.map(n=>Number((n.harian*0.2+n.tugas*0.2+n.uts*0.3+n.uas*0.3).toFixed(1)));
    const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"0.0";
    return {nama,profil,items,avg:Number(avg)};
  }).filter(s=>{
    if(selectedSiswa&&s.nama!==selectedSiswa) return false;
    if(!q.trim()) return s.items.length>0;
    const ql=q.toLowerCase();
    return s.nama.toLowerCase().includes(ql)||String(s.profil.nisn).toLowerCase().includes(ql)||s.items.some(i=>(i.mapel||"").toLowerCase().includes(ql));
  });

  return <div>
    <div className="print:hidden">
      <Head t="Laporan & Rekapitulasi Madrasah">
        <button className="btn flex items-center gap-2" onClick={printReport}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Cetak Laporan / PDF
        </button>
      </Head>

      {/* Tab Navigasi Jenis Laporan sesuai RBAC */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 bg-slate-100 rounded-lg w-fit">
        {visibleTabs.map(t=><button key={t.k} onClick={()=>{setTab(t.k);setQ("");setSelectedSiswa("")}} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab===t.k?"bg-white text-emerald-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>
          {t.label}
        </button>)}
      </div>

      {/* Filter Pencarian & Filter Siswa khusus Leger Nilai */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <input className={inp+" max-w-xs"} placeholder={activeTab==="nilai"?"Cari siswa atau mapel...":"Saring kata kunci..."} value={q} onChange={e=>setQ(e.target.value)}/>
          {activeTab==="nilai"&&<>
            <select className={inp+" max-w-[14rem]"} value={selectedSiswa} onChange={e=>{setSelectedSiswa(e.target.value);if(e.target.value)setNilaiView("perSiswa");}}>
              <option value="">Semua Siswa ({siswaNames.length})</option>
              {siswaNames.map(nm=>{
                const pf=siswas.find(s=>s.nama===nm);
                return <option key={nm} value={nm}>{nm}{pf?.kelas?` (Kelas ${pf.kelas})`:""}</option>;
              })}
            </select>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              <button type="button" onClick={()=>setNilaiView("perSiswa")} className={`px-3 py-1.5 rounded-lg font-medium transition ${nilaiView==="perSiswa"?"bg-white text-emerald-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>Leger Per Siswa</button>
              <button type="button" onClick={()=>{setNilaiView("gabungan");setSelectedSiswa("");}} className={`px-3 py-1.5 rounded-lg font-medium transition ${nilaiView==="gabungan"?"bg-white text-emerald-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>Rekap Tabel</button>
            </div>
          </>}
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline">Format cetak otomatis menyesuaikan ukuran kertas A4</span>
      </div>
    </div>

    {/* Dokumen Laporan Siap Cetak (Print Sheet) */}
    <div className="card p-6 sm:p-8 rounded-lg border border-slate-200 shadow-sm space-y-6 print:shadow-none print:border-0 print:ring-0 print:p-0">
      {/* Kop Surat Madrasah */}
      <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row print:flex-row items-center justify-between gap-3">
        <img src="/logo.png" alt="Logo MI Sirojul Huda" className="w-16 h-16 object-contain shrink-0"/>
        <div className="text-center space-y-1 flex-1">
          <h3 className="text-xs font-bold tracking-widest text-slate-600 uppercase">Yayasan Pendidikan Islam Sirojul Huda</h3>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-wide uppercase">Madrasah Ibtidaiyah ({madrasah.nama})</h1>
          <p className="text-xs text-slate-500">NSM: {madrasah.nsm || "111232010000"} · NPSN: {madrasah.npsn} · Terakreditasi A (Unggul)</p>
          <p className="text-[11px] text-slate-400">{madrasah.alamat || "Jl. Raya Sirojul Huda No. 12, Jawa Barat"} · Email: {madrasah.email || "mi.sirojulhuda@kemenag.go.id"}</p>
        </div>
        <div className="hidden sm:block print:block w-16 shrink-0" aria-hidden="true"/>
      </div>

      {/* Judul & Periode Laporan */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 uppercase">
            {activeTab==="modul"&&"Laporan Rekapitulasi Modul Ajar Kurikulum"}
            {activeTab==="jurnal"&&"Laporan Keterisian Jurnal Mengajar Guru"}
            {activeTab==="nilai"&&(selectedSiswa?`Leger Capaian Nilai Siswa — ${selectedSiswa}`:"Laporan Leger Capaian Nilai Akhir Siswa")}
            {activeTab==="guru"&&"Laporan Daftar Tenaga Pendidik & Kepegawaian"}
            {activeTab==="log"&&"Laporan Rekapitulasi Aktivitas & Audit Sistem"}
          </h2>
          <p className="text-xs text-slate-500">Tahun Ajaran {madrasah.tahun || "2026/2027 Ganjil"}</p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p>Dicetak oleh: <b>{user.name.split(",")[0]}</b></p>
          <p>Tanggal: {new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</p>
        </div>
      </div>

      {/* Ringkasan Ringkas */}
      {activeTab==="modul"&&<div className="grid grid-cols-3 gap-3 p-3 bg-emerald-50/50 rounded-lg border border-emerald-100 text-center text-xs">
        <div><p className="text-slate-500">Total Modul</p><b className="text-base text-slate-800">{modules.length}</b></div>
        <div><p className="text-slate-500">Disetujui</p><b className="text-base text-emerald-600">{approvedCount}</b></div>
        <div><p className="text-slate-500">Menunggu</p><b className="text-base text-amber-600">{pendingCount}</b></div>
      </div>}

      {/* Isi Data Laporan */}
      <div className="overflow-x-auto">
        {/* 1. Rekap Modul */}
        {activeTab==="modul"&&<table className="w-full text-xs">
          <Th c={["No","Judul Modul","Mata Pelajaran","Tingkat","Guru Pengampu","Kelengkapan","Status"]}/>
          <tbody>
            {modules.filter(m=>m.judul.toLowerCase().includes(q.toLowerCase())||m.mapel.toLowerCase().includes(q.toLowerCase())||m.guru.toLowerCase().includes(q.toLowerCase())).map((m,i)=><tr key={m.id} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-900">{m.judul}</td>
              <td className="px-4 py-2.5">{m.mapel}</td>
              <td className="px-4 py-2.5">Kelas {m.kelas}</td>
              <td className="px-4 py-2.5">{m.guru}</td>
              <td className="px-4 py-2.5">Tujuan: {m.tujuan} · Materi: {m.materi} · Asesmen: {m.asesmen}</td>
              <td className="px-4 py-2.5"><Badge s={m.status}/></td>
            </tr>)}
          </tbody>
        </table>}

        {/* 2. Rekap Jurnal Mengajar */}
        {activeTab==="jurnal"&&<table className="w-full text-xs">
          <Th c={["No","Tanggal","Kelas","Mata Pelajaran","Materi Pokok Pembelajaran","Presensi Kehadiran"]}/>
          <tbody>
            {jurnals.filter(j=>j.materi.toLowerCase().includes(q.toLowerCase())||j.mapel.toLowerCase().includes(q.toLowerCase())||String(j.kelas).toLowerCase().includes(q.toLowerCase())).map((j,i)=><tr key={j.id} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5">{j.tanggal}</td>
              <td className="px-4 py-2.5">Kelas {j.kelas}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-900">{j.mapel}</td>
              <td className="px-4 py-2.5">{j.materi}</td>
              <td className="px-4 py-2.5 font-medium text-emerald-700">{j.hadir} Hadir</td>
            </tr>)}
          </tbody>
        </table>}

        {/* 3A. Leger Nilai Per Siswa (Individu) */}
        {activeTab==="nilai"&&nilaiView==="perSiswa"&&<div className="space-y-6">
          {legerPerSiswa.length?legerPerSiswa.map(s=><div key={s.nama} className="rounded-lg border border-slate-200 overflow-hidden break-inside-avoid">
            <div className="bg-emerald-50/70 px-4 py-3 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                <span>Nama Siswa: <b className="text-sm text-slate-800">{s.nama}</b></span>
                <span className="text-slate-600">NISN: <b className="font-mono text-slate-800">{s.profil.nisn}</b></span>
                <span className="text-slate-600">Kelas: <b className="text-slate-800">{s.profil.kelas!=="-"?`Kelas ${s.profil.kelas}`:"-"}</b></span>
                <span className="text-slate-600">L/P: <b>{s.profil.lp}</b></span>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                {selectedSiswa!==s.nama?<button type="button" onClick={()=>setSelectedSiswa(s.nama)} className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 font-semibold hover:bg-emerald-50">Fokus Siswa Ini</button>
                :<button type="button" onClick={()=>setSelectedSiswa("")} className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">Tampilkan Semua</button>}
              </div>
            </div>
            <table className="w-full text-xs">
              <Th c={["No","Mata Pelajaran","Harian (20%)","Tugas (20%)","UTS (30%)","UAS (30%)","Nilai Akhir","Predikat"]}/>
              <tbody>
                {s.items.map((n,i)=>{
                  const akhir=Number((n.harian*0.2+n.tugas*0.2+n.uts*0.3+n.uas*0.3).toFixed(1));
                  return <tr key={n.id} className="border-b border-slate-100">
                    <td className="px-4 py-2 font-medium">{i+1}</td>
                    <td className="px-4 py-2 font-semibold text-slate-900">{n.mapel||"-"}</td>
                    <td className="px-4 py-2">{n.harian}</td>
                    <td className="px-4 py-2">{n.tugas}</td>
                    <td className="px-4 py-2">{n.uts}</td>
                    <td className="px-4 py-2">{n.uas}</td>
                    <td className="px-4 py-2 font-bold text-emerald-700">{akhir.toFixed(1)}</td>
                    <td className="px-4 py-2 text-slate-600">{getPredikat(akhir)}</td>
                  </tr>;
                })}
                <tr className="bg-slate-50/80 font-semibold text-slate-800">
                  <td colSpan="6" className="px-4 py-2.5 text-right">Rata-Rata Nilai Keseluruhan ({s.items.length} Mata Pelajaran):</td>
                  <td className="px-4 py-2.5 font-black text-slate-800 text-sm">{s.avg.toFixed(1)}</td>
                  <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${s.avg>=70?"bg-emerald-100 text-emerald-700":"bg-amber-100 text-amber-700"}`}>{s.avg>=70?"Tuntas (KKM 70)":"Perlu Remedial"}</span></td>
                </tr>
              </tbody>
            </table>
          </div>):<p className="text-center text-xs text-slate-400 py-8">Tidak ada data nilai siswa yang cocok.</p>}
        </div>}

        {/* 3B. Leger Nilai Gabungan (Tabel Datar) */}
        {activeTab==="nilai"&&nilaiView==="gabungan"&&<table className="w-full text-xs">
          <Th c={["No","Nama Siswa","Mata Pelajaran","Nilai Harian (20%)","Nilai Tugas (20%)","UTS (30%)","UAS (30%)","Nilai Akhir"]}/>
          <tbody>
            {nilais.filter(n=>n.siswa.toLowerCase().includes(q.toLowerCase())||(n.mapel||"").toLowerCase().includes(q.toLowerCase())).map((n,i)=>{
              const akhir=(n.harian*0.2+n.tugas*0.2+n.uts*0.3+n.uas*0.3).toFixed(1);
              return <tr key={n.id} className="border-b border-slate-100">
                <td className="px-4 py-2.5 font-medium">{i+1}</td>
                <td className="px-4 py-2.5 font-semibold text-slate-900">{n.siswa}</td>
                <td className="px-4 py-2.5">{n.mapel||"-"}</td>
                <td className="px-4 py-2.5 text-center">{n.harian}</td>
                <td className="px-4 py-2.5 text-center">{n.tugas}</td>
                <td className="px-4 py-2.5 text-center">{n.uts}</td>
                <td className="px-4 py-2.5 text-center">{n.uas}</td>
                <td className="px-4 py-2.5 text-center font-bold text-emerald-700">{akhir}</td>
              </tr>;
            })}
          </tbody>
        </table>}

        {/* 4. Rekap Guru (Khusus Operator & Kepala) */}
        {activeTab==="guru"&&<table className="w-full text-xs">
          <Th c={["No","NUPTK","Nama Guru & Gelar","Jabatan","Status Kepegawaian","Mata Pelajaran","Keaktifan"]}/>
          <tbody>
            {gurus.filter(g=>g.nama.toLowerCase().includes(q.toLowerCase())||g.nuptk.toLowerCase().includes(q.toLowerCase())||g.mapel.toLowerCase().includes(q.toLowerCase())).map((g,i)=><tr key={g.id} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5 font-mono">{g.nuptk}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-900">{g.nama}</td>
              <td className="px-4 py-2.5">{g.jabatan}</td>
              <td className="px-4 py-2.5">{g.status}</td>
              <td className="px-4 py-2.5">{g.mapel}</td>
              <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${g.aktif==="Aktif"?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{g.aktif}</span></td>
            </tr>)}
          </tbody>
        </table>}

        {/* 5. Rekap Aktivitas Sistem (Khusus Operator & Kepala) */}
        {activeTab==="log"&&<table className="w-full text-xs">
          <Th c={["No","Pengguna","Aktivitas / Aksi","Modul Terkait","Waktu","Alamat IP"]}/>
          <tbody>
            {auditLogs.filter(l=>l.join(" ").toLowerCase().includes(q.toLowerCase())).map((l,i)=><tr key={i} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-800">{l[0]}</td>
              <td className="px-4 py-2.5 text-emerald-700">{l[1]}</td>
              <td className="px-4 py-2.5">{l[2]}</td>
              <td className="px-4 py-2.5 text-slate-500">{l[3]}</td>
              <td className="px-4 py-2.5 font-mono text-slate-400">{l[4]}</td>
            </tr>)}
          </tbody>
        </table>}
      </div>

      {/* Lembar Tanda Tangan Resmi */}
      <div className="pt-8 flex justify-between text-xs text-slate-700 break-inside-avoid">
        <div className="space-y-12">
          <p>{user.role==="guru"?"Guru Mata Pelajaran / Wali Kelas,":"Petugas Administrasi,"}</p>
          <div>
            <p className="font-bold underline">{user.name}</p>
            <p className="text-[11px] text-slate-400">{user.nip?`NIP: ${user.nip}`:user.nuptk?`NUPTK: ${user.nuptk}`:"NIP / NUPTK: -"}</p>
          </div>
        </div>
        <div className="space-y-12 text-right">
          <div>
            <p>Bogor, {new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</p>
            <p>Mengetahui, Kepala Madrasah</p>
          </div>
          <div>
            <p className="font-bold underline">{madrasah.kepala}</p>
            <p className="text-[11px] text-slate-400">NIP: {madrasah.nipKepala || "197508242000031002"}</p>
          </div>
        </div>
      </div>
    </div>
  </div>;
}