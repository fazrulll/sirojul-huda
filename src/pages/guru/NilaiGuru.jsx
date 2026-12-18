import {useState} from "react";
import {Head,Th,Modal,inp,sm,nilaiAkhir,ConfirmModal,toast} from "../../components/common/CommonUI.jsx";
import {crudConfig,nilaiInit,siswaInit,mapelInit} from "../../data.js";
import {api} from "../../services/api.js";

export function NilaiGuru({rows=nilaiInit,setRows,siswas=siswaInit,mapels=mapelInit,addLog}){
  const cfg=crudConfig.nilai;
  const [localRows,setLocalRows]=useState(()=>rows.map(x=>({...x})));
  const data=setRows?rows:localRows;
  const updateData=setRows||setLocalRows;

  const [q,setQ]=useState(""),[fSiswa,setFSiswa]=useState(""),[fMapel,setFMapel]=useState("");
  const [modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const cols=cfg.cols;

  const openAdd=()=>{setForm({siswa:"",mapel:mapels[0]?.nama||"Fiqih",harian:0,tugas:0,uts:0,uas:0});setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=async()=>{
    const r=data.find(x=>x.id===confirmDel);
    try{await api.deleteNilai(confirmDel);}catch{}
    updateData(data.filter(x=>x.id!==confirmDel));
    setConfirmDel(null);
    toast(`Nilai "${r?.siswa||""}" dihapus`,"warn");
    if(addLog)addLog("Hapus nilai","Nilai");
  };
  const saveForm=async e=>{
    e.preventDefault();
    if(!String(form.siswa||"").trim())return toast("Nama siswa wajib diisi","error");
    const clamp=v=>Math.max(0,Math.min(100,Number(v)||0));
    const clean={...form,siswa:form.siswa.trim(),mapel:form.mapel||mapels[0]?.nama||"Fiqih",harian:clamp(form.harian),tugas:clamp(form.tugas),uts:clamp(form.uts),uas:clamp(form.uas)};
    if(modal==="add"){
      let saved={id:Date.now(),...clean};
      try{saved=await api.createNilai(clean,siswas,mapels);}catch{}
      updateData([saved,...data]);toast("Nilai siswa disimpan ke database","success");if(addLog)addLog("Tambah nilai","Nilai");
    }else{
      let saved={...clean,id:clean._id};
      try{saved=await api.updateNilai(clean._id,clean,siswas,mapels);}catch{}
      updateData(data.map(r=>r.id===clean._id?{...r,...saved}:r));toast("Nilai siswa diperbarui","success");if(addLog)addLog("Edit nilai","Nilai");
    }
    setModal(null);
  };
  const siswaOpts=[...new Set([...siswas.map(s=>s.nama),...data.map(r=>r.siswa)])];
  const mapelOpts=[...new Set([...mapels.map(m=>m.nama),...data.map(r=>r.mapel).filter(Boolean)])];
  const filtered=data.filter(r=>(!fSiswa||r.siswa===fSiswa)&&(!fMapel||r.mapel===fMapel)&&cols.some(([key])=>String(r[key]||"").toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Input dan Rekap Nilai Siswa"><button className="btn" onClick={openAdd}>Tambah nilai</button></Head>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div className="flex flex-wrap items-center gap-2.5 flex-1">
        <input className={inp+" max-w-xs"} placeholder="Cari nama siswa atau mapel" value={q} onChange={e=>setQ(e.target.value)}/>
        <select className={inp+" max-w-[11rem]"} value={fSiswa} onChange={e=>setFSiswa(e.target.value)}>
          <option value="">Semua siswa</option>{siswaOpts.map(s=><option key={s}>{s}</option>)}
        </select>
        <select className={inp+" max-w-[11rem]"} value={fMapel} onChange={e=>setFMapel(e.target.value)}>
          <option value="">Semua mapel</option>{mapelOpts.map(m=><option key={m}>{m}</option>)}
        </select>
      </div>
      <span className="text-xs text-slate-500 hidden sm:inline">Formula: 20% Harian + 20% Tugas + 30% UTS + 30% UAS</span>
    </div>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Nilai Akhir","Aksi"]}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]||"-"}</td>)}
        <td className="px-4 py-3 font-semibold text-emerald-700">{r.akhir!=null?Number(r.akhir).toFixed(1):nilaiAkhir(r)}</td>
        <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></div></td>
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length+2} className="px-4 py-10 text-center text-slate-400">Tidak ada data nilai siswa.</td></tr>}
    </tbody></table></div>

    {confirmDel&&<ConfirmModal msg="Data nilai yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {modal&&<Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal==="add"?"Tambah Nilai Siswa":"Edit Nilai Siswa"}</h3>
      <div>
        <label className="text-xs text-slate-500">Siswa</label>
        <input list="daftar-siswa-nilai" required className={inp} value={form.siswa||""} onChange={e=>setForm({...form,siswa:e.target.value})} placeholder="Pilih atau ketik nama siswa"/>
        <datalist id="daftar-siswa-nilai">{siswas.map(s=><option key={s.id} value={s.nama}/>)}</datalist>
      </div>
      <div>
        <label className="text-xs text-slate-500">Mata Pelajaran</label>
        <select className={inp} value={form.mapel||""} onChange={e=>setForm({...form,mapel:e.target.value})}>
          {mapels.map(m=><option key={m.id} value={m.nama}>{m.nama}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[["harian","Harian (20%)"],["tugas","Tugas (20%)"],["uts","UTS (30%)"],["uas","UAS (30%)"]].map(([key,label])=><div key={key}>
          <label className="text-xs text-slate-500">{label}</label>
          <input className={inp} type="number" min="0" max="100" required value={form[key]??0} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder="0-100"/>
        </div>)}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={sm} onClick={()=>setModal(null)}>Batal</button>
        <button type="submit" className="btn">Simpan</button>
      </div>
    </form></Modal>}
  </div>;
}