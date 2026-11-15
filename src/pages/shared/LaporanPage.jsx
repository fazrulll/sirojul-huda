import {useState} from "react";
import {Head,Th,Badge,inp} from "../../components/common/CommonUI.jsx";
import {guruInit,jurnalInit,nilaiInit} from "../../data.js";

const tabs=[
  {k:"modul",label:"Rekap Modul Ajar",f:"M8-01"},
  {k:"jurnal",label:"Rekap Jurnal Mengajar",f:"M8-02"},
  {k:"nilai",label:"Leger Nilai Siswa",f:"M8-03"},
  {k:"guru",label:"Rekap Tenaga Pendidik",f:"M8-04"}
];

export function LaporanPage({modules,user}){
  const [tab,setTab]=useState("modul");
  const [q,setQ]=useState("");

  const printReport=()=>{
    window.print();
  };

  const approvedCount=modules.filter(m=>m.status==="Disetujui").length;
  const pendingCount=modules.filter(m=>m.status==="Diajukan").length;

  return <div>
    <Head t="Laporan & Rekapitulasi Madrasah" f={["M8-01","M8-02","M8-03","M8-04","M8-05"]}>
      <button className="btn flex items-center gap-2" onClick={printReport}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
        Cetak Laporan / PDF
      </button>
    </Head>

    {/* Tab Navigasi Jenis Laporan */}
    <div className="flex flex-wrap gap-1.5 mb-5 p-1 bg-slate-100 rounded-xl w-fit">
      {tabs.map(t=><button key={t.k} onClick={()=>{setTab(t.k);setQ("")}} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab===t.k?"bg-white text-brand-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>
        {t.label}
      </button>)}
    </div>

    {/* Filter Pencarian */}
    <div className="flex items-center justify-between gap-3 mb-4">
      <input className={inp+" max-w-xs"} placeholder="Saring kata kunci..." value={q} onChange={e=>setQ(e.target.value)}/>
      <span className="text-xs text-slate-500 hidden sm:inline">Format cetak otomatis menyesuaikan ukuran kertas A4</span>
    </div>

    {/* Dokumen Laporan Siap Cetak (Print Sheet) */}
    <div className="glass !bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      {/* Kop Surat Madrasah */}
      <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
        <h3 className="text-xs font-bold tracking-widest text-slate-600 uppercase">Yayasan Pendidikan Islam Sirojul Huda</h3>
        <h1 className="text-xl sm:text-2xl font-black text-brand-900 tracking-wide uppercase">Madrasah Ibtidaiyah (MI) Sirojul Huda</h1>
        <p className="text-xs text-slate-500">NSM: 111232010000 · NPSN: 60000000 · Terakreditasi A (Unggul)</p>
        <p className="text-[11px] text-slate-400">Jl. Raya Sirojul Huda No. 12, Jawa Barat · Email: mi.sirojulhuda@kemenag.go.id</p>
      </div>

      {/* Judul & Periode Laporan */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 uppercase">
            {tab==="modul"&&"Laporan Rekapitulasi Modul Ajar Kurikulum"}
            {tab==="jurnal"&&"Laporan Keterisian Jurnal Mengajar Guru"}
            {tab==="nilai"&&"Laporan Leger Capaian Nilai Akhir Siswa"}
            {tab==="guru"&&"Laporan Daftar Tenaga Pendidik & Kepegawaian"}
          </h2>
          <p className="text-xs text-slate-500">Tahun Ajaran 2026/2027 · Semester Ganjil</p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p>Dicetak oleh: <b>{user.name.split(",")[0]}</b></p>
          <p>Tanggal: {new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</p>
        </div>
      </div>

      {/* Ringkasan Ringkas */}
      {tab==="modul"&&<div className="grid grid-cols-3 gap-3 p-3 bg-brand-50/50 rounded-xl border border-brand-100 text-center text-xs">
        <div><p className="text-slate-500">Total Modul</p><b className="text-base text-brand-900">{modules.length}</b></div>
        <div><p className="text-slate-500">Disetujui</p><b className="text-base text-emerald-600">{approvedCount}</b></div>
        <div><p className="text-slate-500">Menunggu</p><b className="text-base text-amber-600">{pendingCount}</b></div>
      </div>}

      {/* Tabel Data Rekap */}
      <div className="overflow-x-auto">
        {/* 1. Rekap Modul */}
        {tab==="modul"&&<table className="w-full text-xs">
          <Th c={["No","Judul Modul","Mata Pelajaran","Tingkat","Guru Pengampu","Kelengkapan","Status"]}/>
          <tbody>
            {modules.filter(m=>m.judul.toLowerCase().includes(q.toLowerCase())||m.mapel.toLowerCase().includes(q.toLowerCase())).map((m,i)=><tr key={m.id} className="border-b border-slate-100">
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
        {tab==="jurnal"&&<table className="w-full text-xs">
          <Th c={["No","Tanggal","Kelas","Mata Pelajaran","Materi Pokok Pembelajaran","Presensi Kehadiran"]}/>
          <tbody>
            {jurnalInit.filter(j=>j.materi.toLowerCase().includes(q.toLowerCase())||j.mapel.toLowerCase().includes(q.toLowerCase())).map((j,i)=><tr key={j.id} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5">{j.tanggal}</td>
              <td className="px-4 py-2.5">Kelas {j.kelas}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-900">{j.mapel}</td>
              <td className="px-4 py-2.5">{j.materi}</td>
              <td className="px-4 py-2.5 font-medium text-emerald-700">{j.hadir} Hadir</td>
            </tr>)}
          </tbody>
        </table>}

        {/* 3. Rekap Nilai Siswa */}
        {tab==="nilai"&&<table className="w-full text-xs">
          <Th c={["No","Nama Siswa","Nilai Harian (20%)","Nilai Tugas (20%)","UTS (30%)","UAS (30%)","Nilai Akhir"]}/>
          <tbody>
            {nilaiInit.filter(n=>n.siswa.toLowerCase().includes(q.toLowerCase())).map((n,i)=>{
              const akhir=(n.harian*0.2+n.tugas*0.2+n.uts*0.3+n.uas*0.3).toFixed(1);
              return <tr key={n.id} className="border-b border-slate-100">
                <td className="px-4 py-2.5 font-medium">{i+1}</td>
                <td className="px-4 py-2.5 font-semibold text-slate-900">{n.siswa}</td>
                <td className="px-4 py-2.5 text-center">{n.harian}</td>
                <td className="px-4 py-2.5 text-center">{n.tugas}</td>
                <td className="px-4 py-2.5 text-center">{n.uts}</td>
                <td className="px-4 py-2.5 text-center">{n.uas}</td>
                <td className="px-4 py-2.5 text-center font-bold text-brand-700">{akhir}</td>
              </tr>;
            })}
          </tbody>
        </table>}

        {/* 4. Rekap Guru */}
        {tab==="guru"&&<table className="w-full text-xs">
          <Th c={["No","NUPTK","Nama Guru & Gelar","Jabatan","Status Kepegawaian","Mata Pelajaran","Keaktifan"]}/>
          <tbody>
            {guruInit.filter(g=>g.nama.toLowerCase().includes(q.toLowerCase())).map((g,i)=><tr key={g.id} className="border-b border-slate-100">
              <td className="px-4 py-2.5 font-medium">{i+1}</td>
              <td className="px-4 py-2.5 font-mono">{g.nuptk}</td>
              <td className="px-4 py-2.5 font-semibold text-slate-900">{g.nama}</td>
              <td className="px-4 py-2.5">{g.jabatan}</td>
              <td className="px-4 py-2.5">{g.status}</td>
              <td className="px-4 py-2.5">{g.mapel}</td>
              <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-700 font-medium">{g.aktif}</span></td>
            </tr>)}
          </tbody>
        </table>}
      </div>

      {/* Lembar Tanda Tangan Resmi */}
      <div className="pt-8 flex justify-between text-xs text-slate-700">
        <div className="space-y-12">
          <p>Petugas Administrasi / Guru,</p>
          <div>
            <p className="font-bold underline">{user.name}</p>
            <p className="text-[11px] text-slate-400">NIP / NUPTK: -</p>
          </div>
        </div>
        <div className="space-y-12 text-right">
          <div>
            <p>Bogor, {new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</p>
            <p>Mengetahui, Kepala Madrasah</p>
          </div>
          <div>
            <p className="font-bold underline">H. Ahmad Fauzi, S.Pd.I</p>
            <p className="text-[11px] text-slate-400">NIP: 197805122005011002</p>
          </div>
        </div>
      </div>
    </div>
  </div>;
}

