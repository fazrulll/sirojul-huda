import { useState } from "react";
import { Head, Th, Modal, inp, sm, ConfirmModal, toast } from "../../components/common/CommonUI.jsx";
import { crudConfig, mapelInit, guruInit } from "../../data.js";
import { api } from "../../services/api.js";

export function MapelPage({ user, rows = mapelInit, setRows, gurus = guruInit, addLog }) {
  const cfg = crudConfig.mapel;
  const canEdit = !user || user.role !== "guru";
  const [localRows, setLocalRows] = useState(() => rows.map(x => ({ ...x })));
  const data = setRows ? rows : localRows;
  const updateData = setRows || setLocalRows;

  const [q, setQ] = useState(""), [modal, setModal] = useState(null), [form, setForm] = useState({});
  const [confirmDel, setConfirmDel] = useState(null);
  const cols = cfg.cols;

  const openAdd = () => { const empty = {}; cols.forEach(([key]) => empty[key] = ""); setForm(empty); setModal("add") };
  const openEdit = row => { const d = {}; cols.forEach(([key]) => d[key] = row[key] ?? ""); setForm({ ...d, _id: row.id }); setModal("edit") };
  const doDel = async () => {
    const r = data.find(x => x.id === confirmDel);
    try { await api.deleteMapel(confirmDel); } catch {}
    updateData(data.filter(x => x.id !== confirmDel));
    setConfirmDel(null);
    toast(`Mapel "${r?.nama || ""}" dihapus`, "warn");
    if (addLog) addLog("Hapus mapel", "Mata Pelajaran");
  };
  const saveForm = async e => {
    e.preventDefault();
    if (!String(form.kode || "").trim() || !String(form.nama || "").trim()) return toast("Kode dan nama mapel wajib diisi", "error");
    const clean = { ...form, kode: form.kode.trim().toUpperCase(), nama: form.nama.trim() };
    if (modal === "add") {
      let saved = { id: Date.now(), ...clean };
      try { saved = await api.createMapel(clean, gurus); } catch (err) { if (err?.status === 409 || err?.code === "23505") return toast("Kode mapel sudah terdaftar", "error"); }
      updateData([saved, ...data]); toast("Mata pelajaran ditambahkan", "success"); if (addLog) addLog("Tambah mapel", "Mata Pelajaran");
    } else {
      let saved = { ...clean, id: clean._id };
      try { saved = await api.updateMapel(clean._id, clean, gurus); } catch (err) { if (err?.status === 409 || err?.code === "23505") return toast("Kode mapel sudah dipakai", "error"); }
      updateData(data.map(r => r.id === clean._id ? { ...r, ...saved } : r)); toast("Mata pelajaran diperbarui", "success"); if (addLog) addLog("Edit mapel", "Mata Pelajaran");
    }
    setModal(null);
  };
  const filtered = data.filter(r => cols.some(([key]) => String(r[key] || "").toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Master Mata Pelajaran">{canEdit && <button className="btn" onClick={openAdd}>Tambah mapel</button>}</Head>
    <input className={inp + " max-w-xs mb-4"} placeholder="Cari kode atau nama mapel" value={q} onChange={e => setQ(e.target.value)} />
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={canEdit ? [...cols.map(([, l]) => l), "Aksi"] : cols.map(([, l]) => l)} /><tbody>
      {filtered.map(r => <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([key]) => <td key={key} className="px-4 py-3">{r[key]}</td>)}
        {canEdit && <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button className={sm} onClick={() => openEdit(r)}>Edit</button><button className={sm + " !text-rose-600 !border-rose-100 hover:!bg-rose-50"} onClick={() => setConfirmDel(r.id)}>Hapus</button></div></td>}
      </tr>)}
      {!filtered.length && <tr><td colSpan={cols.length + (canEdit ? 1 : 0)} className="px-4 py-10 text-center text-slate-400">Tidak ada mapel ditemukan.</td></tr>}
    </tbody></table></div>

    {canEdit && confirmDel && <ConfirmModal msg="Mata pelajaran yang dihapus tidak dapat dikembalikan." onOk={doDel} onCancel={() => setConfirmDel(null)} />}

    {canEdit && modal && <Modal><form onSubmit={saveForm} className="space-y-3">
      <h3 className="font-semibold text-slate-800">{modal === "add" ? "Tambah Mata Pelajaran" : "Edit Mata Pelajaran"}</h3>
      {cols.map(([key, label]) => <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        {cfg.opts[key] ? <select required className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })}>
          <option value="">Pilih {label}</option>
          {cfg.opts[key].map(o => <option key={o}>{o}</option>)}
        </select> : key === "guru" ? <>
          <input list="daftar-guru-mapel" required className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder="Pilih atau ketik guru pengampu" />
          <datalist id="daftar-guru-mapel">{gurus.map(g => <option key={g.id} value={g.nama} />)}</datalist>
        </> : <input required className={inp} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={`Masukkan ${label}`} />}
      </div>)}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={sm} onClick={() => setModal(null)}>Batal</button>
        <button type="submit" className="btn">Simpan</button>
      </div>
    </form></Modal>}
  </div>;
}