import { useState, useEffect, useCallback } from 'react';

/**
 * Session Manager - Enterprise Security Feature
 * Auto logout setelah 30 menit tidak aktif
 * Warning 5 menit sebelum logout
 */

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 menit dalam milliseconds
const WARNING_TIME = 5 * 60 * 1000; // 5 menit sebelum logout

export const useSessionManager = (onLogout) => {
  const [showWarning, setShowWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(SESSION_TIMEOUT);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Reset activity timer
  const resetActivity = useCallback(() => {
    setLastActivity(Date.now());
    setShowWarning(false);
    setTimeRemaining(SESSION_TIMEOUT);
  }, []);

  // Track user activity
  useEffect(() => {
    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    
    const handleActivity = () => {
      resetActivity();
    };

    activityEvents.forEach(event => {
      document.addEventListener(event, handleActivity);
    });

    return () => {
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [resetActivity]);

  // Check session timeout
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivity;
      const remaining = SESSION_TIMEOUT - timeSinceLastActivity;

      setTimeRemaining(remaining);

      // Show warning 5 menit sebelum logout
      if (remaining <= WARNING_TIME && remaining > 0 && !showWarning) {
        setShowWarning(true);
      }

      // Auto logout jika timeout
      if (remaining <= 0) {
        clearInterval(interval);
        localStorage.setItem('logout_reason', 'session_timeout');
        onLogout();
      }
    }, 1000); // Check setiap detik

    return () => clearInterval(interval);
  }, [lastActivity, showWarning, onLogout]);

  const extendSession = () => {
    resetActivity();
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return {
    showWarning,
    timeRemaining: formatTime(timeRemaining),
    extendSession,
    resetActivity
  };
};

export const SessionWarningModal = ({ show, timeRemaining, onExtend, onLogout }) => {
  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '30px',
        maxWidth: '450px',
        width: '90%',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        animation: 'slideDown 0.3s ease-out'
      }}>
        <div style={{
          fontSize: '48px',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          ⏰
        </div>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#ef4444',
          textAlign: 'center',
          marginBottom: '15px'
        }}>
          Sesi Akan Berakhir!
        </h2>
        <p style={{
          fontSize: '16px',
          color: '#64748b',
          textAlign: 'center',
          marginBottom: '20px',
          lineHeight: '1.6'
        }}>
          Sesi Anda akan berakhir dalam <strong style={{color: '#ef4444', fontSize: '20px'}}>{timeRemaining}</strong>
          <br />
          karena tidak ada aktivitas.
        </p>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          textAlign: 'center',
          marginBottom: '25px'
        }}>
          Klik "Perpanjang Sesi" untuk melanjutkan atau "Logout" untuk keluar sekarang.
        </p>
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center'
        }}>
          <button
            onClick={onExtend}
            style={{
              flex: 1,
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Perpanjang Sesi
          </button>
          <button
            onClick={onLogout}
            style={{
              flex: 1,
              padding: '12px 24px',
              background: 'white',
              color: '#ef4444',
              border: '2px solid #ef4444',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#ef4444';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'white';
              e.target.style.color = '#ef4444';
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

