import { useRef } from "react";
import { Link } from "react-router-dom";
import { toast } from "./CommonUI.jsx";
import { compressImageToDataUrl } from "../../services/api.js";

export function ActorProfileCard({ user, onUpdateUser, madrasah }) {
  const fileInputRef = useRef(null);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast("Harap pilih berkas foto (JPG, PNG, atau WEBP).", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast("Ukuran foto maksimal 5 MB.", "error");
      return;
    }

    try {
      const photoUrl = await compressImageToDataUrl(file);
      if (onUpdateUser && photoUrl) {
        onUpdateUser({ photo: photoUrl });
        toast("Foto profil berhasil disimpan ke cloud", "success");
      }
    } catch {
      toast("Gagal memproses berkas foto.", "error");
    }
  };

  const initials = user.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "SH";

  const roleMeta = {
    kepala: {
      title: "Kepala Madrasah",
      badgeCls: "bg-emerald-50 text-emerald-800 border-emerald-200",
      idLabel: "NIP",
      idVal: user.nip || "19750824 200003 1 002",
      roleDesc: "Pimpinan Satuan Pendidikan · Pembina Tingkat I (IV/b)"
    },
    operator: {
      title: "Operator TU & Simpatika",
      badgeCls: "bg-sky-50 text-sky-800 border-sky-200",
      idLabel: "NUPTK",
      idVal: user.nuptk || "8234 7616 6220 0013",
      roleDesc: "Pengelola Data EMIS, Simpatika & Administrasi Sistem"
    },
    guru: {
      title: user.label || "Guru PAI & Kelas",
      badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
      idLabel: "NUPTK",
      idVal: user.nuptk || "1234 7616 6320 0012",
      roleDesc: "Tenaga Pendidik Aktif · Sertifikasi Guru Kemenag"
    }
  }[user.role] || {
    title: user.label || "Pengguna",
    badgeCls: "bg-slate-100 text-slate-800 border-slate-200",
    idLabel: "ID",
    idVal: "2026-001",
    roleDesc: "Civitas Akademika MI Sirojul Huda"
  };

  return (
    <div className="card p-3.5 sm:p-5 mb-5">
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="relative group shrink-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-emerald-700 text-white font-bold text-base sm:text-lg flex items-center justify-center border border-slate-200 overflow-hidden select-none">
              {user.photo ? (
                <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"
              title="Akun Sedang Aktif"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-lg bg-black/45 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
              aria-label="Ubah foto profil"
              title="Klik untuk mengganti foto profil"
            >
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${roleMeta.badgeCls}`}>
                {roleMeta.title}
              </span>
              <span className="text-[11px] text-slate-500 font-medium truncate">
                {roleMeta.idLabel}: <span className="font-mono text-slate-700 font-semibold">{roleMeta.idVal}</span>
              </span>
            </div>

            <h1 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight leading-snug mt-1 truncate sm:whitespace-normal">
              {user.name}
            </h1>

            <p className="text-[11px] text-slate-500 mt-0.5 truncate lg:hidden">
              {madrasah?.nama || "MI Sirojul Huda"} · TA {madrasah?.tahun || "2026/2027 Ganjil"}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 hidden lg:block truncate">
              {roleMeta.roleDesc}
            </p>
          </div>
        </div>

        <Link
          to="/profil"
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 hover:text-emerald-800 text-xs font-medium transition shrink-0"
        >
          <span className="hidden sm:inline">Kelola Profil</span>
          <span className="sm:hidden">Profil</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
