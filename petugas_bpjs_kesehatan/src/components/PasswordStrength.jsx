import { useState, useEffect } from 'react';

/**
 * Password Strength Validator - Enterprise Security Feature
 * Enforce strong password policy
 */

export const PasswordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxLength: 128,

  // Validate password against policy
  validate: (password) => {
    const errors = [];
    
    if (!password || password.length < PasswordPolicy.minLength) {
      errors.push(`Minimal ${PasswordPolicy.minLength} karakter`);
    }
    
    if (password && password.length > PasswordPolicy.maxLength) {
      errors.push(`Maksimal ${PasswordPolicy.maxLength} karakter`);
    }
    
    if (PasswordPolicy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Harus ada huruf besar (A-Z)');
    }
    
    if (PasswordPolicy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Harus ada huruf kecil (a-z)');
    }
    
    if (PasswordPolicy.requireNumbers && !/[0-9]/.test(password)) {
      errors.push('Harus ada angka (0-9)');
    }
    
    if (PasswordPolicy.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Harus ada karakter khusus (!@#$%^&*)');
    }

    // Check common weak passwords
    const weakPasswords = ['password', '12345678', 'qwerty', 'admin123', 'bpjs2024'];
    if (weakPasswords.some(weak => password.toLowerCase().includes(weak))) {
      errors.push('Password terlalu umum dan mudah ditebak');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  },

  // Calculate password strength (0-100)
  calculateStrength: (password) => {
    if (!password) return 0;
    
    let strength = 0;
    
    // Length bonus
    if (password.length >= 8) strength += 20;
    if (password.length >= 12) strength += 10;
    if (password.length >= 16) strength += 10;
    
    // Character variety
    if (/[a-z]/.test(password)) strength += 15;
    if (/[A-Z]/.test(password)) strength += 15;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength += 15;
    
    return Math.min(100, strength);
  },

  // Get strength level
  getStrengthLevel: (strength) => {
    if (strength < 40) return { level: 'Lemah', color: '#ef4444' };
    if (strength < 70) return { level: 'Sedang', color: '#f59e0b' };
    return { level: 'Kuat', color: '#10b981' };
  }
};

export const PasswordStrengthIndicator = ({ password }) => {
  const [strength, setStrength] = useState(0);
  const [strengthLevel, setStrengthLevel] = useState({ level: 'Lemah', color: '#ef4444' });

  useEffect(() => {
    const newStrength = PasswordPolicy.calculateStrength(password);
    setStrength(newStrength);
    setStrengthLevel(PasswordPolicy.getStrengthLevel(newStrength));
  }, [password]);

  if (!password) return null;

  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '5px'
      }}>
        <span style={{ fontSize: '12px', color: '#64748b' }}>
          Kekuatan Password:
        </span>
        <span style={{
          fontSize: '12px',
          fontWeight: '600',
          color: strengthLevel.color
        }}>
          {strengthLevel.level}
        </span>
      </div>
      
      {/* Strength Bar */}
      <div style={{
        width: '100%',
        height: '6px',
        background: '#e5e7eb',
        borderRadius: '3px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${strength}%`,
          height: '100%',
          background: strengthLevel.color,
          transition: 'all 0.3s ease',
          borderRadius: '3px'
        }} />
      </div>
    </div>
  );
};

export const PasswordRequirements = ({ password }) => {
  const requirements = [
    { label: 'Minimal 8 karakter', test: (pwd) => pwd && pwd.length >= 8 },
    { label: 'Huruf besar (A-Z)', test: (pwd) => /[A-Z]/.test(pwd) },
    { label: 'Huruf kecil (a-z)', test: (pwd) => /[a-z]/.test(pwd) },
    { label: 'Angka (0-9)', test: (pwd) => /[0-9]/.test(pwd) },
    { label: 'Karakter khusus (!@#$%^&*)', test: (pwd) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd) }
  ];

  return (
    <div style={{
      marginTop: '10px',
      padding: '12px',
      background: '#f8fafc',
      borderRadius: '8px',
      border: '1px solid #e5e7eb'
    }}>
      <div style={{
        fontSize: '12px',
        fontWeight: '600',
        color: '#374151',
        marginBottom: '8px'
      }}>
        Persyaratan Password:
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {requirements.map((req, index) => {
          const isValid = req.test(password);
          return (
            <div key={index} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              color: isValid ? '#10b981' : '#94a3b8'
            }}>
              <span style={{ fontSize: '14px' }}>
                {isValid ? '✓' : '○'}
              </span>
              <span style={{ fontWeight: isValid ? '500' : '400' }}>
                {req.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PasswordPolicy;

