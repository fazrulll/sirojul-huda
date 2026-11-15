import {useState,useEffect,useCallback} from "react";
import {useNavigate} from "react-router-dom";
import {kalenderInit} from "../../data.js";

export const inp="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-300";
export const sm="text-xs px-2.5 py-1 rounded-lg border border-brand-100 text-brand-700 hover:bg-brand-50";
export const col={Draft:"bg-slate-100 text-slate-600",Diajukan:"bg-amber-100 text-amber-700",Disetujui:"bg-emerald-100 text-emerald-700",Revisi:"bg-rose-100 text-rose-700"};
const dot={Draft:"bg-slate-400",Diajukan:"bg-amber-400 dot-pulse",Disetujui:"bg-emerald-500",Revisi:"bg-rose-500 dot-pulse"};

export const Badge=({s})=><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${col[s]||"bg-slate-100 text-slate-600"}`}><span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot[s]||"bg-slate-400"}`}/>{s}</span>;

// ── Toast system ──────────────────────────────────────────────────────────────
let _addToast=null;
export const registerToast=fn=>{_addToast=fn};
export const toast=(msg,type="success")=>{if(_addToast)_addToast({msg,type,id:Date.now()})};

const toastStyle={success:"bg-emerald-600",error:"bg-rose-600",info:"bg-brand-700",warn:"bg-amber-500"};
const toastIcon={
  success:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>,
  error:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  info:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  warn:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
};

export function ToastContainer(){
  const [toasts,setToasts]=useState([]);
  const add=useCallback(t=>{
    setToasts(prev=>[...prev,t]);
    setTimeout(()=>setToasts(prev=>prev.filter(x=>x.id!==t.id)),3500);
  },[]);
  useEffect(()=>{registerToast(add);return()=>registerToast(null)},[add]);
  return <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
    {toasts.map(t=><div key={t.id} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-xl max-w-xs pointer-events-auto animate-fade-in ${toastStyle[t.type||"success"]}`}>
      {toastIcon[t.type||"success"]}<span className="flex-1">{t.msg}</span>
    </div>)}
  </div>;
}

// ── Konfirmasi hapus modal ────────────────────────────────────────────────────
export function ConfirmModal({msg,onOk,onCancel}){
  return <div className="fixed inset-0 z-50 grid place-items-center bg-brand-900/40 backdrop-blur-sm p-4">
    <div className="glass !bg-white p-6 w-full max-w-sm space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 grid place-items-center shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </span>
        <div><p className="font-semibold text-slate-800">Konfirmasi Hapus</p><p className="text-sm text-slate-500 mt-0.5">{msg}</p></div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button className={sm} onClick={onCancel}>Batal</button>
        <button className="btn !bg-rose-600 hover:!bg-rose-700" onClick={onOk}>Ya, Hapus</button>
      </div>
    </div>
  </div>;
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({page,total,perPage=10,onChange}){
  const pages=Math.ceil(total/perPage);
  if(pages<=1)return null;
  const nums=[...Array(pages)].map((_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-page)<=1);
  const withEllipsis=[];
  nums.forEach((n,i)=>{if(i>0&&n-nums[i-1]>1)withEllipsis.push("...");withEllipsis.push(n);});
  return <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
    <span>Menampilkan {Math.min((page-1)*perPage+1,total)}–{Math.min(page*perPage,total)} dari {total} data</span>
    <div className="flex items-center gap-1">
      <button onClick={()=>onChange(page-1)} disabled={page===1} className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 grid place-items-center">&#8249;</button>
      {withEllipsis.map((n,i)=>n==="..."?<span key={`e${i}`} className="px-1">…</span>:
        <button key={n} onClick={()=>onChange(n)} className={`w-7 h-7 rounded-lg border text-xs font-medium ${n===page?"bg-brand-600 text-white border-brand-600":"border-slate-200 hover:bg-slate-100"}`}>{n}</button>)}
      <button onClick={()=>onChange(page+1)} disabled={page===pages} className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 grid place-items-center">&#8250;</button>
    </div>
  </div>;
}

// ── Sortable Th ───────────────────────────────────────────────────────────────
export function SortTh({cols,sort,onSort}){
  return <thead><tr className="text-left text-xs text-slate-500 border-b border-slate-100">
    {cols.map(h=>typeof h==="string"?
      <th key={h} className="px-4 py-3 font-medium">{h}</th>:
      <th key={h[0]} onClick={()=>onSort(h[0])} className="px-4 py-3 font-medium cursor-pointer hover:text-brand-700 select-none group">
        <span className="flex items-center gap-1">{h[1]}
          <span className="text-slate-300 group-hover:text-brand-500">{sort[0]===h[0]?(sort[1]==="asc"?"↑":"↓"):"↕"}</span>
        </span>
      </th>)}
  </tr></thead>;
}

// ── Skeleton loading ──────────────────────────────────────────────────────────
export function Skeleton({rows=4,cols=4}){
  return <div className="glass overflow-x-auto">
    <table className="w-full"><tbody>
      {[...Array(rows)].map((_,r)=><tr key={r} className="border-b border-slate-50">
        {[...Array(cols)].map((_,c)=><td key={c} className="px-4 py-4"><div className="h-3 bg-slate-100 rounded animate-pulse" style={{width:`${60+Math.random()*35}%`}}/></td>)}
      </tr>)}
    </tbody></table>
  </div>;
}

// ── 404 Not Found ─────────────────────────────────────────────────────────────
export function NotFound(){
  const nv=useNavigate();
  return <div className="min-h-[60vh] grid place-items-center text-center px-4">
    <div>
      <div className="text-8xl font-black text-brand-100 select-none leading-none">404</div>
      <h2 className="text-2xl font-bold text-brand-900 mt-2">Halaman tidak ditemukan</h2>
      <p className="text-slate-500 text-sm mt-2 max-w-xs mx-auto">Halaman yang kamu cari tidak ada atau kamu tidak memiliki akses ke halaman ini.</p>
      <button className="btn mt-6" onClick={()=>nv("/")}>Kembali ke Dasbor</button>
    </div>
  </div>;
}

export const Head=({t,f=[],children})=><div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-bold text-brand-900">{t}</h2><div className="mt-2 flex flex-wrap gap-1.5">{f.map(x=><span key={x} className="text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">{x}</span>)}</div></div>{children}</div>;

export const Modal=({children})=><div className="fixed inset-0 z-50 grid place-items-center bg-brand-900/40 backdrop-blur-sm p-4"><div className="glass !bg-white p-6 w-full max-w-md space-y-3">{children}</div></div>;

export const Th=({c})=><thead><tr className="text-left text-xs text-slate-500 border-b border-slate-100">{c.map(h=><th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>;

export const IconFile=()=><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5 inline -mt-0.5 mr-0.5"><path d="M4 1h5l4 4v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/><path d="M9 1v4h4"/></svg>;

// M5-05: Rumus nilai akhir = 20% harian + 20% tugas + 30% UTS + 30% UAS
export const nilaiAkhir=r=>(r.harian*0.2+r.tugas*0.2+r.uts*0.3+r.uas*0.3).toFixed(1);

// M2-07: Kalender Akademik Widget
export function CalendarWidget(){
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

