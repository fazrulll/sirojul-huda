import {Head,Badge,CalendarWidget} from "../../components/common/CommonUI.jsx";
import {logs} from "../../data.js";

const ILayers=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
const IClock=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const ICheck=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="20 6 9 17 4 12"/></svg>;
const IAlert=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

const cardMeta=[
  {icon:ILayers,bg:"bg-brand-50",  clr:"text-brand-700"},
  {icon:IClock, bg:"bg-amber-50",  clr:"text-amber-600"},
  {icon:ICheck, bg:"bg-emerald-50",clr:"text-emerald-600"},
  {icon:IAlert, bg:"bg-rose-50",   clr:"text-rose-600"},
];

export function DashboardKepala({user,modules}){
  const c=s=>modules.filter(m=>m.status===s).length;
  const cards=[["Total modul",modules.length],["Menunggu verifikasi",c("Diajukan")],["Disetujui",c("Disetujui")],["Revisi",c("Revisi")]];
  const waiting=modules.filter(m=>m.status==="Diajukan");
  const per={};
  modules.forEach(m=>per[m.mapel]=(per[m.mapel]||0)+1);

  // Chart data
  const chartData=[{l:"Draft",n:c("Draft"),clr:"#94a3b8"},{l:"Diajukan",n:c("Diajukan"),clr:"#f59e0b"},{l:"Disetujui",n:c("Disetujui"),clr:"#10b981"},{l:"Revisi",n:c("Revisi"),clr:"#f43f5e"}];
  const maxN=Math.max(...chartData.map(d=>d.n),1);

  return <div>
    <Head t={`Selamat datang, ${user.name.split(",")[0]}`} f={["M2-01","M2-02","M2-03","M2-04","M2-05","M2-06","M2-07"]}/>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(([a,b],i)=>{const {icon:Icon,bg,clr}=cardMeta[i];return <div key={a} className="card-stat"><div className={`w-10 h-10 rounded-xl ${bg} ${clr} grid place-items-center mb-3`}><Icon/></div><p className="text-xs text-slate-500 leading-snug">{a}</p><p className={`text-3xl font-bold mt-1 ${clr}`}>{b}</p></div>;})}
    </div>
    <div className="grid lg:grid-cols-3 gap-4 mt-4">
      <div className="glass p-5">
        <h3 className="font-semibold mb-4">Menunggu verifikasi</h3>
        {waiting.length?waiting.map(m=><div key={m.id} className="flex justify-between gap-2 py-2 border-b border-slate-50 text-sm"><span>{m.judul}</span><Badge s={m.status}/></div>):<p className="text-xs text-slate-400 py-4">Semua modul telah diverifikasi.</p>}
      </div>
      <div className="glass p-5">
        <h3 className="font-semibold mb-3">Status modul</h3>
        <div className="flex items-end gap-2 h-24 mt-2">
          {chartData.map(d=><div key={d.l} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-xs font-bold" style={{color:d.clr}}>{d.n}</span>
            <div className="w-full rounded-t-lg" style={{height:`${Math.max(8,d.n/maxN*72)}px`,backgroundColor:d.clr}}/>
            <span className="text-[9px] text-slate-500 text-center leading-tight">{d.l}</span>
          </div>)}
        </div>
      </div>
      <div className="glass p-5">
        <h3 className="font-semibold mb-4">Modul per mapel</h3>
        {Object.entries(per).map(([k,v])=><div key={k} className="mb-3">
          <div className="flex justify-between text-xs mb-1"><span>{k}</span><span>{v}</span></div>
          <div className="h-2 rounded bg-brand-50"><div className="h-2 rounded bg-gradient-to-r from-brand-500 to-brand-300" style={{width:`${Math.min(100,v*45)}%`}}/></div>
        </div>)}
      </div>
    </div>
    <div className="glass p-5 mt-4">
      <h3 className="font-semibold mb-4">Aktivitas terbaru sistem</h3>
      <div className="grid md:grid-cols-3 gap-3">
        {logs.map(l=><div key={l[3]} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm">
          <b>{l[0]}</b> {l[1]}
          <p className="text-xs text-slate-400 mt-1">{l[2]} · {l[3]}</p>
        </div>)}
      </div>
    </div>
  </div>;
}

