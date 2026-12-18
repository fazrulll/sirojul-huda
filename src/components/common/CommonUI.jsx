import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { kalenderInit, waContacts } from "../../data.js";

export const inp = "w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300";
export const sm = "text-xs px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50";
export const col = { Draft: "bg-slate-100 text-slate-600", Diajukan: "bg-amber-100 text-amber-700", Disetujui: "bg-emerald-100 text-emerald-700", Revisi: "bg-rose-100 text-rose-700" };
const dot = { Draft: "bg-slate-400", Diajukan: "bg-amber-400", Disetujui: "bg-emerald-500", Revisi: "bg-rose-500" };

export const Badge = ({ s }) => <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${col[s] || "bg-slate-100 text-slate-600"}`}><span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot[s] || "bg-slate-400"}`} />{s}</span>;

// ── Toast system ──────────────────────────────────────────────────────────────
let _addToast = null;
export const registerToast = fn => { _addToast = fn };
export const toast = (msg, type = "success") => { if (_addToast) _addToast({ msg, type, id: Date.now() }) };

const toastStyle = { success: "bg-emerald-700", error: "bg-rose-600", info: "bg-slate-700", warn: "bg-amber-500" };
const toastIcon = {
  success: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><polyline points="20 6 9 17 4 12" /></svg>,
  error: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  info: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>,
  warn: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
};

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback(t => {
    setToasts(prev => [...prev, t]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== t.id)), 3500);
  }, []);
  useEffect(() => { registerToast(add); return () => registerToast(null) }, [add]);
  return <div className="fixed bottom-20 right-5 z-[100] print:hidden flex flex-col gap-2 pointer-events-none">
    {toasts.map(t => <div key={t.id} className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-white text-sm font-medium shadow-lg max-w-xs pointer-events-auto animate-fade-in ${toastStyle[t.type || "success"]}`}>
      {toastIcon[t.type || "success"]}<span className="flex-1">{t.msg}</span>
    </div>)}
  </div>;
}

// ── Konfirmasi hapus modal ────────────────────────────────────────────────────
export function ConfirmModal({ msg, onOk, onCancel }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
    <div className="bg-white rounded-lg shadow-lg border border-slate-200 p-6 w-full max-w-sm space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 grid place-items-center shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" /></svg>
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
export function Pagination({ page, total, perPage = 10, onChange }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const nums = [...Array(pages)].map((_, i) => i + 1).filter(n => n === 1 || n === pages || Math.abs(n - page) <= 1);
  const withEllipsis = [];
  nums.forEach((n, i) => { if (i > 0 && n - nums[i - 1] > 1) withEllipsis.push("..."); withEllipsis.push(n); });
  return <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
    <span>Menampilkan {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} dari {total} data</span>
    <div className="flex items-center gap-1">
      <button onClick={() => onChange(page - 1)} disabled={page === 1} className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 grid place-items-center">&#8249;</button>
      {withEllipsis.map((n, i) => n === "..." ? <span key={`e${i}`} className="px-1">…</span> :
        <button key={n} onClick={() => onChange(n)} className={`w-7 h-7 rounded-lg border text-xs font-medium ${n === page ? "bg-emerald-700 text-white border-emerald-700" : "border-slate-200 hover:bg-slate-100"}`}>{n}</button>)}
      <button onClick={() => onChange(page + 1)} disabled={page === pages} className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 grid place-items-center">&#8250;</button>
    </div>
  </div>;
}

// ── Sortable Th ───────────────────────────────────────────────────────────────
export function SortTh({ cols, sort, onSort }) {
  return <thead><tr className="text-left text-xs text-slate-500 border-b border-slate-200">
    {cols.map(h => typeof h === "string" ?
      <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th> :
      <th key={h[0]} onClick={() => onSort(h[0])} className="px-4 py-3 font-semibold whitespace-nowrap cursor-pointer hover:text-emerald-700 select-none group">
        <span className="flex items-center gap-1">{h[1]}
          <span className="text-slate-300 group-hover:text-emerald-500">{sort[0] === h[0] ? (sort[1] === "asc" ? "↑" : "↓") : "↕"}</span>
        </span>
      </th>)}
  </tr></thead>;
}

// ── Skeleton loading ──────────────────────────────────────────────────────────
export function Skeleton({ rows = 4, cols = 4 }) {
  return <div className="card overflow-x-auto">
    <table className="w-full"><tbody>
      {[...Array(rows)].map((_, r) => <tr key={r} className="border-b border-slate-50">
        {[...Array(cols)].map((_, c) => <td key={c} className="px-4 py-4"><div className="h-3 bg-slate-100 rounded animate-pulse" style={{ width: `${60 + Math.random() * 35}%` }} /></td>)}
      </tr>)}
    </tbody></table>
  </div>;
}

// ── 404 Not Found ─────────────────────────────────────────────────────────────
export function NotFound() {
  const nv = useNavigate();
  return <div className="min-h-[60vh] grid place-items-center text-center px-4">
    <div>
      <div className="text-8xl font-black text-slate-100 select-none leading-none">404</div>
      <h2 className="text-2xl font-bold text-slate-800 mt-2">Halaman tidak ditemukan</h2>
      <p className="text-slate-500 text-sm mt-2 max-w-xs mx-auto">Halaman yang kamu cari tidak ada atau kamu tidak memiliki akses ke halaman ini.</p>
      <button className="btn mt-6" onClick={() => nv("/")}>Kembali ke Dasbor</button>
    </div>
  </div>;
}

export const Head = ({ t, children }) => <div className="mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200"><h2 className="text-base sm:text-lg font-bold text-slate-800">{t}</h2>{children&&<div className="flex items-center gap-2 shrink-0">{children}</div>}</div>;

// ── Shared Dashboard Cards (M2-01..07) ───────────────────────────────────────
export const StatCard = ({ label, value, icon, bg = "bg-emerald-50", clr = "text-emerald-700", bar = "", extraCls = "" }) => (
  <div className={`card-stat ${bar} ${extraCls}`}>
    <div className="flex items-start justify-between gap-2 mb-2">
      <p className="text-xs font-medium text-slate-500 leading-snug">{label}</p>
      <div className={`w-8 h-8 rounded-md ${bg} ${clr} grid place-items-center shrink-0`}>{icon}</div>
    </div>
    <p className={`text-2xl sm:text-3xl font-bold tracking-tight ${clr}`}>{value}</p>
  </div>
);

export const ModuleListCard = ({ title, items = [], empty, to, toLabel = "Lihat semua", cls = "" }) => (
  <div className={`card p-4 sm:p-5 flex flex-col justify-between ${cls}`}>
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        {to && <Link to={to} className="text-xs font-medium text-emerald-700 hover:underline shrink-0">{toLabel} &rarr;</Link>}
      </div>
      {items.length ? (
        <div className="divide-y divide-slate-100">
          {items.slice(0, 5).map(m => (
            <div key={m.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800 truncate">{m.judul}</p>
                {(m.mapel || m.kelas) && <p className="text-[11px] text-slate-400 truncate mt-0.5">{m.mapel}{m.kelas ? ` · Kelas ${m.kelas}` : ""}</p>}
              </div>
              <div className="shrink-0"><Badge s={m.status} /></div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 py-4">{empty}</p>
      )}
    </div>
  </div>
);

export const MapelProgressCard = ({ modules = [], cls = "" }) => {
  const per = {};
  modules.forEach(m => { if (m.mapel) per[m.mapel] = (per[m.mapel] || 0) + 1; });
  const entries = Object.entries(per);
  const maxCount = Math.max(...Object.values(per), 1);
  return (
    <div className={`card p-4 sm:p-5 ${cls}`}>
      <h3 className="font-semibold text-slate-800 mb-4">Modul per mapel</h3>
      {entries.length ? entries.map(([k, v]) => (
        <div key={k} className="mb-3 last:mb-0">
          <div className="flex items-center justify-between gap-2 text-xs mb-1">
            <span className="text-slate-700 truncate min-w-0">{k}</span>
            <span className="font-semibold text-slate-600 shrink-0">{v}</span>
          </div>
          <div className="h-2 rounded-full bg-emerald-50 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(12, Math.round((v / maxCount) * 100))}%` }} />
          </div>
        </div>
      )) : <p className="text-xs text-slate-400 py-4">Belum ada data modul ajar.</p>}
    </div>
  );
};

