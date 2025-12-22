/**
 * Input Validator & Sanitizer - Enterprise Security Feature
 * Prevent XSS, SQL Injection, and validate input data
 */

export const InputValidator = {
    // Sanitize string (remove potentially dangerous characters)
    sanitize: (input) => {
        if (typeof input !== 'string') return input;

        return input
            .replace(/[<>]/g, '') // Remove < and >
            .replace(/javascript:/gi, '') // Remove javascript: protocol
            .replace(/on\w+=/gi, '') // Remove event handlers
            .trim();
    },

    // Sanitize for HTML display (escape special chars)
    escapeHtml: (input) => {
        if (typeof input !== 'string') return input;

        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;'
        };

        return input.replace(/[&<>"'/]/g, (char) => map[char]);
    },

    // Validate email
    validateEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
            isValid: emailRegex.test(email),
            message: emailRegex.test(email) ? '' : 'Format email tidak valid'
        };
    },

    // Validate phone number (Indonesia)
    validatePhone: (phone) => {
        const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/;
        const cleaned = phone.replace(/[\s-]/g, '');

        return {
            isValid: phoneRegex.test(cleaned),
            message: phoneRegex.test(cleaned) ? '' : 'Format nomor telepon tidak valid (contoh: 081234567890)',
            cleaned: cleaned
        };
    },

    // Validate NIK (16 digit)
    validateNIK: (nik) => {
        const nikRegex = /^[0-9]{16}$/;
        return {
            isValid: nikRegex.test(nik),
            message: nikRegex.test(nik) ? '' : 'NIK harus 16 digit angka'
        };
    },

    // Validate No. Kartu BPJS (13 digit)
    validateNomorKartu: (noKartu) => {
        const kartuRegex = /^[0-9]{13}$/;
        return {
            isValid: kartuRegex.test(noKartu),
            message: kartuRegex.test(noKartu) ? '' : 'Nomor kartu BPJS harus 13 digit'
        };
    },

    // Validate username (alphanumeric, underscore, 3-20 chars)
    validateUsername: (username) => {
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        return {
            isValid: usernameRegex.test(username),
            message: usernameRegex.test(username) ?
                '' : 'Username harus 3-20 karakter (huruf, angka, underscore)'
        };
    },

    // Validate nama (only letters and spaces)
    validateNama: (nama) => {
        const namaRegex = /^[a-zA-Z\s]{2,100}$/;
        return {
            isValid: namaRegex.test(nama),
            message: namaRegex.test(nama) ?
                '' : 'Nama hanya boleh berisi huruf dan spasi (2-100 karakter)'
        };
    },

    // Validate tanggal lahir (must be in past)
    validateTanggalLahir: (tanggal) => {
        const date = new Date(tanggal);
        const now = new Date();
        const minAge = new Date();
        minAge.setFullYear(minAge.getFullYear() - 150); // Max 150 years old

        const isValidDate = date < now && date > minAge;

        return {
            isValid: isValidDate,
            message: isValidDate ? '' : 'Tanggal lahir tidak valid'
        };
    },

    // Validate number range
    validateNumberRange: (value, min, max) => {
        const num = parseFloat(value);
        const isValid = !isNaN(num) && num >= min && num <= max;

        return {
            isValid: isValid,
            message: isValid ? '' : `Nilai harus antara ${min} dan ${max}`
        };
    },

    // Validate required field
    validateRequired: (value, fieldName = 'Field') => {
        const isValid = value !== null && value !== undefined && value !== '';

        return {
            isValid: isValid,
            message: isValid ? '' : `${fieldName} wajib diisi`
        };
    },

    // Validate URL
    validateURL: (url) => {
        try {
            new URL(url);
            return {
                isValid: true,
                message: ''
            };
        } catch {
            return {
                isValid: false,
                message: 'Format URL tidak valid'
            };
        }
    },

    // Validate file upload
    validateFile: (file, options = {}) => {
        const {
            maxSize = 5 * 1024 * 1024, // 5MB default
                allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'],
                allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf']
        } = options;

        const errors = [];

        // Check file exists
        if (!file) {
            return {
                isValid: false,
                message: 'File tidak ditemukan'
            };
        }

        // Check file size
        if (file.size > maxSize) {
            errors.push(`Ukuran file maksimal ${(maxSize / 1024 / 1024).toFixed(1)}MB`);
        }

        // Check file type
        if (!allowedTypes.includes(file.type)) {
            errors.push(`Tipe file tidak diizinkan. Diizinkan: ${allowedExtensions.join(', ')}`);
        }

        // Check file extension
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
            errors.push(`Ekstensi file tidak diizinkan`);
        }

        return {
            isValid: errors.length === 0,
            message: errors.join('. ')
        };
    },

    // Validate Indonesian postal code
    validateKodePos: (kodePos) => {
        const kodePosRegex = /^[0-9]{5}$/;
        return {
            isValid: kodePosRegex.test(kodePos),
            message: kodePosRegex.test(kodePos) ? '' : 'Kode pos harus 5 digit angka'
        };
    },

    // Check for SQL injection patterns
    containsSQLInjection: (input) => {
        if (typeof input !== 'string') return false;

        const sqlPatterns = [
            /(\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b|\bCREATE\b|\bALTER\b)/gi,
            /(\bUNION\b|\bJOIN\b)/gi,
            /(--|;|\/\*|\*\/)/g,
            /(\bOR\b|\bAND\b)\s+[\d\w]+\s*=\s*[\d\w]+/gi
        ];

        return sqlPatterns.some(pattern => pattern.test(input));
    },

    // Check for XSS patterns
    containsXSS: (input) => {
        if (typeof input !== 'string') return false;

        const xssPatterns = [
            /<script[^>]*>.*?<\/script>/gi,
            /<iframe[^>]*>.*?<\/iframe>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /<embed[^>]*>/gi,
            /<object[^>]*>/gi
        ];

        return xssPatterns.some(pattern => pattern.test(input));
    },

    // Comprehensive validation
    validateInput: (value, rules = {}) => {
        const errors = [];

        // Required check
        if (rules.required) {
            const result = InputValidator.validateRequired(value, rules.fieldName);
            if (!result.isValid) errors.push(result.message);
        }

        // If empty and not required, skip other validations
        if (!value && !rules.required) {
            return { isValid: true, errors: [] };
        }

        // Type-specific validations
        if (rules.type === 'email' && value) {
            const result = InputValidator.validateEmail(value);
            if (!result.isValid) errors.push(result.message);
        }

        if (rules.type === 'phone' && value) {
            const result = InputValidator.validatePhone(value);
            if (!result.isValid) errors.push(result.message);
        }

        if (rules.type === 'nik' && value) {
            const result = InputValidator.validateNIK(value);
            if (!result.isValid) errors.push(result.message);
        }

        if (rules.type === 'nomorKartu' && value) {
            const result = InputValidator.validateNomorKartu(value);
            if (!result.isValid) errors.push(result.message);
        }

        // Length validation
        if (rules.minLength && value.length < rules.minLength) {
            errors.push(`Minimal ${rules.minLength} karakter`);
        }

        if (rules.maxLength && value.length > rules.maxLength) {
            errors.push(`Maksimal ${rules.maxLength} karakter`);
        }

        // Security checks
        if (InputValidator.containsSQLInjection(value)) {
            errors.push('Input mengandung karakter yang tidak diizinkan');
        }

        if (InputValidator.containsXSS(value)) {
            errors.push('Input mengandung kode yang tidak diizinkan');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
};

export default InputValidator;