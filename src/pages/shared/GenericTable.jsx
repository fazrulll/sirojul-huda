import { useState } from "react";
import { Head, Th, inp, toast } from "../../components/common/CommonUI.jsx";
import { pages } from "../../data.js";

export function GenericTable({ k }) {
  const p = pages[k] || { t: "Halaman", f: [], c: [], r: [], b: "Tambah data" };
  const [q, setQ] = useState("");

  return <div>
    <Head t={p.t}>
      <button className="btn" onClick={() => toast(`Aksi ${p.b || "data"} dicatat`, "info")}>{p.b || "Tambah data"}</button>
    </Head>
    <input className={inp + " max-w-xs mb-4"} placeholder="Cari data" value={q} onChange={e => setQ(e.target.value)} />
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={p.c} /><tbody>
      {p.r.filter(r => r.join(" ").toLowerCase().includes(q.toLowerCase())).map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
        {r.map((x, j) => <td key={j} className="px-4 py-3">{x}</td>)}
      </tr>)}
      {!p.r.length && <tr><td colSpan={p.c.length || 1} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
    </tbody></table></div>
  </div>;
}