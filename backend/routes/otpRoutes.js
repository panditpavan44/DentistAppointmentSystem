/**
 * OTP Routes — Twilio SMS-based OTP Authentication with MySQL
 * 
 * Endpoints:
 *   POST /api/otp/send          — Send OTP to phone
 *   POST /api/otp/verify        — Verify OTP, find/flag user in DB, return JWT
 *   POST /api/otp/register      — Complete registration (new user provides name)
 *   POST /api/otp/check-phone   — Check if phone already registered in DB
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

// Import User model (will be available when DB is connected)
let User = null;
try {
    User = require('../models').User;
} catch (e) {
    console.warn('⚠️ User model not available for OTP routes');
}

// ============================================
// TWILIO CLIENT
// ============================================
let twilioClient = null;
let twilioAvailable = false;

try {
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        const twilio = require('twilio');
        twilioClient = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );
        twilioAvailable = true;
        console.log('✅ Twilio client initialized successfully');
    } else {
        console.warn('⚠️ Twilio credentials missing; OTP will run in demo mode.');
    }
} catch (err) {
    console.error('❌ Error initializing Twilio:', err.message);
}

// ============================================
// IN-MEMORY OTP STORE (use Redis in production)
// ============================================
const otpStore = {};
const rateLimitStore = {};

// Cleanup expired OTPs every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const phone of Object.keys(otpStore)) {
        if (now > otpStore[phone].expiresAt) {
            delete otpStore[phone];
        }
    }
    for (const phone of Object.keys(rateLimitStore)) {
        rateLimitStore[phone] = rateLimitStore[phone].filter(ts => now - ts < 10 * 60 * 1000);
        if (rateLimitStore[phone].length === 0) delete rateLimitStore[phone];
    }
}, 10 * 60 * 1000);

// ============================================
// HELPERS
// ============================================

const hashOTP = (otp) => {
    return crypto.createHash('sha256').update(otp + process.env.JWT_SECRET).digest('hex');
};

const generateOTP = () => {
    return crypto.randomInt(100000, 999999).toString();
};

const validatePhone = (phone) => {
    if (!phone || typeof phone !== 'string') {
        return { valid: false, error: 'Phone number is required' };
    }
    const cleaned = phone.replace(/[\s\-()]/g, '');
    if (!/^\+?\d{10,15}$/.test(cleaned)) {
        return { valid: false, error: 'Invalid phone number format' };
    }
    const digitsOnly = cleaned.replace(/\D/g, '');
    if (digitsOnly.length === 10) return { valid: true, normalized: '+91' + digitsOnly };
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) return { valid: true, normalized: '+' + digitsOnly };
    if (digitsOnly.length >= 11 && digitsOnly.length <= 15) return { valid: true, normalized: '+' + digitsOnly };
    return { valid: false, error: 'Please enter a valid 10-digit mobile number' };
};

const checkRateLimit = (phone) => {
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const maxRequests = 3;
    if (!rateLimitStore[phone]) rateLimitStore[phone] = [];
    rateLimitStore[phone] = rateLimitStore[phone].filter(ts => now - ts < windowMs);
    if (rateLimitStore[phone].length >= maxRequests) {
        const waitSeconds = Math.ceil((windowMs - (now - rateLimitStore[phone][0])) / 1000);
        return { allowed: false, error: `Too many OTP requests. Try again in ${Math.ceil(waitSeconds / 60)} minute(s).`, waitSeconds };
    }
    return { allowed: true };
};

/** Generate JWT token for a user */
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, phone: user.phone, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

/** Format user object for response (exclude password) */
const formatUserResponse = (user) => {
    const u = user.toJSON ? user.toJSON() : user;
    const { password, ...userWithoutPassword } = u;
    return userWithoutPassword;
};

// ============================================
// RATE LIMITER (per IP)
// ============================================
const otpRateLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 10,
    message: { success: false, error: 'Too many requests from this IP. Please try again later.' }
});

