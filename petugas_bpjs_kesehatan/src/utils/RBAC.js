/**
 * Role-Based Access Control (RBAC) - Enterprise Security Feature
 * Granular permissions untuk setiap role
 */

// Define all permissions
export const PERMISSIONS = {
    // Dashboard
    DASHBOARD_VIEW: 'dashboard.view',

    // Peserta Management
    PESERTA_VIEW: 'peserta.view',
    PESERTA_CREATE: 'peserta.create',
    PESERTA_UPDATE: 'peserta.update',
    PESERTA_DELETE: 'peserta.delete',
    PESERTA_EXPORT: 'peserta.export',

    // Klaim Management
    KLAIM_VIEW: 'klaim.view',
    KLAIM_CREATE: 'klaim.create',
    KLAIM_UPDATE: 'klaim.update',
    KLAIM_APPROVE: 'klaim.approve',
    KLAIM_REJECT: 'klaim.reject',
    KLAIM_DELETE: 'klaim.delete',
    KLAIM_EXPORT: 'klaim.export',

    // Pembayaran
    PEMBAYARAN_VIEW: 'pembayaran.view',
    PEMBAYARAN_CREATE: 'pembayaran.create',
    PEMBAYARAN_UPDATE: 'pembayaran.update',
    PEMBAYARAN_DELETE: 'pembayaran.delete',
    PEMBAYARAN_EXPORT: 'pembayaran.export',

    // Faskes Management
    FASKES_VIEW: 'faskes.view',
    FASKES_CREATE: 'faskes.create',
    FASKES_UPDATE: 'faskes.update',
    FASKES_DELETE: 'faskes.delete',
    FASKES_EXPORT: 'faskes.export',

    // Aduan
    ADUAN_VIEW: 'aduan.view',
    ADUAN_CREATE: 'aduan.create',
    ADUAN_UPDATE: 'aduan.update',
    ADUAN_DELETE: 'aduan.delete',
    ADUAN_RESPOND: 'aduan.respond',

    // Laporan
    LAPORAN_VIEW: 'laporan.view',
    LAPORAN_GENERATE: 'laporan.generate',
    LAPORAN_EXPORT: 'laporan.export',

    // User Management
    USER_VIEW: 'user.view',
    USER_CREATE: 'user.create',
    USER_UPDATE: 'user.update',
    USER_DELETE: 'user.delete',

    // Settings
    SETTINGS_VIEW: 'settings.view',
    SETTINGS_UPDATE: 'settings.update',

    // Audit & Security
    AUDIT_VIEW: 'audit.view',
    AUDIT_EXPORT: 'audit.export',
    SECURITY_DASHBOARD: 'security.dashboard'
};

// Define roles with their permissions
export const ROLES = {
    ADMIN: {
        name: 'Admin (Petugas BPJS)',
        permissions: Object.values(PERMISSIONS), // Full access untuk petugas
        description: 'Petugas BPJS dengan akses penuh ke seluruh sistem'
    },

    USER: {
        name: 'User (Pengguna)',
        permissions: [
            PERMISSIONS.DASHBOARD_VIEW,

            // View only permissions untuk pengguna
            PERMISSIONS.PESERTA_VIEW,
            PERMISSIONS.KLAIM_VIEW,
            PERMISSIONS.PEMBAYARAN_VIEW,
            PERMISSIONS.FASKES_VIEW,
            PERMISSIONS.ADUAN_VIEW,
            PERMISSIONS.ADUAN_CREATE, // User bisa buat aduan
            PERMISSIONS.LAPORAN_VIEW,
            PERMISSIONS.SETTINGS_VIEW
        ],
        description: 'Pengguna dengan akses terbatas (read-only + create aduan)'
    }
};

export const RBAC = {
    // Check if user has permission
    hasPermission: (permission) => {
        const user = JSON.parse(localStorage.getItem('bpjs_user') || '{}');
        const userRole = user.role || 'USER';

        const roleConfig = ROLES[userRole];
        if (!roleConfig) return false;

        return roleConfig.permissions.includes(permission);
    },

    // Check if user has any of the permissions
    hasAnyPermission: (permissions) => {
        return permissions.some(permission => RBAC.hasPermission(permission));
    },

    // Check if user has all permissions
    hasAllPermissions: (permissions) => {
        return permissions.every(permission => RBAC.hasPermission(permission));
    },

    // Get user's role
    getUserRole: () => {
        const user = JSON.parse(localStorage.getItem('bpjs_user') || '{}');
        return user.role || 'USER';
    },

    // Get user's permissions
    getUserPermissions: () => {
        const userRole = RBAC.getUserRole();
        const roleConfig = ROLES[userRole];
        return roleConfig ? roleConfig.permissions : [];
    },

    // Check if user is admin (petugas)
    isAdmin: () => {
        const role = RBAC.getUserRole();
        return role === 'ADMIN';
    },

    // Check if user is regular user (pengguna)
    isUser: () => {
        return RBAC.getUserRole() === 'USER';
    },

    // Get role display name
    getRoleDisplayName: (role) => {
        const roleConfig = ROLES[role];
        return roleConfig ? roleConfig.name : role;
    },

    // Get role description
    getRoleDescription: (role) => {
        const roleConfig = ROLES[role];
        return roleConfig ? roleConfig.description : '';
    },

    // Get all available roles
    getAllRoles: () => {
        return Object.keys(ROLES).map(key => ({
            key: key,
            name: ROLES[key].name,
            description: ROLES[key].description,
            permissionCount: ROLES[key].permissions.length
        }));
    }
};

export default RBAC;