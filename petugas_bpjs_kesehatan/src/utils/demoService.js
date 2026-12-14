/**
 * Portfolio Demo Service - SIMA-BPJS (Petugas BPJS Kesehatan)
 * Menyediakan mode demo client-side interaktif (tanpa memerlukan backend .NET/MySQL)
 * untuk akses cepat showcase portofolio & GitHub Pages.
 */

export const GITHUB_REPO_URL = 'https://github.com/ariekakagerou/SIMA-BPJS';
export const LIVE_DEMO_URL = 'https://ariekakagerou.github.io/SIMA-BPJS/?demo=1';

export const DEMO_MODE_KEY = 'sima_demo_mode';
export const DEMO_STORE_KEY = 'sima_demo_data_v1';
export const DEMO_TOKEN = 'demo_portfolio_token_admin';

export const VALID_TABS = [
  'dashboard',
  'peserta',
  'klaim',
  'pembayaran',
  'faskes',
  'aduan',
  'laporan',
  'pengaturan',
  'security',
];

export const getApiBaseUrl = () => {
  const envUrl = import.meta?.env?.VITE_API_BASE_URL;
  return (envUrl && envUrl.trim()) || 'http://localhost:5189';
};

/**
 * Bangun URL relatif terhadap direktori aplikasi saat ini
 * agar berfungsi baik di root `/` maupun GitHub Pages `/SIMA-BPJS/`.
 */
export const appUrl = (relativePath = 'index.html') => {
  const clean = relativePath.replace(/^\/+/, '');
  return `./${clean}`;
};

