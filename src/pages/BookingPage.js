import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Avatar,
    Chip,
    CircularProgress,
    Alert,
    Stepper,
    Step,
    StepLabel,
    Paper,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import {
    CalendarMonth as CalendarIcon,
    AccessTime as TimeIcon,
    Person as PersonIcon,
    CheckCircle as CheckIcon,
    LocalHospital as DentalIcon,
    Payment as PaymentIcon,
    CreditCard as CreditCardIcon,
    Security as SecurityIcon,
    Receipt as ReceiptIcon
} from '@mui/icons-material';
import { mockApi } from '../services/mockApi';
import appointmentApi from '../services/appointmentApi';
import { ThreeButton } from '../components/ThreeButton';
import { loadRazorpayScript } from '../services/razorpayApi';

// Razorpay Configuration
const RAZORPAY_KEY = 'rzp_test_SCvwu087TPbTuE'; // Your Razorpay Test Key
const CONSULTATION_FEE = 100; // ₹100 consultation fee (Dr. Atul Bhandari - Bliss Dental Care)

const BookingPage = ({ user, showNotification }) => {
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [dentists, setDentists] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [paymentDetails, setPaymentDetails] = useState(null);
    const [showPaymentDialog, setShowPaymentDialog] = useState(false);
    const [razorpayLoadError, setRazorpayLoadError] = useState(null);
    const [retryingRazorpay, setRetryingRazorpay] = useState(false);

    const [formData, setFormData] = useState({
        dentistId: '',
        date: '',
        timeSlot: '',
        reason: '',
        notes: ''
    });

    const steps = ['Select Dentist', 'Choose Date & Time', 'Payment (₹100)', 'Confirm Booking'];

    // Get minimum date (today)
    const today = new Date().toISOString().split('T')[0];

    // Get maximum date (30 days from now)
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    const maxDateStr = maxDate.toISOString().split('T')[0];

    useEffect(() => {
        const loadDentists = async () => {
            try {
                const backendDentists = await appointmentApi.getDentists();
                if (backendDentists && backendDentists.length > 0) {
                    // Map backend dentist fields to match UI expectations
                    const mapped = backendDentists.map(d => ({
                        id: d.id,
                        name: d.name,
                        specialization: d.specialization || 'General Dentistry',
                        experience: d.experience || 'N/A',
                        avatar: d.avatar || d.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
                        clinic: d.clinic || '',
                        email: d.email,
                        phone: d.phone
                    }));
                    setDentists(mapped);
                } else {
                    // Fallback to mockApi if backend returns empty
                    const dentistList = mockApi.getDentists();
                    setDentists(dentistList);
                }
            } catch (err) {
                console.warn('Failed to load dentists from backend, using fallback:', err);
                const dentistList = mockApi.getDentists();
                setDentists(dentistList);
            }
        };
        loadDentists();
    }, []);

    useEffect(() => {
        if (formData.dentistId && formData.date) {
            loadAvailableSlots();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.dentistId, formData.date]);

    const loadAvailableSlots = async () => {
        setSlotsLoading(true);
        try {
            const backendSlots = await appointmentApi.getAvailableSlots(formData.dentistId, formData.date);
            if (backendSlots && backendSlots.length > 0) {
                setAvailableSlots(backendSlots);
            } else {
                // Fallback to mockApi
                const slots = mockApi.getAvailableSlots(formData.dentistId, formData.date);
                setAvailableSlots(slots);
            }
        } catch (err) {
            console.warn('Failed to load slots from backend, using fallback:', err);
            const slots = mockApi.getAvailableSlots(formData.dentistId, formData.date);
            setAvailableSlots(slots);
        }
        setSlotsLoading(false);
    };

    const handleDentistSelect = (dentistId) => {
        setFormData(prev => ({ ...prev, dentistId, timeSlot: '' }));
    };

    const handleDateChange = (e) => {
        setFormData(prev => ({ ...prev, date: e.target.value, timeSlot: '' }));
    };

    const handleTimeSlotSelect = (timeSlot) => {
        setFormData(prev => ({ ...prev, timeSlot }));
    };

    const handleNext = () => {
        setActiveStep(prev => prev + 1);
    };

    const handleBack = () => {
        setActiveStep(prev => prev - 1);
    };

    // Using centralized loadRazorpayScript from services/razorpayApi

    // Handle Razorpay Payment with backend order creation
    const handlePayment = async () => {
        setPaymentProcessing(true);

        setRazorpayLoadError(null);
        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
            const msg = 'Failed to load Razorpay checkout script. This can happen if you are offline, the script is blocked by a Content Security Policy, network firewall, or adblocker.';
            console.error(msg);
            setRazorpayLoadError(msg);
            showNotification('Failed to load payment gateway. See console for details.', 'error');
            setPaymentProcessing(false);
            return;
        }

        // Create order via backend for secure payment
        let order = null;
        try {
            order = await appointmentApi.createOrder(
                CONSULTATION_FEE,
                `receipt_${Date.now()}`,
                {
                    dentist: getSelectedDentist()?.name,
                    date: formData.date,
                    timeSlot: formData.timeSlot,
                    patient: user.name
                }
            );
        } catch (err) {
            console.warn('Backend order creation failed, proceeding with client-side key:', err);
        }

        const options = {
            key: RAZORPAY_KEY,
            amount: CONSULTATION_FEE * 100, // Amount in paise
            currency: 'INR',
            name: 'DentalCare',
            description: `Dental Consultation - ${getSelectedDentist()?.name}`,
            image: 'https://cdn-icons-png.flaticon.com/512/2382/2382461.png',
            order_id: order?.id || undefined, // Use backend order ID if available
            handler: async function (response) {
                // Verify payment signature via backend if order was created via backend
                if (order?.id && response.razorpay_signature) {
                    const verified = await appointmentApi.verifyPayment(
                        response.razorpay_order_id,
                        response.razorpay_payment_id,
                        response.razorpay_signature
                    );
                    if (!verified) {
                        showNotification('Payment verification failed. Contact support.', 'error');
                        setPaymentProcessing(false);
                        return;
                    }
                }

                // Payment successful
                setPaymentDetails({
                    paymentId: response.razorpay_payment_id,
                    orderId: response.razorpay_order_id || order?.id || 'order_' + Date.now(),
                    signature: response.razorpay_signature || null,
                    amount: CONSULTATION_FEE,
                    date: new Date().toISOString(),
                    method: 'Razorpay'
                });
                setPaymentSuccess(true);
                setPaymentProcessing(false);
                showNotification('Payment successful! Proceeding to confirmation.', 'success');
                setActiveStep(3); // Move to confirmation step
            },
            prefill: {
                name: user.name,
                email: user.email,
                contact: user.phone || ''
            },
            notes: {
                dentist: getSelectedDentist()?.name,
                date: formData.date,
                timeSlot: formData.timeSlot
            },
            theme: {
                color: '#bf1a2f'
            },
            modal: {
                ondismiss: function () {
                    setPaymentProcessing(false);
                    showNotification('Payment cancelled', 'warning');
                }
            }
        };

        try {
            const razorpay = new window.Razorpay(options);
            razorpay.open();
        } catch (error) {
            console.error('Razorpay error:', error);
            showNotification('Payment failed. Please try again.', 'error');
            setPaymentProcessing(false);
        }
    };

    const retryLoadRazorpay = async () => {
        setRetryingRazorpay(true);
        setRazorpayLoadError(null);
        const ok = await loadRazorpayScript();
        setRetryingRazorpay(false);
        if (ok) {
            showNotification('Payment gateway loaded. Please try payment again.', 'success');
        } else {
            showNotification('Still unable to load payment gateway. You can use Demo Payment.', 'warning');
        }
    };

    // Simulate payment for demo (when Razorpay is not configured)
    const handleDemoPayment = async () => {
        setShowPaymentDialog(true);
    };

    const confirmDemoPayment = async () => {
        setPaymentProcessing(true);
        setShowPaymentDialog(false);

        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        const paymentId = 'pay_demo_' + Date.now() + Math.random().toString(36).substr(2, 9);

        setPaymentDetails({
            paymentId: paymentId,
            orderId: 'order_demo_' + Date.now(),
            amount: CONSULTATION_FEE,
            date: new Date().toISOString(),
            method: 'Demo Payment'
        });

        setPaymentSuccess(true);
        setPaymentProcessing(false);
        showNotification('Payment successful! Proceeding to confirmation.', 'success');
        setActiveStep(3);
    };

    const handleSubmit = async () => {
        if (!paymentSuccess) {
            showNotification('Please complete the payment first', 'error');
            return;
        }

        setLoading(true);

        // Save appointment to MySQL backend
        const result = await appointmentApi.bookAppointment(user, {
            dentistId: formData.dentistId,
            date: formData.date,
            timeSlot: formData.timeSlot,
            reason: formData.reason || 'General Checkup',
            notes: formData.notes,
            payment: paymentDetails
        });

        // If backend succeeded, also try to save payment record to payments table
        if (result.success && paymentDetails && result.appointment) {
            try {
                const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
                const token = user?.token || sessionStorage.getItem('otp_token');
                await fetch(`${API_BASE}/api/payments`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({
                        appointment_id: result.appointment.id,
                        razorpay_order_id: paymentDetails.orderId,
                        razorpay_payment_id: paymentDetails.paymentId,
                        razorpay_signature: paymentDetails.signature || null,
                        amount: paymentDetails.amount,
                        currency: 'INR',
                        method: paymentDetails.method,
                        status: 'paid'
                    })
                });
            } catch (payErr) {
                console.warn('Failed to save payment record:', payErr);
                // Non-blocking — appointment was already created
            }
        }

        setLoading(false);

        if (result.success) {
            showNotification('Appointment booked successfully!', 'success');
            navigate('/appointments');
        } else if (result.offline) {
            // Fallback to mockApi when backend is unreachable
            const fallback = mockApi.bookAppointment({
                patientId: user.id,
                patientName: user.name,
                patientEmail: user.email,
                patientPhone: user.phone,
                dentistId: formData.dentistId,
                date: formData.date,
                timeSlot: formData.timeSlot,
                reason: formData.reason || 'General Checkup',
                notes: formData.notes,
                payment: paymentDetails
            });
            if (fallback.success) {
                showNotification('Appointment booked (offline mode). Sync when online.', 'warning');
                navigate('/appointments');
            } else {
                showNotification(fallback.error, 'error');
            }
        } else {
            showNotification(result.error || 'Failed to book appointment', 'error');
        }
    };

    const getSelectedDentist = () => {
        return dentists.find(d => d.id === formData.dentistId);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const canProceedToStep2 = formData.dentistId !== '';
    const canProceedToStep3 = formData.date !== '' && formData.timeSlot !== '';

    return (
        <Box sx={{ py: 4 }}>
            <Container maxWidth="lg">
                {/* Header */}
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        Book an Appointment
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Schedule your dental visit in just a few steps
                    </Typography>
                </Box>

                {/* Stepper */}
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {/* Step 1: Select Dentist */}
                {activeStep === 0 && (
                    <Box>
                        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                            Choose Your Dentist
                        </Typography>
                        <Grid container spacing={3}>
                            {dentists.map((dentist) => (
                                <Grid item xs={12} sm={6} md={4} key={dentist.id}>
                                    <Card
                                        className="card-hover"
                                        sx={{
                                            cursor: 'pointer',
                                            border: formData.dentistId === dentist.id ? '2px solid #bf1a2f' : '2px solid transparent',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onClick={() => handleDentistSelect(dentist.id)}
                                    >
                                        <CardContent sx={{ textAlign: 'center', py: 4 }}>
                                            <Avatar
                                                sx={{
                                                    width: 80,
                                                    height: 80,
                                                    mx: 'auto',
                                                    mb: 2,
                                                    bgcolor: formData.dentistId === dentist.id ? '#bf1a2f' : '#e0e0e0',
                                                    fontSize: '1.5rem'
                                                }}
                                            >
                                                {dentist.avatar}
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={600}>
                                                {dentist.name}
                                            </Typography>
                                            <Chip
                                                label={dentist.specialization}
                                                size="small"
                                                sx={{ mt: 1, mb: 1 }}
                                                color="primary"
                                                variant="outlined"
                                            />
                                            <Typography variant="body2" color="text.secondary">
                                                {dentist.experience} experience
                                            </Typography>
                                            {formData.dentistId === dentist.id && (
                                                <CheckIcon sx={{ color: '#bf1a2f', mt: 2 }} />
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                            <Button
                                variant="contained"
                                onClick={handleNext}
                                disabled={!canProceedToStep2}
                                size="large"
                            >
                                Next: Choose Date & Time
                            </Button>
                        </Box>
                    </Box>
                )}

                {/* Step 2: Choose Date & Time */}
                {activeStep === 1 && (
                    <Box>
                        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                            Select Date and Time
                        </Typography>

                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                                        <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                        Select Date
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type="date"
                                        value={formData.date}
                                        onChange={handleDateChange}
                                        inputProps={{
                                            min: today,
                                            max: maxDateStr
                                        }}
                                        sx={{ mb: 2 }}
                                    />

                                    {formData.date && (
                                        <Alert severity="info" sx={{ mt: 2 }}>
                                            Selected: {formatDate(formData.date)}
                                        </Alert>
                                    )}
                                </Paper>

                                {/* Selected Dentist Card */}
                                <Paper sx={{ p: 3, mt: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                                        Selected Dentist
                                    </Typography>
                                    {getSelectedDentist() && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#bf1a2f' }}>
                                                {getSelectedDentist().avatar}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {getSelectedDentist().name}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {getSelectedDentist().specialization}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}
                                </Paper>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                                        <TimeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                        Available Time Slots
                                    </Typography>

                                    {!formData.date ? (
                                        <Alert severity="warning">
                                            Please select a date first
                                        </Alert>
                                    ) : slotsLoading ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                            <CircularProgress />
                                        </Box>
                                    ) : (
                                        <Grid container spacing={1.5}>
                                            {availableSlots.map((slot) => (
                                                <Grid item xs={4} key={slot.time}>
                                                    <Box
                                                        className={`time-slot ${slot.available ? '' : 'disabled'} ${formData.timeSlot === slot.time ? 'selected' : ''}`}
                                                        onClick={() => slot.available && handleTimeSlotSelect(slot.time)}
                                                    >
                                                        {slot.time}
                                                    </Box>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    )}
                                </Paper>
                            </Grid>
                        </Grid>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                            <Button onClick={handleBack} size="large">
                                Back
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleNext}
                                disabled={!canProceedToStep3}
                                size="large"
                            >
                                Next: Payment
                            </Button>
                        </Box>
                    </Box>
                )}

                {/* Step 3: Payment */}
                {activeStep === 2 && (
                    <Box>
                        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                            Payment - Consultation Fee
                        </Typography>

                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                                        <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                        Order Summary
                                    </Typography>

                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1">Dentist:</Typography>
                                            <Typography variant="body1" fontWeight={500}>
                                                {getSelectedDentist()?.name}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1">Date:</Typography>
                                            <Typography variant="body1" fontWeight={500}>
                                                {formatDate(formData.date)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1">Time:</Typography>
                                            <Typography variant="body1" fontWeight={500}>
                                                {formData.timeSlot}
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ my: 1 }} />

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1">Consultation Fee:</Typography>
                                            <Typography variant="body1" fontWeight={500}>
                                                ₹{CONSULTATION_FEE}.00
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1">Tax:</Typography>
                                            <Typography variant="body1" fontWeight={500}>
                                                ₹0.00
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ my: 1 }} />

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="h6" fontWeight={700}>Total:</Typography>
                                            <Typography variant="h6" fontWeight={700} color="primary">
                                                ₹{CONSULTATION_FEE}.00
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                                        <PaymentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                        Payment Method
                                    </Typography>

                                    <Box
                                        sx={{
                                            p: 3,
                                            border: '2px solid #bf1a2f',
                                            borderRadius: 2,
                                            bgcolor: 'rgba(25, 118, 210, 0.05)',
                                            mb: 3
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                            <CreditCardIcon sx={{ fontSize: 40, color: '#bf1a2f' }} />
                                            <Box>
                                                <Typography variant="h6" fontWeight={600}>
                                                    Razorpay
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Secure payment gateway
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                            <Chip label="Credit Card" size="small" variant="outlined" />
                                            <Chip label="Debit Card" size="small" variant="outlined" />
                                            <Chip label="UPI" size="small" variant="outlined" />
                                            <Chip label="Net Banking" size="small" variant="outlined" />
                                            <Chip label="Wallets" size="small" variant="outlined" />
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                        <SecurityIcon sx={{ color: 'success.main' }} />
                                        <Typography variant="body2" color="text.secondary">
                                            Your payment is secured with 256-bit SSL encryption
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                        {paymentProcessing ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <CircularProgress size={24} />
                                                <Typography>Processing Payment...</Typography>
                                            </Box>
                                        ) : (
                                            <ThreeButton
                                                onClick={handlePayment}
                                                variant="gradient"
                                                size="large"
                                            >
                                                Pay ₹{CONSULTATION_FEE}
                                            </ThreeButton>
                                        )}
                                    </Box>

                                    {razorpayLoadError && (
                                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                                            <Alert severity="error" sx={{ mb: 1 }}>
                                                Unable to load payment gateway. {retryingRazorpay ? 'Retrying...' : 'Please check your network, disable adblocker/CSP, or try the demo payment.'}
                                            </Alert>
                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                <Button variant="outlined" onClick={retryLoadRazorpay} disabled={retryingRazorpay}>
                                                    {retryingRazorpay ? 'Retrying...' : 'Retry'}
                                                </Button>
                                                <Button variant="contained" onClick={handleDemoPayment}>
                                                    Use Demo Payment
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}

                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
                                        By clicking Pay, you agree to our terms and conditions
                                    </Typography>
                                </Paper>
                            </Grid>
                        </Grid>

                        <Alert severity="info" sx={{ mt: 3 }}>
                            The consultation fee of ₹{CONSULTATION_FEE} is required to confirm your appointment. This fee is non-refundable once the appointment is confirmed by the dentist.
                        </Alert>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                            <Button onClick={handleBack} size="large">
                                Back
                            </Button>
                        </Box>
                    </Box>
                )}

                {/* Step 4: Confirm Booking */}
                {activeStep === 3 && (
                    <Box>
                        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                            Confirm Your Appointment
                        </Typography>

                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                                        Appointment Details
                                    </Typography>

                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <DentalIcon color="primary" />
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    Dentist
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {getSelectedDentist()?.name}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <CalendarIcon color="primary" />
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    Date
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {formatDate(formData.date)}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <TimeIcon color="primary" />
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    Time
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {formData.timeSlot}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <PersonIcon color="primary" />
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    Patient
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {user.name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                                        Additional Information
                                    </Typography>

                                    <FormControl fullWidth sx={{ mb: 2 }}>
                                        <InputLabel>Reason for Visit</InputLabel>
                                        <Select
                                            value={formData.reason}
                                            onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                                            label="Reason for Visit"
                                        >
                                            <MenuItem value="General Checkup">General Checkup</MenuItem>
                                            <MenuItem value="Cleaning">Teeth Cleaning</MenuItem>
                                            <MenuItem value="Toothache">Toothache</MenuItem>
                                            <MenuItem value="Cavity">Cavity Treatment</MenuItem>
                                            <MenuItem value="Whitening">Teeth Whitening</MenuItem>
                                            <MenuItem value="Orthodontics">Orthodontics Consultation</MenuItem>
                                            <MenuItem value="Other">Other</MenuItem>
                                        </Select>
                                    </FormControl>

                                    <TextField
                                        fullWidth
                                        label="Additional Notes (Optional)"
                                        multiline
                                        rows={3}
                                        value={formData.notes}
                                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                        placeholder="Any specific concerns or information you'd like to share..."
                                    />
                                </Paper>
                            </Grid>
                        </Grid>

                        <Alert severity="info" sx={{ mt: 3 }}>
                            Your appointment will be confirmed once the dentist approves it. You will receive a notification about the status.
                        </Alert>

                        {/* Payment Success Badge */}
                        {paymentSuccess && paymentDetails && (
                            <Paper sx={{ p: 2, mt: 3, bgcolor: 'success.light', border: '1px solid', borderColor: 'success.main' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <CheckIcon sx={{ color: 'success.dark', fontSize: 32 }} />
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight={600} color="success.dark">
                                            Payment Successful
                                        </Typography>
                                        <Typography variant="body2" color="success.dark">
                                            Payment ID: {paymentDetails.paymentId} | Amount: ${paymentDetails.amount}.00
                                        </Typography>
                                    </Box>
                                </Box>
                            </Paper>
                        )}

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
                            <Button onClick={handleBack} size="large" disabled={paymentSuccess}>
                                Back
                            </Button>
                            {loading ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <CircularProgress size={24} />
                                    <Typography>Booking...</Typography>
                                </Box>
                            ) : (
                                <ThreeButton
                                    onClick={handleSubmit}
                                    variant="success"
                                    size="large"
                                >
                                    Confirm Booking
                                </ThreeButton>
                            )}
                        </Box>
                    </Box>
                )}
            </Container>

            {/* Payment Confirmation Dialog */}
            <Dialog open={showPaymentDialog} onClose={() => setShowPaymentDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
                    <PaymentIcon sx={{ fontSize: 48, color: '#bf1a2f', mb: 1 }} />
                    <Typography variant="h5" fontWeight={600}>
                        Confirm Payment
                    </Typography>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                        <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
                            ₹{CONSULTATION_FEE}.00
                        </Typography>
                        <Typography variant="body1" color="text.secondary" gutterBottom>
                            Dental Consultation Fee
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        <Box sx={{ textAlign: 'left', bgcolor: '#f5f7fa', p: 2, borderRadius: 2 }}>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Dentist:</strong> {getSelectedDentist()?.name}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Date:</strong> {formData.date && formatDate(formData.date)}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Time:</strong> {formData.timeSlot}
                            </Typography>
                        </Box>

                        <Alert severity="warning" sx={{ mt: 2, textAlign: 'left' }}>
                            This is a demo payment. In production, you will be redirected to Razorpay's secure payment page.
                        </Alert>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, flexDirection: 'column', gap: 1 }}>
                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        onClick={confirmDemoPayment}
                        startIcon={<CreditCardIcon />}
                        sx={{
                            py: 1.5,
                            background: 'linear-gradient(135deg, #bf1a2f 0%, #454e9e 100%)'
                        }}
                    >
                        Confirm Payment - ₹{CONSULTATION_FEE}.00
                    </Button>
                    <Button
                        fullWidth
                        onClick={() => setShowPaymentDialog(false)}
                    >
                        Cancel
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default BookingPage;
