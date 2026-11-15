import { useState } from "react";
import { Head, Th, Modal, inp, sm } from "../../components/common/CommonUI.jsx";
import { crudConfig, penggunaInit, pages } from "../../data.js";

const tabDefs = [
  { k: "pengguna", label: "Pengguna", f: ["M7-01", "M1-06"] },
  { k: "madrasah", label: "Madrasah", f: ["M7-02", "M7-03"] },
  { k: "backup", label: "Backup", f: ["M7-04", "M7-05"] },
  { k: "log", label: "Log", f: ["M7-06"] }
];

const tabCls = (active, k) => `px-4 py-2 rounded-lg text-sm font-medium transition ${active === k ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`;

export function SistemOperator() {
  const [tab, setTab] = useState("pengguna");
  const at = tabDefs.find(t => t.k === tab);

  // Pengguna CRUD state
  const cfg = crudConfig["pengguna"], cols = cfg.cols;
  const [rows, setRows] = useState(() => penggunaInit.map(x => ({ ...x })));
  const [q, setQ] = useState(""), [modal, setModal] = useState(null), [form, setForm] = useState({});
  const openAdd = () => { const empty = {}; cols.forEach(([key]) => empty[key] = ""); setForm(empty); setModal("add") };
  const openEdit = row => { const d = {}; cols.forEach(([key]) => d[key] = row[key] ?? ""); setForm({ ...d, _id: row.id }); setModal("edit") };
  const del = id => { if (window.confirm("Yakin ingin menghapus pengguna ini?")) setRows(rows.filter(r => r.id !== id)) };
  const saveForm = () => {
    if (modal === "add") { setRows([{ id: Date.now(), ...form }, ...rows]) }
    else { setRows(rows.map(r => r.id === form._id ? { ...r, ...form } : r)) }
    setModal(null);
  };
  const filtered = rows.filter(r => cols.some(([key]) => String(r[key]).toLowerCase().includes(q.toLowerCase())));

  // Static tab search
  const [sq, setSq] = useState("");

  return <div>
    <Head t="Pengaturan Sistem Madrasah" f={at.f}>
      {tab === "pengguna" && <button className="btn" onClick={openAdd}>Tambah pengguna</button>}
      {tab !== "pengguna" && pages[tab] && <button className="btn" onClick={() => alert("Dummy: akan terhubung ke backend pada fase berikutnya")}>{pages[tab].b}</button>}
    </Head>

    {/* Tab bar */}
    <div className="flex gap-1 mb-5 p-1 bg-slate-100 rounded-xl w-fit">
      <div className="flex gap-1">
        {tabDefs.map(t => <button key={t.k} onClick={() => { setTab(t.k); setSq("") }} className={tabCls(tab, t.k)}>{t.label}</button>)}
      </div>
    </div>

    {/* Tab 1: Pengguna (CRUD) */}
    {tab === "pengguna" && <>
      <input className={inp + " max-w-xs mb-4"} placeholder="Cari akun pengguna" value={q} onChange={e => setQ(e.target.value)} />
      <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={[...cols.map(([, l]) => l), "Aksi"]} /><tbody>
        {filtered.map(r => <tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
          {cols.map(([key]) => <td key={key} className="px-4 py-3">{r[key]}</td>)}
          <td className="px-4 py-3 flex flex-wrap gap-1.5">
            <button className={sm} onClick={() => openEdit(r)}>Edit</button>
            <button className={sm} onClick={() => del(r.id)}>Hapus</button>
          </td>
        </tr>)}
        {!filtered.length && <tr><td colSpan={cols.length + 1} className="px-4 py-10 text-center text-slate-400">Tidak ada pengguna ditemukan.</td></tr>}
      </tbody></table></div>

      {modal && <Modal>
        <h3 className="font-semibold">{modal === "add" ? "Tambah Pengguna" : "Edit Pengguna"}</h3>
        {cols.map(([key, label]) => <div key={key}>
          <label className="text-xs text-slate-500">{label}</label>
          {cfg.opts[key] ? <select className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })}>
            <option value="">Pilih {label}</option>
            {cfg.opts[key].map(o => <option key={o}>{o}</option>)}
          </select> : <input className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={`Masukkan ${label}`} />}
        </div>)}
        <div className="flex justify-end gap-2 pt-2">
          <button className={sm} onClick={() => setModal(null)}>Batal</button>
          <button className="btn" onClick={saveForm}>Simpan</button>
        </div>
      </Modal>}
    </>}

    {/* Tab 2, 3, 4: Madrasah, Backup, Log */}
    {tab !== "pengguna" && pages[tab] && <>
      <input className={inp + " max-w-xs mb-4"} placeholder="Cari data" value={sq} onChange={e => setSq(e.target.value)} />
      <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={pages[tab].c} /><tbody>
        {pages[tab].r.filter(r => r.join(" ").toLowerCase().includes(sq.toLowerCase())).map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-brand-50/50">
          {r.map((x, j) => <td key={j} className="px-4 py-3">{x}</td>)}
        </tr>)}
      </tbody></table></div>
    </>}
  </div>;
}

