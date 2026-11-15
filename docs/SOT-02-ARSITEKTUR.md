# SOT-02 Arsitektur Front-end (v0.2)
**Stack:** React 18, Vite 5, TailwindCSS 3, react-router-dom 6. Tanpa library UI/chart tambahan.

## Struktur Modular
```
src/main.jsx                entry + BrowserRouter
src/App.jsx                 Splash, Login, Shell (sidebar, topbar, notifikasi, timeout, RBAC route)
src/data.js                 users, nav, modules, notifs, logs, crudConfig (SEMUA data dummy)
src/components/common/      CommonUI.jsx (Modal, Badge, Head, Th, CalendarWidget, inp, sm)
src/pages/guru/             Halaman khusus & dasbor Guru (DashboardGuru, NilaiGuru, JurnalGuru, JadwalGuru)
src/pages/kepala/           Halaman khusus & dasbor Kepala (DashboardKepala, MonitoringKepala, JurnalKepala, GuruKepala)
src/pages/operator/         Halaman khusus & dasbor Operator (DashboardOperator, SistemOperator, SiswaOperator, GuruOperator, JadwalOperator)
src/pages/shared/           Halaman bersama (ModulAjar, ProfilUser, KalenderAkademik, MapelPage, LaporanPage, GenericTable)
```
## RBAC (sumber: `nav` di data.js, kolom ke-4)
| Rute | Operator | Kepala | Guru |
|---|---|---|---|
| /, /modul, /kalender, /profil, /mapel, /laporan | ya | ya | ya |
| /monitoring | - | ya | - |
| /guru | ya | ya | - |
| /jadwal | ya | - | ya |
| /jurnal | - | ya | ya |
| /nilai | - | - | ya |
| /siswa, /sistem | ya | - | - |

Rute tanpa izin dialihkan ke `/`.

## Aturan
- Menambah halaman tabel baru: cukup tambah entri di `pages` dan `nav`.
- State lokal React saja (tanpa localStorage). Akun demo: operator, kepala, guru; sandi 123456.
- Fase backend: ganti `data.js` dengan lapisan API, pertahankan bentuk data.
