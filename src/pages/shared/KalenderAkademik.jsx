import {useState} from "react";
import {Head,Th,Modal,inp,sm,ConfirmModal,toast} from "../../components/common/CommonUI.jsx";
import {crudConfig,kalenderInit} from "../../data.js";
import {api} from "../../services/api.js";

export function KalenderAkademik({user,rows=kalenderInit,setRows,addLog}){
  const cfg=crudConfig.kalender;
  const canEdit=!user||user.role!=="guru";
  const [localRows,setLocalRows]=useState(()=>rows.map(x=>({...x})));
  const data=setRows?rows:localRows;
  const updateData=setRows||setLocalRows;

  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const cols=cfg.cols;

  const openAdd=()=>{const empty={tanggal:"",agenda:"",jenis:"Agenda"};setForm(empty);setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=async()=>{
    const r=data.find(x=>x.id===confirmDel);
    try{await api.deleteKalender(confirmDel);}catch{}
    updateData(data.filter(x=>x.id!==confirmDel));
    setConfirmDel(null);
    toast(`Agenda "${r?.agenda||""}" dihapus`,"warn");
    if(addLog)addLog("Hapus agenda kalender","Kalender");
  };
  const saveForm=async e=>{
    e.preventDefault();
    if(!String(form.tanggal||"").trim()||!String(form.agenda||"").trim())return toast("Tanggal dan agenda wajib diisi","error");
    const clean={...form,tanggal:form.tanggal.trim(),agenda:form.agenda.trim()};
    if(modal==="add"){
      let saved={id:Date.now(),...clean};
      try{saved=await api.createKalender(clean);}catch{}
      updateData([saved,...data]);toast("Agenda kalender disimpan ke database","success");if(addLog)addLog("Tambah agenda kalender","Kalender");
    }else{
      let saved={...clean,id:clean._id};
      try{saved=await api.updateKalender(clean._id,clean);}catch{}
      updateData(data.map(r=>r.id===clean._id?{...r,...saved}:r));toast("Agenda kalender diperbarui","success");if(addLog)addLog("Edit agenda kalender","Kalender");
    }
    setModal(null);
  };
  const filtered=data.filter(r=>cols.some(([key])=>String(r[key]||"").toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Kalender Akademik Madrasah">{canEdit&&<button className="btn" onClick={openAdd}>Tambah agenda</button>}</Head>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari agenda atau tanggal" value={q} onChange={e=>setQ(e.target.value)}/>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={canEdit?[...cols.map(([,l])=>l),"Aksi"]:cols.map(([,l])=>l)}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
        {canEdit&&<td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></div></td>}
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length+(canEdit?1:0)} className="px-4 py-10 text-center text-slate-400">Tidak ada agenda ditemukan.</td></tr>}
    </tbody></table></div>

    {canEdit&&confirmDel&&<ConfirmModal msg="Agenda yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {canEdit&&modal&&<Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal==="add"?"Tambah Agenda Baru":"Edit Agenda Kalender"}</h3>
      {cols.map(([key,label])=><div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        {cfg.opts[key]?<select required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}>
          <option value="">Pilih {label}</option>
          {cfg.opts[key].map(o=><option key={o}>{o}</option>)}
        </select>:<input required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={key==="tanggal"?"Format: 26 Nov 2026":`Masukkan ${label}`}/>}
      </div>)}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={sm} onClick={()=>setModal(null)}>Batal</button>
        <button type="submit" className="btn">Simpan</button>
      </div>
    </form></Modal>}
  </div>;
}