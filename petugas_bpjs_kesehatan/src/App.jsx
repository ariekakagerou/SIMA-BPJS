import { useState, useEffect, useCallback } from 'react'
import './App.css'
import { useSessionManager, SessionWarningModal } from './utils/SessionManager'
import AuditLogger, { AUDIT_ACTIONS } from './utils/AuditLogger'
import RBAC, { PERMISSIONS } from './utils/RBAC'
import SecurityDashboard from './components/SecurityDashboard'
import {
  GITHUB_REPO_URL,
  appUrl,
  disableDemoMode,
  enableDemoMode,
  formatCompactRupiah,
  getApiBaseUrl,
  getDemoById,
  getDemoDataset,
  getRequestedTab,
  hasDemoQueryParam,
  isDemoMode,
  mutateDemoAduanStatus,
  mutateDemoFaskesStatus,
  mutateDemoKlaimStatus,
  mutateDemoPesertaStatus,
  resetDemoData,
} from './utils/demoService'

const fetchDemoOrApi = async (resourceKey, endpointPath, headers = {}) => {
  if (isDemoMode()) {
    const dataset = getDemoDataset();
    return { success: true, data: dataset[resourceKey] || [] };
  }
  const response = await fetch(`${getApiBaseUrl()}${endpointPath}`, { headers });
  if (response.status === 401) {
    throw new Error('TOKEN_EXPIRED');
  }
  return response.json();
};

