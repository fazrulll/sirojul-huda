// Lapisan Client REST API PHP 8.2 + MySQL (XAMPP) & Upload Lokal untuk SIMODUL MI Sirojul Huda
const inferApiBase = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/$/, "");
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/sirojul-huda")) {
    return "/sirojul-huda/api";
  }
  return "/api";
};

export const API_BASE = inferApiBase();
const PUBLIC_BASE = API_BASE.endsWith("/api") ? API_BASE.slice(0, -4) : "";

const resolveFileUrl = url => {
  if (!url) return "";
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  if (url.startsWith("/") && PUBLIC_BASE) return `${PUBLIC_BASE}${url}`;
  return url;
};

const parseSqlDate = val => {
  if (!val) return null;
  const norm = typeof val === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(val)
    ? val.replace(" ", "T")
    : val;
  const d = new Date(norm);
  return Number.isNaN(d.getTime()) ? null : d;
};

const fmtWaktu = val => {
  const d = parseSqlDate(val);
  return d ? d.toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : (val || "-");
};
const fmtWaktuShort = val => {
  const d = parseSqlDate(val);
  return d ? d.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : (val || "-");
};
const fmtWaktuDate = val => {
  const d = parseSqlDate(val);
  return d ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : (val || "-");
};

const toNumId = v => (v !== null && v !== undefined && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : null);

async function req(endpoint, options = {}) {
  const { method = "GET", body, headers = {} } = options;
  const res = await fetch(`${API_BASE}/${endpoint}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!res.ok) {
    const err = new Error((typeof data === "object" && data?.error) || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = typeof data === "object" ? data?.code : undefined;
    err.details = data;
    throw err;
  }
  if (typeof data !== "object" || data === null) {
    const err = new Error("Respon API bukan JSON valid (pastikan Apache/PHP XAMPP aktif).");
    err.status = 502;
    err.code = "DB_OFFLINE";
    throw err;
  }
  return data;
}

// Unggah berkas modul (PDF, DOCX, PPTX) ke folder lokal uploads/ melalui api/upload.php
export async function uploadModuleFile(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/upload.php`, {
      method: "POST",
      body: formData
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.fileUrl) return data.fileUrl;
    }
    if (res.status >= 400 && res.status < 500) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.error || "Berkas ditolak oleh server.");
    }
  } catch (err) {
    if (err?.message && err.message !== "Failed to fetch" && !/network/i.test(err.message)) {
      throw err;
    }
    // Fallback ke object URL lokal bila backend PHP belum aktif
  }
  return URL.createObjectURL(file);
}

