import { Link } from "react-router-dom";
import { Head, StatCard, ModuleListCard, CalendarWidget } from "../../components/common/CommonUI.jsx";
import { ActorProfileCard } from "../../components/common/ActorProfileCard.jsx";

const IBook=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const ISend=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const ICheck=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>;
const IAlert=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

export function DashboardGuru({user,modules,kalenders,madrasah,onUpdateUser}){
  const mine=modules.filter(m=>(m.guruId&&user.id&&m.guruId===user.id)||(m.guruKey&&m.guruKey===user.roleKey)||m.guru===user.name);
  const c=s=>mine.filter(m=>m.status===s).length;
  const cards=[
    {label:"Total modul saya",value:mine.length,icon:<IBook/>,bg:"bg-emerald-50",clr:"text-emerald-700",bar:""},
    {label:"Diajukan",value:c("Diajukan"),icon:<ISend/>,bg:"bg-amber-50",clr:"text-amber-600",bar:"bar-amber"},
    {label:"Disetujui",value:c("Disetujui"),icon:<ICheck/>,bg:"bg-emerald-50",clr:"text-emerald-600",bar:""},
    {label:"Revisi",value:c("Revisi"),icon:<IAlert/>,bg:"bg-rose-50",clr:"text-rose-600",bar:"bar-rose"},
  ];

  return <div>
    <ActorProfileCard user={user} madrasah={madrasah} onUpdateUser={onUpdateUser}/>
    <Head t="Ringkasan Modul & Administrasi Mengajar">
      <Link to="/modul" className="btn !py-1.5 text-xs">Kelola Modul</Link>
    </Head>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map(d=><StatCard key={d.label} {...d}/>)}
    </div>
    <div className="grid lg:grid-cols-2 gap-4 mt-4">
      <ModuleListCard title="Modul saya" items={mine} empty="Belum ada modul yang dibuat." to="/modul"/>
      <CalendarWidget kalenders={kalenders}/>
    </div>
  </div>;
}

