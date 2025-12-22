# Fitur Detail Peserta BPJS

## 📋 Deskripsi
Fitur ini memungkinkan petugas BPJS untuk melihat informasi lengkap peserta yang telah mendaftar melalui aplikasi `bpjs_kesehatan`. Ketika tombol "Detail" diklik pada daftar peserta, akan muncul modal yang menampilkan semua informasi pendaftaran.

## ✨ Fitur yang Ditambahkan

### 1. **Tombol Detail**
- Tombol "Detail" pada setiap baris data peserta di tabel
- Berwarna biru (`#3b82f6`) untuk membedakan dari tombol aksi lainnya
- Memiliki efek hover yang menarik

### 2. **Modal Detail Peserta**
Modal yang menampilkan informasi lengkap dengan desain modern:

#### **Header Modal**
- Gradient biru yang menarik
- Icon avatar berdasarkan jenis kelamin (👨 untuk Laki-laki, 👩 untuk Perempuan)
- Tombol close (✕) di pojok kanan atas
- Judul "Detail Peserta BPJS"

#### **Kartu BPJS Info** (Section Hijau)
Menampilkan:
- 🏥 Nomor Kartu BPJS (format besar dan jelas)
- Status Peserta (AKTIF/NONAKTIF/PENDING)
- Kelas Perawatan (I, II, atau III)
- Jenis Kepesertaan (PBPU, PPU, dll)

#### **Data Diri** 👤
Menampilkan:
- NIK (16 digit)
- Nama Lengkap
- Tempat Lahir
- Tanggal Lahir (format: DD MMMM YYYY)
- Jenis Kelamin (Laki-laki/Perempuan)
- Agama
- Alamat Lengkap
- Pekerjaan

#### **Data Keluarga** 👨‍👩‍👧‍👦
Menampilkan:
- Nomor Kartu Keluarga (KK) - 16 digit
- Status Perkawinan

#### **Data Kepesertaan BPJS** 🏥
Menampilkan:
- Faskes Utama
- Tanggal Daftar
- Tanggal Berlaku
- Tanggal Berakhir

#### **Tombol Aksi**
- **Tutup**: Menutup modal (warna abu-abu)
- **🖨️ Cetak**: Membuka dialog print untuk mencetak detail (warna biru)

## 🎨 Desain Modal

### Warna & Style
- **Background Overlay**: Gelap semi-transparan (`rgba(0, 0, 0, 0.7)`)
- **Modal Background**: Putih dengan border-radius 20px
- **Header**: Gradient biru (`#1e40af` → `#3b82f6`)
- **Info Card BPJS**: Gradient hijau (`#10b981` → `#059669`)
- **Section Cards**: Background abu-abu terang (`#f9fafb`)
- **Max Width**: 900px
- **Max Height**: 90vh (scrollable jika konten terlalu panjang)

### Animasi
- **Slide In**: Modal muncul dari atas dengan efek scale
- **Fade In**: Background overlay fade in
- **Hover Effects**: Tombol memiliki efek hover yang smooth

### Responsif
- Grid layout yang otomatis menyesuaikan dengan lebar layar
- Minimal width 250px per kolom
- Scrollable pada layar kecil

## 🔧 Implementasi Teknis

### State yang Ditambahkan
```javascript
const [selectedPeserta, setSelectedPeserta] = useState(null)
const [showDetailModal, setShowDetailModal] = useState(false)
```

### Handler Functions
```javascript
// Menampilkan modal detail
const handleShowDetailPeserta = (peserta) => {
  setSelectedPeserta(peserta);
  setShowDetailModal(true);
};

// Menutup modal detail
const handleCloseDetailModal = () => {
  setShowDetailModal(false);
  setSelectedPeserta(null);
};
```

### Event Handler pada Tombol Detail
```javascript
<button 
  className="btn-small" 
  style={{background:'#3b82f6',color:'#fff'}} 
  onClick={() => handleShowDetailPeserta(row)}
>
  Detail
</button>
```

## 📊 Data yang Ditampilkan

