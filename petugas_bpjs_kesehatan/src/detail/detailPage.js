import {
  appUrl,
  enableDemoMode,
  getApiBaseUrl,
  getDemoById,
  hasDemoQueryParam,
  isDemoMode,
} from '../utils/demoService';

const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value || '-';
  }
};

const showAlert = (alertBox, message, type) => {
  if (!alertBox) return;
  alertBox.innerHTML = '';
  const div = document.createElement('div');
  div.className = `alert ${type === 'error' ? 'alert-error' : 'alert-info'}`;
  div.textContent = message;
  alertBox.appendChild(div);
};

const renderStatus = (statusValue, badgeClass) => {
  const badgeContainer = document.getElementById('status-badge');
  const statusText = document.getElementById('status-text');
  const status = (statusValue || '-').toUpperCase();

  if (badgeContainer) {
    badgeContainer.innerHTML = '';
    const span = document.createElement('span');
    span.className = `badge-status ${badgeClass}`;
    span.textContent = status;
    badgeContainer.appendChild(span);
  }

  if (statusText) {
    statusText.innerHTML = '';
    statusText.append('Status: ');
    const span = document.createElement('span');
    span.textContent = status;
    statusText.appendChild(span);
  }
};

const RESOURCE_CONFIG = {
  peserta: {
    endpoint: (id) => `/api/Bpjs/${encodeURIComponent(id)}`,
    notFoundTitle: 'ID Peserta tidak ditemukan',
    notFoundHint: 'Pastikan Anda membuka halaman ini dari tombol Detail pada daftar peserta.',
    loadingText: 'Memuat detail peserta...',
    errorText: 'Gagal mengambil detail peserta dari server.',
    networkErrorText: 'Terjadi kesalahan jaringan saat mengambil detail peserta.',
    render: (x, id) => {
      setText('title-text', `Detail Peserta ${x.ktpKk?.namaLengkap || `#${id}`}`.trim());
      setText('subtitle-text', x.ktpKk?.namaLengkap || 'Informasi lengkap peserta BPJS.');
      setText('field-noBpjs', x.noBpjs || '-');
      setText('field-nama', x.ktpKk?.namaLengkap || '-');
      setText(
        'field-tglLahir',
        x.ktpKk?.tanggalLahir ? new Date(x.ktpKk.tanggalLahir).toLocaleDateString('id-ID') : '-'
      );
      setText('field-faskes', x.faskesUtama || '-');
      setText('field-kelas', x.kelasPerawatan || '-');
      setText('field-nik', x.ktpKk?.nik || '-');
      setText('field-alamat', x.ktpKk?.alamat || '-');

      const st = (x.statusPeserta || '-').toUpperCase();
      const cls =
        st === 'AKTIF' ? 'badge-aktif' : st === 'NONAKTIF' ? 'badge-nonaktif' : 'badge-pending';
      renderStatus(st, cls);
    },
  },
  klaim: {
    endpoint: (id) => `/api/Klaim/${encodeURIComponent(id)}`,
    notFoundTitle: 'ID Klaim tidak ditemukan',
    notFoundHint: 'Pastikan Anda membuka halaman ini dari tombol Detail pada daftar klaim.',
    loadingText: 'Memuat detail klaim...',
    errorText: 'Gagal mengambil detail klaim dari server.',
    networkErrorText: 'Terjadi kesalahan jaringan saat mengambil detail klaim.',
    render: (x, id) => {
      setText('title-text', `Detail Klaim #${x.idKlaim || x.id || id}`);
      setText(
        'subtitle-text',
        x.faskes?.nama ? `Faskes: ${x.faskes.nama}` : 'Detail lengkap klaim BPJS.'
      );
      setText('field-noBpjs', x.bpjs?.noBpjs || '-');
      setText('field-nama', x.bpjs?.ktpKk?.namaLengkap || '-');
      setText('field-faskes', x.faskes?.nama || '-');
      setText(
        'field-tanggal',
        x.tanggalPengajuan ? new Date(x.tanggalPengajuan).toISOString().split('T')[0] : '-'
      );
      setText(
        'field-biayaDiajukan',
        x.biayaDiajukan ? `Rp ${Number(x.biayaDiajukan).toLocaleString('id-ID')}` : '-'
      );
      setText(
        'field-biayaDisetujui',
        x.biayaDisetujui ? `Rp ${Number(x.biayaDisetujui).toLocaleString('id-ID')}` : '-'
      );
      setText('field-diagnosa', x.diagnosis || x.diagnosa || '-');

      const st = (x.status || '-').toUpperCase();
      const cls =
        st === 'DISETUJUI'
          ? 'badge-disetujui'
          : st === 'DITOLAK'
            ? 'badge-ditolak'
            : 'badge-pending';
      renderStatus(st, cls);
    },
  },
  pembayaran: {
    endpoint: (id) => `/api/Pembayaran/${encodeURIComponent(id)}`,
    notFoundTitle: 'ID Pembayaran tidak ditemukan',
    notFoundHint: 'Pastikan Anda membuka halaman ini dari tombol Detail pada daftar pembayaran.',
    loadingText: 'Memuat detail pembayaran...',
    errorText: 'Gagal mengambil detail pembayaran dari server.',
    networkErrorText: 'Terjadi kesalahan jaringan saat mengambil detail pembayaran.',
    render: (x, id) => {
      setText('title-text', `Detail Pembayaran #${x.idPembayaran || x.id || id}`);
      setText(
        'subtitle-text',
        x.bpjs?.ktpKk?.namaLengkap || 'Detail lengkap pembayaran iuran BPJS.'
      );
      setText('field-noBpjs', x.bpjs?.noBpjs || '-');
      setText('field-nama', x.bpjs?.ktpKk?.namaLengkap || '-');
      setText(
        'field-periode',
        x.bulan && x.tahun ? `${x.bulan}/${x.tahun}` : x.periode || '-'
      );
      setText(
        'field-tanggal',
        x.tanggalBayar ? new Date(x.tanggalBayar).toISOString().split('T')[0] : '-'
      );
      setText(
        'field-jumlah',
        x.jumlah ? `Rp ${Number(x.jumlah).toLocaleString('id-ID')}` : '-'
      );

      const st = (x.statusPembayaran || '-').toUpperCase();
      const cls = st === 'LUNAS' ? 'badge-lunas' : 'badge-belum';
      renderStatus(st, cls);
    },
  },
  faskes: {
    endpoint: (id) => `/api/Faskes/${encodeURIComponent(id)}`,
    notFoundTitle: 'ID Faskes tidak ditemukan',
    notFoundHint: 'Pastikan Anda membuka halaman ini dari tombol Detail pada daftar faskes.',
    loadingText: 'Memuat detail faskes...',
    errorText: 'Gagal mengambil detail faskes dari server.',
    networkErrorText: 'Terjadi kesalahan jaringan saat mengambil detail faskes.',
    render: (x) => {
      setText('title-text', `Detail Faskes ${x.nama || ''}`.trim());
      setText('subtitle-text', 'Informasi lengkap fasilitas kesehatan.');
      setText('field-nama', x.nama || '-');
      setText('field-tipe', x.tipe || '-');
      setText('field-status', x.status || '-');
      setText('field-alamat', x.alamat || '-');

      const st = (x.status || '-').toUpperCase();
      const cls = st === 'AKTIF' ? 'badge-aktif' : 'badge-nonaktif';
      renderStatus(st, cls);
    },
  },
  aduan: {
    endpoint: (id) => `/api/Aduan/${encodeURIComponent(id)}`,
    notFoundTitle: 'ID Aduan tidak ditemukan',
    notFoundHint: 'Pastikan Anda membuka halaman ini dari tombol Detail pada daftar aduan.',
    loadingText: 'Memuat detail aduan...',
    errorText: 'Gagal mengambil detail aduan dari server.',
    networkErrorText: 'Terjadi kesalahan jaringan saat mengambil detail aduan.',
    render: (x, id) => {
      setText('title-text', `Detail Aduan #${x.idAduan || x.id || id}`);
      setText(
        'subtitle-text',
        x.namaPengadu
          ? `Pengadu: ${x.namaPengadu}`
          : 'Detail lengkap aduan peserta BPJS Kesehatan.'
      );
      setText('field-id', x.idAduan || x.id || '-');
      setText('field-nama', x.namaPengadu || '-');
      setText('field-noKartu', x.noKartu || '-');
      setText('field-kategori', x.kategori || '-');
      setText(
        'field-tanggal',
        x.createdAt ? new Date(x.createdAt).toISOString().split('T')[0] : '-'
      );
      setText('field-deskripsi', x.deskripsi || x.isiAduan || 'Tidak ada deskripsi.');

      const st = (x.status || '-').toUpperCase();
      const cls =
        st === 'BARU' ? 'badge-baru' : st === 'DIPROSES' ? 'badge-diproses' : 'badge-selesai';
      renderStatus(st, cls);
    },
  },
};

const initDetailPage = async () => {
  const resource = document.body?.dataset?.resource;
  const config = RESOURCE_CONFIG[resource];
  if (!config) return;

  if (hasDemoQueryParam()) {
    enableDemoMode();
  }

  const demoActive = isDemoMode();
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  const alertBox = document.getElementById('alert-container');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) {
    btnBack.addEventListener('click', () => {
      const demoQuery = demoActive ? 'demo=1&' : '';
      window.location.href = appUrl(`index.html?${demoQuery}tab=${encodeURIComponent(resource)}`);
    });
  }

  if (!id) {
    setText('title-text', config.notFoundTitle);
    setText('subtitle-text', config.notFoundHint);
    showAlert(alertBox, 'Parameter id pada URL tidak ditemukan.', 'error');
    return;
  }

  if (demoActive) {
    const demoResult = getDemoById(resource, id);
    if (!demoResult.success) {
      showAlert(alertBox, demoResult.message, 'error');
      setText('subtitle-text', 'Gagal memuat data demo.');
      return;
    }
    showAlert(alertBox, 'Mode Demo Portofolio aktif — menampilkan data simulasi.', 'info');
    config.render(demoResult.data, id);
    return;
  }

  const token = localStorage.getItem('bpjs_token');
  if (!token) {
    showAlert(alertBox, 'Token login tidak ditemukan. Silakan login kembali.', 'error');
    setText('subtitle-text', 'Sesi login tidak valid.');
    return;
  }

  showAlert(alertBox, config.loadingText, 'info');
  try {
    const res = await fetch(`${getApiBaseUrl()}${config.endpoint(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const payload = await res.json();
    if (alertBox) alertBox.innerHTML = '';

    if (!payload || payload.success === false) {
      showAlert(alertBox, payload?.message || config.errorText, 'error');
      setText('subtitle-text', 'Gagal memuat data.');
      return;
    }

    config.render(payload.data || payload, id);
  } catch {
    showAlert(alertBox, config.networkErrorText, 'error');
    setText('subtitle-text', 'Gagal memuat data.');
  }
};

initDetailPage();
