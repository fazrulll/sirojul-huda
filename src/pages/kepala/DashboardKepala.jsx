import { Link } from "react-router-dom";
import { Head, StatCard, ModuleListCard, MapelProgressCard, AuditActivityCard } from "../../components/common/CommonUI.jsx";
import { ActorProfileCard } from "../../components/common/ActorProfileCard.jsx";
import { logs } from "../../data.js";

const ILayers = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>;
const IClock = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const ICheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12" /></svg>;
const IAlert = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;

export function DashboardKepala({ user, modules, auditLogs = logs, madrasah, onUpdateUser }) {
  const c = s => modules.filter(m => m.status === s).length;
  const cards = [
    { label: "Total modul", value: modules.length, icon: <ILayers />, bg: "bg-emerald-50", clr: "text-emerald-700", bar: "" },
    { label: "Menunggu verifikasi", value: c("Diajukan"), icon: <IClock />, bg: "bg-amber-50", clr: "text-amber-600", bar: "bar-amber" },
    { label: "Disetujui", value: c("Disetujui"), icon: <ICheck />, bg: "bg-emerald-50", clr: "text-emerald-600", bar: "" },
    { label: "Revisi", value: c("Revisi"), icon: <IAlert />, bg: "bg-rose-50", clr: "text-rose-600", bar: "bar-rose" },
  ];
  const waiting = modules.filter(m => m.status === "Diajukan");

  const chartData = [
    { l: "Draft", n: c("Draft"), clr: "#94a3b8" },
    { l: "Diajukan", n: c("Diajukan"), clr: "#f59e0b" },
    { l: "Disetujui", n: c("Disetujui"), clr: "#10b981" },
    { l: "Revisi", n: c("Revisi"), clr: "#f43f5e" }
  ];
  const maxN = Math.max(...chartData.map(d => d.n), 1);

  return <div>
    <ActorProfileCard user={user} madrasah={madrasah} onUpdateUser={onUpdateUser} />
    <Head t="Ringkasan Eksekutif Kepala Madrasah">
      <Link to="/monitoring" className="btn !py-1.5 text-xs">Verifikasi Modul</Link>
    </Head>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map(d => <StatCard key={d.label} {...d} />)}
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
      <ModuleListCard title="Menunggu verifikasi" items={waiting} empty="Semua modul telah diverifikasi." to="/monitoring" toLabel="Tinjau" />
      <div className="card p-4 sm:p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Status modul</h3>
        <div className="flex items-end gap-3 h-28 mt-2 pt-2">
          {chartData.map(d => <div key={d.l} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
            <span className="text-xs font-bold" style={{ color: d.clr }}>{d.n}</span>
            <div className="w-full max-w-[44px] rounded-t-lg transition-all" style={{ height: `${Math.max(8, Math.round(d.n / maxN * 72))}px`, backgroundColor: d.clr }} />
            <span className="text-[10px] text-slate-500 text-center leading-tight truncate w-full">{d.l}</span>
          </div>)}
        </div>
      </div>
      <MapelProgressCard modules={modules} cls="md:col-span-2 lg:col-span-1" />
    </div>
    <AuditActivityCard auditLogs={auditLogs} to="/laporan" toLabel="Rekap laporan" />
  </div>;
}