function App() {
  const [activeTab, setActiveTab] = useState(() => getRequestedTab() || 'dashboard')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [demoMode, setDemoMode] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)

  // Helper function untuk API calls dengan token validation
  const apiCall = async (resourceKey, endpointPath, options = {}) => {
    if (isDemoMode()) {
      const dataset = getDemoDataset();
      return { success: true, data: dataset[resourceKey] || [] };
    }

    const token = localStorage.getItem('bpjs_token');
    
    // Validasi token
    if (!token || token === 'undefined' || token === 'null') {
      throw new Error('TOKEN_INVALID');
    }
    
    // Merge headers
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    const response = await fetch(`${getApiBaseUrl()}${endpointPath}`, {
      ...options,
      headers
    });
    
    // Handle 401 Unauthorized
    if (response.status === 401) {
      throw new Error('TOKEN_EXPIRED');
    }
    
    return response.json();
  };
  const [pesertaData, setPesertaData] = useState([])
  const [loadingPeserta, setLoadingPeserta] = useState(false)
  const [pesertaError, setPesertaError] = useState("")
  const [dashboardStats, setDashboardStats] = useState({
    totalPeserta: 0,
    totalPembayaran: 0,
    klaimBulanIni: 0,
    faskesAktif: 0
  })
  const [loadingDashboard, setLoadingDashboard] = useState(false)
  const [faskesData, setFaskesData] = useState([])
  const [loadingFaskes, setLoadingFaskes] = useState(false)
  const [faskesError, setFaskesError] = useState("")
  const [aduanData, setAduanData] = useState([])
  const [loadingAduan, setLoadingAduan] = useState(false)
  const [aduanError, setAduanError] = useState("")
  const [klaimCounts, setKlaimCounts] = useState({ pending: 0, approved: 0, denied: 0 })
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredPeserta, setFilteredPeserta] = useState([])
  const [filteredFaskes, setFilteredFaskes] = useState([])
  const [filteredAduan, setFilteredAduan] = useState([])
  const [pembayaranData, setPembayaranData] = useState([])
  const [loadingPembayaran, setLoadingPembayaran] = useState(false)
  const [pembayaranError, setPembayaranError] = useState("")
  const [filteredPembayaran, setFilteredPembayaran] = useState([])
  const [klaimData, setKlaimData] = useState([])
  const [loadingKlaim, setLoadingKlaim] = useState(false)
  const [klaimError, setKlaimError] = useState("")
  const [filteredKlaim, setFilteredKlaim] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [loadingActivities, setLoadingActivities] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [laporanData, setLaporanData] = useState({
    pembayaranBulanan: [],
    statusKlaim: { disetujui: 0, pending: 0, ditolak: 0 },
    trendPeserta: [],
    topFaskes: []
  })
  const [loadingLaporan, setLoadingLaporan] = useState(false)
  const [loginActivities, setLoginActivities] = useState([])
  const [loadingLoginActivities, setLoadingLoginActivities] = useState(false)
  const [selectedPeserta, setSelectedPeserta] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedFaskes, setSelectedFaskes] = useState(null)
  const [showDetailFaskesModal, setShowDetailFaskesModal] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = useCallback(() => {
    // Log logout action
    AuditLogger.log(AUDIT_ACTIONS.LOGOUT, {
      username: user?.username || 'unknown',
      role: user?.role || 'unknown'
    });
    
    disableDemoMode();
    window.location.href = appUrl('login.html');
  }, [user])

  // Session Management Hook - must be after handleLogout is defined
  const handleLogoutFromSession = useCallback(() => {
    AuditLogger.log(AUDIT_ACTIONS.SESSION_TIMEOUT, {
      username: user?.username || 'unknown'
    });
    handleLogout();
  }, [user, handleLogout]);
  
  const sessionManager = useSessionManager(handleLogoutFromSession);

  // Log tab changes for audit trail
  useEffect(() => {
    if (isAuthenticated && activeTab) {
      const actionMap = {
        'dashboard': AUDIT_ACTIONS.VIEW_PESERTA,
        'peserta': AUDIT_ACTIONS.VIEW_PESERTA,
        'klaim': AUDIT_ACTIONS.VIEW_KLAIM,
        'pembayaran': AUDIT_ACTIONS.VIEW_PEMBAYARAN,
        'faskes': AUDIT_ACTIONS.VIEW_FASKES,
        'laporan': AUDIT_ACTIONS.VIEW_LAPORAN
      };
      
      if (actionMap[activeTab]) {
        AuditLogger.log(actionMap[activeTab], {
          tab: activeTab,
          timestamp: new Date().toISOString()
        });
      }
    }
  }, [activeTab, isAuthenticated]);

  useEffect(() => {
    // Akses cepat portofolio via query param ?demo=1 atau ?portfolio=1
    if (hasDemoQueryParam()) {
      const demoUser = enableDemoMode();
      setDemoMode(true);
      setIsAuthenticated(true);
      setUser(demoUser);
      return;
    }

    // Cek autentikasi JWT + role (harus ADMIN)
    const userStr = localStorage.getItem('bpjs_user');
    let userObj = null;
    try { userObj = JSON.parse(userStr); } catch { /* ignore JSON parse errors */ }
    const token = localStorage.getItem('bpjs_token');

    if (token && userObj && userObj.role === 'ADMIN') {
      setDemoMode(isDemoMode());
      setIsAuthenticated(true);
      setUser(userObj);
    } else {
      disableDemoMode();
      window.location.href = appUrl('login.html');
    }
  }, [])

  useEffect(() => {
    // Fetch data peserta hanya jika tab aktif & sudah login sebagai admin
    if (isAuthenticated && activeTab === 'peserta') {
      setLoadingPeserta(true);
      setPesertaError("");
      
      apiCall('peserta', '/api/Bpjs')
        .then(data => {
          if (data?.success) {
            setPesertaData(data.data || []);
            setFilteredPeserta(data.data || []);
          } else {
            setPesertaError(data?.message || 'Gagal mengambil data peserta dari server');
          }
          setLoadingPeserta(false);
        })
        .catch((error) => {
          console.error('Error fetching peserta:', error);
          
          if (error.message === 'TOKEN_INVALID' || error.message === 'TOKEN_EXPIRED') {
            setPesertaError('⚠️ Sesi login tidak valid atau sudah kadaluarsa. Silakan login ulang.');
            setLoadingPeserta(false);
            setTimeout(() => {
              handleLogout();
            }, 2000);
          } else {
            setPesertaError('❌ Gagal mengambil data peserta dari server. Pastikan backend sudah berjalan.');
            setLoadingPeserta(false);
          }
        });
    }
  }, [isAuthenticated, activeTab, handleLogout, refreshTick])

  useEffect(() => {
    // Fetch data faskes dari API jika tab aktif
    if (isAuthenticated && activeTab === 'faskes') {
      setLoadingFaskes(true);
      setFaskesError("");
      fetchDemoOrApi('faskes', '/api/Faskes', {
        Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
      })
        .then(resp => {
          if (resp?.success) {
            const mapped = (resp.data || []).map((f) => ({
              id: f.idFaskes ?? f.id ?? 0,
              nama: f.nama,
              alamat: f.alamat,
              tipe: f.tipe,
              status: f.status
            }));
            setFaskesData(mapped);
            setFilteredFaskes(mapped);
          } else {
            setFaskesError(resp?.message || 'Gagal mengambil data faskes');
          }
          setLoadingFaskes(false);
        })
        .catch(() => {
          setFaskesError('Gagal mengambil data faskes (network error)');
          setLoadingFaskes(false);
        })
    }
  }, [isAuthenticated, activeTab, refreshTick])

  useEffect(() => {
    // Fetch data aduan dari API jika tab aktif
    if (isAuthenticated && activeTab === 'aduan') {
      setLoadingAduan(true);
      setAduanError("");
      fetchDemoOrApi('aduan', '/api/Aduan', {
        Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
      })
        .then(resp => {
          if (resp?.success) {
            const mapped = (resp.data || []).map((a) => ({
              id: a.idAduan ?? a.id ?? 0,
              nama: a.namaPengadu ?? a.nama ?? '-',
              noKartu: a.noKartu ?? '-',
              kategori: a.kategori ?? '-',
              status: a.status ?? '-',
              tanggal: (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : '-')
            }));
            setAduanData(mapped);
            setFilteredAduan(mapped);
          } else {
            setAduanError(resp?.message || 'Gagal mengambil data aduan');
          }
          setLoadingAduan(false);
        })
        .catch(() => {
          setAduanError('Gagal mengambil data aduan (network error)');
          setLoadingAduan(false);
        })
    }
  }, [isAuthenticated, activeTab, refreshTick])

  useEffect(() => {
    // Fetch data pembayaran dari API jika tab aktif
    if (isAuthenticated && activeTab === 'pembayaran') {
      setLoadingPembayaran(true);
      setPembayaranError("");
      
      apiCall('pembayaran', '/api/Pembayaran')
        .then(data => {
          if (data?.success) {
            const mapped = (data.data || []).map((p) => ({
              id: p.idPembayaran ?? 0,
              idPeserta: p.idBpjs ?? '-',
              noBpjs: p.bpjs?.noBpjs ?? '-',
              namaPeserta: p.bpjs?.ktpKk?.namaLengkap ?? '-',
              tanggal: (p.tanggalBayar ? new Date(p.tanggalBayar).toISOString().split('T')[0] : '-'),
              periode: `${p.bulan ?? '-'}/${p.tahun ?? '-'}`,
              jumlah: p.jumlah ?? 0,
              statusPembayaran: p.statusPembayaran ?? '-'
            }));
            setPembayaranData(mapped);
            setFilteredPembayaran(mapped);
          } else {
            setPembayaranError(data?.message || 'Gagal mengambil data pembayaran');
          }
          setLoadingPembayaran(false);
        })
        .catch((error) => {
          console.error('Error fetching pembayaran:', error);
          
          if (error.message === 'TOKEN_INVALID' || error.message === 'TOKEN_EXPIRED') {
            setPembayaranError('⚠️ Sesi login tidak valid atau sudah kadaluarsa. Silakan login ulang.');
            setLoadingPembayaran(false);
            setTimeout(() => {
              handleLogout();
            }, 2000);
          } else {
            setPembayaranError('❌ Gagal mengambil data pembayaran dari server. Pastikan backend sudah berjalan.');
            setLoadingPembayaran(false);
          }
        })
    }
  }, [isAuthenticated, activeTab, handleLogout, refreshTick])

  useEffect(() => {
    // Fetch login activities saat tab pengaturan dibuka
    if (isAuthenticated && activeTab === 'pengaturan') {
      setLoadingLoginActivities(true);
      fetchDemoOrApi('loginActivities', '/api/LoginActivity/my-activities?limit=10', {
        Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
      })
        .then(data => {
          if (data?.success) {
            setLoginActivities(data.data || []);
          }
          setLoadingLoginActivities(false);
        })
        .catch(() => {
          setLoadingLoginActivities(false);
        });
    }
  }, [isAuthenticated, activeTab, refreshTick]);

  useEffect(() => {
    // Fetch statistik dashboard saat tab dashboard dibuka
    if (isAuthenticated && activeTab === 'dashboard') {
      setLoadingDashboard(true);
      setLoadingActivities(true);
      const headers = { Authorization: `Bearer ${localStorage.getItem('bpjs_token')}` };
      Promise.all([
        fetchDemoOrApi('peserta', '/api/Bpjs', headers).catch(() => null),
        fetchDemoOrApi('pembayaran', '/api/Pembayaran', headers).catch(() => null),
        fetchDemoOrApi('klaim', '/api/Klaim', headers).catch(() => null),
        fetchDemoOrApi('faskes', '/api/Faskes', headers).catch(() => null),
        fetchDemoOrApi('aduan', '/api/Aduan', headers).catch(() => null),
      ]).then(([pesertaResp, pembayaranResp, klaimResp, faskesResp, aduanResp]) => {
        const totalPeserta = pesertaResp?.success ? (pesertaResp.data || []).length : 0;
        const totalPembayaran = pembayaranResp?.success ? (pembayaranResp.data || []).reduce((sum, p) => sum + (p.jumlah || 0), 0) : 0;
        const now = new Date();
        const klaimData = klaimResp?.success ? (klaimResp.data || []) : [];
        const klaimBulanIni = klaimData.filter(k => {
          const t = k.tanggalPengajuan ? new Date(k.tanggalPengajuan) : null;
          return k.status?.toUpperCase() === 'DISETUJUI' && t && t.getMonth() === now.getMonth() && t.getFullYear() === now.getFullYear();
        }).length;
        const faskesAktif = faskesResp?.success ? (faskesResp.data || []).filter(f => f.status?.toUpperCase() === 'AKTIF').length : 0;
        setDashboardStats({ totalPeserta, totalPembayaran, klaimBulanIni, faskesAktif });
        
        // Buat aktivitas terbaru dari berbagai sumber
        const activities = [];
        
        // Peserta baru (5 terbaru)
        if (pesertaResp?.success) {
          (pesertaResp.data || [])
            .sort((a, b) => new Date(b.tanggalDaftar || 0) - new Date(a.tanggalDaftar || 0))
            .slice(0, 5)
            .forEach(p => {
              activities.push({
                icon: '👤',
                message: `Peserta baru terdaftar: ${p.ktpKk?.namaLengkap || 'Unknown'}`,
                time: p.tanggalDaftar || new Date(),
                type: 'peserta'
              });
            });
        }
        
        // Klaim baru (5 terbaru)
        if (klaimResp?.success) {
          (klaimResp.data || [])
            .sort((a, b) => new Date(b.tanggalPengajuan || 0) - new Date(a.tanggalPengajuan || 0))
            .slice(0, 5)
            .forEach(k => {
              activities.push({
                icon: '📋',
                message: `Klaim baru dari ${k.faskes?.nama || 'Faskes'} - ${k.bpjs?.ktpKk?.namaLengkap || 'Peserta'}`,
                time: k.tanggalPengajuan || new Date(),
                type: 'klaim'
              });
            });
        }
        
        // Pembayaran terbaru (5 terbaru)
        if (pembayaranResp?.success) {
          (pembayaranResp.data || [])
            .sort((a, b) => new Date(b.tanggalBayar || 0) - new Date(a.tanggalBayar || 0))
            .slice(0, 5)
            .forEach(p => {
              activities.push({
                icon: '💰',
                message: `Pembayaran iuran ${p.bpjs?.ktpKk?.namaLengkap || 'Peserta'} - Rp ${(p.jumlah || 0).toLocaleString('id-ID')}`,
                time: p.tanggalBayar || new Date(),
                type: 'pembayaran'
              });
            });
        }
        
        // Aduan baru (3 terbaru)
        if (aduanResp?.success) {
          (aduanResp.data || [])
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
            .slice(0, 3)
            .forEach(a => {
              activities.push({
                icon: '📞',
                message: `Aduan baru: ${a.kategori || 'Kategori tidak diketahui'} - ${a.namaPengadu || 'Unknown'}`,
                time: a.createdAt || new Date(),
                type: 'aduan'
              });
            });
        }
        
        // Urutkan semua aktivitas berdasarkan waktu (terbaru dulu) dan ambil 10 teratas
        const sortedActivities = activities
          .sort((a, b) => new Date(b.time) - new Date(a.time))
          .slice(0, 10)
          .map(act => ({
            ...act,
            timeAgo: getTimeAgo(new Date(act.time))
          }));
        
        setRecentActivities(sortedActivities);
        setLoadingActivities(false);
        setLoadingDashboard(false);
      }).catch(() => {
        setLoadingDashboard(false);
        setLoadingActivities(false);
      });
    }
  }, [isAuthenticated, activeTab, refreshTick])
  
  // Helper function untuk format waktu relatif
  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return `${seconds} detik yang lalu`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} menit yang lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam yang lalu`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} hari yang lalu`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} minggu yang lalu`;
    const months = Math.floor(days / 30);
    return `${months} bulan yang lalu`;
  }

  useEffect(() => {
    // Fetch data klaim saat tab klaim dibuka
    if (isAuthenticated && activeTab === 'klaim') {
      setLoadingKlaim(true);
      setKlaimError("");
      const headers = { Authorization: `Bearer ${localStorage.getItem('bpjs_token')}` };
      fetchDemoOrApi('klaim', '/api/Klaim', headers)
        .then(resp => {
          if (resp?.success) {
            const data = resp.data || [];
            // Set counts
            setKlaimCounts({
              pending: data.filter(k => k.status?.toUpperCase() === 'PENDING').length,
              approved: data.filter(k => k.status?.toUpperCase() === 'DISETUJUI').length,
              denied: data.filter(k => k.status?.toUpperCase() === 'DITOLAK').length,
            });
            // Map data untuk tabel - sesuaikan dengan model backend
            const mapped = data.map((k) => ({
              id: k.idKlaim ?? 0,
              noBpjs: k.bpjs?.noBpjs ?? '-',
              namaPeserta: k.bpjs?.ktpKk?.namaLengkap ?? '-',
              faskes: k.faskes?.nama ?? '-',
              diagnosa: k.diagnosis ?? '-',
              biaya: k.status?.toUpperCase() === 'DISETUJUI' ? (k.biayaDisetujui ?? k.biayaDiajukan ?? 0) : (k.biayaDiajukan ?? 0),
              tanggalPengajuan: (k.tanggalPengajuan ? new Date(k.tanggalPengajuan).toISOString().split('T')[0] : '-'),
              status: k.status ?? 'PENDING'
            }));
            setKlaimData(mapped);
            setFilteredKlaim(mapped);
          } else {
            setKlaimError(resp?.message || 'Gagal mengambil data klaim');
          }
          setLoadingKlaim(false);
        })
        .catch(() => {
          setKlaimError('Gagal mengambil data klaim (network error)');
          setLoadingKlaim(false);
        })
    }
  }, [isAuthenticated, activeTab, refreshTick])

  // Fetch dan proses data untuk laporan/grafik
  useEffect(() => {
    if (isAuthenticated && activeTab === 'laporan') {
      setLoadingLaporan(true);
      const headers = { Authorization: `Bearer ${localStorage.getItem('bpjs_token')}` };
      
      Promise.all([
        fetchDemoOrApi('pembayaran', '/api/Pembayaran', headers).catch(() => null),
        fetchDemoOrApi('klaim', '/api/Klaim', headers).catch(() => null),
        fetchDemoOrApi('peserta', '/api/Bpjs', headers).catch(() => null),
      ]).then(([pembayaranResp, klaimResp, pesertaResp]) => {
        
        // 1. Proses Pembayaran Bulanan (6 bulan terakhir)
        const pembayaranBulanan = [];
        if (pembayaranResp?.success) {
          const now = new Date();
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
          
          for (let i = 5; i >= 0; i--) {
            const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const month = targetDate.getMonth();
            const year = targetDate.getFullYear();
            
            const total = (pembayaranResp.data || [])
              .filter(p => {
                const payDate = p.tanggalBayar ? new Date(p.tanggalBayar) : null;
                return payDate && payDate.getMonth() === month && payDate.getFullYear() === year;
              })
              .reduce((sum, p) => sum + (p.jumlah || 0), 0);
            
            pembayaranBulanan.push({
              month: monthNames[month],
              value: total,
              amount: total >= 1000000000 ? `${(total / 1000000000).toFixed(1)}B` : `${(total / 1000000).toFixed(0)}M`
            });
          }
        }
        
        // 2. Proses Status Klaim
        let statusKlaim = { disetujui: 0, pending: 0, ditolak: 0 };
        if (klaimResp?.success) {
          const data = klaimResp.data || [];
          statusKlaim = {
            disetujui: data.filter(k => k.status?.toUpperCase() === 'DISETUJUI').length,
            pending: data.filter(k => k.status?.toUpperCase() === 'PENDING').length,
            ditolak: data.filter(k => k.status?.toUpperCase() === 'DITOLAK').length,
          };
        }
        
        // 3. Proses Trend Peserta (7 bulan terakhir)
        const trendPeserta = [];
        if (pesertaResp?.success) {
          const now = new Date();
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
          
          for (let i = 6; i >= 0; i--) {
            const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const month = targetDate.getMonth();
            const year = targetDate.getFullYear();
            
            const count = (pesertaResp.data || [])
              .filter(p => {
                const regDate = p.tanggalDaftar ? new Date(p.tanggalDaftar) : null;
                return regDate && regDate.getMonth() === month && regDate.getFullYear() === year;
              }).length;
            
            trendPeserta.push({
              month: monthNames[month],
              count: count
            });
          }
        }
        
        // 4. Proses Top 5 Faskes berdasarkan jumlah klaim
        let topFaskes = [];
        if (klaimResp?.success) {
          const faskesCount = {};
          (klaimResp.data || []).forEach(k => {
            const faskesName = k.faskes?.nama || 'Unknown';
            faskesCount[faskesName] = (faskesCount[faskesName] || 0) + 1;
          });
          
          topFaskes = Object.entries(faskesCount)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
        }
        
        setLaporanData({
          pembayaranBulanan,
          statusKlaim,
          trendPeserta,
          topFaskes
        });
        setLoadingLaporan(false);
      }).catch(() => {
        setLoadingLaporan(false);
      });
    }
  }, [isAuthenticated, activeTab, refreshTick])

  // Handler untuk approve peserta
  const handleApprovePeserta = async (id) => {
    if (!window.confirm('Yakin setujui peserta ini?')) return;
    if (isDemoMode()) {
      mutateDemoPesertaStatus(id, 'AKTIF');
      AuditLogger.log(AUDIT_ACTIONS.UPDATE_PESERTA, { idBpjs: id, status: 'AKTIF', mode: 'portfolio_demo' });
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      await fetch(`${getApiBaseUrl()}/api/Bpjs/${id}/approve`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
      });
    } catch {/* ignore error */}
    setRefreshTick((t) => t + 1);
  };

  const handlePesertaDetail = (id) => {
    if (!id) return;
    window.location.href = appUrl(`detail-peserta.html?id=${encodeURIComponent(id)}`);
  };
  const handleDeactivatePeserta = async (id) => {
    if (!window.confirm('Yakin nonaktifkan peserta ini?')) return;
    if (isDemoMode()) {
      mutateDemoPesertaStatus(id, 'NONAKTIF');
      AuditLogger.log(AUDIT_ACTIONS.UPDATE_PESERTA, { idBpjs: id, status: 'NONAKTIF', mode: 'portfolio_demo' });
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      await fetch(`${getApiBaseUrl()}/api/Bpjs/${id}/deactivate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
      });
    } catch {/* ignore error */}
    setRefreshTick((t) => t + 1);
  };

  // Handler untuk menampilkan detail peserta
  const handleShowDetailPeserta = (peserta) => {
    setSelectedPeserta(peserta);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedPeserta(null);
  };

  // Handler untuk menampilkan detail faskes
  const handleShowDetailFaskes = async (faskes) => {
    if (isDemoMode()) {
      const result = getDemoById('faskes', faskes.id);
      if (result.success) {
        setSelectedFaskes(result.data);
        setShowDetailFaskesModal(true);
      }
      return;
    }
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/Faskes/${faskes.id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setSelectedFaskes(data.data);
        setShowDetailFaskesModal(true);
      }
    } catch (error) {
      console.error('Error fetching faskes detail:', error);
      alert('Gagal mengambil detail faskes');
    }
  };

  const handleCloseDetailFaskesModal = () => {
    setShowDetailFaskesModal(false);
    setSelectedFaskes(null);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  // Search handlers
  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
    
    if (activeTab === 'peserta') {
      const filtered = pesertaData.filter(peserta => 
        peserta.noBpjs?.toLowerCase().includes(query.toLowerCase()) ||
        peserta.ktpKk?.namaLengkap?.toLowerCase().includes(query.toLowerCase()) ||
        peserta.faskesUtama?.toLowerCase().includes(query.toLowerCase()) ||
        peserta.kelasPerawatan?.toLowerCase().includes(query.toLowerCase()) ||
        peserta.statusPeserta?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredPeserta(filtered);
    } else if (activeTab === 'faskes') {
      const filtered = faskesData.filter(faskes => 
        faskes.nama?.toLowerCase().includes(query.toLowerCase()) ||
        faskes.alamat?.toLowerCase().includes(query.toLowerCase()) ||
        faskes.tipe?.toLowerCase().includes(query.toLowerCase()) ||
        faskes.status?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredFaskes(filtered);
    } else if (activeTab === 'aduan') {
      const filtered = aduanData.filter(aduan => 
        aduan.nama?.toLowerCase().includes(query.toLowerCase()) ||
        aduan.noKartu?.toLowerCase().includes(query.toLowerCase()) ||
        aduan.kategori?.toLowerCase().includes(query.toLowerCase()) ||
        aduan.status?.toLowerCase().includes(query.toLowerCase()) ||
        aduan.tanggal?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredAduan(filtered);
    } else if (activeTab === 'pembayaran') {
      const filtered = pembayaranData.filter(pembayaran => 
        pembayaran.noBpjs?.toLowerCase().includes(query.toLowerCase()) ||
        pembayaran.namaPeserta?.toLowerCase().includes(query.toLowerCase()) ||
        pembayaran.tanggal?.toLowerCase().includes(query.toLowerCase()) ||
        pembayaran.periode?.toLowerCase().includes(query.toLowerCase()) ||
        pembayaran.statusPembayaran?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredPembayaran(filtered);
    } else if (activeTab === 'klaim') {
      const filtered = klaimData.filter(klaim => 
        klaim.noBpjs?.toLowerCase().includes(query.toLowerCase()) ||
        klaim.namaPeserta?.toLowerCase().includes(query.toLowerCase()) ||
        klaim.faskes?.toLowerCase().includes(query.toLowerCase()) ||
        klaim.diagnosa?.toLowerCase().includes(query.toLowerCase()) ||
        klaim.status?.toLowerCase().includes(query.toLowerCase()) ||
        klaim.tanggalPengajuan?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredKlaim(filtered);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1); // Reset to first page when clearing search
    if (activeTab === 'peserta') {
      setFilteredPeserta(pesertaData);
    } else if (activeTab === 'faskes') {
      setFilteredFaskes(faskesData);
    } else if (activeTab === 'aduan') {
      setFilteredAduan(aduanData);
    } else if (activeTab === 'pembayaran') {
      setFilteredPembayaran(pembayaranData);
    } else if (activeTab === 'klaim') {
      setFilteredKlaim(klaimData);
    }
  };

  // Reset page when changing tabs
  useEffect(() => {
    setCurrentPage(1);
    setSearchQuery("");
  }, [activeTab]);

  // Actions Faskes/Aduan
  const handleFaskesStatus = async (id, status) => {
    if (isDemoMode()) {
      mutateDemoFaskesStatus(id, status);
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      await fetch(`${getApiBaseUrl()}/api/Faskes/${id}/status?status=${encodeURIComponent(status)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
      });
    } catch (err) {
      console.error('Gagal mengubah status faskes:', err);
    }
    setRefreshTick((t) => t + 1);
  };

  const handleAduanStatus = async (id, status) => {
    if (isDemoMode()) {
      mutateDemoAduanStatus(id, status);
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      await fetch(`${getApiBaseUrl()}/api/Aduan/${id}/status?status=${encodeURIComponent(status)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
      });
    } catch (err) {
      console.error('Gagal mengubah status aduan:', err);
    }
    setRefreshTick((t) => t + 1);
  };

  const handleAduanDetail = (id) => {
    if (!id) return;
    window.location.href = appUrl(`detail-aduan.html?id=${encodeURIComponent(id)}`);
  };

  const handleKlaimDetail = (id) => {
    if (!id) return;
    window.location.href = appUrl(`detail-klaim.html?id=${encodeURIComponent(id)}`);
  };

  const handlePembayaranDetail = (id) => {
    if (!id) return;
    window.location.href = appUrl(`detail-pembayaran.html?id=${encodeURIComponent(id)}`);
  };

  const handleFaskesDetail = (id) => {
    if (!id) return;
    window.location.href = appUrl(`detail-faskes.html?id=${encodeURIComponent(id)}`);
  };

  const handleKlaimApprove = async (id) => {
    if (!window.confirm('Yakin setujui klaim ini?')) return;
    if (isDemoMode()) {
      mutateDemoKlaimStatus(id, true);
      AuditLogger.log(AUDIT_ACTIONS.APPROVE_KLAIM, { idKlaim: id, mode: 'portfolio_demo' });
      alert('Klaim berhasil disetujui (Mode Demo)');
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/Klaim/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
        body: JSON.stringify(null) // biayaDisetujui optional, null untuk approve penuh
      });
      const result = await response.json();
      if (result.success) {
        AuditLogger.log(AUDIT_ACTIONS.APPROVE_KLAIM, { idKlaim: id });
        alert('Klaim berhasil disetujui');
      } else {
        alert(result.message || 'Gagal menyetujui klaim');
      }
    } catch (err) {
      console.error('Gagal menyetujui klaim:', err);
      alert('Gagal menyetujui klaim');
    }
    setRefreshTick((t) => t + 1);
  };

  const handleKlaimReject = async (id) => {
    if (!window.confirm('Yakin tolak klaim ini?')) return;
    if (isDemoMode()) {
      mutateDemoKlaimStatus(id, false);
      AuditLogger.log(AUDIT_ACTIONS.REJECT_KLAIM, { idKlaim: id, mode: 'portfolio_demo' });
      alert('Klaim berhasil ditolak (Mode Demo)');
      setRefreshTick((t) => t + 1);
      return;
    }
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/Klaim/${id}/deny`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
        body: JSON.stringify('Ditolak oleh admin')
      });
      const result = await response.json();
      if (result.success) {
        AuditLogger.log(AUDIT_ACTIONS.REJECT_KLAIM, { idKlaim: id });
        alert('Klaim berhasil ditolak');
      } else {
        alert(result.message || 'Gagal menolak klaim');
      }
    } catch (err) {
      console.error('Gagal menolak klaim:', err);
      alert('Gagal menolak klaim');
    }
    setRefreshTick((t) => t + 1);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const form = e.target;
    const oldPassword = form.oldPassword.value;
    const newPassword = form.newPassword.value;
    const confirmPassword = form.confirmPassword.value;

    if (!oldPassword || !newPassword || !confirmPassword) {
      alert('Semua field harus diisi');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Password baru dan konfirmasi tidak cocok');
      return;
    }

    if (newPassword.length < 6) {
      alert('Password baru harus minimal 6 karakter');
      return;
    }

    if (isDemoMode()) {
      AuditLogger.log(AUDIT_ACTIONS.PASSWORD_CHANGE, {
        username: user?.username || 'admin_portofolio',
        mode: 'portfolio_demo',
      });
      alert('Simulasi ubah password berhasil (Mode Demo Portofolio)');
      form.reset();
      return;
    }

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/User/${user.id}/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('bpjs_token')}`,
        },
        body: JSON.stringify({
          currentPassword: oldPassword,
          newPassword: newPassword
        })
      });
      const result = await response.json();
      if (result.success) {
        AuditLogger.log(AUDIT_ACTIONS.PASSWORD_CHANGE, { username: user?.username });
        alert('Password berhasil diubah');
        form.reset();
      } else {
        alert(result.message || 'Gagal mengubah password');
      }
    } catch (err) {
      console.error('Gagal mengubah password:', err);
      alert('Gagal mengubah password');
    }
  };

  const handleResetDemoData = () => {
    resetDemoData();
    setSearchQuery('');
    setCurrentPage(1);
    setRefreshTick((t) => t + 1);
  };

  if (!isAuthenticated) { // fallback loading
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)'
      }}>
        <div style={{ 
          color: 'white', 
          textAlign: 'center',
          padding: '2rem',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          backdropFilter: 'blur(10px)'
        }}>
          <h2>Memverifikasi autentikasi...</h2>
          <p>Mohon tunggu sebentar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <img 
            src="https://web.bpjs-kesehatan.go.id/assets/images/logo-color.svg" 
            alt="BPJS Kesehatan Logo"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="logo-fallback" style={{display: 'none'}}>
            <h2>BPJS Kesehatan</h2>
            <span>Dashboard Petugas</span>
          </div>
        </div>
        <div className="header-right">
          <div className="user-info">
            {demoMode && <span className="demo-header-pill">DEMO PORTOFOLIO</span>}
            <span>Petugas: {user?.username || 'Admin'}</span>
            <button className="logout-btn" onClick={handleLogout}>{demoMode ? 'Keluar Demo' : 'Logout'}</button>
          </div>
          <button
            className={"mobile-menu-btn" + (isMobileMenuOpen ? " active" : "")}
            type="button"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
          >
            <span className="menu-line" />
            <span className="menu-line" />
            <span className="menu-line" />
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Sidebar */}
        <aside className={`sidebar ${isMobileMenuOpen ? 'sidebar-open' : ''}`}>
          <nav className="nav-menu">
            <ul>
              <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => handleTabChange('dashboard')}>
                <span className="icon">📊</span>
                Dashboard
              </li>
              <li className={activeTab === 'peserta' ? 'active' : ''} onClick={() => handleTabChange('peserta')}>
                <span className="icon">👥</span>
                Data Peserta
              </li>
              <li className={activeTab === 'klaim' ? 'active' : ''} onClick={() => handleTabChange('klaim')}>
                <span className="icon">📋</span>
                Klaim
              </li>
              <li className={activeTab === 'pembayaran' ? 'active' : ''} onClick={() => handleTabChange('pembayaran')}>
                <span className="icon">💳</span>
                Pembayaran
              </li>
              <li className={activeTab === 'faskes' ? 'active' : ''} onClick={() => handleTabChange('faskes')}>
                <span className="icon">🏥</span>
                Manajemen Faskes
              </li>
              <li className={activeTab === 'aduan' ? 'active' : ''} onClick={() => handleTabChange('aduan')}>
                <span className="icon">📞</span>
                Layanan Aduan
              </li>
              <li className={activeTab === 'laporan' ? 'active' : ''} onClick={() => handleTabChange('laporan')}>
                <span className="icon">📈</span>
                Laporan
              </li>
              <li className={activeTab === 'pengaturan' ? 'active' : ''} onClick={() => handleTabChange('pengaturan')}>
                <span className="icon">⚙️</span>
                Pengaturan
              </li>
              <li className={activeTab === 'security' ? 'active' : ''} onClick={() => handleTabChange('security')}>
                <span className="icon">🔐</span>
                Security Monitor
              </li>
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {demoMode && (
            <div className="portfolio-demo-banner">
              <div className="portfolio-demo-banner-info">
                <div className="portfolio-demo-banner-title">
                  🎯 Mode Demo Portofolio Aktif
                </div>
                <div className="portfolio-demo-banner-sub">
                  Menampilkan data simulasi interaktif tanpa backend .NET/MySQL. Semua fitur filter, approval, grafik & audit log dapat langsung diuji.
                </div>
              </div>
              <div className="portfolio-demo-banner-actions">
                <button type="button" className="demo-banner-btn primary" onClick={handleResetDemoData}>
                  🔄 Reset Data Demo
                </button>
                <a className="demo-banner-btn" href={GITHUB_REPO_URL} target="_blank" rel="noreferrer">
                  📦 GitHub Repo
                </a>
                <button type="button" className="demo-banner-btn danger" onClick={handleLogout}>
                  🚪 Keluar Demo
                </button>
              </div>
            </div>
          )}
          {activeTab === 'dashboard' && (
            <div className="dashboard-tab">
              <h1>Dashboard BPJS Kesehatan</h1>
              
              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <h3>Total Peserta</h3>
                    <p className="stat-number">
                      {loadingDashboard ? 'Loading...' : dashboardStats.totalPeserta.toLocaleString()}
                    </p>
                    <span className="stat-change positive">+5.2%</span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">📋</div>
                  <div className="stat-content">
                    <h3>Klaim Bulan Ini</h3>
                    <p className="stat-number">
                      {loadingDashboard ? 'Loading...' : dashboardStats.klaimBulanIni.toLocaleString()}
                    </p>
                    <span className="stat-change positive">+12.3%</span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-content">
                    <h3>Total Pembayaran</h3>
                    <p className="stat-number">
                      {loadingDashboard ? 'Loading...' : formatCompactRupiah(dashboardStats.totalPembayaran)}
                    </p>
                    <span className="stat-change positive">+8.7%</span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">🏥</div>
                  <div className="stat-content">
                    <h3>Faskes Aktif</h3>
                    <p className="stat-number">
                      {loadingDashboard ? 'Loading...' : dashboardStats.faskesAktif.toLocaleString()}
                    </p>
                    <span className="stat-change positive">+2.1%</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <h2>Aksi Cepat</h2>
                <div className="action-buttons">
                  <button className="action-btn" onClick={() => setActiveTab('peserta')}>
                    <span className="btn-icon">➕</span>
                    Tambah Peserta
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('peserta')}>
                    <span className="btn-icon">🔍</span>
                    Cari Peserta
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('klaim')}>
                    <span className="btn-icon">📝</span>
                    Input Klaim
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('laporan')}>
                    <span className="btn-icon">📊</span>
                    Generate Laporan
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="recent-activity">
                <h2>Aktivitas Terbaru</h2>
                {loadingActivities ? (
                  <div style={{textAlign: 'center', padding: '20px'}}>Loading aktivitas...</div>
                ) : (
                  <div className="activity-list">
                    {recentActivities.length > 0 ? (
                      recentActivities.map((activity, index) => (
                        <div className="activity-item" key={index}>
                          <div className="activity-icon">{activity.icon}</div>
                          <div className="activity-content">
                            <p>{activity.message}</p>
                            <span className="activity-time">{activity.timeAgo}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{textAlign: 'center', padding: '20px', color: '#666'}}>
                        Belum ada aktivitas terbaru
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'peserta' && (
            <div className="peserta-tab">
              <h1>Data Peserta</h1>
              <div className="search-section">
                <input 
                  type="text" 
                  placeholder="Cari peserta..." 
                  className="search-input" 
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button className="search-btn" onClick={() => handleSearch(searchQuery)}>Cari</button>
                {searchQuery && (
                  <button className="clear-btn" onClick={clearSearch} style={{marginLeft: '10px', background: '#e74c3c', color: 'white'}}>Clear</button>
                )}
              </div>
              <div className="table-container">
                {loadingPeserta && (
                  <div style={{
                    padding: '40px',
                    textAlign: 'center',
                    fontSize: '16px',
                    color: '#3b82f6'
                  }}>
                    <div style={{marginBottom: '15px', fontSize: '48px'}}>⏳</div>
                    Loading data peserta...
                  </div>
                )}
                {pesertaError && (
                  <div style={{
                    padding: '30px',
                    margin: '20px 0',
                    backgroundColor: '#fee',
                    border: '2px solid #fcc',
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}>
                    <div style={{fontSize: '48px', marginBottom: '15px'}}>⚠️</div>
                    <div style={{
                      color: '#c00',
                      fontSize: '16px',
                      fontWeight: '600',
                      marginBottom: '15px'
                    }}>
                      {pesertaError}
                    </div>
                    {(pesertaError.includes('login') || pesertaError.includes('token') || pesertaError.includes('sesi')) && (
                      <button
                        onClick={handleLogout}
                        style={{
                          padding: '12px 30px',
                          backgroundColor: '#dc2626',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          marginTop: '10px',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                      >
                        🚪 Logout & Login Ulang
                      </button>
                    )}
                    {pesertaError.includes('backend') && (
                      <div style={{
                        marginTop: '15px',
                        padding: '15px',
                        backgroundColor: '#fff3cd',
                        border: '1px solid #ffc107',
                        borderRadius: '8px',
                        fontSize: '14px',
                        color: '#856404'
                      }}>
                        <strong>💡 Tips:</strong><br/>
                        • Pastikan backend API berjalan di <code>{getApiBaseUrl()}</code><br/>
                        • Cek console/terminal backend untuk error<br/>
                        • Atau aktifkan <button type="button" onClick={() => { enableDemoMode(); setDemoMode(true); setRefreshTick((t) => t + 1); }} style={{background: '#059669', color: 'white', border: 'none', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: '600', marginTop: '6px'}}>Mode Demo Portofolio</button>
                      </div>
                    )}
                  </div>
                )}
                {!loadingPeserta && !pesertaError && (
                  <>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>No. Kartu</th>
                          <th>Nama</th>
                          <th>Tanggal Lahir</th>
                          <th>Faskes Utama</th>
                          <th>Kelas Perawatan</th>
                          <th>Status</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const indexOfLastItem = currentPage * itemsPerPage;
                          const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                          const currentItems = filteredPeserta.slice(indexOfFirstItem, indexOfLastItem);
                          
                          return currentItems.length > 0 ? (
                            currentItems.map((row) => (
                              <tr key={row.idBpjs}>
                                <td>{row.noBpjs}</td>
                                <td>{row.ktpKk?.namaLengkap || '-'}</td>
                                <td>{row.ktpKk?.tanggalLahir ? new Date(row.ktpKk.tanggalLahir).toLocaleDateString() : '-'}</td>
                                <td>{row.faskesUtama}</td>
                                <td>{row.kelasPerawatan}</td>
                                <td><span className={`status ${row.statusPeserta?.toUpperCase() === 'AKTIF' ? 'active' : row.statusPeserta?.toUpperCase() === 'NONAKTIF' ? 'inactive' : 'pending'}`}>{row.statusPeserta}</span></td>
                                <td>
                                  {row.statusPeserta?.toUpperCase() === 'PENDING' && (
                                    <button className="btn-small" style={{background:'#11a065',color:'#fff'}} onClick={()=>handleApprovePeserta(row.idBpjs)}>Approve</button>
                                  )}
                                  {row.statusPeserta?.toUpperCase() === 'AKTIF' && (
                                    <button className="btn-small" style={{background:'#e56613', color:'#fff'}} onClick={()=>handleDeactivatePeserta(row.idBpjs)}>Deactivate</button>
                                  )}
                                  <button className="btn-small">Edit</button>
                                  <button className="btn-small" style={{background:'#3b82f6',color:'#fff'}} onClick={() => handlePesertaDetail(row.idBpjs)}>Detail</button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={7} style={{textAlign:'center'}}>
                              {searchQuery ? `Tidak ada data peserta yang cocok dengan "${searchQuery}"` : 'Data peserta tidak ditemukan'}
                            </td></tr>
                          );
                        })()}
                      </tbody>
                    </table>
                    
                    {/* Pagination Controls */}
                    {filteredPeserta.length > 0 && (
                      <div className="pagination-container">
                        <div className="pagination-info">
                          Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredPeserta.length)} - {Math.min(currentPage * itemsPerPage, filteredPeserta.length)} dari {filteredPeserta.length} data
                        </div>
                        <div className="pagination-controls">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="pagination-btn"
                          >
                            ← Sebelumnya
                          </button>
                          
                          <div className="pagination-numbers">
                            {(() => {
                              const totalPages = Math.ceil(filteredPeserta.length / itemsPerPage);
                              const pageNumbers = [];
                              const maxVisible = 5;
                              
                              let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                              let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                              
                              if (endPage - startPage < maxVisible - 1) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                              }
                              
                              for (let i = startPage; i <= endPage; i++) {
                                pageNumbers.push(i);
                              }
                              
                              return pageNumbers.map(number => (
                                <button
                                  key={number}
                                  onClick={() => setCurrentPage(number)}
                                  className={`page-number-btn ${currentPage === number ? 'active' : ''}`}
                                >
                                  {number}
                                </button>
                              ));
                            })()}
                          </div>
                          
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredPeserta.length / itemsPerPage)))}
                            disabled={currentPage === Math.ceil(filteredPeserta.length / itemsPerPage)}
                            className="pagination-btn"
                          >
                            Selanjutnya →
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'klaim' && (
            <div className="klaim-tab">
              <h1>Manajemen Klaim</h1>
              
              {/* Statistik Klaim */}
              <div className="klaim-stats">
                <div className="klaim-stat" style={{background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)', color: 'white'}}>
                  <h3 style={{color: 'white'}}>Klaim Pending</h3>
                  <p style={{fontSize: '36px', fontWeight: 'bold', color: 'white'}}>{klaimCounts.pending}</p>
                  <span style={{fontSize: '14px', opacity: 0.9, color: 'white'}}>Menunggu review</span>
                </div>
                <div className="klaim-stat" style={{background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white'}}>
                  <h3 style={{color: 'white'}}>Klaim Disetujui</h3>
                  <p style={{fontSize: '36px', fontWeight: 'bold', color: 'white'}}>{klaimCounts.approved}</p>
                  <span style={{fontSize: '14px', opacity: 0.9, color: 'white'}}>Telah diproses</span>
                </div>
                <div className="klaim-stat" style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white'}}>
                  <h3 style={{color: 'white'}}>Klaim Ditolak</h3>
                  <p style={{fontSize: '36px', fontWeight: 'bold', color: 'white'}}>{klaimCounts.denied}</p>
                  <span style={{fontSize: '14px', opacity: 0.9, color: 'white'}}>Tidak memenuhi syarat</span>
                </div>
              </div>

              {/* Search Section */}
              <div className="search-section">
                <input 
                  type="text" 
                  placeholder="Cari klaim (No. Kartu, Nama, Faskes, Diagnosa)..." 
                  className="search-input" 
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button className="search-btn" onClick={() => handleSearch(searchQuery)}>Cari</button>
                {searchQuery && (
                  <button className="clear-btn" onClick={clearSearch} style={{marginLeft: '10px', background: '#e74c3c', color: 'white'}}>Clear</button>
                )}
              </div>

              {/* Tabel Klaim */}
              <div className="table-container">
                {loadingKlaim && <div>Loading data klaim...</div>}
                {klaimError && <div style={{color: 'red'}}>{klaimError}</div>}
                {!loadingKlaim && !klaimError && (
                  <>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>No. Kartu BPJS</th>
                          <th>Nama Peserta</th>
                          <th>Faskes</th>
                          <th>Diagnosa</th>
                          <th>Biaya Klaim</th>
                          <th>Tanggal Pengajuan</th>
                          <th>Status</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const indexOfLastItem = currentPage * itemsPerPage;
                          const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                          const currentItems = filteredKlaim.slice(indexOfFirstItem, indexOfLastItem);
                          
                          return currentItems.length > 0 ? (
                            currentItems.map((row) => (
                              <tr key={row.id}>
                                <td>{row.noBpjs}</td>
                                <td>{row.namaPeserta}</td>
                                <td>{row.faskes}</td>
                                <td>{row.diagnosa}</td>
                                <td>{row.biaya ? `Rp ${row.biaya.toLocaleString('id-ID')}` : '-'}</td>
                                <td>{row.tanggalPengajuan}</td>
                                <td>
                                  <span className={`status ${
                                    row.status?.toUpperCase() === 'DISETUJUI' ? 'active' : 
                                    row.status?.toUpperCase() === 'DITOLAK' ? 'inactive' : 
                                    'pending'
                                  }`}>
                                    {row.status}
                                  </span>
                                </td>
                                <td>
                                  <button className="btn-small" onClick={() => handleKlaimDetail(row.id)}>Detail</button>
                                  {row.status?.toUpperCase() === 'PENDING' && (
                                    <>
                                      <button 
                                        className="btn-small" 
                                        style={{background:'#11a065', color:'#fff'}}
                                        onClick={() => handleKlaimApprove(row.id)}
                                      >
                                        Setujui
                                      </button>
                                      <button 
                                        className="btn-small" 
                                        style={{background:'#e74c3c', color:'#fff'}}
                                        onClick={() => handleKlaimReject(row.id)}
                                      >
                                        Tolak
                                      </button>
                                    </>
                                  )}
                                  {row.status?.toUpperCase() === 'DISETUJUI' && (
                                    <button className="btn-small" style={{background:'#3b82f6', color:'#fff'}}>
                                      Cetak
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={8} style={{textAlign:'center'}}>
                              {searchQuery ? `Tidak ada data klaim yang cocok dengan "${searchQuery}"` : 'Data klaim tidak ditemukan'}
                            </td></tr>
                          );
                        })()}
                      </tbody>
                    </table>
                    
                    {/* Pagination Controls */}
                    {filteredKlaim.length > 0 && (
                      <div className="pagination-container">
                        <div className="pagination-info">
                          Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredKlaim.length)} - {Math.min(currentPage * itemsPerPage, filteredKlaim.length)} dari {filteredKlaim.length} data
                        </div>
                        <div className="pagination-controls">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="pagination-btn"
                          >
                            ← Sebelumnya
                          </button>
                          
                          <div className="pagination-numbers">
                            {(() => {
                              const totalPages = Math.ceil(filteredKlaim.length / itemsPerPage);
                              const pageNumbers = [];
                              const maxVisible = 5;
                              
                              let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                              let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                              
                              if (endPage - startPage < maxVisible - 1) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                              }
                              
                              for (let i = startPage; i <= endPage; i++) {
                                pageNumbers.push(i);
                              }
                              
                              return pageNumbers.map(number => (
                                <button
                                  key={number}
                                  onClick={() => setCurrentPage(number)}
                                  className={`page-number-btn ${currentPage === number ? 'active' : ''}`}
                                >
                                  {number}
                                </button>
                              ));
                            })()}
                          </div>
                          
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredKlaim.length / itemsPerPage)))}
                            disabled={currentPage === Math.ceil(filteredKlaim.length / itemsPerPage)}
                            className="pagination-btn"
                          >
                            Selanjutnya →
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

{activeTab === 'pembayaran' && (
  <div className="pembayaran-tab">
    <h1>Manajemen Pembayaran</h1>
    <div className="search-section">
      <input
        type="text"
        placeholder="Cari pembayaran..." 
        className="search-input" 
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
      />
      <button className="search-btn" onClick={() => handleSearch(searchQuery)}>Cari</button>
      {searchQuery && (
        <button className="clear-btn" onClick={clearSearch} style={{marginLeft: '10px', background: '#e74c3c', color: 'white'}}>Clear</button>
      )}
    </div>
    <div className="table-container">
      {loadingPembayaran && <div>Loading data pembayaran...</div>}
      {pembayaranError && <div style={{color: 'red'}}>{pembayaranError}</div>}
      {!loadingPembayaran && !pembayaranError && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Kartu BPJS</th>
                <th>Nama Peserta</th>
                <th>Periode (Bulan/Tahun)</th>
                <th>Tanggal Bayar</th>
                <th>Jumlah (Rp)</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredPembayaran.slice(indexOfFirstItem, indexOfLastItem);
                
                return currentItems.length > 0 ? (
                  currentItems.map((row) => (
                    <tr key={row.id}>
                      <td>{row.noBpjs}</td>
                      <td>{row.namaPeserta}</td>
                      <td>{row.periode}</td>
                      <td>{row.tanggal}</td>
                      <td>{row.jumlah ? `Rp ${row.jumlah.toLocaleString('id-ID')}` : '-'}</td>
                      <td>
                        <span className={`status ${row.statusPembayaran?.toUpperCase() === 'LUNAS' ? 'active' : 'pending'}`}>
                          {row.statusPembayaran}
                        </span>
                      </td>
                      <td>
                        <button className="btn-small" onClick={() => handlePembayaranDetail(row.id)}>Detail</button>
                        <button className="btn-small">Cetak</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={7} style={{textAlign:'center'}}>
                    {searchQuery ? `Tidak ada data pembayaran yang cocok dengan "${searchQuery}"` : 'Data pembayaran tidak ditemukan'}
                  </td></tr>
                );
              })()}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {filteredPembayaran.length > 0 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredPembayaran.length)} - {Math.min(currentPage * itemsPerPage, filteredPembayaran.length)} dari {filteredPembayaran.length} data
              </div>
              <div className="pagination-controls">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  ← Sebelumnya
                </button>
                
                <div className="pagination-numbers">
                  {(() => {
                    const totalPages = Math.ceil(filteredPembayaran.length / itemsPerPage);
                    const pageNumbers = [];
                    const maxVisible = 5;
                    
                    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                    
                    if (endPage - startPage < maxVisible - 1) {
                      startPage = Math.max(1, endPage - maxVisible + 1);
                    }
                    
                    for (let i = startPage; i <= endPage; i++) {
                      pageNumbers.push(i);
                    }
                    
                    return pageNumbers.map(number => (
                      <button
                        key={number}
                        onClick={() => setCurrentPage(number)}
                        className={`page-number-btn ${currentPage === number ? 'active' : ''}`}
                      >
                        {number}
                      </button>
                    ));
                  })()}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredPembayaran.length / itemsPerPage)))}
                  disabled={currentPage === Math.ceil(filteredPembayaran.length / itemsPerPage)}
                  className="pagination-btn"
                >
                  Selanjutnya →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  </div>
)}


          {activeTab === 'faskes' && (
            <div className="faskes-tab">
              <h1>Manajemen Faskes</h1>
              <div className="search-section">
                <input 
                  type="text" 
                  placeholder="Cari faskes..." 
                  className="search-input" 
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button className="search-btn" onClick={() => handleSearch(searchQuery)}>Cari</button>
                {searchQuery && (
                  <button className="clear-btn" onClick={clearSearch} style={{marginLeft: '10px', background: '#e74c3c', color: 'white'}}>Clear</button>
                )}
                <button className="btn-primary" style={{marginLeft: '10px'}}>Tambah Faskes</button>
              </div>
              <div className="table-container">
                {loadingFaskes && <div>Loading data faskes...</div>}
                {faskesError && <div style={{color: 'red'}}>{faskesError}</div>}
                {!loadingFaskes && !faskesError && (
                  <>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nama Faskes</th>
                        <th>Alamat</th>
                        <th>Tipe</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                        {(() => {
                          // Pagination logic
                          const indexOfLastItem = currentPage * itemsPerPage;
                          const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                          const currentItems = filteredFaskes.slice(indexOfFirstItem, indexOfLastItem);
                          
                          return currentItems.length > 0 ? (
                            currentItems.map((row) => (
                        <tr key={row.id}>
                          <td>{row.id}</td>
                          <td>{row.nama}</td>
                          <td>{row.alamat}</td>
                          <td>{row.tipe}</td>
                                <td><span className={`status ${row.status?.toUpperCase() === 'AKTIF' ? 'active' : 'inactive'}`}>{row.status}</span></td>
                          <td>
                            <button className="btn-small">Edit</button>
                            <button className="btn-small" onClick={() => handleFaskesDetail(row.id)}>Detail</button>
                                  {row.status?.toUpperCase() === 'AKTIF' ? (
                              <button className="btn-small" style={{background:'#e56613', color:'#fff'}} onClick={()=>handleFaskesStatus(row.id, 'NONAKTIF')}>Nonaktifkan</button>
                            ) : (
                              <button className="btn-small" style={{background:'#11a065', color:'#fff'}} onClick={()=>handleFaskesStatus(row.id, 'AKTIF')}>Aktifkan</button>
                            )}
                          </td>
                        </tr>
                            ))
                          ) : (
                        <tr><td colSpan={6} style={{textAlign:'center'}}>
                          {searchQuery ? `Tidak ada data faskes yang cocok dengan "${searchQuery}"` : 'Data faskes tidak ditemukan'}
                        </td></tr>
                          );
                        })()}
                    </tbody>
                  </table>
                    
                    {/* Pagination Controls */}
                    {filteredFaskes.length > 0 && (
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '20px',
                        padding: '15px',
                        background: '#f8f9fa',
                        borderRadius: '8px'
                      }}>
                        <div style={{fontSize: '14px', color: '#555'}}>
                          Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredFaskes.length)} - {Math.min(currentPage * itemsPerPage, filteredFaskes.length)} dari {filteredFaskes.length} data
                        </div>
                        <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            style={{
                              padding: '8px 16px',
                              background: currentPage === 1 ? '#ccc' : '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                              fontWeight: '500',
                              transition: 'all 0.3s ease'
                            }}
                          >
                            ← Sebelumnya
                          </button>
                          
                          <div style={{display: 'flex', gap: '5px'}}>
                            {(() => {
                              const totalPages = Math.ceil(filteredFaskes.length / itemsPerPage);
                              const pageNumbers = [];
                              const maxVisible = 5;
                              
                              let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                              let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                              
                              if (endPage - startPage < maxVisible - 1) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                              }
                              
                              for (let i = startPage; i <= endPage; i++) {
                                pageNumbers.push(i);
                              }
                              
                              return pageNumbers.map(number => (
                                <button
                                  key={number}
                                  onClick={() => setCurrentPage(number)}
                                  style={{
                                    padding: '8px 12px',
                                    background: currentPage === number ? '#3b82f6' : 'white',
                                    color: currentPage === number ? 'white' : '#3b82f6',
                                    border: '1px solid #3b82f6',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: currentPage === number ? 'bold' : '500',
                                    transition: 'all 0.3s ease',
                                    minWidth: '40px'
                                  }}
                                >
                                  {number}
                                </button>
                              ));
                            })()}
                          </div>
                          
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredFaskes.length / itemsPerPage)))}
                            disabled={currentPage === Math.ceil(filteredFaskes.length / itemsPerPage)}
                            style={{
                              padding: '8px 16px',
                              background: currentPage === Math.ceil(filteredFaskes.length / itemsPerPage) ? '#ccc' : '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: currentPage === Math.ceil(filteredFaskes.length / itemsPerPage) ? 'not-allowed' : 'pointer',
                              fontWeight: '500',
                              transition: 'all 0.3s ease'
                            }}
                          >
                            Selanjutnya →
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'aduan' && (
            <div className="aduan-tab">
              <h1>Layanan Aduan</h1>
              <div className="aduan-stats">
                <div className="aduan-stat">
                  <h3>Aduan Baru</h3>
                  <p>{aduanData.filter(a => a.status?.toUpperCase() === 'BARU').length}</p>
                </div>
                <div className="aduan-stat">
                  <h3>Sedang Diproses</h3>
                  <p>{aduanData.filter(a => a.status?.toUpperCase() === 'DIPROSES').length}</p>
                </div>
                <div className="aduan-stat">
                  <h3>Selesai</h3>
                  <p>{aduanData.filter(a => a.status?.toUpperCase() === 'SELESAI').length}</p>
                </div>
              </div>
              <div className="search-section">
                <input 
                  type="text" 
                  placeholder="Cari aduan..." 
                  className="search-input" 
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button className="search-btn" onClick={() => handleSearch(searchQuery)}>Cari</button>
                {searchQuery && (
                  <button className="clear-btn" onClick={clearSearch} style={{marginLeft: '10px', background: '#e74c3c', color: 'white'}}>Clear</button>
                )}
                <select className="filter-select" disabled>
                  <option>Semua Status</option>
                  <option>Baru</option>
                  <option>Diproses</option>
                  <option>Selesai</option>
                </select>
              </div>
              <div className="table-container">
                {loadingAduan && <div>Loading data aduan...</div>}
                {aduanError && <div style={{color: 'red'}}>{aduanError}</div>}
                {!loadingAduan && !aduanError && (
                  <>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nama Pengadu</th>
                          <th>No. Kartu</th>
                          <th>Kategori</th>
                          <th>Status</th>
                          <th>Tanggal</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const indexOfLastItem = currentPage * itemsPerPage;
                          const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                          const currentItems = filteredAduan.slice(indexOfFirstItem, indexOfLastItem);
                          
                          return currentItems.length > 0 ? (
                            currentItems.map((row) => (
                              <tr key={row.id}>
                                <td>{row.id}</td>
                                <td>{row.nama}</td>
                                <td>{row.noKartu}</td>
                                <td>{row.kategori}</td>
                                <td><span className={`status ${row.status?.toUpperCase() === 'BARU' ? 'pending' : row.status?.toUpperCase() === 'DIPROSES' ? 'active' : 'completed'}`}>{row.status}</span></td>
                                <td>{row.tanggal}</td>
                                <td>
                                  <button className="btn-small" onClick={() => handleAduanDetail(row.id)}>Detail</button>
                                  {row.status?.toUpperCase() === 'BARU' && (
                                    <button className="btn-small" style={{background:'#3b82f6', color:'#fff'}} onClick={()=>handleAduanStatus(row.id, 'DIPROSES')}>Proses</button>
                                  )}
                                  {row.status?.toUpperCase() === 'DIPROSES' && (
                                    <button className="btn-small" style={{background:'#11a065', color:'#fff'}} onClick={()=>handleAduanStatus(row.id, 'SELESAI')}>Selesai</button>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={7} style={{textAlign:'center'}}>
                              {searchQuery ? `Tidak ada data aduan yang cocok dengan "${searchQuery}"` : 'Data aduan tidak ditemukan'}
                            </td></tr>
                          );
                        })()}
                      </tbody>
                    </table>
                    
                    {/* Pagination Controls */}
                    {filteredAduan.length > 0 && (
                      <div className="pagination-container">
                        <div className="pagination-info">
                          Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredAduan.length)} - {Math.min(currentPage * itemsPerPage, filteredAduan.length)} dari {filteredAduan.length} data
                        </div>
                        <div className="pagination-controls">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="pagination-btn"
                          >
                            ← Sebelumnya
                          </button>
                          
                          <div className="pagination-numbers">
                            {(() => {
                              const totalPages = Math.ceil(filteredAduan.length / itemsPerPage);
                              const pageNumbers = [];
                              const maxVisible = 5;
                              
                              let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                              let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                              
                              if (endPage - startPage < maxVisible - 1) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                              }
                              
                              for (let i = startPage; i <= endPage; i++) {
                                pageNumbers.push(i);
                              }
                              
                              return pageNumbers.map(number => (
                                <button
                                  key={number}
                                  onClick={() => setCurrentPage(number)}
                                  className={`page-number-btn ${currentPage === number ? 'active' : ''}`}
                                >
                                  {number}
                                </button>
                              ));
                            })()}
                          </div>
                          
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredAduan.length / itemsPerPage)))}
                            disabled={currentPage === Math.ceil(filteredAduan.length / itemsPerPage)}
                            className="pagination-btn"
                          >
                            Selanjutnya →
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