Data diambil dari objek `peserta` yang memiliki struktur:
```javascript
{
  idBpjs: "...",
  noBpjs: "0001234567890123",
  kelasPerawatan: "III",
  faskesUtama: "Puskesmas ...",
  statusPeserta: "AKTIF",
  jenisKepesertaan: "PBPU",
  tanggalDaftar: "2024-01-01T00:00:00",
  tanggalBerlaku: "2024-01-15T00:00:00",
  tanggalBerakhir: "2025-01-15T00:00:00",
  ktpKk: {
    nik: "1234567890123456",
    namaLengkap: "John Doe",
    tempatLahir: "Jakarta",
    tanggalLahir: "1990-01-01T00:00:00",
    jenisKelamin: "L",
    alamat: "Jl. ...",
    noKk: "1234567890123456",
    statusPerkawinan: "KAWIN",
    agama: "ISLAM",
    pekerjaan: "SWASTA"
  }
}
```

## 🚀 Cara Menggunakan

1. **Login** sebagai petugas BPJS di aplikasi `petugas_bpjs_kesehatan`
2. **Navigasi** ke tab "Data Peserta"
3. **Cari** peserta yang ingin dilihat detailnya (opsional)
4. **Klik** tombol "Detail" pada baris peserta
5. **Modal** akan muncul menampilkan semua informasi peserta
6. **Klik "Tutup"** untuk menutup modal, atau **"Cetak"** untuk mencetak

## 🔗 Integrasi dengan Backend

Modal ini menggunakan data yang sudah di-fetch dari API:
```
GET http://localhost:5189/api/Bpjs
```

Data peserta sudah lengkap dengan relasi `ktpKk` (data KTP/KK) yang di-load dari backend.

## ✅ Keunggulan

1. **User Experience**: 
   - Desain modern dan profesional
   - Animasi smooth
   - Layout yang rapi dan terorganisir
   - Responsif untuk berbagai ukuran layar

2. **Informasi Lengkap**: 
   - Semua data pendaftaran ditampilkan
   - Data dikelompokkan berdasarkan kategori
   - Format tanggal yang mudah dibaca (Indonesia)

3. **Fungsionalitas**:
   - Bisa mencetak langsung
   - Modal bisa ditutup dengan tombol X atau klik overlay
   - Scroll otomatis jika konten panjang

4. **Maintainability**:
   - Kode terstruktur dengan baik
   - Inline styles untuk kemudahan
   - Handler functions yang jelas

## 📱 Screenshots Konsep

### Modal Header
```
┌─────────────────────────────────────────────┐
│  [👨] Detail Peserta BPJS            [✕]    │
│      Informasi lengkap data pendaftaran     │
└─────────────────────────────────────────────┘
```

### Info Card BPJS (Hijau)
```
┌─────────────────────────────────────────────┐
│  🏥 Nomor Kartu BPJS                        │
│     0001234567890123                        │
│  ─────────────────────────────────────────  │
│  Status: AKTIF | Kelas: III | PBPU          │
└─────────────────────────────────────────────┘
```

### Data Sections
```
👤 Data Diri
┌─────────────────────────────────────────────┐
│  NIK: 1234...  |  Nama: John Doe            │
│  Tempat Lahir: Jakarta  |  Tgl Lahir: ...   │
│  ...                                        │
└─────────────────────────────────────────────┘

👨‍👩‍👧‍👦 Data Keluarga
┌─────────────────────────────────────────────┐
│  No KK: 1234...  |  Status: KAWIN           │
└─────────────────────────────────────────────┘

🏥 Data Kepesertaan BPJS
┌─────────────────────────────────────────────┐
│  Faskes: Puskesmas ABC  |  Tgl Daftar: ...  │
│  Tgl Berlaku: ...  |  Tgl Berakhir: ...     │
└─────────────────────────────────────────────┘
```

## 🎯 Testing

Untuk menguji fitur ini:

1. **Pastikan API berjalan**: `http://localhost:5189`
2. **Pastikan ada data peserta** di database
3. **Login sebagai petugas**
4. **Coba klik tombol Detail** pada peserta manapun
5. **Verifikasi**:
   - Modal muncul dengan animasi smooth
   - Semua data ditampilkan dengan benar
   - Format tanggal dalam bahasa Indonesia
   - Tombol Close dan Cetak berfungsi
   - Modal bisa ditutup dengan klik overlay

## 📝 Notes

- Pastikan data `ktpKk` ter-include saat fetch data dari API
- Jika ada field yang kosong, akan ditampilkan "-"
- Modal menggunakan z-index 10000 agar selalu di atas elemen lain
- Print menggunakan `window.print()` standar browser

## 🔄 Update History

- **v1.0** (2024): Fitur detail peserta pertama kali dibuat
  - Modal dengan semua informasi lengkap
  - Desain modern dengan animasi
  - Tombol cetak terintegrasi

