# SIMA BPJS – Monorepo

Repositori ini berisi tiga proyek terpisah yang saling berhubungan untuk sistem manajemen BPJS dengan stack sebagai berikut:

1. **`bpjs_pengguna`**  
   Aplikasi untuk pengguna/peserta BPJS berbasis **Next.js (Node.js, React)**.

2. **`petugas_bpjs_kesehatan`**  
   Aplikasi untuk petugas/administrator BPJS Kesehatan berbasis **Vite + React (Node.js)**.

3. **`sima_Bpjs_api`**  
   Layanan **.NET Web API** yang menjadi pusat data dan logika bisnis, terhubung ke **MySQL**.

---

## 1. Struktur Proyek

```text
SIMA-BPJS/
├─ bpjs_pengguna/           # Aplikasi untuk pengguna/peserta BPJS
├─ petugas_bpjs_kesehatan/  # Aplikasi untuk petugas BPJS Kesehatan
└─ sima_Bpjs_api/           # Backend / REST API utama
```

Masing‑masing folder merupakan proyek terpisah dengan dependensi dan konfigurasi sendiri (misalnya `package.json`, `requirements.txt`, atau file konfigurasi lain sesuai teknologi yang digunakan).

---

## 2. Prasyarat Umum

Sebelum menjalankan proyek, pastikan tools berikut sudah terpasang di sistem Anda:

- **Git** untuk mengelola versi kode.
- **Node.js + npm** (disarankan versi terbaru LTS)  
  Digunakan untuk:
  - `bpjs_pengguna` (Next.js)
  - `petugas_bpjs_kesehatan` (Vite + React)
- **.NET SDK** (minimal .NET 6 / 7, sesuaikan dengan versi pada file `sima_Bpjs_api.csproj`).
- **MySQL** 8.0+ (atau kompatibel) untuk database utama `sima_Bpjs_api`.

Pastikan juga membaca file konfigurasi di setiap folder (misalnya `appsettings.json`, `.env`, atau dokumentasi di folder `dokumentasi/`) untuk menyiapkan environment dengan benar.

---

## 3. Setup Singkat per Proyek

> **Catatan:** Langkah berikut adalah pola umum. Sesuaikan dengan teknologi yang benar‑benar digunakan pada masing‑masing folder.

### 3.1. `sima_Bpjs_api` (Backend/API – .NET Web API + MySQL)

1. **Masuk ke folder proyek**
   ```bash
   cd sima_Bpjs_api
   ```

2. **Restore dependensi .NET**
   ```bash
   dotnet restore
   ```

3. **Konfigurasi koneksi database**
   - Buka `appsettings.json` dan/atau `appsettings.Development.json`.
   - Sesuaikan **connection string** MySQL dengan environment lokal Anda.

4. **Siapkan database**
   - Import/eksekusi skrip SQL yang tersedia di folder `database/` (misalnya `sima_bpjs.sql`, `fix_database_schema.sql`, dll.) ke instance MySQL Anda.

5. **Jalankan server API**
   ```bash
   dotnet run
   ```

   Secara default, API akan berjalan pada port yang didefinisikan di `launchSettings.json` (cek file tersebut untuk detail URL lokal).

### 3.2. `bpjs_pengguna` (Aplikasi Pengguna – Next.js)

1. **Masuk ke folder proyek**
   ```bash
   cd bpjs_pengguna
   ```

2. **Install dependensi front-end (Next.js)**
   ```bash
   npm install
   ```

3. **Konfigurasi environment front-end**
   - Cek apakah ada konfigurasi environment (misalnya file `.env.local` atau pengaturan base URL di kode).
   - Atur base URL API agar mengarah ke instance `sima_Bpjs_api` yang berjalan (contoh: `http://localhost:5000` atau sesuai konfigurasi sebenarnya).

4. **Jalankan aplikasi Next.js**
   ```bash
   npm run dev
   ```

   Secara default akan berjalan di `http://localhost:3000` (sesuaikan jika diubah di konfigurasi `next.config.mjs`).

### 3.3. `petugas_bpjs_kesehatan` (Aplikasi Petugas – Vite + React)

1. **Masuk ke folder proyek**
   ```bash
   cd petugas_bpjs_kesehatan
   ```

2. **Install dependensi (Vite + React)**
   ```bash
   npm install
   ```

3. **Konfigurasi environment**
   - Atur base URL/API endpoint ke `sima_Bpjs_api` (misalnya melalui variabel environment Vite seperti `VITE_API_BASE_URL` atau konfigurasi lain yang digunakan di proyek).
   - Sesuaikan konfigurasi otentikasi/otorisasi jika ada (lihat dokumentasi di file `README.md` dan file *.md lain di folder ini).

4. **Jalankan aplikasi Vite**
   ```bash
   npm run dev
   ```

   Secara default akan berjalan di `http://localhost:5173` (atau sesuai konfigurasi di `vite.config.js`).

---

## 4. Alur Sistem Secara Umum

- **Pengguna (bpjs_pengguna)**
  - Mengakses fitur seperti pendaftaran, pengecekan status, dan informasi kepesertaan.
  - Berkomunikasi dengan **`sima_Bpjs_api`** melalui endpoint HTTP/REST.

- **Petugas (petugas_bpjs_kesehatan)**
  - Mengelola data peserta, verifikasi, dan proses administratif lain.
  - Juga berkomunikasi dengan **`sima_Bpjs_api`** sebagai sumber data utama.

- **Backend/API (sima_Bpjs_api)**
  - Menyimpan data utama (database).
  - Mengimplementasikan aturan bisnis dan otorisasi akses data.

---

## 5. Konfigurasi Environment & Keamanan

- **Jangan commit file `.env` atau kredensial sensitif** ke repository.
- Gunakan file contoh (`.env.example` atau sejenisnya) untuk membagikan struktur konfigurasi.
- Pastikan kredensial database, token, dan API key disimpan dengan aman.
- Untuk environment produksi, gunakan konfigurasi terpisah dari environment pengembangan.

---

## 6. Pengembangan & Kontribusi

1. Buat branch baru dari `main` atau `master` untuk setiap fitur/bugfix.
2. Lakukan perubahan di dalam folder proyek yang relevan (`bpjs_pengguna`, `petugas_bpjs_kesehatan`, atau `sima_Bpjs_api`).
3. Jalankan test/unit test (jika tersedia) sebelum melakukan commit.
4. Buat pull request dengan deskripsi yang jelas mengenai perubahan yang dilakukan.

---

## 7. Catatan Tambahan

- Jika stack teknologi untuk masing‑masing proyek sudah pasti (misal: React + Laravel + MySQL), sebaiknya tambahkan dokumentasi yang lebih spesifik di masing‑masing folder.
- README ini dapat dijadikan overview utama di root, sementara detail teknis per proyek ditulis di `README.md` masing‑masing folder.
