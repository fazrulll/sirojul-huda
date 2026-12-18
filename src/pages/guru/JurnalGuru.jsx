import {useState} from "react";
import {Head,Th,Modal,inp,sm,ConfirmModal,toast} from "../../components/common/CommonUI.jsx";
import {crudConfig,jurnalInit,mapelInit} from "../../data.js";
import {api} from "../../services/api.js";

export function JurnalGuru({rows=jurnalInit,setRows,mapels=mapelInit,addLog}){
  const cfg=crudConfig.jurnal;
  const [localRows,setLocalRows]=useState(()=>rows.map(x=>({...x})));
  const data=setRows?rows:localRows;
  const updateData=setRows||setLocalRows;

  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const cols=cfg.cols;

  const openAdd=()=>{
    const today=new Date().toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"});
    setForm({tanggal:today,kelas:"4",mapel:mapels[0]?.nama||"Fiqih",materi:"",hadir:"28/30"});
    setModal("add");
  };
  const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=async()=>{
    const r=data.find(x=>x.id===confirmDel);
    try{await api.deleteJurnal(confirmDel);}catch{}
    updateData(data.filter(x=>x.id!==confirmDel));
    setConfirmDel(null);
    toast(`Jurnal "${r?.materi||""}" dihapus`,"warn");
    if(addLog)addLog("Hapus jurnal","Jurnal Mengajar");
  };
  const saveForm=async e=>{
    e.preventDefault();
    if(!String(form.materi||"").trim()||!String(form.tanggal||"").trim())return toast("Tanggal dan materi pokok wajib diisi","error");
    const clean={...form,tanggal:form.tanggal.trim(),materi:form.materi.trim(),hadir:String(form.hadir||"-").trim()};
    if(modal==="add"){
      let saved={id:Date.now(),...clean};
      try{saved=await api.createJurnal(clean,mapels);}catch{}
      updateData([saved,...data]);toast("Jurnal mengajar disimpan ke database","success");if(addLog)addLog("Tambah jurnal","Jurnal Mengajar");
    }else{
      let saved={...clean,id:clean._id};
      try{saved=await api.updateJurnal(clean._id,clean,mapels);}catch{}
      updateData(data.map(r=>r.id===clean._id?{...r,...saved}:r));toast("Jurnal mengajar diperbarui","success");if(addLog)addLog("Edit jurnal","Jurnal Mengajar");
    }
    setModal(null);
  };
  const filtered=data.filter(r=>cols.some(([key])=>String(r[key]||"").toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Jurnal Mengajar Guru"><button className="btn" onClick={openAdd}>Tambah jurnal</button></Head>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari materi atau mapel" value={q} onChange={e=>setQ(e.target.value)}/>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Aksi"]}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
        <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></div></td>
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length+1} className="px-4 py-10 text-center text-slate-400">Tidak ada data jurnal mengajar.</td></tr>}
    </tbody></table></div>

    {confirmDel&&<ConfirmModal msg="Jurnal yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {modal&&<Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal==="add"?"Tambah Jurnal Mengajar":"Edit Jurnal Mengajar"}</h3>
      <div><label className="text-xs text-slate-500">Tanggal</label><input required className={inp} value={form.tanggal||""} onChange={e=>setForm({...form,tanggal:e.target.value})} placeholder="Misal: 26 Nov 2026"/></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-slate-500">Kelas</label>
          <select className={inp} value={form.kelas||"4"} onChange={e=>setForm({...form,kelas:e.target.value})}>{[1,2,3,4,5,6].map(c=><option key={c} value={String(c)}>Kelas {c}</option>)}</select>
        </div>
        <div>
          <label className="text-xs text-slate-500">Mata Pelajaran</label>
          <select className={inp} value={form.mapel||""} onChange={e=>setForm({...form,mapel:e.target.value})}>{mapels.map(m=><option key={m.id} value={m.nama}>{m.nama}</option>)}</select>
        </div>
      </div>
      <div><label className="text-xs text-slate-500">Materi Pokok</label><input required className={inp} value={form.materi||""} onChange={e=>setForm({...form,materi:e.target.value})} placeholder="Materi yang diajarkan"/></div>
      <div><label className="text-xs text-slate-500">Kehadiran Siswa</label><input required className={inp} value={form.hadir||""} onChange={e=>setForm({...form,hadir:e.target.value})} placeholder="Misal: 28/30"/></div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={sm} onClick={()=>setModal(null)}>Batal</button>
        <button type="submit" className="btn">Simpan</button>
      </div>
    </form></Modal>}
  </div>;
}