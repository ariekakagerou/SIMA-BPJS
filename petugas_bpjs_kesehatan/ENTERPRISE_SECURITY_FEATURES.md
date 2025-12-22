# 🔐 Enterprise Application Security Features

## Dokumentasi Lengkap Implementasi Security - BPJS Kesehatan Dashboard

---

## 📋 Daftar Isi

1. [Session Management](#1-session-management)
2. [Account Lockout Mechanism](#2-account-lockout-mechanism)
3. [Comprehensive Audit Trail](#3-comprehensive-audit-trail)
4. [Role-Based Access Control (RBAC)](#4-role-based-access-control-rbac)
5. [Password Policy Enforcement](#5-password-policy-enforcement)
6. [Input Validation & Sanitization](#6-input-validation--sanitization)
7. [Security Monitoring Dashboard](#7-security-monitoring-dashboard)
8. [Cara Penggunaan](#cara-penggunaan)
9. [Testing](#testing)

---

## 1. Session Management

### 📝 Deskripsi
Sistem manajemen sesi otomatis yang mencegah akses tidak sah dengan auto-logout setelah periode inaktivitas.

### ✨ Fitur
- **Auto Logout**: Otomatis logout setelah 30 menit tidak aktif
- **Warning Modal**: Peringatan 5 menit sebelum logout
- **Session Extension**: Pengguna dapat memperpanjang sesi
- **Activity Tracking**: Tracking aktivitas mouse, keyboard, scroll, touch

### 🔧 Implementasi
**File**: `src/utils/SessionManager.jsx`

```javascript
import { useSessionManager, SessionWarningModal } from './utils/SessionManager';

// Di dalam component
const sessionManager = useSessionManager(handleLogout);

// Di JSX
<SessionWarningModal 
  show={sessionManager.showWarning}
  timeRemaining={sessionManager.timeRemaining}
  onExtend={sessionManager.extendSession}
  onLogout={handleLogout}
/>
```

### ⚙️ Konfigurasi
```javascript
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 menit
const WARNING_TIME = 5 * 60 * 1000;     // 5 menit warning
```

---

## 2. Account Lockout Mechanism

### 📝 Deskripsi
Mekanisme penguncian akun otomatis untuk mencegah brute force attacks.

### ✨ Fitur
- **Failed Attempt Tracking**: Mencatat setiap percobaan login gagal
- **Auto Lockout**: Kunci akun setelah 5x percobaan gagal
- **Lockout Duration**: 15 menit masa penguncian
- **Remaining Attempts**: Menampilkan sisa percobaan login
- **Lockout Logs**: Menyimpan history penguncian akun

### 🔧 Implementasi
**File**: `src/utils/AccountLockout.js`

```javascript
import AccountLockout from './utils/AccountLockout';

// Check apakah akun terkunci
if (AccountLockout.isLocked(username)) {
  // Tampilkan pesan lockout
  setError(AccountLockout.getLockoutMessage(username));
  return;
}

// Record failed login attempt
if (loginFailed) {
  const lockoutInfo = AccountLockout.recordFailedAttempt(username);
  console.log(`Remaining attempts: ${5 - lockoutInfo.attempts}`);
}

// Clear lockout setelah login sukses
if (loginSuccess) {
  AccountLockout.clearLockout(username);
}
```

### ⚙️ Konfigurasi
```javascript
const MAX_ATTEMPTS = 5;                   // Maksimal percobaan
const LOCKOUT_DURATION = 15 * 60 * 1000;  // 15 menit
```

---

## 3. Comprehensive Audit Trail

### 📝 Deskripsi
Sistem logging komprehensif untuk mencatat semua aktivitas pengguna dan kejadian keamanan.

### ✨ Fitur
- **Action Logging**: Log semua actions (login, logout, view, create, update, delete)
- **User Tracking**: Tracking siapa melakukan apa dan kapan
- **Search & Filter**: Cari dan filter audit logs
- **Export to CSV**: Export logs untuk compliance
- **Statistics**: Statistik aktivitas pengguna
- **Date Range Query**: Query logs berdasarkan tanggal

### 🔧 Implementasi
**File**: `src/utils/AuditLogger.js`

```javascript
import AuditLogger, { AUDIT_ACTIONS } from './utils/AuditLogger';

// Log login success
AuditLogger.log(AUDIT_ACTIONS.LOGIN_SUCCESS, {
  username: user.username,
  role: user.role
});

// Log data access
AuditLogger.log(AUDIT_ACTIONS.VIEW_PESERTA, {
  tab: 'peserta',
  timestamp: new Date().toISOString()
});

// Log data modification
AuditLogger.log(AUDIT_ACTIONS.UPDATE_PESERTA, {
  pesertaId: id,
  changes: {
    before: oldData,
    after: newData
  }
});

// Get logs
const logs = AuditLogger.getLogs(50); // Get last 50 logs

// Search logs
const results = AuditLogger.searchLogs('username');

// Export logs
AuditLogger.exportToCSV();

// Get statistics
const stats = AuditLogger.getStatistics();
```

### 📊 Action Types
- `LOGIN_SUCCESS` / `LOGIN_FAILED` / `LOGOUT` / `SESSION_TIMEOUT`
- `VIEW_PESERTA` / `CREATE_PESERTA` / `UPDATE_PESERTA` / `DELETE_PESERTA`
- `APPROVE_KLAIM` / `REJECT_KLAIM` / `UPDATE_KLAIM`
- `VIEW_PEMBAYARAN` / `CREATE_PEMBAYARAN` / `UPDATE_PEMBAYARAN`
- `VIEW_FASKES` / `VIEW_LAPORAN` / `EXPORT_DATA`
- `PERMISSION_DENIED` / `ACCOUNT_LOCKED`

---

## 4. Role-Based Access Control (RBAC)

### 📝 Deskripsi
Sistem kontrol akses berbasis role dengan granular permissions.

### ✨ Fitur
- **2 Role Levels**: ADMIN (Petugas BPJS), USER (Pengguna)
- **Granular Permissions**: 40+ permissions untuk kontrol akses detail
- **Permission Checking**: Helper functions untuk cek permission
- **Protected Routes**: HOC untuk protect component
- **Permission Gate**: Conditional rendering berdasarkan permission

### 🔧 Implementasi
**Files**: 
- `src/utils/RBAC.js` - Constants & Functions
- `src/utils/RBACComponents.jsx` - React Components

```javascript
import RBAC, { PERMISSIONS } from './utils/RBAC';
import { PermissionGate, withPermission } from './utils/RBACComponents';

// Check single permission
if (RBAC.hasPermission(PERMISSIONS.KLAIM_APPROVE)) {
  // Show approve button
}

// Check multiple permissions (any)
if (RBAC.hasAnyPermission([
  PERMISSIONS.PESERTA_CREATE,
  PERMISSIONS.PESERTA_UPDATE
])) {
  // Show edit form
}

// Conditional rendering dengan PermissionGate
import { PermissionGate } from './utils/RBACComponents';

<PermissionGate permission={PERMISSIONS.KLAIM_DELETE}>
  <button onClick={handleDelete}>Delete</button>
</PermissionGate>

// Get user role
const role = RBAC.getUserRole(); // 'ADMIN', 'PETUGAS', etc.

// Check if admin
if (RBAC.isAdmin()) {
  // Admin only features
}
```

### 👥 Role Hierarchy

#### ADMIN (Petugas BPJS)
- **Full access** ke seluruh sistem (40+ permissions)
- Manage data peserta (CRUD + export)
- Approve/reject klaim
- Manage pembayaran (CRUD + export)
- Manage faskes (CRUD + export)
- View, update & respond aduan
- Generate & export laporan
- View & manage settings
- View audit logs
- Access security dashboard
- **Khusus untuk petugas BPJS Kesehatan**

#### USER (Pengguna)
- **Read-only access** untuk data
- View peserta, klaim, pembayaran, faskes
- View & create aduan (bisa membuat aduan sendiri)
- View laporan
- View settings (read-only)
- **Untuk pengguna umum yang perlu akses terbatas**

---

## 5. Password Policy Enforcement

### 📝 Deskripsi
Enforcement kebijakan password yang kuat dengan real-time validation.

### ✨ Fitur
- **Minimum Length**: 8 karakter
- **Character Requirements**: Huruf besar, kecil, angka, simbol
- **Strength Indicator**: Visual feedback kekuatan password (Lemah/Sedang/Kuat)
- **Requirements Checklist**: Real-time checklist persyaratan
- **Weak Password Detection**: Deteksi password umum/lemah

### 🔧 Implementasi
**File**: `src/components/PasswordStrength.jsx`

```javascript
import PasswordPolicy, { 
  PasswordStrengthIndicator,
  PasswordRequirements 
} from './components/PasswordStrength';

// Validate password
const validation = PasswordPolicy.validate(password);
if (!validation.isValid) {
  console.log(validation.errors); // Array of error messages
}

// Calculate strength
const strength = PasswordPolicy.calculateStrength(password); // 0-100

// Di JSX
<PasswordStrengthIndicator password={password} />
<PasswordRequirements password={password} />
```

### 📋 Password Requirements
- ✅ Minimal 8 karakter
- ✅ Huruf besar (A-Z)
- ✅ Huruf kecil (a-z)
- ✅ Angka (0-9)
- ✅ Karakter khusus (!@#$%^&*)
- ❌ Tidak boleh password umum (password, 12345678, etc.)

---

## 6. Input Validation & Sanitization

### 📝 Deskripsi
Validasi dan sanitasi input untuk mencegah XSS, SQL Injection, dan serangan lainnya.

### ✨ Fitur
- **XSS Prevention**: Deteksi dan sanitasi script injection
- **SQL Injection Prevention**: Deteksi pola SQL injection
- **Type-Specific Validation**: Email, phone, NIK, no. kartu, etc.
- **Sanitization**: Remove dangerous characters
- **File Upload Validation**: Validate file type, size, extension

### 🔧 Implementasi
**File**: `src/utils/InputValidator.js`

```javascript
import InputValidator from './utils/InputValidator';

// Sanitize input
const safe = InputValidator.sanitize(userInput);
const safeHtml = InputValidator.escapeHtml(userInput);

// Validate email
const emailValidation = InputValidator.validateEmail(email);
if (!emailValidation.isValid) {
  console.error(emailValidation.message);
}

// Validate phone
const phoneValidation = InputValidator.validatePhone(phone);
console.log(phoneValidation.cleaned); // Cleaned phone number

// Validate NIK
const nikValidation = InputValidator.validateNIK(nik);

// Validate Nomor Kartu BPJS
const kartuValidation = InputValidator.validateNomorKartu(noKartu);

// Comprehensive validation
const validation = InputValidator.validateInput(value, {
  required: true,
  type: 'email',
  minLength: 5,
  maxLength: 100,
  fieldName: 'Email'
});

if (!validation.isValid) {
  console.error(validation.errors);
}

// Check for security threats
if (InputValidator.containsSQLInjection(input)) {
  // Block input
}

if (InputValidator.containsXSS(input)) {
  // Block input
}

// Validate file upload
const fileValidation = InputValidator.validateFile(file, {
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf']
});
```

### 🛡️ Validation Methods
- `validateEmail(email)` - Email validation
- `validatePhone(phone)` - Phone number (Indonesia format)
- `validateNIK(nik)` - NIK 16 digit
- `validateNomorKartu(noKartu)` - No. Kartu BPJS 13 digit
- `validateUsername(username)` - Username alphanumeric
- `validateNama(nama)` - Nama (letters only)
- `validateTanggalLahir(tanggal)` - Date of birth
- `validateFile(file, options)` - File upload
- `validateURL(url)` - URL validation

---

## 7. Security Monitoring Dashboard

### 📝 Deskripsi
Dashboard monitoring keamanan real-time untuk administrator.

### ✨ Fitur
- **Security Statistics**: Total logs, activity 24h, failed logins, locked accounts
- **Security Alerts**: Real-time alerts untuk suspicious activities
- **Recent Audit Logs**: View 50 recent audit logs
- **Lockout History**: History akun yang terkunci
- **Export Capability**: Export audit logs ke CSV
- **Search & Filter**: Cari dan filter security events

### 🔧 Implementasi
**File**: `src/components/SecurityDashboard.jsx`

```javascript
import SecurityDashboard from './components/SecurityDashboard';

// Di App.jsx
{activeTab === 'security' && (
  <SecurityDashboard />
)}
```

### 📊 Security Alerts
Dashboard otomatis generate alerts untuk:
- **High Priority** 🚨: Multiple failed login attempts (>20)
- **Medium Priority** ⚠️: Locked accounts, permission denied (>10)
- **Low Priority** 💡: After-hours activity (before 6 AM / after 10 PM)

### 📈 Statistics Tracked
- Total audit logs
- Activity dalam 24 jam terakhir
- Activity dalam 1 minggu terakhir
- Failed logins (24h)
- Locked accounts
- Active users
- Actions by type
- Actions by user

---

## 🚀 Cara Penggunaan

### Setup

1. **Install Dependencies** (jika belum)
```bash
npm install
```

2. **File Structure**
```
petugas_bpjs_kesehatan/
├── src/
│   ├── utils/
│   │   ├── SessionManager.jsx
│   │   ├── AccountLockout.js
│   │   ├── AuditLogger.js
│   │   ├── RBAC.js
│   │   └── InputValidator.js
│   ├── components/
│   │   ├── PasswordStrength.jsx
│   │   └── SecurityDashboard.jsx
│   ├── login/
│   │   └── login.jsx (updated)
│   ├── App.jsx (updated)
│   └── App.css
```

3. **Import di App.jsx**
Sudah terintegrasi di `App.jsx`:
```javascript
import { useSessionManager, SessionWarningModal } from './utils/SessionManager'
import AuditLogger, { AUDIT_ACTIONS } from './utils/AuditLogger'
import RBAC, { PERMISSIONS } from './utils/RBAC'
import SecurityDashboard from './components/SecurityDashboard'
```

4. **Import di login.jsx**
Sudah terintegrasi di `login.jsx`:
```javascript
import AccountLockout from '../utils/AccountLockout'
import AuditLogger, { AUDIT_ACTIONS } from '../utils/AuditLogger'
```

### Testing Login Flow

1. **Normal Login**
   - Login dengan credentials valid
   - Lihat audit log di Security Dashboard
   - Session timer mulai berjalan

2. **Failed Login Test**
   - Login dengan password salah 1x → Pesan error pertama
   - Login dengan password salah 2x → Warning sisa percobaan
   - Login dengan password salah 3x → Warning kuat + saran lupa password
   - Login dengan password salah 5x → Akun terkunci 15 menit
   - Check Security Dashboard untuk lockout logs

3. **Session Timeout Test**
   - Login berhasil
   - Tidak melakukan aktivitas selama 25 menit
   - Warning modal muncul (5 menit sebelum timeout)
   - Bisa extend session atau logout
   - Jika tidak ada action → auto logout setelah 30 menit

### Testing RBAC

1. **Change User Role**
```javascript
// Di localStorage, edit user role
const user = JSON.parse(localStorage.getItem('bpjs_user'));
user.role = 'USER'; // atau 'ADMIN'
localStorage.setItem('bpjs_user', JSON.stringify(user));
// Refresh halaman
```

2. **Test Permissions**
- **USER**: Hanya bisa view data, bisa create aduan, tidak bisa edit/delete/approve
- **ADMIN**: Full access ke seluruh fitur (create, edit, delete, approve, export, security dashboard)

### Accessing Security Dashboard

1. Login sebagai **ADMIN** (Petugas BPJS)
2. Click menu **"🔐 Security Monitor"**
3. View:
   - Security statistics
   - Security alerts
   - Recent audit logs
   - Account lockout history
4. Export audit logs dengan click **"📥 Export Audit Logs"**

**Note**: Security Dashboard hanya dapat diakses oleh role ADMIN. USER tidak memiliki akses ke fitur ini.

---

## 🧪 Testing

### Manual Testing Checklist

#### ✅ Session Management
- [ ] Login dan idle 25 menit → warning muncul
- [ ] Click "Perpanjang Sesi" → timer reset
- [ ] Idle hingga 30 menit → auto logout
- [ ] Activity (click/scroll) → timer reset
- [ ] Logout manual → audit log tercatat

#### ✅ Account Lockout
- [ ] 1-2x login gagal → error message
- [ ] 3x login gagal → warning + saran lupa password
- [ ] 5x login gagal → akun terkunci 15 menit
- [ ] Check Security Dashboard → lockout log tercatat
- [ ] Wait 15 menit → akun unlock otomatis
- [ ] Login sukses → lockout info cleared

#### ✅ Audit Trail
- [ ] Setiap login → log tercatat
- [ ] View tab → log tercatat
- [ ] Logout → log tercatat
- [ ] Export audit logs → CSV downloaded
- [ ] Search audit logs → hasil sesuai
- [ ] Statistics → data correct

#### ✅ RBAC
- [ ] USER → hanya bisa view, bisa create aduan, tidak bisa edit/delete/approve
- [ ] ADMIN → full access ke seluruh fitur termasuk security dashboard
- [ ] Permission denied → audit log tercatat
- [ ] Button/menu yang tidak ada permission → hidden atau disabled

#### ✅ Password Policy
- [ ] Password < 8 char → error
- [ ] Password tanpa huruf besar → error
- [ ] Password tanpa angka → error
- [ ] Password tanpa simbol → error
- [ ] Password "password123" → weak password error
- [ ] Strength indicator → update real-time
- [ ] Requirements checklist → update real-time

#### ✅ Input Validation
- [ ] Email invalid → error message
- [ ] Phone invalid → error message
- [ ] NIK bukan 16 digit → error
- [ ] No. Kartu bukan 13 digit → error
- [ ] Input dengan `<script>` → blocked/sanitized
- [ ] Input dengan SQL syntax → blocked/sanitized

#### ✅ Security Dashboard
- [ ] Statistics → data akurat
- [ ] Security alerts → muncul saat ada threat
- [ ] Recent audit logs → update real-time
- [ ] Lockout history → tercatat
- [ ] Export logs → working
- [ ] Access tanpa permission → blocked

---

## 📊 Data Storage

### LocalStorage
- `bpjs_authenticated`: Authentication flag
- `bpjs_user`: User data (username, role, token)
- `bpjs_token`: JWT token
- `lockout_{username}`: Lockout info per user
- `lockout_logs`: Array of lockout events
- `audit_logs`: Array of audit trail logs (max 1000)

### SessionStorage
- `session_id`: Unique session identifier

### Cleanup
Untuk production, audit logs sebaiknya dikirim ke backend database untuk persistent storage dan tidak disimpan di localStorage.

---

## 🔒 Security Best Practices

### Implemented ✅
1. **Authentication**: JWT token validation
2. **Session Management**: Auto timeout, activity tracking
3. **Authorization**: Role-based access control
4. **Password Policy**: Strong password enforcement
5. **Input Validation**: XSS & SQL injection prevention
6. **Audit Trail**: Comprehensive logging
7. **Account Protection**: Lockout mechanism
8. **Monitoring**: Real-time security dashboard

### Recommendations untuk Production
1. **Backend Integration**:
   - Send audit logs ke backend database
   - Implement server-side session management
   - Store lockout data di backend
   
2. **Enhanced Security**:
   - Implement HTTPS only
   - Add CSRF protection
   - Implement rate limiting di backend
   - Add Two-Factor Authentication (2FA)
   - Encrypt sensitive data

3. **Compliance**:
   - Regular security audits
   - Backup audit logs regularly
   - Implement data retention policy
   - GDPR compliance untuk data privacy

---

## 📞 Support & Documentation

### Files Dokumentasi
- `ENTERPRISE_SECURITY_FEATURES.md` - Dokumentasi lengkap (file ini)
- Inline comments di setiap file source code

### Kontak
Untuk pertanyaan atau bantuan:
- Developer: BPJS Development Team
- Email: dev@bpjs-kesehatan.go.id

---

## 📜 License & Credits

**BPJS Kesehatan Dashboard - Enterprise Security Implementation**

Developed for: Enterprise Application Security Course
Version: 1.0.0
Date: 2024

---

**🎉 Semua 7 Fitur Enterprise Security Berhasil Diimplementasikan!**

