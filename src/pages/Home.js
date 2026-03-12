import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    Avatar,
    Chip,
    Rating,
    Divider,
    Accordion,
    AccordionSummary,
    AccordionDetails
} from '@mui/material';
import {
    CalendarMonth as CalendarIcon,
    AccessTime as TimeIcon,
    Verified as VerifiedIcon,
    LocalHospital as DentalIcon,
    Star as StarIcon,
    CheckCircle as CheckIcon,
    MedicalServices as MedicalIcon,
    ChildCare as ChildIcon,
    AutoAwesome as CosmeticIcon,
    LocationOn as LocationIcon,
    School as SchoolIcon,
    Work as WorkIcon,
    ExpandMore as ExpandMoreIcon,
    Payment as PaymentIcon,
    Badge as BadgeIcon,
    ContentCut as SurgeryIcon,
    Healing as HealingIcon,
    Link as LinkIcon
} from '@mui/icons-material';
import { ThreeButton } from '../components/ThreeButton';
import { mockApi } from '../services/mockApi';

const Home = () => {
    const navigate = useNavigate();
    const [dentists, setDentists] = useState([]);

    useEffect(() => {
        mockApi.initializeData();
        setDentists(mockApi.getDentists());
    }, []);

    const features = [
        {
            icon: <CalendarIcon sx={{ fontSize: 40 }} />,
            title: 'Easy Booking',
            description: 'Book appointments online 24/7 with just a few clicks'
        },
        {
            icon: <TimeIcon sx={{ fontSize: 40 }} />,
            title: 'Flexible Schedule',
            description: 'Choose from multiple time slots that fit your schedule'
        },
        {
            icon: <VerifiedIcon sx={{ fontSize: 40 }} />,
            title: 'Verified Dentists',
            description: 'All our dentists are certified and experienced professionals'
        },
        {
            icon: <DentalIcon sx={{ fontSize: 40 }} />,
            title: 'Modern Equipment',
            description: 'State-of-the-art dental technology for the best care'
        }
    ];

    const services = [
        {
            icon: <MedicalIcon sx={{ fontSize: 48, color: '#bf1a2f' }} />,
            title: 'General Dentistry',
            description: 'Comprehensive dental care including cleanings, fillings, and preventive treatments'
        },
        {
            icon: <StarIcon sx={{ fontSize: 48, color: '#bf1a2f' }} />,
            title: 'Orthodontics',
            description: 'Braces, aligners, and other treatments to straighten your teeth'
        },
        {
            icon: <ChildIcon sx={{ fontSize: 48, color: '#bf1a2f' }} />,
            title: 'Pediatric Dentistry',
            description: 'Specialized dental care for children in a friendly environment'
        },
        {
            icon: <CosmeticIcon sx={{ fontSize: 48, color: '#bf1a2f' }} />,
            title: 'Cosmetic Dentistry',
            description: 'Teeth whitening, veneers, and smile makeovers'
        }
    ];

    const stats = [
        { value: '10+', label: 'Years Experience' },
        { value: '5000+', label: 'Happy Patients' },
        { value: '15+', label: 'Expert Dentists' },
        { value: '98%', label: 'Satisfaction Rate' }
    ];

    const testimonials = [
        {
            name: 'John Smith',
            avatar: 'JS',
            rating: 5,
            text: 'Excellent service! The booking process was so easy and the dentist was very professional.'
        },
        {
            name: 'Sarah Wilson',
            avatar: 'SW',
            rating: 5,
            text: 'I was nervous about my dental visit, but the staff made me feel comfortable throughout.'
        },
        {
            name: 'Mike Johnson',
            avatar: 'MJ',
            rating: 5,
            text: 'The online appointment system is a game-changer. No more waiting on hold!'
        }
    ];

    return (
        <Box>
            {/* Hero Section */}
            <Box className="hero-section">
                <Container maxWidth="lg">
                    <Grid container spacing={4} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Box sx={{ position: 'relative', zIndex: 1 }}>
                                <Typography
                                    variant="h2"
                                    component="h1"
                                    fontWeight={700}
                                    sx={{ mb: 2, fontSize: { xs: '2.5rem', md: '3.5rem' } }}
                                >
                                    Your Smile, Our Priority
                                </Typography>
                                <Typography
                                    variant="h5"
                                    sx={{ mb: 4, opacity: 0.9, fontWeight: 300, lineHeight: 1.6 }}
                                >
                                    Book your dental appointment online and experience world-class dental care with our expert team.
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                                    <ThreeButton
                                        onClick={() => navigate('/login')}
                                        variant="gradient"
                                        size="large"
                                    >
                                        Get Started
                                    </ThreeButton>
                                    <ThreeButton
                                        onClick={() => navigate('/login')}
                                        variant="secondary"
                                        size="large"
                                    >
                                        Book Now
                                    </ThreeButton>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    position: 'relative',
                                    zIndex: 1
                                }}
                            >
                                <Box
                                    className="dental-icon"
                                    sx={{
                                        width: 300,
                                        height: 300,
                                        borderRadius: '50%',
                                        bgcolor: 'rgba(255,255,255,0.15)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <DentalIcon sx={{ fontSize: 150, opacity: 0.9 }} />
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Stats Section */}
            <Box sx={{ py: 6, bgcolor: 'white' }}>
                <Container maxWidth="lg">
                    <Grid container spacing={3}>
                        {stats.map((stat, index) => (
                            <Grid item xs={6} md={3} key={index}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography
                                        variant="h3"
                                        fontWeight={700}
                                        color="primary"
                                        sx={{ mb: 1 }}
                                    >
                                        {stat.value}
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        {stat.label}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Features Section */}
            <Box sx={{ py: 8, bgcolor: '#f5f7fa' }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h3"
                        textAlign="center"
                        fontWeight={700}
                        sx={{ mb: 2 }}
                    >
                        Why Choose Us?
                    </Typography>
                    <Typography
                        variant="h6"
                        textAlign="center"
                        color="text.secondary"
                        sx={{ mb: 6, maxWidth: 600, mx: 'auto' }}
                    >
                        Experience the best dental care with our comprehensive services
                    </Typography>

                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Card
                                    className="card-hover"
                                    sx={{
                                        height: '100%',
                                        textAlign: 'center',
                                        p: 2
                                    }}
                                >
                                    <CardContent>
                                        <Box
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: '50%',
                                                bgcolor: 'rgba(191, 26, 47, 0.1)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 2,
                                                color: '#bf1a2f'
                                            }}
                                        >
                                            {feature.icon}
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} gutterBottom>
                                            {feature.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {feature.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* ========== MEET OUR DOCTORS SECTION ========== */}
            <Box sx={{ py: 8, bgcolor: 'white' }}>
                <Container maxWidth="lg">
                    <Typography variant="h3" textAlign="center" fontWeight={700} sx={{ mb: 1 }}>
                        Meet Our Doctors
                    </Typography>
                    <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6, maxWidth: 600, mx: 'auto' }}>
                        Experienced &amp; certified dental professionals dedicated to your smile
                    </Typography>

                    {dentists.length === 0 ? (
                        <Typography textAlign="center" color="text.secondary">No doctors available at the moment.</Typography>
                    ) : (
                        dentists.map((doc) => (
                            <Card
                                key={doc.id}
                                className="card-hover"
                                sx={{ mb: 4, borderRadius: 3, overflow: 'visible', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
                            >
                                <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                                    {/* Top: Avatar + Basic Info */}
                                    <Grid container spacing={3} alignItems="center">
                                        <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
                                            <Avatar
                                                sx={{
                                                    width: 110, height: 110, mx: 'auto', mb: 1,
                                                    fontSize: '2.5rem', fontWeight: 700,
                                                    background: 'linear-gradient(135deg,#bf1a2f,#f00699)',
                                                    boxShadow: '0 4px 20px rgba(191,26,47,0.35)'
                                                }}
                                            >
                                                {doc.avatar}
                                            </Avatar>
                                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0.5 }}>
                                                <Rating value={doc.rating || 0} precision={0.1} size="small" readOnly />
                                                <Typography variant="body2" color="text.secondary">
                                                    ({doc.totalRatings || 0})
                                                </Typography>
                                            </Box>
                                        </Grid>

                                        <Grid item xs={12} md={9}>
                                            <Typography variant="h5" fontWeight={700}>{doc.name}</Typography>
                                            <Chip label={doc.specialization} color="primary" size="small" sx={{ mt: 0.5, mb: 1 }} />
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                {doc.about}
                                            </Typography>

                                            {/* Quick Info Chips */}
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                                                {doc.experience && (
                                                    <Chip icon={<WorkIcon fontSize="small" />} label={doc.experience} variant="outlined" size="small" />
                                                )}
                                                {doc.clinic && (
                                                    <Chip icon={<DentalIcon fontSize="small" />} label={doc.clinic} variant="outlined" size="small" />
                                                )}
                                                {doc.consultationFee != null && (
                                                    <Chip icon={<PaymentIcon fontSize="small" />} label={`₹${doc.consultationFee} Consultation`} variant="outlined" size="small" color="success" />
                                                )}
                                                {doc.paymentMode && (
                                                    <Chip label={`Payment: ${doc.paymentMode}`} variant="outlined" size="small" />
                                                )}
                                            </Box>
                                        </Grid>
                                    </Grid>

                                    <Divider sx={{ my: 3 }} />

                                    {/* Detail Grid */}
                                    <Grid container spacing={3}>
                                        {/* Address & Contact */}
                                        <Grid item xs={12} md={6}>
                                            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
                                                <LocationIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5, color: '#bf1a2f' }} />
                                                Clinic &amp; Contact
                                            </Typography>
                                            {doc.address && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, pl: 3 }}>
                                                    {doc.address}
                                                </Typography>
                                            )}
                                            {doc.location && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, pl: 3 }}>
                                                    📍 {doc.location}
                                                </Typography>
                                            )}
                                            {doc.phone && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, pl: 3 }}>
                                                    📞 {doc.phone}
                                                </Typography>
                                            )}
                                            {doc.email && (
                                                <Typography variant="body2" color="text.secondary" sx={{ pl: 3 }}>
                                                    ✉️ {doc.email}
                                                </Typography>
                                            )}
                                        </Grid>

                                        {/* Qualifications & Registration */}
                                        <Grid item xs={12} md={6}>
                                            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
                                                <SchoolIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5, color: '#bf1a2f' }} />
                                                Qualifications
                                            </Typography>
                                            {doc.qualifications && doc.qualifications.length > 0 && (
                                                <Box sx={{ pl: 3, mb: 1 }}>
                                                    {doc.qualifications.map((q, i) => (
                                                        <Chip key={i} label={q} size="small" sx={{ mr: 0.5, mb: 0.5, bgcolor: '#fce4e8' }} />
                                                    ))}
                                                </Box>
                                            )}
                                            {doc.registrationNo && (
                                                <Typography variant="body2" color="text.secondary" sx={{ pl: 3, mb: 0.5 }}>
                                                    <BadgeIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                                                    Reg: {doc.registrationNo}
                                                </Typography>
                                            )}
                                            {doc.membership && (
                                                <Typography variant="body2" color="text.secondary" sx={{ pl: 3 }}>
                                                    <VerifiedIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5, color: 'green' }} />
                                                    {doc.membership}
                                                </Typography>
                                            )}
                                        </Grid>
                                    </Grid>

                                    {/* Treatments, Surgeries, Procedures — Accordions */}
                                    <Box sx={{ mt: 3 }}>
                                        {doc.treatments && doc.treatments.length > 0 && (
                                            <Accordion sx={{ boxShadow: 'none', border: '1px solid #e0e0e0', '&:before': { display: 'none' }, mb: 1, borderRadius: '8px !important' }}>
                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                    <HealingIcon sx={{ mr: 1, color: '#bf1a2f' }} />
                                                    <Typography fontWeight={600}>Treatments ({doc.treatments.length})</Typography>
                                                </AccordionSummary>
                                                <AccordionDetails>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                                        {doc.treatments.map((t, i) => (
                                                            <Chip key={i} label={t} size="small" variant="outlined" color="primary" />
                                                        ))}
                                                    </Box>
                                                </AccordionDetails>
                                            </Accordion>
                                        )}

                                        {doc.surgeries && doc.surgeries.length > 0 && (
                                            <Accordion sx={{ boxShadow: 'none', border: '1px solid #e0e0e0', '&:before': { display: 'none' }, mb: 1, borderRadius: '8px !important' }}>
                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                    <SurgeryIcon sx={{ mr: 1, color: '#d32f2f' }} />
                                                    <Typography fontWeight={600}>Surgeries ({doc.surgeries.length})</Typography>
                                                </AccordionSummary>
                                                <AccordionDetails>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                                        {doc.surgeries.map((s, i) => (
                                                            <Chip key={i} label={s} size="small" variant="outlined" color="error" />
                                                        ))}
                                                    </Box>
                                                </AccordionDetails>
                                            </Accordion>
                                        )}

                                        {doc.procedures && doc.procedures.length > 0 && (
                                            <Accordion sx={{ boxShadow: 'none', border: '1px solid #e0e0e0', '&:before': { display: 'none' }, mb: 1, borderRadius: '8px !important' }}>
                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                    <MedicalIcon sx={{ mr: 1, color: '#2e7d32' }} />
                                                    <Typography fontWeight={600}>Procedures ({doc.procedures.length})</Typography>
                                                </AccordionSummary>
                                                <AccordionDetails>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                                        {doc.procedures.map((p, i) => (
                                                            <Chip key={i} label={p} size="small" variant="outlined" color="success" />
                                                        ))}
                                                    </Box>
                                                </AccordionDetails>
                                            </Accordion>
                                        )}

                                        {doc.highlights && doc.highlights.length > 0 && (
                                            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                                {doc.highlights.map((h, i) => (
                                                    <Chip key={i} icon={<CheckIcon />} label={h} color="success" size="small" />
                                                ))}
                                            </Box>
                                        )}
                                    </Box>

                                    {/* Profile link + Book button */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, flexWrap: 'wrap', gap: 2 }}>
                                        {doc.profileUrl && (
                                            <Button
                                                variant="text"
                                                size="small"
                                                startIcon={<LinkIcon />}
                                                href={doc.profileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                View JustDial Profile
                                            </Button>
                                        )}
                                        <ThreeButton onClick={() => navigate('/login')} variant="gradient" size="medium">
                                            Book Appointment
                                        </ThreeButton>
                                    </Box>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </Container>
            </Box>

            {/* Services Section */}
            <Box sx={{ py: 8, bgcolor: 'white' }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h3"
                        textAlign="center"
                        fontWeight={700}
                        sx={{ mb: 2 }}
                    >
                        Our Services
                    </Typography>
                    <Typography
                        variant="h6"
                        textAlign="center"
                        color="text.secondary"
                        sx={{ mb: 6, maxWidth: 600, mx: 'auto' }}
                    >
                        Comprehensive dental care for the whole family
                    </Typography>

                    <Grid container spacing={4}>
                        {services.map((service, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Card
                                    className="card-hover"
                                    sx={{
                                        height: '100%',
                                        p: 2,
                                        border: '1px solid #e0e0e0',
                                        boxShadow: 'none',
                                        '&:hover': {
                                            borderColor: '#bf1a2f'
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <Box sx={{ mb: 2 }}>
                                            {service.icon}
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} gutterBottom>
                                            {service.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {service.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Testimonials Section */}
            <Box sx={{ py: 8, bgcolor: '#f5f7fa' }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h3"
                        textAlign="center"
                        fontWeight={700}
                        sx={{ mb: 2 }}
                    >
                        What Our Patients Say
                    </Typography>
                    <Typography
                        variant="h6"
                        textAlign="center"
                        color="text.secondary"
                        sx={{ mb: 6, maxWidth: 600, mx: 'auto' }}
                    >
                        Don't just take our word for it
                    </Typography>

                    <Grid container spacing={4}>
                        {testimonials.map((testimonial, index) => (
                            <Grid item xs={12} md={4} key={index}>
                                <Card sx={{ height: '100%', p: 2 }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                            <Avatar sx={{ bgcolor: '#bf1a2f', mr: 2 }}>
                                                {testimonial.avatar}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    {testimonial.name}
                                                </Typography>
                                                <Box sx={{ display: 'flex', color: '#ffc107' }}>
                                                    {[...Array(testimonial.rating)].map((_, i) => (
                                                        <StarIcon key={i} fontSize="small" />
                                                    ))}
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                            "{testimonial.text}"
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* CTA Section */}
            <Box
                sx={{
                    py: 8,
                    background: 'linear-gradient(135deg, #bf1a2f 0%, #454e9e 50%, #f00699 100%)',
                    color: 'white',
                    textAlign: 'center'
                }}
            >
                <Container maxWidth="md">
                    <Typography variant="h3" fontWeight={700} sx={{ mb: 2 }}>
                        Ready to Transform Your Smile?
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
                        Book your appointment today and take the first step towards a healthier smile.
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                        <ThreeButton
                            onClick={() => navigate('/login')}
                            variant="success"
                            size="large"
                        >
                            Schedule Now
                        </ThreeButton>
                    </Box>
                </Container>
            </Box>
        </Box>
    );
};

export default Home;
