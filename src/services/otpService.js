/**
 * OTP Service — Connects to backend Twilio SMS API
 * 
 * Features:
 * - Calls backend /api/otp/send and /api/otp/verify endpoints
 * - Falls back to local demo mode if backend is unreachable
 * - Phone number validation with country code support
 * - Display formatting helpers
 */

// Backend API base URL
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================
// HELPERS
// ============================================

/**
 * Validate phone number (Indian format + international)
 * Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, XXXXXXXXXX, +1XXXXXXXXXX, etc.
 */
const validatePhone = (phone) => {
    // eslint-disable-next-line no-useless-escape
    const cleaned = phone.replace(/[\s\-()]/g, '');

    // Must be digits, optionally starting with +
    if (!/^\+?\d{10,15}$/.test(cleaned)) {
        return { valid: false, error: 'Invalid phone number format' };
    }

    // Extract digits only
    const digitsOnly = cleaned.replace(/\D/g, '');

    // Indian numbers: 10 digits or 12 digits (with 91 prefix)
    if (digitsOnly.length === 10) {
        return { valid: true, normalized: '+91' + digitsOnly };
    }
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
        return { valid: true, normalized: '+' + digitsOnly };
    }
    // International numbers (11-15 digits)
    if (digitsOnly.length >= 11 && digitsOnly.length <= 15) {
        return { valid: true, normalized: '+' + digitsOnly };
    }

    return { valid: false, error: 'Please enter a valid 10-digit mobile number' };
};

/**
 * Local demo OTP generation (fallback when backend is down)
 */
const generateDemoOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Local fallback store (used when backend is unreachable)
const localOtpStore = {};

// ============================================
// PUBLIC API
// ============================================

const otpService = {
    /**
     * Send OTP to a phone number via backend Twilio API
     * Falls back to local demo mode if backend is unreachable
     */
    sendOTP: async (phone) => {
        // 1. Validate phone locally first
        const validation = validatePhone(phone);
        if (!validation.valid) {
            return { success: false, error: validation.error };
        }

        const normalizedPhone = validation.normalized;

        try {
            // 2. Call backend API
            const response = await fetch(`${API_BASE}/api/otp/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: normalizedPhone })
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || 'Failed to send OTP',
                    rateLimited: data.rateLimited || false
                };
            }

            return {
                success: true,
                message: data.message,
                phone: data.phone,
                demoOTP: data.demoOTP || null,
                expiresIn: data.expiresIn || 300,
                smsSent: data.smsSent || false
            };

        } catch (networkError) {
            // Backend is unreachable — fall back to local demo mode
            console.warn('Backend unreachable, using local demo OTP:', networkError.message);

            const otp = generateDemoOTP();
            localOtpStore[normalizedPhone] = {
                otp,
                expiresAt: Date.now() + 5 * 60 * 1000,
                attempts: 0
            };

            return {
                success: true,
                message: `OTP generated (offline demo) for ${normalizedPhone}`,
                phone: normalizedPhone,
                demoOTP: otp,
                expiresIn: 300,
                smsSent: false,
                offline: true
            };
        }
    },

    /**
     * Verify OTP via backend API
     * Falls back to local verification if backend is unreachable
     */
    verifyOTP: async (phone, otp) => {
        const validation = validatePhone(phone);
        if (!validation.valid) {
            return { success: false, error: validation.error };
        }

        const normalizedPhone = validation.normalized;

        try {
            // Call backend API
            const response = await fetch(`${API_BASE}/api/otp/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: normalizedPhone, otp: otp.toString() })
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || 'Verification failed',
                    expired: data.expired || false,
                    maxAttemptsReached: data.maxAttemptsReached || false,
                    attemptsRemaining: data.attemptsRemaining
                };
            }

            return {
                success: true,
                message: data.message,
                phone: data.phone,
                token: data.token
            };

        } catch (networkError) {
            // Backend is unreachable — try local verification
            console.warn('Backend unreachable, using local OTP verification:', networkError.message);

            const record = localOtpStore[normalizedPhone];
            if (!record) {
                return { success: false, error: 'No OTP found. Please request a new OTP.' };
            }

            if (Date.now() > record.expiresAt) {
                delete localOtpStore[normalizedPhone];
                return { success: false, error: 'OTP has expired. Please request a new one.', expired: true };
            }

            record.attempts += 1;
            if (record.attempts > 5) {
                delete localOtpStore[normalizedPhone];
                return {
                    success: false,
                    error: 'Maximum attempts exceeded. Please request a new OTP.',
                    maxAttemptsReached: true
                };
            }

            if (record.otp !== otp.toString()) {
                const remaining = 5 - record.attempts;
                return {
                    success: false,
                    error: `Invalid OTP. ${remaining} attempt(s) remaining.`,
                    attemptsRemaining: remaining
                };
            }

            delete localOtpStore[normalizedPhone];
            return {
                success: true,
                message: 'Phone number verified successfully!',
                phone: normalizedPhone
            };
        }
    },

    /**
     * Check if an OTP is still active for a phone (local check)
     */
    hasActiveOTP: (phone) => {
        const validation = validatePhone(phone);
        if (!validation.valid) return false;

        const record = localOtpStore[validation.normalized];
        if (!record) return false;
        if (Date.now() > record.expiresAt) {
            delete localOtpStore[validation.normalized];
            return false;
        }
        return true;
    },

    /**
     * Validate phone number format
     */
    validatePhone,

    /**
     * Register a new user after OTP verification (calls backend MySQL)
     */
    registerUser: async (phone, name, token) => {
        const validation = validatePhone(phone);
        if (!validation.valid) {
            return { success: false, error: validation.error };
        }

        try {
            const headers = { 'Content-Type': 'application/json' };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_BASE}/api/otp/register`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ phone: validation.normalized, name })
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error || 'Registration failed' };
            }

            return {
                success: true,
                message: data.message,
                user: data.user,
                token: data.token,
                isNewUser: data.isNewUser
            };

        } catch (networkError) {
            console.warn('Backend unreachable for registration:', networkError.message);
            // Fallback: create local user object
            return {
                success: true,
                message: `Welcome ${name}!`,
                user: {
                    id: Date.now(),
                    name,
                    phone: validation.normalized,
                    role: 'patient',
                    avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
                    phone_verified: true,
                    verification_status: 'verified'
                },
                token: null,
                isNewUser: true,
                offline: true
            };
        }
    },

    /**
     * Check if a phone number is already registered in MySQL
     */
    checkPhone: async (phone) => {
        const validation = validatePhone(phone);
        if (!validation.valid) {
            return { success: false, error: validation.error };
        }

        try {
            const response = await fetch(`${API_BASE}/api/otp/check-phone`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: validation.normalized })
            });

            const data = await response.json();
            return {
                success: true,
                registered: data.registered || false,
                phone: data.phone,
                userName: data.userName || null
            };

        } catch (networkError) {
            console.warn('Backend unreachable for phone check:', networkError.message);
            return { success: true, registered: false, phone: validation.normalized, offline: true };
        }
    },

    /**
     * Format phone for display: +91 XXXXX XXXXX
     */
    formatPhoneDisplay: (phone) => {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 12 && cleaned.startsWith('91')) {
            return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
        }
        if (cleaned.length === 10) {
            return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
        }
        return phone;
    }
};

export default otpService;
