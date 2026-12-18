import {useState} from "react";
import {Head,Modal,inp,sm,ConfirmModal,toast,Pagination,SortTh} from "../../components/common/CommonUI.jsx";
import {crudConfig,guruInit} from "../../data.js";
import {api} from "../../services/api.js";

const PER=8;
export function GuruOperator({rows=guruInit,setRows,addLog}){
  const cfg=crudConfig.guru;
  const [localRows,setLocalRows]=useState(()=>rows.map(x=>({...x})));
  const data=setRows?rows:localRows;
  const updateData=setRows||setLocalRows;

  const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
  const [confirmDel,setConfirmDel]=useState(null);
  const [page,setPage]=useState(1);
  const [sort,setSort]=useState(["nama","asc"]);
  const cols=cfg.cols;

  const onSort=k=>{setSort(s=>s[0]===k?[k,s[1]==="asc"?"desc":"asc"]:[k,"asc"]);setPage(1);};
  const openAdd=()=>{const e={};cols.forEach(([k])=>e[k]="");e.aktif="Aktif";setForm(e);setModal("add")};
  const openEdit=row=>{const d={};cols.forEach(([k])=>d[k]=row[k]??"");setForm({...d,_id:row.id});setModal("edit")};
  const doDel=async()=>{
    const r=data.find(x=>x.id===confirmDel);
    try{await api.deleteGuru(confirmDel);}catch{}
    updateData(data.filter(x=>x.id!==confirmDel));
    setConfirmDel(null);
    toast(`Data guru "${r?.nama||""}" dihapus`,"warn");
    if(addLog)addLog("Hapus guru","Guru");
  };
  const saveForm=async e=>{
    e.preventDefault();
    if(!String(form.nuptk||"").trim()||!String(form.nama||"").trim())return toast("NUPTK dan nama guru wajib diisi","error");
    const clean={...form,nuptk:form.nuptk.trim(),nama:form.nama.trim()};
    if(modal==="add"){
      let saved={id:Date.now(),...clean};
      try{saved=await api.createGuru(clean);}catch(err){if(err?.status===409||err?.code==="23505")return toast("NUPTK sudah terdaftar di database","error");}
      updateData([saved,...data]);toast("Guru baru disimpan ke database","success");if(addLog)addLog("Tambah guru","Guru");
    }else{
      let saved={...clean,id:clean._id};
      try{saved=await api.updateGuru(clean._id,clean);}catch(err){if(err?.status===409||err?.code==="23505")return toast("NUPTK sudah dipakai guru lain","error");}
      updateData(data.map(r=>r.id===clean._id?{...r,...saved}:r));toast("Data guru diperbarui","success");if(addLog)addLog("Edit guru","Guru");
    }
    setModal(null);
  };

  const filtered=data.filter(r=>cols.some(([k])=>String(r[k]||"").toLowerCase().includes(q.toLowerCase())));
  const sorted=[...filtered].sort((a,b)=>{const v=String(a[sort[0]]||"").localeCompare(String(b[sort[0]]||""));return sort[1]==="asc"?v:-v;});
  const paged=sorted.slice((page-1)*PER,page*PER);

  const sortCols=[...cols.map(([k,l])=>[k,l]),"Aksi"];

  return <div>
    <Head t="Pengelolaan Data Guru"><button className="btn" onClick={openAdd}>Tambah guru</button></Head>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari nama atau NUPTK guru" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
    <div className="card overflow-x-auto"><table className="w-full text-sm">
      <SortTh cols={sortCols} sort={sort} onSort={onSort}/>
      <tbody>
        {paged.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
          {cols.map(([k])=><td key={k} className="px-4 py-3">{r[k]}</td>)}
          <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm+" !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={()=>setConfirmDel(r.id)}>Hapus</button></div></td>
        </tr>)}
        {!paged.length&&<tr><td colSpan={cols.length+1} className="px-4 py-10 text-center text-slate-400">Tidak ada data guru.</td></tr>}
      </tbody>
    </table></div>
    <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage}/>

    {confirmDel&&<ConfirmModal msg="Data guru yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={()=>setConfirmDel(null)}/>}

    {modal&&<Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal==="add"?"Tambah Guru Baru":"Edit Data Guru"}</h3>
      {cols.map(([key,label])=><div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        {cfg.opts[key]?<select required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}>
          <option value="">Pilih {label}</option>{cfg.opts[key].map(o=><option key={o}>{o}</option>)}
        </select>:<input required className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={`Masukkan ${label}`}/>}
      </div>)}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className={sm} onClick={()=>setModal(null)}>Batal</button><button type="submit" className="btn">Simpan</button></div>
    </form></Modal>}
  </div>;
}