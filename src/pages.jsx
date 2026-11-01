import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {modulesInit,logs,pages,crudConfig,guruInit,jadwalInit,siswaInit,jurnalInit,nilaiInit,kalenderInit,penggunaInit,historyInit,mapelInit} from "./data.js";
export const inp="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-300";
const col={Draft:"bg-slate-100 text-slate-600",Diajukan:"bg-amber-100 text-amber-700",Disetujui:"bg-emerald-100 text-emerald-700",Revisi:"bg-rose-100 text-rose-700"};
const Badge=({s})=><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${col[s]||"bg-slate-100 text-slate-600"}`}>{s}</span>;
const Head=({t,f=[],children})=><div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-bold text-brand-900">{t}</h2><div className="mt-2 flex flex-wrap gap-1.5">{f.map(x=><span key={x} className="text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">{x}</span>)}</div></div>{children}</div>;
const Modal=({children})=><div className="fixed inset-0 z-50 grid place-items-center bg-brand-900/40 backdrop-blur-sm p-4"><div className="glass !bg-white p-6 w-full max-w-md space-y-3">{children}</div></div>;
const Th=({c})=><thead><tr className="text-left text-xs text-slate-500 border-b border-slate-100">{c.map(h=><th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>;
const sm="text-xs px-2.5 py-1 rounded-lg border border-brand-100 text-brand-700 hover:bg-brand-50";
// SVG icons
const IconFile=()=><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5 inline -mt-0.5 mr-0.5"><path d="M4 1h5l4 4v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/><path d="M9 1v4h4"/></svg>;

// M5-05: Rumus nilai akhir = 20% harian + 20% tugas + 30% UTS + 30% UAS
const nilaiAkhir=r=>(r.harian*0.2+r.tugas*0.2+r.uts*0.3+r.uas*0.3).toFixed(1);

/* ===================== DASHBOARD (M2) ===================== */
function CalendarWidget(){
  const nv=useNavigate();
  const [curDate,setCurDate]=useState(new Date(2026,10,1));
  const [selDate,setSelDate]=useState(null);
  const year=curDate.getFullYear(),month=curDate.getMonth();
  const monthNames=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const shortMonths=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const daysInMonth=new Date(year,month+1,0).getDate();
  const startDay=(new Date(year,month,1).getDay()+6)%7;

  const parseEvent=t=>{
    const p=t.split(" ");
    if(p.length<3)return null;
    const d=parseInt(p[0],10);
    const mIdx=shortMonths.findIndex(m=>p[1].toLowerCase().startsWith(m.toLowerCase()));
    const y=parseInt(p[2],10);
    return {day:d,month:mIdx,year:y};
  };

  const monthEvents=kalenderInit.map(e=>({...e,...parseEvent(e.tanggal)})).filter(e=>e.month===month&&e.year===year);
  const prevMonth=()=>setCurDate(new Date(year,month-1,1));
  const nextMonth=()=>setCurDate(new Date(year,month+1,1));

  return <div className="glass p-5 flex flex-col justify-between">
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-brand-900">Kalender Akademik</h3>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-100">M2-07</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <button onClick={prevMonth} className="w-6 h-6 rounded border border-slate-200 hover:bg-slate-100 grid place-items-center" aria-label="Bulan sebelumnya">&lt;</button>
          <span className="min-w-[90px] text-center text-xs">{monthNames[month].slice(0,3)} {year}</span>
          <button onClick={nextMonth} className="w-6 h-6 rounded border border-slate-200 hover:bg-slate-100 grid place-items-center" aria-label="Bulan berikutnya">&gt;</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {["Sn","Sl","Rb","Km","Jm","Sb","Mg"].map(d=><span key={d} className="text-[11px] font-medium text-slate-400 py-0.5">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({length:startDay}).map((_,i)=><div key={`empty-${i}`} className="h-8"/>)}
        {Array.from({length:daysInMonth}).map((_,i)=>{
          const d=i+1;
          const evs=monthEvents.filter(e=>e.day===d);
          const hasEv=evs.length>0;
          const dot=hasEv?(evs.some(e=>e.jenis==="Libur")?"bg-rose-500":evs.some(e=>e.jenis==="Ujian")?"bg-amber-500":"bg-emerald-500"):"";
          return <button key={d} onClick={()=>setSelDate({day:d,dateStr:`${d} ${monthNames[month]} ${year}`,events:evs})} className={`h-8 rounded-lg text-xs flex flex-col items-center justify-center transition relative ${hasEv?"bg-brand-50 border border-brand-200 font-bold text-brand-900 hover:bg-brand-100":"text-slate-600 hover:bg-slate-100"}`} title={hasEv?evs.map(e=>e.agenda).join(", "):undefined}>
            <span>{d}</span>
            {hasEv&&<span className={`w-1.5 h-1.5 rounded-full ${dot} -mt-0.5`}/>}
          </button>;
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600">Agenda {monthNames[month]}:</span>
          <button onClick={()=>nv("/kalender")} className="text-brand-700 hover:underline text-[11px] font-medium">Buka kalender &rarr;</button>
        </div>
        {monthEvents.length>0?monthEvents.map(ev=><div key={ev.id} onClick={()=>setSelDate({day:ev.day,dateStr:ev.tanggal,events:[ev]})} className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-brand-50 cursor-pointer transition border border-transparent hover:border-brand-100">
          <span className="text-slate-700 font-medium truncate max-w-[170px]">{ev.day} {monthNames[month].slice(0,3)} · {ev.agenda}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${ev.jenis==="Libur"?"bg-rose-100 text-rose-700":ev.jenis==="Ujian"?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`}>{ev.jenis}</span>
        </div>):<p className="text-xs text-slate-400 italic py-1">Tidak ada agenda di bulan ini.</p>}
      </div>
    </div>
    {selDate&&<Modal>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div><h3 className="font-semibold text-brand-900">Agenda Kalender</h3><p className="text-xs text-slate-500">{selDate.dateStr}</p></div>
        <span className="text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">M2-07</span>
      </div>
      {selDate.events.length>0?<div className="space-y-2 py-2">{selDate.events.map(ev=><div key={ev.id} className="p-3 rounded-xl bg-brand-50/60 border border-brand-100 space-y-1">
        <div className="flex items-center justify-between"><span className="font-semibold text-brand-900 text-sm">{ev.agenda}</span><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${ev.jenis==="Libur"?"bg-rose-100 text-rose-700":ev.jenis==="Ujian"?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`}>{ev.jenis}</span></div>
        <p className="text-xs text-slate-500">Tahun Ajaran 2026/2027 · Semester Ganjil</p>
      </div>)}</div>:<div className="py-6 text-center text-sm text-slate-400">Tidak ada agenda khusus pada tanggal ini.</div>}
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <button className={sm} onClick={()=>setSelDate(null)}>Tutup</button>
        <button className="btn !py-1.5 text-xs" onClick={()=>{setSelDate(null);nv("/kalender")}}>Buka Kalender Lengkap</button>
      </div>
    </Modal>}
  </div>;
}

export function Dashboard({user,modules}){
const r=user.role,mine=r==="guru"?modules.filter(m=>m.guru===user.name):modules,c=s=>mine.filter(m=>m.status===s).length;
const cards=[["Total modul",mine.length],["Total guru",12],["Diajukan",c("Diajukan")],["Disetujui",c("Disetujui")],["Revisi",c("Revisi")]];
const per={};modules.forEach(m=>per[m.mapel]=(per[m.mapel]||0)+1);
const list=r==="kepala"?modules.filter(m=>m.status==="Diajukan"):mine;
return <div><Head t={`Selamat datang, ${user.name.split(",")[0]}`} f={["M2-01","M2-02","M2-03","M2-04","M2-05","M2-06","M2-07"]}/>
<div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{cards.map(([a,b])=><div key={a} className="glass p-5"><p className="text-xs text-slate-500">{a}</p><p className="text-3xl font-bold text-brand-700 mt-1">{b}</p></div>)}</div>
<div className={`grid gap-4 mt-4 ${r==="guru"?"lg:grid-cols-2":"lg:grid-cols-3"}`}>
<div className="glass p-5"><h3 className="font-semibold mb-4">{r==="kepala"?"Menunggu verifikasi":r==="guru"?"Modul saya":"Modul terbaru"}</h3>{list.map(m=><div key={m.id} className="flex justify-between gap-2 py-2 border-b border-slate-50 text-sm"><span>{m.judul}</span><Badge s={m.status}/></div>)}</div>
{r!=="guru"&&<div className="glass p-5"><h3 className="font-semibold mb-4">Modul per mapel</h3>{Object.entries(per).map(([k,v])=><div key={k} className="mb-3"><div className="flex justify-between text-xs mb-1"><span>{k}</span><span>{v}</span></div><div className="h-2 rounded bg-brand-50"><div className="h-2 rounded bg-gradient-to-r from-brand-500 to-brand-300" style={{width:`${Math.min(100,v*45)}%`}}/></div></div>)}</div>}
<CalendarWidget/>
</div>
{r!=="guru"&&<div className="glass p-5 mt-4"><h3 className="font-semibold mb-4">Aktivitas terbaru</h3><div className="grid md:grid-cols-3 gap-3">{logs.map(l=><div key={l[3]} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm"><b>{l[0]}</b> {l[1]} <p className="text-xs text-slate-400 mt-1">{l[2]} · {l[3]}</p></div>)}</div></div>}
</div>}

/* ===================== MODULES (M3 & M6) ===================== */
export function Modules({user,mode,modules,setModules,history,setHistory,addNotif}){
const r=user.role,v=mode==="verif",mapel=[...new Set([...modules.map(m=>m.mapel),...mapelInit.map(m=>m.nama)])];
const [q,setQ]=useState(""),[mp,setMp]=useState(""),[st,setSt]=useState(v?"Diajukan":""),[rev,setRev]=useState(null),[note,setNote]=useState(""),[up,setUp]=useState(false),[err,setErr]=useState("");
// M3-03 edit state
const [edit,setEdit]=useState(null),[editData,setEditData]=useState({});
// M6-07 history modal
const [showHist,setShowHist]=useState(false);
const list=modules.filter(m=>m.judul.toLowerCase().includes(q.toLowerCase())&&(!mp||m.mapel===mp)&&(!st||m.status===st));
const set=(id,status,catatan="")=>{
  const m=modules.find(x=>x.id===id);
  setModules(modules.map(x=>x.id===id?{...x,status,catatan}:x));
  setHistory([{id:Date.now(),modulId:id,judul:m.judul,aksi:status,oleh:user.name,waktu:new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),catatan},...history]);
  if(status==="Disetujui")addNotif(`Modul "${m.judul}" telah disetujui`,["guru","operator"]);
  if(status==="Revisi")addNotif(`Modul "${m.judul}" perlu revisi: ${catatan}`,["guru"]);
  if(status==="Diajukan")addNotif(`Modul "${m.judul}" diajukan untuk verifikasi`,["kepala"]);
};
const save=e=>{e.preventDefault();const d=new FormData(e.target),f=d.get("file");
  if(!/\.(pdf|docx|pptx)$/i.test(f.name)||f.size>10*1048576)return setErr("File harus PDF, DOCX, atau PPTX dengan ukuran maksimal 10 MB.");
  const newMod={id:Date.now(),judul:d.get("judul"),mapel:d.get("mapel"),kelas:d.get("kelas"),guru:user.name,ta:"2026/2027",status:"Draft",file:f.name,tujuan:"Belum",materi:"Belum",asesmen:"Belum"};
  setModules([newMod,...modules]);setUp(false);setErr("");
  addNotif(`Modul baru "${newMod.judul}" disimpan sebagai draft`,["operator"]);
};
const openEdit=m=>{setEdit(m.id);setEditData({judul:m.judul,mapel:m.mapel,kelas:m.kelas});setErr("")};
const saveEdit=e=>{e.preventDefault();const d=new FormData(e.target),f=d.get("file");
  if(f&&f.name&&f.size>0){if(!/\.(pdf|docx|pptx)$/i.test(f.name)||f.size>10*1048576)return setErr("File harus PDF, DOCX, atau PPTX dengan ukuran maksimal 10 MB.");}
  setModules(modules.map(m=>m.id===edit?{...m,judul:editData.judul,mapel:editData.mapel,kelas:editData.kelas,file:f&&f.name&&f.size>0?f.name:m.file}:m));
  setEdit(null);setErr("")};
const delModule=id=>{if(window.confirm("Yakin ingin menghapus modul ini?"))setModules(modules.filter(x=>x.id!==id))};

const kelengkapan=m=>{const items=["tujuan","materi","asesmen"];const done=items.filter(k=>m[k]==="Ada").length;return{done,total:items.length,pct:Math.round(done/items.length*100)}};
const totalMods=modules.length;const approved=modules.filter(m=>m.status==="Disetujui").length;const progressPct=totalMods?Math.round(approved/totalMods*100):0;

return <div><Head t={v?"Verifikasi Modul":"Modul Ajar"} f={v?["M6-01","M6-02","M6-03","M6-04","M6-05","M6-07"]:["M3-01","M3-03","M3-04","M3-05","M3-06","M3-07","M3-08"]}>{r==="guru"&&!v&&<button className="btn" onClick={()=>setUp(true)}>Unggah modul</button>}{v&&<button className="btn !bg-brand-50 !text-brand-700 border border-brand-100" onClick={()=>setShowHist(true)}>Riwayat persetujuan</button>}</Head>

{v&&<div className="glass p-5 mb-4"><div className="flex items-center justify-between mb-2"><h3 className="font-semibold text-sm">Progres verifikasi modul</h3><span className="text-sm font-bold text-brand-700">{progressPct}%</span></div><div className="h-3 rounded-full bg-brand-50 overflow-hidden"><div className="h-3 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 transition-all duration-500" style={{width:`${progressPct}%`}}/></div><div className="flex justify-between text-xs text-slate-500 mt-2"><span>{approved} disetujui dari {totalMods} modul</span><span>{modules.filter(m=>m.status==="Diajukan").length} menunggu verifikasi</span></div></div>}

<div className="flex flex-wrap gap-3 mb-4"><input className={inp+" max-w-xs"} placeholder="Cari judul modul" value={q} onChange={e=>setQ(e.target.value)}/>
<select className={inp+" max-w-[11rem]"} value={mp} onChange={e=>setMp(e.target.value)}><option value="">Semua mapel</option>{mapel.map(x=><option key={x}>{x}</option>)}</select>
<select className={inp+" max-w-[11rem]"} value={st} onChange={e=>setSt(e.target.value)}><option value="">Semua status</option>{Object.keys(col).map(x=><option key={x}>{x}</option>)}</select></div>
<div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={v?["Judul","Mapel","Kelas","Guru","Status","Kelengkapan","Aksi"]:["Judul","Mapel","Kelas","Guru","Status","Aksi"]}/><tbody>
{list.map(m=>{const kel=kelengkapan(m);return <tr key={m.id} className="border-b border-slate-50 hover:bg-brand-50/50"><td className="px-4 py-3">{m.judul}{m.catatan&&<p className="text-xs text-rose-600">Catatan: {m.catatan}</p>}{m.file&&<p className="text-xs text-slate-400"><IconFile/>{m.file}</p>}</td><td className="px-4 py-3">{m.mapel}</td><td className="px-4 py-3">{m.kelas}</td><td className="px-4 py-3">{m.guru}</td><td className="px-4 py-3"><Badge s={m.status}/></td>
{v&&<td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className={`h-1.5 rounded-full ${kel.pct===100?"bg-emerald-500":kel.pct>=50?"bg-amber-400":"bg-rose-400"}`} style={{width:`${kel.pct}%`}}/></div><span className="text-xs text-slate-500">{kel.done}/{kel.total}</span></div></td>}
<td className="px-4 py-3 flex flex-wrap gap-1.5"><button className={sm} onClick={()=>alert("Dummy: pratinjau PDF dan unduh")}>Pratinjau</button>
{r==="guru"&&m.guru===user.name&&["Draft","Revisi"].includes(m.status)&&<button className={sm} onClick={()=>set(m.id,"Diajukan")}>Ajukan</button>}
{r==="guru"&&m.guru===user.name&&["Draft","Revisi"].includes(m.status)&&<button className={sm} onClick={()=>openEdit(m)}>Edit</button>}
{r==="guru"&&m.guru===user.name&&m.status==="Draft"&&<button className={sm} onClick={()=>delModule(m.id)}>Hapus</button>}
{r==="kepala"&&m.status==="Diajukan"&&<><button className={sm} onClick={()=>set(m.id,"Disetujui")}>Setujui</button><button className={sm} onClick={()=>{setRev(m.id);setNote("")}}>Minta revisi</button></>}
</td></tr>})}
{!list.length&&<tr><td colSpan={v?"7":"6"} className="px-4 py-10 text-center text-slate-400">Tidak ada modul yang cocok. Ubah kata kunci atau filter.</td></tr>}
</tbody></table></div>
{rev&&<Modal><h3 className="font-semibold">Catatan revisi</h3><textarea className={inp} rows="4" placeholder="Tulis yang perlu diperbaiki guru" value={note} onChange={e=>setNote(e.target.value)}/><div className="flex justify-end gap-2"><button className={sm} onClick={()=>setRev(null)}>Batal</button><button className="btn" disabled={!note.trim()} onClick={()=>{set(rev,"Revisi",note);setRev(null)}}>Kirim revisi</button></div></Modal>}
{up&&<Modal><form onSubmit={save} className="space-y-3"><h3 className="font-semibold">Unggah modul</h3><input name="judul" required className={inp} placeholder="Judul modul"/><select name="mapel" className={inp}>{mapel.map(x=><option key={x}>{x}</option>)}</select><select name="kelas" className={inp}>{[1,2,3,4,5,6].map(x=><option key={x} value={x}>Kelas {x}</option>)}</select><input name="file" type="file" required accept=".pdf,.docx,.pptx" className={inp}/>{err&&<p className="text-sm text-rose-600">{err}</p>}<div className="flex justify-end gap-2"><button type="button" className={sm} onClick={()=>setUp(false)}>Batal</button><button className="btn">Simpan draft</button></div></form></Modal>}
{edit&&<Modal><form onSubmit={saveEdit} className="space-y-3"><h3 className="font-semibold">Edit modul <span className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded">M3-03</span></h3>
<label className="text-xs text-slate-500">Judul</label><input required className={inp} value={editData.judul} onChange={e=>setEditData({...editData,judul:e.target.value})}/>
<label className="text-xs text-slate-500">Mapel</label><select className={inp} value={editData.mapel} onChange={e=>setEditData({...editData,mapel:e.target.value})}>{mapel.map(x=><option key={x}>{x}</option>)}</select>
<label className="text-xs text-slate-500">Kelas</label><select className={inp} value={editData.kelas} onChange={e=>setEditData({...editData,kelas:e.target.value})}>{[1,2,3,4,5,6].map(x=><option key={x} value={x}>Kelas {x}</option>)}</select>
<label className="text-xs text-slate-500">Ganti file (opsional)</label><input name="file" type="file" accept=".pdf,.docx,.pptx" className={inp}/>{err&&<p className="text-sm text-rose-600">{err}</p>}
<div className="flex justify-end gap-2"><button type="button" className={sm} onClick={()=>setEdit(null)}>Batal</button><button className="btn">Simpan perubahan</button></div></form></Modal>}
{showHist&&<Modal><h3 className="font-semibold">Riwayat persetujuan <span className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded">M6-07</span></h3>
<div className="max-h-72 overflow-y-auto space-y-2">{history.map(h=><div key={h.id} className="border-b border-slate-50 pb-2"><div className="flex items-center gap-2"><Badge s={h.aksi}/><span className="text-sm font-medium">{h.judul}</span></div><p className="text-xs text-slate-500 mt-1">oleh {h.oleh} · {h.waktu}</p>{h.catatan&&<p className="text-xs text-rose-600 mt-0.5">Catatan: {h.catatan}</p>}</div>)}</div>
<div className="flex justify-end"><button className={sm} onClick={()=>setShowHist(false)}>Tutup</button></div></Modal>}
</div>}

/* ===================== PROFIL (M1-05, M4-07) ===================== */
export function Profil({user}){
const [oldPw,setOldPw]=useState(""),[newPw,setNewPw]=useState(""),[msg,setMsg]=useState("");
const changePw=e=>{e.preventDefault();
  if(oldPw!=="123456")return setMsg("err:Sandi lama salah.");
  if(newPw.length<6)return setMsg("err:Sandi baru minimal 6 karakter.");
  setMsg("ok:Sandi berhasil diubah (demo, tidak tersimpan).");setOldPw("");setNewPw("")};
return <div><Head t="Profil dan Sandi" f={["M1-05","M4-07"]}/>
<div className="grid lg:grid-cols-2 gap-4">
<div className="glass p-6"><h3 className="font-semibold mb-4">Data Profil</h3>
<table className="w-full text-sm"><tbody>
<tr className="border-b border-slate-50"><td className="py-3 text-slate-500 w-36">Nama</td><td className="py-3 font-medium">{user.name}</td></tr>
<tr className="border-b border-slate-50"><td className="py-3 text-slate-500">Peran</td><td className="py-3"><span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700">{user.label}</span></td></tr>
<tr className="border-b border-slate-50"><td className="py-3 text-slate-500">Username</td><td className="py-3">{user.role}</td></tr>
<tr className="border-b border-slate-50"><td className="py-3 text-slate-500">Timeout sesi</td><td className="py-3">15 menit</td></tr>
<tr><td className="py-3 text-slate-500">Batas gagal login</td><td className="py-3">5 kali</td></tr>
</tbody></table></div>
<div className="glass p-6"><h3 className="font-semibold mb-4">Ubah Sandi</h3>
<form onSubmit={changePw} className="space-y-3">
<div><label className="text-xs text-slate-500">Sandi lama</label><input className={inp} type="password" placeholder="Masukkan sandi lama" value={oldPw} onChange={e=>setOldPw(e.target.value)} required/></div>
<div><label className="text-xs text-slate-500">Sandi baru</label><input className={inp} type="password" placeholder="Minimal 6 karakter" value={newPw} onChange={e=>setNewPw(e.target.value)} required/></div>
{msg&&<p className={`text-sm ${msg.startsWith("ok")?"text-emerald-600":"text-rose-600"}`}>{msg.slice(3)}</p>}
<button className="btn">Ubah sandi</button></form></div>
</div></div>}

/* ===================== CRUD GENERIC (M4/M5/M7) ===================== */
const initData={guru:guruInit,jadwal:jadwalInit,siswa:siswaInit,jurnal:jurnalInit,nilai:nilaiInit,kalender:kalenderInit,pengguna:penggunaInit,mapel:mapelInit};

export function CrudPage({k}){
const cfg=crudConfig[k];
const [rows,setRows]=useState(()=>initData[k]?.map(x=>({...x}))||[]);
const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
const cols=cfg.cols;

const openAdd=()=>{const empty={};cols.forEach(([key])=>empty[key]="");setForm(empty);setModal("add")};
const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
const del=id=>{if(window.confirm("Yakin ingin menghapus data ini?"))setRows(rows.filter(r=>r.id!==id))};
const saveForm=()=>{
  if(modal==="add"){setRows([{id:Date.now(),...form},...rows])}
  else{setRows(rows.map(r=>r.id===form._id?{...r,...form}:r))}
  setModal(null)};
const filtered=rows.filter(r=>cols.some(([key])=>String(r[key]).toLowerCase().includes(q.toLowerCase())));

return <div><Head t={cfg.t} f={cfg.f}><button className="btn" onClick={openAdd}>Tambah data</button></Head>
<input className={inp+" max-w-xs mb-4"} placeholder="Cari data" value={q} onChange={e=>setQ(e.target.value)}/>
<div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),...(k==="nilai"?["Akhir"]:[]),"Aksi"]}/><tbody>
{filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
{cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
{k==="nilai"&&<td className="px-4 py-3 font-semibold text-brand-700">{nilaiAkhir(r)}</td>}
<td className="px-4 py-3 flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm} onClick={()=>del(r.id)}>Hapus</button></td>
</tr>)}
{!filtered.length&&<tr><td colSpan={cols.length+(k==="nilai"?2:1)} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
</tbody></table></div>
{modal&&<Modal><h3 className="font-semibold">{modal==="add"?"Tambah data":"Edit data"}</h3>
{cols.map(([key,label])=><div key={key}><label className="text-xs text-slate-500">{label}</label>
{cfg.opts[key]?<select className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="">Pilih {label}</option>{cfg.opts[key].map(o=><option key={o}>{o}</option>)}</select>
:<input className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:key==="harian"||key==="tugas"||key==="uts"||key==="uas"?Number(e.target.value)||0:e.target.value})} type={["harian","tugas","uts","uas"].includes(key)?"number":"text"}/>}
</div>)}
<div className="flex justify-end gap-2"><button className={sm} onClick={()=>setModal(null)}>Batal</button><button className="btn" onClick={saveForm}>Simpan</button></div></Modal>}
</div>}

/* ===================== STATIC GENERIC (read-only) ===================== */
export function Generic({k}){
const p=pages[k],[q,setQ]=useState("");
return <div><Head t={p.t} f={p.f}><button className="btn" onClick={()=>alert("Dummy: akan terhubung ke backend pada fase berikutnya")}>{p.b||"Tambah data"}</button></Head>
<input className={inp+" max-w-xs mb-4"} placeholder="Cari data" value={q} onChange={e=>setQ(e.target.value)}/>
<div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={p.c}/><tbody>{p.r.filter(r=>r.join(" ").toLowerCase().includes(q.toLowerCase())).map((r,i)=><tr key={i} className="border-b border-slate-50 hover:bg-brand-50/50">{r.map((x,j)=><td key={j} className="px-4 py-3">{x}</td>)}</tr>)}</tbody></table></div></div>}

/* ===================== SISTEM — M7 TABBED (Pengguna, Madrasah, Backup, Log) ===================== */
const tabDefs=[{k:"pengguna",label:"Pengguna",f:["M7-01","M1-06"]},{k:"madrasah",label:"Madrasah",f:["M7-02","M7-03"]},{k:"backup",label:"Backup",f:["M7-04","M7-05"]},{k:"log",label:"Log",f:["M7-06"]}];
const tabCls=(active,k)=>`px-4 py-2 rounded-lg text-sm font-medium transition ${active===k?"bg-white text-brand-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`;

export function Sistem(){
const [tab,setTab]=useState("pengguna");
const at=tabDefs.find(t=>t.k===tab);
// Pengguna CRUD state
const cfg=crudConfig["pengguna"],cols=cfg.cols;
const [rows,setRows]=useState(()=>penggunaInit.map(x=>({...x})));
const [q,setQ]=useState(""),[modal,setModal]=useState(null),[form,setForm]=useState({});
const openAdd=()=>{const empty={};cols.forEach(([key])=>empty[key]="");setForm(empty);setModal("add")};
const openEdit=row=>{const d={};cols.forEach(([key])=>d[key]=row[key]??"");setForm({...d,_id:row.id});setModal("edit")};
const del=id=>{if(window.confirm("Yakin ingin menghapus data ini?"))setRows(rows.filter(r=>r.id!==id))};
const saveForm=()=>{if(modal==="add"){setRows([{id:Date.now(),...form},...rows])}else{setRows(rows.map(r=>r.id===form._id?{...r,...form}:r))}setModal(null)};
const filtered=rows.filter(r=>cols.some(([key])=>String(r[key]).toLowerCase().includes(q.toLowerCase())));
// Static tab search
const [sq,setSq]=useState("");

return <div><Head t="Sistem" f={at.f}>{tab==="pengguna"&&<button className="btn" onClick={openAdd}>Tambah data</button>}{tab!=="pengguna"&&pages[tab]&&<button className="btn" onClick={()=>alert("Dummy: akan terhubung ke backend pada fase berikutnya")}>{pages[tab].b}</button>}</Head>
{/* Tab bar */}
<div className="flex gap-1 mb-5 p-1 bg-slate-100 rounded-xl w-fit"><div className="flex gap-1">{tabDefs.map(t=><button key={t.k} onClick={()=>{setTab(t.k);setSq("")}} className={tabCls(tab,t.k)}>{t.label}</button>)}</div></div>

{/* Pengguna tab — CRUD */}
{tab==="pengguna"&&<><input className={inp+" max-w-xs mb-4"} placeholder="Cari pengguna" value={q} onChange={e=>setQ(e.target.value)}/>
<div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([,l])=>l),"Aksi"]}/><tbody>
{filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">{cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}<td className="px-4 py-3 flex flex-wrap gap-1.5"><button className={sm} onClick={()=>openEdit(r)}>Edit</button><button className={sm} onClick={()=>del(r.id)}>Hapus</button></td></tr>)}
{!filtered.length&&<tr><td colSpan={cols.length+1} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
</tbody></table></div>
{modal&&<Modal><h3 className="font-semibold">{modal==="add"?"Tambah pengguna":"Edit pengguna"}</h3>
{cols.map(([key,label])=><div key={key}><label className="text-xs text-slate-500">{label}</label>
{cfg.opts[key]?<select className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="">Pilih {label}</option>{cfg.opts[key].map(o=><option key={o}>{o}</option>)}</select>
:<input className={inp} value={form[key]||""} onChange={e=>setForm({...form,[key]:e.target.value})}/>}
</div>)}
<div className="flex justify-end gap-2"><button className={sm} onClick={()=>setModal(null)}>Batal</button><button className="btn" onClick={saveForm}>Simpan</button></div></Modal>}</>}

{/* Static tabs (Madrasah, Backup, Log) */}
{tab!=="pengguna"&&pages[tab]&&<><input className={inp+" max-w-xs mb-4"} placeholder="Cari data" value={sq} onChange={e=>setSq(e.target.value)}/>
<div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={pages[tab].c}/><tbody>{pages[tab].r.filter(r=>r.join(" ").toLowerCase().includes(sq.toLowerCase())).map((r,i)=><tr key={i} className="border-b border-slate-50 hover:bg-brand-50/50">{r.map((x,j)=><td key={j} className="px-4 py-3">{x}</td>)}</tr>)}</tbody></table></div></>}
</div>}

