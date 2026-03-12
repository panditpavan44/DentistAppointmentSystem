import React from 'react';
import { Link } from 'react-router-dom';
import {
    Box,
    Container,
    Grid,
    Typography,
    IconButton,
    Divider
} from '@mui/material';
import {
    LocalHospital as DentalIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    Facebook as FacebookIcon,
    Twitter as TwitterIcon,
    Instagram as InstagramIcon,
    LinkedIn as LinkedInIcon
} from '@mui/icons-material';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <Box className="footer">
            <Container maxWidth="lg">
                <Grid container spacing={4}>
                    {/* Brand Section */}
                    <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <DentalIcon sx={{ fontSize: 32, color: '#f00699' }} />
                            <Typography variant="h6" fontWeight={700}>
                                DentalCare
                            </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ opacity: 0.8, mb: 2, lineHeight: 1.8 }}>
                            Providing quality dental care with modern technology and experienced professionals.
                            Your smile is our priority.
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <IconButton size="small" sx={{ color: 'white', '&:hover': { color: '#f00699' } }}>
                                <FacebookIcon />
                            </IconButton>
                            <IconButton size="small" sx={{ color: 'white', '&:hover': { color: '#f00699' } }}>
                                <TwitterIcon />
                            </IconButton>
                            <IconButton size="small" sx={{ color: 'white', '&:hover': { color: '#f00699' } }}>
                                <InstagramIcon />
                            </IconButton>
                            <IconButton size="small" sx={{ color: 'white', '&:hover': { color: '#f00699' } }}>
                                <LinkedInIcon />
                            </IconButton>
                        </Box>
                    </Grid>

                    {/* Quick Links */}
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Quick Links
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Link to="/" style={{ color: '#b0bec5', textDecoration: 'none' }}>Home</Link>
                            <Link to="/book" style={{ color: '#b0bec5', textDecoration: 'none' }}>Book Appointment</Link>
                            <Link to="/login" style={{ color: '#b0bec5', textDecoration: 'none' }}>Patient Login</Link>
                            <Link to="/dentist-login" style={{ color: '#b0bec5', textDecoration: 'none' }}>Staff Login</Link>
                        </Box>
                    </Grid>

                    {/* Services */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Our Services
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>General Dentistry</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Orthodontics</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Pediatric Dentistry</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Cosmetic Dentistry</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Dental Implants</Typography>
                        </Box>
                    </Grid>

                    {/* Contact Info */}
                    <Grid item xs={12} md={3}>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Contact Us
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationIcon sx={{ color: '#f00699', fontSize: 20 }} />
                                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                    123 Dental Street, Medical City, MC 12345
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <PhoneIcon sx={{ color: '#f00699', fontSize: 20 }} />
                                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                    +1 (555) 123-4567
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <EmailIcon sx={{ color: '#f00699', fontSize: 20 }} />
                                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                    info@dentalcare.com
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.1)' }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Typography variant="body2" sx={{ opacity: 0.6 }}>
                        © {currentYear} DentalCare. All rights reserved.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 3 }}>
                        <Typography variant="body2" component="a" href="#" sx={{ opacity: 0.6, textDecoration: 'none', color: 'inherit' }}>
                            Privacy Policy
                        </Typography>
                        <Typography variant="body2" component="a" href="#" sx={{ opacity: 0.6, textDecoration: 'none', color: 'inherit' }}>
                            Terms of Service
                        </Typography>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default Footer;
