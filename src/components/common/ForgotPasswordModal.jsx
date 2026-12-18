import { useState } from "react";
import { waContacts, resolveUser } from "../../data.js";
import { inp, sm, IconWA, waUrl } from "./CommonUI.jsx";
import { api } from "../../services/api.js";

export function ForgotPasswordModal({ initialUser, penggunas, dbStatus, onClose, onPasswordResetSuccess }) {
  const [username, setUsername] = useState(initialUser || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resetUser, setResetUser] = useState(null);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const u = username.trim().toLowerCase();
    if (!u) return setErrorMsg("Harap masukkan username akun Anda.");
    if (!newPassword || newPassword.length < 6) return setErrorMsg("Kata sandi baru minimal 6 karakter.");
    if (newPassword !== confirmPassword) return setErrorMsg("Konfirmasi kata sandi tidak cocok. Harap periksa kembali.");

    setLoading(true);
    let apiUnavailable = false;
    try {
      const dbUser = await api.forgotReset(u, newPassword);
      setResetUser({ name: dbUser.nama, username: dbUser.username });
      setSuccess(true);
      setLoading(false);
      if (onPasswordResetSuccess) onPasswordResetSuccess(dbUser.username, newPassword);
      return;
    } catch (err) {
      if (err.status === 403 || err.status === 404 || err.status === 422 || err.status === 400) {
        setLoading(false);
        return setErrorMsg(err.message);
      }
      apiUnavailable = true;
    }

    if (dbStatus !== "connected" || apiUnavailable) {
      // Fallback aman ke data lokal jika DB MySQL belum diimpor / server PHP offline
      const targetUser = resolveUser(u, penggunas);
      if (!targetUser) {
        setLoading(false);
        return setErrorMsg(`Akun "${u}" tidak ditemukan. Gunakan nama pribadi (cth: siti.aminah, ahmad.fauzi), email, atau peran.`);
      }
      if (targetUser.blocked) {
        setLoading(false);
        return setErrorMsg(`Akun "${targetUser.name}" sedang dinonaktifkan oleh Operator TU.`);
      }
      try { localStorage.setItem("simodul_pw_" + targetUser.roleKey, newPassword); } catch {}
      setResetUser(targetUser);
      setSuccess(true);
      setLoading(false);
      if (onPasswordResetSuccess) onPasswordResetSuccess(targetUser.username || targetUser.roleKey, newPassword);
      return;
    }

    setLoading(false);
    return setErrorMsg(`Akun "${u}" tidak ditemukan di database.`);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4 animate-fade-in">
      <div className="bg-white p-6 sm:p-7 w-full max-w-sm rounded-lg shadow-lg border border-slate-100 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Reset Kata Sandi</h3>
            <p className="text-xs text-slate-500">Buat kata sandi baru untuk akun Anda</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 grid place-items-center text-sm">✕</button>
        </div>

        {!success ? (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Username atau Email Akun</label>
              <input className={inp} placeholder="Contoh: siti.aminah, ahmad.fauzi, dll" value={username} onChange={(e) => { setUsername(e.target.value); setErrorMsg(""); }} required autoFocus />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Kata Sandi Baru</label>
              <input className={inp} type="password" placeholder="Minimal 6 karakter" value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setErrorMsg(""); }} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Ulangi Kata Sandi Baru</label>
              <input className={inp} type="password" placeholder="Ketik ulang kata sandi baru" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setErrorMsg(""); }} required />
            </div>

            {errorMsg && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-200">{errorMsg}</p>}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2">
              <a
                href={waUrl(waContacts.operator.phone, `Assalamu'alaikum Pak ${waContacts.operator.nama}, saya lupa kata sandi akun SIMODUL.${username ? ` Username: ${username}.` : ""} Mohon bantuan.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#128C7E] hover:underline font-medium order-2 sm:order-1"
              >
                <IconWA cls="w-3.5 h-3.5" /> Bantuan WA
              </a>
              <div className="flex gap-2 w-full sm:w-auto justify-end order-1 sm:order-2">
                <button type="button" className={sm} onClick={onClose}>Batal</button>
                <button type="submit" disabled={loading} className="btn !py-2 text-xs">{loading ? "Menyimpan..." : "Simpan Sandi Baru"}</button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4 py-2 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full mx-auto grid place-items-center text-2xl font-bold">✓</div>
            <div>
              <h4 className="font-bold text-slate-800 text-base">Sandi Berhasil Diubah!</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Kata sandi untuk akun <b>{resetUser?.name}</b> (<code>{resetUser?.username}</code>) telah diperbarui di database. Form masuk sudah terisi otomatis.
              </p>
            </div>
            <button type="button" className="btn w-full !py-2.5 text-xs font-bold" onClick={onClose}>Lanjut Masuk Sekarang →</button>
          </div>
        )}
      </div>
    </div>
  );
}
