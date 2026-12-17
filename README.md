# SIMA BPJS – Sistem Informasi Manajemen Administrasi BPJS

[![Live Demo Portofolio](https://img.shields.io/badge/Live_Demo-Akses_Cepat_1--Klik-10b981?style=for-the-badge&logo=githubpages&logoColor=white)](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1)
[![GitHub Repo](https://img.shields.io/badge/GitHub-SIMA--BPJS-181717?style=for-the-badge&logo=github)](https://github.com/ariekakagerou/SIMA-BPJS)
[![React 19](https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite 7](https://img.shields.io/badge/Vite-7.1.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

---

## Tentang Proyek

**SIMA-BPJS** adalah aplikasi portofolio dashboard administrasi untuk petugas dan administrator layanan BPJS Kesehatan. Aplikasi ini memusatkan alur operasional sehari-hari—pengelolaan peserta, klaim, pembayaran iuran, fasilitas kesehatan, aduan peserta, serta laporan analitik—dalam satu antarmuka berbasis web.

Proyek ini membangun pengalaman pengguna yang modern dengan **React 19** dan **Vite 7**, lalu menerapkan lapisan keamanan berupa autentikasi berbasis peran (RBAC), penguncian akun, pengawasan sesi, pencatatan audit, dan validasi input. Untuk memudahkan evaluasi tanpa backend, tersedia **Mode Demo Portofolio** dengan data simulasi dan penyimpanan lokal yang dapat dijalankan langsung melalui GitHub Pages.

| Area | Cakupan |
| :--- | :--- |
| **Pengguna** | Petugas administrasi dan administrator BPJS Kesehatan |
| **Operasional** | Peserta, klaim, pembayaran iuran, faskes, dan aduan |
| **Analitik** | Ringkasan dashboard, grafik pembayaran, status klaim, tren peserta, dan performa faskes |
| **Keamanan** | RBAC, Account Lockout, session timeout, Audit Logger, dan Security Dashboard |
| **Deploy** | GitHub Pages untuk demo client-side dan Vite untuk pengembangan lokal |

---

## 🚀 Akses Cepat Portofolio (Live Demo Tanpa Backend)

Proyek ini dilengkapi **Mode Demo Portofolio (Client-Side Simulation)** di dalam `petugas_bpjs_kesehatan` sehingga HR, rekruter, maupun penguji dapat langsung mencoba seluruh fitur aplikasi melalui GitHub Pages **tanpa perlu menginstal .NET SDK atau MySQL**.

| Akses Cepat | Tautan Langsung | Keterangan |
| :--- | :--- | :--- |
| **Dashboard Demo (1-Klik)** | [`https://ariekakagerou.github.io/SIMA-BPJS/?demo=1`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1) | Langsung masuk ke Dashboard Admin Demo tanpa login manual |
| **Halaman Login + Tombol Demo** | [`https://ariekakagerou.github.io/SIMA-BPJS/login.html`](https://ariekakagerou.github.io/SIMA-BPJS/login.html) | Menampilkan form autentikasi beserta tombol **Masuk Mode Demo (1-Klik)** |
| **Modul Data Peserta** | [`?demo=1&tab=peserta`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=peserta) | Pencarian, paginasi, Approve/Nonaktifkan, & halaman detail peserta |
| **Modul Manajemen Klaim** | [`?demo=1&tab=klaim`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=klaim) | Statistik klaim, verifikasi Setujui/Tolak klaim, & detail klaim |
| **Modul Pembayaran Iuran** | [`?demo=1&tab=pembayaran`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=pembayaran) | Riwayat pembayaran iuran, filter status lunas, & detail transaksi |
| **Modul Manajemen Faskes** | [`?demo=1&tab=faskes`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=faskes) | Daftar rumah sakit/klinik/puskesmas & toggle status aktif |
| **Modul Layanan Aduan** | [`?demo=1&tab=aduan`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=aduan) | Pelacakan status aduan (`BARU` → `DIPROSES` → `SELESAI`) |
| **Laporan & Grafik Analitik** | [`?demo=1&tab=laporan`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=laporan) | Grafik bar pembayaran, pie status klaim, tren peserta, & top faskes |
| **Security Monitor & Audit Trail** | [`?demo=1&tab=security`](https://ariekakagerou.github.io/SIMA-BPJS/?demo=1&tab=security) | Audit log real-time, alert keamanan, RBAC, & ekspor CSV |

> **Aktivasi Pertama Kali di GitHub Pages:**
> Buka **Settings → Pages** di repositori GitHub Anda (`https://github.com/ariekakagerou/SIMA-BPJS/settings/pages`), lalu ubah **Build and deployment → Source** menjadi **GitHub Actions**. Setelah itu buka tab **Actions → Deploy Petugas BPJS Portfolio to GitHub Pages → Run workflow** (atau lakukan `git push` ke `main`) agar workflow [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) mem-build `petugas_bpjs_kesehatan` dan mempublikasikannya.

---

## 📋 Snippet Siap Tempel untuk Web Portofolio / CV

Gunakan data berikut jika ingin menautkan proyek ini ke website portofolio pribadi, LinkedIn, atau CV:

```json
{
  "title": "SIMA-BPJS — Dashboard Petugas BPJS Kesehatan",
  "subtitle": "Enterprise Healthcare Administration & Security Monitoring Dashboard",
  "techStack": ["React 19", "Vite 7", "JavaScript (ES2020+)", "CSS3", "RBAC & Audit Trail"],
  "highlights": [
    "Dashboard multi-modul: Peserta, Klaim, Pembayaran Iuran, Faskes, Aduan, dan Laporan Analitik SVG",
    "Fitur keamanan enterprise: Role-Based Access Control (RBAC), Account Lockout, Session Timeout Warning, dan Audit Trail CSV Export",
    "Mode Demo Portofolio client-side (?demo=1) dengan persistensi localStorage dan auto-deploy GitHub Pages"
  ],
  "githubUrl": "https://github.com/ariekakagerou/SIMA-BPJS",
  "liveDemoUrl": "https://ariekakagerou.github.io/SIMA-BPJS/?demo=1"
}
```

---

## 1. Struktur Repositori

```text
SIMA-BPJS/
├─ .github/workflows/deploy-pages.yml  # Auto-build & deploy ke GitHub Pages
├─ petugas_bpjs_kesehatan/             # Aplikasi Dashboard Petugas (Vite + React) [Aktif]
├─ bpjs_pengguna/                      # Pointer gitlink aplikasi pengguna (Next.js)
├─ sima_Bpjs_api/                      # Pointer gitlink backend REST API (.NET + MySQL)
└─ README.md                           # Dokumentasi utama & showcase portofolio
```

> **Catatan Repositori:** Di dalam indeks Git `SIMA-BPJS` saat ini, source code yang ter-commit penuh adalah `petugas_bpjs_kesehatan/`, sedangkan `bpjs_pengguna/` dan `sima_Bpjs_api/` tercatat sebagai gitlink submodule.

---

## 2. Menjalankan Aplikasi di Lokal (`petugas_bpjs_kesehatan`)

### Prasyarat
- **Node.js** (disarankan LTS v20+) & **npm**

### Langkah Cepat
```bash
cd petugas_bpjs_kesehatan
npm install
npm run dev
```

Setelah berjalan:
- Buka `http://localhost:5173/login.html` lalu klik **⚡ Masuk Mode Demo (1-Klik)** untuk langsung menguji tanpa backend.
- Atau buka langsung `http://localhost:5173/index.html?demo=1`.

### Menghubungkan ke Backend Asli (`sima_Bpjs_api`)
Jika Anda menjalankan API `.NET` + `MySQL` di lokal:
1. Salin `petugas_bpjs_kesehatan/.env.example` menjadi `.env`.
2. Atur `VITE_API_BASE_URL` (default: `http://localhost:5189`).
3. Login dengan akun ber-role `ADMIN` di `/login.html`.

---

## 3. Fitur Utama Aplikasi Petugas

- **Autentikasi & Keamanan Enterprise**:
  - Proteksi **Account Lockout** setelah percobaan login gagal berulang (`AccountLockout.js`).
  - **Session Manager** dengan deteksi idle 30 menit dan modal peringatan 5 menit sebelum auto-logout (`SessionManager.jsx`).
  - **RBAC** untuk kontrol hak akses berbasis peran (`RBAC.js`, `RBACComponents.jsx`).
  - **Security Monitoring Dashboard** dengan statistik log 24 jam/7 hari, peringatan keamanan, serta ekspor **Audit Trail CSV** (`SecurityDashboard.jsx`, `AuditLogger.js`).
- **Operasional Layanan BPJS**:
  - Manajemen Data Peserta (pencarian, paginasi, Approve/Deactivate, modal detail & halaman `detail-peserta.html`).
  - Manajemen Klaim (persetujuan/penolakan klaim, statistik status, & `detail-klaim.html`).
  - Manajemen Pembayaran Iuran, Faskes, dan Layanan Aduan peserta lengkap dengan halaman detail masing-masing.
  - Halaman **Laporan** dengan grafik bar pembayaran bulanan, diagram donat status klaim, grafik tren peserta baru, dan Top 5 Faskes.
