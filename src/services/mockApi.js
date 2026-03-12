// Mock API Service using in-memory data store (NO localStorage)
// All data is kept in module-scoped variables — resets on page refresh.
// This simulates backend API calls for the frontend until the real backend is connected.

// ============================================
// IN-MEMORY DATA STORE
// ============================================
const memoryStore = {
    users: [],
    appointments: [],
    timeSlots: [],
    currentUser: null,
    dentists: []
};

// Helper functions (in-memory only)
const getFromStore = (key) => {
    return memoryStore[key] ?? null;
};

const saveToStore = (key, data) => {
    memoryStore[key] = data;
};

const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Initialize default data
export const mockApi = {
    initializeData: () => {
        // Initialize dentists if not already populated
        if (!getFromStore('dentists') || getFromStore('dentists').length === 0) {
            const dentists = [
                {
                    id: 'dentist_1',
                    name: 'Dr. Atul Bhandari',
                    email: 'atul.bhandari@blissdentalcare.com',
                    password: 'dentist123',
                    specialization: 'Prosthodontist & Dentist',
                    experience: '20 Years in Healthcare',
                    role: 'dentist',
                    avatar: 'AB',
                    clinic: 'Bliss Dental Care',
                    address: 'C/O Bliss Dental Care, Magarpur House, Near Shiv Shakti Mandir, Tansen Nagar, Gwalior-474002, Madhya Pradesh',
                    location: 'Tansen Nagar, Gwalior',
                    rating: 4.3,
                    totalRatings: 16,
                    qualifications: [
                        'MDS (Prosthodontics) - GDC - 2010',
                        'BDS (Dentist) - GDC - 2005'
                    ],
                    registrationNo: 'A-4591-Madhya Pradesh State Dental Council-2005',
                    membership: 'Dental Council Of India',
                    consultationFee: 100,
                    paymentMode: 'Cash',
                    highlights: ['Clean & hygienic'],
                    treatments: [
                        'Oral Thrush',
                        'Bleeding Gums',
                        'Dental Cavities',
                        'Teeth Cleaning and Polish',
                        'RCT (Root Canal)',
                        'Broken Teeth',
                        'Painful Teething',
                        'Tooth Decay',
                        'Tooth Polishing'
                    ],
                    surgeries: ['Surgical Tooth Extraction'],
                    procedures: ['Fixed Prosthodontics', 'Dental Filling'],
                    about: 'Well-respected doctor with 18 years of experience; specializing in various fields including Prosthodontics and General Dentistry.',
                    profileUrl: 'https://jsdl.in/DT-99UA6Y2E2YY',
                    phone: 'Contact via JustDial'
                },
                {
                    id: 'admin_1',
                    name: 'Admin User',
                    email: 'admin@dentalcare.com',
                    password: 'admin123',
                    role: 'admin',
                    avatar: 'AD'
                }
            ];
            saveToStore('dentists', dentists);
        }

        // Initialize default time slots if not already populated
        if (!getFromStore('timeSlots') || getFromStore('timeSlots').length === 0) {
            const defaultSlots = [
                '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
                '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
                '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
                '04:00 PM', '04:30 PM', '05:00 PM'
            ];
            saveToStore('timeSlots', defaultSlots);
        }

        // Initialize empty arrays if not already set
        if (!getFromStore('users') || getFromStore('users').length === 0) {
            saveToStore('users', []);
        }
        if (!getFromStore('appointments') || getFromStore('appointments').length === 0) {
            saveToStore('appointments', []);
        }
    },

    // User Authentication

    /**
     * Register or login a patient by verified phone number
     * If phone exists → login; if not → register with provided name
     */
    findOrCreatePatientByPhone: (phone, name) => {
        const users = getFromStore('users') || [];

        // Check if user already exists with this phone
        const existing = users.find(u => u.phone === phone && u.role === 'patient');
        if (existing) {
            const { password, ...userWithoutPassword } = existing;
            saveToStore('currentUser', userWithoutPassword);
            return { success: true, user: userWithoutPassword, isNewUser: false };
        }

        // Create new user
        if (!name || !name.trim()) {
            return { success: false, error: 'Name is required for new registration', needsName: true };
        }

        const newUser = {
            id: generateId(),
            name: name.trim(),
            phone: phone,
            role: 'patient',
            verificationStatus: 'verified',
            createdAt: new Date().toISOString(),
            avatar: name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        };

        users.push(newUser);
        saveToStore('users', users);
        saveToStore('currentUser', newUser);

        return { success: true, user: newUser, isNewUser: true };
    },

    /**
     * Check if a phone number is already registered
     */
    isPhoneRegistered: (phone) => {
        const users = getFromStore('users') || [];
        return users.some(u => u.phone === phone && u.role === 'patient');
    },

    // Legacy email-based methods (kept for dentist/admin login)
    registerPatient: (userData) => {
        const users = getFromStore('users') || [];

        // Check duplicate phone
        if (userData.phone && users.find(u => u.phone === userData.phone)) {
            return { success: false, error: 'Phone number already registered' };
        }

        const newUser = {
            id: generateId(),
            ...userData,
            role: 'patient',
            verificationStatus: 'verified',
            createdAt: new Date().toISOString(),
            avatar: userData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        };

        users.push(newUser);
        saveToStore('users', users);

        const { password, ...userWithoutPassword } = newUser;
        saveToStore('currentUser', userWithoutPassword);

        return { success: true, user: userWithoutPassword };
    },

    loginPatient: (email, password) => {
        const users = getFromStore('users') || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return { success: false, error: 'Invalid email or password' };
        }

        const { password: pwd, ...userWithoutPassword } = user;
        saveToStore('currentUser', userWithoutPassword);

        return { success: true, user: userWithoutPassword };
    },

    loginDentist: (email, password) => {
        const dentists = getFromStore('dentists') || [];
        const dentist = dentists.find(d => d.email === email && d.password === password);

        if (!dentist) {
            return { success: false, error: 'Invalid credentials' };
        }

        const { password: pwd, ...dentistWithoutPassword } = dentist;
        saveToStore('currentUser', dentistWithoutPassword);

        return { success: true, user: dentistWithoutPassword };
    },

    logout: () => {
        saveToStore('currentUser', null);
        return { success: true };
    },

    getCurrentUser: () => {
        return getFromStore('currentUser');
    },

    // Dentist Management
    getDentists: () => {
        const dentists = getFromStore('dentists') || [];
        return dentists.filter(d => d.role === 'dentist').map(({ password, ...d }) => d);
    },

    getDentistById: (id) => {
        const dentists = getFromStore('dentists') || [];
        const dentist = dentists.find(d => d.id === id && d.role === 'dentist');
        if (!dentist) return null;
        const { password, ...d } = dentist;
        return d;
    },

    addDentist: (dentistData) => {
        const dentists = getFromStore('dentists') || [];
        if (dentists.find(d => d.email === dentistData.email)) {
            return { success: false, error: 'Email already registered' };
        }

        const newDentist = {
            id: 'dentist_' + generateId(),
            ...dentistData,
            role: 'dentist',
            avatar: dentistData.name.split(' ').filter(n => n).map(n => n[0]).join('').toUpperCase().slice(0, 2),
            rating: dentistData.rating || 0,
            totalRatings: dentistData.totalRatings || 0,
            createdAt: new Date().toISOString()
        };

        dentists.push(newDentist);
        saveToStore('dentists', dentists);
        return { success: true, dentist: newDentist };
    },

    updateDentist: (id, updatedData) => {
        const dentists = getFromStore('dentists') || [];
        const index = dentists.findIndex(d => d.id === id && d.role === 'dentist');
        if (index === -1) {
            return { success: false, error: 'Dentist not found' };
        }
        dentists[index] = { ...dentists[index], ...updatedData, updatedAt: new Date().toISOString() };
        saveToStore('dentists', dentists);
        return { success: true, dentist: dentists[index] };
    },

    deleteDentist: (id) => {
        let dentists = getFromStore('dentists') || [];
        const exists = dentists.find(d => d.id === id && d.role === 'dentist');
        if (!exists) {
            return { success: false, error: 'Dentist not found' };
        }
        dentists = dentists.filter(d => d.id !== id);
        saveToStore('dentists', dentists);
        return { success: true };
    },

    // Time Slot Management
    getTimeSlots: () => {
        return getFromStore('timeSlots') || [];
    },

    addTimeSlot: (slot) => {
        const slots = getFromStore('timeSlots') || [];
        if (slots.includes(slot)) {
            return { success: false, error: 'Time slot already exists' };
        }
        slots.push(slot);
        slots.sort((a, b) => {
            const timeA = new Date(`2000/01/01 ${a}`);
            const timeB = new Date(`2000/01/01 ${b}`);
            return timeA - timeB;
        });
        saveToStore('timeSlots', slots);
        return { success: true, slots };
    },

    removeTimeSlot: (slot) => {
        let slots = getFromStore('timeSlots') || [];
        slots = slots.filter(s => s !== slot);
        saveToStore('timeSlots', slots);
        return { success: true, slots };
    },

    getAvailableSlots: (dentistId, date) => {
        const allSlots = getFromStore('timeSlots') || [];
        const appointments = getFromStore('appointments') || [];

        const bookedSlots = appointments
            .filter(a =>
                a.dentistId === dentistId &&
                a.date === date &&
                a.status !== 'cancelled' &&
                a.status !== 'rejected'
            )
            .map(a => a.timeSlot);

        return allSlots.map(slot => ({
            time: slot,
            available: !bookedSlots.includes(slot)
        }));
    },

    // Appointment Management
    bookAppointment: (appointmentData) => {
        const appointments = getFromStore('appointments') || [];

        const existing = appointments.find(a =>
            a.dentistId === appointmentData.dentistId &&
            a.date === appointmentData.date &&
            a.timeSlot === appointmentData.timeSlot &&
            a.status !== 'cancelled' &&
            a.status !== 'rejected'
        );

        if (existing) {
            return { success: false, error: 'This time slot is already booked' };
        }

        const dentists = getFromStore('dentists') || [];
        const dentist = dentists.find(d => d.id === appointmentData.dentistId);

        const newAppointment = {
            id: generateId(),
            ...appointmentData,
            dentistName: dentist?.name || 'Unknown Dentist',
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        appointments.push(newAppointment);
        saveToStore('appointments', appointments);

        return { success: true, appointment: newAppointment };
    },

    getPatientAppointments: (patientId) => {
        const appointments = getFromStore('appointments') || [];
        return appointments
            .filter(a => a.patientId === patientId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getDentistAppointments: (dentistId) => {
        const appointments = getFromStore('appointments') || [];
        return appointments
            .filter(a => a.dentistId === dentistId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getAllAppointments: () => {
        const appointments = getFromStore('appointments') || [];
        return appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    updateAppointmentStatus: (appointmentId, status) => {
        const appointments = getFromStore('appointments') || [];
        const index = appointments.findIndex(a => a.id === appointmentId);

        if (index === -1) {
            return { success: false, error: 'Appointment not found' };
        }

        appointments[index].status = status;
        appointments[index].updatedAt = new Date().toISOString();
        saveToStore('appointments', appointments);

        return { success: true, appointment: appointments[index] };
    },

    cancelAppointment: (appointmentId, userId) => {
        const appointments = getFromStore('appointments') || [];
        const index = appointments.findIndex(a => a.id === appointmentId);

        if (index === -1) {
            return { success: false, error: 'Appointment not found' };
        }

        if (appointments[index].patientId !== userId) {
            return { success: false, error: 'Unauthorized action' };
        }

        appointments[index].status = 'cancelled';
        appointments[index].updatedAt = new Date().toISOString();
        saveToStore('appointments', appointments);

        return { success: true, appointment: appointments[index] };
    },

    // Statistics
    getStats: (dentistId = null) => {
        const appointments = getFromStore('appointments') || [];
        const filteredAppointments = dentistId
            ? appointments.filter(a => a.dentistId === dentistId)
            : appointments;

        const today = new Date().toISOString().split('T')[0];

        return {
            total: filteredAppointments.length,
            pending: filteredAppointments.filter(a => a.status === 'pending').length,
            approved: filteredAppointments.filter(a => a.status === 'approved').length,
            completed: filteredAppointments.filter(a => a.status === 'completed').length,
            cancelled: filteredAppointments.filter(a => a.status === 'cancelled').length,
            rejected: filteredAppointments.filter(a => a.status === 'rejected').length,
            todayAppointments: filteredAppointments.filter(a => a.date === today && a.status === 'approved').length
        };
    },

    // Clear all data (resets in-memory store)
    clearAllData: () => {
        memoryStore.users = [];
        memoryStore.appointments = [];
        memoryStore.timeSlots = [];
        memoryStore.currentUser = null;
        memoryStore.dentists = [];
    }
};
