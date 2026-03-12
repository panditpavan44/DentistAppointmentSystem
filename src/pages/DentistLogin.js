import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Paper,
    InputAdornment,
    IconButton,
    CircularProgress,
    Alert,
    Divider
} from '@mui/material';
import {
    Email as EmailIcon,
    Lock as LockIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    LocalHospital as DentalIcon
} from '@mui/icons-material';
import { mockApi } from '../services/mockApi';

const DentistLogin = ({ onLogin, showNotification }) => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        setError('');
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        // Try backend API login first (returns JWT token for authenticated routes)
        try {
            const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok && data.success) {
                // Store token in sessionStorage for appointmentApi to use
                sessionStorage.setItem('otp_token', data.token);

                const userData = {
                    ...data.user,
                    token: data.token
                };

                setLoading(false);
                onLogin(userData);
                navigate('/dashboard');
                return;
            }

            // Backend returned an error — show it
            if (data.error) {
                setLoading(false);
                setError(data.error);
                return;
            }
        } catch (backendErr) {
            console.warn('Backend login failed, falling back to mockApi:', backendErr.message);
        }

        // Fallback to mockApi if backend is unreachable
        const result = mockApi.loginDentist(email, password);

        setLoading(false);

        if (result.success) {
            onLogin(result.user);
            navigate('/dashboard');
        } else {
            setError(result.error);
        }
    };

    return (
        <Box sx={{ py: 4, minHeight: 'calc(100vh - 200px)' }}>
            <Container maxWidth="sm">
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 3, md: 5 },
                        borderRadius: 3,
                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                >
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                        <Box
                            sx={{
                                width: 60,
                                height: 60,
                                borderRadius: '50%',
                                bgcolor: 'rgba(0, 188, 212, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2
                            }}
                        >
                            <DentalIcon sx={{ fontSize: 30, color: '#f00699' }} />
                        </Box>
                        <Typography variant="h4" fontWeight={700} gutterBottom>
                            Staff Login
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Dentist & Admin Portal
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            label="Email Address"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={!!errors.email}
                            helperText={errors.email}
                            sx={{ mb: 2.5 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            label="Password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={handleChange}
                            error={!!errors.password}
                            helperText={errors.password}
                            sx={{ mb: 3 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                        >
                                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            disabled={loading}
                            sx={{
                                py: 1.5,
                                fontSize: '1rem',
                                bgcolor: '#454e9e',
                                '&:hover': { bgcolor: '#2e3570' }
                            }}
                        >
                            {loading ? (
                                <CircularProgress size={24} color="inherit" />
                            ) : (
                                'Sign In'
                            )}
                        </Button>
                    </form>

                    <Divider sx={{ my: 3 }} />

                    <Typography variant="body2" textAlign="center" color="text.secondary">
                        Are you a patient?{' '}
                        <Link
                            to="/login"
                            style={{ color: '#bf1a2f', textDecoration: 'none', fontWeight: 600 }}
                        >
                            Patient Login
                        </Link>
                    </Typography>

                    {/* Demo Credentials */}
                    <Box sx={{ mt: 4, p: 2, bgcolor: '#f5f7fa', borderRadius: 2 }}>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom color="text.secondary">
                            Demo Credentials:
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <strong>Dentist:</strong> atul.bhandari@blissdentalcare.com / dentist123
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            <strong>Admin:</strong> admin@dentalcare.com / admin123
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default DentistLogin;
