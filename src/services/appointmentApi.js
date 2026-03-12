/**
 * Appointment & Payment API Service
 * Connects frontend to backend MySQL for appointments and Razorpay payments
 * Falls back to mockApi when backend is unreachable
 */

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/** Get JWT token from user object or sessionStorage */
const getToken = (user) => {
    return user?.token || sessionStorage.getItem('otp_token') || null;
};

/** Build auth headers */
const authHeaders = (user) => {
    const token = getToken(user);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
};

const appointmentApi = {

    // ============================================
    // DENTISTS
    // ============================================

    /** Get all active dentists from MySQL */
    getDentists: async () => {
        try {
            const res = await fetch(`${API_BASE}/api/dentists`);
            const data = await res.json();
            if (data.success && data.dentists) {
                return data.dentists;
            }
            return [];
        } catch (err) {
            console.warn('Backend unreachable for dentists, using fallback:', err.message);
            return null; // caller should fall back to mockApi
        }
    },

    /** Get dentist by ID */
    getDentistById: async (id) => {
        try {
            const res = await fetch(`${API_BASE}/api/dentists/${id}`);
            const data = await res.json();
            return data.success ? data.dentist : null;
        } catch (err) {
            console.warn('Backend unreachable for dentist detail:', err.message);
            return null;
        }
    },

    // ============================================
    // AVAILABLE SLOTS
    // ============================================

    /** Get available slots for a dentist on a date */
    getAvailableSlots: async (dentistId, date) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments/slots?dentist_id=${dentistId}&date=${date}`);
            const data = await res.json();
            if (data.success) return data.slots;
            return null;
        } catch (err) {
            console.warn('Backend unreachable for slots:', err.message);
            return null;
        }
    },

    // ============================================
    // RAZORPAY ORDER CREATION (via backend)
    // ============================================

    /** Create Razorpay order via backend */
    createOrder: async (amount, receipt, notes) => {
        try {
            const res = await fetch(`${API_BASE}/api/razorpay/create-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: amount * 100, // Convert to paise
                    currency: 'INR',
                    receipt,
                    notes
                })
            });
            const data = await res.json();
            return data.success ? data.order : null;
        } catch (err) {
            console.warn('Backend unreachable for order creation:', err.message);
            return null;
        }
    },

    /** Verify Razorpay payment signature via backend */
    verifyPayment: async (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
        try {
            const res = await fetch(`${API_BASE}/api/razorpay/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ razorpay_order_id, razorpay_payment_id, razorpay_signature })
            });
            const data = await res.json();
            return data.success || false;
        } catch (err) {
            console.warn('Backend unreachable for payment verification:', err.message);
            return false;
        }
    },

    // ============================================
    // BOOK APPOINTMENT (MySQL + Payments table)
    // ============================================

    /** Book appointment and save payment to MySQL */
    bookAppointment: async (user, appointmentData) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments`, {
                method: 'POST',
                headers: authHeaders(user),
                body: JSON.stringify({
                    dentist_id: appointmentData.dentistId,
                    appointment_date: appointmentData.date,
                    time_slot: appointmentData.timeSlot,
                    reason: appointmentData.reason || 'General Checkup',
                    notes: appointmentData.notes || '',
                    payment_id: appointmentData.payment?.paymentId || null,
                    order_id: appointmentData.payment?.orderId || null,
                    payment_amount: appointmentData.payment?.amount || 0,
                    payment_method: appointmentData.payment?.method || null
                })
            });

            const data = await res.json();

            if (!res.ok) {
                return { success: false, error: data.error || 'Failed to book appointment' };
            }

            return {
                success: true,
                appointment: data.appointment,
                message: data.message || 'Appointment booked successfully'
            };
        } catch (err) {
            console.warn('Backend unreachable for booking:', err.message);
            return { success: false, error: 'Server unavailable. Please try again.', offline: true };
        }
    },

    // ============================================
    // GET APPOINTMENTS
    // ============================================

    /** Get patient's appointments from MySQL */
    getPatientAppointments: async (user) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments/patient`, {
                headers: authHeaders(user)
            });
            const data = await res.json();
            if (data.success) return data.appointments;
            return null;
        } catch (err) {
            console.warn('Backend unreachable for patient appointments:', err.message);
            return null;
        }
    },

    /** Get dentist's appointments from MySQL */
    getDentistAppointments: async (user) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments/dentist`, {
                headers: authHeaders(user)
            });
            const data = await res.json();
            if (data.success) return data.appointments;
            return null;
        } catch (err) {
            console.warn('Backend unreachable for dentist appointments:', err.message);
            return null;
        }
    },

    /** Get all appointments (admin) from MySQL */
    getAllAppointments: async (user) => {
        try {
            const res = await fetch(`${API_BASE}/api/admin/appointments`, {
                headers: authHeaders(user)
            });
            const data = await res.json();
            if (data.success) return data.appointments;
            return null;
        } catch (err) {
            console.warn('Backend unreachable for admin appointments:', err.message);
            return null;
        }
    },

    // ============================================
    // UPDATE / CANCEL APPOINTMENTS
    // ============================================

    /** Update appointment status (dentist/admin) */
    updateAppointmentStatus: async (user, appointmentId, status) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments/${appointmentId}/status`, {
                method: 'PUT',
                headers: authHeaders(user),
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            return data.success
                ? { success: true, appointment: data.appointment }
                : { success: false, error: data.error || 'Update failed' };
        } catch (err) {
            console.warn('Backend unreachable for status update:', err.message);
            return { success: false, error: 'Server unavailable', offline: true };
        }
    },

    /** Cancel appointment (patient) */
    cancelAppointment: async (user, appointmentId) => {
        try {
            const res = await fetch(`${API_BASE}/api/appointments/${appointmentId}/cancel`, {
                method: 'PUT',
                headers: authHeaders(user)
            });
            const data = await res.json();
            return data.success
                ? { success: true, appointment: data.appointment }
                : { success: false, error: data.error || 'Cancellation failed' };
        } catch (err) {
            console.warn('Backend unreachable for cancellation:', err.message);
            return { success: false, error: 'Server unavailable', offline: true };
        }
    }
};

export default appointmentApi;
