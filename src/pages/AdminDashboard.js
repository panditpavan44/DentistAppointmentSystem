import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    Alert,
    Tabs,
    Tab,
    Avatar,
    Tooltip,
    Divider,
    Rating
} from '@mui/material';
import {
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Done as CompleteIcon,
    Schedule as ScheduleIcon,
    EventAvailable as EventAvailableIcon,
    Pending as PendingIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Refresh as RefreshIcon,
    CalendarMonth as CalendarIcon,
    AccessTime as TimeIcon,
    Edit as EditIcon,
    LocalHospital as DentalIcon,
    Save as SaveIcon,
    Close as CloseIcon,
    PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import { mockApi } from '../services/mockApi';
import appointmentApi from '../services/appointmentApi';

const AdminDashboard = ({ user, showNotification }) => {
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [timeSlots, setTimeSlots] = useState([]);
    const [newSlot, setNewSlot] = useState('');
    const [addSlotDialogOpen, setAddSlotDialogOpen] = useState(false);
    const [processing, setProcessing] = useState(null);

    // Main tab: 0 = Appointments, 1 = Manage Doctors
    const [mainTab, setMainTab] = useState(0);

    // Doctor management state
    const [dentists, setDentists] = useState([]);
    const [doctorDialogOpen, setDoctorDialogOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(null);
    const emptyDoctorForm = {
        name: '', email: '', password: '', phone: '',
        specialization: '', experience: '', clinic: '', address: '', location: '',
        qualifications: '', treatments: '', surgeries: '', procedures: '',
        consultationFee: '', paymentMode: 'Cash', about: '',
        registrationNo: '', membership: '', highlights: '', profileUrl: '',
        rating: 0, totalRatings: 0
    };
    const [doctorForm, setDoctorForm] = useState(emptyDoctorForm);

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const loadData = async () => {
        setLoading(true);

        let appointmentData = null;

        // Try loading appointments from MySQL backend
        try {
            if (user.role === 'dentist') {
                appointmentData = await appointmentApi.getDentistAppointments(user);
            } else {
                appointmentData = await appointmentApi.getAllAppointments(user);
            }
        } catch (err) {
            console.warn('Backend appointment load failed:', err);
        }

        if (appointmentData && Array.isArray(appointmentData)) {
            // Map backend response to UI field names
            const mapped = appointmentData.map(a => ({
                id: a.id,
                date: a.appointment_date,
                timeSlot: a.time_slot,
                reason: a.reason,
                notes: a.notes,
                status: a.status,
                dentistName: a.dentist?.name || a.dentistName || 'Unknown',
                dentistId: a.dentist_id,
                patientName: a.patient?.name || a.patientName || 'Unknown',
                patientEmail: a.patient?.email || '',
                patientPhone: a.patient?.phone || '',
                patientId: a.patient_id,
                paymentId: a.payment_id,
                orderId: a.order_id,
                paymentAmount: a.payment_amount,
                paymentStatus: a.payment_status
            }));
            setAppointments(mapped);

            // Calculate stats from mapped data
            const calcStats = {
                total: mapped.length,
                pending: mapped.filter(a => a.status === 'pending').length,
                approved: mapped.filter(a => a.status === 'approved' || a.status === 'confirmed').length,
                completed: mapped.filter(a => a.status === 'completed').length,
                cancelled: mapped.filter(a => a.status === 'cancelled').length,
                rejected: mapped.filter(a => a.status === 'rejected').length,
                todayCount: mapped.filter(a => a.date === new Date().toISOString().split('T')[0]).length
            };
            setStats(calcStats);
        } else {
            // Fallback to mockApi if backend unreachable
            let fallbackData;
            let statsData;
            if (user.role === 'dentist') {
                fallbackData = mockApi.getDentistAppointments(user.id);
                statsData = mockApi.getStats(user.id);
            } else {
                fallbackData = mockApi.getAllAppointments();
                statsData = mockApi.getStats();
            }
            setAppointments(fallbackData || []);
            setStats(statsData || {});
        }

        setTimeSlots(mockApi.getTimeSlots());

        // Load dentists from backend with fallback
        try {
            const backendDentists = await appointmentApi.getDentists();
            if (backendDentists && backendDentists.length > 0) {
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
                setDentists(mockApi.getDentists());
            }
        } catch (err) {
            setDentists(mockApi.getDentists());
        }

        setLoading(false);
    };

    const handleStatusUpdate = async (appointmentId, newStatus) => {
        setProcessing(appointmentId);

        let result;
        try {
            result = await appointmentApi.updateAppointmentStatus(user, appointmentId, newStatus);
        } catch (err) {
            console.warn('Backend status update failed, trying mockApi:', err);
            result = mockApi.updateAppointmentStatus(appointmentId, newStatus);
        }

        setProcessing(null);

        if (result.success) {
            showNotification(`Appointment ${newStatus} successfully`, 'success');
            loadData();
        } else {
            showNotification(result.error || 'Failed to update status', 'error');
        }
    };

    const handleAddTimeSlot = () => {
        if (!newSlot.trim()) return;

        const result = mockApi.addTimeSlot(newSlot.trim());

        if (result.success) {
            showNotification('Time slot added successfully', 'success');
            setTimeSlots(result.slots);
            setNewSlot('');
            setAddSlotDialogOpen(false);
        } else {
            showNotification(result.error, 'error');
        }
    };

    const handleRemoveTimeSlot = (slot) => {
        const result = mockApi.removeTimeSlot(slot);

        if (result.success) {
            showNotification('Time slot removed', 'success');
            setTimeSlots(result.slots);
        }
    };

    // ===== DOCTOR MANAGEMENT HANDLERS =====
    const openAddDoctorDialog = () => {
        setEditingDoctor(null);
        setDoctorForm(emptyDoctorForm);
        setDoctorDialogOpen(true);
    };

    const openEditDoctorDialog = (doc) => {
        setEditingDoctor(doc);
        setDoctorForm({
            name: doc.name || '',
            email: doc.email || '',
            password: '',
            phone: doc.phone || '',
            specialization: doc.specialization || '',
            experience: doc.experience || '',
            clinic: doc.clinic || '',
            address: doc.address || '',
            location: doc.location || '',
            qualifications: Array.isArray(doc.qualifications) ? doc.qualifications.join(', ') : (doc.qualifications || ''),
            treatments: Array.isArray(doc.treatments) ? doc.treatments.join(', ') : (doc.treatments || ''),
            surgeries: Array.isArray(doc.surgeries) ? doc.surgeries.join(', ') : (doc.surgeries || ''),
            procedures: Array.isArray(doc.procedures) ? doc.procedures.join(', ') : (doc.procedures || ''),
            consultationFee: doc.consultationFee || '',
            paymentMode: doc.paymentMode || 'Cash',
            about: doc.about || '',
            registrationNo: doc.registrationNo || '',
            membership: doc.membership || '',
            highlights: Array.isArray(doc.highlights) ? doc.highlights.join(', ') : (doc.highlights || ''),
            profileUrl: doc.profileUrl || '',
            rating: doc.rating || 0,
            totalRatings: doc.totalRatings || 0
        });
        setDoctorDialogOpen(true);
    };

    const splitCommaSafe = (str) => str ? str.split(',').map(s => s.trim()).filter(Boolean) : [];

    const handleSaveDoctor = () => {
        if (!doctorForm.name.trim() || !doctorForm.email.trim() || !doctorForm.specialization.trim()) {
            showNotification('Name, Email, and Specialization are required', 'error');
            return;
        }
        if (!editingDoctor && !doctorForm.password.trim()) {
            showNotification('Password is required for new doctor', 'error');
            return;
        }

        const payload = {
            ...doctorForm,
            qualifications: splitCommaSafe(doctorForm.qualifications),
            treatments: splitCommaSafe(doctorForm.treatments),
            surgeries: splitCommaSafe(doctorForm.surgeries),
            procedures: splitCommaSafe(doctorForm.procedures),
            highlights: splitCommaSafe(doctorForm.highlights),
            consultationFee: Number(doctorForm.consultationFee) || 0,
            rating: Number(doctorForm.rating) || 0,
            totalRatings: Number(doctorForm.totalRatings) || 0
        };

        let result;
        if (editingDoctor) {
            result = mockApi.updateDentist(editingDoctor.id, payload);
        } else {
            result = mockApi.addDentist(payload);
        }

        if (result.success) {
            showNotification(editingDoctor ? 'Doctor updated successfully' : 'Doctor added successfully', 'success');
            setDoctorDialogOpen(false);
            setDentists(mockApi.getDentists());
        } else {
            showNotification(result.error, 'error');
        }
    };

    const handleDeleteDoctor = (id) => {
        const result = mockApi.deleteDentist(id);
        if (result.success) {
            showNotification('Doctor deleted', 'success');
            setDentists(mockApi.getDentists());
        } else {
            showNotification(result.error, 'error');
        }
        setDeleteConfirmOpen(null);
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'warning',
            approved: 'success',
            rejected: 'error',
            completed: 'info',
            cancelled: 'default'
        };
        return colors[status] || 'default';
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    const filteredAppointments = filter === 'all'
        ? appointments
        : appointments.filter(a => a.status === filter);

    const statCards = [
        {
            label: 'Total Appointments',
            value: stats.total || 0,
            icon: <CalendarIcon />,
            color: '#bf1a2f',
            bgColor: 'rgba(191, 26, 47, 0.1)'
        },
        {
            label: 'Pending',
            value: stats.pending || 0,
            icon: <PendingIcon />,
            color: '#ed6c02',
            bgColor: 'rgba(237, 108, 2, 0.1)'
        },
        {
            label: 'Approved',
            value: stats.approved || 0,
            icon: <EventAvailableIcon />,
            color: '#2e7d32',
            bgColor: 'rgba(46, 125, 50, 0.1)'
        },
        {
            label: 'Completed',
            value: stats.completed || 0,
            icon: <CompleteIcon />,
            color: '#0288d1',
            bgColor: 'rgba(2, 136, 209, 0.1)'
        },
        {
            label: "Today's Appointments",
            value: stats.todayAppointments || 0,
            icon: <ScheduleIcon />,
            color: '#9c27b0',
            bgColor: 'rgba(156, 39, 176, 0.1)'
        }
    ];

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ py: 4, bgcolor: '#f5f7fa', minHeight: 'calc(100vh - 200px)' }}>
            <Container maxWidth="xl">
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={700}>
                            {user.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Welcome back, {user.name}
                        </Typography>
                    </Box>
                    <Button
                        startIcon={<RefreshIcon />}
                        onClick={loadData}
                        variant="outlined"
                    >
                        Refresh Data
                    </Button>
                </Box>

                {/* Main Tab Switcher (Admin only sees Manage Doctors) */}
                {user.role === 'admin' && (
                    <Tabs value={mainTab} onChange={(e, v) => setMainTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
                        <Tab icon={<CalendarIcon />} iconPosition="start" label="Appointments" />
                        <Tab icon={<DentalIcon />} iconPosition="start" label="Manage Doctors" />
                    </Tabs>
                )}

                {/* =============================== */}
                {/* TAB 0: Appointments (original)  */}
                {/* =============================== */}
                {(mainTab === 0 || user.role === 'dentist') && (
                    <>

                        {/* Stats Cards */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            {statCards.map((stat, index) => (
                                <Grid item xs={6} sm={4} md={2.4} key={index}>
                                    <Card sx={{ height: '100%' }}>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box
                                                    sx={{
                                                        width: 48,
                                                        height: 48,
                                                        borderRadius: 2,
                                                        bgcolor: stat.bgColor,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: stat.color
                                                    }}
                                                >
                                                    {stat.icon}
                                                </Box>
                                                <Box>
                                                    <Typography variant="h4" fontWeight={700} color={stat.color}>
                                                        {stat.value}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" noWrap>
                                                        {stat.label}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>

                        <Grid container spacing={3}>
                            {/* Appointments Section */}
                            <Grid item xs={12} lg={8}>
                                <Paper sx={{ p: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                        <Typography variant="h6" fontWeight={600}>
                                            Appointments
                                        </Typography>
                                    </Box>

                                    {/* Filter Tabs */}
                                    <Tabs
                                        value={filter}
                                        onChange={(e, newValue) => setFilter(newValue)}
                                        variant="scrollable"
                                        scrollButtons="auto"
                                        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
                                    >
                                        <Tab label={`All (${appointments.length})`} value="all" />
                                        <Tab label={`Pending (${stats.pending})`} value="pending" />
                                        <Tab label={`Approved (${stats.approved})`} value="approved" />
                                        <Tab label={`Completed (${stats.completed})`} value="completed" />
                                    </Tabs>

                                    {filteredAppointments.length === 0 ? (
                                        <Alert severity="info">No appointments found</Alert>
                                    ) : (
                                        <TableContainer>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>Patient</TableCell>
                                                        <TableCell>Date</TableCell>
                                                        <TableCell>Time</TableCell>
                                                        <TableCell>Reason</TableCell>
                                                        <TableCell>Status</TableCell>
                                                        <TableCell align="right">Actions</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {filteredAppointments.slice(0, 10).map((appointment) => (
                                                        <TableRow key={appointment.id} hover>
                                                            <TableCell>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: '#bf1a2f', fontSize: '0.75rem' }}>
                                                                        {appointment.patientName?.charAt(0)}
                                                                    </Avatar>
                                                                    <Box>
                                                                        <Typography variant="body2" fontWeight={500}>
                                                                            {appointment.patientName}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            {appointment.patientEmail}
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                            </TableCell>
                                                            <TableCell>{formatDate(appointment.date)}</TableCell>
                                                            <TableCell>{appointment.timeSlot}</TableCell>
                                                            <TableCell>{appointment.reason || '-'}</TableCell>
                                                            <TableCell>
                                                                <Chip
                                                                    label={appointment.status}
                                                                    color={getStatusColor(appointment.status)}
                                                                    size="small"
                                                                    sx={{ textTransform: 'capitalize' }}
                                                                />
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {processing === appointment.id ? (
                                                                    <CircularProgress size={24} />
                                                                ) : (
                                                                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                                                        {appointment.status === 'pending' && (
                                                                            <>
                                                                                <Tooltip title="Approve">
                                                                                    <IconButton
                                                                                        size="small"
                                                                                        color="success"
                                                                                        onClick={() => handleStatusUpdate(appointment.id, 'approved')}
                                                                                    >
                                                                                        <ApproveIcon fontSize="small" />
                                                                                    </IconButton>
                                                                                </Tooltip>
                                                                                <Tooltip title="Reject">
                                                                                    <IconButton
                                                                                        size="small"
                                                                                        color="error"
                                                                                        onClick={() => handleStatusUpdate(appointment.id, 'rejected')}
                                                                                    >
                                                                                        <RejectIcon fontSize="small" />
                                                                                    </IconButton>
                                                                                </Tooltip>
                                                                            </>
                                                                        )}
                                                                        {appointment.status === 'approved' && (
                                                                            <Tooltip title="Mark as Completed">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="info"
                                                                                    onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                                                                                >
                                                                                    <CompleteIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                        )}
                                                                    </Box>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    )}
                                </Paper>
                            </Grid>

                            {/* Time Slots Management */}
                            <Grid item xs={12} lg={4}>
                                <Paper sx={{ p: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                        <Typography variant="h6" fontWeight={600}>
                                            <TimeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                            Time Slots
                                        </Typography>
                                        <Button
                                            size="small"
                                            startIcon={<AddIcon />}
                                            onClick={() => setAddSlotDialogOpen(true)}
                                            variant="outlined"
                                        >
                                            Add Slot
                                        </Button>
                                    </Box>

                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {timeSlots.map((slot) => (
                                            <Chip
                                                key={slot}
                                                label={slot}
                                                onDelete={() => handleRemoveTimeSlot(slot)}
                                                sx={{
                                                    bgcolor: '#fce4e8',
                                                    '& .MuiChip-deleteIcon': {
                                                        color: '#bf1a2f',
                                                        '&:hover': { color: '#8c1322' }
                                                    }
                                                }}
                                            />
                                        ))}
                                    </Box>

                                    {timeSlots.length === 0 && (
                                        <Alert severity="warning" sx={{ mt: 2 }}>
                                            No time slots available. Add some slots to allow bookings.
                                        </Alert>
                                    )}
                                </Paper>

                                {/* Quick Stats */}
                                <Paper sx={{ p: 3, mt: 3 }}>
                                    <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                                        Quick Overview
                                    </Typography>

                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Approval Rate
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} color="success.main">
                                                {stats.total > 0
                                                    ? Math.round(((stats.approved + stats.completed) / stats.total) * 100)
                                                    : 0}%
                                            </Typography>
                                        </Box>

                                        <Divider />

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Cancelled
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} color="error.main">
                                                {stats.cancelled || 0}
                                            </Typography>
                                        </Box>

                                        <Divider />

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Rejected
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} color="warning.main">
                                                {stats.rejected || 0}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>

                        {/* Add Time Slot Dialog */}
                        <Dialog open={addSlotDialogOpen} onClose={() => setAddSlotDialogOpen(false)}>
                            <DialogTitle>Add New Time Slot</DialogTitle>
                            <DialogContent>
                                <TextField
                                    autoFocus
                                    margin="dense"
                                    label="Time Slot (e.g., 10:00 AM)"
                                    fullWidth
                                    value={newSlot}
                                    onChange={(e) => setNewSlot(e.target.value)}
                                    placeholder="e.g., 10:00 AM"
                                    sx={{ mt: 1 }}
                                />
                            </DialogContent>
                            <DialogActions>
                                <Button onClick={() => setAddSlotDialogOpen(false)}>Cancel</Button>
                                <Button onClick={handleAddTimeSlot} variant="contained">
                                    Add Slot
                                </Button>
                            </DialogActions>
                        </Dialog>

                    </> /* end Appointments tab */
                )}

                {/* =============================== */}
                {/* TAB 1: MANAGE DOCTORS            */}
                {/* =============================== */}
                {mainTab === 1 && user.role === 'admin' && (
                    <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h5" fontWeight={700}>
                                <DentalIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                All Doctors ({dentists.length})
                            </Typography>
                            <Button variant="contained" startIcon={<PersonAddIcon />} onClick={openAddDoctorDialog}>
                                Add New Doctor
                            </Button>
                        </Box>

                        {dentists.length === 0 ? (
                            <Alert severity="info">No doctors yet. Click "Add New Doctor" to get started.</Alert>
                        ) : (
                            <Grid container spacing={3}>
                                {dentists.map((doc) => (
                                    <Grid item xs={12} key={doc.id}>
                                        <Paper sx={{ p: 3, borderRadius: 2 }}>
                                            <Grid container spacing={2} alignItems="center">
                                                <Grid item xs={12} md={1} sx={{ textAlign: 'center' }}>
                                                    <Avatar sx={{
                                                        width: 60, height: 60, mx: 'auto',
                                                        background: 'linear-gradient(135deg,#bf1a2f,#f00699)',
                                                        fontSize: '1.4rem', fontWeight: 700
                                                    }}>
                                                        {doc.avatar}
                                                    </Avatar>
                                                </Grid>
                                                <Grid item xs={12} md={4}>
                                                    <Typography variant="h6" fontWeight={700}>{doc.name}</Typography>
                                                    <Chip label={doc.specialization} size="small" color="primary" sx={{ mr: 1, mt: 0.5 }} />
                                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                                        {doc.experience} • {doc.clinic}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {doc.email}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} md={3}>
                                                    <Typography variant="body2">📍 {doc.location || doc.address || 'N/A'}</Typography>
                                                    <Typography variant="body2">📞 {doc.phone || 'N/A'}</Typography>
                                                    <Typography variant="body2">💰 ₹{doc.consultationFee || 0} ({doc.paymentMode || 'N/A'})</Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                                        <Rating value={doc.rating || 0} precision={0.1} size="small" readOnly />
                                                        <Typography variant="caption">({doc.totalRatings || 0})</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item xs={12} md={2}>
                                                    {doc.qualifications && doc.qualifications.length > 0 && (
                                                        <Box>
                                                            {doc.qualifications.slice(0, 2).map((q, i) => (
                                                                <Chip key={i} label={q} size="small" sx={{ mr: 0.5, mb: 0.5, bgcolor: '#fce4e8', fontSize: '0.7rem' }} />
                                                            ))}
                                                            {doc.qualifications.length > 2 && (
                                                                <Chip label={`+${doc.qualifications.length - 2} more`} size="small" sx={{ fontSize: '0.7rem' }} />
                                                            )}
                                                        </Box>
                                                    )}
                                                    {doc.treatments && (
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                            {doc.treatments.length} treatments
                                                        </Typography>
                                                    )}
                                                </Grid>
                                                <Grid item xs={12} md={2} sx={{ textAlign: 'right' }}>
                                                    <Tooltip title="Edit Doctor">
                                                        <IconButton color="primary" onClick={() => openEditDoctorDialog(doc)}>
                                                            <EditIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete Doctor">
                                                        <IconButton color="error" onClick={() => setDeleteConfirmOpen(doc.id)}>
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        )}

                        {/* Delete Confirmation Dialog */}
                        <Dialog open={!!deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(null)}>
                            <DialogTitle>Confirm Delete</DialogTitle>
                            <DialogContent>
                                <Typography>Are you sure you want to delete this doctor? This action cannot be undone.</Typography>
                            </DialogContent>
                            <DialogActions>
                                <Button onClick={() => setDeleteConfirmOpen(null)}>Cancel</Button>
                                <Button variant="contained" color="error" onClick={() => handleDeleteDoctor(deleteConfirmOpen)}>Delete</Button>
                            </DialogActions>
                        </Dialog>

                        {/* Add / Edit Doctor Dialog */}
                        <Dialog open={doctorDialogOpen} onClose={() => setDoctorDialogOpen(false)} maxWidth="md" fullWidth scroll="paper">
                            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" fontWeight={700}>
                                    {editingDoctor ? `Edit: ${editingDoctor.name}` : '➕ Add New Doctor'}
                                </Typography>
                                <IconButton onClick={() => setDoctorDialogOpen(false)}><CloseIcon /></IconButton>
                            </DialogTitle>
                            <DialogContent dividers>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>

                                    {/* Section: Basic Info */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">BASIC INFORMATION</Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth required label="Full Name" value={doctorForm.name}
                                                onChange={e => setDoctorForm(p => ({ ...p, name: e.target.value }))}
                                                placeholder="e.g. Dr. Atul Bhandari" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth required label="Email" type="email" value={doctorForm.email}
                                                onChange={e => setDoctorForm(p => ({ ...p, email: e.target.value }))}
                                                placeholder="e.g. doctor@clinic.com" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label={editingDoctor ? "New Password (leave blank to keep)" : "Password *"}
                                                type="password" value={doctorForm.password}
                                                onChange={e => setDoctorForm(p => ({ ...p, password: e.target.value }))}
                                                required={!editingDoctor} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Phone" value={doctorForm.phone}
                                                onChange={e => setDoctorForm(p => ({ ...p, phone: e.target.value }))}
                                                placeholder="e.g. +91 98765 43210" />
                                        </Grid>
                                    </Grid>

                                    <Divider />

                                    {/* Section: Professional */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">PROFESSIONAL DETAILS</Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth required label="Specialization" value={doctorForm.specialization}
                                                onChange={e => setDoctorForm(p => ({ ...p, specialization: e.target.value }))}
                                                placeholder="e.g. Prosthodontist & Dentist" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Experience" value={doctorForm.experience}
                                                onChange={e => setDoctorForm(p => ({ ...p, experience: e.target.value }))}
                                                placeholder="e.g. 20 Years in Healthcare" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Registration No." value={doctorForm.registrationNo}
                                                onChange={e => setDoctorForm(p => ({ ...p, registrationNo: e.target.value }))}
                                                placeholder="e.g. A-4591-State Dental Council" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Membership" value={doctorForm.membership}
                                                onChange={e => setDoctorForm(p => ({ ...p, membership: e.target.value }))}
                                                placeholder="e.g. Dental Council Of India" />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField fullWidth label="Qualifications (comma separated)" value={doctorForm.qualifications}
                                                onChange={e => setDoctorForm(p => ({ ...p, qualifications: e.target.value }))}
                                                placeholder="e.g. MDS (Prosthodontics) - GDC - 2010, BDS - GDC - 2005"
                                                helperText="Separate multiple qualifications with commas" />
                                        </Grid>
                                    </Grid>

                                    <Divider />

                                    {/* Section: Clinic & Location */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">CLINIC &amp; LOCATION</Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Clinic Name" value={doctorForm.clinic}
                                                onChange={e => setDoctorForm(p => ({ ...p, clinic: e.target.value }))}
                                                placeholder="e.g. Bliss Dental Care" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Location (short)" value={doctorForm.location}
                                                onChange={e => setDoctorForm(p => ({ ...p, location: e.target.value }))}
                                                placeholder="e.g. Tansen Nagar, Gwalior" />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField fullWidth multiline rows={2} label="Full Address" value={doctorForm.address}
                                                onChange={e => setDoctorForm(p => ({ ...p, address: e.target.value }))}
                                                placeholder="e.g. C/O Bliss Dental Care, Magarpur House..." />
                                        </Grid>
                                    </Grid>

                                    <Divider />

                                    {/* Section: Fees & Ratings */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">FEES &amp; RATINGS</Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={4}>
                                            <TextField fullWidth label="Consultation Fee (₹)" type="number" value={doctorForm.consultationFee}
                                                onChange={e => setDoctorForm(p => ({ ...p, consultationFee: e.target.value }))}
                                                placeholder="e.g. 100" />
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <FormControl fullWidth>
                                                <InputLabel>Payment Mode</InputLabel>
                                                <Select value={doctorForm.paymentMode} label="Payment Mode"
                                                    onChange={e => setDoctorForm(p => ({ ...p, paymentMode: e.target.value }))}>
                                                    <MenuItem value="Cash">Cash</MenuItem>
                                                    <MenuItem value="Online">Online</MenuItem>
                                                    <MenuItem value="Both">Both (Cash & Online)</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} md={2}>
                                            <TextField fullWidth label="Rating (0-5)" type="number" value={doctorForm.rating}
                                                inputProps={{ min: 0, max: 5, step: 0.1 }}
                                                onChange={e => setDoctorForm(p => ({ ...p, rating: e.target.value }))} />
                                        </Grid>
                                        <Grid item xs={12} md={2}>
                                            <TextField fullWidth label="Total Ratings" type="number" value={doctorForm.totalRatings}
                                                onChange={e => setDoctorForm(p => ({ ...p, totalRatings: e.target.value }))} />
                                        </Grid>
                                    </Grid>

                                    <Divider />

                                    {/* Section: Treatments & Services */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">TREATMENTS &amp; SERVICES</Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <TextField fullWidth multiline rows={2} label="Treatments (comma separated)" value={doctorForm.treatments}
                                                onChange={e => setDoctorForm(p => ({ ...p, treatments: e.target.value }))}
                                                placeholder="e.g. Oral Thrush, Bleeding Gums, RCT, Tooth Polishing"
                                                helperText="List all treatments the doctor offers, separated by commas" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Surgeries (comma separated)" value={doctorForm.surgeries}
                                                onChange={e => setDoctorForm(p => ({ ...p, surgeries: e.target.value }))}
                                                placeholder="e.g. Surgical Tooth Extraction" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Procedures (comma separated)" value={doctorForm.procedures}
                                                onChange={e => setDoctorForm(p => ({ ...p, procedures: e.target.value }))}
                                                placeholder="e.g. Fixed Prosthodontics, Dental Filling" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Highlights (comma separated)" value={doctorForm.highlights}
                                                onChange={e => setDoctorForm(p => ({ ...p, highlights: e.target.value }))}
                                                placeholder="e.g. Clean & hygienic, Family-friendly" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField fullWidth label="Profile URL (JustDial / website)" value={doctorForm.profileUrl}
                                                onChange={e => setDoctorForm(p => ({ ...p, profileUrl: e.target.value }))}
                                                placeholder="e.g. https://jsdl.in/DT-xxxx" />
                                        </Grid>
                                    </Grid>

                                    <Divider />

                                    {/* Section: About */}
                                    <Typography variant="subtitle2" fontWeight={700} color="primary">ABOUT THE DOCTOR</Typography>
                                    <TextField fullWidth multiline rows={3} label="About / Bio" value={doctorForm.about}
                                        onChange={e => setDoctorForm(p => ({ ...p, about: e.target.value }))}
                                        placeholder="Brief description of the doctor's background and expertise..." />

                                </Box>
                            </DialogContent>
                            <DialogActions sx={{ p: 2 }}>
                                <Button onClick={() => setDoctorDialogOpen(false)} startIcon={<CloseIcon />}>Cancel</Button>
                                <Button variant="contained" onClick={handleSaveDoctor} startIcon={<SaveIcon />}>
                                    {editingDoctor ? 'Update Doctor' : 'Add Doctor'}
                                </Button>
                            </DialogActions>
                        </Dialog>
                    </Box>
                )}

            </Container>
        </Box>
    );
};

export default AdminDashboard;