// ============================================
// POST /api/otp/send — Send OTP
// ============================================
router.post('/send', otpRateLimiter, async (req, res) => {
    try {
        const { phone } = req.body;

        const validation = validatePhone(phone);
        if (!validation.valid) {
            return res.status(400).json({ success: false, error: validation.error });
        }

        const normalizedPhone = validation.normalized;

        const rateCheck = checkRateLimit(normalizedPhone);
        if (!rateCheck.allowed) {
            return res.status(429).json({ success: false, error: rateCheck.error, rateLimited: true });
        }

        const otp = generateOTP();
        const hashedOtp = hashOTP(otp);

        otpStore[normalizedPhone] = {
            hash: hashedOtp,
            expiresAt: Date.now() + 5 * 60 * 1000,
            attempts: 0,
            maxAttempts: 5,
            createdAt: Date.now()
        };

        if (!rateLimitStore[normalizedPhone]) rateLimitStore[normalizedPhone] = [];
        rateLimitStore[normalizedPhone].push(Date.now());

        let smsSent = false;
        let demoOTP = null;

        if (twilioAvailable && twilioClient) {
            try {
                const message = await twilioClient.messages.create({
                    body: `🦷 Bliss Dental Care - Your OTP is: ${otp}. Valid for 5 minutes. Do not share this code.`,
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: normalizedPhone
                });
                smsSent = true;
                console.log(`✅ SMS sent to ${normalizedPhone}, SID: ${message.sid}`);
            } catch (twilioError) {
                console.error('❌ Twilio SMS Error:', twilioError.message);
                demoOTP = otp;
                console.log(`📱 [DEMO MODE] OTP for ${normalizedPhone}: ${otp}`);
            }
        } else {
            demoOTP = otp;
            console.log(`📱 [DEMO MODE] OTP for ${normalizedPhone}: ${otp}`);
        }

        const response = {
            success: true,
            message: smsSent ? `OTP sent to ${normalizedPhone}` : `OTP generated (demo mode) for ${normalizedPhone}`,
            phone: normalizedPhone,
            expiresIn: 300,
            smsSent
        };
        if (demoOTP) response.demoOTP = demoOTP;

        return res.json(response);

    } catch (error) {
        console.error('OTP Send Error:', error);
        return res.status(500).json({ success: false, error: 'Failed to send OTP. Please try again.' });
    }
});

// ============================================
// POST /api/otp/verify — Verify OTP + Auto-login from DB
// ============================================
router.post('/verify', otpRateLimiter, async (req, res) => {
    try {
        const { phone, otp } = req.body;

        const validation = validatePhone(phone);
        if (!validation.valid) {
            return res.status(400).json({ success: false, error: validation.error });
        }

        const normalizedPhone = validation.normalized;

        if (!otp || typeof otp !== 'string' || otp.length !== 6 || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({ success: false, error: 'Invalid OTP format. Must be 6 digits.' });
        }

        const record = otpStore[normalizedPhone];
        if (!record) {
            return res.status(400).json({ success: false, error: 'No OTP found. Please request a new OTP.' });
        }

        if (Date.now() > record.expiresAt) {
            delete otpStore[normalizedPhone];
            return res.status(400).json({ success: false, error: 'OTP has expired. Please request a new one.', expired: true });
        }

        if (record.attempts >= record.maxAttempts) {
            delete otpStore[normalizedPhone];
            return res.status(400).json({ success: false, error: 'Maximum verification attempts exceeded. Please request a new OTP.', maxAttemptsReached: true });
        }

        record.attempts += 1;

        const inputHash = hashOTP(otp);
        if (inputHash !== record.hash) {
            const remaining = record.maxAttempts - record.attempts;
            return res.status(400).json({ success: false, error: `Invalid OTP. ${remaining} attempt(s) remaining.`, attemptsRemaining: remaining });
        }

        // OTP verified — delete from store
        delete otpStore[normalizedPhone];

        console.log(`✅ Phone verified: ${normalizedPhone}`);

        // ========== MySQL Integration ==========
        let user = null;
        let isNewUser = true;

        if (User) {
            try {
                // Check if user exists in DB by phone
                user = await User.findOne({ where: { phone: normalizedPhone } });

                if (user) {
                    // Existing user — update last_login_at and phone_verified
                    isNewUser = false;
                    await user.update({
                        phone_verified: true,
                        verification_status: 'verified',
                        last_login_at: new Date()
                    });
                    console.log(`✅ Existing user logged in: ${user.name} (ID: ${user.id})`);
                }
            } catch (dbError) {
                console.warn('⚠️ DB lookup failed, continuing without DB:', dbError.message);
            }
        }

        // Generate JWT
        const tokenPayload = user
            ? { id: user.id, phone: normalizedPhone, role: user.role }
            : { phone: normalizedPhone, verified: true };

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '7d' });

        const response = {
            success: true,
            message: 'Phone number verified successfully!',
            phone: normalizedPhone,
            token,
            isNewUser
        };

        if (user) {
            response.user = formatUserResponse(user);
        }

        return res.json(response);

    } catch (error) {
        console.error('OTP Verify Error:', error);
        return res.status(500).json({ success: false, error: 'Verification failed. Please try again.' });
    }
});

