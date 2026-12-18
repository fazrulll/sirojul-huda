import {useState} from "react";
import {Head,Th,inp} from "../../components/common/CommonUI.jsx";
import {jadwalInit} from "../../data.js";

export function JadwalGuru({rows=jadwalInit,user}){
  const [q,setQ]=useState("");
  const [mode,setMode]=useState("saya"); // "saya" | "semua"
  const cols=[["hari","Hari"],["jam","Jam"],["kelas","Kelas"],["mapel","Mata Pelajaran"],["guru","Guru Pengampu"]];

  const baseName=(user?.name||"").split(",")[0].trim().toLowerCase();
  const isMine=r=>{
    if(!baseName) return true;
    const g=String(r.guru||"").split(",")[0].trim().toLowerCase();
    return g.includes(baseName)||baseName.includes(g);
  };

  const filtered=rows
    .filter(r=>mode==="semua"||isMine(r))
    .filter(r=>cols.some(([key])=>String(r[key]||"").toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t={mode==="saya"?"Jadwal Mengajar Saya":"Jadwal Mengajar Madrasah"}/>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <input className={inp+" max-w-xs"} placeholder="Cari hari, mapel, atau kelas" value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
        <button type="button" onClick={()=>setMode("saya")} className={`px-3 py-1.5 rounded-lg font-medium transition ${mode==="saya"?"bg-white text-emerald-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>Jadwal Saya</button>
        <button type="button" onClick={()=>setMode("semua")} className={`px-3 py-1.5 rounded-lg font-medium transition ${mode==="semua"?"bg-white text-emerald-700 shadow-sm":"text-slate-500 hover:text-slate-700"}`}>Semua Jadwal</button>
      </div>
    </div>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><Th c={cols.map(([,l])=>l)}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length} className="px-4 py-10 text-center text-slate-400">Tidak ada jadwal ditemukan.</td></tr>}
    </tbody></table></div>
  </div>;
}