// Perkecil foto avatar ke ~15KB JPEG agar ringan disimpan langsung di kolom users.photo_url
export function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca foto"));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => resolve(ev.target.result);
      img.onload = () => {
        const max = 240;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Pemetaan baris MySQL -> objek UI aplikasi
export const mapUserToSession = u => ({
  id: toNumId(u.id),
  name: u.nama,
  role: u.role,
  roleKey: u.username,
  username: u.username,
  email: u.email || `${u.username}@sirojulhuda.sch.id`,
  label: u.label || (u.role === "operator" ? "Operator TU" : u.role === "kepala" ? "Kepala Madrasah" : "Guru Mapel"),
  nip: u.role === "kepala" ? u.nip_nuptk : undefined,
  nuptk: u.role !== "kepala" ? u.nip_nuptk : undefined,
  photo: u.photo_url || "",
  status: u.status || "Aktif"
});

const mapPenggunaRow = u => ({
  id: toNumId(u.id),
  username: u.username,
  email: u.email || "",
  nama: u.nama,
  peran: u.role === "operator" ? "Operator" : u.role === "kepala" ? "Kepala" : "Guru",
  role: u.role,
  status: u.status || "Aktif",
  label: u.label || "",
  nipNuptk: u.nip_nuptk || ""
});

const mapGuruRow = g => ({
  id: toNumId(g.id),
  userId: toNumId(g.user_id),
  nuptk: g.nuptk,
  nama: g.nama,
  jabatan: g.jabatan || "",
  status: g.status_pegawai || "",
  mapel: g.mapel_ampu || "",
  aktif: g.aktif || "Aktif"
});

const mapSiswaRow = s => ({ id: toNumId(s.id), nisn: s.nisn, nama: s.nama, lp: s.lp, kelas: s.kelas });

const mapMapelRow = m => ({
  id: toNumId(m.id),
  kode: m.kode,
  nama: m.nama,
  kelompok: m.kelompok || "",
  tingkat: m.tingkat || "",
  guru: m.guru_nama || "",
  guruId: toNumId(m.guru_id)
});

const mapModulRow = m => ({
  id: toNumId(m.id),
  judul: m.judul,
  mapel: m.mapel_nama || "",
  mapelId: toNumId(m.mapel_id),
  kelas: m.kelas,
  guru: m.guru_nama || "",
  guruId: toNumId(m.guru_id),
  guruKey: m.guru_key || "",
  ta: m.tahun_ajaran || "2026/2027",
  status: m.status,
  catatan: m.catatan || "",
  file: m.file_name || "",
  fileUrl: resolveFileUrl(m.file_url || ""),
  tujuan: m.tujuan || "Belum",
  materi: m.materi || "Belum",
  asesmen: m.asesmen || "Belum"
});

const mapHistoryRow = h => ({
  id: toNumId(h.id),
  modulId: toNumId(h.modul_id),
  judul: h.judul || "",
  aksi: h.aksi,
  oleh: h.oleh_nama || "",
  waktu: fmtWaktu(h.waktu),
  catatan: h.catatan || ""
});

const mapJadwalRow = j => ({
  id: toNumId(j.id),
  hari: j.hari,
  jam: j.jam,
  kelas: j.kelas,
  mapel: j.mapel_nama || "",
  guru: j.guru_nama || ""
});

const mapJurnalRow = j => ({
  id: toNumId(j.id),
  tanggal: j.tanggal,
  kelas: j.kelas,
  mapel: j.mapel_nama || "",
  materi: j.materi,
  hadir: j.hadir
});

const mapNilaiRow = n => ({
  id: toNumId(n.id),
  siswa: n.siswa_nama,
  mapel: n.mapel_nama,
  harian: Number(n.harian) || 0,
  tugas: Number(n.tugas) || 0,
  uts: Number(n.uts) || 0,
  uas: Number(n.uas) || 0,
  akhir: n.nilai_akhir != null ? Number(n.nilai_akhir) : undefined
});

const mapKalenderRow = k => ({ id: toNumId(k.id), tanggal: k.tanggal, agenda: k.agenda, jenis: k.jenis });

const mapMadrasahRow = m => ({
  id: toNumId(m.id),
  nama: m.nama,
  npsn: m.npsn || "60000000",
  nsm: m.nsm || "111232010000",
  kepala: m.kepala_madrasah || "H. Ahmad Fauzi, S.Pd.I",
  nipKepala: m.nip_kepala || "197508242000031002",
  tahun: m.tahun_ajaran || "2026/2027 Ganjil",
  alamat: m.alamat || "Jl. Raya Sirojul Huda No. 12, Jawa Barat",
  email: m.email || "mi.sirojulhuda@kemenag.go.id",
  waOperator: m.wa_operator || "6281234567890",
  waKepala: m.wa_kepala || "6281234567891"
});

const rolePeranMap = { Operator: "operator", Kepala: "kepala", Guru: "guru" };

export const api = {
  async fetchAll() {
    const d = await req("bootstrap.php");
    return {
      madrasah: d.madrasah?.[0] ? mapMadrasahRow(d.madrasah[0]) : null,
      rawUsers: d.users || [],
      penggunas: (d.users || []).map(mapPenggunaRow),
      gurus: (d.guru || []).map(mapGuruRow),
      siswas: (d.siswa || []).map(mapSiswaRow),
      mapels: (d.mapel || []).map(mapMapelRow),
      modules: (d.modul_ajar || []).map(mapModulRow),
      history: (d.riwayat_modul || []).map(mapHistoryRow),
      jadwals: (d.jadwal || []).map(mapJadwalRow),
      jurnals: (d.jurnal || []).map(mapJurnalRow),
      nilais: (d.nilai || []).map(mapNilaiRow),
      kalenders: (d.kalender || []).map(mapKalenderRow),
      notifList: (d.notifikasi || []).filter(n => !n.dibaca).map(n => [n.pesan, n.target_roles || [], toNumId(n.id)]),
      auditLogs: (d.log_aktivitas || []).map(l => [l.username, l.aksi, l.modul, fmtWaktuShort(l.waktu), l.ip_address || "127.0.0.1"]),
      backups: (d.backup_log || []).map(b => [b.file_name, b.ukuran || "-", fmtWaktuDate(b.waktu)])
    };
  },

  // Otentikasi & Pengguna (M1 & M7)
  async login(identifier, password) {
    const res = await req("auth.php?action=login", {
      method: "POST",
      body: { identifier, password }
    });
    return res.user;
  },

  async forgotReset(identifier, newPassword) {
    const res = await req("auth.php?action=forgot_reset", {
      method: "POST",
      body: { identifier, newPassword }
    });
    return res.user;
  },

  async changePassword({ userId, username, oldPassword, newPassword }) {
    return req("auth.php?action=change_password", {
      method: "POST",
      body: { userId, username, oldPassword, newPassword }
    });
  },

  async updateUserById(id, patch) {
    return req(`crud.php?resource=users&id=${id}`, { method: "PATCH", body: patch });
  },

  async resetUserPassword(id) {
    return req(`crud.php?resource=users&id=${id}`, {
      method: "PATCH",
      body: { resetPassword: true }
    });
  },

  async createUser(payload) {
    const role = rolePeranMap[payload.peran] || "guru";
    const uname = payload.username.trim().toLowerCase();
    const body = {
      username: uname,
      email: payload.email || `${uname}@sirojulhuda.sch.id`,
      nama: payload.nama.trim(),
      role,
      label: role === "operator" ? "Operator TU" : role === "kepala" ? "Kepala Madrasah" : "Guru Mapel",
      status: payload.status || "Aktif"
    };
    const row = await req("crud.php?resource=users", { method: "POST", body });
    return mapPenggunaRow(row);
  },

  async editPengguna(id, payload) {
    const role = rolePeranMap[payload.peran] || "guru";
    const body = {
      username: payload.username.trim().toLowerCase(),
      nama: payload.nama.trim(),
      role,
      label: role === "operator" ? "Operator TU" : role === "kepala" ? "Kepala Madrasah" : "Guru Mapel",
      status: payload.status || "Aktif"
    };
    const row = await req(`crud.php?resource=users&id=${id}`, { method: "PATCH", body });
    return mapPenggunaRow(row);
  },

  async deleteUser(id) {
    await req(`crud.php?resource=users&id=${id}`, { method: "DELETE" });
  },

  // Madrasah (M7)
  async updateMadrasah(id, m) {
    const targetId = id || 1;
    const body = {
      nama: m.nama,
      npsn: m.npsn,
      nsm: m.nsm,
      kepala_madrasah: m.kepala,
      nip_kepala: m.nipKepala,
      tahun_ajaran: m.tahun,
      alamat: m.alamat,
      email: m.email
    };
    const row = await req(`crud.php?resource=madrasah&id=${targetId}`, { method: "PATCH", body });
    return mapMadrasahRow(row);
  },

  // Modul Ajar & Monitoring (M3 & M6)
  async createModul(m, mapelsList = []) {
    const matchedMapel = mapelsList.find(mp => mp.nama === m.mapel);
    const body = {
      judul: m.judul,
      mapel_id: matchedMapel?.id || null,
      mapel_nama: m.mapel,
      kelas: String(m.kelas),
      guru_id: typeof m.guruId === "number" ? m.guruId : null,
      guru_nama: m.guru,
      guru_key: m.guruKey || "",
      tahun_ajaran: m.ta || "2026/2027",
      status: m.status || "Draft",
      catatan: m.catatan || null,
      file_name: m.file || "",
      file_url: m.fileUrl || "",
      tujuan: m.tujuan || "Ada",
      materi: m.materi || "Ada",
      asesmen: m.asesmen || "Ada"
    };
    const row = await req("crud.php?resource=modul_ajar", { method: "POST", body });
    return mapModulRow(row);
  },

  async updateModul(id, patch, mapelsList = []) {
    const body = {};
    if (patch.judul !== undefined) body.judul = patch.judul;
    if (patch.mapel !== undefined) {
      body.mapel_nama = patch.mapel;
      const matched = mapelsList.find(mp => mp.nama === patch.mapel);
      if (matched) body.mapel_id = matched.id;
    }
    if (patch.kelas !== undefined) body.kelas = String(patch.kelas);
    if (patch.status !== undefined) body.status = patch.status;
    if (patch.catatan !== undefined) body.catatan = patch.catatan;
    if (patch.file !== undefined) body.file_name = patch.file;
    if (patch.fileUrl !== undefined) body.file_url = patch.fileUrl;
    if (patch.tujuan !== undefined) body.tujuan = patch.tujuan;
    if (patch.materi !== undefined) body.materi = patch.materi;
    if (patch.asesmen !== undefined) body.asesmen = patch.asesmen;
    const row = await req(`crud.php?resource=modul_ajar&id=${id}`, { method: "PATCH", body });
    return mapModulRow(row);
  },

  async deleteModul(id) {
    await req(`crud.php?resource=modul_ajar&id=${id}`, { method: "DELETE" });
  },

  async createRiwayat(entry) {
    const body = {
      modul_id: entry.modulId,
      judul: entry.judul,
      aksi: entry.aksi,
      oleh_user_id: typeof entry.olehUserId === "number" ? entry.olehUserId : null,
      oleh_nama: entry.oleh,
      catatan: entry.catatan || ""
    };
    const row = await req("crud.php?resource=riwayat_modul", { method: "POST", body });
    return mapHistoryRow(row);
  },

  // Guru, Mapel, Jadwal (M4)
  async createGuru(g) {
    const body = { nuptk: g.nuptk, nama: g.nama, jabatan: g.jabatan, status_pegawai: g.status, mapel_ampu: g.mapel, aktif: g.aktif || "Aktif" };
    const row = await req("crud.php?resource=guru", { method: "POST", body });
    return mapGuruRow(row);
  },
  async updateGuru(id, g) {
    const body = { nuptk: g.nuptk, nama: g.nama, jabatan: g.jabatan, status_pegawai: g.status, mapel_ampu: g.mapel, aktif: g.aktif };
    const row = await req(`crud.php?resource=guru&id=${id}`, { method: "PATCH", body });
    return mapGuruRow(row);
  },
  async deleteGuru(id) { await req(`crud.php?resource=guru&id=${id}`, { method: "DELETE" }); },

  async createMapel(m, gurusList = []) {
    const mg = gurusList.find(g => g.nama === m.guru);
    const body = { kode: m.kode, nama: m.nama, kelompok: m.kelompok, tingkat: m.tingkat, guru_id: mg?.id || null, guru_nama: m.guru };
    const row = await req("crud.php?resource=mapel", { method: "POST", body });
    return mapMapelRow(row);
  },
  async updateMapel(id, m, gurusList = []) {
    const mg = gurusList.find(g => g.nama === m.guru);
    const body = { kode: m.kode, nama: m.nama, kelompok: m.kelompok, tingkat: m.tingkat, guru_id: mg?.id || null, guru_nama: m.guru };
    const row = await req(`crud.php?resource=mapel&id=${id}`, { method: "PATCH", body });
    return mapMapelRow(row);
  },
  async deleteMapel(id) { await req(`crud.php?resource=mapel&id=${id}`, { method: "DELETE" }); },

  async createJadwal(j, mapelsList = [], gurusList = []) {
    const mm = mapelsList.find(m => m.nama === j.mapel);
    const mg = gurusList.find(g => g.nama.toLowerCase().includes((j.guru || "").toLowerCase()));
    const body = { hari: j.hari, jam: j.jam, kelas: String(j.kelas), mapel_id: mm?.id || null, mapel_nama: j.mapel, guru_id: mg?.id || null, guru_nama: j.guru };
    const row = await req("crud.php?resource=jadwal", { method: "POST", body });
    return mapJadwalRow(row);
  },
  async updateJadwal(id, j, mapelsList = [], gurusList = []) {
    const mm = mapelsList.find(m => m.nama === j.mapel);
    const mg = gurusList.find(g => g.nama.toLowerCase().includes((j.guru || "").toLowerCase()));
    const body = { hari: j.hari, jam: j.jam, kelas: String(j.kelas), mapel_id: mm?.id || null, mapel_nama: j.mapel, guru_id: mg?.id || null, guru_nama: j.guru };
    const row = await req(`crud.php?resource=jadwal&id=${id}`, { method: "PATCH", body });
    return mapJadwalRow(row);
  },
  async deleteJadwal(id) { await req(`crud.php?resource=jadwal&id=${id}`, { method: "DELETE" }); },

  // Siswa, Jurnal, Nilai, Kalender (M5)
  async createSiswa(s) {
    const row = await req("crud.php?resource=siswa", { method: "POST", body: { nisn: s.nisn, nama: s.nama, lp: s.lp, kelas: String(s.kelas) } });
    return mapSiswaRow(row);
  },
  async updateSiswa(id, s) {
    const row = await req(`crud.php?resource=siswa&id=${id}`, { method: "PATCH", body: { nisn: s.nisn, nama: s.nama, lp: s.lp, kelas: String(s.kelas) } });
    return mapSiswaRow(row);
  },
  async deleteSiswa(id) { await req(`crud.php?resource=siswa&id=${id}`, { method: "DELETE" }); },

  async createJurnal(j, mapelsList = []) {
    const mm = mapelsList.find(m => m.nama === j.mapel);
    const row = await req("crud.php?resource=jurnal", { method: "POST", body: { tanggal: j.tanggal, kelas: String(j.kelas), mapel_id: mm?.id || null, mapel_nama: j.mapel, materi: j.materi, hadir: j.hadir } });
    return mapJurnalRow(row);
  },
  async updateJurnal(id, j, mapelsList = []) {
    const mm = mapelsList.find(m => m.nama === j.mapel);
    const row = await req(`crud.php?resource=jurnal&id=${id}`, { method: "PATCH", body: { tanggal: j.tanggal, kelas: String(j.kelas), mapel_id: mm?.id || null, mapel_nama: j.mapel, materi: j.materi, hadir: j.hadir } });
    return mapJurnalRow(row);
  },
  async deleteJurnal(id) { await req(`crud.php?resource=jurnal&id=${id}`, { method: "DELETE" }); },

  async createNilai(n, siswasList = [], mapelsList = []) {
    const ms = siswasList.find(s => s.nama.toLowerCase() === (n.siswa || "").toLowerCase());
    const mm = mapelsList.find(m => m.nama === n.mapel);
    const body = { siswa_id: ms?.id || null, siswa_nama: n.siswa, mapel_id: mm?.id || null, mapel_nama: n.mapel, harian: n.harian, tugas: n.tugas, uts: n.uts, uas: n.uas };
    const row = await req("crud.php?resource=nilai", { method: "POST", body });
    return mapNilaiRow(row);
  },
  async updateNilai(id, n, siswasList = [], mapelsList = []) {
    const ms = siswasList.find(s => s.nama.toLowerCase() === (n.siswa || "").toLowerCase());
    const mm = mapelsList.find(m => m.nama === n.mapel);
    const body = { siswa_id: ms?.id || null, siswa_nama: n.siswa, mapel_id: mm?.id || null, mapel_nama: n.mapel, harian: n.harian, tugas: n.tugas, uts: n.uts, uas: n.uas };
    const row = await req(`crud.php?resource=nilai&id=${id}`, { method: "PATCH", body });
    return mapNilaiRow(row);
  },
  async deleteNilai(id) { await req(`crud.php?resource=nilai&id=${id}`, { method: "DELETE" }); },

  async createKalender(k) {
    const row = await req("crud.php?resource=kalender", { method: "POST", body: { tanggal: k.tanggal, agenda: k.agenda, jenis: k.jenis } });
    return mapKalenderRow(row);
  },
  async updateKalender(id, k) {
    const row = await req(`crud.php?resource=kalender&id=${id}`, { method: "PATCH", body: { tanggal: k.tanggal, agenda: k.agenda, jenis: k.jenis } });
    return mapKalenderRow(row);
  },
  async deleteKalender(id) { await req(`crud.php?resource=kalender&id=${id}`, { method: "DELETE" }); },

  // Notifikasi, Log, Backup (M2 & M7)
  async createNotif(pesan, targetRoles) {
    try {
      const row = await req("crud.php?resource=notifikasi", { method: "POST", body: { pesan, target_roles: targetRoles } });
      return [row.pesan, row.target_roles || [], toNumId(row.id)];
    } catch { return [pesan, targetRoles]; }
  },
  async markNotifReadByRole(notifIds) {
    if (!notifIds?.length) return;
    try {
      await req("crud.php?resource=notifikasi&action=mark_read", { method: "PATCH", body: { ids: notifIds } });
    } catch {}
  },
  async createLog(username, aksi, modul, userId = null) {
    try {
      await req("crud.php?resource=log_aktivitas", { method: "POST", body: { user_id: typeof userId === "number" ? userId : null, username, aksi, modul } });
    } catch {}
  },
  async createBackupLog(fileName, ukuran) {
    try {
      const row = await req("crud.php?resource=backup_log", { method: "POST", body: { file_name: fileName, ukuran } });
      return [row.file_name, row.ukuran, fmtWaktuDate(row.waktu)];
    } catch { return [fileName, ukuran, "Baru saja"]; }
  }
};
