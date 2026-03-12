import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    TextField,
    Paper,
    InputAdornment,
    CircularProgress,
    Alert,
    Divider,
    LinearProgress,
    Fade,
    Chip
} from '@mui/material';
import {
    Phone as PhoneIcon,
    Sms as SmsIcon,
    Person as PersonIcon,
    CheckCircle as CheckCircleIcon,
    LocalHospital as DentalIcon,
    Timer as TimerIcon,
    Verified as VerifiedIcon,
    Refresh as RefreshIcon
} from '@mui/icons-material';
import otpService from '../services/otpService';
import { ThreeButton } from '../components/ThreeButton';

const PhoneAuth = ({ onLogin, showNotification }) => {
    const navigate = useNavigate();

    // Steps: 'phone' → 'otp' → 'name' (if new user) → done
    const [step, setStep] = useState('phone');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Phone state
    const [phone, setPhone] = useState('');
    const [normalizedPhone, setNormalizedPhone] = useState('');
    const [phoneError, setPhoneError] = useState('');

    // OTP state
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [demoOTP, setDemoOTP] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [canResend, setCanResend] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [attemptsInfo, setAttemptsInfo] = useState('');

    // Name state (for new users)
    const [userName, setUserName] = useState('');
    const [nameError, setNameError] = useState('');
    const [isNewUser, setIsNewUser] = useState(false);

    // Refs for OTP input boxes
    const otpRefs = useRef([]);
    const phoneRef = useRef(null);

    // ============================================
    // COUNTDOWN TIMER
    // ============================================
    useEffect(() => {
        if (countdown <= 0) {
            setCanResend(true);
            return;
        }
        setCanResend(false);
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setCanResend(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [countdown]);

    // ============================================
    // FORMAT COUNTDOWN
    // ============================================
    const formatCountdown = useCallback((seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    }, []);

    // ============================================
    // STEP 1: SEND OTP
    // ============================================
    const handleSendOTP = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setPhoneError('');
        setSuccess('');

        // Validate phone
        const validation = otpService.validatePhone(phone);
        if (!validation.valid) {
            setPhoneError(validation.error);
            return;
        }

        setLoading(true);

        const result = await otpService.sendOTP(phone);

        setLoading(false);

        if (result.success) {
            setNormalizedPhone(result.phone);
            setDemoOTP(result.demoOTP); // Only present in demo/fallback mode
            setCountdown(result.expiresIn || 300);
            setStep('otp');
            setOtp(['', '', '', '', '', '']);
            setOtpError('');
            setAttemptsInfo('');
            setSuccess(`OTP sent to ${otpService.formatPhoneDisplay(result.phone)}`);

            // Show appropriate notification based on mode
            if (result.smsSent) {
                showNotification('OTP sent to your phone via SMS! 📱', 'success');
            } else if (result.demoOTP) {
                showNotification(`OTP sent! Demo OTP: ${result.demoOTP}`, 'info');
            } else {
                showNotification('OTP sent to your phone!', 'success');
            }

            // Auto-focus first OTP input
            setTimeout(() => {
                if (otpRefs.current[0]) {
                    otpRefs.current[0].focus();
                }
            }, 300);
        } else {
            setError(result.error);
            if (result.rateLimited) {
                showNotification(result.error, 'warning');
            }
        }
    };

    // ============================================
    // STEP 2: HANDLE OTP INPUT
    // ============================================
    const handleOtpChange = (index, value) => {
        // Only allow digits
        if (value && !/^\d$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setOtpError('');

        // Auto-focus next input
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

        // Auto-verify when all 6 digits entered
        if (value && index === 5) {
            const fullOtp = newOtp.join('');
            if (fullOtp.length === 6) {
                handleVerifyOTP(fullOtp);
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        // Backspace: go to previous input
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
        // Left arrow
        if (e.key === 'ArrowLeft' && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
        // Right arrow
        if (e.key === 'ArrowRight' && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pasted.length === 6) {
            const newOtp = pasted.split('');
            setOtp(newOtp);
            otpRefs.current[5]?.focus();
            handleVerifyOTP(pasted);
        }
    };

    // ============================================
    // STEP 2: VERIFY OTP
    // ============================================
    const handleVerifyOTP = async (otpString) => {
        const otpValue = otpString || otp.join('');
        if (otpValue.length !== 6) {
            setOtpError('Please enter the complete 6-digit OTP');
            return;
        }

        setLoading(true);
        setOtpError('');

        const result = await otpService.verifyOTP(normalizedPhone, otpValue);

        setLoading(false);

        if (result.success) {
            setSuccess('Phone verified successfully!');
            showNotification('Phone number verified! ✅', 'success');

            // Store the verification token for registration
            if (result.token) {
                sessionStorage.setItem('otp_token', result.token);
            }

            // Backend tells us if user exists in MySQL
            if (result.isNewUser === false && result.user) {
                // Existing user from DB → login directly
                const userData = {
                    ...result.user,
                    token: result.token
                };
                onLogin(userData);
                navigate('/book');
            } else {
                // New user → ask for name
                setIsNewUser(true);
                setStep('name');
            }
        } else {
            setOtpError(result.error);
            if (result.attemptsRemaining !== undefined) {
                setAttemptsInfo(`${result.attemptsRemaining} attempt(s) remaining`);
            }
            if (result.expired || result.maxAttemptsReached) {
                // Need to resend
                setOtp(['', '', '', '', '', '']);
                showNotification(result.error, 'error');
            }
        }
    };

    // ============================================
    // STEP 3: COMPLETE REGISTRATION WITH NAME
    // ============================================
    const handleCompleteRegistration = async (e) => {
        if (e) e.preventDefault();
        setNameError('');
        setError('');

        if (!userName.trim()) {
            setNameError('Please enter your name');
            return;
        }
        if (userName.trim().length < 2) {
            setNameError('Name must be at least 2 characters');
            return;
        }

        setLoading(true);

        // Call backend to register user in MySQL
        const otpToken = sessionStorage.getItem('otp_token');
        const result = await otpService.registerUser(normalizedPhone, userName.trim(), otpToken);

        setLoading(false);

        if (result.success) {
            // Clean up stored token
            sessionStorage.removeItem('otp_token');

            const userData = {
                ...result.user,
                token: result.token
            };
            showNotification(`Welcome to DentalCare, ${result.user.name}! 🎉`, 'success');
            onLogin(userData);
            navigate('/book');
        } else {
            setError(result.error || 'Registration failed. Please try again.');
        }
    };

    // ============================================
    // RESEND OTP
    // ============================================
    const handleResendOTP = async () => {
        setOtp(['', '', '', '', '', '']);
        setOtpError('');
        setAttemptsInfo('');
        setPhone(normalizedPhone.replace('+91', ''));
        await handleSendOTP();
    };

    // ============================================
    // GO BACK TO PHONE STEP
    // ============================================
    const handleChangePhone = () => {
        setStep('phone');
        setOtp(['', '', '', '', '', '']);
        setOtpError('');
        setSuccess('');
        setError('');
        setAttemptsInfo('');
        setDemoOTP('');
    };

    // ============================================
    // RENDER
    // ============================================
    return (
        <Box
            sx={{
                py: 4,
                minHeight: 'calc(100vh - 200px)',
                background: 'linear-gradient(135deg, rgba(191,26,47,0.03) 0%, rgba(69,78,158,0.03) 100%)'
            }}
        >
            <Container maxWidth="sm">
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 3, md: 5 },
                        borderRadius: 3,
                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                        overflow: 'hidden',
                        position: 'relative'
                    }}
                >
                    {/* Progress indicator */}
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
                        <LinearProgress
                            variant="determinate"
                            value={step === 'phone' ? 33 : step === 'otp' ? 66 : 100}
                            sx={{
                                height: 4,
                                bgcolor: 'rgba(191,26,47,0.1)',
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: '#bf1a2f',
                                    transition: 'transform 0.5s ease'
                                }
                            }}
                        />
                    </Box>

                    {/* Step indicators */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 4, mt: 1 }}>
                        {['Phone', 'OTP', isNewUser ? 'Profile' : 'Done'].map((label, i) => {
                            const stepIndex = i;
                            const currentIndex = step === 'phone' ? 0 : step === 'otp' ? 1 : 2;
                            const isActive = stepIndex === currentIndex;
                            const isDone = stepIndex < currentIndex;
                            return (
                                <Chip
                                    key={label}
                                    label={label}
                                    size="small"
                                    icon={isDone ? <CheckCircleIcon /> : undefined}
                                    sx={{
                                        bgcolor: isActive ? '#bf1a2f' : isDone ? '#018e42' : 'rgba(0,0,0,0.08)',
                                        color: isActive || isDone ? 'white' : 'text.secondary',
                                        fontWeight: isActive ? 700 : 500,
                                        '& .MuiChip-icon': { color: 'white' },
                                        transition: 'all 0.3s ease'
                                    }}
                                />
                            );
                        })}
                    </Box>

                    {/* ============================================ */}
                    {/* STEP 1: PHONE NUMBER INPUT */}
                    {/* ============================================ */}
                    {step === 'phone' && (
                        <Fade in={true} timeout={400}>
                            <Box>
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    <Box
                                        sx={{
                                            width: 70,
                                            height: 70,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #bf1a2f, #f00699)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mx: 'auto',
                                            mb: 2,
                                            boxShadow: '0 8px 25px rgba(191,26,47,0.3)'
                                        }}
                                    >
                                        <PhoneIcon sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h4" fontWeight={700} gutterBottom>
                                        Welcome
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Enter your phone number to get started
                                    </Typography>
                                </Box>

                                {error && (
                                    <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
                                )}

                                <form onSubmit={handleSendOTP}>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
                                        <TextField
                                            value="+91"
                                            disabled
                                            sx={{
                                                width: 75,
                                                '& .MuiInputBase-input': {
                                                    textAlign: 'center',
                                                    fontWeight: 600,
                                                    color: '#454e9e'
                                                }
                                            }}
                                        />
                                        <TextField
                                            fullWidth
                                            label="Mobile Number"
                                            value={phone}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                setPhone(val);
                                                setPhoneError('');
                                                setError('');
                                            }}
                                            error={!!phoneError}
                                            helperText={phoneError || 'We\'ll send you a verification code'}
                                            placeholder="XXXXX XXXXX"
                                            inputRef={phoneRef}
                                            inputProps={{ maxLength: 10, inputMode: 'numeric' }}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <PhoneIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                                        {loading ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <CircularProgress size={24} sx={{ color: '#bf1a2f' }} />
                                                <Typography color="text.secondary">Sending OTP...</Typography>
                                            </Box>
                                        ) : (
                                            <ThreeButton
                                                onClick={handleSendOTP}
                                                variant="primary"
                                                size="large"
                                            >
                                                <SmsIcon sx={{ mr: 1 }} />
                                                Send OTP
                                            </ThreeButton>
                                        )}
                                    </Box>
                                </form>

                                <Divider sx={{ my: 3 }}>
                                    <Typography variant="body2" color="text.secondary">or</Typography>
                                </Divider>

                                <Box sx={{ p: 2, bgcolor: '#f5f7fa', borderRadius: 2 }}>
                                    <Typography variant="body2" color="text.secondary" textAlign="center">
                                        Are you a dentist or admin?{' '}
                                        <Link
                                            to="/dentist-login"
                                            style={{ color: '#bf1a2f', textDecoration: 'none', fontWeight: 600 }}
                                        >
                                            Staff Login
                                        </Link>
                                    </Typography>
                                </Box>
                            </Box>
                        </Fade>
                    )}

                    {/* ============================================ */}
                    {/* STEP 2: OTP VERIFICATION */}
                    {/* ============================================ */}
                    {step === 'otp' && (
                        <Fade in={true} timeout={400}>
                            <Box>
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    <Box
                                        sx={{
                                            width: 70,
                                            height: 70,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #454e9e, #f00699)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mx: 'auto',
                                            mb: 2,
                                            boxShadow: '0 8px 25px rgba(69,78,158,0.3)'
                                        }}
                                    >
                                        <SmsIcon sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h4" fontWeight={700} gutterBottom>
                                        Verify OTP
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Enter the 6-digit code sent to
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight={600}
                                        sx={{ color: '#bf1a2f', cursor: 'pointer', mt: 0.5 }}
                                        onClick={handleChangePhone}
                                    >
                                        {otpService.formatPhoneDisplay(normalizedPhone)} ✏️
                                    </Typography>
                                </Box>

                                {success && (
                                    <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>
                                )}

                                {/* Demo OTP display */}
                                {demoOTP && (
                                    <Alert
                                        severity="info"
                                        icon={<VerifiedIcon />}
                                        sx={{ mb: 2, bgcolor: 'rgba(69,78,158,0.08)', border: '1px solid rgba(69,78,158,0.2)' }}
                                    >
                                        <Typography variant="body2">
                                            <strong>Demo OTP:</strong>{' '}
                                            <span style={{
                                                fontFamily: 'monospace',
                                                fontSize: '1.1rem',
                                                fontWeight: 700,
                                                letterSpacing: '3px',
                                                color: '#454e9e'
                                            }}>
                                                {demoOTP}
                                            </span>
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            In production, this will be sent via SMS
                                        </Typography>
                                    </Alert>
                                )}

                                {otpError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {otpError}
                                        {attemptsInfo && (
                                            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                                {attemptsInfo}
                                            </Typography>
                                        )}
                                    </Alert>
                                )}

                                {/* OTP Input Boxes */}
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        gap: { xs: 1, sm: 1.5 },
                                        mb: 3
                                    }}
                                >
                                    {otp.map((digit, index) => (
                                        <TextField
                                            key={index}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value.slice(-1))}
                                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                            onPaste={index === 0 ? handleOtpPaste : undefined}
                                            inputRef={el => otpRefs.current[index] = el}
                                            inputProps={{
                                                maxLength: 1,
                                                inputMode: 'numeric',
                                                style: {
                                                    textAlign: 'center',
                                                    fontSize: '1.5rem',
                                                    fontWeight: 700,
                                                    fontFamily: 'monospace',
                                                    padding: '12px',
                                                    color: '#bf1a2f'
                                                }
                                            }}
                                            sx={{
                                                width: { xs: 45, sm: 55 },
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2,
                                                    transition: 'all 0.2s ease',
                                                    bgcolor: digit ? 'rgba(191,26,47,0.05)' : 'transparent',
                                                    '& fieldset': {
                                                        borderColor: digit ? '#bf1a2f' : 'rgba(0,0,0,0.23)',
                                                        borderWidth: digit ? 2 : 1
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: '#bf1a2f'
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: '#bf1a2f',
                                                        boxShadow: '0 0 0 3px rgba(191,26,47,0.15)'
                                                    }
                                                }
                                            }}
                                        />
                                    ))}
                                </Box>

                                {/* Countdown Timer */}
                                <Box sx={{ textAlign: 'center', mb: 3 }}>
                                    {countdown > 0 ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                            <TimerIcon sx={{ fontSize: 18, color: countdown < 60 ? '#bf1a2f' : 'text.secondary' }} />
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: countdown < 60 ? '#bf1a2f' : 'text.secondary',
                                                    fontWeight: countdown < 60 ? 600 : 400,
                                                    fontFamily: 'monospace'
                                                }}
                                            >
                                                OTP expires in {formatCountdown(countdown)}
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Typography variant="body2" color="error">
                                            OTP has expired
                                        </Typography>
                                    )}
                                </Box>

                                {/* Verify Button */}
                                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                    {loading ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <CircularProgress size={24} sx={{ color: '#bf1a2f' }} />
                                            <Typography color="text.secondary">Verifying...</Typography>
                                        </Box>
                                    ) : (
                                        <ThreeButton
                                            onClick={() => handleVerifyOTP()}
                                            variant="gradient"
                                            size="large"
                                            disabled={otp.join('').length !== 6}
                                        >
                                            <VerifiedIcon sx={{ mr: 1 }} />
                                            Verify OTP
                                        </ThreeButton>
                                    )}
                                </Box>

                                {/* Resend OTP */}
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Didn't receive the code?{' '}
                                        {canResend ? (
                                            <Typography
                                                component="span"
                                                variant="body2"
                                                sx={{
                                                    color: '#bf1a2f',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    '&:hover': { textDecoration: 'underline' }
                                                }}
                                                onClick={handleResendOTP}
                                            >
                                                <RefreshIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                                                Resend OTP
                                            </Typography>
                                        ) : (
                                            <Typography component="span" variant="body2" color="text.disabled">
                                                Resend in {formatCountdown(Math.min(countdown, 30))}
                                            </Typography>
                                        )}
                                    </Typography>
                                </Box>
                            </Box>
                        </Fade>
                    )}

                    {/* ============================================ */}
                    {/* STEP 3: NAME INPUT (NEW USERS ONLY) */}
                    {/* ============================================ */}
                    {step === 'name' && (
                        <Fade in={true} timeout={400}>
                            <Box>
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    <Box
                                        sx={{
                                            width: 70,
                                            height: 70,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #018e42, #f7d002)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mx: 'auto',
                                            mb: 2,
                                            boxShadow: '0 8px 25px rgba(1,142,66,0.3)'
                                        }}
                                    >
                                        <PersonIcon sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h4" fontWeight={700} gutterBottom>
                                        Almost Done!
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Tell us your name to complete registration
                                    </Typography>
                                    <Chip
                                        icon={<CheckCircleIcon />}
                                        label={otpService.formatPhoneDisplay(normalizedPhone)}
                                        sx={{
                                            mt: 1,
                                            bgcolor: 'rgba(1,142,66,0.1)',
                                            color: '#018e42',
                                            fontWeight: 600,
                                            '& .MuiChip-icon': { color: '#018e42' }
                                        }}
                                    />
                                </Box>

                                {error && (
                                    <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
                                )}

                                <form onSubmit={handleCompleteRegistration}>
                                    <TextField
                                        fullWidth
                                        label="Full Name"
                                        value={userName}
                                        onChange={(e) => {
                                            setUserName(e.target.value);
                                            setNameError('');
                                        }}
                                        error={!!nameError}
                                        helperText={nameError || 'This will be shown to dentists'}
                                        sx={{ mb: 3 }}
                                        autoFocus
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <PersonIcon color="action" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                        {loading ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <CircularProgress size={24} sx={{ color: '#018e42' }} />
                                                <Typography color="text.secondary">Creating your account...</Typography>
                                            </Box>
                                        ) : (
                                            <ThreeButton
                                                onClick={handleCompleteRegistration}
                                                variant="success"
                                                size="large"
                                            >
                                                <CheckCircleIcon sx={{ mr: 1 }} />
                                                Complete Registration
                                            </ThreeButton>
                                        )}
                                    </Box>
                                </form>
                            </Box>
                        </Fade>
                    )}

                    {/* Security info footer */}
                    <Box sx={{ mt: 4, textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                            <DentalIcon sx={{ fontSize: 16, color: '#bf1a2f' }} />
                            <Typography variant="caption" color="text.secondary">
                                DentalCare — Secure OTP Authentication
                            </Typography>
                        </Box>
                        <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 0.5 }}>
                            OTP is valid for 5 minutes • Maximum 5 attempts • 256-bit encryption
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default PhoneAuth;
