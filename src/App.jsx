import {useState,useEffect,useRef} from "react";
import {Routes,Route,Navigate,NavLink,useNavigate} from "react-router-dom";
import {users,nav,notifsInit,crudConfig,modulesInit,historyInit} from "./data.js";
import {Dashboard,Modules,Profil,Sistem,CrudPage,Generic,inp} from "./pages.jsx";

// SVG icons (no emoji)
const IconBook=({cls="w-6 h-6"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h4"/></svg>;
const IconBell=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
const IconMenu=({cls="w-6 h-6"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={cls}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const IconX=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={cls}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconLogout=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;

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
<p className="text-xs text-slate-500">Akun demo: operator, kepala, atau guru. Sandi: 123456</p></form>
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

function Shell({user,out}){
const role=user.role,[open,setOpen]=useState(false),[bell,setBell]=useState(false),t=useRef();
// Lifted shared state
const [modules,setModules]=useState(modulesInit);
const [history,setHistory]=useState(historyInit);
const [notifList,setNotifList]=useState(notifsInit);
const addNotif=(msg,roles)=>setNotifList(prev=>[[msg,roles],...prev]);
// Session timeout
useEffect(()=>{const ev=["click","keydown"],r=()=>{clearTimeout(t.current);t.current=setTimeout(out,15*60e3)};r();ev.forEach(e=>addEventListener(e,r));return()=>{clearTimeout(t.current);ev.forEach(e=>removeEventListener(e,r))}},[]);
const items=nav.filter(n=>n[3].includes(role)),ns=notifList.filter(n=>n[1].includes(role));
const el=p=>{
  if(p==="/") return <Dashboard user={user} modules={modules}/>;
  if(p==="/modul") return <Modules user={user} mode="all" modules={modules} setModules={setModules} history={history} setHistory={setHistory} addNotif={addNotif}/>;
  if(p==="/monitoring") return <Modules user={user} mode="verif" modules={modules} setModules={setModules} history={history} setHistory={setHistory} addNotif={addNotif}/>;
  if(p==="/profil") return <Profil user={user}/>;
  if(p==="/sistem") return <Sistem/>;
  const k=p.slice(1);
  if(crudConfig[k]) return <CrudPage key={k} k={k}/>;
  return <Generic k={k}/>;
};
return <div className="min-h-screen lg:flex">
{/* Mobile sidebar backdrop */}
{open&&<div className="fixed inset-0 z-[35] bg-black/20 backdrop-blur-sm lg:hidden" onClick={()=>setOpen(false)}/>}
<aside className={`fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 bg-gradient-to-b from-brand-900 to-brand-700 text-white p-4 transition-transform ${open?"":"-translate-x-full lg:translate-x-0"}`}>
<div className="flex items-center justify-between mb-4"><div className="flex items-center gap-3 px-2 py-3"><span className="w-10 h-10 rounded-xl bg-white/15 grid place-items-center"><IconBook/></span><div><b>SIMODUL</b><p className="text-[11px] text-emerald-200">MI Sirojul Huda</p></div></div><button className="lg:hidden p-1 rounded-lg hover:bg-white/10" onClick={()=>setOpen(false)} aria-label="Tutup menu"><IconX/></button></div>
<nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-7rem)]">{items.map(n=><NavLink key={n[0]} to={n[0]} end onClick={()=>setOpen(false)} className={({isActive})=>`block px-3 py-2 rounded-xl text-sm ${isActive?"bg-white text-brand-700 font-semibold":"text-emerald-50 hover:bg-white/10"}`}>{n[1]}</NavLink>)}</nav></aside>
<div className="flex-1 min-w-0"><header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-white/80 backdrop-blur border-b border-slate-100">
<button className="lg:hidden" onClick={()=>setOpen(!open)} aria-label="Menu"><IconMenu/></button><span className="hidden lg:block text-sm text-slate-500">Tahun ajaran 2026/2027, Ganjil</span>
<div className="flex items-center gap-3 relative">
{/* Bell with click-outside overlay */}
<button onClick={()=>setBell(!bell)} className="relative" aria-label="Notifikasi"><IconBell/>{ns.length>0&&<span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-[10px] text-white grid place-items-center leading-none px-1">{ns.length}</span>}</button>
{bell&&<><div className="fixed inset-0 z-40" onClick={()=>setBell(false)}/><div className="absolute right-0 top-10 w-72 z-50 glass !bg-white p-3 text-sm space-y-1 max-h-64 overflow-y-auto">{ns.length?ns.map((n,i)=><p key={i} className="py-1.5 border-b border-slate-50 last:border-0">{n[0]}</p>):<p className="text-slate-400 py-2">Tidak ada notifikasi.</p>}</div></>}
<div className="text-right text-xs"><b className="block text-sm">{user.name.split(",")[0]}</b>{user.label}</div>
<button className="btn !py-1.5 flex items-center gap-1.5" onClick={out}><IconLogout/>Keluar</button></div></header>
<main className="p-5 lg:p-8"><Routes>{nav.map(n=><Route key={n[0]} path={n[0]} element={n[3].includes(role)?el(n[0]):<Navigate to="/"/>}/>)}<Route path="*" element={<Navigate to="/"/>}/></Routes></main></div></div>}

export default function App(){
const [splash,setSplash]=useState(true),[user,setUser]=useState(null),nv=useNavigate();
useEffect(()=>{const t=setTimeout(()=>setSplash(false),2300);return()=>clearTimeout(t)},[]);
if(splash)return <Splash/>;
if(!user)return <Login onLogin={u=>{setUser(u);nv("/")}}/>;
return <Shell user={user} out={()=>{setUser(null);nv("/")}}/>}
