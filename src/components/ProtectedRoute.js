import React from 'react'; // eslint-disable-line
import { useLocation } from 'react-router-dom'; // eslint-disable-line
import { Box, Typography, Container, Button } from '@mui/material';
import { Lock as LockIcon } from '@mui/icons-material';

const ProtectedRoute = ({ user, allowedRoles, children }) => {
    useLocation();

    // If no user is logged in, redirect to login
    if (!user) {
        return (
            <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
                <Box
                    sx={{
                        p: 4,
                        borderRadius: 3,
                        backgroundColor: 'white',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                    }}
                >
                    <LockIcon sx={{ fontSize: 64, color: '#bf1a2f', mb: 2 }} />
                    <Typography variant="h5" fontWeight={600} gutterBottom>
                        Authentication Required
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        Please log in to access this page.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        <Button
                            variant="contained"
                            href="/login"
                        >
                            Patient Login
                        </Button>
                        <Button
                            variant="outlined"
                            href="/dentist-login"
                        >
                            Staff Login
                        </Button>
                    </Box>
                </Box>
            </Container>
        );
    }

    // If user role is not allowed, show unauthorized message
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return (
            <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
                <Box
                    sx={{
                        p: 4,
                        borderRadius: 3,
                        backgroundColor: 'white',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                    }}
                >
                    <LockIcon sx={{ fontSize: 64, color: '#f44336', mb: 2 }} />
                    <Typography variant="h5" fontWeight={600} gutterBottom>
                        Access Denied
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        You don't have permission to access this page.
                    </Typography>
                    <Button
                        variant="contained"
                        href="/"
                    >
                        Go to Home
                    </Button>
                </Box>
            </Container>
        );
    }

    return children;
};

export default ProtectedRoute;
