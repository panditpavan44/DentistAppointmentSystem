import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Snackbar, Alert } from '@mui/material';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import PhoneAuth from './pages/PhoneAuth';
import DentistLogin from './pages/DentistLogin';
import BookingPage from './pages/BookingPage';
import AppointmentList from './pages/AppointmentList';
import AdminDashboard from './pages/AdminDashboard';

// Services
import { mockApi } from './services/mockApi';

function App() {
    const [user, setUser] = useState(null);
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        // Check for logged in user on mount
        const currentUser = mockApi.getCurrentUser();
        if (currentUser) {
            setUser(currentUser);
        }

        // Initialize mock data
        mockApi.initializeData();
    }, []);

    const handleLogin = (userData) => {
        setUser(userData);
        showNotification('Login successful!', 'success');
    };

    const handleLogout = () => {
        mockApi.logout();
        setUser(null);
        showNotification('Logged out successfully!', 'info');
    };

    const showNotification = (message, severity = 'success') => {
        setNotification({ open: true, message, severity });
    };

    const handleCloseNotification = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className="app-container">
            <Navbar user={user} onLogout={handleLogout} />

            <main className="main-content">
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route
                        path="/login"
                        element={user ? <Navigate to="/" /> : <PhoneAuth onLogin={handleLogin} showNotification={showNotification} />}
                    />
                    <Route
                        path="/register"
                        element={user ? <Navigate to="/" /> : <PhoneAuth onLogin={handleLogin} showNotification={showNotification} />}
                    />
                    <Route
                        path="/dentist-login"
                        element={user ? <Navigate to="/dashboard" /> : <DentistLogin onLogin={handleLogin} showNotification={showNotification} />}
                    />

                    {/* Protected Patient Routes */}
                    <Route
                        path="/book"
                        element={
                            <ProtectedRoute user={user} allowedRoles={['patient']}>
                                <BookingPage user={user} showNotification={showNotification} />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/appointments"
                        element={
                            <ProtectedRoute user={user} allowedRoles={['patient', 'dentist', 'admin']}>
                                <AppointmentList user={user} showNotification={showNotification} />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Dentist/Admin Routes */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute user={user} allowedRoles={['dentist', 'admin']}>
                                <AdminDashboard user={user} showNotification={showNotification} />
                            </ProtectedRoute>
                        }
                    />

                    {/* Catch all route */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>

            <Footer />

            {/* Global Notification */}
            <Snackbar
                open={notification.open}
                autoHideDuration={4000}
                onClose={handleCloseNotification}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleCloseNotification}
                    severity={notification.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </div>
    );
}

export default App;
