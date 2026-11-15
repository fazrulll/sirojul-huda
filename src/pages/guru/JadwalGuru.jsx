import {useState} from "react";
import {Head,Th,inp} from "../../components/common/CommonUI.jsx";
import {jadwalInit} from "../../data.js";

export function JadwalGuru(){
  const [rows]=useState(()=>jadwalInit.map(x=>({...x})));
  const [q,setQ]=useState("");
  const cols=[["hari","Hari"],["jam","Jam"],["kelas","Kelas"],["mapel","Mata Pelajaran"],["guru","Guru Pengampu"]];
  const filtered=rows.filter(r=>cols.some(([key])=>String(r[key]).toLowerCase().includes(q.toLowerCase())));

  return <div>
    <Head t="Jadwal Mengajar Saya" f={["M4-03","M4-04"]}/>
    <input className={inp+" max-w-xs mb-4"} placeholder="Cari jadwal" value={q} onChange={e=>setQ(e.target.value)}/>
    <div className="glass overflow-x-auto"><table className="w-full text-sm"><Th c={cols.map(([,l])=>l)}/><tbody>
      {filtered.map(r=><tr key={r.id} className="border-b border-slate-50 hover:bg-brand-50/50">
        {cols.map(([key])=><td key={key} className="px-4 py-3">{r[key]}</td>)}
      </tr>)}
      {!filtered.length&&<tr><td colSpan={cols.length} className="px-4 py-10 text-center text-slate-400">Tidak ada jadwal ditemukan.</td></tr>}
    </tbody></table></div>
  </div>;
}