{activeTab === 'laporan' && (
  <div className="laporan-tab">
    <h1>Laporan</h1>
    
    {/* Filter Section */}
    <div className="search-section" style={{display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end'}}>
      <div style={{flex: '1', minWidth: '200px'}}>
        <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Jenis Laporan</label>
        <select className="search-input" style={{width: '100%'}}>
            <option value="">-- Pilih Jenis --</option>
            <option value="peserta">Data Peserta</option>
            <option value="klaim">Data Klaim</option>
            <option value="pembayaran">Data Pembayaran</option>
          <option value="faskes">Data Faskes</option>
          </select>
        </div>
      <div style={{flex: '1', minWidth: '200px'}}>
        <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Tanggal Awal</label>
        <input type="date" className="search-input" style={{width: '100%'}} />
        </div>
      <div style={{flex: '1', minWidth: '200px'}}>
        <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Tanggal Akhir</label>
        <input type="date" className="search-input" style={{width: '100%'}} />
      </div>
      <button className="btn-primary">Generate Laporan</button>
        </div>

    {/* Statistik Laporan */}
    <div className="klaim-stats" style={{marginTop: '20px'}}>
      <div className="klaim-stat">
        <h3>Total Peserta</h3>
        <p style={{fontSize: '32px', fontWeight: 'bold'}}>{loadingLaporan ? '...' : dashboardStats.totalPeserta.toLocaleString()}</p>
        </div>
      <div className="klaim-stat">
        <h3>Total Klaim</h3>
        <p style={{fontSize: '32px', fontWeight: 'bold'}}>{loadingLaporan ? '...' : (laporanData.statusKlaim.disetujui + laporanData.statusKlaim.pending + laporanData.statusKlaim.ditolak).toLocaleString()}</p>
      </div>
      <div className="klaim-stat">
        <h3>Total Pembayaran</h3>
        <p style={{fontSize: '32px', fontWeight: 'bold'}}>{loadingLaporan ? '...' : formatCompactRupiah(dashboardStats.totalPembayaran)}</p>
      </div>
    </div>

    {/* Grafik/Diagram Section */}
    {loadingLaporan ? (
      <div style={{textAlign: 'center', padding: '40px', fontSize: '16px', color: '#64748b'}}>
        Memuat data grafik...
      </div>
    ) : (
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginTop: '30px'}}>
        
        {/* Bar Chart - Pembayaran Bulanan */}
        <div className="table-container" style={{padding: '20px'}}>
          <h2 style={{marginBottom: '20px', fontSize: '18px', fontWeight: '600'}}>📊 Pembayaran Iuran per Bulan</h2>
          <div style={{height: '300px', display: 'flex', alignItems: 'flex-end', gap: '15px', padding: '20px 10px'}}>
            {laporanData.pembayaranBulanan.length > 0 ? (
              (() => {
                const maxValue = Math.max(...laporanData.pembayaranBulanan.map(item => item.value), 1);
                return laporanData.pembayaranBulanan.map((item, idx) => (
                  <div key={idx} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px'}}>
                    <div style={{fontSize: '11px', fontWeight: '600', color: '#3b82f6'}}>Rp {item.amount}</div>
                    <div style={{
                      width: '100%',
                      height: `${(item.value / maxValue) * 200}px`,
                      background: 'linear-gradient(135deg, #3b82f6, #1e3a8a)',
                      borderRadius: '8px 8px 0 0',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)',
                      minHeight: '20px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    ></div>
                    <div style={{fontSize: '12px', fontWeight: '600', color: '#64748b'}}>{item.month}</div>
                  </div>
                ));
              })()
            ) : (
              <div style={{width: '100%', textAlign: 'center', color: '#64748b'}}>Tidak ada data pembayaran</div>
            )}
          </div>
        </div>

      {/* Pie Chart - Status Klaim */}
      <div className="table-container" style={{padding: '20px'}}>
        <h2 style={{marginBottom: '20px', fontSize: '18px', fontWeight: '600'}}>🥧 Distribusi Status Klaim</h2>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '300px'}}>
          {(() => {
            const { disetujui, pending, ditolak } = laporanData.statusKlaim;
            const total = disetujui + pending + ditolak;
            
            if (total === 0) {
              return <div style={{width: '100%', textAlign: 'center', color: '#64748b'}}>Tidak ada data klaim</div>;
            }
            
            const percentDisetujui = (disetujui / total) * 100;
            const percentPending = (pending / total) * 100;
            const percentDitolak = (ditolak / total) * 100;
            
            const circumference = 2 * Math.PI * 40;
            const dashDisetujui = (percentDisetujui / 100) * circumference;
            const dashPending = (percentPending / 100) * circumference;
            const dashDitolak = (percentDitolak / 100) * circumference;
            
            return (
              <>
                <div style={{position: 'relative', width: '200px', height: '200px'}}>
                  <svg viewBox="0 0 100 100" style={{transform: 'rotate(-90deg)'}}>
                    {/* Disetujui */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="20"
                      strokeDasharray={`${dashDisetujui} ${circumference - dashDisetujui}`}
                      strokeDashoffset="0"
                    />
                    {/* Pending */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="20"
                      strokeDasharray={`${dashPending} ${circumference - dashPending}`}
                      strokeDashoffset={-dashDisetujui}
                    />
                    {/* Ditolak */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="20"
                      strokeDasharray={`${dashDitolak} ${circumference - dashDitolak}`}
                      strokeDashoffset={-(dashDisetujui + dashPending)}
                    />
                  </svg>
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    <div style={{fontSize: '24px', color: '#1e293b'}}>{total}</div>
                    <div style={{fontSize: '12px', color: '#64748b'}}>Total</div>
                  </div>
                </div>
                <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                    <div style={{width: '20px', height: '20px', background: '#10b981', borderRadius: '4px'}}></div>
                    <div>
                      <div style={{fontSize: '14px', fontWeight: '600'}}>Disetujui</div>
                      <div style={{fontSize: '12px', color: '#64748b'}}>{disetujui} ({percentDisetujui.toFixed(0)}%)</div>
                    </div>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                    <div style={{width: '20px', height: '20px', background: '#f59e0b', borderRadius: '4px'}}></div>
                    <div>
                      <div style={{fontSize: '14px', fontWeight: '600'}}>Pending</div>
                      <div style={{fontSize: '12px', color: '#64748b'}}>{pending} ({percentPending.toFixed(0)}%)</div>
                    </div>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                    <div style={{width: '20px', height: '20px', background: '#ef4444', borderRadius: '4px'}}></div>
                    <div>
                      <div style={{fontSize: '14px', fontWeight: '600'}}>Ditolak</div>
                      <div style={{fontSize: '12px', color: '#64748b'}}>{ditolak} ({percentDitolak.toFixed(0)}%)</div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Line Chart - Trend Peserta */}
      <div className="table-container" style={{padding: '20px'}}>
        <h2 style={{marginBottom: '20px', fontSize: '18px', fontWeight: '600'}}>📈 Trend Peserta Baru</h2>
        <div style={{height: '300px', position: 'relative', padding: '20px'}}>
          {laporanData.trendPeserta.length > 0 ? (
            <>
              <svg width="100%" height="100%" style={{overflow: 'visible'}}>
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#3b82f6', stopOpacity: 0.3}} />
                    <stop offset="100%" style={{stopColor: '#3b82f6', stopOpacity: 0}} />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line key={i} x1="0" y1={i * 25 + '%'} x2="100%" y2={i * 25 + '%'} stroke="#e5e7eb" strokeWidth="1"/>
                ))}
                {(() => {
                  const maxCount = Math.max(...laporanData.trendPeserta.map(item => item.count), 1);
                  const points = laporanData.trendPeserta.map((item, idx) => {
                    const x = (idx / (laporanData.trendPeserta.length - 1)) * 100;
                    const y = 100 - ((item.count / maxCount) * 80);
                    return { x: `${x}%`, y: `${y}%`, count: item.count };
                  });
                  
                  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
                  const polygonPoints = `0,100% ${polylinePoints} 100%,100%`;
                  
                  return (
                    <>
                      {/* Area under line */}
                      <polygon points={polygonPoints} fill="url(#lineGradient)" />
                      {/* Line */}
                      <polyline
                        points={polylinePoints}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Data points */}
                      {points.map((point, idx) => (
                        <g key={idx}>
                          <circle cx={point.x} cy={point.y} r="5" fill="#3b82f6" stroke="white" strokeWidth="2">
                            <title>{point.count} peserta</title>
                          </circle>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
              <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '12px', color: '#64748b', fontWeight: '600'}}>
                {laporanData.trendPeserta.map((item, idx) => (
                  <span key={idx}>{item.month}</span>
                ))}
              </div>
            </>
          ) : (
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b'}}>
              Tidak ada data trend peserta
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Bar Chart - Faskes Teratas */}
      <div className="table-container" style={{padding: '20px'}}>
        <h2 style={{marginBottom: '20px', fontSize: '18px', fontWeight: '600'}}>🏥 Top 5 Faskes (Klaim Terbanyak)</h2>
        <div style={{display: 'flex', flexDirection: 'column', gap: '15px', padding: '10px'}}>
          {laporanData.topFaskes.length > 0 ? (
            (() => {
              const maxCount = Math.max(...laporanData.topFaskes.map(item => item.count), 1);
              return laporanData.topFaskes.map((item, idx) => {
                const percentage = (item.count / maxCount) * 100;
                return (
                  <div key={idx}>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px'}}>
                      <span style={{fontWeight: '600', color: '#1e293b'}}>{item.name}</span>
                      <span style={{fontWeight: '600', color: '#3b82f6'}}>{item.count} klaim</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '24px',
                      background: '#e5e7eb',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: `linear-gradient(90deg, #3b82f6, #1e3a8a)`,
                        borderRadius: '12px',
                        transition: 'width 0.5s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        paddingRight: '10px',
                        color: 'white',
                        fontSize: '11px',
                        fontWeight: '600',
                        minWidth: '30px'
                      }}>
                        {percentage.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                );
              });
            })()
          ) : (
            <div style={{textAlign: 'center', color: '#64748b', padding: '40px'}}>
              Tidak ada data faskes
            </div>
          )}
        </div>
      </div>

      </div>
    )}

    {/* Tabel Laporan */}
    <div className="table-container">
      <h2 style={{marginBottom: '15px', fontSize: '18px', fontWeight: '600'}}>Riwayat Laporan</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Jenis Laporan</th>
            <th>Periode</th>
            <th>Tanggal Dibuat</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Data Pembayaran</td>
            <td>01 Okt 2025 - 22 Okt 2025</td>
            <td>2025-10-22</td>
            <td><span className="status active">Selesai</span></td>
            <td>
              <button className="btn-small" style={{background:'#11a065', color:'#fff'}}>Unduh</button>
              <button className="btn-small">Detail</button>
            </td>
          </tr>
          <tr>
            <td>2</td>
            <td>Data Peserta</td>
            <td>01 Sep 2025 - 30 Sep 2025</td>
            <td>2025-10-01</td>
            <td><span className="status active">Selesai</span></td>
            <td>
              <button className="btn-small" style={{background:'#11a065', color:'#fff'}}>Unduh</button>
              <button className="btn-small">Detail</button>
            </td>
          </tr>
          <tr>
            <td>3</td>
            <td>Data Klaim</td>
            <td>01 Sep 2025 - 30 Sep 2025</td>
            <td>2025-10-01</td>
            <td><span className="status active">Selesai</span></td>
            <td>
              <button className="btn-small" style={{background:'#11a065', color:'#fff'}}>Unduh</button>
              <button className="btn-small">Detail</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
)}

{activeTab === 'pengaturan' && (
  <div className="pengaturan-tab">
    <h1>Pengaturan</h1>
    
    {/* Info Petugas - Modern Design */}
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '16px',
      padding: '30px',
      marginBottom: '30px',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
      color: 'white'
    }}>
      <div style={{display: 'flex', alignItems: 'center', gap: '30px', flexWrap: 'wrap'}}>
        {/* Avatar Section */}
        <div style={{
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '48px',
          fontWeight: 'bold',
          border: '4px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)'
        }}>
          👤
        </div>

        {/* Info Section */}
        <div style={{flex: 1, minWidth: '300px'}}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '10px',
            color: 'white',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>
            Informasi Petugas
          </h2>
          <p style={{
            fontSize: '14px',
            opacity: 0.9,
            marginBottom: '20px'
          }}>
            Detail lengkap akun petugas BPJS Kesehatan
          </p>

          {/* Info Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginTop: '20px'
          }}>
            {/* Username Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '15px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                fontSize: '12px',
                opacity: 0.8,
                marginBottom: '5px',
                fontWeight: '500',
                letterSpacing: '0.5px'
              }}>
                USERNAME
              </div>
              <div style={{
                fontSize: '18px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>👨‍💼</span>
                {user?.username || 'admin_bpjs'}
              </div>
            </div>

            {/* Role Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '15px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                fontSize: '12px',
                opacity: 0.8,
                marginBottom: '5px',
                fontWeight: '500',
                letterSpacing: '0.5px'
              }}>
                ROLE
              </div>
              <div style={{
                fontSize: '18px',
                fontWeight: '700'
              }}>
                <span style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                  display: 'inline-block'
                }}>
                  ✓ {user?.role || 'ADMIN'}
                </span>
              </div>
            </div>

            {/* Status Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '15px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                fontSize: '12px',
                opacity: 0.8,
                marginBottom: '5px',
                fontWeight: '500',
                letterSpacing: '0.5px'
              }}>
                STATUS AKUN
              </div>
              <div style={{
                fontSize: '18px',
                fontWeight: '700'
              }}>
                <span style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                  display: 'inline-block'
                }}>
                  ● Aktif
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info Bar */}
      <div style={{
        marginTop: '25px',
        padding: '15px',
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderRadius: '10px',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div style={{textAlign: 'center', minWidth: '120px'}}>
          <div style={{fontSize: '24px', marginBottom: '5px'}}>🔐</div>
          <div style={{fontSize: '12px', opacity: 0.8}}>Akses Penuh</div>
        </div>
        <div style={{textAlign: 'center', minWidth: '120px'}}>
          <div style={{fontSize: '24px', marginBottom: '5px'}}>📅</div>
          <div style={{fontSize: '12px', opacity: 0.8}}>Login Terakhir</div>
          <div style={{fontSize: '14px', fontWeight: '600', marginTop: '3px'}}>Hari ini</div>
        </div>
        <div style={{textAlign: 'center', minWidth: '120px'}}>
          <div style={{fontSize: '24px', marginBottom: '5px'}}>🛡️</div>
          <div style={{fontSize: '12px', opacity: 0.8}}>Keamanan</div>
          <div style={{fontSize: '14px', fontWeight: '600', marginTop: '3px'}}>Terlindungi</div>
        </div>
      </div>
    </div>

    {/* Ubah Password */}
    <div className="table-container" style={{marginBottom: '20px'}}>
      <h2 style={{marginBottom: '15px', fontSize: '18px', fontWeight: '600'}}>Ubah Password</h2>
      <form onSubmit={handleChangePassword} style={{padding: '20px', background: '#f8f9fa', borderRadius: '8px'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px'}}>
          <div>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Password Lama</label>
            <input
              type="password"
              name="oldPassword"
              placeholder="Masukkan password lama"
              className="search-input"
              style={{width: '100%'}}
              required
            />
          </div>
          <div>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Password Baru</label>
            <input
              type="password"
              name="newPassword"
              placeholder="Masukkan password baru"
              className="search-input"
              style={{width: '100%'}}
              required
            />
          </div>
          <div>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>Konfirmasi Password Baru</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Konfirmasi password baru"
              className="search-input"
              style={{width: '100%'}}
              required
            />
          </div>
        </div>
        <div style={{marginTop: '15px'}}>
          <button type="submit" className="btn-primary">Simpan Perubahan</button>
          <button type="reset" className="btn-small" style={{marginLeft: '10px'}}>Reset</button>
        </div>
      </form>
    </div>

    {/* Aktivitas Sistem */}
    <div className="table-container">
      <h2 style={{marginBottom: '15px', fontSize: '18px', fontWeight: '600'}}>Aktivitas Login Terakhir</h2>
      {loadingLoginActivities ? (
        <div style={{textAlign: 'center', padding: '40px'}}>
          <div style={{fontSize: '24px', marginBottom: '10px'}}>⏳</div>
          <div>Memuat data aktivitas login...</div>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal & Waktu</th>
              <th>IP Address</th>
              <th>Device</th>
              <th>Browser</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loginActivities && loginActivities.length > 0 ? (
              loginActivities.map((activity, index) => (
                <tr key={activity.id}>
                  <td>{index + 1}</td>
                  <td>{new Date(activity.loginTime).toLocaleString('id-ID', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                  })}</td>
                  <td>{activity.ipAddress || 'N/A'}</td>
                  <td>{activity.device || 'Unknown'}</td>
                  <td>{activity.browser || 'Unknown'}</td>
                  <td>
                    <span className={`status ${activity.status?.toUpperCase() === 'BERHASIL' ? 'active' : 'inactive'}`}>
                      {activity.status?.toUpperCase() === 'BERHASIL' ? 'Berhasil' : 'Gagal'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{textAlign: 'center', padding: '20px'}}>
                  Belum ada aktivitas login yang tercatat
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  </div>
)}

{/* Security Monitoring Dashboard Tab */}
{activeTab === 'security' && (
  <SecurityDashboard />
)}

        </main>
      </div>
      
      {/* Session Warning Modal */}
      <SessionWarningModal 
        show={sessionManager.showWarning}
        timeRemaining={sessionManager.timeRemaining}
        onExtend={sessionManager.extendSession}
        onLogout={handleLogout}
      />

      {/* Detail Peserta Modal */}
      {showDetailModal && selectedPeserta && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px',
            overflow: 'auto'
          }}
          onClick={handleCloseDetailModal}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              maxWidth: '900px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              animation: 'modalSlideIn 0.3s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              color: 'white',
              padding: '30px',
              borderRadius: '20px 20px 0 0',
              position: 'relative'
            }}>
              <button
                onClick={handleCloseDetailModal}
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  cursor: 'pointer',
                  fontSize: '24px',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
              >
                ✕
              </button>
              
              <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '40px',
                  border: '3px solid rgba(255, 255, 255, 0.3)'
                }}>
                  {selectedPeserta.ktpKk?.jenisKelamin === 'L' ? '👨' : '👩'}
                </div>
                <div style={{flex: 1}}>
                  <h2 style={{fontSize: '28px', fontWeight: '700', marginBottom: '8px'}}>
                    Detail Peserta BPJS
                  </h2>
                  <p style={{fontSize: '14px', opacity: 0.9}}>
                    Informasi lengkap data pendaftaran peserta
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div style={{padding: '30px'}}>
              
              {/* Kartu BPJS Info */}
              <div style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                padding: '25px',
                borderRadius: '15px',
                marginBottom: '25px',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
              }}>
                <div style={{display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px'}}>
                  <span style={{fontSize: '32px'}}>🏥</span>
                  <div>
                    <div style={{fontSize: '14px', opacity: 0.9, marginBottom: '5px'}}>
                      Nomor Kartu BPJS
                    </div>
                    <div style={{fontSize: '24px', fontWeight: '700', letterSpacing: '1px'}}>
                      {selectedPeserta.noBpjs || '-'}
                    </div>
                  </div>
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '15px',
                  marginTop: '15px',
                  paddingTop: '15px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                  <div>
                    <div style={{fontSize: '12px', opacity: 0.8}}>Status</div>
                    <div style={{fontSize: '16px', fontWeight: '600'}}>
                      {selectedPeserta.statusPeserta || '-'}
                    </div>
                  </div>
                  <div>
                    <div style={{fontSize: '12px', opacity: 0.8}}>Kelas Perawatan</div>
                    <div style={{fontSize: '16px', fontWeight: '600'}}>
                      Kelas {selectedPeserta.kelasPerawatan || '-'}
                    </div>
                  </div>
                  <div>
                    <div style={{fontSize: '12px', opacity: 0.8}}>Jenis Kepesertaan</div>
                    <div style={{fontSize: '16px', fontWeight: '600'}}>
                      {selectedPeserta.jenisKepesertaan || '-'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Diri Section */}
              <div style={{marginBottom: '25px'}}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '15px',
                  color: '#1f2937',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{fontSize: '24px'}}>👤</span>
                  Data Diri
                </h3>
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px'
                  }}>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        NIK
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.nik || selectedPeserta.nik || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Nama Lengkap
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.namaLengkap || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tempat Lahir
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.tempatLahir || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tanggal Lahir
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.tanggalLahir ? new Date(selectedPeserta.ktpKk.tanggalLahir).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Jenis Kelamin
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.jenisKelamin === 'L' ? 'Laki-laki' : selectedPeserta.ktpKk?.jenisKelamin === 'P' ? 'Perempuan' : '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Agama
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.agama || '-'}
                      </div>
                    </div>
                    <div style={{gridColumn: '1 / -1'}}>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Alamat
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.alamat || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Pekerjaan
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.pekerjaan || '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Keluarga Section */}
              <div style={{marginBottom: '25px'}}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '15px',
                  color: '#1f2937',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{fontSize: '24px'}}>👨‍👩‍👧‍👦</span>
                  Data Keluarga
                </h3>
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px'
                  }}>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Nomor Kartu Keluarga (KK)
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.noKk || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Status Perkawinan
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.ktpKk?.statusPerkawinan || '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Kepesertaan BPJS Section */}
              <div style={{marginBottom: '25px'}}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '15px',
                  color: '#1f2937',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{fontSize: '24px'}}>🏥</span>
                  Data Kepesertaan BPJS
                </h3>
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px'
                  }}>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Faskes Utama
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.faskesUtama || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tanggal Daftar
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.tanggalDaftar ? new Date(selectedPeserta.tanggalDaftar).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tanggal Berlaku
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.tanggalBerlaku ? new Date(selectedPeserta.tanggalBerlaku).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tanggal Berakhir
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedPeserta.tanggalBerakhir ? new Date(selectedPeserta.tanggalBerakhir).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'flex-end',
                paddingTop: '20px',
                borderTop: '1px solid #e5e7eb'
              }}>
                <button
                  onClick={handleCloseDetailModal}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#6b7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
                >
                  Tutup
                </button>
                <button
                  onClick={() => window.print()}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
                >
                  🖨️ Cetak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail Faskes Modal */}
      {showDetailFaskesModal && selectedFaskes && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            overflow: 'auto'
          }}
          onClick={handleCloseDetailFaskesModal}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '900px',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              animation: 'slideDown 0.3s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              padding: '30px',
              borderRadius: '20px 20px 0 0',
              color: 'white',
              position: 'relative'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                margin: 0
              }}>
                Detail Fasilitas Kesehatan
              </h2>
              <p style={{fontSize: '14px', opacity: 0.9, marginTop: '5px'}}>
                Informasi lengkap fasilitas kesehatan
              </p>
              <button
                onClick={handleCloseDetailFaskesModal}
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  fontSize: '24px',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
              >
                ×
              </button>
            </div>

            {/* Content */}
            <div style={{padding: '30px'}}>
              {/* Info Header */}
              <div style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                borderRadius: '15px',
                padding: '25px',
                color: 'white',
                marginBottom: '25px'
              }}>
                <div style={{fontSize: '14px', opacity: 0.9, marginBottom: '8px'}}>
                  ID Faskes
                </div>
                <div style={{fontSize: '24px', fontWeight: '700', letterSpacing: '1px'}}>
                  {selectedFaskes.idFaskes || selectedFaskes.id || '-'}
                </div>
                <div style={{fontSize: '14px', opacity: 0.9, marginTop: '15px', marginBottom: '8px'}}>
                  Nama Fasilitas Kesehatan
                </div>
                <div style={{fontSize: '20px', fontWeight: '700'}}>
                  {selectedFaskes.nama || '-'}
                </div>
              </div>

              {/* Data Faskes Section */}
              <div style={{marginBottom: '25px'}}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '15px',
                  color: '#1f2937',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{fontSize: '24px'}}>🏥</span>
                  Informasi Umum
                </h3>
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px'
                  }}>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tipe Fasilitas
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedFaskes.tipe || '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Status
                      </div>
                      <div style={{fontSize: '16px', fontWeight: '600'}}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: (selectedFaskes.status?.toUpperCase() === 'AKTIF') ? '#d1fae5' : '#fee2e2',
                          color: (selectedFaskes.status?.toUpperCase() === 'AKTIF') ? '#065f46' : '#991b1b'
                        }}>
                          {selectedFaskes.status || '-'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Tanggal Dibuat
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedFaskes.createdAt ? new Date(selectedFaskes.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lokasi Section */}
              <div style={{marginBottom: '25px'}}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  marginBottom: '15px',
                  color: '#1f2937',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{fontSize: '24px'}}>📍</span>
                  Lokasi
                </h3>
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr',
                    gap: '15px'
                  }}>
                    <div style={{gridColumn: '1 / -1'}}>
                      <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                        Alamat Lengkap
                      </div>
                      <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                        {selectedFaskes.alamat || '-'}
                      </div>
                    </div>
                    {(selectedFaskes.kota || selectedFaskes.provinsi) && (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '15px'
                      }}>
                        {selectedFaskes.kota && (
                          <div>
                            <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                              Kota
                            </div>
                            <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                              {selectedFaskes.kota}
                            </div>
                          </div>
                        )}
                        {selectedFaskes.provinsi && (
                          <div>
                            <div style={{fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '500'}}>
                              Provinsi
                            </div>
                            <div style={{fontSize: '16px', color: '#1f2937', fontWeight: '600'}}>
                              {selectedFaskes.provinsi}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'flex-end',
                paddingTop: '20px',
                borderTop: '1px solid #e5e7eb'
              }}>
                <button
                  onClick={handleCloseDetailFaskesModal}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#6b7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
                >
                  Tutup
                </button>
                <button
                  onClick={() => window.print()}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
                >
                  🖨️ Cetak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
