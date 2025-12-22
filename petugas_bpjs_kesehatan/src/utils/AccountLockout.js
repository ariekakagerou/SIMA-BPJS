/**
 * Account Lockout Manager - Enterprise Security Feature
 * Lock account setelah 5x failed login attempts
 * Lockout duration: 15 menit
 */

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 menit dalam milliseconds

export const AccountLockout = {
    // Get lockout info untuk username
    getLockoutInfo: (username) => {
        const key = `lockout_${username}`;
        const data = localStorage.getItem(key);
        if (!data) return null;

        try {
            return JSON.parse(data);
        } catch {
            return null;
        }
    },

    // Check apakah account sedang terkunci
    isLocked: (username) => {
        const lockoutInfo = AccountLockout.getLockoutInfo(username);
        if (!lockoutInfo) return false;

        const now = Date.now();
        const lockoutEnd = lockoutInfo.lockedUntil;

        // Jika sudah lewat lockout time, hapus lockout
        if (now >= lockoutEnd) {
            AccountLockout.clearLockout(username);
            return false;
        }

        return true;
    },

    // Get remaining lockout time dalam menit
    getRemainingTime: (username) => {
        const lockoutInfo = AccountLockout.getLockoutInfo(username);
        if (!lockoutInfo) return 0;

        const now = Date.now();
        const remaining = lockoutInfo.lockedUntil - now;

        if (remaining <= 0) {
            AccountLockout.clearLockout(username);
            return 0;
        }

        return Math.ceil(remaining / 60000); // Convert to minutes
    },

    // Record failed login attempt
    recordFailedAttempt: (username) => {
        const key = `lockout_${username}`;
        let lockoutInfo = AccountLockout.getLockoutInfo(username);

        if (!lockoutInfo) {
            lockoutInfo = {
                attempts: 0,
                firstAttempt: Date.now(),
                lockedUntil: null
            };
        }

        lockoutInfo.attempts += 1;
        lockoutInfo.lastAttempt = Date.now();

        // Jika mencapai max attempts, lock account
        if (lockoutInfo.attempts >= MAX_ATTEMPTS) {
            lockoutInfo.lockedUntil = Date.now() + LOCKOUT_DURATION;

            // Log lockout event
            AccountLockout.logLockoutEvent(username, lockoutInfo.attempts);
        }

        localStorage.setItem(key, JSON.stringify(lockoutInfo));
        return lockoutInfo;
    },

    // Clear lockout (biasanya setelah successful login atau lockout expired)
    clearLockout: (username) => {
        const key = `lockout_${username}`;
        localStorage.removeItem(key);
    },

    // Get current attempt count
    getAttemptCount: (username) => {
        const lockoutInfo = AccountLockout.getLockoutInfo(username);
        return lockoutInfo ? lockoutInfo.attempts : 0;
    },

    // Get remaining attempts before lockout
    getRemainingAttempts: (username) => {
        const attempts = AccountLockout.getAttemptCount(username);
        return Math.max(0, MAX_ATTEMPTS - attempts);
    },

    // Log lockout event untuk audit trail
    logLockoutEvent: (username, attempts) => {
        const lockoutLogs = JSON.parse(localStorage.getItem('lockout_logs') || '[]');
        lockoutLogs.push({
            username,
            attempts,
            timestamp: new Date().toISOString(),
            lockoutDuration: LOCKOUT_DURATION / 60000, // dalam menit
            reason: 'Too many failed login attempts'
        });

        // Keep only last 100 lockout events
        if (lockoutLogs.length > 100) {
            lockoutLogs.shift();
        }

        localStorage.setItem('lockout_logs', JSON.stringify(lockoutLogs));
    },

    // Get all lockout logs (untuk security dashboard)
    getLockoutLogs: () => {
        return JSON.parse(localStorage.getItem('lockout_logs') || '[]');
    },

    // Format lockout message
    getLockoutMessage: (username) => {
        const remainingMinutes = AccountLockout.getRemainingTime(username);
        return `🔒 Akun Anda terkunci karena terlalu banyak percobaan login gagal.\n\nSilakan coba lagi dalam ${remainingMinutes} menit.\n\nJika Anda lupa password, gunakan fitur "Lupa Password".`;
    }
};

export default AccountLockout;