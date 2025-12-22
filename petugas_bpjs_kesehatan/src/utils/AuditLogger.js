/**
 * Audit Trail Logger - Enterprise Security Feature
 * Log semua actions untuk compliance & security monitoring
 */

export const AuditLogger = {
    // Log action
    log: (action, details = {}) => {
        const user = JSON.parse(localStorage.getItem('bpjs_user') || '{}');

        const auditEntry = {
            id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            user: {
                username: user.username || 'unknown',
                role: user.role || 'unknown'
            },
            action: action,
            details: details,
            ip: details.ip || 'N/A', // Bisa diambil dari backend
            userAgent: navigator.userAgent,
            sessionId: sessionStorage.getItem('session_id') || 'N/A'
        };

        // Get existing logs
        const logs = AuditLogger.getLogs();
        logs.unshift(auditEntry); // Add to beginning

        // Keep only last 1000 entries in localStorage (untuk demo)
        // Production: send ke backend database
        if (logs.length > 1000) {
            logs.pop();
        }

        localStorage.setItem('audit_logs', JSON.stringify(logs));

        // Optional: Send ke backend untuk persistent storage
        AuditLogger.sendToBackend(auditEntry);

        return auditEntry;
    },

    // Get all logs
    getLogs: (limit = null) => {
        const logs = JSON.parse(localStorage.getItem('audit_logs') || '[]');
        return limit ? logs.slice(0, limit) : logs;
    },

    // Get logs by user
    getLogsByUser: (username) => {
        const logs = AuditLogger.getLogs();
        return logs.filter(log => log.user.username === username);
    },

    // Get logs by action type
    getLogsByAction: (action) => {
        const logs = AuditLogger.getLogs();
        return logs.filter(log => log.action === action);
    },

    // Get logs by date range
    getLogsByDateRange: (startDate, endDate) => {
        const logs = AuditLogger.getLogs();
        return logs.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate >= startDate && logDate <= endDate;
        });
    },

    // Search logs
    searchLogs: (query) => {
        const logs = AuditLogger.getLogs();
        const lowerQuery = query.toLowerCase();

        return logs.filter(log =>
            log.user.username.toLowerCase().includes(lowerQuery) ||
            log.action.toLowerCase().includes(lowerQuery) ||
            JSON.stringify(log.details).toLowerCase().includes(lowerQuery)
        );
    },

    // Clear old logs (keep only last N days)
    clearOldLogs: (days = 90) => {
        const logs = AuditLogger.getLogs();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const filteredLogs = logs.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate >= cutoffDate;
        });

        localStorage.setItem('audit_logs', JSON.stringify(filteredLogs));
        return logs.length - filteredLogs.length; // Return number of deleted logs
    },

    // Export logs ke CSV
    exportToCSV: () => {
        const logs = AuditLogger.getLogs();

        const headers = ['Timestamp', 'Username', 'Role', 'Action', 'Details', 'IP', 'User Agent'];
        const csvRows = [headers.join(',')];

        logs.forEach(log => {
            const row = [
                log.timestamp,
                log.user.username,
                log.user.role,
                log.action,
                JSON.stringify(log.details).replace(/,/g, ';'),
                log.ip,
                `"${log.userAgent}"`
            ];
            csvRows.push(row.join(','));
        });

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    },

    // Send to backend (untuk production)
    sendToBackend: async(auditEntry) => {
        try {
            // Uncomment untuk production dengan backend
            /*
            await fetch('http://localhost:5189/api/AuditLog', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('bpjs_token')}`
              },
              body: JSON.stringify(auditEntry)
            });
            */
        } catch (error) {
            console.error('Failed to send audit log to backend:', error);
        }
    },

    // Get statistics
    getStatistics: () => {
        const logs = AuditLogger.getLogs();

        const stats = {
            total: logs.length,
            byAction: {},
            byUser: {},
            byDate: {},
            last24Hours: 0,
            lastWeek: 0
        };

        const now = new Date();
        const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);
        const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

        logs.forEach(log => {
            const logDate = new Date(log.timestamp);
            const dateKey = logDate.toISOString().split('T')[0];

            // Count by action
            stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;

            // Count by user
            stats.byUser[log.user.username] = (stats.byUser[log.user.username] || 0) + 1;

            // Count by date
            stats.byDate[dateKey] = (stats.byDate[dateKey] || 0) + 1;

            // Count recent logs
            if (logDate >= oneDayAgo) stats.last24Hours++;
            if (logDate >= oneWeekAgo) stats.lastWeek++;
        });

        return stats;
    }
};

// Action Types Constants
export const AUDIT_ACTIONS = {
    // Authentication
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGIN_FAILED: 'LOGIN_FAILED',
    LOGOUT: 'LOGOUT',
    SESSION_TIMEOUT: 'SESSION_TIMEOUT',
    ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',

    // Data Access
    VIEW_PESERTA: 'VIEW_PESERTA',
    VIEW_KLAIM: 'VIEW_KLAIM',
    VIEW_PEMBAYARAN: 'VIEW_PEMBAYARAN',
    VIEW_FASKES: 'VIEW_FASKES',
    VIEW_LAPORAN: 'VIEW_LAPORAN',

    // Data Modification
    CREATE_PESERTA: 'CREATE_PESERTA',
    UPDATE_PESERTA: 'UPDATE_PESERTA',
    DELETE_PESERTA: 'DELETE_PESERTA',

    APPROVE_KLAIM: 'APPROVE_KLAIM',
    REJECT_KLAIM: 'REJECT_KLAIM',
    UPDATE_KLAIM: 'UPDATE_KLAIM',

    CREATE_PEMBAYARAN: 'CREATE_PEMBAYARAN',
    UPDATE_PEMBAYARAN: 'UPDATE_PEMBAYARAN',

    // Export & Reports
    EXPORT_DATA: 'EXPORT_DATA',
    GENERATE_REPORT: 'GENERATE_REPORT',

    // Security
    PASSWORD_CHANGE: 'PASSWORD_CHANGE',
    PASSWORD_RESET: 'PASSWORD_RESET',
    PERMISSION_DENIED: 'PERMISSION_DENIED',

    // System
    SETTINGS_CHANGE: 'SETTINGS_CHANGE'
};

export default AuditLogger;