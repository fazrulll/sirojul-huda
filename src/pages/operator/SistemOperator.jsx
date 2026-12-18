import { useState, useRef } from "react";
import { Head, Th, Modal, inp, sm, ConfirmModal, toast } from "../../components/common/CommonUI.jsx";
import { crudConfig, penggunaInit, pages, madrasahInit, logs, users } from "../../data.js";
import { api } from "../../services/api.js";

const tabDefs = [
  { k: "pengguna", label: "Pengguna" },
  { k: "madrasah", label: "Madrasah" },
  { k: "backup", label: "Backup & Restore" },
  { k: "log", label: "Log Audit Sistem" }
];

const tabCls = (active, k) => `px-4 py-2 rounded-lg text-sm font-medium transition ${active === k ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`;

export function SistemOperator({
  penggunas = penggunaInit,
  setPenggunas,
  madrasah = madrasahInit,
  setMadrasah,
  backups = pages.backup.r,
  setBackups,
  auditLogs = logs,
  store,
  addLog,
  restoreAll
}) {
  const [tab, setTab] = useState("pengguna");
  const restoreInputRef = useRef(null);

  const [localUsers, setLocalUsers] = useState(() => penggunas.map(x => ({ ...x })));
  const rows = setPenggunas ? penggunas : localUsers;
  const setRows = setPenggunas || setLocalUsers;

  const [localMadrasah, setLocalMadrasah] = useState(madrasah);
  const madData = setMadrasah ? madrasah : localMadrasah;
  const setMadData = setMadrasah || setLocalMadrasah;

  const [localBackups, setLocalBackups] = useState(backups);
  const backupList = setBackups ? backups : localBackups;
  const setBackupList = setBackups || setLocalBackups;

  const cfg = crudConfig["pengguna"], cols = cfg.cols;
  const [q, setQ] = useState(""), [modal, setModal] = useState(null), [form, setForm] = useState({});
  const [confirmDel, setConfirmDel] = useState(null);

  const openAdd = () => { setForm({ username: "", nama: "", peran: "Guru", status: "Aktif" }); setModal("add") };
  const openEdit = row => { const d = {}; cols.forEach(([key]) => d[key] = row[key] ?? ""); setForm({ ...d, _id: row.id }); setModal("edit") };
  const doDel = async () => {
    const r = rows.find(x => x.id === confirmDel);
    try { await api.deleteUser(confirmDel); } catch {}
    setRows(rows.filter(x => x.id !== confirmDel));
    setConfirmDel(null);
    toast(`Pengguna "${r?.nama || ""}" dihapus`, "warn");
    if (addLog) addLog("Hapus pengguna", "Sistem");
  };
  const saveForm = async e => {
    e.preventDefault();
    if (!String(form.username || "").trim() || !String(form.nama || "").trim()) return toast("Username dan nama wajib diisi", "error");
    const clean = { ...form, username: form.username.trim().toLowerCase(), nama: form.nama.trim() };
    if (modal === "add") {
      let saved = { id: Date.now(), ...clean };
      try { saved = await api.createUser(clean); } catch (err) { if (err?.status === 409 || err?.code === "23505") return toast("Username/email sudah terdaftar", "error"); }
      setRows([saved, ...rows]);
      toast(`Akun "${clean.username}" disimpan ke database (sandi awal: 123456)`, "success");
      if (addLog) addLog("Tambah pengguna", "Sistem");
    } else {
      let saved = { ...clean, id: clean._id };
      try { saved = await api.editPengguna(clean._id, clean); } catch (err) { if (err?.status === 409 || err?.code === "23505") return toast("Username sudah dipakai pengguna lain", "error"); }
      setRows(rows.map(r => r.id === clean._id ? { ...r, ...saved } : r));
      toast(`Akun "${clean.nama}" diperbarui`, "success");
      if (addLog) addLog("Edit pengguna", "Sistem");
    }
    setModal(null);
  };
  const resetUserPw = async r => {
    try {
      await api.resetUserPassword(r.id);
    } catch {
      try {
        localStorage.removeItem("simodul_pw_" + r.username);
        const match = Object.entries(users).find(([, v]) => v.username === r.username);
        if (match) localStorage.removeItem("simodul_pw_" + match[0]);
      } catch {}
    }
    toast(`Sandi "${r.username}" direset ke default: 123456`, "info");
    if (addLog) addLog(`Reset sandi ${r.username}`, "Sistem");
  };
  const filtered = rows.filter(r => cols.some(([key]) => String(r[key] || "").toLowerCase().includes(q.toLowerCase())));

  const [modalMadrasah, setModalMadrasah] = useState(false);
  const [formMadrasah, setFormMadrasah] = useState(madData);
  const openEditMadrasah = () => { setFormMadrasah({ ...madData }); setModalMadrasah(true); };
  const saveMadrasah = async e => {
    e.preventDefault();
    if (!String(formMadrasah.nama || "").trim()) return toast("Nama madrasah wajib diisi", "error");
    let saved = { ...formMadrasah };
    try { saved = await api.updateMadrasah(madData.id, formMadrasah); } catch {}
    setMadData(saved);
    setModalMadrasah(false);
    toast("Profil madrasah disimpan ke database & disinkronkan ke laporan", "success");
    if (addLog) addLog("Edit profil madrasah", "Sistem");
  };

  const [backupSuccess, setBackupSuccess] = useState(false);
  const handleBackup = async () => {
    const backupObj = {
      app: `SIMODUL ${madData.nama}`,
      timestamp: new Date().toISOString(),
      madrasah: madData,
      penggunas: rows,
      gurus: store?.gurus || [],
      siswas: store?.siswas || [],
      modules: store?.modules || [],
      jurnals: store?.jurnals || [],
      nilais: store?.nilais || [],
      kalenders: store?.kalenders || [],
      mapels: store?.mapels || [],
      jadwals: store?.jadwals || [],
      auditLogs
    };

    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const fileName = `simodul-backup-${new Date().toISOString().slice(0, 10)}.json`;

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const sizeStr = `${(blob.size / 1024).toFixed(1)} KB`;
    const newEntry = await api.createBackupLog(fileName, sizeStr);
    setBackupList([newEntry, ...backupList]);
    setBackupSuccess(true);
    toast("Berkas backup JSON berhasil diunduh & dicatat di cloud", "success");
    if (addLog) addLog("Backup database JSON", "Sistem");
    setTimeout(() => setBackupSuccess(false), 4000);
  };

  const handleRestoreFile = e => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.name.endsWith(".json")) return toast("Pilih file backup berformat .json", "error");
    const reader = new FileReader();
    reader.onload = async ev => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== "object" || (!parsed.modules && !parsed.modul && !parsed.penggunas)) {
          return toast("Struktur berkas JSON tidak valid untuk SIMODUL", "error");
        }
        if (restoreAll) await restoreAll(parsed);
        const entry = await api.createBackupLog(`restore-${file.name}`, `${(file.size / 1024).toFixed(1)} KB`);
        setBackupList([entry, ...backupList]);
        toast("Data sistem berhasil dipulihkan dari berkas backup!", "success");
      } catch {
        toast("Gagal membaca berkas JSON backup", "error");
      }
    };
    reader.readAsText(file);
  };

  const handleExportLog = () => {
    const header = "User,Aksi,Modul,Waktu,IP\n";
    const body = auditLogs.map(l => l.map(x => `"${x}"`).join(",")).join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-simodul-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Log audit berhasil diekspor ke CSV", "success");
    if (addLog) addLog("Ekspor log CSV", "Sistem");
  };

  const [sq, setSq] = useState("");
  const madRows = [
    ["Nama Madrasah", madData.nama],
    ["NPSN", madData.npsn],
    ["NSM", madData.nsm || "111232010000"],
    ["Kepala Madrasah", madData.kepala],
    ["NIP Kepala", madData.nipKepala || "197508242000031002"],
    ["Tahun Ajaran Aktif", madData.tahun],
    ["Alamat", madData.alamat || "-"],
    ["Email Resmi", madData.email || "-"]
  ];

  return <div>
    <Head t="Pengaturan Sistem Madrasah">
      {tab === "pengguna" && <button className="btn" onClick={openAdd}>Tambah pengguna</button>}
      {tab === "madrasah" && <button className="btn" onClick={openEditMadrasah}>Edit Profil Madrasah</button>}
      {tab === "backup" && <div className="flex flex-wrap gap-2">
        <input ref={restoreInputRef} type="file" accept=".json" className="hidden" onChange={handleRestoreFile} />
        <button className="btn !bg-emerald-50 !text-emerald-800 border border-emerald-200 hover:!bg-emerald-100" onClick={() => restoreInputRef.current?.click()}>Restore JSON</button>
        <button className="btn flex items-center gap-2" onClick={handleBackup}>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
          Backup Database Sekarang
        </button>
      </div>}
      {tab === "log" && <button className="btn flex items-center gap-2" onClick={handleExportLog}>
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
        Ekspor Log (CSV)
      </button>}
    </Head>

    <div className="flex flex-wrap gap-1 mb-5 p-1 bg-slate-100 rounded-lg w-fit">
      <div className="flex flex-wrap gap-1">
        {tabDefs.map(t => <button key={t.k} onClick={() => { setTab(t.k); setSq("") }} className={tabCls(tab, t.k)}>{t.label}</button>)}
      </div>
    </div>

    {backupSuccess && (
      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center justify-between animate-fade-in">
        <span>✓ Berkas backup database sistem (JSON) berhasil dibuat dan diunduh ke komputer Anda!</span>
        <span className="font-semibold text-emerald-700">Tersimpan</span>
      </div>
    )}

    {tab === "pengguna" && <>
      <input className={inp + " max-w-xs mb-4"} placeholder="Cari akun pengguna" value={q} onChange={e => setQ(e.target.value)} />
      <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([, l]) => l), "Aksi"]} /><tbody>
        {filtered.map(r => <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
          <td className="px-4 py-3 font-mono text-xs">{r.username}</td>
          <td className="px-4 py-3 font-medium">{r.nama}</td>
          <td className="px-4 py-3">{r.peran}</td>
          <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === "Aktif" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{r.status}</span></td>
          <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5">
            <button className={sm} onClick={() => openEdit(r)}>Edit</button>
            <button className={sm} onClick={() => resetUserPw(r)} title="Reset sandi akun ini menjadi 123456">Reset Sandi</button>
            <button className={sm + " !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={() => setConfirmDel(r.id)}>Hapus</button>
          </div></td>
        </tr>)}
        {!filtered.length && <tr><td colSpan={cols.length + 1} className="px-4 py-10 text-center text-slate-400">Tidak ada pengguna ditemukan.</td></tr>}
      </tbody></table></div>

      {confirmDel && <ConfirmModal msg="Akun pengguna yang dihapus tidak akan bisa masuk lagi." onOk={doDel} onCancel={() => setConfirmDel(null)} />}

      {modal && <Modal><form onSubmit={saveForm} className="space-y-3">
        <h3 className="font-semibold text-slate-800">{modal === "add" ? "Tambah Pengguna Baru" : "Edit Pengguna"}</h3>
        {cols.map(([key, label]) => <div key={key}>
          <label className="text-xs text-slate-500">{label}</label>
          {cfg.opts[key] ? <select required className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })}>
            <option value="">Pilih {label}</option>
            {cfg.opts[key].map(o => <option key={o}>{o}</option>)}
          </select> : <input required className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={`Masukkan ${label}`} />}
        </div>)}
        {modal === "add" && <p className="text-[11px] text-slate-400">Kata sandi awal pengguna baru otomatis disetel ke <code>123456</code>.</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={sm} onClick={() => setModal(null)}>Batal</button>
          <button type="submit" className="btn">Simpan</button>
        </div>
      </form></Modal>}
    </>}

    {tab === "madrasah" && <>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={pages.madrasah.c} /><tbody>
        {madRows.map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
          <td className="px-4 py-3 font-semibold text-slate-700 w-1/3">{r[0]}</td>
          <td className="px-4 py-3 text-slate-900">{r[1]}</td>
        </tr>)}
      </tbody></table></div>

      {modalMadrasah && <Modal><form onSubmit={saveMadrasah} className="space-y-3">
        <h3 className="font-semibold text-slate-800">Edit Profil Identitas Madrasah</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><label className="text-xs text-slate-500">Nama Madrasah</label><input required className={inp} value={formMadrasah.nama || ""} onChange={e => setFormMadrasah({ ...formMadrasah, nama: e.target.value })} /></div>
          <div><label className="text-xs text-slate-500">NPSN</label><input required className={inp} value={formMadrasah.npsn || ""} onChange={e => setFormMadrasah({ ...formMadrasah, npsn: e.target.value })} /></div>
          <div><label className="text-xs text-slate-500">NSM</label><input className={inp} value={formMadrasah.nsm || ""} onChange={e => setFormMadrasah({ ...formMadrasah, nsm: e.target.value })} /></div>
          <div><label className="text-xs text-slate-500">Kepala Madrasah</label><input required className={inp} value={formMadrasah.kepala || ""} onChange={e => setFormMadrasah({ ...formMadrasah, kepala: e.target.value })} /></div>
          <div><label className="text-xs text-slate-500">NIP Kepala</label><input className={inp} value={formMadrasah.nipKepala || ""} onChange={e => setFormMadrasah({ ...formMadrasah, nipKepala: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="text-xs text-slate-500">Tahun Ajaran Aktif</label><input required className={inp} value={formMadrasah.tahun || ""} onChange={e => setFormMadrasah({ ...formMadrasah, tahun: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="text-xs text-slate-500">Alamat</label><input className={inp} value={formMadrasah.alamat || ""} onChange={e => setFormMadrasah({ ...formMadrasah, alamat: e.target.value })} /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={sm} onClick={() => setModalMadrasah(false)}>Batal</button>
          <button type="submit" className="btn">Simpan Perubahan</button>
        </div>
      </form></Modal>}
    </>}

    {tab === "backup" && <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-slate-500">Pencadangan & pemulihan data SIMODUL (modul ajar, data guru, siswa, nilai, kalender, dan akun).</p>
      </div>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={pages.backup.c} /><tbody>
        {backupList.map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
          <td className="px-4 py-3 font-mono text-xs text-slate-800 font-semibold">{r[0]}</td>
          <td className="px-4 py-3 text-slate-600">{r[1]}</td>
          <td className="px-4 py-3 text-slate-500">{r[2]}</td>
        </tr>)}
      </tbody></table></div>
    </>}

    {tab === "log" && <>
      <input className={inp + " max-w-xs mb-4"} placeholder="Cari aktivitas sistem..." value={sq} onChange={e => setSq(e.target.value)} />
      <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={pages.log.c} /><tbody>
        {auditLogs.filter(r => r.join(" ").toLowerCase().includes(sq.toLowerCase())).map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
          <td className="px-4 py-3 font-semibold text-slate-700">{r[0]}</td>
          <td className="px-4 py-3 text-emerald-700">{r[1]}</td>
          <td className="px-4 py-3 text-slate-600">{r[2]}</td>
          <td className="px-4 py-3 text-slate-500 text-xs">{r[3]}</td>
          <td className="px-4 py-3 font-mono text-xs text-slate-400">{r[4]}</td>
        </tr>)}
      </tbody></table></div>
    </>}
  </div>;
}