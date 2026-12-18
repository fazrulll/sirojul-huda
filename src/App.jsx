import {useState,useEffect,useRef,useCallback} from "react";
import {Routes,Route,Navigate,NavLink,useNavigate} from "react-router-dom";
import {nav,notifsInit,modulesInit,historyInit,waContacts,resolveUser,guruInit,mapelInit,jadwalInit,siswaInit,jurnalInit,nilaiInit,kalenderInit,penggunaInit,madrasahInit,pages,logs} from "./data.js";
import {ToastContainer,WhatsAppFloat,IconWA,waUrl,toast} from "./components/common/CommonUI.jsx";
import {ForgotPasswordModal} from "./components/common/ForgotPasswordModal.jsx";
import {api,mapUserToSession} from "./services/api.js";
import setupSqlRaw from "../database/simodul_mysql.sql?raw";
import {DashboardGuru,NilaiGuru,JurnalGuru,JadwalGuru} from "./pages.jsx";
import {DashboardKepala,MonitoringKepala,JurnalKepala,GuruKepala} from "./pages.jsx";
import {DashboardOperator,SistemOperator,SiswaOperator,GuruOperator,JadwalOperator} from "./pages.jsx";
import {ModulAjar,ProfilUser,KalenderAkademik,MapelPage,LaporanPage,GenericTable} from "./pages.jsx";

