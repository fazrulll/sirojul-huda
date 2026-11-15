import { useState } from "react";
import { Head, Th, inp } from "../../components/common/CommonUI.jsx";
import { pages } from "../../data.js";

export function GenericTable({ k }) {
  const p = pages[k] || { t: "Halaman", f: [], c: [], r: [], b: "Tambah data" };
  const [q, setQ] = useState("");

  return <div>
    <Head t={p.t} f={p.f}>
      <button className="btn" onClick={() => alert("Dummy: akan terhubung ke backend pada fase berikutnya")}>{p.b || "Tambah data"}</button>
    </Head>
    <input className={inp + " max-w-xs mb-4"} placeholder="Cari data" value={q} onChange={e => setQ(e.target.value)} />
    <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={p.c} /><tbody>
      {p.r.filter(r => r.join(" ").toLowerCase().includes(q.toLowerCase())).map((r, i) => <tr key={i} className="border-b border-slate-50 hover:bg-brand-50/50">
        {r.map((x, j) => <td key={j} className="px-4 py-3">{x}</td>)}
      </tr>)}
      {!p.r.length && <tr><td colSpan={p.c.length || 1} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
    </tbody></table></div>
  </div>;
}

