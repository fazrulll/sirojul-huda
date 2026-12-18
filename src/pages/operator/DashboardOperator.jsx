import { Link } from "react-router-dom";
import { Head, StatCard, ModuleListCard, MapelProgressCard, AuditActivityCard, CalendarWidget } from "../../components/common/CommonUI.jsx";
import { ActorProfileCard } from "../../components/common/ActorProfileCard.jsx";
import { logs } from "../../data.js";

const ILayers=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
const IUsers=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const ISend=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const ICheck=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>;
const IAlert=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

export function DashboardOperator({user,modules,gurus=[],kalenders,auditLogs=logs,madrasah,onUpdateUser}){
  const c=s=>modules.filter(m=>m.status===s).length;
  const cards=[
    {label:"Total modul",value:modules.length,icon:<ILayers/>,bg:"bg-emerald-50",clr:"text-emerald-700",bar:"",extraCls:"col-span-2 lg:col-span-1"},
    {label:"Total guru",value:gurus.length,icon:<IUsers/>,bg:"bg-sky-50",clr:"text-sky-600",bar:"bar-sky"},
    {label:"Diajukan",value:c("Diajukan"),icon:<ISend/>,bg:"bg-amber-50",clr:"text-amber-600",bar:"bar-amber"},
    {label:"Disetujui",value:c("Disetujui"),icon:<ICheck/>,bg:"bg-emerald-50",clr:"text-emerald-600",bar:""},
    {label:"Revisi",value:c("Revisi"),icon:<IAlert/>,bg:"bg-rose-50",clr:"text-rose-600",bar:"bar-rose"},
  ];

  return <div>
    <ActorProfileCard user={user} madrasah={madrasah} onUpdateUser={onUpdateUser}/>
    <Head t="Pusat Kendali Administrasi & Kurikulum">
      <Link to="/modul" className="btn !py-1.5 text-xs">Lihat Modul</Link>
    </Head>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
      {cards.map(d=><StatCard key={d.label} {...d}/>)}
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
      <ModuleListCard title="Modul terbaru" items={modules} empty="Belum ada modul ajar." to="/modul"/>
      <MapelProgressCard modules={modules}/>
      <CalendarWidget kalenders={kalenders} cls="md:col-span-2 lg:col-span-1"/>
    </div>
    <AuditActivityCard auditLogs={auditLogs} to="/sistem" toLabel="Log sistem"/>
  </div>;
}
