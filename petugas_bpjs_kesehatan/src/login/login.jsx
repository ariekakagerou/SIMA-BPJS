
import { useState } from 'react';
import './login.css';
import AccountLockout from '../utils/AccountLockout';
import AuditLogger, { AUDIT_ACTIONS } from '../utils/AuditLogger';

function Login() {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [warningType, setWarningType] = useState(''); // 'error', 'warning', 'success'
    const [loginAttempts, setLoginAttempts] = useState(0); // Track percobaan login gagal

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error message saat user mulai mengetik lagi
        if (errorMsg) {
            setErrorMsg('');
            setWarningType('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Check if account is locked
        if (AccountLockout.isLocked(formData.username)) {
            setWarningType('warning');
            setErrorMsg(AccountLockout.getLockoutMessage(formData.username));
            return;
        }
        
        setIsLoading(true);
        setErrorMsg('');
        setWarningType('');

        try {
            const res = await fetch('http://localhost:5189/api/Auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    EmailOrPhone: formData.username, // backend menerima ini sebagai username/email/phone
                    Password: formData.password
                })
            });
            const data = await res.json();
            setIsLoading(false);
            
            if (!res.ok) {
                // Record failed login attempt
                const lockoutInfo = AccountLockout.recordFailedAttempt(formData.username);
                const newAttempts = lockoutInfo.attempts;
                setLoginAttempts(newAttempts);
                
                // Log failed login
                AuditLogger.log(AUDIT_ACTIONS.LOGIN_FAILED, {
                    username: formData.username,
                    attempts: newAttempts,
                    reason: data?.message || 'Invalid credentials'
                });
                
                setWarningType('error');
                
                // Pesan berbeda tergantung jumlah percobaan
                let errorMessage = '';
                const remainingAttempts = AccountLockout.getRemainingAttempts(formData.username);
                
                if (newAttempts === 1) {
                    errorMessage = '❌ Login Gagal!\n\nUsername atau password yang Anda masukkan salah. Silakan coba lagi.';
                } else if (newAttempts === 2) {
                    errorMessage = `❌ Login Gagal Lagi!\n\nIni adalah percobaan ke-2. Pastikan username dan password Anda benar.\n\nPerhatikan huruf besar/kecil pada password Anda.\n\n⚠️ Sisa percobaan: ${remainingAttempts}x`;
                } else if (newAttempts >= 3 && remainingAttempts > 0) {
                    errorMessage = `⚠️ TERLALU BANYAK PERCOBAAN GAGAL! (${newAttempts}x)\n\n❌ Username atau password masih salah.\n\n⚠️ Sisa percobaan: ${remainingAttempts}x\n\n💡 SARAN:\n• Apakah Anda lupa password?\n• Gunakan tombol "Lupa Password?" di bawah\n• Atau hubungi administrator untuk bantuan`;
                    setWarningType('warning');
                } else if (remainingAttempts === 0) {
                    errorMessage = `🔒 AKUN TERKUNCI!\n\nAkun Anda telah terkunci karena ${newAttempts}x percobaan login gagal.\n\nSilakan coba lagi dalam 15 menit atau hubungi administrator.`;
                    setWarningType('warning');
                    
                    // Log account locked
                    AuditLogger.log(AUDIT_ACTIONS.ACCOUNT_LOCKED, {
                        username: formData.username,
                        attempts: newAttempts
                    });
                }
                
                setErrorMsg(errorMessage);
                return;
            }
            
            // Cek apakah role adalah ADMIN
            if (data?.role && data.role.toUpperCase() !== 'ADMIN') {
                setWarningType('warning');
                setErrorMsg(`⚠️ AKSES DITOLAK!\n\nDashboard ini khusus untuk ADMIN BPJS Kesehatan.\n\nRole Anda: ${data.role}\n\nSilakan hubungi administrator jika Anda memerlukan akses admin.`);
                
                // Clear form untuk security
                setFormData({ username: '', password: '' });
                return;
            }
            
            // Jika ADMIN, tampilkan success message sebentar
            setWarningType('success');
            setErrorMsg('✓ Login berhasil! Mengalihkan ke dashboard...');
            setLoginAttempts(0); // Reset percobaan login
            
            // Clear lockout info
            AccountLockout.clearLockout(formData.username);
            
            // Log successful login
            AuditLogger.log(AUDIT_ACTIONS.LOGIN_SUCCESS, {
                username: data.username,
                role: data.role
            });
            
            // simpan token dan data user, flag authenticated
            localStorage.setItem('bpjs_authenticated', 'true');
            localStorage.setItem('bpjs_user', JSON.stringify({ 
                username: data.username,
                token: data.accessToken, // ← FIX: gunakan accessToken bukan token
                role: data.role
            }));
            localStorage.setItem('bpjs_token', data.accessToken); // ← FIX: gunakan accessToken bukan token
            
            // Generate session ID
            sessionStorage.setItem('session_id', `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
            
            // Redirect ke dashboard setelah delay kecil
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 800);
            
        } catch (error) {
            setIsLoading(false);
            setWarningType('error');
            setErrorMsg('❌ Gagal menghubungkan ke server.\n\nPastikan server API sedang berjalan di http://localhost:5189');
            console.error('Login error:', error);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="logo-section">
                        <img 
                            src="https://web.bpjs-kesehatan.go.id/assets/images/logo-color.svg" 
                            alt="BPJS Kesehatan Logo" 
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'block';
                            }}
                        />
                        <div className="logo-fallback" style={{display: 'none'}}>
                            <div className="logo-icon">🏥</div>
                            <h1>BPJS Kesehatan</h1>
                        </div>
                    </div>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {errorMsg && (
                        <div className={`alert-message ${warningType}`} style={{
                            padding: '15px',
                            marginBottom: '20px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '500',
                            lineHeight: '1.6',
                            whiteSpace: 'pre-line',
                            background: warningType === 'error' ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' :
                                       warningType === 'warning' ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' :
                                       'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                            color: warningType === 'error' ? '#991b1b' :
                                   warningType === 'warning' ? '#92400e' :
                                   '#065f46',
                            border: `2px solid ${warningType === 'error' ? '#fca5a5' :
                                                 warningType === 'warning' ? '#fcd34d' :
                                                 '#6ee7b7'}`,
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                            animation: 'slideDown 0.3s ease-out'
                        }}>
                            {errorMsg}
                        </div>
                    )}
                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <div className="input-wrapper">
                            <span className="input-icon">👤</span>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Masukkan username"
                                required
                                style={loginAttempts > 0 && warningType === 'error' ? {
                                    borderColor: '#ef4444',
                                    background: '#fef2f2'
                                } : {}}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Masukkan password"
                                required
                                style={loginAttempts > 0 && warningType === 'error' ? {
                                    borderColor: '#ef4444',
                                    background: '#fef2f2'
                                } : {}}
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                    </div>

                    <div className="form-options">
                        <label className="remember-me">
                            <input type="checkbox" />
                            <span>Ingat saya</span>
                        </label>
                        <a 
                            href="#" 
                            className="forgot-password"
                            style={loginAttempts >= 3 ? {
                                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                color: 'white',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                fontWeight: '700',
                                textDecoration: 'none',
                                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
                                animation: 'pulse 2s ease-in-out infinite'
                            } : {}}
                        >
                            {loginAttempts >= 3 ? '🔑 Lupa Password?' : 'Lupa password?'}
                        </a>
                    </div>

                    <button 
                        type="submit" 
                        className={`login-btn ${isLoading ? 'loading' : ''}`}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner"></span>
                                Memproses...
                            </>
                        ) : (
                            'Masuk'
                        )}
                    </button>
                </form>

                <div className="login-footer">
                    <div style={{
                        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                        padding: '12px',
                        borderRadius: '8px',
                        marginBottom: '15px',
                        border: '1px solid #bfdbfe'
                    }}>
                        <div style={{
                            fontSize: '11px',
                            color: '#1e40af',
                            fontWeight: '600',
                            marginBottom: '5px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}>
                            ℹ️ INFORMASI PENTING
                        </div>
                        <div style={{fontSize: '11px', color: '#1e3a8a', lineHeight: '1.5'}}>
                            Dashboard ini <strong>hanya untuk pengguna dengan role ADMIN</strong>. 
                            Jika Anda bukan admin, silakan hubungi administrator sistem.
                        </div>
                    </div>
                    <p style={{fontSize: '13px', color: '#64748b'}}>
                        Butuh bantuan? <a href="#" style={{color: '#3b82f6', fontWeight: '600'}}>Hubungi Administrator</a>
                    </p>
                </div>
            </div>

            <div className="login-background">
                <div className="bg-pattern"></div>
                <div className="bg-shapes">
                    <div className="shape shape-1"></div>
                    <div className="shape shape-2"></div>
                    <div className="shape shape-3"></div>
                </div>
            </div>
        </div>
    );
}

export default Login;