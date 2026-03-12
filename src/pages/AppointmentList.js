import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Paper,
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
    CircularProgress,
    Tabs,
    Tab,
    Card,
    CardContent,
    Grid,
    Avatar
} from '@mui/material';
import {
    Cancel as CancelIcon,
    CalendarMonth as CalendarIcon,
    AccessTime as TimeIcon,
    LocalHospital as DentalIcon,
    Refresh as RefreshIcon,
    Add as AddIcon
} from '@mui/icons-material';
import { mockApi } from '../services/mockApi';
import appointmentApi from '../services/appointmentApi';

const AppointmentList = ({ user, showNotification }) => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        loadAppointments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const loadAppointments = async () => {
        setLoading(true);

        let data = null;
        try {
            if (user.role === 'patient') {
                data = await appointmentApi.getPatientAppointments(user);
            } else if (user.role === 'dentist') {
                data = await appointmentApi.getDentistAppointments(user);
            } else {
                data = await appointmentApi.getAllAppointments(user);
            }
        } catch (err) {
            console.warn('Backend appointment fetch failed:', err);
        }

        if (data && Array.isArray(data)) {
            // Map backend response to UI field names
            const mapped = data.map(a => ({
                id: a.id,
                date: a.appointment_date,
                timeSlot: a.time_slot,
                reason: a.reason,
                notes: a.notes,
                status: a.status,
                // Dentist info (for patients)
                dentistName: a.dentist?.name || a.dentistName || 'Unknown',
                dentistSpecialization: a.dentist?.specialization || '',
                dentistClinic: a.dentist?.clinic || '',
                // Patient info (for dentists/admins)
                patientName: a.patient?.name || a.patientName || 'Unknown',
                patientEmail: a.patient?.email || '',
                patientPhone: a.patient?.phone || '',
                // Payment info
                paymentId: a.payment_id,
                orderId: a.order_id,
                paymentAmount: a.payment_amount,
                paymentStatus: a.payment_status
            }));
            setAppointments(mapped);
        } else {
            // Fallback to mockApi if backend is unreachable
            let fallbackData;
            if (user.role === 'patient') {
                fallbackData = mockApi.getPatientAppointments(user.id);
            } else if (user.role === 'dentist') {
                fallbackData = mockApi.getDentistAppointments(user.id);
            } else {
                fallbackData = mockApi.getAllAppointments();
            }
            setAppointments(fallbackData || []);
        }

        setLoading(false);
    };

    const handleCancelClick = (appointment) => {
        setSelectedAppointment(appointment);
        setCancelDialogOpen(true);
    };

    const handleCancelConfirm = async () => {
        setCancelling(true);

        let result;
        try {
            result = await appointmentApi.cancelAppointment(user, selectedAppointment.id);
        } catch (err) {
            console.warn('Backend cancel failed, trying mockApi:', err);
            result = mockApi.cancelAppointment(selectedAppointment.id, user.id);
        }

        setCancelling(false);
        setCancelDialogOpen(false);

        if (result.success) {
            showNotification('Appointment cancelled successfully', 'success');
            loadAppointments();
        } else {
            showNotification(result.error || 'Failed to cancel appointment', 'error');
        }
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
            day: 'numeric',
            year: 'numeric'
        });
    };

    const filteredAppointments = filter === 'all'
        ? appointments
        : appointments.filter(a => a.status === filter);

    const statusCounts = {
        all: appointments.length,
        pending: appointments.filter(a => a.status === 'pending').length,
        approved: appointments.filter(a => a.status === 'approved').length,
        completed: appointments.filter(a => a.status === 'completed').length,
        cancelled: appointments.filter(a => a.status === 'cancelled').length,
        rejected: appointments.filter(a => a.status === 'rejected').length
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ py: 4 }}>
            <Container maxWidth="lg">
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={700}>
                            My Appointments
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            View and manage your dental appointments
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button
                            startIcon={<RefreshIcon />}
                            onClick={loadAppointments}
                            variant="outlined"
                        >
                            Refresh
                        </Button>
                        {user.role === 'patient' && (
                            <Button
                                component={Link}
                                to="/book"
                                startIcon={<AddIcon />}
                                variant="contained"
                            >
                                Book New
                            </Button>
                        )}
                    </Box>
                </Box>

                {/* Filter Tabs */}
                <Paper sx={{ mb: 3 }}>
                    <Tabs
                        value={filter}
                        onChange={(e, newValue) => setFilter(newValue)}
                        variant="scrollable"
                        scrollButtons="auto"
                    >
                        <Tab label={`All (${statusCounts.all})`} value="all" />
                        <Tab label={`Pending (${statusCounts.pending})`} value="pending" />
                        <Tab label={`Approved (${statusCounts.approved})`} value="approved" />
                        <Tab label={`Completed (${statusCounts.completed})`} value="completed" />
                        <Tab label={`Cancelled (${statusCounts.cancelled})`} value="cancelled" />
                        <Tab label={`Rejected (${statusCounts.rejected})`} value="rejected" />
                    </Tabs>
                </Paper>

                {/* Appointments List */}
                {filteredAppointments.length === 0 ? (
                    <Paper sx={{ p: 6, textAlign: 'center' }}>
                        <CalendarIcon sx={{ fontSize: 64, color: '#e0e0e0', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            No appointments found
                        </Typography>
                        {user.role === 'patient' && (
                            <Button
                                component={Link}
                                to="/book"
                                variant="contained"
                                startIcon={<AddIcon />}
                                sx={{ mt: 2 }}
                            >
                                Book Your First Appointment
                            </Button>
                        )}
                    </Paper>
                ) : (
                    <>
                        {/* Mobile View - Cards */}
                        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                            <Grid container spacing={2}>
                                {filteredAppointments.map((appointment) => (
                                    <Grid item xs={12} key={appointment.id}>
                                        <Card>
                                            <CardContent>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                    <Chip
                                                        label={appointment.status}
                                                        color={getStatusColor(appointment.status)}
                                                        size="small"
                                                        sx={{ textTransform: 'capitalize' }}
                                                    />
                                                    {user.role === 'patient' && appointment.status === 'pending' && (
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleCancelClick(appointment)}
                                                        >
                                                            <CancelIcon />
                                                        </IconButton>
                                                    )}
                                                </Box>

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <DentalIcon fontSize="small" color="primary" />
                                                    <Typography variant="body1" fontWeight={500}>
                                                        {user.role === 'patient' ? appointment.dentistName : appointment.patientName}
                                                    </Typography>
                                                </Box>

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <CalendarIcon fontSize="small" color="action" />
                                                    <Typography variant="body2" color="text.secondary">
                                                        {formatDate(appointment.date)}
                                                    </Typography>
                                                </Box>

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <TimeIcon fontSize="small" color="action" />
                                                    <Typography variant="body2" color="text.secondary">
                                                        {appointment.timeSlot}
                                                    </Typography>
                                                </Box>

                                                {appointment.reason && (
                                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                        Reason: {appointment.reason}
                                                    </Typography>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>

                        {/* Desktop View - Table */}
                        <TableContainer component={Paper} sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>{user.role === 'patient' ? 'Dentist' : 'Patient'}</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Time</TableCell>
                                        <TableCell>Reason</TableCell>
                                        <TableCell>Status</TableCell>
                                        {user.role === 'patient' && <TableCell align="right">Actions</TableCell>}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredAppointments.map((appointment) => (
                                        <TableRow key={appointment.id} hover>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: '#bf1a2f', fontSize: '0.875rem' }}>
                                                        {(user.role === 'patient' ? appointment.dentistName : appointment.patientName)?.charAt(0)}
                                                    </Avatar>
                                                    {user.role === 'patient' ? appointment.dentistName : appointment.patientName}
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
                                            {user.role === 'patient' && (
                                                <TableCell align="right">
                                                    {appointment.status === 'pending' && (
                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            startIcon={<CancelIcon />}
                                                            onClick={() => handleCancelClick(appointment)}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </>
                )}

                {/* Cancel Confirmation Dialog */}
                <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
                    <DialogTitle>Cancel Appointment?</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to cancel your appointment with{' '}
                            <strong>{selectedAppointment?.dentistName}</strong> on{' '}
                            <strong>{selectedAppointment?.date}</strong> at{' '}
                            <strong>{selectedAppointment?.timeSlot}</strong>?
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setCancelDialogOpen(false)}>
                            Keep Appointment
                        </Button>
                        <Button
                            color="error"
                            variant="contained"
                            onClick={handleCancelConfirm}
                            disabled={cancelling}
                        >
                            {cancelling ? <CircularProgress size={20} /> : 'Yes, Cancel'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </Box>
    );
};

export default AppointmentList;
