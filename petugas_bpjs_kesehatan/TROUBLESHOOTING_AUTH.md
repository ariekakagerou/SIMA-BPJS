# 🔧 Troubleshooting - Masalah Autentikasi

## ❌ Error: "Gagal mengambil data peserta dari server (network error)"

### Penyebab Umum & Solusi

#### 1. **Token Tidak Valid atau Rusak** ⚠️

**Gejala:**
- Error 401 Unauthorized di console
- Pesan "JWE not well formed, there are no dots (.)"
- Pesan "API Authentication Failed"

**Penyebab:**
- Token login rusak atau tidak tersimpan dengan benar
- Token sudah kadaluarsa
- Format token tidak sesuai (bukan JWS/JWE format yang valid)

**Solusi:**
1. **Logout dan Login Ulang**
   ```
   - Klik tombol "Logout & Login Ulang" pada pesan error
   - Atau klik tombol Logout di header
   - Login kembali dengan kredensial yang benar
   ```

2. **Clear Browser Storage**
   - Buka Developer Tools (F12)
   - Pergi ke tab "Application" atau "Storage"
   - Expand "Local Storage" → `http://localhost:5173`
   - Hapus semua items (atau hapus `bpjs_token`, `bpjs_user`, `bpjs_authenticated`)
   - Refresh halaman dan login ulang

3. **Hard Refresh**
   - Windows/Linux: `Ctrl + Shift + R` atau `Ctrl + F5`
   - Mac: `Cmd + Shift + R`

---

#### 2. **Backend API Tidak Berjalan** 🔌

**Gejala:**
- Error "Failed to fetch"
- Network error
- Tidak bisa connect ke `http://localhost:5189`

**Solusi:**
1. **Pastikan Backend Berjalan**
   ```bash
   # Navigasi ke folder backend
   cd sima_Bpjs_api
   
   # Jalankan backend
   dotnet run
   # atau
   dotnet watch run
   ```

2. **Cek Port Backend**
   - Pastikan backend berjalan di port `5189`
   - Buka browser: `http://localhost:5189/swagger`
   - Jika tidak bisa dibuka, berarti backend belum berjalan

3. **Cek Firewall/Antivirus**
   - Pastikan port 5189 tidak diblokir
   - Temporary disable antivirus jika perlu

---

#### 3. **CORS Error** 🚫

**Gejala:**
- Error CORS di console
- "Access-Control-Allow-Origin" error
- OPTIONS request failed dengan 204

**Solusi:**
1. **Pastikan Backend Sudah Configure CORS**
   - Backend harus mengizinkan request dari `http://localhost:5173`
   - Cek file `Program.cs` atau startup configuration

2. **Restart Backend**
   ```bash
   # Stop backend (Ctrl+C)
   # Start ulang
   dotnet run
   ```

---

#### 4. **Kredensial Login Salah** 🔑

**Gejala:**
- Tidak bisa login
- Error "Invalid credentials"

**Solusi:**
1. **Gunakan Kredensial Default Petugas**
   ```
   Username: admin_bpjs
   Password: Admin123!
   ```

2. **Cek Database**
   - Pastikan user petugas sudah ada di database
   - Cek tabel `Users` untuk role `PETUGAS`

3. **Reset Password** (jika perlu)
   - Hubungi admin sistem atau
   - Manual reset di database

---

## 🛠️ Langkah Troubleshooting Lengkap

### Step 1: Cek Backend
```bash
# Terminal 1 - Backend API
cd c:\Users\LENOVO\BPJS(sima)\sima_Bpjs_api
dotnet run

# Pastikan muncul:
# "Now listening on: http://localhost:5189"
```

### Step 2: Cek Frontend
```bash
# Terminal 2 - Frontend Petugas
cd c:\Users\LENOVO\BPJS(sima)\petugas_bpjs_kesehatan
npm run dev

# Pastikan muncul:
# "Local: http://localhost:5173"
```

### Step 3: Test API Langsung
Buka browser dan test endpoint:
```
http://localhost:5189/swagger
http://localhost:5189/api/health (jika ada)
```

### Step 4: Clear & Login
1. Buka `http://localhost:5173/login.html`
2. Clear browser cache & storage
3. Login dengan kredensial yang benar
4. Periksa Developer Tools → Network tab untuk melihat response

---

## 🔍 Debugging Tips

### Cek Token di LocalStorage
1. Buka Developer Tools (F12)
2. Console tab
3. Ketik dan enter:
   ```javascript
   console.log('Token:', localStorage.getItem('bpjs_token'))
   console.log('User:', localStorage.getItem('bpjs_user'))
   console.log('Authenticated:', localStorage.getItem('bpjs_authenticated'))
   ```

