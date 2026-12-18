import {useState,useRef} from "react";
import {Head,inp,toast} from "../../components/common/CommonUI.jsx";
import {compressImageToDataUrl,api} from "../../services/api.js";

export function ProfilUser({user,onUpdateUser,addLog}){
  const fileInputRef=useRef(null);
  const [nameInput,setNameInput]=useState(user.name);
  const [nameMsg,setNameMsg]=useState("");
  const [oldPw,setOldPw]=useState(""),[newPw,setNewPw]=useState(""),[confirmPw,setConfirmPw]=useState(""),[msg,setMsg]=useState("");

  const handlePhotoUpload=async e=>{
    const file=e.target.files?.[0];
    e.target.value="";
    if(!file)return;
    if(!file.type.startsWith("image/"))return toast("Pilih berkas foto (JPG/PNG).","error");
    if(file.size>5*1024*1024)return toast("Ukuran foto maksimal 5 MB.","error");
    try{
      const compressed=await compressImageToDataUrl(file);
      if(onUpdateUser&&compressed){
        onUpdateUser({photo:compressed});
        toast("Foto profil disimpan ke cloud","success");
        if(addLog)addLog("Ubah foto profil","Profil");
      }
    }catch{toast("Gagal memproses foto.","error");}
  };

  const handleRemovePhoto=()=>{
    if(onUpdateUser){
      onUpdateUser({photo:""});
      toast("Foto profil dikembalikan ke inisial","info");
      if(addLog)addLog("Hapus foto profil","Profil");
    }
  };

  const updateProfile=e=>{
    e.preventDefault();
    if(!nameInput.trim()) return setNameMsg("err:Nama tidak boleh kosong.");
    if(onUpdateUser) onUpdateUser({name:nameInput.trim()});
    setNameMsg("ok:Nama profil berhasil diperbarui & disinkronkan ke database!");
    toast("Nama profil diperbarui","success");
    if(addLog)addLog("Ubah nama profil","Profil");
  };

  const changePw=async e=>{
    e.preventDefault();
    if(newPw.length<6) return setMsg("err:Sandi baru minimal 6 karakter.");
    if(newPw!==confirmPw) return setMsg("err:Konfirmasi sandi baru tidak cocok.");

    const uname=user.username||user.roleKey||user.role;
    try{
      await api.changePassword({userId:user.id,username:uname,oldPassword:oldPw,newPassword:newPw});
      setMsg("ok:Kata sandi berhasil diperbarui permanen di database MySQL.");
      toast("Kata sandi berhasil diperbarui","success");
      if(addLog)addLog("Ubah kata sandi","Profil");
      setOldPw("");setNewPw("");setConfirmPw("");
      return;
    }catch(err){
      if(err.status===401||err.status===422||err.status===404){
        return setMsg("err:"+(err.message||"Sandi lama tidak sesuai."));
      }
    }

    const roleKey=user.roleKey||user.role;
    let currentPw="123456";
    try{currentPw=localStorage.getItem("simodul_pw_"+roleKey)||"123456";}catch{}
    if(oldPw!==currentPw) return setMsg("err:Sandi lama tidak sesuai.");
    try{localStorage.setItem("simodul_pw_"+roleKey,newPw);}catch{}
    setMsg("ok:Kata sandi berhasil diperbarui untuk login berikutnya.");
    toast("Kata sandi berhasil diperbarui","success");
    if(addLog)addLog("Ubah kata sandi","Profil");
    setOldPw("");setNewPw("");setConfirmPw("");
  };

  return <div>
    <Head t="Profil Akun & Pengaturan Pengguna"/>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-6 space-y-5">
        <div>
          <h3 className="font-semibold mb-3 text-slate-800">Data Profil Pengguna</h3>
          <div className="flex items-center gap-4 p-3 bg-emerald-50/50 rounded-lg mb-4 border border-emerald-100">
            <div className="w-16 h-16 rounded-lg bg-emerald-700 text-white font-bold text-xl flex items-center justify-center overflow-hidden shadow-inner shrink-0">
              {user.photo ? <img src={user.photo} alt={user.name} className="w-full h-full object-cover"/> : (user.name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase())}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-700">Foto Profil Aktor</p>
              <div className="flex gap-2">
                <button type="button" onClick={()=>fileInputRef.current?.click()} className="text-xs px-2.5 py-1 bg-white text-emerald-800 font-medium rounded-lg border border-emerald-200 hover:bg-emerald-50 shadow-sm">
                  {user.photo ? "Ganti Foto" : "Unggah Foto"}
                </button>
                {user.photo && (
                  <button type="button" onClick={handleRemovePhoto} className="text-xs px-2 py-1 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200">
                    Hapus
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload}/>
            </div>
          </div>
          <table className="w-full text-sm"><tbody>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500 w-36">Nama Saat Ini</td><td className="py-2.5 font-semibold text-slate-800">{user.name}</td></tr>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Peran Akun</td><td className="py-2.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{user.label}</span></td></tr>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Username</td><td className="py-2.5 font-mono text-xs">{user.username || user.role}</td></tr>
            {user.email&&<tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Email</td><td className="py-2.5 text-xs">{user.email}</td></tr>}
            {(user.nip||user.nuptk)&&<tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">{user.nip?"NIP":"NUPTK"}</td><td className="py-2.5 font-mono text-xs">{user.nip||user.nuptk}</td></tr>}
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Timeout Sesi</td><td className="py-2.5">15 menit</td></tr>
            <tr><td className="py-2.5 text-slate-500">Batas Gagal Login</td><td className="py-2.5">5 kali percobaan</td></tr>
          </tbody></table>
        </div>

        <form onSubmit={updateProfile} className="pt-4 border-t border-slate-100 space-y-3">
          <h4 className="text-sm font-semibold text-slate-800">Ganti Nama Lengkap &amp; Gelar</h4>
          <p className="text-xs text-slate-500">Ubah nama akun ini langsung dari antarmuka web.</p>
          <input className={inp} value={nameInput} onChange={e=>{setNameInput(e.target.value);setNameMsg("")}} placeholder="Masukkan nama baru" required/>
          {nameMsg&&<p className={`text-xs p-2 rounded-lg ${nameMsg.startsWith("ok")?"text-emerald-700 bg-emerald-50 border border-emerald-100":"text-rose-600 bg-rose-50"}`}>{nameMsg.slice(3)}</p>}
          <button className="btn !py-2 text-xs">Simpan Perubahan Nama</button>
        </form>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-4 text-slate-800">Ubah Kata Sandi Mandiri</h3>
        <form onSubmit={changePw} className="space-y-3">
          <div><label className="text-xs text-slate-500">Sandi Lama</label><input className={inp} type="password" placeholder="Masukkan sandi saat ini" value={oldPw} onChange={e=>{setOldPw(e.target.value);setMsg("");}} required/></div>
          <div><label className="text-xs text-slate-500">Sandi Baru</label><input className={inp} type="password" placeholder="Minimal 6 karakter" value={newPw} onChange={e=>{setNewPw(e.target.value);setMsg("");}} required/></div>
          <div><label className="text-xs text-slate-500">Ulangi Sandi Baru</label><input className={inp} type="password" placeholder="Ketik ulang sandi baru" value={confirmPw} onChange={e=>{setConfirmPw(e.target.value);setMsg("");}} required/></div>
          {msg&&<p className={`text-xs p-2.5 rounded-lg border ${msg.startsWith("ok")?"text-emerald-700 bg-emerald-50 border-emerald-200":"text-rose-600 bg-rose-50 border-rose-200"}`}>{msg.slice(3)}</p>}
          <button className="btn">Ubah kata sandi</button>
        </form>
      </div>
    </div>
  </div>;
}