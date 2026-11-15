import {useState} from "react";
import {Head,Th,Modal,inp,sm,nilaiAkhir} from "../../components/common/CommonUI.jsx";
import {crudConfig,nilaiInit} from "../../data.js";

export function NilaiGuru(){
  const cfg=crudConfig.nilai;
  const [rows,setRows]=useState(()=>nilaiInit.map(x=>({...x})));
  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const cols=cfg.cols;

  const openAdd=()=>{const empty={};cols.forEach(([key])=>empty[key]="");setForm(empty);setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
  const del=id=>{if(window.confirm("Yakin ingin menghapus nilai ini?"))setRows(rows.filter(r=>r.id!==id))};
  const saveForm=()=>{
    if(modal==="add"){setRows([{id:Date.now(),...form},...rows])}
    else{setRows(rows.map(r=>r.id===form._id?{...r,...form}:r))}
    setModal(null);
  };
  const filtered=rows.filter(r=>cols.some(([key])=>String(r[key]).toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Input dan Rekap Nilai Siswa" f={cfg.f}><button className="btn" onClick={openAdd}>Tambah nilai</button></Head>
    <div className="flex items-center justify-between gap-3 mb-4">
      <input className={inp+" max-w-xs"} placeholder="Cari nama siswa" value={q} onChange={e=>setQ(e.target.value)}/>
      <span className="text-xs text-slate-500 hidden sm:inline">Formula: 20% Harian + 20% Tugas + 30% UTS + 30% UAS</span>
    </div>
    <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Nilai Akhir","Aksi"]}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
        <td className="px-4 py-3 font-semibold text-brand-700">{nilaiAkhir(r)}</td>
        <td className="px-4 py-3 flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm} onClick={()=>del(r.id)}>Hapus</button></td>
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length+2} className="px-4 py-10 text-center text-slate-400">Tidak ada data nilai siswa.</td></tr>}
    </tbody></table></div>
    {modal&&<Modal>
      <h3 className="font-semibold">{modal==="add"?"Tambah Nilai Siswa":"Edit Nilai Siswa"}</h3>
      {cols.map(([key,label])=><div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <input className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:["harian","tugas","uts","uas"].includes(key)?Number(e.target.value)||0:e.target.value})} type={["harian","tugas","uts","uas"].includes(key)?"number":"text"} placeholder={`Masukkan ${label}`}/>
      </div>)}
      <div className="flex justify-end gap-2 pt-2">
        <button className={sm} onClick={()=>setModal(null)}>Batal</button>
        <button className="btn" onClick={saveForm}>Simpan</button>
      </div>
    </Modal>}
  </div>;
}