export const formatCompactRupiah = (amount = 0) => {
  const value = Number(amount) || 0;
  if (value >= 1_000_000_000_000) {
    return `Rp ${(value / 1_000_000_000_000).toFixed(1)} T`;
  }
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} Jt`;
  }
  return `Rp ${value.toLocaleString('id-ID')}`;
};

const daysAgo = (days, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

const monthsAgo = (months, day = 15, hour = 10) => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(Math.min(day, 28));
  d.setHours(hour, 30, 0, 0);
  return d.toISOString();
};

const createInitialDataset = () => {
  const faskes = [
    {
      idFaskes: 1,
      id: 1,
      nama: 'RSUPN Dr. Cipto Mangunkusumo',
      alamat: 'Jl. Diponegoro No. 71, Salemba, Jakarta Pusat',
      tipe: 'Rumah Sakit Tipe A',
      status: 'AKTIF',
      kota: 'Jakarta Pusat',
      provinsi: 'DKI Jakarta',
      createdAt: monthsAgo(14, 5),
    },
    {
      idFaskes: 2,
      id: 2,
      nama: 'RSUD Dr. Soetomo Surabaya',
      alamat: 'Jl. Mayjen Prof. Dr. Moestopo No. 6-8, Gubeng, Surabaya',
      tipe: 'Rumah Sakit Tipe A',
      status: 'AKTIF',
      kota: 'Surabaya',
      provinsi: 'Jawa Timur',
      createdAt: monthsAgo(12, 10),
    },
    {
      idFaskes: 3,
      id: 3,
      nama: 'RSUP Dr. Hasan Sadikin',
      alamat: 'Jl. Pasteur No. 38, Sukajadi, Bandung',
      tipe: 'Rumah Sakit Tipe A',
      status: 'AKTIF',
      kota: 'Bandung',
      provinsi: 'Jawa Barat',
      createdAt: monthsAgo(11, 14),
    },
    {
      idFaskes: 4,
      id: 4,
      nama: 'Puskesmas Kecamatan Menteng',
      alamat: 'Jl. Pegangsaan Timur No. 16, Menteng, Jakarta Pusat',
      tipe: 'Puskesmas',
      status: 'AKTIF',
      kota: 'Jakarta Pusat',
      provinsi: 'DKI Jakarta',
      createdAt: monthsAgo(10, 8),
    },
    {
      idFaskes: 5,
      id: 5,
      nama: 'Klinik Pratama Sehat Sentosa',
      alamat: 'Jl. Kaliurang KM 6,5, Depok, Sleman',
      tipe: 'Klinik Pratama',
      status: 'AKTIF',
      kota: 'Sleman',
      provinsi: 'DI Yogyakarta',
      createdAt: monthsAgo(9, 12),
    },
    {
      idFaskes: 6,
      id: 6,
      nama: 'RSUP Dr. Kariadi Semarang',
      alamat: 'Jl. Dr. Sutomo No. 16, Randusari, Semarang Selatan',
      tipe: 'Rumah Sakit Tipe A',
      status: 'AKTIF',
      kota: 'Semarang',
      provinsi: 'Jawa Tengah',
      createdAt: monthsAgo(8, 19),
    },
    {
      idFaskes: 7,
      id: 7,
      nama: 'Klinik Medika Nusantara',
      alamat: 'Jl. Ahmad Yani No. 102, Bekasi Selatan',
      tipe: 'Klinik Pratama',
      status: 'NONAKTIF',
      kota: 'Bekasi',
      provinsi: 'Jawa Barat',
      createdAt: monthsAgo(7, 22),
    },
    {
      idFaskes: 8,
      id: 8,
      nama: 'Puskesmas Lowokwaru Malang',
      alamat: 'Jl. Soekarno Hatta No. 45, Lowokwaru, Malang',
      tipe: 'Puskesmas',
      status: 'AKTIF',
      kota: 'Malang',
      provinsi: 'Jawa Timur',
      createdAt: monthsAgo(6, 4),
    },
  ];

  const peserta = [
    {
      idBpjs: 101,
      noBpjs: '0002481920101',
      faskesUtama: 'Puskesmas Kecamatan Menteng',
      kelasPerawatan: '1',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PPU (Pekerja Penerima Upah)',
      tanggalDaftar: daysAgo(2, 9),
      tanggalBerlaku: daysAgo(2, 9),
      tanggalBerakhir: monthsAgo(-12, 1),
      ktpKk: {
        nik: '3171041205940001',
        noKk: '3171040911180021',
        namaLengkap: 'Ahmad Fauzi Pratama',
        tempatLahir: 'Jakarta',
        tanggalLahir: '1994-05-12',
        jenisKelamin: 'L',
        agama: 'Islam',
        alamat: 'Jl. Cikini Raya No. 42, Menteng, Jakarta Pusat',
        pekerjaan: 'Software Engineer',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 102,
      noBpjs: '0002481920102',
      faskesUtama: 'Klinik Pratama Sehat Sentosa',
      kelasPerawatan: '2',
      statusPeserta: 'PENDING',
      jenisKepesertaan: 'PBPU / Mandiri',
      tanggalDaftar: daysAgo(1, 14),
      tanggalBerlaku: daysAgo(1, 14),
      tanggalBerakhir: monthsAgo(-12, 1),
      ktpKk: {
        nik: '3404075508980003',
        noKk: '3404071203190012',
        namaLengkap: 'Siti Nurhaliza Putri',
        tempatLahir: 'Yogyakarta',
        tanggalLahir: '1998-08-15',
        jenisKelamin: 'P',
        agama: 'Islam',
        alamat: 'Jl. Monjali No. 88, Sinduadi, Mlati, Sleman',
        pekerjaan: 'Desainer UI/UX',
        statusPerkawinan: 'Belum Kawin',
      },
    },
    {
      idBpjs: 103,
      noBpjs: '0002481920103',
      faskesUtama: 'RSUD Dr. Soetomo Surabaya',
      kelasPerawatan: '1',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PPU (Pekerja Penerima Upah)',
      tanggalDaftar: monthsAgo(1, 11),
      tanggalBerlaku: monthsAgo(1, 11),
      tanggalBerakhir: monthsAgo(-11, 11),
      ktpKk: {
        nik: '3578042103900004',
        noKk: '3578041502160008',
        namaLengkap: 'Budi Santoso Wijaya',
        tempatLahir: 'Surabaya',
        tanggalLahir: '1990-03-21',
        jenisKelamin: 'L',
        agama: 'Kristen',
        alamat: 'Jl. Dharmahusada Indah No. 19, Mulyorejo, Surabaya',
        pekerjaan: 'Analis Keuangan',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 104,
      noBpjs: '0002481920104',
      faskesUtama: 'RSUP Dr. Hasan Sadikin',
      kelasPerawatan: '2',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PBPU / Mandiri',
      tanggalDaftar: monthsAgo(1, 20),
      tanggalBerlaku: monthsAgo(1, 20),
      tanggalBerakhir: monthsAgo(-11, 20),
      ktpKk: {
        nik: '3273026411950002',
        noKk: '3273021008200005',
        namaLengkap: 'Dewi Lestari Anggraini',
        tempatLahir: 'Bandung',
        tanggalLahir: '1995-11-24',
        jenisKelamin: 'P',
        agama: 'Islam',
        alamat: 'Jl. Setiabudi No. 114, Hegarmanah, Bandung',
        pekerjaan: 'Apoteker',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 105,
      noBpjs: '0002481920105',
      faskesUtama: 'Puskesmas Lowokwaru Malang',
      kelasPerawatan: '3',
      statusPeserta: 'PENDING',
      jenisKepesertaan: 'PBI JK',
      tanggalDaftar: monthsAgo(2, 6),
      tanggalBerlaku: monthsAgo(2, 6),
      tanggalBerakhir: monthsAgo(-10, 6),
      ktpKk: {
        nik: '3573050807870009',
        noKk: '3573050401140033',
        namaLengkap: 'Hendra Gunawan',
        tempatLahir: 'Malang',
        tanggalLahir: '1987-07-08',
        jenisKelamin: 'L',
        agama: 'Islam',
        alamat: 'Jl. Bunga Coklat No. 7, Tulusrejo, Malang',
        pekerjaan: 'Wiraswasta',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 106,
      noBpjs: '0002481920106',
      faskesUtama: 'RSUP Dr. Kariadi Semarang',
      kelasPerawatan: '1',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PPU (Pekerja Penerima Upah)',
      tanggalDaftar: monthsAgo(2, 18),
      tanggalBerlaku: monthsAgo(2, 18),
      tanggalBerakhir: monthsAgo(-10, 18),
      ktpKk: {
        nik: '3374065102920007',
        noKk: '3374062205170019',
        namaLengkap: 'Ratna Sari Dewi',
        tempatLahir: 'Semarang',
        tanggalLahir: '1992-02-11',
        jenisKelamin: 'P',
        agama: 'Katolik',
        alamat: 'Jl. Pandanaran No. 55, Mugassari, Semarang',
        pekerjaan: 'Dosen',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 107,
      noBpjs: '0002481920107',
      faskesUtama: 'Klinik Medika Nusantara',
      kelasPerawatan: '3',
      statusPeserta: 'NONAKTIF',
      jenisKepesertaan: 'PBPU / Mandiri',
      tanggalDaftar: monthsAgo(3, 9),
      tanggalBerlaku: monthsAgo(3, 9),
      tanggalBerakhir: monthsAgo(1, 9),
      ktpKk: {
        nik: '3275011709850006',
        noKk: '3275010903120041',
        namaLengkap: 'Rizky Ramadhan',
        tempatLahir: 'Bekasi',
        tanggalLahir: '1985-09-17',
        jenisKelamin: 'L',
        agama: 'Islam',
        alamat: 'Jl. Cut Mutia No. 23, Margahayu, Bekasi Timur',
        pekerjaan: 'Teknisi Listrik',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 108,
      noBpjs: '0002481920108',
      faskesUtama: 'RSUPN Dr. Cipto Mangunkusumo',
      kelasPerawatan: '1',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PPU (Pekerja Penerima Upah)',
      tanggalDaftar: monthsAgo(3, 25),
      tanggalBerlaku: monthsAgo(3, 25),
      tanggalBerakhir: monthsAgo(-9, 25),
      ktpKk: {
        nik: '3174034304960002',
        noKk: '3174031807210003',
        namaLengkap: 'Nadia Kusuma Wardani',
        tempatLahir: 'Jakarta',
        tanggalLahir: '1996-04-03',
        jenisKelamin: 'P',
        agama: 'Hindu',
        alamat: 'Jl. Kemang Selatan VIII No. 11, Jakarta Selatan',
        pekerjaan: 'Product Manager',
        statusPerkawinan: 'Belum Kawin',
      },
    },
    {
      idBpjs: 109,
      noBpjs: '0002481920109',
      faskesUtama: 'Puskesmas Kecamatan Menteng',
      kelasPerawatan: '2',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PBPU / Mandiri',
      tanggalDaftar: monthsAgo(4, 12),
      tanggalBerlaku: monthsAgo(4, 12),
      tanggalBerakhir: monthsAgo(-8, 12),
      ktpKk: {
        nik: '3171022912880005',
        noKk: '3171020309150017',
        namaLengkap: 'Fajar Nugroho',
        tempatLahir: 'Solo',
        tanggalLahir: '1988-12-29',
        jenisKelamin: 'L',
        agama: 'Islam',
        alamat: 'Jl. Sabang No. 31, Kebon Sirih, Jakarta Pusat',
        pekerjaan: 'Akuntan',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 110,
      noBpjs: '0002481920110',
      faskesUtama: 'Klinik Pratama Sehat Sentosa',
      kelasPerawatan: '3',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PBI JK',
      tanggalDaftar: monthsAgo(4, 24),
      tanggalBerlaku: monthsAgo(4, 24),
      tanggalBerakhir: monthsAgo(-8, 24),
      ktpKk: {
        nik: '3471086206930001',
        noKk: '3471081411180009',
        namaLengkap: 'Maya Indah Sari',
        tempatLahir: 'Bantul',
        tanggalLahir: '1993-06-22',
        jenisKelamin: 'P',
        agama: 'Islam',
        alamat: 'Jl. Parangtritis KM 4,5, Sewon, Bantul',
        pekerjaan: 'Guru SD',
        statusPerkawinan: 'Kawin',
      },
    },
    {
      idBpjs: 111,
      noBpjs: '0002481920111',
      faskesUtama: 'RSUD Dr. Soetomo Surabaya',
      kelasPerawatan: '1',
      statusPeserta: 'PENDING',
      jenisKepesertaan: 'PBPU / Mandiri',
      tanggalDaftar: monthsAgo(5, 10),
      tanggalBerlaku: monthsAgo(5, 10),
      tanggalBerakhir: monthsAgo(-7, 10),
      ktpKk: {
        nik: '3578091401990003',
        noKk: '3578090704220014',
        namaLengkap: 'Dimas Aditya Putra',
        tempatLahir: 'Sidoarjo',
        tanggalLahir: '1999-01-14',
        jenisKelamin: 'L',
        agama: 'Islam',
        alamat: 'Jl. Raya Waru No. 60, Sidoarjo',
        pekerjaan: 'Data Analyst',
        statusPerkawinan: 'Belum Kawin',
      },
    },
    {
      idBpjs: 112,
      noBpjs: '0002481920112',
      faskesUtama: 'RSUP Dr. Hasan Sadikin',
      kelasPerawatan: '2',
      statusPeserta: 'AKTIF',
      jenisKepesertaan: 'PPU (Pekerja Penerima Upah)',
      tanggalDaftar: monthsAgo(6, 16),
      tanggalBerlaku: monthsAgo(6, 16),
      tanggalBerakhir: monthsAgo(-6, 16),
      ktpKk: {
        nik: '3273055810910004',
        noKk: '3273052506180028',
        namaLengkap: 'Aulia Rahmawati',
        tempatLahir: 'Garut',
        tanggalLahir: '1991-10-18',
        jenisKelamin: 'P',
        agama: 'Islam',
        alamat: 'Jl. Buah Batu No. 142, Lengkong, Bandung',
        pekerjaan: 'Perawat',
        statusPerkawinan: 'Kawin',
      },
    },
  ];

  const klaim = [
    {
      idKlaim: 501,
      bpjs: {
        idBpjs: 101,
        noBpjs: '0002481920101',
        ktpKk: { namaLengkap: 'Ahmad Fauzi Pratama' },
      },
      faskes: { idFaskes: 1, nama: 'RSUPN Dr. Cipto Mangunkusumo' },
      diagnosis: 'Demam Berdarah Dengue (Rawat Inap Kelas 1)',
      biayaDiajukan: 6850000,
      biayaDisetujui: 6850000,
      tanggalPengajuan: daysAgo(1, 11),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 502,
      bpjs: {
        idBpjs: 103,
        noBpjs: '0002481920103',
        ktpKk: { namaLengkap: 'Budi Santoso Wijaya' },
      },
      faskes: { idFaskes: 2, nama: 'RSUD Dr. Soetomo Surabaya' },
      diagnosis: 'Tindakan Appendektomi Laparoskopi',
      biayaDiajukan: 14500000,
      biayaDisetujui: null,
      tanggalPengajuan: daysAgo(2, 13),
      status: 'PENDING',
    },
    {
      idKlaim: 503,
      bpjs: {
        idBpjs: 104,
        noBpjs: '0002481920104',
        ktpKk: { namaLengkap: 'Dewi Lestari Anggraini' },
      },
      faskes: { idFaskes: 3, nama: 'RSUP Dr. Hasan Sadikin' },
      diagnosis: 'Pemeriksaan MRI Lumbal & Fisioterapi',
      biayaDiajukan: 4200000,
      biayaDisetujui: null,
      tanggalPengajuan: daysAgo(3, 10),
      status: 'PENDING',
    },
    {
      idKlaim: 504,
      bpjs: {
        idBpjs: 106,
        noBpjs: '0002481920106',
        ktpKk: { namaLengkap: 'Ratna Sari Dewi' },
      },
      faskes: { idFaskes: 6, nama: 'RSUP Dr. Kariadi Semarang' },
      diagnosis: 'Persalinan Sectio Caesarea (SC) + Perawatan Bayi',
      biayaDiajukan: 12800000,
      biayaDisetujui: 12800000,
      tanggalPengajuan: daysAgo(4, 15),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 505,
      bpjs: {
        idBpjs: 107,
        noBpjs: '0002481920107',
        ktpKk: { namaLengkap: 'Rizky Ramadhan' },
      },
      faskes: { idFaskes: 7, nama: 'Klinik Medika Nusantara' },
      diagnosis: 'Perawatan Estetika Non-Medis (Tidak Ditanggung)',
      biayaDiajukan: 2300000,
      biayaDisetujui: 0,
      tanggalPengajuan: daysAgo(6, 9),
      status: 'DITOLAK',
    },
    {
      idKlaim: 506,
      bpjs: {
        idBpjs: 108,
        noBpjs: '0002481920108',
        ktpKk: { namaLengkap: 'Nadia Kusuma Wardani' },
      },
      faskes: { idFaskes: 1, nama: 'RSUPN Dr. Cipto Mangunkusumo' },
      diagnosis: 'Operasi Katarak Fakoemulsifikasi',
      biayaDiajukan: 8900000,
      biayaDisetujui: 8900000,
      tanggalPengajuan: daysAgo(8, 11),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 507,
      bpjs: {
        idBpjs: 109,
        noBpjs: '0002481920109',
        ktpKk: { namaLengkap: 'Fajar Nugroho' },
      },
      faskes: { idFaskes: 4, nama: 'Puskesmas Kecamatan Menteng' },
      diagnosis: 'Penanganan Infeksi Saluran Pernapasan Akut',
      biayaDiajukan: 950000,
      biayaDisetujui: 950000,
      tanggalPengajuan: monthsAgo(1, 8),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 508,
      bpjs: {
        idBpjs: 110,
        noBpjs: '0002481920110',
        ktpKk: { namaLengkap: 'Maya Indah Sari' },
      },
      faskes: { idFaskes: 5, nama: 'Klinik Pratama Sehat Sentosa' },
      diagnosis: 'Pemeriksaan Laboratorium & Kontrol Hipertensi',
      biayaDiajukan: 780000,
      biayaDisetujui: null,
      tanggalPengajuan: daysAgo(5, 16),
      status: 'PENDING',
    },
    {
      idKlaim: 509,
      bpjs: {
        idBpjs: 112,
        noBpjs: '0002481920112',
        ktpKk: { namaLengkap: 'Aulia Rahmawati' },
      },
      faskes: { idFaskes: 3, nama: 'RSUP Dr. Hasan Sadikin' },
      diagnosis: 'Hemodialisa Rutin & Terapi Penunjang',
      biayaDiajukan: 5400000,
      biayaDisetujui: 5400000,
      tanggalPengajuan: monthsAgo(1, 21),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 510,
      bpjs: {
        idBpjs: 102,
        noBpjs: '0002481920102',
        ktpKk: { namaLengkap: 'Siti Nurhaliza Putri' },
      },
      faskes: { idFaskes: 1, nama: 'RSUPN Dr. Cipto Mangunkusumo' },
      diagnosis: 'Konsultasi Spesialis Ortopedi & Rontgen',
      biayaDiajukan: 1650000,
      biayaDisetujui: 1650000,
      tanggalPengajuan: monthsAgo(2, 14),
      status: 'DISETUJUI',
    },
    {
      idKlaim: 511,
      bpjs: {
        idBpjs: 105,
        noBpjs: '0002481920105',
        ktpKk: { namaLengkap: 'Hendra Gunawan' },
      },
      faskes: { idFaskes: 8, nama: 'Puskesmas Lowokwaru Malang' },
      diagnosis: 'Pengajuan Rujukan Tanpa Indikasi Medis Darurat',
      biayaDiajukan: 1200000,
      biayaDisetujui: 0,
      tanggalPengajuan: monthsAgo(2, 19),
      status: 'DITOLAK',
    },
    {
      idKlaim: 512,
      bpjs: {
        idBpjs: 111,
        noBpjs: '0002481920111',
        ktpKk: { namaLengkap: 'Dimas Aditya Putra' },
      },
      faskes: { idFaskes: 2, nama: 'RSUD Dr. Soetomo Surabaya' },
      diagnosis: 'Pemeriksaan Endoskopi Saluran Cerna',
      biayaDiajukan: 3950000,
      biayaDisetujui: null,
      tanggalPengajuan: daysAgo(3, 14),
      status: 'PENDING',
    },
  ];

  const makePaymentDate = (mAgo, day) => {
    const d = new Date(monthsAgo(mAgo, day));
    return {
      iso: d.toISOString(),
      bulan: d.getMonth() + 1,
      tahun: d.getFullYear(),
    };
  };

  const p0 = makePaymentDate(0, 5);
  const p1 = makePaymentDate(1, 10);
  const p2 = makePaymentDate(2, 12);
  const p3 = makePaymentDate(3, 8);
  const p4 = makePaymentDate(4, 14);
  const p5 = makePaymentDate(5, 9);

  const pembayaran = [
    {
      idPembayaran: 701,
      idBpjs: 101,
      bpjs: { noBpjs: '0002481920101', ktpKk: { namaLengkap: 'Ahmad Fauzi Pratama' } },
      bulan: p0.bulan,
      tahun: p0.tahun,
      tanggalBayar: daysAgo(1, 9),
      jumlah: 15000000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 702,
      idBpjs: 103,
      bpjs: { noBpjs: '0002481920103', ktpKk: { namaLengkap: 'Budi Santoso Wijaya' } },
      bulan: p0.bulan,
      tahun: p0.tahun,
      tanggalBayar: daysAgo(2, 16),
      jumlah: 22500000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 703,
      idBpjs: 104,
      bpjs: { noBpjs: '0002481920104', ktpKk: { namaLengkap: 'Dewi Lestari Anggraini' } },
      bulan: p0.bulan,
      tahun: p0.tahun,
      tanggalBayar: daysAgo(4, 11),
      jumlah: 10000000,
      statusPembayaran: 'BELUM LUNAS',
    },
    {
      idPembayaran: 704,
      idBpjs: 106,
      bpjs: { noBpjs: '0002481920106', ktpKk: { namaLengkap: 'Ratna Sari Dewi' } },
      bulan: p1.bulan,
      tahun: p1.tahun,
      tanggalBayar: p1.iso,
      jumlah: 31000000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 705,
      idBpjs: 108,
      bpjs: { noBpjs: '0002481920108', ktpKk: { namaLengkap: 'Nadia Kusuma Wardani' } },
      bulan: p1.bulan,
      tahun: p1.tahun,
      tanggalBayar: p1.iso,
      jumlah: 18500000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 706,
      idBpjs: 109,
      bpjs: { noBpjs: '0002481920109', ktpKk: { namaLengkap: 'Fajar Nugroho' } },
      bulan: p2.bulan,
      tahun: p2.tahun,
      tanggalBayar: p2.iso,
      jumlah: 27400000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 707,
      idBpjs: 110,
      bpjs: { noBpjs: '0002481920110', ktpKk: { namaLengkap: 'Maya Indah Sari' } },
      bulan: p2.bulan,
      tahun: p2.tahun,
      tanggalBayar: p2.iso,
      jumlah: 14200000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 708,
      idBpjs: 112,
      bpjs: { noBpjs: '0002481920112', ktpKk: { namaLengkap: 'Aulia Rahmawati' } },
      bulan: p3.bulan,
      tahun: p3.tahun,
      tanggalBayar: p3.iso,
      jumlah: 36800000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 709,
      idBpjs: 102,
      bpjs: { noBpjs: '0002481920102', ktpKk: { namaLengkap: 'Siti Nurhaliza Putri' } },
      bulan: p3.bulan,
      tahun: p3.tahun,
      tanggalBayar: p3.iso,
      jumlah: 11500000,
      statusPembayaran: 'BELUM LUNAS',
    },
    {
      idPembayaran: 710,
      idBpjs: 105,
      bpjs: { noBpjs: '0002481920105', ktpKk: { namaLengkap: 'Hendra Gunawan' } },
      bulan: p4.bulan,
      tahun: p4.tahun,
      tanggalBayar: p4.iso,
      jumlah: 29000000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 711,
      idBpjs: 111,
      bpjs: { noBpjs: '0002481920111', ktpKk: { namaLengkap: 'Dimas Aditya Putra' } },
      bulan: p4.bulan,
      tahun: p4.tahun,
      tanggalBayar: p4.iso,
      jumlah: 16200000,
      statusPembayaran: 'LUNAS',
    },
    {
      idPembayaran: 712,
      idBpjs: 107,
      bpjs: { noBpjs: '0002481920107', ktpKk: { namaLengkap: 'Rizky Ramadhan' } },
      bulan: p5.bulan,
      tahun: p5.tahun,
      tanggalBayar: p5.iso,
      jumlah: 24600000,
      statusPembayaran: 'LUNAS',
    },
  ];

  const aduan = [
    {
      idAduan: 901,
      namaPengadu: 'Siti Nurhaliza Putri',
      noKartu: '0002481920102',
      kategori: 'Perubahan Faskes',
      status: 'BARU',
      createdAt: daysAgo(1, 8),
      deskripsi:
        'Mohon bantuan verifikasi perpindahan Faskes Tingkat 1 dari Puskesmas lama ke Klinik Pratama Sehat Sentosa karena domisili baru.',
    },
    {
      idAduan: 902,
      namaPengadu: 'Budi Santoso Wijaya',
      noKartu: '0002481920103',
      kategori: 'Status Klaim',
      status: 'DIPROSES',
      createdAt: daysAgo(2, 15),
      deskripsi:
        'Menanyakan progres persetujuan klaim tindakan appendektomi di RSUD Dr. Soetomo Surabaya agar jadwal kontrol dapat dikonfirmasi.',
    },
    {
      idAduan: 903,
      namaPengadu: 'Dewi Lestari Anggraini',
      noKartu: '0002481920104',
      kategori: 'Pembayaran Iuran',
      status: 'SELESAI',
      createdAt: daysAgo(5, 11),
      deskripsi:
        'Pembayaran virtual account sempat tertunda sinkronisasi, mohon pengecekan status lunas untuk periode bulan ini.',
    },
    {
      idAduan: 904,
      namaPengadu: 'Rizky Ramadhan',
      noKartu: '0002481920107',
      kategori: 'Aktivasi Kepesertaan',
      status: 'BARU',
      createdAt: daysAgo(3, 14),
      deskripsi:
        'Kartu BPJS berstatus nonaktif setelah pindah kerja, mengajukan aktivasi ulang ke segmen PBPU Mandiri Kelas 2.',
    },
    {
      idAduan: 905,
      namaPengadu: 'Maya Indah Sari',
      noKartu: '0002481920110',
      kategori: 'Pelayanan Faskes',
      status: 'DIPROSES',
      createdAt: daysAgo(4, 9),
      deskripsi:
        'Antrean poli penyakit dalam membutuhkan sinkronisasi rujukan berjenjang di aplikasi Mobile JKN.',
    },
    {
      idAduan: 906,
      namaPengadu: 'Ahmad Fauzi Pratama',
      noKartu: '0002481920101',
      kategori: 'Pembaruan Data KTP',
      status: 'SELESAI',
      createdAt: daysAgo(9, 13),
      deskripsi:
        'Pembaruan alamat domisili sesuai KTP elektronik terbaru untuk kesesuaian data kepesertaan.',
    },
  ];

  const loginActivities = [
    {
      id: 1,
      loginTime: daysAgo(0, 9),
      ipAddress: '103.47.132.18',
      device: 'Desktop Windows 11',
      browser: 'Chrome 131',
      status: 'BERHASIL',
    },
    {
      id: 2,
      loginTime: daysAgo(1, 14),
      ipAddress: '103.47.132.18',
      device: 'Desktop Windows 11',
      browser: 'Chrome 131',
      status: 'BERHASIL',
    },
    {
      id: 3,
      loginTime: daysAgo(2, 21),
      ipAddress: '182.253.88.41',
      device: 'Laptop macOS',
      browser: 'Safari 18',
      status: 'GAGAL',
    },
    {
      id: 4,
      loginTime: daysAgo(3, 8),
      ipAddress: '103.47.132.18',
      device: 'Desktop Windows 11',
      browser: 'Edge 131',
      status: 'BERHASIL',
    },
    {
      id: 5,
      loginTime: daysAgo(5, 10),
      ipAddress: '114.124.210.77',
      device: 'Android Tablet',
      browser: 'Chrome Mobile',
      status: 'BERHASIL',
    },
  ];

  return {
    peserta,
    faskes,
    klaim,
    pembayaran,
    aduan,
    loginActivities,
  };
};

const seedDemoAuditLogsIfEmpty = () => {
  try {
    const existing = JSON.parse(localStorage.getItem('audit_logs') || '[]');
    if (Array.isArray(existing) && existing.length > 0) return;
    const sampleLogs = [
      {
        id: 'audit_demo_1',
        timestamp: daysAgo(0, 9),
        user: { username: 'admin_portofolio', role: 'ADMIN' },
        action: 'LOGIN_SUCCESS',
        details: { mode: 'portfolio_demo', source: 'quick_access' },
        ip: '103.47.132.18',
        userAgent: navigator.userAgent,
        sessionId: sessionStorage.getItem('session_id') || 'demo_session',
      },
      {
        id: 'audit_demo_2',
        timestamp: daysAgo(0, 10),
        user: { username: 'admin_portofolio', role: 'ADMIN' },
        action: 'APPROVE_KLAIM',
        details: { idKlaim: 501, faskes: 'RSUPN Dr. Cipto Mangunkusumo' },
        ip: '103.47.132.18',
        userAgent: navigator.userAgent,
        sessionId: 'demo_session',
      },
      {
        id: 'audit_demo_3',
        timestamp: daysAgo(1, 14),
        user: { username: 'admin_portofolio', role: 'ADMIN' },
        action: 'VIEW_PESERTA',
        details: { tab: 'peserta' },
        ip: '103.47.132.18',
        userAgent: navigator.userAgent,
        sessionId: 'demo_session',
      },
      {
        id: 'audit_demo_4',
        timestamp: daysAgo(2, 21),
        user: { username: 'petugas_cabang', role: 'USER' },
        action: 'LOGIN_FAILED',
        details: { attempts: 2, reason: 'Password tidak sesuai' },
        ip: '182.253.88.41',
        userAgent: navigator.userAgent,
        sessionId: 'N/A',
      },
    ];
    localStorage.setItem('audit_logs', JSON.stringify(sampleLogs));
  } catch {
    // Abaikan jika storage penuh/tidak tersedia
  }
};

export const isDemoMode = () => localStorage.getItem(DEMO_MODE_KEY) === 'true';

export const hasDemoQueryParam = () => {
  const params = new URLSearchParams(window.location.search);
  const demoFlag = params.get('demo') || params.get('portfolio');
  return demoFlag === '1' || demoFlag === 'true';
};

export const getRequestedTab = () => {
  const params = new URLSearchParams(window.location.search);
  const tab = (params.get('tab') || '').toLowerCase();
  return VALID_TABS.includes(tab) ? tab : null;
};

export const getDemoDataset = () => {
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.peserta)) {
        return parsed;
      }
    }
  } catch {
    // Fallback ke dataset awal jika JSON korup
  }
  const initial = createInitialDataset();
  saveDemoDataset(initial);
  return initial;
};

export const saveDemoDataset = (dataset) => {
  localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(dataset));
  return dataset;
};

export const resetDemoData = () => {
  const fresh = createInitialDataset();
  saveDemoDataset(fresh);
  return fresh;
};

export const enableDemoMode = () => {
  const demoUser = {
    id: 1,
    username: 'admin_portofolio',
    role: 'ADMIN',
    isDemo: true,
  };
  localStorage.setItem(DEMO_MODE_KEY, 'true');
  localStorage.setItem('bpjs_authenticated', 'true');
  localStorage.setItem('bpjs_user', JSON.stringify(demoUser));
  localStorage.setItem('bpjs_token', DEMO_TOKEN);
  if (!sessionStorage.getItem('session_id')) {
    sessionStorage.setItem('session_id', `demo_${Date.now()}`);
  }
  getDemoDataset();
  seedDemoAuditLogsIfEmpty();
  return demoUser;
};

export const disableDemoMode = () => {
  localStorage.removeItem(DEMO_MODE_KEY);
  localStorage.removeItem('bpjs_authenticated');
  localStorage.removeItem('bpjs_user');
  localStorage.removeItem('bpjs_token');
  sessionStorage.clear();
};

export const getDemoById = (resource, id) => {
  const data = getDemoDataset();
  const numId = Number(id);
  switch (resource) {
    case 'peserta': {
      const item = data.peserta.find((p) => Number(p.idBpjs) === numId);
      return item
        ? { success: true, data: item }
        : { success: false, message: 'Data peserta demo tidak ditemukan.' };
    }
    case 'klaim': {
      const item = data.klaim.find((k) => Number(k.idKlaim) === numId);
      return item
        ? { success: true, data: item }
        : { success: false, message: 'Data klaim demo tidak ditemukan.' };
    }
    case 'pembayaran': {
      const item = data.pembayaran.find((p) => Number(p.idPembayaran) === numId);
      return item
        ? { success: true, data: item }
        : { success: false, message: 'Data pembayaran demo tidak ditemukan.' };
    }
    case 'faskes': {
      const item = data.faskes.find((f) => Number(f.idFaskes ?? f.id) === numId);
      return item
        ? { success: true, data: item }
        : { success: false, message: 'Data faskes demo tidak ditemukan.' };
    }
    case 'aduan': {
      const item = data.aduan.find((a) => Number(a.idAduan) === numId);
      return item
        ? { success: true, data: item }
        : { success: false, message: 'Data aduan demo tidak ditemukan.' };
    }
    default:
      return { success: false, message: 'Resource demo tidak dikenal.' };
  }
};

export const mutateDemoPesertaStatus = (id, statusPeserta) => {
  const data = getDemoDataset();
  data.peserta = data.peserta.map((p) =>
    Number(p.idBpjs) === Number(id) ? { ...p, statusPeserta } : p
  );
  saveDemoDataset(data);
};

export const mutateDemoFaskesStatus = (id, status) => {
  const data = getDemoDataset();
  data.faskes = data.faskes.map((f) =>
    Number(f.idFaskes ?? f.id) === Number(id) ? { ...f, status } : f
  );
  saveDemoDataset(data);
};

export const mutateDemoAduanStatus = (id, status) => {
  const data = getDemoDataset();
  data.aduan = data.aduan.map((a) =>
    Number(a.idAduan) === Number(id) ? { ...a, status } : a
  );
  saveDemoDataset(data);
};

export const mutateDemoKlaimStatus = (id, approve) => {
  const data = getDemoDataset();
  let updated = false;
  data.klaim = data.klaim.map((k) => {
    if (Number(k.idKlaim) !== Number(id)) return k;
    updated = true;
    return {
      ...k,
      status: approve ? 'DISETUJUI' : 'DITOLAK',
      biayaDisetujui: approve ? k.biayaDiajukan : 0,
    };
  });
  saveDemoDataset(data);
  return updated;
};
