import {useState} from "react";
import {Head,Th,Modal,Badge,IconFile,inp,sm,toast,downloadModuleDoc} from "../../components/common/CommonUI.jsx";
import {mapelInit,jurnalInit} from "../../data.js";
import {api} from "../../services/api.js";

export function MonitoringKepala({user,modules,setModules,history,setHistory,mapels=mapelInit,jurnals=jurnalInit,addNotif,addLog}){
  const mapel=[...new Set([...modules.map(m=>m.mapel),...mapels.map(m=>m.nama)])];
  const [q,setQ]=useState(""),[mp,setMp]=useState(""),[st,setSt]=useState("Diajukan");
  const [rev,setRev]=useState(null),[note,setNote]=useState("");
  const [showHist,setShowHist]=useState(false);
  const [prev,setPrev]=useState(null);

  const list=modules.filter(m=>m.judul.toLowerCase().includes(q.toLowerCase())&&(!mp||m.mapel===mp)&&(!st||m.status===st));
  const setStatus=async(id,status,catatan="")=>{
    const m=modules.find(x=>x.id===id);
    try{
      const updated=await api.updateModul(id,{status,catatan},mapels);
      setModules(modules.map(x=>x.id===id?updated:x));
    }catch{
      setModules(modules.map(x=>x.id===id?{...x,status,catatan}:x));
    }
    try{
      const riw=await api.createRiwayat({modulId:id,judul:m.judul,aksi:status,oleh:user.name,olehUserId:user.id,catatan});
      setHistory([riw,...history]);
    }catch{
      setHistory([{id:Date.now(),modulId:id,judul:m.judul,aksi:status,oleh:user.name,waktu:new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),catatan},...history]);
    }
    if(status==="Disetujui"){await addNotif(`Modul "${m.judul}" telah disetujui`,["guru","operator"]);toast(`Modul "${m.judul}" disetujui`,"success");if(addLog)addLog("Setujui modul","Verifikasi");}
    if(status==="Revisi"){await addNotif(`Modul "${m.judul}" perlu revisi: ${catatan}`,["guru"]);toast(`Revisi dikirim ke guru`,"warn");if(addLog)addLog("Minta revisi modul","Verifikasi");}
  };

  const kelengkapan=m=>{
    const items=["tujuan","materi","asesmen"];
    const done=items.filter(k=>m[k]==="Ada").length;
    return{done,total:items.length,pct:Math.round(done/items.length*100)};
  };

  const totalMods=modules.length;
  const approved=modules.filter(m=>m.status==="Disetujui").length;
  const progressPct=totalMods?Math.round(approved/totalMods*100):0;

  return <div>
    <Head t="Verifikasi & Monitoring Modul">
      <button className="btn !bg-emerald-50 !text-emerald-700 border border-emerald-100" onClick={()=>setShowHist(true)}>Riwayat persetujuan</button>
    </Head>

    {/* Progres verifikasi modul */}
    <div className="card p-5 mb-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm">Progres Verifikasi Modul Ajar Madrasah</h3>
        <span className="text-sm font-bold text-emerald-700">{progressPct}%</span>
      </div>
      <div className="h-3 rounded-full bg-emerald-50 overflow-hidden">
        <div className="h-3 rounded-full bg-emerald-600 transition-all duration-500" style={{width:`${progressPct}%`}}/>
      </div>
      <div className="flex justify-between text-xs text-slate-500 mt-2">
        <span>{approved} disetujui dari {totalMods} modul</span>
        <span>{modules.filter(m=>m.status==="Diajukan").length} menunggu verifikasi</span>
      </div>
    </div>

    {/* Monitoring Keterisian Jurnal Mengajar */}
    <div className="card p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">Monitoring Keterisian Jurnal Mengajar Guru</h3>
        </div>
        <span className="text-xs text-slate-500">{jurnals.length} sesi mengajar tercatat</span>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {jurnals.slice(0,6).map(j=><div key={j.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800">{j.mapel} (Kelas {j.kelas})</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-700">Hadir: {j.hadir}</span>
          </div>
          <p className="text-slate-600 truncate">Materi: {j.materi}</p>
          <p className="text-[10px] text-slate-400">{j.tanggal}</p>
        </div>)}
      </div>
    </div>

    {/* Filter */}
    <div className="flex flex-wrap gap-3 mb-4">
      <input className={inp+" max-w-xs"} placeholder="Cari judul modul" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className={inp+" max-w-[11rem]"} value={mp} onChange={e=>setMp(e.target.value)}>
        <option value="">Semua mapel</option>
        {mapel.map(x=><option key={x}>{x}</option>)}
      </select>
      <select className={inp+" max-w-[11rem]"} value={st} onChange={e=>setSt(e.target.value)}>
        <option value="">Semua status</option>
        <option value="Diajukan">Diajukan</option>
        <option value="Disetujui">Disetujui</option>
        <option value="Revisi">Revisi</option>
        <option value="Draft">Draft</option>
      </select>
    </div>

    {/* Table */}
    <div className="card overflow-x-auto"><table className="w-full text-sm">
      <Th c={["Judul Modul","Mapel","Kelas","Guru Pengampu","Status","Kelengkapan","Aksi"]}/>
      <tbody>
        {list.map(m=>{
          const kel=kelengkapan(m);
          return <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50">
            <td className="px-4 py-3">
              {m.judul}
              {m.catatan&&<p className="text-xs text-rose-600">Catatan: {m.catatan}</p>}
              {m.file&&<p className="text-xs text-slate-400"><IconFile/>{m.file}</p>}
            </td>
            <td className="px-4 py-3">{m.mapel}</td>
            <td className="px-4 py-3">{m.kelas}</td>
            <td className="px-4 py-3">{m.guru}</td>
            <td className="px-4 py-3"><Badge s={m.status}/></td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-1.5 rounded-full ${kel.pct===100?"bg-emerald-500":kel.pct>=50?"bg-amber-400":"bg-rose-400"}`} style={{width:`${kel.pct}%`}}/>
                </div>
                <span className="text-xs text-slate-500">{kel.done}/{kel.total}</span>
              </div>
            </td>
            <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5">
              <button className={sm} onClick={()=>setPrev(m)}>Pratinjau</button>
              {m.status==="Diajukan"&&<>
                <button className={sm} onClick={()=>setStatus(m.id,"Disetujui")}>Setujui</button>
                <button className={sm} onClick={()=>{setRev(m.id);setNote("")}}>Minta revisi</button>
              </>}
            </div></td>
          </tr>;
        })}
        {!list.length&&<tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Tidak ada modul yang cocok dengan filter.</td></tr>}
      </tbody>
    </table></div>

    {/* Modal Catatan Revisi */}
    {rev&&<Modal>
      <h3 className="font-semibold text-slate-800">Catatan Revisi Modul</h3>
      <p className="text-xs text-slate-500">Tuliskan instruksi atau hal yang perlu diperbaiki oleh guru.</p>
      <textarea className={inp} rows="4" placeholder="Tuliskan catatan revisi di sini..." value={note} onChange={e=>setNote(e.target.value)}/>
      <div className="flex justify-end gap-2 pt-2">
        <button className={sm} onClick={()=>setRev(null)}>Batal</button>
        <button className="btn" disabled={!note.trim()} onClick={()=>{setStatus(rev,"Revisi",note);setRev(null)}}>Kirim revisi</button>
      </div>
    </Modal>}

    {/* Modal Riwayat Persetujuan */}
    {showHist&&<Modal>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="font-semibold text-slate-800">Riwayat Persetujuan Modul</h3>
      </div>
      <div className="max-h-72 overflow-y-auto space-y-2 py-1">
        {history.map(h=><div key={h.id} className="border-b border-slate-50 pb-2">
          <div className="flex items-center gap-2"><Badge s={h.aksi}/><span className="text-sm font-medium">{h.judul}</span></div>
          <p className="text-xs text-slate-500 mt-1">oleh {h.oleh} · {h.waktu}</p>
          {h.catatan&&<p className="text-xs text-rose-600 mt-0.5">Catatan: {h.catatan}</p>}
        </div>)}
      </div>
      <div className="flex justify-end pt-1"><button className={sm} onClick={()=>setShowHist(false)}>Tutup</button></div>
    </Modal>}

    {/* Modal Pratinjau Dokumen */}
    {prev&&<Modal>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div><h3 className="font-semibold text-slate-800">{prev.judul}</h3><p className="text-xs text-slate-500">{prev.mapel} · Kelas {prev.kelas} · {prev.guru}</p></div>
      </div>
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
        <div className="flex items-center justify-between"><span className="font-medium text-slate-700"><IconFile/> {prev.file||"modul.pdf"}</span><Badge s={prev.status}/></div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-1.5 rounded bg-white border border-slate-100"><p className="text-[10px] text-slate-400">Tujuan</p><p className={`font-semibold ${prev.tujuan==="Ada"?"text-emerald-600":"text-amber-600"}`}>{prev.tujuan}</p></div>
          <div className="p-1.5 rounded bg-white border border-slate-100"><p className="text-[10px] text-slate-400">Materi</p><p className={`font-semibold ${prev.materi==="Ada"?"text-emerald-600":"text-amber-600"}`}>{prev.materi}</p></div>
          <div className="p-1.5 rounded bg-white border border-slate-100"><p className="text-[10px] text-slate-400">Asesmen</p><p className={`font-semibold ${prev.asesmen==="Ada"?"text-emerald-600":"text-amber-600"}`}>{prev.asesmen}</p></div>
        </div>
        <div className="h-36 bg-white rounded-lg border border-slate-200 p-3 overflow-y-auto space-y-1.5 text-slate-600 leading-relaxed">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1 text-[11px]"><span className="font-bold text-slate-800">MI SIROJUL HUDA</span><span className="text-slate-400">TA 2026/2027</span></div>
          <p className="font-semibold text-slate-800">{prev.judul}</p>
          <p><strong>Capaian:</strong> Peserta didik mampu memahami kompetensi dasar mapel {prev.mapel} sesuai standar Kemenag.</p>
          <p><strong>Kegiatan:</strong> Eksplorasi materi, diskusi kelompok terarah, dan latihan pemahaman kontekstual.</p>
          <p><strong>Asesmen:</strong> Penilaian sikap dan tugas formatif harian.</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1 border-t border-slate-100">
        <button className={sm} onClick={()=>setPrev(null)}>Tutup</button>
        <button className="btn !py-1 text-xs" onClick={()=>{downloadModuleDoc(prev);if(addLog)addLog("Unduh modul","Verifikasi");}}>Unduh Dokumen</button>
      </div>
    </Modal>}
  </div>;
}

