import { useState } from "react";
import { Head, Th, inp } from "../../components/common/CommonUI.jsx";
import { jurnalInit } from "../../data.js";

export function JurnalKepala() {
  const [rows] = useState(() => jurnalInit.map(x => ({ ...x })));
  const [q, setQ] = useState("");
  const cols = [["tanggal", "Tanggal"], ["kelas", "Kelas"], ["mapel", "Mata Pelajaran"], ["materi", "Materi Pokok"], ["hadir", "Presensi Siswa"]];
  const filtered = rows.filter(r => cols.some(([key]) => String(r[key]).toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Peninjauan Jurnal Mengajar Guru" f={["M5-01", "M6-06"]} />
    <div className="flex items-center justify-between gap-3 mb-4">
      <input className={inp + " max-w-xs"} placeholder="Cari jurnal mapel/materi" value={q} onChange={e => setQ(e.target.value)} />
      <span className="text-xs text-slate-500">{rows.length} catatan sesi pembelajaran</span>
    </div>
    <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={cols.map(([, l]) => l)} /><tbody>
      {filtered.map(r => <tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
        {cols.map(([key]) => <td key={key} className="px-4 py-3">{r[key]}</td>)}
      </tr>)}
      {!filtered.length && <tr><td colSpan={cols.length} className="px-4 py-10 text-center text-slate-400">Tidak ada jurnal ditemukan.</td></tr>}
    </tbody></table></div>
  </div>;
}