// Logo & SVG icons (no emoji)
const LogoImg=({cls="w-9 h-9"})=><img src="/logo.png" alt="Logo MI Sirojul Huda" className={`${cls} object-contain`}/>;
const IconBell=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
const IconMenu=({cls="w-6 h-6"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const IconX=({cls="w-5 h-5"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconLogout=({cls="w-4 h-4"})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const IconEye=({off=false,cls="w-4 h-4"})=>off
  ?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
  :<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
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

const Splash=()=><div className="min-h-screen grid place-items-center bg-emerald-800 text-white"><div className="text-center"><div className="w-16 h-16 mx-auto rounded-lg bg-white p-1.5 shadow-sm grid place-items-center"><LogoImg cls="w-full h-full"/></div><h1 className="mt-4 text-2xl font-bold">SIMODUL</h1><p className="text-emerald-200 text-sm mt-1">MI Sirojul Huda</p><div className="mt-6 w-40 h-1 mx-auto bg-white/20 rounded"><div className="h-1 bg-white rounded animate-load"/></div></div></div>;

function SqlSetupModal({dbStatus,onRetrySync,onClose}){
const [copied,setCopied]=useState(false),[checking,setChecking]=useState(false);
const copySql=async()=>{
  try{
    await navigator.clipboard.writeText(setupSqlRaw);
  }catch{
    const ta=document.createElement("textarea");ta.value=setupSqlRaw;document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);
  }
  setCopied(true);toast("Skrip SQL MySQL disalin! Impor di phpMyAdmin (tab SQL) lalu klik Jalankan.","success");
  setTimeout(()=>setCopied(false),3000);
};
const recheck=async()=>{
  if(!onRetrySync)return;
  setChecking(true);await onRetrySync();setChecking(false);
};
return <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4 animate-fade-in">
  <div className="bg-white p-6 w-full max-w-lg rounded-lg shadow-lg border border-slate-200 space-y-4">
    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
      <div>
        <h3 className="font-bold text-slate-800 text-lg">Setup Database MySQL (XAMPP)</h3>
        <p className="text-xs text-slate-500">Status: <b className={dbStatus==="connected"?"text-emerald-700":"text-amber-700"}>{dbStatus==="connected"?"Database MySQL Aktif (Terhubung)":"Perlu Impor SQL (Memakai data cadangan lokal)"}</b></p>
      </div>
      <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 grid place-items-center text-sm">✕</button>
    </div>
    <ol className="text-xs text-slate-700 space-y-2 list-decimal pl-4">
      <li>Pastikan <b>Apache</b> &amp; <b>MySQL</b> di XAMPP Control Panel sedang berjalan, lalu klik <b>Salin Skrip SQL Lengkap</b>.</li>
      <li>Buka <b>phpMyAdmin (http://localhost/phpmyadmin) → tab SQL</b>, tempel (<code>Cmd+V</code> / <code>Ctrl+V</code>), lalu klik <b>Go / Kirim</b> (atau import file <code>database/simodul_mysql.sql</code>).</li>
      <li>Kembali ke aplikasi lalu klik <b>Cek Ulang Koneksi</b> sampai status berubah hijau <b>Database Aktif</b>.</li>
    </ol>
    <pre className="text-[11px] leading-relaxed bg-slate-900 text-emerald-300 p-3 rounded-lg max-h-40 overflow-y-auto font-mono">{setupSqlRaw.slice(0,900)}...</pre>
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <button type="button" onClick={copySql} className="btn">{copied?"Skrip SQL Tersalin!":"Salin Skrip SQL Lengkap"}</button>
      <div className="flex items-center gap-2">
        <button type="button" onClick={recheck} disabled={checking} className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 text-emerald-700 hover:bg-emerald-50 transition disabled:opacity-50">{checking?"Mengecek...":"Cek Ulang Koneksi"}</button>
        {dbStatus==="connected"&&<button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-700 text-white hover:bg-emerald-800 transition">Selesai</button>}
      </div>
    </div>
  </div>
</div>;}

function Login({onLogin,penggunas,madrasah,dbStatus,onRetrySync}){
const [u,setU]=useState(""),[p,setP]=useState(""),[n,setN]=useState(0),[err,setErr]=useState("");
const [loading,setLoading]=useState(false),[showPw,setShowPw]=useState(false);
const [forgot,setForgot]=useState(false);
const [sqlModal,setSqlModal]=useState(false);

const go=async e=>{
  e.preventDefault();
  if(n>=5)return setErr("Akun terkunci setelah 5 kali gagal. Hubungi operator untuk reset.");
  setLoading(true);setErr("");
  try{
    // Otentikasi bcrypt ke backend PHP api/auth.php + tabel users MySQL
    const dbUser=await api.login(u,p);
    setLoading(false);return onLogin(mapUserToSession(dbUser));
  }catch(err){
    if(err.status===403&&err.details?.blocked){
      setLoading(false);return setErr(err.message);
    }
    if(err.status===401||err.status===400){
      setN(n+1);setLoading(false);return setErr(`Username/email atau sandi salah (${n+1} dari 5)`);
    }
    // Fallback aman ke data lokal jika skema SQL belum dijalankan/offline
    const x=resolveUser(u,penggunas);
    if(x?.blocked){setLoading(false);return setErr(`Akun "${x.name}" sedang dinonaktifkan oleh Operator TU.`);}
    if(x){
      let customPw="";try{customPw=localStorage.getItem("simodul_pw_"+x.roleKey)||"";}catch{}
      if(p===(customPw||"123456")){setLoading(false);return onLogin(x);}
    }
    setN(n+1);setLoading(false);setErr(`Username/email atau sandi salah (${n+1} dari 5)`);
  }
};

const handleResetSuccess=(resetUser,newPw)=>{
  setU(resetUser);
  setP(newPw);
  setN(0);
  setErr("");
};

const loginInp="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-base md:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-600 disabled:bg-slate-50 disabled:text-slate-400 transition";

return <div className="min-h-dvh bg-white flex flex-col md:grid md:grid-cols-12">
<aside className="relative h-48 sm:h-56 md:h-auto md:min-h-dvh md:col-span-6 lg:col-span-7 bg-emerald-950 overflow-hidden flex flex-col justify-end shrink-0">
  <img src="/sekolah.jpg" alt="Gedung MI Sirojul Huda" className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"/>
  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/40 to-emerald-950/15 md:from-emerald-950/90 md:via-emerald-950/25 md:to-transparent pointer-events-none"/>
  <div className="relative z-10 px-5 pt-6 pb-7 sm:px-6 sm:pb-8 md:p-8 lg:p-10 text-white">
    <div className="flex items-center gap-3 sm:gap-3.5">
      <span className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-lg bg-white p-1.5 grid place-items-center shrink-0 shadow-sm"><LogoImg cls="w-full h-full"/></span>
      <div className="min-w-0">
        <span className="inline-block text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-emerald-600/90 text-white">Portal Administrasi</span>
        <h1 className="text-lg sm:text-xl md:text-2xl lg:text-[26px] font-bold mt-1 leading-tight text-balance">{madrasah?.nama || "MI Sirojul Huda"}</h1>
        <p className="text-[11px] sm:text-xs text-emerald-100/90 mt-0.5">NPSN {madrasah?.npsn || "60000000"} · NSM {madrasah?.nsm || "111232010000"}</p>
      </div>
    </div>
    <div className="hidden md:grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/20 text-xs">
      <div>
        <p className="font-semibold text-white">Guru</p>
        <p className="text-emerald-100/85 mt-0.5 leading-relaxed text-pretty">Unggah modul ajar, jurnal mengajar, dan input nilai.</p>
      </div>
      <div>
        <p className="font-semibold text-white">Kepala Madrasah</p>
        <p className="text-emerald-100/85 mt-0.5 leading-relaxed text-pretty">Verifikasi modul, pantau jurnal, dan cetak rekap.</p>
      </div>
      <div>
        <p className="font-semibold text-white">Operator TU</p>
        <p className="text-emerald-100/85 mt-0.5 leading-relaxed text-pretty">Kelola guru, siswa, jadwal, pengguna, dan cadangan.</p>
      </div>
    </div>
    <div className="hidden md:flex flex-wrap items-center justify-between gap-x-6 gap-y-1 mt-5 pt-4 border-t border-white/15 text-[11px] text-emerald-100/90">
      <span>Kepala: <b className="text-white font-medium">{madrasah?.kepala || "H. Ahmad Fauzi, S.Pd.I"}</b></span>
      <span>{madrasah?.alamat || "Jl. Raya Sirojul Huda No. 12, Jawa Barat"}</span>
    </div>
  </div>
</aside>

<main className="relative z-10 flex-1 -mt-4 rounded-t-2xl md:mt-0 md:rounded-none md:col-span-6 lg:col-span-5 bg-white flex flex-col justify-between px-5 pt-5 pb-20 sm:px-8 sm:pt-7 md:pb-14 lg:pb-8 lg:px-12 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] md:shadow-none">
  <div className="w-full max-w-sm mx-auto flex items-center gap-2.5 pb-4 border-b border-slate-100">
    <span className="hidden md:grid w-8 h-8 rounded-md bg-emerald-50 border border-emerald-200 p-0.5 place-items-center shrink-0"><LogoImg cls="w-full h-full"/></span>
    <b className="text-sm text-slate-800">SIMODUL</b>
  </div>

  <div className="w-full max-w-sm mx-auto my-auto py-6 md:py-8">
    <div className="mb-6">
      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-balance">Masuk ke Akun</h2>
      <p className="text-xs sm:text-sm text-slate-500 mt-1 text-pretty">Gunakan username atau email resmi yang terdaftar di madrasah.</p>
    </div>
    <form onSubmit={go} aria-label="Formulir Masuk SIMODUL" className="space-y-4">
      <div>
        <label htmlFor="login-identifier" className="text-xs font-medium text-slate-700 mb-1.5 block">Username atau Email</label>
        <input id="login-identifier" name="username" type="text" autoComplete="username" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="next" required className={loginInp} placeholder="Masukkan username atau email" value={u} onChange={e=>setU(e.target.value)} disabled={loading}/>
      </div>
      <div>
        <label htmlFor="login-password" className="text-xs font-medium text-slate-700 mb-1.5 block">Kata Sandi</label>
        <div className="relative">
          <input id="login-password" name="password" type={showPw?"text":"password"} autoComplete="current-password" enterKeyHint="done" required className={`${loginInp} pr-11`} placeholder="Masukkan kata sandi" value={p} onChange={e=>setP(e.target.value)} disabled={loading}/>
          <button type="button" onClick={()=>setShowPw(s=>!s)} aria-pressed={showPw} aria-label={showPw?"Sembunyikan kata sandi":"Tampilkan kata sandi"} className="absolute inset-y-0 right-0 px-2.5 flex items-center justify-center min-w-[44px] text-slate-400 hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 rounded-r-lg">
            <IconEye off={showPw} cls="w-4 h-4"/>
          </button>
        </div>
      </div>
      <div className="flex justify-end text-xs">
        <button type="button" onClick={()=>setForgot(true)} className="text-emerald-700 hover:text-emerald-900 hover:underline font-medium py-1.5">Lupa kata sandi?</button>
      </div>
      {err&&<div role="alert" aria-live="polite" className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
        <p className="text-xs text-rose-700 font-medium">{err}</p>
        <a href={waUrl(waContacts.operator.phone,`Assalamu'alaikum Pak ${waContacts.operator.nama}, saya mengalami kendala login (${err}) di SIMODUL MI Sirojul Huda.${u?` Username: ${u}.`:""} Mohon bantuannya.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#128C7E] hover:underline py-0.5"><IconWA cls="w-3.5 h-3.5"/>Hubungi Operator via WhatsApp</a>
      </div>}
      <button type="submit" className="btn w-full min-h-[44px] text-sm font-semibold" disabled={loading}>{loading?"Memverifikasi...":"Masuk"}</button>
      {dbStatus==="setup_needed"&&<button type="button" onClick={()=>setSqlModal(true)} className="w-full min-h-[44px] text-center text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg py-2.5 px-3 font-medium transition">Setup Database MySQL</button>}
    </form>

    <div className="md:hidden mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
      <p>Kepala: <span className="font-medium text-slate-700">{madrasah?.kepala || "H. Ahmad Fauzi, S.Pd.I"}</span></p>
      <p>{madrasah?.alamat || "Jl. Raya Sirojul Huda No. 12, Jawa Barat"}</p>
    </div>
  </div>

  <footer className="w-full max-w-sm mx-auto pt-4 border-t border-slate-100 text-[11px] text-slate-500 pr-14 sm:pr-24 md:pr-20 lg:pr-0 leading-relaxed">
    © 2026 SIMODUL · {madrasah?.nama || "MI Sirojul Huda"} · Sistem Informasi Modul Ajar
  </footer>
</main>
{forgot&&<ForgotPasswordModal initialUser={u} penggunas={penggunas} dbStatus={dbStatus} onClose={()=>setForgot(false)} onPasswordResetSuccess={handleResetSuccess}/>}
{sqlModal&&<SqlSetupModal dbStatus={dbStatus} onRetrySync={onRetrySync} onClose={()=>setSqlModal(false)}/>}
</div>}

function Shell({user,out,onUpdateUser,store,dbStatus,onRetrySync}){
const role=user.role,[open,setOpen]=useState(false),[bell,setBell]=useState(false),[waOpen,setWaOpen]=useState(false),[sqlModal,setSqlModal]=useState(false),t=useRef();
const {modules,setModules,history,setHistory,notifList,setNotifList,addNotif,gurus,setGurus,mapels,setMapels,jadwals,setJadwals,siswas,setSiswas,jurnals,setJurnals,nilais,setNilais,kalenders,setKalenders,penggunas,setPenggunas,madrasah,setMadrasah,backups,setBackups,auditLogs,addLog,restoreAll}=store;
const op=waContacts.operator,kp=waContacts.kepala;
const waItems=[
  {title:"Konfirmasi Modul Ajar",sub:`Chat ${kp.jabatan} (${kp.nama.split(",")[0]})`,href:waUrl(kp.phone,`Assalamu'alaikum ${kp.nama}, saya ${user.name} (${user.label}) ingin mengonfirmasi modul ajar pada SIMODUL ${madrasah.nama}. Mohon perkenan ditinjau.`)},
  {title:"Bantuan Teknis Operator",sub:`Chat ${op.jabatan} (${op.nama})`,href:waUrl(op.phone,`Assalamu'alaikum Pak ${op.nama}, saya ${user.name} (${user.label}) mengalami kendala teknis di SIMODUL ${madrasah.nama}. Mohon bantuan.`)}
];
// Session timeout
useEffect(()=>{const ev=["click","keydown"],r=()=>{clearTimeout(t.current);t.current=setTimeout(out,15*60e3)};r();ev.forEach(e=>addEventListener(e,r));return()=>{clearTimeout(t.current);ev.forEach(e=>removeEventListener(e,r))}},[]);
const items=nav.filter(n=>n[3].includes(role)),ns=notifList.filter(n=>n[1].includes(role));

const markRead=async()=>{
  const ids=ns.map(n=>n[2]).filter(Boolean);
  setNotifList(prev=>prev.filter(n=>!n[1].includes(role)));
  await api.markNotifReadByRole(ids);
};

const el=p=>{
  if(p==="/"){
    if(role==="guru") return <DashboardGuru user={user} modules={modules} kalenders={kalenders} madrasah={madrasah} onUpdateUser={onUpdateUser}/>;
    if(role==="kepala") return <DashboardKepala user={user} modules={modules} auditLogs={auditLogs} madrasah={madrasah} onUpdateUser={onUpdateUser}/>;
    return <DashboardOperator user={user} modules={modules} gurus={gurus} kalenders={kalenders} auditLogs={auditLogs} madrasah={madrasah} onUpdateUser={onUpdateUser}/>;
  }
  if(p==="/modul") return <ModulAjar user={user} modules={modules} setModules={setModules} history={history} setHistory={setHistory} mapels={mapels} addNotif={addNotif} addLog={addLog}/>;
  if(p==="/monitoring") return <MonitoringKepala user={user} modules={modules} setModules={setModules} history={history} setHistory={setHistory} mapels={mapels} jurnals={jurnals} addNotif={addNotif} addLog={addLog}/>;
  if(p==="/profil") return <ProfilUser user={user} onUpdateUser={onUpdateUser} addLog={addLog}/>;
  if(p==="/sistem") return <SistemOperator user={user} penggunas={penggunas} setPenggunas={setPenggunas} madrasah={madrasah} setMadrasah={setMadrasah} backups={backups} setBackups={setBackups} auditLogs={auditLogs} store={store} addLog={addLog} restoreAll={restoreAll}/>;
  if(p==="/nilai") return <NilaiGuru rows={nilais} setRows={setNilais} siswas={siswas} mapels={mapels} addLog={addLog}/>;
  if(p==="/siswa") return <SiswaOperator rows={siswas} setRows={setSiswas} addLog={addLog}/>;
  if(p==="/jurnal") return role==="kepala"?<JurnalKepala rows={jurnals}/>:<JurnalGuru rows={jurnals} setRows={setJurnals} mapels={mapels} addLog={addLog}/>;
  if(p==="/guru") return role==="kepala"?<GuruKepala rows={gurus}/>:<GuruOperator rows={gurus} setRows={setGurus} addLog={addLog}/>;
  if(p==="/jadwal") return role==="operator"?<JadwalOperator rows={jadwals} setRows={setJadwals} mapels={mapels} gurus={gurus} addLog={addLog}/>:<JadwalGuru rows={jadwals} user={user}/>;
  if(p==="/mapel") return <MapelPage user={user} rows={mapels} setRows={setMapels} gurus={gurus} addLog={addLog}/>;
  if(p==="/kalender") return <KalenderAkademik user={user} rows={kalenders} setRows={setKalenders} addLog={addLog}/>;
  if(p==="/laporan") return <LaporanPage modules={modules} gurus={gurus} jurnals={jurnals} nilais={nilais} siswas={siswas} auditLogs={auditLogs} madrasah={madrasah} user={user}/>;
  return <GenericTable k={p.slice(1)}/>;
};
return <div className="min-h-dvh lg:flex">
{open&&<div className="fixed inset-0 z-[35] bg-black/20 lg:hidden print:hidden" onClick={()=>setOpen(false)}/>}
<aside className={`fixed lg:sticky top-0 z-40 h-dvh w-60 shrink-0 bg-emerald-800 text-white p-4 transition-transform flex flex-col justify-between print:hidden ${open?"":"-translate-x-full lg:translate-x-0"}`}>
  <div>
    <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-2.5 px-2 py-3"><span className="w-9 h-9 rounded-lg bg-white p-1 grid place-items-center shrink-0"><LogoImg cls="w-full h-full"/></span><div><b className="text-sm">SIMODUL</b><p className="text-[10px] text-emerald-300">{madrasah.nama}</p></div></div><button className="lg:hidden p-1 rounded hover:bg-white/10" onClick={()=>setOpen(false)} aria-label="Tutup menu"><IconX/></button></div>
    <nav className="space-y-0.5 overflow-y-auto overscroll-contain max-h-[calc(100dvh-11rem)]">{items.map(n=>{const NavIcon=navIconMap[n[0]]||IHome;return <NavLink key={n[0]} to={n[0]} end onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition ${isActive?"bg-white/15 text-white font-semibold border-l-[3px] border-white -ml-px":"text-emerald-200 hover:bg-white/10 hover:text-white"}`}><NavIcon cls="w-4 h-4 shrink-0 opacity-80"/>{n[1]}</NavLink>;})}</nav>
  </div>
  <div className="pt-3 border-t border-white/10 px-2 flex items-center justify-between text-[11px] text-emerald-200">
    <span className="flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-full ${dbStatus==="connected"?"bg-emerald-400":dbStatus==="setup_needed"?"bg-amber-400":"bg-slate-300"}`}/>
      {dbStatus==="connected"?"MySQL Aktif":dbStatus==="setup_needed"?"Perlu Setup":"..."}
    </span>
    <button onClick={onRetrySync} className="hover:underline text-white/80" title="Muat ulang data dari MySQL">Sync</button>
  </div>
</aside>
<div className="flex-1 min-w-0"><header className="sticky top-0 z-30 flex items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-white border-b border-slate-200 shadow-sm print:hidden">
<div className="flex items-center gap-2 lg:hidden min-w-0">
  <button className="p-1.5 rounded-md hover:bg-slate-100 text-slate-700 shrink-0" onClick={()=>setOpen(!open)} aria-label="Menu"><IconMenu/></button>
  <b className="text-sm text-slate-800 truncate">SIMODUL</b>
</div>
<div className="hidden lg:flex items-center gap-2 text-xs text-slate-500">
  <span className="font-semibold text-slate-700">{madrasah.nama}</span>
  <span>·</span>
  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">TA {madrasah.tahun || "2026/2027"}</span>
</div>
<div className="flex items-center gap-2 sm:gap-2.5 relative shrink-0">
<div className="relative">
  <button onClick={()=>setWaOpen(!waOpen)} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-[#128C7E] border border-emerald-200 text-xs font-medium transition" title="Bantuan WhatsApp">
    <IconWA cls="w-4 h-4 text-[#25D366]"/>
    <span className="hidden sm:inline">Bantuan WA</span>
  </button>
  {waOpen&&<><div className="fixed inset-0 z-40" onClick={()=>setWaOpen(false)}/>
  <div className="absolute right-0 top-full mt-2 w-[min(18rem,calc(100dvw-2rem))] z-50 bg-white p-3 text-sm space-y-2 rounded-lg shadow-lg border border-slate-200 animate-fade-in">
    <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
      <div className="flex items-center gap-1.5"><IconWA cls="w-3.5 h-3.5 text-[#25D366]"/><b className="text-xs text-slate-800">Layanan WhatsApp</b></div>
      <button onClick={()=>setWaOpen(false)} className="text-slate-400 hover:text-slate-600 text-xs">✕</button>
    </div>
    <div className="space-y-1.5 pt-1">
      {waItems.map((it,i)=><a key={i} href={it.href} target="_blank" rel="noopener noreferrer" onClick={()=>setWaOpen(false)} className="block p-2 rounded-md hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 transition text-left">
        <p className="text-xs font-semibold text-slate-800">{it.title}</p>
        <p className="text-[10px] text-slate-500">{it.sub}</p>
      </a>)}
    </div>
  </div></>}
</div>
<div className="relative">
  <button onClick={()=>setBell(!bell)} className="relative p-1.5 rounded-md text-slate-600 hover:bg-slate-100 transition" aria-label="Notifikasi"><IconBell/>{ns.length>0&&<span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-rose-500 text-[10px] text-white grid place-items-center leading-none px-1">{ns.length}</span>}</button>
  {bell&&<><div className="fixed inset-0 z-40" onClick={()=>setBell(false)}/><div className="absolute right-0 top-full mt-2 w-[min(18rem,calc(100dvw-2rem))] z-50 bg-white p-3 text-sm space-y-2 max-h-72 overflow-y-auto overscroll-contain rounded-lg shadow-lg border border-slate-200 animate-fade-in">
    <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
      <b className="text-xs text-slate-700">Notifikasi Sistem</b>
      {ns.length>0&&<button onClick={markRead} className="text-[10px] text-emerald-700 hover:underline font-medium">Tandai dibaca</button>}
    </div>
    {ns.length?ns.map((n,i)=><p key={i} className="py-1.5 border-b border-slate-50 last:border-0 text-xs">{n[0]}</p>):<p className="text-slate-400 py-3 text-center text-xs">Tidak ada notifikasi baru.</p>}
  </div></>}
</div>
<div className="text-right text-xs hidden sm:block"><b className="block text-sm leading-tight">{user.name.split(",")[0]}</b><span className="text-slate-500">{user.label}</span></div>
{(()=>{const ini=user.name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();return <div className="w-9 h-9 rounded-full bg-emerald-700 text-white text-xs font-bold grid place-items-center border border-emerald-800 select-none overflow-hidden shrink-0" title={user.name}>{user.photo?<img src={user.photo} alt={user.name} className="w-full h-full object-cover"/>:ini}</div>;})()}
<button className="btn !py-1.5 flex items-center gap-1.5" onClick={out}><IconLogout/><span className="hidden sm:inline">Keluar</span></button></div></header>
<main className="p-4 sm:p-5 lg:p-7 print:p-0"><div className="max-w-7xl mx-auto">
  {dbStatus==="setup_needed"&&<div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2 print:hidden">
    <span>⚠ Database MySQL <code>simodul_db</code> belum diimpor di XAMPP. Impor file <code>database/simodul_mysql.sql</code> lewat phpMyAdmin agar perubahan tersimpan permanen.</span>
    <div className="flex items-center gap-2">
      <button onClick={()=>setSqlModal(true)} className="px-3 py-1 rounded-md bg-white border border-amber-300 text-amber-800 font-semibold hover:bg-amber-100 transition">Salin Skrip SQL</button>
      <button onClick={onRetrySync} className="px-3 py-1 rounded-md bg-amber-600 text-white font-semibold hover:bg-amber-700 transition">Cek Ulang Koneksi</button>
    </div>
  </div>}
  {sqlModal&&<SqlSetupModal dbStatus={dbStatus} onRetrySync={onRetrySync} onClose={()=>setSqlModal(false)}/>}
  <Routes>{nav.map(n=><Route key={n[0]} path={n[0]} element={n[3].includes(role)?el(n[0]):<Navigate to="/"/>}/>)}<Route path="*" element={<Navigate to="/"/>}/></Routes>
</div></main></div></div>}

function readSavedUser(){
  try{
    const raw=localStorage.getItem("simodul_session_user");
    if(!raw)return null;
    const p=JSON.parse(raw);
    if(!p||!p.role)return null;
    const photo=localStorage.getItem("simodul_avatar_"+(p.roleKey||p.role))||localStorage.getItem("simodul_avatar_"+p.role)||"";
    return {...p,photo};
  }catch{return null;}
}

export default function App(){
const initialUser=readSavedUser();
const [splash,setSplash]=useState(!initialUser),[user,setUser]=useState(initialUser),nv=useNavigate();
const [dbStatus,setDbStatus]=useState("connecting");

const [modules,setModules]=useState(modulesInit);
const [history,setHistory]=useState(historyInit);
const [notifList,setNotifList]=useState(notifsInit);
const [gurus,setGurus]=useState(guruInit);
const [mapels,setMapels]=useState(mapelInit);
const [jadwals,setJadwals]=useState(jadwalInit);
const [siswas,setSiswas]=useState(siswaInit);
const [jurnals,setJurnals]=useState(jurnalInit);
const [nilais,setNilais]=useState(nilaiInit);
const [kalenders,setKalenders]=useState(kalenderInit);
const [penggunas,setPenggunas]=useState(penggunaInit);
const [madrasah,setMadrasah]=useState(madrasahInit);
const [backups,setBackups]=useState(pages.backup.r);
const [auditLogs,setAuditLogs]=useState(logs);

const syncFromDb=useCallback(async(showToast=false)=>{
  try{
    const d=await api.fetchAll();
    if(d.madrasah)setMadrasah(d.madrasah);
    if(d.penggunas?.length)setPenggunas(d.penggunas);
    if(d.gurus)setGurus(d.gurus);
    if(d.siswas)setSiswas(d.siswas);
    if(d.mapels)setMapels(d.mapels);
    if(d.modules)setModules(d.modules);
    if(d.history)setHistory(d.history);
    if(d.jadwals)setJadwals(d.jadwals);
    if(d.jurnals)setJurnals(d.jurnals);
    if(d.nilais)setNilais(d.nilais);
    if(d.kalenders)setKalenders(d.kalenders);
    if(d.notifList)setNotifList(d.notifList);
    if(d.auditLogs)setAuditLogs(d.auditLogs);
    if(d.backups)setBackups(d.backups);
    setDbStatus("connected");
    setUser(prev=>{
      if(!prev||!d.rawUsers?.length)return prev;
      const fresh=d.rawUsers.find(u=>Number(u.id)===Number(prev.id)||u.username===prev.username);
      if(!fresh)return prev;
      const mapped=mapUserToSession(fresh);
      const savedPhoto=mapped.photo||prev.photo||"";
      return {...mapped,photo:savedPhoto};
    });
    if(showToast)toast("Data tersinkron dengan Database MySQL (PHP API)","success");
  }catch(err){
    if(err.code==="SETUP_NEEDED"||err.status===503){
      setDbStatus("setup_needed");
    }else{
      setDbStatus("offline");
    }
  }
},[]);

useEffect(()=>{syncFromDb(false);},[syncFromDb]);
useEffect(()=>{if(!splash)return;const t=setTimeout(()=>setSplash(false),1800);return()=>clearTimeout(t)},[splash]);

const addNotif=async(msg,roles)=>{
  const saved=await api.createNotif(msg,roles);
  setNotifList(prev=>[saved,...prev]);
};
const addLog=async(aksi,modul,actorUser)=>{
  const active=actorUser||user;
  const waktu=new Date().toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  const uname=active?.username||active?.role||"sistem";
  setAuditLogs(prev=>[[uname,aksi,modul,waktu,"127.0.0.1"],...prev]);
  await api.createLog(uname,aksi,modul,active?.id);
};
const restoreAll=async data=>{
  if(Array.isArray(data.modules))setModules(data.modules);
  if(Array.isArray(data.modul))setModules(data.modul);
  if(Array.isArray(data.gurus||data.guru))setGurus(data.gurus||data.guru);
  if(Array.isArray(data.siswas||data.siswa))setSiswas(data.siswas||data.siswa);
  if(Array.isArray(data.penggunas||data.pengguna))setPenggunas(data.penggunas||data.pengguna);
  if(Array.isArray(data.mapels||data.mapel))setMapels(data.mapels||data.mapel);
  if(Array.isArray(data.jadwals||data.jadwal))setJadwals(data.jadwals||data.jadwal);
  if(Array.isArray(data.jurnals||data.jurnal))setJurnals(data.jurnals||data.jurnal);
  if(Array.isArray(data.nilais||data.nilai))setNilais(data.nilais||data.nilai);
  if(Array.isArray(data.kalenders||data.kalender))setKalenders(data.kalenders||data.kalender);
  if(data.madrasah&&!Array.isArray(data.madrasah)&&typeof data.madrasah==="object")setMadrasah(data.madrasah);
  await addLog("Restore backup","Sistem");
};
const store={modules,setModules,history,setHistory,notifList,setNotifList,addNotif,gurus,setGurus,mapels,setMapels,jadwals,setJadwals,siswas,setSiswas,jurnals,setJurnals,nilais,setNilais,kalenders,setKalenders,penggunas,setPenggunas,madrasah,setMadrasah,backups,setBackups,auditLogs,setAuditLogs,addLog,restoreAll};

const handleLogin=u=>{
  let savedPhoto="";
  try{
    savedPhoto=localStorage.getItem("simodul_avatar_"+(u.roleKey||u.role))||localStorage.getItem("simodul_avatar_"+u.role)||"";
    const meta={...u};delete meta.photo;
    localStorage.setItem("simodul_session_user",JSON.stringify(meta));
  }catch{}
  setUser({...u,photo:u.photo||savedPhoto||""});
  addLog("Masuk sistem","Login",u);
  syncFromDb(false);
  nv("/");
};

const handleUpdateUser=async updated=>{
  const upd=typeof updated==="string"?{name:updated}:updated;
  const curId=user?.id;
  setUser(prev=>{
    const next={...prev,...upd};
    try{
      const meta={...next};delete meta.photo;
      localStorage.setItem("simodul_session_user",JSON.stringify(meta));
    }catch{}
    if(next.photo!==undefined&&(next.roleKey||next.role)){
      const k=next.roleKey||next.role;
      try{
        if(next.photo) localStorage.setItem("simodul_avatar_"+k,next.photo);
        else {localStorage.removeItem("simodul_avatar_"+k);localStorage.removeItem("simodul_avatar_"+next.role);}
      }catch{}
    }
    if(upd.name&&prev?.name!==upd.name){
      setModules(ms=>ms.map(m=>(m.guruKey===prev.roleKey||m.guru===prev.name)?{...m,guru:upd.name}:m));
      setPenggunas(ps=>ps.map(p=>(p.username===prev.username||p.username===prev.roleKey)?{...p,nama:upd.name}:p));
      if(prev.role==="kepala")setMadrasah(md=>({...md,kepala:upd.name}));
    }
    return next;
  });
  if(typeof curId==="number"){
    const patch={};
    if(upd.name!==undefined)patch.nama=upd.name;
    if(upd.photo!==undefined)patch.photo_url=upd.photo;
    if(Object.keys(patch).length){
      try{await api.updateUserById(curId,patch);}catch{}
    }
  }
};

const handleLogout=()=>{
  addLog("Keluar sistem","Login");
  try{localStorage.removeItem("simodul_session_user");}catch{}
  setUser(null);
  nv("/");
};

if(splash)return <Splash/>;
if(!user)return <><Login onLogin={handleLogin} penggunas={penggunas} madrasah={madrasah} dbStatus={dbStatus} onRetrySync={()=>syncFromDb(true)}/><WhatsAppFloat user={null}/><ToastContainer/></>;
return <><Shell user={user} store={store} dbStatus={dbStatus} onRetrySync={()=>syncFromDb(true)} out={handleLogout} onUpdateUser={handleUpdateUser}/><ToastContainer/></>;}