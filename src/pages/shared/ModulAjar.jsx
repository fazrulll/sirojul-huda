import {useState} from "react";
import {Head,Th,Modal,Badge,IconFile,inp,sm,ConfirmModal,toast} from "../../components/common/CommonUI.jsx";
import {mapelInit} from "../../data.js";

export function ModulAjar({user,modules,setModules,history,setHistory,addNotif}){
  const r=user.role;
  const mapel=[...new Set([...modules.map(m=>m.mapel),...mapelInit.map(m=>m.nama)])];
  const [q,setQ]=useState(""),[mp,setMp]=useState(""),[st,setSt]=useState("");
  const [up,setUp]=useState(false),[err,setErr]=useState("");
  const [edit,setEdit]=useState(null),[editData,setEditData]=useState({});
  const [prev,setPrev]=useState(null);
  const [confirmDel,setConfirmDel]=useState(null);

  const list=modules.filter(m=>m.judul.toLowerCase().includes(q.toLowerCase())&&(!mp||m.mapel===mp)&&(!st||m.status===st));

  const setStatus=(id,status,catatan="")=>{
    const m=modules.find(x=>x.id===id);
    setModules(modules.map(x=>x.id===id?{...x,status,catatan}:x));
    setHistory([{id:Date.now(),modulId:id,judul:m.judul,aksi:status,oleh:user.name,waktu:new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),catatan},...history]);
    if(status==="Diajukan"){addNotif(`Modul "${m.judul}" diajukan untuk verifikasi`,["kepala","operator"]);toast(`Modul "${m.judul}" berhasil diajukan`,"success");}
  };

  const save=e=>{
    e.preventDefault();
    const d=new FormData(e.target),f=d.get("file");
    if(!/\.(pdf|docx|pptx)$/i.test(f.name)||f.size>10*1048576)return setErr("File harus PDF, DOCX, atau PPTX maksimal 10 MB.");
    const nm={id:Date.now(),judul:d.get("judul"),mapel:d.get("mapel"),kelas:d.get("kelas"),guru:user.name,ta:"2026/2027",status:"Draft",file:f.name,tujuan:"Belum",materi:"Belum",asesmen:"Belum"};
    setModules([nm,...modules]);setUp(false);setErr("");
    addNotif(`Modul baru "${nm.judul}" disimpan sebagai draft`,["operator"]);
    toast(`Modul "${nm.judul}" tersimpan sebagai draft`,"info");
  };

  const openEdit=m=>{setEdit(m.id);setEditData({judul:m.judul,mapel:m.mapel,kelas:m.kelas});setErr("");};
  const saveEdit=e=>{
    e.preventDefault();
    const d=new FormData(e.target),f=d.get("file");
    if(f&&f.name&&f.size>0&&(!/\.(pdf|docx|pptx)$/i.test(f.name)||f.size>10*1048576))return setErr("File harus PDF, DOCX, atau PPTX maksimal 10 MB.");
    setModules(modules.map(m=>m.id===edit?{...m,...editData,file:f&&f.name&&f.size>0?f.name:m.file}:m));
    setEdit(null);setErr("");toast("Perubahan modul berhasil disimpan","success");
  };
  const doDelete=()=>{
    const m=modules.find(x=>x.id===confirmDel);
    setModules(modules.filter(x=>x.id!==confirmDel));
    setConfirmDel(null);toast(`Modul "${m?.judul}" dihapus`,"warn");
  };

  return <div>
    <Head t="Penyimpanan Modul Ajar" f={["M3-01","M3-03","M3-04","M3-05","M3-06","M3-07","M3-08"]}>
      {r==="guru"&&<button className="btn" onClick={()=>setUp(true)}>Unggah modul</button>}
    </Head>
    <div className="flex flex-wrap gap-3 mb-4">
      <input className={inp+" max-w-xs"} placeholder="Cari judul modul" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className={inp+" max-w-[11rem]"} value={mp} onChange={e=>setMp(e.target.value)}>
        <option value="">Semua mapel</option>{mapel.map(x=><option key={x}>{x}</option>)}
      </select>
      <select className={inp+" max-w-[11rem]"} value={st} onChange={e=>setSt(e.target.value)}>
        <option value="">Semua status</option><option value="Draft">Draft</option><option value="Diajukan">Diajukan</option><option value="Disetujui">Disetujui</option><option value="Revisi">Revisi</option>
      </select>
    </div>
    <div className="glass overflow-x-auto"><table className="w-full text-sm">
      <Th c={["Judul Modul","Mapel","Kelas","Guru Pengampu","Status","Aksi"]}/>
      <tbody>
        {list.map(m=><tr key={m.id} className="border-b border-slate-50 hover:bg-brand-50/50">
          <td className="px-4 py-3">{m.judul}{m.catatan&&<p className="text-xs text-rose-600">Catatan revisi: {m.catatan}</p>}{m.file&&<p className="text-xs text-slate-400"><IconFile/>{m.file}</p>}</td>
          <td className="px-4 py-3">{m.mapel}</td><td className="px-4 py-3">{m.kelas}</td><td className="px-4 py-3">{m.guru}</td>
          <td className="px-4 py-3"><Badge s={m.status}/></td>
          <td className="px-4 py-3 flex flex-wrap gap-1.5">
            <button className={sm} onClick={()=>setPrev(m)}>Pratinjau</button>
            {r==="guru"&&m.guru===user.name&&["Draft","Revisi"].includes(m.status)&&<button className={sm} onClick={()=>setStatus(m.id,"Diajukan")}>Ajukan</button>}
            {r==="guru"&&m.guru===user.name&&["Draft","Revisi"].includes(m.status)&&<button className={sm} onClick={()=>openEdit(m)}>Edit</button>}
            {r==="guru"&&m.guru===user.name&&m.status==="Draft"&&<button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(m.id)}>Hapus</button>}
          </td>
        </tr>)}
        {!list.length&&<tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">Tidak ada modul yang cocok.</td></tr>}
      </tbody>
    </table></div>

    {confirmDel&&<ConfirmModal msg="Modul yang dihapus tidak dapat dikembalikan." onOk={doDelete} onCancel={()=>setConfirmDel(null)}/>}

    {up&&<Modal><form onSubmit={save} className="space-y-3">
      <h3 className="font-semibold text-brand-900">Unggah Modul Ajar Baru</h3>
      <input name="judul" required className={inp} placeholder="Judul modul ajar"/>
      <select name="mapel" className={inp}>{mapel.map(x=><option key={x}>{x}</option>)}</select>
      <select name="kelas" className={inp}>{[1,2,3,4,5,6].map(x=><option key={x} value={x}>Kelas {x}</option>)}</select>
      <input name="file" type="file" required accept=".pdf,.docx,.pptx" className={inp}/>
      {err&&<p className="text-sm text-rose-600">{err}</p>}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className={sm} onClick={()=>setUp(false)}>Batal</button><button className="btn">Simpan draft</button></div>
    </form></Modal>}

    {edit&&<Modal><form onSubmit={saveEdit} className="space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="font-semibold text-brand-900">Edit Metadata &amp; Berkas Modul</h3>
        <span className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded border border-brand-100">M3-03</span>
      </div>
      <div><label className="text-xs text-slate-500">Judul Modul</label><input required className={inp} value={editData.judul} onChange={e=>setEditData({...editData,judul:e.target.value})}/></div>
      <div><label className="text-xs text-slate-500">Mata Pelajaran</label><select className={inp} value={editData.mapel} onChange={e=>setEditData({...editData,mapel:e.target.value})}>{mapel.map(x=><option key={x}>{x}</option>)}</select></div>
      <div><label className="text-xs text-slate-500">Tingkat Kelas</label><select className={inp} value={editData.kelas} onChange={e=>setEditData({...editData,kelas:e.target.value})}>{[1,2,3,4,5,6].map(x=><option key={x} value={x}>Kelas {x}</option>)}</select></div>
      <div><label className="text-xs text-slate-500">Ganti berkas (opsional)</label><input name="file" type="file" accept=".pdf,.docx,.pptx" className={inp}/></div>
      {err&&<p className="text-sm text-rose-600">{err}</p>}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className={sm} onClick={()=>setEdit(null)}>Batal</button><button className="btn">Simpan perubahan</button></div>
    </form></Modal>}

    {prev&&<Modal>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div><h3 className="font-semibold text-brand-900">{prev.judul}</h3><p className="text-xs text-slate-500">{prev.mapel} · Kelas {prev.kelas} · {prev.guru}</p></div>
        <span className="text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">M3-05</span>
      </div>
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
        <div className="flex items-center justify-between"><span className="font-medium text-slate-700"><IconFile/> {prev.file||"modul.pdf"}</span><Badge s={prev.status}/></div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["Tujuan",prev.tujuan],["Materi",prev.materi],["Asesmen",prev.asesmen]].map(([k,v])=><div key={k} className="p-1.5 rounded bg-white border border-slate-100"><p className="text-[10px] text-slate-400">{k}</p><p className={`font-semibold ${v==="Ada"?"text-emerald-600":"text-amber-600"}`}>{v}</p></div>)}
        </div>
        <div className="h-36 bg-white rounded-lg border border-slate-200 p-3 overflow-y-auto space-y-1.5 text-slate-600 leading-relaxed">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1 text-[11px]"><span className="font-bold text-brand-900">MI SIROJUL HUDA</span><span className="text-slate-400">TA 2026/2027</span></div>
          <p className="font-semibold text-slate-800">{prev.judul}</p>
          <p><strong>Capaian:</strong> Peserta didik mampu memahami kompetensi dasar mapel {prev.mapel} sesuai standar Kemenag.</p>
          <p><strong>Kegiatan:</strong> Eksplorasi materi, diskusi kelompok terarah, dan latihan pemahaman kontekstual.</p>
          <p><strong>Asesmen:</strong> Penilaian sikap dan tugas formatif harian.</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1 border-t border-slate-100">
        <button className={sm} onClick={()=>setPrev(null)}>Tutup</button>
        <button className="btn !py-1 text-xs" onClick={()=>{toast(`Mengunduh: ${prev.file||"modul.pdf"}`,"info");setPrev(null);}}>Unduh Dokumen</button>
      </div>
    </Modal>}
  </div>;
}
