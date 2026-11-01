# SOT-02 Arsitektur Front-end (v0.1)
**Stack:** React 18, Vite 5, TailwindCSS 3, react-router-dom 6. Tanpa library UI/chart tambahan.

## Struktur
```
src/main.jsx    entry + BrowserRouter
src/App.jsx     Splash, Login, Shell (sidebar, topbar, notifikasi, timeout, RBAC route)
src/pages.jsx   Dashboard, Modules (mode all/verif), Generic (tabel dari config)
src/data.js     users, nav, modules, notifs, logs, pages (SEMUA data dummy)
```
## RBAC (sumber: `nav` di data.js, kolom ke-4)
| Rute | Operator | Kepala | Guru |
|---|---|---|---|
| /, /modul, /kalender, /profil, /mapel | ya | ya | ya |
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
