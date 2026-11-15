import {useState} from "react";
import {Head,inp} from "../../components/common/CommonUI.jsx";

export function ProfilUser({user,onUpdateUser}){
  const [nameInput,setNameInput]=useState(user.name);
  const [nameMsg,setNameMsg]=useState("");
  const [oldPw,setOldPw]=useState(""),[newPw,setNewPw]=useState(""),[msg,setMsg]=useState("");

  const updateProfile=e=>{
    e.preventDefault();
    if(!nameInput.trim()) return setNameMsg("err:Nama tidak boleh kosong.");
    if(onUpdateUser) onUpdateUser(nameInput.trim());
    setNameMsg("ok:Nama profil berhasil diperbarui di seluruh sistem!");
  };

  const changePw=e=>{
    e.preventDefault();
    if(oldPw!=="123456") return setMsg("err:Sandi lama salah.");
    if(newPw.length<6) return setMsg("err:Sandi baru minimal 6 karakter.");
    setMsg("ok:Sandi berhasil diubah (demo, tidak tersimpan).");
    setOldPw("");setNewPw("");
  };

  return <div>
    <Head t="Profil Akun & Pengaturan Pengguna" f={["M1-05","M4-07"]}/>
    <div className="grid lg:grid-cols-2 gap-4">
      {/* Kolom Kiri: Data Profil & Ubah Nama Langsung */}
      <div className="glass p-6 space-y-5">
        <div>
          <h3 className="font-semibold mb-3 text-brand-900">Data Profil Pengguna</h3>
          <table className="w-full text-sm"><tbody>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500 w-36">Nama Saat Ini</td><td className="py-2.5 font-semibold text-brand-900">{user.name}</td></tr>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Peran Akun</td><td className="py-2.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700">{user.label}</span></td></tr>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Username</td><td className="py-2.5">{user.role}</td></tr>
            <tr className="border-b border-slate-50"><td className="py-2.5 text-slate-500">Timeout Sesi</td><td className="py-2.5">15 menit</td></tr>
            <tr><td className="py-2.5 text-slate-500">Batas Gagal Login</td><td className="py-2.5">5 kali percobaan</td></tr>
          </tbody></table>
        </div>

        {/* Form Ganti Nama Langsung dari Website */}
        <form onSubmit={updateProfile} className="pt-4 border-t border-slate-100 space-y-3">
          <h4 className="text-sm font-semibold text-brand-900">Ganti Nama Lengkap & Gelar</h4>
          <p className="text-xs text-slate-500">Ubah nama akun ini langsung dari antarmuka web.</p>
          <input className={inp} value={nameInput} onChange={e=>{setNameInput(e.target.value);setNameMsg("")}} placeholder="Masukkan nama baru" required/>
          {nameMsg&&<p className={`text-xs p-2 rounded-lg ${nameMsg.startsWith("ok")?"text-emerald-700 bg-emerald-50 border border-emerald-100":"text-rose-600 bg-rose-50"}`}>{nameMsg.slice(3)}</p>}
          <button className="btn !py-2 text-xs">Simpan Perubahan Nama</button>
        </form>
      </div>

      {/* Kolom Kanan: Ubah Kata Sandi */}
      <div className="glass p-6">
        <h3 className="font-semibold mb-4 text-brand-900">Ubah Kata Sandi Mandiri</h3>
        <form onSubmit={changePw} className="space-y-3">
          <div><label className="text-xs text-slate-500">Sandi Lama</label><input className={inp} type="password" placeholder="Masukkan sandi saat ini" value={oldPw} onChange={e=>setOldPw(e.target.value)} required/></div>
          <div><label className="text-xs text-slate-500">Sandi Baru</label><input className={inp} type="password" placeholder="Minimal 6 karakter" value={newPw} onChange={e=>setNewPw(e.target.value)} required/></div>
          {msg&&<p className={`text-sm ${msg.startsWith("ok")?"text-emerald-600":"text-rose-600"}`}>{msg.slice(3)}</p>}
          <button className="btn">Ubah kata sandi</button>
        </form>
      </div>
    </div>
  </div>;
}