### Cek Response API
1. Buka Developer Tools (F12)
2. Network tab
3. Filter: "Bpjs"
4. Klik request yang failed
5. Periksa:
   - **Headers**: Cek Authorization header
   - **Preview/Response**: Lihat error message dari server
   - **Status Code**: 401 = unauthorized, 500 = server error

### Console Errors
Cek console browser untuk error details:
- `F12` → Console tab
- Lihat error dengan warna merah
- Screenshot error untuk debugging

---

## ✅ Validasi Token yang Benar

Token JWT yang valid harus:
1. **Format JWS**: `header.payload.signature`
   - Contoh: `eyJhbGc...eyJzdWI...SflKxw`
   - Ada 3 bagian dipisah dengan titik (.)

2. **Atau Format JWE**: `header.encryptedKey.iv.ciphertext.tag`
   - Ada 5 bagian dipisah dengan titik (.)

3. **Tidak boleh**:
   - `null`
   - `undefined`
   - String kosong `""`
   - Format salah tanpa titik

---

## 🔄 Reset Lengkap (Last Resort)

Jika semua cara di atas gagal:

### 1. Stop Semua Services
```bash
# Stop backend (Ctrl+C di terminal backend)
# Stop frontend (Ctrl+C di terminal frontend)
```

### 2. Clear Browser Data
- Chrome/Edge: `Ctrl + Shift + Delete`
- Pilih "Cached images and files" dan "Cookies and other site data"
- Time range: "All time"
- Clear data

### 3. Restart Database (jika perlu)
```bash
# Jika menggunakan SQL Server
# Restart SQL Server service
```

### 4. Rebuild & Restart
```bash
# Backend
cd sima_Bpjs_api
dotnet clean
dotnet build
dotnet run

# Frontend
cd petugas_bpjs_kesehatan
npm install
npm run dev
```

### 5. Login Fresh
- Buka browser incognito/private
- `http://localhost:5173/login.html`
- Login dengan kredensial fresh

---

## 📞 Dukungan Lebih Lanjut

Jika masalah masih berlanjut, kumpulkan informasi berikut:

1. **Screenshot error** di browser
2. **Console logs** (F12 → Console)
3. **Network requests** (F12 → Network → screenshot failed request)
4. **Backend logs** dari terminal
5. **Kredensial yang digunakan**
6. **Browser & versi** (Chrome 120, Firefox 115, dll)
7. **OS** (Windows 10, 11, dll)

---

## 🎯 Checklist Cepat

Sebelum mulai debug, pastikan:

- [ ] Backend berjalan di `http://localhost:5189`
- [ ] Frontend berjalan di `http://localhost:5173`
- [ ] Database terkoneksi dan ada data user
- [ ] Browser terbaru (Chrome/Edge/Firefox latest version)
- [ ] Tidak ada firewall/antivirus yang memblokir
- [ ] Kredensial login benar
- [ ] Internet connection stabil (jika perlu akses external resources)
- [ ] No other app menggunakan port 5189 atau 5173

---

## 💡 Fitur Baru: Token Validation

Aplikasi sekarang memiliki fitur validasi token otomatis:

✅ **Validasi Sebelum Request**
- Token dicek sebelum setiap API call
- Jika tidak valid, langsung redirect ke login

✅ **Auto Logout pada Token Invalid**
- Deteksi 401 Unauthorized
- Automatic logout dengan pesan error yang jelas
- Tombol "Logout & Login Ulang" untuk kemudahan

✅ **Error Messages yang Informatif**
- Pesan error spesifik untuk setiap masalah
- Tips troubleshooting langsung di UI
- Icon visual yang menarik

✅ **Better UX**
- Loading state yang jelas
- Error state dengan styling menarik
- Helpful hints untuk resolve masalah

---

## 📝 Catatan Penting

1. **Token Expiration**
   - Token mungkin expire setelah beberapa waktu
   - Jika sudah expire, harus login ulang
   - Backend menentukan durasi token

2. **Session Management**
   - Session akan auto-expire jika idle terlalu lama
   - Ada warning modal sebelum session expire
   - Bisa extend session dengan klik "Perpanjang Sesi"

3. **Security**
   - Jangan share token dengan orang lain
   - Logout setelah selesai menggunakan aplikasi
   - Gunakan HTTPS di production (bukan localhost)

---

**Last Updated:** 2024  
**Version:** 1.0

