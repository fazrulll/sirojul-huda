import {useState,useEffect,useRef} from "react";
import {Routes,Route,Navigate,NavLink,useNavigate} from "react-router-dom";
import {users,nav,notifsInit,modulesInit,historyInit} from "./data.js";
import {inp,ToastContainer} from "./components/common/CommonUI.jsx";
import {DashboardGuru,NilaiGuru,JurnalGuru,JadwalGuru} from "./pages.jsx";
import {DashboardKepala,MonitoringKepala,JurnalKepala,GuruKepala} from "./pages.jsx";
import {DashboardOperator,SistemOperator,SiswaOperator,GuruOperator,JadwalOperator} from "./pages.jsx";
import {ModulAjar,ProfilUser,KalenderAkademik,MapelPage,LaporanPage,GenericTable} from "./pages.jsx";

// SVG icons (no emoji)
const IconBook=({cls="w-6 h-6"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h4"/></svg>;
const IconBell=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
const IconMenu=({cls="w-6 h-6"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={cls}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const IconX=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={cls}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconLogout=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
// Nav icons per route
const IHome=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const IModul=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const ICheck=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const IGrid=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
const IUsers=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const ICal=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IStudent=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IPencil=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IChart=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>;
const IReport=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>;
const IGear=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
const IUser=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const navIconMap={"/":IHome,"/modul":IModul,"/monitoring":ICheck,"/mapel":IGrid,"/guru":IUsers,"/jadwal":ICal,"/siswa":IStudent,"/jurnal":IPencil,"/nilai":IChart,"/kalender":ICal,"/laporan":IReport,"/sistem":IGear,"/profil":IUser};

const Splash=()=><div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 text-white"><div className="text-center"><div className="w-20 h-20 mx-auto rounded-3xl bg-white/15 backdrop-blur grid place-items-center animate-pulse"><IconBook cls="w-10 h-10"/></div><h1 className="mt-6 text-3xl font-bold tracking-tight">SIMODUL</h1><p className="text-emerald-100 text-sm mt-1">Modul ajar dan administrasi guru, MI Sirojul Huda</p><div className="mt-8 w-48 h-1 mx-auto bg-white/20 rounded"><div className="h-1 bg-white rounded animate-load"/></div></div></div>;

function Login({onLogin}){
const [u,setU]=useState(""),[p,setP]=useState(""),[n,setN]=useState(0),[err,setErr]=useState("");
const [forgot,setForgot]=useState(false),[forgotUser,setForgotUser]=useState(""),[forgotMsg,setForgotMsg]=useState("");
const go=e=>{e.preventDefault();if(n>=5)return setErr("Akun terkunci setelah 5 kali gagal. Hubungi operator untuk reset.");
const x=users[u];if(x&&p==="123456")return onLogin(x);setN(n+1);setErr(`Username atau sandi salah (${n+1} dari 5)`)};
return <div className="min-h-screen lg:grid lg:grid-cols-2">
<div className="hidden lg:flex flex-col justify-between p-12 text-white bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500"><div className="flex items-center gap-2 text-xl font-bold"><IconBook/> SIMODUL</div><div><h1 className="text-4xl font-bold leading-tight">Semua modul ajar guru, tersimpan rapi dan terverifikasi.</h1><p className="mt-3 text-emerald-100">MI Sirojul Huda</p></div><small className="text-emerald-200">Versi demo, data dummy</small></div>
<div className="grid place-items-center p-6"><form onSubmit={go} className="glass !bg-white w-full max-w-sm p-8 space-y-4"><h2 className="text-2xl font-bold text-brand-900">Masuk</h2>
<input className={inp} placeholder="Username" value={u} onChange={e=>setU(e.target.value)}/><input className={inp} type="password" placeholder="Kata sandi" value={p} onChange={e=>setP(e.target.value)}/>
<div className="flex justify-end"><button type="button" onClick={()=>{setForgot(true);setForgotMsg("");setForgotUser(u)}} className="text-xs text-brand-700 hover:text-brand-900 hover:underline">Lupa kata sandi?</button></div>
{err&&<p className="text-sm text-rose-600">{err}</p>}<button className="btn w-full">Masuk</button>
<div className="pt-3 border-t border-slate-100">
<p className="text-[11px] font-semibold text-slate-500 mb-2">Pilih Cepat Akun Demo (Sandi: 123456):</p>
<div className="flex flex-wrap gap-1.5">
{Object.entries(users).map(([key,item])=><button key={key} type="button" onClick={()=>{setU(key);setP("123456");setErr("")}} className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition ${u===key?"bg-brand-600 text-white border-brand-600 shadow-sm":"bg-brand-50 text-brand-700 border-brand-100 hover:bg-brand-100"}`}>{item.label}: {item.name.split(",")[0]}</button>)}
</div></div>
</form>
{forgot&&<div className="fixed inset-0 z-50 grid place-items-center bg-brand-900/40 backdrop-blur-sm p-4"><div className="glass !bg-white p-6 w-full max-w-sm space-y-3">
<div className="flex items-center justify-between"><h3 className="font-semibold text-brand-900">Lupa Kata Sandi</h3><span className="text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">M1-07</span></div>
<p className="text-xs text-slate-500">Masukkan username atau NUPTK akun Anda untuk permohonan reset sandi ke Operator TU.</p>
<input className={inp} placeholder="Username atau NUPTK" value={forgotUser} onChange={e=>setForgotUser(e.target.value)}/>
{forgotMsg&&<p className={`text-xs ${forgotMsg.startsWith("ok")?"text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 leading-relaxed":"text-rose-600"}`}>{forgotMsg.slice(3)}</p>}
<div className="flex justify-end gap-2 pt-1"><button type="button" className="text-xs px-2.5 py-1 rounded-lg border border-brand-100 text-brand-700 hover:bg-brand-50" onClick={()=>setForgot(false)}>Tutup</button>
{!forgotMsg.startsWith("ok")&&<button type="button" className="btn !py-1 text-xs" onClick={()=>{
if(!forgotUser.trim())return setForgotMsg("err:Harap masukkan username atau NUPTK.");
setForgotMsg(`ok:Permintaan reset sandi untuk akun "${forgotUser}" berhasil dikirim ke Operator TU. Untuk demo, gunakan sandi sementara: 123456.`);
}}>Kirim permohonan</button>}</div></div></div>}
</div></div>}

function Shell({user,out,onUpdateUser}){
const role=user.role,[open,setOpen]=useState(false),[bell,setBell]=useState(false),t=useRef();
const [sem,setSem]=useState("2026/2027 · Ganjil");
// Lifted shared state
const [modules,setModules]=useState(modulesInit);
const [history,setHistory]=useState(historyInit);
const [notifList,setNotifList]=useState(notifsInit);
const addNotif=(msg,roles)=>setNotifList(prev=>[[msg,roles],...prev]);
// Session timeout
useEffect(()=>{const ev=["click","keydown"],r=()=>{clearTimeout(t.current);t.current=setTimeout(out,15*60e3)};r();ev.forEach(e=>addEventListener(e,r));return()=>{clearTimeout(t.current);ev.forEach(e=>removeEventListener(e,r))}},[]);
const items=nav.filter(n=>n[3].includes(role)),ns=notifList.filter(n=>n[1].includes(role));
const el=p=>{
  if(p==="/"){
    if(role==="guru") return <DashboardGuru user={user} modules={modules}/>;
    if(role==="kepala") return <DashboardKepala user={user} modules={modules}/>;
    return <DashboardOperator user={user} modules={modules}/>;
  }
  if(p==="/modul") return <ModulAjar user={user} modules={modules} setModules={setModules} history={history} setHistory={setHistory} addNotif={addNotif}/>;
  if(p==="/monitoring") return <MonitoringKepala user={user} modules={modules} setModules={setModules} history={history} setHistory={setHistory} addNotif={addNotif}/>;
  if(p==="/profil") return <ProfilUser user={user} onUpdateUser={onUpdateUser}/>;
  if(p==="/sistem") return <SistemOperator/>;
  if(p==="/nilai") return <NilaiGuru/>;
  if(p==="/siswa") return <SiswaOperator/>;
  if(p==="/jurnal") return role==="kepala"?<JurnalKepala/>:<JurnalGuru/>;
  if(p==="/guru") return role==="kepala"?<GuruKepala/>:<GuruOperator/>;
  if(p==="/jadwal") return role==="operator"?<JadwalOperator/>:<JadwalGuru/>;
  if(p==="/mapel") return <MapelPage/>;
  if(p==="/kalender") return <KalenderAkademik/>;
  if(p==="/laporan") return <LaporanPage modules={modules} user={user}/>;
  return <GenericTable k={p.slice(1)}/>;
};
return <div className="min-h-screen lg:flex">
{/* Mobile sidebar backdrop */}
{open&&<div className="fixed inset-0 z-[35] bg-black/20 backdrop-blur-sm lg:hidden" onClick={()=>setOpen(false)}/>}
<aside className={`fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 bg-gradient-to-b from-brand-900 to-brand-700 text-white p-4 transition-transform ${open?"":"-translate-x-full lg:translate-x-0"}`}>
<div className="flex items-center justify-between mb-4"><div className="flex items-center gap-3 px-2 py-3"><span className="w-10 h-10 rounded-xl bg-white/15 grid place-items-center"><IconBook/></span><div><b>SIMODUL</b><p className="text-[11px] text-emerald-200">MI Sirojul Huda</p></div></div><button className="lg:hidden p-1 rounded-lg hover:bg-white/10" onClick={()=>setOpen(false)} aria-label="Tutup menu"><IconX/></button></div>
<nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-7rem)]">{items.map(n=>{const NavIcon=navIconMap[n[0]]||IHome;return <NavLink key={n[0]} to={n[0]} end onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive?"bg-white text-brand-700 shadow-sm":"text-emerald-100 hover:bg-white/10 hover:text-white"}`}><NavIcon cls="w-4 h-4 shrink-0 opacity-80"/>{n[1]}</NavLink>;})}</nav></aside>
<div className="flex-1 min-w-0"><header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-white/80 backdrop-blur border-b border-slate-100">
<button className="lg:hidden" onClick={()=>setOpen(!open)} aria-label="Menu"><IconMenu/></button>
<div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100/80 px-2.5 py-1 rounded-lg">
  <span className="font-semibold text-brand-900">Tahun Ajaran:</span>
  <select value={sem} onChange={e=>setSem(e.target.value)} className="bg-transparent font-medium focus:outline-none cursor-pointer">
    <option value="2026/2027 · Ganjil">2026/2027 · Ganjil</option>
    <option value="2026/2027 · Genap">2026/2027 · Genap</option>
    <option value="2025/2026 · Genap">2025/2026 · Genap</option>
  </select>
</div>
<div className="flex items-center gap-3 relative">
{/* Bell with click-outside overlay */}
<button onClick={()=>setBell(!bell)} className="relative" aria-label="Notifikasi"><IconBell/>{ns.length>0&&<span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-[10px] text-white grid place-items-center leading-none px-1">{ns.length}</span>}</button>
{bell&&<><div className="fixed inset-0 z-40" onClick={()=>setBell(false)}/><div className="absolute right-0 top-10 w-72 z-50 glass !bg-white p-3 text-sm space-y-2 max-h-72 overflow-y-auto">
  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
    <b className="text-xs text-slate-700">Notifikasi Sistem</b>
    {ns.length>0&&<button onClick={()=>setNotifList(prev=>prev.filter(n=>!n[1].includes(role)))} className="text-[10px] text-brand-700 hover:underline font-medium">Tandai dibaca</button>}
  </div>
  {ns.length?ns.map((n,i)=><p key={i} className="py-1.5 border-b border-slate-50 last:border-0 text-xs">{n[0]}</p>):<p className="text-slate-400 py-3 text-center text-xs">Tidak ada notifikasi baru.</p>}
</div></>}
<div className="text-right text-xs"><b className="block text-sm">{user.name.split(",")[0]}</b>{user.label}</div>
{(()=>{const ini=user.name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();return <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white text-xs font-bold grid place-items-center shadow-md ring-2 ring-white select-none" title={user.name}>{ini}<span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white"/></div>;})()}
<button className="btn !py-1.5 flex items-center gap-1.5" onClick={out}><IconLogout/>Keluar</button></div></header>
<main className="p-5 lg:p-8"><Routes>{nav.map(n=><Route key={n[0]} path={n[0]} element={n[3].includes(role)?el(n[0]):<Navigate to="/"/>}/>)}<Route path="*" element={<Navigate to="/"/>}/></Routes></main></div></div>}
export default function App(){
const [splash,setSplash]=useState(true),[user,setUser]=useState(null),nv=useNavigate();
useEffect(()=>{const t=setTimeout(()=>setSplash(false),2300);return()=>clearTimeout(t)},[]);
if(splash)return <Splash/>;
if(!user)return <Login onLogin={u=>{setUser(u);nv("/")}}/>;
return <><Shell user={user} out={()=>{setUser(null);nv("/")}} onUpdateUser={name=>setUser(prev=>({...prev,name}))}/><ToastContainer/></>;}
