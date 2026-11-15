import {useState} from "react";
import {Head,Th,Modal,inp,sm,ConfirmModal,toast,Pagination} from "../../components/common/CommonUI.jsx";
import {crudConfig,jadwalInit} from "../../data.js";

const PER=8;
export function JadwalOperator(){
  const cfg=crudConfig.jadwal;
  const [rows,setRows]=useState(()=>jadwalInit.map(x=>({...x})));
  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const [page,setPage]=useState(1);
  const cols=cfg.cols;

  const openAdd=()=>{const e={};cols.forEach(([k])=>e[k]="");setForm(e);setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([k])=>d[k]=row[k]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=()=>{setRows(rows.filter(r=>r.id!==confirmDel));setConfirmDel(null);toast("Jadwal berhasil dihapus","warn");};
  const saveForm=()=>{
    if(modal==="add"){setRows([{id:Date.now(),...form},...rows]);toast("Jadwal berhasil ditambahkan","success");}
    else{setRows(rows.map(r=>r.id===form._id?{...r,...form}:r));toast("Jadwal berhasil diperbarui","success");}
    setModal(null);
  };
  const filtered=rows.filter(r=>cols.some(([k])=>String(r[k]).toLowerCase().includes(q.toLowerCase())));
  const paged=filtered.slice((page-1)*PER,page*PER);

  return <div>
    <Head t="Pengelolaan Jadwal Mengajar" f={cfg.f}><button className="btn" onClick={openAdd}>Tambah jadwal</button></Head>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari hari, guru, atau kelas" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
    <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Aksi"]}/><tbody>
      {paged.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
        {cols.map(([k])=><td key={k} className="px-4 py-3">{r[k]}</td>)}
        <td className="px-4 py-3 flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></td>
      </tr>)}
      {!paged.length&&<tr><td colSpan={cols.length+1} className="px-4 py-10 text-center text-slate-400">Tidak ada jadwal ditemukan.</td></tr>}
    </tbody></table></div>
    <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage}/>

    {confirmDel&&<ConfirmModal msg="Jadwal yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {modal&&<Modal>
      <h3 className="font-semibold">{modal==="add"?"Tambah Jadwal Mengajar":"Edit Jadwal Mengajar"}</h3>
      {cols.map(([key,label])=><div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        {cfg.opts[key]?<select className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}>
          <option value="">Pilih {label}</option>{cfg.opts[key].map(o=><option key={o}>{o}</option>)}
        </select>:<input className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={`Masukkan ${label}`}/>}
      </div>)}
      <div className="flex justify-end gap-2 pt-2"><button className={sm} onClick={()=>setModal(null)}>Batal</button><button className="btn" onClick={saveForm}>Simpan</button></div>
    </Modal>}
  </div>;
}
