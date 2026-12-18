import {useState} from "react";
import {Head,Th,Modal,inp,sm,ConfirmModal,toast,Pagination} from "../../components/common/CommonUI.jsx";
import {crudConfig,jadwalInit,mapelInit,guruInit} from "../../data.js";
import {api} from "../../services/api.js";

const PER=8;
export function JadwalOperator({rows=jadwalInit,setRows,mapels=mapelInit,gurus=guruInit,addLog}){
  const cfg=crudConfig.jadwal;
  const [localRows,setLocalRows]=useState(()=>rows.map(x=>({...x})));
  const data=setRows?rows:localRows;
  const updateData=setRows||setLocalRows;

  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const [page,setPage]=useState(1);
  const cols=cfg.cols;

  const openAdd=()=>{setForm({hari:"Senin",jam:"",kelas:"4",mapel:mapels[0]?.nama||"",guru:gurus[0]?.nama||""});setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([k])=>d[k]=row[k]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=async()=>{
    try{await api.deleteJadwal(confirmDel);}catch{}
    updateData(data.filter(r=>r.id!==confirmDel));
    setConfirmDel(null);
    toast("Jadwal berhasil dihapus","warn");
    if(addLog)addLog("Hapus jadwal","Jadwal Mengajar");
  };
  const saveForm=async e=>{
    e.preventDefault();
    if(!String(form.jam||"").trim()||!String(form.mapel||"").trim())return toast("Jam dan mata pelajaran wajib diisi","error");
    if(modal==="add"){
      let saved={id:Date.now(),...form};
      try{saved=await api.createJadwal(form,mapels,gurus);}catch{}
      updateData([saved,...data]);toast("Jadwal disimpan ke database","success");if(addLog)addLog("Tambah jadwal","Jadwal Mengajar");
    }else{
      let saved={...form,id:form._id};
      try{saved=await api.updateJadwal(form._id,form,mapels,gurus);}catch{}
      updateData(data.map(r=>r.id===form._id?{...r,...saved}:r));toast("Jadwal diperbarui","success");if(addLog)addLog("Edit jadwal","Jadwal Mengajar");
    }
    setModal(null);
  };
  const filtered=data.filter(r=>cols.some(([k])=>String(r[k]||"").toLowerCase().includes(q.toLowerCase())));
  const paged=filtered.slice((page-1)*PER,page*PER);

  return <div>
    <Head t="Pengelolaan Jadwal Mengajar"><button className="btn" onClick={openAdd}>Tambah jadwal</button></Head>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari hari, guru, atau kelas" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Aksi"]}/><tbody>
      {paged.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([k])=><td key={k} className="px-4 py-3">{r[k]}</td>)}
        <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></div></td>
      </tr>)}
      {!paged.length&&<tr><td colSpan={cols.length+1} className="px-4 py-10 text-center text-slate-400">Tidak ada jadwal ditemukan.</td></tr>}
    </tbody></table></div>
    <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage}/>

    {confirmDel&&<ConfirmModal msg="Jadwal yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {modal&&<Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal==="add"?"Tambah Jadwal Mengajar":"Edit Jadwal Mengajar"}</h3>
      {cols.map(([key,label])=><div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        {cfg.opts[key]?<select required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}>
          <option value="">Pilih {label}</option>{cfg.opts[key].map(o=><option key={o}>{o}</option>)}
        </select>:key==="mapel"?<>
          <input list="daftar-mapel-jadwal" required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder="Pilih atau ketik mapel"/>
          <datalist id="daftar-mapel-jadwal">{mapels.map(m=><option key={m.id} value={m.nama}/>)}</datalist>
        </>:key==="guru"?<>
          <input list="daftar-guru-jadwal" required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder="Pilih atau ketik guru"/>
          <datalist id="daftar-guru-jadwal">{gurus.map(g=><option key={g.id} value={g.nama}/>)}</datalist>
        </>:<input required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={key==="jam"?"Contoh: 07.00-08.10":`Masukkan ${label}`}/>}
      </div>)}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className={sm} onClick={()=>setModal(null)}>Batal</button><button type="submit" className="btn">Simpan</button></div>
    </form></Modal>}
  </div>;
}