export const AuditActivityCard = ({ auditLogs = [], to, toLabel = "Selengkapnya" }) => (
  <div className="card p-4 sm:p-5 mt-4">
    <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
      <h3 className="font-semibold text-slate-800">Aktivitas terbaru sistem</h3>
      {to && <Link to={to} className="text-xs font-medium text-emerald-700 hover:underline shrink-0">{toLabel} &rarr;</Link>}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
      {auditLogs.slice(0, 6).map((l, i) => (
        <div key={i} className={`p-3 rounded-lg bg-slate-50 border border-slate-100 text-sm min-w-0 ${i >= 4 ? "hidden sm:block" : ""}`}>
          <p className="text-slate-700 truncate"><b className="text-slate-900">{l[0]}</b> {l[1]}</p>
          <p className="text-[11px] text-slate-400 mt-1 truncate">{l[2]} · {l[3]}</p>
        </div>
      ))}
    </div>
  </div>
);

export const Modal = ({ children }) => <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"><div className="bg-white rounded-lg shadow-lg border border-slate-200 p-6 w-full max-w-md space-y-3">{children}</div></div>;

export const Th = ({ c }) => <thead><tr className="text-left text-xs text-slate-500 border-b border-slate-200">{c.map(h => <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>;

export const IconFile = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5 inline -mt-0.5 mr-0.5"><path d="M4 1h5l4 4v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" /><path d="M9 1v4h4" /></svg>;

// M5-05: Rumus nilai akhir = 20% harian + 20% tugas + 30% UTS + 30% UAS
export const nilaiAkhir = r => (r.harian * 0.2 + r.tugas * 0.2 + r.uts * 0.3 + r.uas * 0.3).toFixed(1);

// M2-07: Kalender Akademik Widget
export function CalendarWidget({ kalenders = kalenderInit, cls = "" }) {
  const nv = useNavigate();
  const [curDate, setCurDate] = useState(new Date(2026, 10, 1));
  const [selDate, setSelDate] = useState(null);
  const year = curDate.getFullYear(), month = curDate.getMonth();
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const parseEvent = t => {
    const p = String(t || "").trim().split(" ");
    if (p.length < 3) return null;
    const d = parseInt(p[0], 10);
    const mIdx = shortMonths.findIndex(m => p[1].toLowerCase().startsWith(m.toLowerCase()));
    const y = parseInt(p[2], 10);
    return { day: d, month: mIdx, year: y };
  };

  const monthEvents = kalenders.map(e => ({ ...e, ...parseEvent(e.tanggal) })).filter(e => e.month === month && e.year === year);
  const prevMonth = () => setCurDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurDate(new Date(year, month + 1, 1));

  return <div className={`card p-4 sm:p-5 flex flex-col justify-between ${cls}`}>
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-800">Kalender Akademik</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <button onClick={prevMonth} className="w-6 h-6 rounded border border-slate-200 hover:bg-slate-100 grid place-items-center" aria-label="Bulan sebelumnya">&lt;</button>
          <span className="min-w-[90px] text-center text-xs">{monthNames[month].slice(0, 3)} {year}</span>
          <button onClick={nextMonth} className="w-6 h-6 rounded border border-slate-200 hover:bg-slate-100 grid place-items-center" aria-label="Bulan berikutnya">&gt;</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"].map(d => <span key={d} className="text-[11px] font-medium text-slate-400 py-0.5">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: startDay }).map((_, i) => <div key={`empty-${i}`} className="h-8" />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const d = i + 1;
          const evs = monthEvents.filter(e => e.day === d);
          const hasEv = evs.length > 0;
          const dot = hasEv ? (evs.some(e => e.jenis === "Libur") ? "bg-rose-500" : evs.some(e => e.jenis === "Ujian") ? "bg-amber-500" : "bg-emerald-500") : "";
          return <button key={d} onClick={() => setSelDate({ day: d, dateStr: `${d} ${monthNames[month]} ${year}`, events: evs })} className={`h-9 sm:h-8 rounded text-xs flex flex-col items-center justify-center transition relative ${hasEv ? "bg-emerald-50 border border-emerald-200 font-bold text-emerald-800 hover:bg-emerald-100" : "text-slate-600 hover:bg-slate-100"}`} title={hasEv ? evs.map(e => e.agenda).join(", ") : undefined}>
            <span>{d}</span>
            {hasEv && <span className={`w-1.5 h-1.5 rounded-full ${dot} -mt-0.5`} />}
          </button>;
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600">Agenda {monthNames[month]}:</span>
          <button onClick={() => nv("/kalender")} className="text-emerald-700 hover:underline text-[11px] font-medium">Buka kalender &rarr;</button>
        </div>
        {monthEvents.length > 0 ? monthEvents.map(ev => <div key={ev.id} onClick={() => setSelDate({ day: ev.day, dateStr: ev.tanggal, events: [ev] })} className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg hover:bg-emerald-50 cursor-pointer transition border border-transparent hover:border-emerald-100">
          <span className="text-slate-700 font-medium truncate min-w-0 flex-1">{ev.day} {monthNames[month].slice(0, 3)} · {ev.agenda}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${ev.jenis === "Libur" ? "bg-rose-100 text-rose-700" : ev.jenis === "Ujian" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{ev.jenis}</span>
        </div>) : <p className="text-xs text-slate-400 italic py-1">Tidak ada agenda di bulan ini.</p>}
      </div>
    </div>
    {selDate && <Modal>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div><h3 className="font-semibold text-slate-800">Agenda Kalender</h3><p className="text-xs text-slate-500">{selDate.dateStr}</p></div>
      </div>
      {selDate.events.length > 0 ? <div className="space-y-2 py-2">{selDate.events.map(ev => <div key={ev.id} className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 space-y-1">
        <div className="flex items-center justify-between"><span className="font-semibold text-slate-800 text-sm">{ev.agenda}</span><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${ev.jenis === "Libur" ? "bg-rose-100 text-rose-700" : ev.jenis === "Ujian" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{ev.jenis}</span></div>
        <p className="text-xs text-slate-500">Tahun Ajaran 2026/2027 · Semester Ganjil</p>
      </div>)}</div> : <div className="py-6 text-center text-sm text-slate-400">Tidak ada agenda khusus pada tanggal ini.</div>}
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <button className={sm} onClick={() => setSelDate(null)}>Tutup</button>
        <button className="btn !py-1.5 text-xs" onClick={() => { setSelDate(null); nv("/kalender") }}>Buka Kalender Lengkap</button>
      </div>
    </Modal>}
  </div>;
}

// ── WhatsApp Bantuan & Konfirmasi (M2-08) ─────────────────────────────────────
export const IconWA = ({ cls = "w-5 h-5" }) => <svg viewBox="0 0 32 32" fill="currentColor" className={cls} aria-hidden="true"><path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.356.616 4.656 1.787 6.682L2.667 29.333l6.813-1.786a13.27 13.27 0 0 0 6.524 1.703c7.364 0 13.337-5.973 13.337-13.246 0-7.364-5.973-13.337-13.337-13.337zm0 24.336a11.02 11.02 0 0 1-5.622-1.54l-.403-.24-4.043 1.06 1.08-3.942-.263-.418a10.97 10.97 0 0 1-1.693-5.919c0-6.088 4.953-11.041 11.041-11.041 6.089 0 10.945 4.953 10.945 11.041 0 6.088-4.856 10.999-11.042 10.999zm6.054-8.268c-.332-.166-1.964-.969-2.268-1.08-.304-.111-.526-.166-.747.166s-.858 1.08-1.052 1.301c-.194.221-.388.249-.72.083-.332-.166-1.402-.517-2.671-1.648-.988-.881-1.655-1.969-1.849-2.301-.194-.332-.021-.512.145-.677.15-.149.332-.388.498-.581.166-.194.221-.332.332-.554.111-.221.055-.415-.028-.581-.083-.166-.747-1.801-1.024-2.465-.27-.648-.544-.56-.747-.57-.194-.01-.415-.012-.637-.012s-.581.083-.886.415c-.304.332-1.163 1.136-1.163 2.77s1.19 3.213 1.356 3.434c.166.221 2.342 3.576 5.675 5.014.793.342 1.412.547 1.894.7.796.253 1.52.217 2.093.132.639-.095 1.964-.803 2.241-1.578.277-.776.277-1.44.194-1.578-.083-.138-.304-.221-.636-.387z" /></svg>;

export const waUrl = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

export function WhatsAppFloat({ user }) {
  const [open, setOpen] = useState(false);
  const op = waContacts.operator, kp = waContacts.kepala;
  const items = user ? [
    {
      title: "Konfirmasi Pengajuan Modul",
      sub: `Chat ${kp.jabatan} (${kp.nama.split(",")[0]})`,
      href: waUrl(kp.phone, `Assalamu'alaikum ${kp.nama}, saya ${user.name} (${user.label}) baru saja mengirim modul ajar di SIMODUL MI Sirojul Huda. Mohon berkenan untuk ditinjau. Terima kasih.`)
    },
    {
      title: "Kendala Teknis / Reset Sandi",
      sub: `Chat ${op.jabatan} (${op.nama})`,
      href: waUrl(op.phone, `Assalamu'alaikum Pak ${op.nama}, saya ${user.name} (${user.label}) mengalami kendala teknis pada akun SIMODUL MI Sirojul Huda. Mohon bantuannya.`)
    }
  ] : [
    {
      title: "Salah Password / Akun Terkunci",
      sub: `Hubungi ${op.jabatan} (${op.nama})`,
      href: waUrl(op.phone, `Assalamu'alaikum Pak ${op.nama}, saya mengalami kendala login / salah kata sandi di SIMODUL MI Sirojul Huda. Mohon bantuannya untuk reset akses akun saya.`)
    },
    {
      title: "Kendala Teknis Lainnya",
      sub: `Chat ${op.jabatan} (${op.nama})`,
      href: waUrl(op.phone, `Assalamu'alaikum Pak ${op.nama}, saya guru MI Sirojul Huda mengalami kendala teknis saat mengakses SIMODUL. Mohon bantuannya.`)
    }
  ];

  return <div className="fixed bottom-5 right-5 z-[90] print:hidden flex flex-col items-end">
    {open && <>
      <div className="fixed inset-0 z-[85]" onClick={() => setOpen(false)} />
      <div className="relative z-[90] mb-3 w-72 rounded-lg bg-white shadow-lg border border-slate-200 overflow-hidden animate-fade-in">
        <div className="bg-[#128C7E] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-white/20 grid place-items-center shrink-0"><IconWA cls="w-5 h-5" /></span>
            <div>
              <p className="font-semibold text-sm leading-tight">WhatsApp</p>
              <p className="text-[11px] text-emerald-50">MI Sirojul Huda</p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="w-6 h-6 rounded-lg hover:bg-white/20 grid place-items-center text-white text-sm" aria-label="Tutup">&times;</button>
        </div>
        <div className="p-3 space-y-2">
          <p className="text-[11px] text-slate-500 px-1">Pilih keperluan untuk langsung terhubung ke WhatsApp:</p>
          {items.map((it, i) => <a key={i} href={it.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 transition group">
            <span className="w-9 h-9 rounded-full bg-[#25D366]/15 text-[#128C7E] grid place-items-center shrink-0 group-hover:bg-[#25D366] group-hover:text-white transition"><IconWA cls="w-5 h-5" /></span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 leading-snug">{it.title}</p>
              <p className="text-[11px] text-slate-500 truncate">{it.sub}</p>
            </div>
          </a>)}
        </div>
      </div>
    </>}
    <button onClick={() => setOpen(o => !o)} aria-label="Hubungi via WhatsApp" title="Bantuan via WhatsApp" className="relative z-[90] flex items-center gap-2 h-11 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-medium text-xs shadow-md hover:shadow-lg active:scale-[0.98] transition">
      <IconWA cls="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </button>
  </div>;
}

// ── Utilitas Unduh Dokumen Modul Ajar (M3-05 / M3-09) ───────────────────────
export async function downloadModuleDoc(m) {
  const safeName = (m?.file || "modul-ajar.pdf").trim();
  if (m?.fileUrl) {
    try {
      const res = await fetch(m.fileUrl);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = safeName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast(`Mengunduh berkas asli: ${safeName}`, "success");
        return;
      }
    } catch {}
    window.open(m.fileUrl, "_blank", "noopener,noreferrer");
    toast(`Membuka berkas: ${safeName}`, "info");
    return;
  }

  // Bangun PDF valid minimalis untuk berkas contoh sehingga langsung bisa dibuka di preview/PDF viewer
  const esc = s => String(s || "").replace(/[^\x20-\x7E]/g, " ").replace(/([()\\])/g, "\\$1");
  const streamLines = [
    "BT",
    `/F1 16 Tf 50 770 Td (${esc("SIMODUL - MI SIROJUL HUDA")}) Tj`,
    `/F1 10 Tf 0 -18 Td (${esc("Arsip Resmi Modul Ajar Kurikulum Madrasah · Tahun Ajaran " + (m?.ta || "2026/2027"))}) Tj`,
    `/F1 13 Tf 0 -34 Td (${esc("Judul Modul: " + (m?.judul || "-"))}) Tj`,
    `/F1 11 Tf 0 -22 Td (${esc("Mata Pelajaran : " + (m?.mapel || "-") + " | Tingkat: Kelas " + (m?.kelas || "-"))}) Tj`,
    `0 -18 Td (${esc("Guru Pengampu  : " + (m?.guru || "-"))}) Tj`,
    `0 -18 Td (${esc("Status Modul   : " + (m?.status || "Draft"))}) Tj`,
    `0 -18 Td (${esc(`Kelengkapan    : Tujuan (${m?.tujuan || "-"}), Materi (${m?.materi || "-"}), Asesmen (${m?.asesmen || "-"})`)}) Tj`,
    m?.catatan ? `0 -18 Td (${esc("Catatan Revisi : " + m.catatan)}) Tj` : "",
    `/F1 11 Tf 0 -30 Td (${esc("Ringkasan Materi & Perangkat Pembelajaran:")}) Tj`,
    `/F1 10 Tf 0 -18 Td (${esc("1. Capaian Pembelajaran sesuai kurikulum madrasah Kementerian Agama RI.")}) Tj`,
    `0 -16 Td (${esc("2. Kegiatan Inti meliputi eksplorasi materi, diskusi kelompok, dan latihan terbimbing.")}) Tj`,
    `0 -16 Td (${esc("3. Asesmen formatif, penilaian sikap, dan evaluasi pemahaman peserta didik.")}) Tj`,
    "ET"
  ].filter(Boolean).join("\n");

  const objs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${streamLines.length} >>\nstream\n${streamLines}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const outName = safeName.toLowerCase().endsWith(".pdf") ? safeName : `${safeName.replace(/\.[^.]+$/, "")}.pdf`;
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = outName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Berhasil mengunduh: ${outName}`, "success");
}

