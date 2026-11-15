import {Head,Badge,CalendarWidget} from "../../components/common/CommonUI.jsx";

const IBook=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const ISend=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const ICheck=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="20 6 9 17 4 12"/></svg>;
const IAlert=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

const cardMeta=[
  {icon:IBook,  bg:"bg-brand-50",  clr:"text-brand-700"},
  {icon:ISend,  bg:"bg-amber-50",  clr:"text-amber-600"},
  {icon:ICheck, bg:"bg-emerald-50",clr:"text-emerald-600"},
  {icon:IAlert, bg:"bg-rose-50",   clr:"text-rose-600"},
];

export function DashboardGuru({user,modules}){
  const mine=modules.filter(m=>m.guru===user.name);
  const c=s=>mine.filter(m=>m.status===s).length;
  const cards=[["Total modul saya",mine.length],["Diajukan",c("Diajukan")],["Disetujui",c("Disetujui")],["Revisi",c("Revisi")]];

  return <div>
    <Head t={`Selamat datang, ${user.name.split(",")[0]}`} f={["M2-01","M2-02","M2-03","M2-07"]}/>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(([a,b],i)=>{const {icon:Icon,bg,clr}=cardMeta[i];return <div key={a} className="card-stat"><div className={`w-10 h-10 rounded-xl ${bg} ${clr} grid place-items-center mb-3`}><Icon/></div><p className="text-xs text-slate-500 leading-snug">{a}</p><p className={`text-3xl font-bold mt-1 ${clr}`}>{b}</p></div>;})}
    </div>
    <div className="grid lg:grid-cols-2 gap-4 mt-4">
      <div className="glass p-5">
        <h3 className="font-semibold mb-4">Modul saya</h3>
        {mine.length?mine.map(m=><div key={m.id} className="flex justify-between gap-2 py-2 border-b border-slate-50 text-sm"><span>{m.judul}</span><Badge s={m.status}/></div>):<p className="text-xs text-slate-400 py-4">Belum ada modul yang dibuat.</p>}
      </div>
      <CalendarWidget/>
    </div>
  </div>;
}

