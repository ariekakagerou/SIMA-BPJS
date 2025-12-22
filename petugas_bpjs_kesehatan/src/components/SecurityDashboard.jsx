import { useState, useEffect, useCallback } from 'react';
import AuditLogger, { AUDIT_ACTIONS } from '../utils/AuditLogger';
import AccountLockout from '../utils/AccountLockout';
import RBAC, { PERMISSIONS } from '../utils/RBAC';

/**
 * Security Monitoring Dashboard - Enterprise Security Feature
 * Monitor security events, failed logins, audit logs
 */

const SecurityDashboard = () => {
  const [stats, setStats] = useState({
    totalLogs: 0,
    last24Hours: 0,
    lastWeek: 0,
    failedLogins: 0,
    lockedAccounts: 0,
    activeUsers: 0
  });

  const [recentAudits, setRecentAudits] = useState([]);
  const [lockoutLogs, setLockoutLogs] = useState([]);
  const [securityAlerts, setSecurityAlerts] = useState([]);

  const loadSecurityData = useCallback(() => {
    // Get audit statistics
    const auditStats = AuditLogger.getStatistics();
    
    // Get lockout logs
    const lockouts = AccountLockout.getLockoutLogs();
    
    // Get recent audit logs
    const recent = AuditLogger.getLogs(50);
    
    // Calculate failed logins in last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentFailedLogins = recent.filter(log => 
      log.action === AUDIT_ACTIONS.LOGIN_FAILED &&
      new Date(log.timestamp) >= oneDayAgo
    ).length;

    // Generate security alerts
    const alerts = generateSecurityAlerts(recent, lockouts);

    setStats({
      totalLogs: auditStats.total,
      last24Hours: auditStats.last24Hours,
      lastWeek: auditStats.lastWeek,
      failedLogins: recentFailedLogins,
      lockedAccounts: lockouts.length,
      activeUsers: Object.keys(auditStats.byUser).length
    });

    setRecentAudits(recent.slice(0, 20));
    setLockoutLogs(lockouts.slice(0, 10));
    setSecurityAlerts(alerts);
  }, []);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const generateSecurityAlerts = (logs, lockouts) => {
    const alerts = [];

    // Check for excessive failed logins
    const failedLogins = logs.filter(log => log.action === AUDIT_ACTIONS.LOGIN_FAILED);
    if (failedLogins.length > 20) {
      alerts.push({
        level: 'high',
        icon: '🚨',
        title: 'Banyak Percobaan Login Gagal',
        message: `${failedLogins.length} percobaan login gagal terdeteksi`,
        timestamp: new Date().toISOString()
      });
    }

    // Check for locked accounts
    if (lockouts.length > 0) {
      alerts.push({
        level: 'medium',
        icon: '🔒',
        title: 'Akun Terkunci',
        message: `${lockouts.length} akun terkunci karena failed login attempts`,
        timestamp: new Date().toISOString()
      });
    }

    // Check for permission denied events
    const permissionDenied = logs.filter(log => log.action === AUDIT_ACTIONS.PERMISSION_DENIED);
    if (permissionDenied.length > 10) {
      alerts.push({
        level: 'medium',
        icon: '⚠️',
        title: 'Akses Ditolak',
        message: `${permissionDenied.length} percobaan akses tanpa izin`,
        timestamp: new Date().toISOString()
      });
    }

    // Check for after-hours activity
    const afterHours = logs.filter(log => {
      const hour = new Date(log.timestamp).getHours();
      return hour < 6 || hour > 22; // Before 6 AM or after 10 PM
    });
    if (afterHours.length > 5) {
      alerts.push({
        level: 'low',
        icon: '🌙',
        title: 'Aktivitas di Luar Jam Kerja',
        message: `${afterHours.length} aktivitas terdeteksi di luar jam kerja normal`,
        timestamp: new Date().toISOString()
      });
    }

    return alerts;
  };

  const exportAuditLogs = () => {
    AuditLogger.exportToCSV();
  };

  const getActionIcon = (action) => {
    const iconMap = {
      [AUDIT_ACTIONS.LOGIN_SUCCESS]: '✅',
      [AUDIT_ACTIONS.LOGIN_FAILED]: '❌',
      [AUDIT_ACTIONS.LOGOUT]: '🚪',
      [AUDIT_ACTIONS.SESSION_TIMEOUT]: '⏰',
      [AUDIT_ACTIONS.VIEW_PESERTA]: '👀',
      [AUDIT_ACTIONS.APPROVE_KLAIM]: '✓',
      [AUDIT_ACTIONS.REJECT_KLAIM]: '✗',
      [AUDIT_ACTIONS.EXPORT_DATA]: '📤',
      [AUDIT_ACTIONS.PERMISSION_DENIED]: '🚫'
    };
    return iconMap[action] || '📝';
  };

  const getAlertColor = (level) => {
    const colorMap = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#3b82f6'
    };
    return colorMap[level] || '#64748b';
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Check permission
  if (!RBAC.hasPermission(PERMISSIONS.SECURITY_DASHBOARD)) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>🚫</div>
        <h2 style={{ color: '#991b1b' }}>Akses Ditolak</h2>
        <p style={{ color: '#64748b' }}>Anda tidak memiliki izin untuk mengakses Security Dashboard</p>
      </div>
    );
  }

  return (
    <div className="security-dashboard" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', marginBottom: '5px' }}>
            🔐 Security Monitoring Dashboard
          </h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            Monitor keamanan sistem dan aktivitas pengguna
          </p>
        </div>
        <button
          onClick={exportAuditLogs}
          style={{
            padding: '10px 20px',
            background: 'linear-gradient(135deg, #3b82f6, #1e3a8a)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          📥 Export Audit Logs
        </button>
      </div>

      {/* Security Alerts */}
      {securityAlerts.length > 0 && (
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#1e293b' }}>
            ⚠️ Security Alerts
          </h2>
          <div style={{ display: 'grid', gap: '15px' }}>
            {securityAlerts.map((alert, index) => (
              <div key={index} style={{
                padding: '15px 20px',
                background: 'white',
                borderLeft: `4px solid ${getAlertColor(alert.level)}`,
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{alert.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '3px' }}>
                      {alert.title}
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      {alert.message}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    {formatTimestamp(alert.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #3b82f6, #1e3a8a)',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>📊</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '5px' }}>
            {stats.totalLogs.toLocaleString()}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Audit Logs</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #10b981, #059669)',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>📈</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '5px' }}>
            {stats.last24Hours}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Activity (24 Jam)</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>❌</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '5px' }}>
            {stats.failedLogins}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Failed Logins (24h)</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>🔒</div>
          <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '5px' }}>
            {stats.lockedAccounts}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Locked Accounts</div>
        </div>
      </div>

      {/* Recent Audit Logs */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#1e293b' }}>
          📋 Recent Audit Logs
        </h2>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {recentAudits.map((log, index) => (
              <div key={index} style={{
                padding: '15px 20px',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
              }}>
                <span style={{ fontSize: '24px' }}>{getActionIcon(log.action)}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
                    {log.user.username} • {log.action}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
                    {JSON.stringify(log.details).substring(0, 100)}
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                  {formatTimestamp(log.timestamp)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lockout Logs */}
      {lockoutLogs.length > 0 && (
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#1e293b' }}>
            🔒 Account Lockout History
          </h2>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden'
          }}>
            {lockoutLogs.map((lockout, index) => (
              <div key={index} style={{
                padding: '15px 20px',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#1e293b' }}>
                    {lockout.username}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
                    {lockout.attempts} percobaan gagal • Lockout: {lockout.lockoutDuration} menit
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {formatTimestamp(lockout.timestamp)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityDashboard;

