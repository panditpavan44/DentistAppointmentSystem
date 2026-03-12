/**
 * Secure Backend Server for Dentist Appointment System
 * Uses MySQL Database with Sequelize ORM
 * Handles Razorpay payment integration securely
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Import database models
const { sequelize, User, Appointment, syncDatabase } = require('./models');
const { testConnection } = require('./config/database');

// Import OTP routes (Twilio SMS)
const otpRoutes = require('./routes/otpRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ===========================================
// SECURITY MIDDLEWARE
// ===========================================

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

app.use(express.json());

// ===========================================
// RAZORPAY CONFIGURATION (guarded)
// ===========================================

console.log('RAZORPAY_KEY_ID present?', !!process.env.RAZORPAY_KEY_ID);
console.log('RAZORPAY_KEY_SECRET present?', !!process.env.RAZORPAY_KEY_SECRET);

let razorpay = null;
let razorpayAvailable = false;
try {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        const RazorpayLib = require('razorpay');
        razorpay = new RazorpayLib({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });
        razorpayAvailable = true;
    } else {
        console.warn('⚠️ Razorpay keys missing in environment; payment routes will be disabled.');
    }
} catch (err) {
    console.error('Error initializing Razorpay:', err.message);
    razorpay = null;
}

// ===========================================
// AUTH MIDDLEWARE
// ===========================================

const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Invalid token' });
    }
};

const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

const isDentist = (req, res, next) => {
    if (req.user.role !== 'dentist' && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Dentist access required' });
    }
    next();
};

// ===========================================
// API ROUTES
// ===========================================

// OTP Authentication Routes (Twilio SMS)
app.use('/api/otp', otpRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Dentist Appointment Backend is running',
        database: 'MySQL',
        timestamp: new Date().toISOString()
    });
});

// ===========================================
// AUTH ROUTES
// ===========================================

// Register patient
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, phone, gender, dateOfBirth } = req.body;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const user = await User.create({
            name,
            email,
            password,
            phone,
            gender,
            date_of_birth: dateOfBirth,
            role: 'patient',
            avatar: name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            },
            token
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                specialization: user.specialization
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
    res.json({
        success: true,
        user: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            avatar: req.user.avatar
        }
    });
});

// ===========================================
// DENTIST ROUTES
// ===========================================

// Get all dentists (public)
app.get('/api/dentists', async (req, res) => {
    try {
        const dentists = await User.findAll({
            where: { role: 'dentist', is_active: true },
            attributes: { exclude: ['password'] }
        });
        res.json({ success: true, dentists });
    } catch (error) {
        console.error('Error fetching dentists:', error);
        res.status(500).json({ error: 'Failed to fetch dentists' });
    }
});

// Get dentist by ID (public)
app.get('/api/dentists/:id', async (req, res) => {
    try {
        const dentist = await User.findOne({
            where: { id: req.params.id, role: 'dentist' },
            attributes: { exclude: ['password'] }
        });
        if (!dentist) {
            return res.status(404).json({ error: 'Dentist not found' });
        }
        res.json({ success: true, dentist });
    } catch (error) {
        console.error('Error fetching dentist:', error);
        res.status(500).json({ error: 'Failed to fetch dentist' });
    }
});

// ===========================================
// ADMIN ROUTES - MANAGE DENTISTS
// ===========================================

// Add new dentist (Admin only)
app.post('/api/admin/dentists', authenticateToken, isAdmin, async (req, res) => {
    try {
        const dentistData = {
            ...req.body,
            role: 'dentist',
            avatar: req.body.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        };

        const dentist = await User.create(dentistData);

        res.json({
            success: true,
            message: 'Dentist added successfully',
            dentist: {
                id: dentist.id,
                name: dentist.name,
                email: dentist.email,
                specialization: dentist.specialization
            }
        });
    } catch (error) {
        console.error('Error adding dentist:', error);
        res.status(500).json({ error: 'Failed to add dentist' });
    }
});

// Update dentist (Admin only)
app.put('/api/admin/dentists/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const dentist = await User.findOne({
            where: { id: req.params.id, role: 'dentist' }
        });

        if (!dentist) {
            return res.status(404).json({ error: 'Dentist not found' });
        }

        await dentist.update(req.body);

        res.json({
            success: true,
            message: 'Dentist updated successfully',
            dentist: {
                id: dentist.id,
                name: dentist.name,
                email: dentist.email
            }
        });
    } catch (error) {
        console.error('Error updating dentist:', error);
        res.status(500).json({ error: 'Failed to update dentist' });
    }
});

// Delete dentist (Admin only)
app.delete('/api/admin/dentists/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const dentist = await User.findOne({
            where: { id: req.params.id, role: 'dentist' }
        });

        if (!dentist) {
            return res.status(404).json({ error: 'Dentist not found' });
        }

        await dentist.update({ is_active: false });

        res.json({
            success: true,
            message: 'Dentist deactivated successfully'
        });
    } catch (error) {
        console.error('Error deleting dentist:', error);
        res.status(500).json({ error: 'Failed to delete dentist' });
    }
});

// Get all users (Admin only)
app.get('/api/admin/users', authenticateToken, isAdmin, async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        res.json({ success: true, users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// ===========================================
// APPOINTMENT ROUTES
// ===========================================

// Create appointment
app.post('/api/appointments', authenticateToken, async (req, res) => {
    try {
        const { dentist_id, appointment_date, time_slot, reason, notes, payment_id, order_id, payment_amount } = req.body;

        const appointment = await Appointment.create({
            patient_id: req.user.id,
            dentist_id,
            appointment_date,
            time_slot,
            reason,
            notes,
            payment_id,
            order_id,
            payment_amount,
            payment_status: payment_id ? 'paid' : 'pending',
            payment_date: payment_id ? new Date() : null,
            status: 'pending'
        });

        res.json({
            success: true,
            message: 'Appointment booked successfully',
            appointment
        });
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({ error: 'Failed to book appointment' });
    }
});

// Get patient appointments
app.get('/api/appointments/patient', authenticateToken, async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            where: { patient_id: req.user.id },
            include: [{ model: User, as: 'dentist', attributes: ['name', 'specialization', 'clinic'] }],
            order: [['appointment_date', 'DESC']]
        });
        res.json({ success: true, appointments });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// Get dentist appointments
app.get('/api/appointments/dentist', authenticateToken, isDentist, async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            where: { dentist_id: req.user.id },
            include: [{ model: User, as: 'patient', attributes: ['name', 'email', 'phone'] }],
            order: [['appointment_date', 'DESC']]
        });
        res.json({ success: true, appointments });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// Update appointment status (Dentist)
app.put('/api/appointments/:id/status', authenticateToken, isDentist, async (req, res) => {
    try {
        const { status } = req.body;
        const appointment = await Appointment.findByPk(req.params.id);

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        await appointment.update({ status });

        res.json({
            success: true,
            message: `Appointment ${status}`,
            appointment
        });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ error: 'Failed to update appointment' });
    }
});

// Cancel appointment (Patient — can only cancel own pending appointments)
app.put('/api/appointments/:id/cancel', authenticateToken, async (req, res) => {
    try {
        const appointment = await Appointment.findByPk(req.params.id);

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        // Patient can only cancel their own appointment
        if (appointment.patient_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'You can only cancel your own appointments' });
        }

        if (appointment.status === 'cancelled') {
            return res.status(400).json({ error: 'Appointment is already cancelled' });
        }

        if (appointment.status === 'completed') {
            return res.status(400).json({ error: 'Cannot cancel a completed appointment' });
        }

        await appointment.update({ status: 'cancelled' });

        res.json({
            success: true,
            message: 'Appointment cancelled successfully',
            appointment
        });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        res.status(500).json({ error: 'Failed to cancel appointment' });
    }
});

// Get available time slots for a dentist on a specific date
app.get('/api/appointments/slots', async (req, res) => {
    try {
        const { dentist_id, date } = req.query;

        if (!dentist_id || !date) {
            return res.status(400).json({ error: 'dentist_id and date are required' });
        }

        // All possible time slots
        const allSlots = [
            '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
            '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
            '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
            '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'
        ];

        // Find booked slots for this dentist on this date
        const bookedAppointments = await Appointment.findAll({
            where: {
                dentist_id: dentist_id,
                appointment_date: date,
                status: ['pending', 'confirmed'] // Only active appointments block slots
            },
            attributes: ['time_slot']
        });

        const bookedSlots = bookedAppointments.map(a => a.time_slot);

        // Build slot list with availability
        const slots = allSlots.map(time => ({
            time,
            available: !bookedSlots.includes(time)
        }));

        res.json({ success: true, slots });
    } catch (error) {
        console.error('Error fetching slots:', error);
        res.status(500).json({ error: 'Failed to fetch available slots' });
    }
});

// Get all appointments (Admin)
app.get('/api/admin/appointments', authenticateToken, isAdmin, async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            include: [
                { model: User, as: 'patient', attributes: ['name', 'email'] },
                { model: User, as: 'dentist', attributes: ['name', 'specialization'] }
            ],
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, appointments });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// ===========================================
// RAZORPAY ROUTES
// ===========================================

app.get('/api/razorpay/key', (req, res) => {
    if (!razorpayAvailable) {
        return res.status(503).json({ error: 'Razorpay not configured on server' });
    }
    res.json({ key_id: process.env.RAZORPAY_KEY_ID });
});

app.post('/api/razorpay/create-order', async (req, res) => {
    if (!razorpayAvailable) {
        return res.status(503).json({ error: 'Razorpay not configured on server' });
    }
    try {
        const { amount, currency = 'INR', receipt, notes } = req.body;

        if (!amount || amount < 100) {
            return res.status(400).json({ error: 'Invalid amount. Minimum is ₹1' });
        }

        const options = {
            amount: Math.round(amount),
            currency,
            receipt: receipt || `receipt_${Date.now()}`,
            notes: notes || {}
        };

        const order = await razorpay.orders.create(options);

        res.json({
            success: true,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
                receipt: order.receipt
            }
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

app.post('/api/razorpay/verify-payment', async (req, res) => {
    if (!razorpayAvailable) {
        return res.status(503).json({ error: 'Razorpay not configured on server' });
    }
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            res.json({
                success: true,
                message: 'Payment verified successfully',
                payment: { orderId: razorpay_order_id, paymentId: razorpay_payment_id }
            });
        } else {
            res.status(400).json({ success: false, error: 'Invalid signature' });
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ error: 'Payment verification failed' });
    }
});

// Save payment record to payments table
app.post('/api/payments', authenticateToken, async (req, res) => {
    try {
        const {
            appointment_id,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            amount,
            currency,
            method,
            status
        } = req.body;

        // Insert payment record using raw query (no Sequelize model for payments table)
        const [results] = await sequelize.query(
            `INSERT INTO payments (appointment_id, patient_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status, method, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            {
                replacements: [
                    appointment_id || null,
                    req.user.id,
                    razorpay_order_id || null,
                    razorpay_payment_id || null,
                    razorpay_signature || null,
                    amount || 0,
                    currency || 'INR',
                    status || 'paid',
                    method || 'razorpay'
                ]
            }
        );

        res.json({
            success: true,
            message: 'Payment record saved',
            paymentId: results
        });
    } catch (error) {
        console.error('Error saving payment:', error);
        res.status(500).json({ error: 'Failed to save payment record' });
    }
});

// ===========================================
// ERROR HANDLING
// ===========================================

app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// ===========================================
// START SERVER
// ===========================================

const startServer = async () => {
    try {
        // Test database connection (optional — OTP routes work without DB)
        let dbConnected = false;
        try {
            dbConnected = await testConnection();
            if (dbConnected) {
                await syncDatabase(false);
                console.log('✅ MySQL database connected and synced');
            }
        } catch (dbError) {
            console.warn('⚠️ MySQL not available:', dbError.message);
        }

        if (!dbConnected) {
            console.warn('⚠️ Running without MySQL — OTP & payment routes still work.');
            console.log('   DB-dependent routes (auth/register, appointments) are disabled.');
        }

        // Start server
        app.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════════════════════════╗
║     🦷 Dentist Appointment Backend Server                     ║
╠════════════════════════════════════════════════════════════════╣
║  Server:      http://localhost:${PORT}                            ║
║  Database:    ${dbConnected ? 'MySQL - ' + (process.env.DB_NAME || 'dentist_appointment') : 'Not connected (OTP-only mode)'}
║  Twilio SMS:  ${process.env.TWILIO_ACCOUNT_SID ? 'Enabled ✅' : 'Demo mode (no credentials)'}
║  Razorpay:    ${razorpayAvailable ? 'Enabled ✅' : 'Disabled'}
║  Environment: ${process.env.NODE_ENV || 'development'}                                  ║
╚════════════════════════════════════════════════════════════════╝
            `);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
