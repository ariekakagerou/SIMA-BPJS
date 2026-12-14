# Petugas BPJS Kesehatan Dashboard (`petugas_bpjs_kesehatan`)

Aplikasi web dashboard untuk petugas/administrator BPJS Kesehatan yang dibangun menggunakan **React 19** dan **Vite 7**, dilengkapi fitur keamanan enterprise dan **Mode Demo Portofolio** tanpa backend.

## 🚀 Akses Cepat Portofolio

- **Live Demo (1-Klik Tanpa Backend):** `https://ariekakagerou.github.io/SIMA-BPJS/?demo=1`
- **Halaman Login + Tombol Mode Demo:** `https://ariekakagerou.github.io/SIMA-BPJS/login.html`
- **Deep-Link Modul:** tambahkan `&tab=peserta|klaim|pembayaran|faskes|aduan|laporan|pengaturan|security` pada URL `?demo=1`.

## 📁 Struktur Folder

```text
petugas_bpjs_kesehatan/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── PasswordStrength.jsx
│   │   └── SecurityDashboard.jsx
│   ├── detail/
│   │   └── detailPage.js          # Handler bersama halaman detail (API & Mode Demo)
│   ├── login/
│   │   ├── login.css
│   │   ├── login.jsx              # Login + Akses Cepat Portofolio (1-Klik Demo)
│   │   └── main.jsx
│   ├── utils/
│   │   ├── AccountLockout.js
│   │   ├── AuditLogger.js
│   │   ├── InputValidator.js
│   │   ├── RBAC.js
│   │   ├── RBACComponents.jsx
│   │   ├── SessionManager.jsx
│   │   └── demoService.js         # Dataset simulasi & state Mode Demo Portofolio
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── detail-aduan.html
├── detail-faskes.html
├── detail-klaim.html
├── detail-pembayaran.html
├── detail-peserta.html
├── index.html
├── login.html
├── redirect.html
├── .env.example
├── eslint.config.js
├── package.json
├── vite.config.js
└── README.md
```

## 🛠️ Teknologi

- **React 19.1.1** & **React DOM 19.1.1**
- **Vite 7.1.2** (multi-page build dengan relative `base: './'`)
- **ESLint 9** (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

## 📦 Instalasi & Menjalankan di Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173/login.html` lalu klik **⚡ Masuk Mode Demo (1-Klik)**, atau langsung buka `http://localhost:5173/index.html?demo=1`.

### Build Production & Preview

```bash
npm run build
npm run preview
```

### Linting

```bash
npm run lint
```

## 🔧 Konfigurasi Backend (Opsional)

Secara default aplikasi mengakses API di `http://localhost:5189` saat login menggunakan akun admin sungguhan. Untuk mengubah alamat API, buat file `.env` dari `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5189
```
