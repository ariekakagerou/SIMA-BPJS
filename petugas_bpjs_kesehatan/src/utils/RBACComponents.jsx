/**
 * RBAC React Components
 * Components untuk permission-based rendering
 */

import RBAC from './RBAC';

// Higher-Order Component untuk protect routes
export const withPermission = (Component, requiredPermission) => {
  return (props) => {
    if (!RBAC.hasPermission(requiredPermission)) {
      return (
        <div style={{
          padding: '40px',
          textAlign: 'center',
          background: '#fee2e2',
          borderRadius: '12px',
          margin: '20px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>
            🚫
          </div>
          <h2 style={{ color: '#991b1b', marginBottom: '10px' }}>
            Akses Ditolak
          </h2>
          <p style={{ color: '#7f1d1d' }}>
            Anda tidak memiliki izin untuk mengakses fitur ini.
          </p>
          <p style={{ color: '#991b1b', fontSize: '14px', marginTop: '10px' }}>
            Required Permission: <code>{requiredPermission}</code>
          </p>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
};

// Component untuk conditional rendering berdasarkan permission
export const PermissionGate = ({ permission, children, fallback = null }) => {
  if (!RBAC.hasPermission(permission)) {
    return fallback;
  }
  return children;
};