// ============================================
// POST /api/otp/register — Complete new user registration
// ============================================
router.post('/register', async (req, res) => {
    try {
        const { phone, name, gender, dateOfBirth } = req.body;

        // Validate inputs
        if (!phone || !name || !name.trim()) {
            return res.status(400).json({ success: false, error: 'Phone and name are required.' });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({ success: false, error: 'Name must be at least 2 characters.' });
        }

        const validation = validatePhone(phone);
        if (!validation.valid) {
            return res.status(400).json({ success: false, error: validation.error });
        }

        const normalizedPhone = validation.normalized;

        // Verify JWT from OTP verification
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                if (decoded.phone !== normalizedPhone) {
                    return res.status(403).json({ success: false, error: 'Phone number mismatch with verified token.' });
                }
            } catch (tokenError) {
                return res.status(403).json({ success: false, error: 'Invalid or expired verification token.' });
            }
        }

        if (!User) {
            // No DB — return a mock user for frontend
            const mockUser = {
                id: Date.now(),
                name: name.trim(),
                phone: normalizedPhone,
                role: 'patient',
                phone_verified: true,
                verification_status: 'verified',
                avatar: name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
                created_at: new Date()
            };

            const newToken = jwt.sign({ id: mockUser.id, phone: normalizedPhone, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '7d' });

            return res.json({
                success: true,
                message: `Welcome ${name.trim()}! Your account has been created.`,
                user: mockUser,
                token: newToken,
                isNewUser: true
            });
        }

        // Check if phone already exists
        const existing = await User.findOne({ where: { phone: normalizedPhone } });
        if (existing) {
            // User already exists — just login
            await existing.update({ last_login_at: new Date() });
            const existingToken = generateToken(existing);
            return res.json({
                success: true,
                message: `Welcome back, ${existing.name}!`,
                user: formatUserResponse(existing),
                token: existingToken,
                isNewUser: false
            });
        }

        // Create new user in MySQL
        const trimmedName = name.trim();
        const avatar = trimmedName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

        // Generate a unique placeholder email for phone-only users
        const placeholderEmail = `phone_${normalizedPhone.replace(/\+/g, '')}@blissdentalcare.local`;

        const newUser = await User.create({
            name: trimmedName,
            email: placeholderEmail,
            password: crypto.randomBytes(32).toString('hex'), // random password (not used for phone auth)
            phone: normalizedPhone,
            role: 'patient',
            avatar,
            gender: gender || null,
            date_of_birth: dateOfBirth || null,
            phone_verified: true,
            verification_status: 'verified',
            is_active: true,
            last_login_at: new Date()
        });

        console.log(`✅ New patient registered: ${trimmedName} (ID: ${newUser.id}, Phone: ${normalizedPhone})`);

        const newToken = generateToken(newUser);

        return res.json({
            success: true,
            message: `Welcome ${trimmedName}! Your account has been created.`,
            user: formatUserResponse(newUser),
            token: newToken,
            isNewUser: true
        });

    } catch (error) {
        console.error('Registration Error:', error);

        // Handle unique constraint violation
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ success: false, error: 'An account with this phone number already exists.' });
        }

        return res.status(500).json({ success: false, error: 'Registration failed. Please try again.' });
    }
});

// ============================================
// POST /api/otp/check-phone — Check if phone is registered
// ============================================
router.post('/check-phone', async (req, res) => {
    try {
        const { phone } = req.body;

        const validation = validatePhone(phone);
        if (!validation.valid) {
            return res.status(400).json({ success: false, error: validation.error });
        }

        const normalizedPhone = validation.normalized;

        if (!User) {
            return res.json({ success: true, registered: false, phone: normalizedPhone });
        }

        const user = await User.findOne({
            where: { phone: normalizedPhone },
            attributes: ['id', 'name', 'phone', 'role', 'phone_verified']
        });

        return res.json({
            success: true,
            registered: !!user,
            phone: normalizedPhone,
            userName: user ? user.name : null
        });

    } catch (error) {
        console.error('Check Phone Error:', error);
        return res.status(500).json({ success: false, error: 'Failed to check phone number.' });
    }
});

module.exports = router;
