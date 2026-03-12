import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Box,
    Menu,
    MenuItem,
    Avatar,
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Divider,
    useTheme,
    useMediaQuery
} from '@mui/material';
import {
    Menu as MenuIcon,
    Home as HomeIcon,
    CalendarMonth as CalendarIcon,
    Dashboard as DashboardIcon,
    Login as LoginIcon,
    Logout as LogoutIcon,
    Phone as PhoneIcon,
    LocalHospital as DentalIcon,
    EventNote as EventNoteIcon
} from '@mui/icons-material';

const Navbar = ({ user, onLogout }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const navigate = useNavigate();
    const location = useLocation();

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleProfileMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleProfileMenuClose();
        onLogout();
        navigate('/');
    };

    const toggleDrawer = (open) => (event) => {
        if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
            return;
        }
        setDrawerOpen(open);
    };

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { path: '/', label: 'Home', icon: <HomeIcon />, show: true },
        { path: '/book', label: 'Book Appointment', icon: <CalendarIcon />, show: user?.role === 'patient' },
        { path: '/appointments', label: 'My Appointments', icon: <EventNoteIcon />, show: !!user },
        { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon />, show: user?.role === 'dentist' || user?.role === 'admin' },
    ];

    const MobileDrawer = () => (
        <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
            <Box sx={{ width: 280 }} role="presentation">
                <Box sx={{ p: 2, background: 'linear-gradient(135deg, #bf1a2f 0%, #454e9e 100%)', color: 'white' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DentalIcon sx={{ fontSize: 32 }} />
                        <Typography variant="h6" fontWeight={700}>
                            DentalCare
                        </Typography>
                    </Box>
                    {user && (
                        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ bgcolor: 'white', color: '#bf1a2f' }}>
                                {user.avatar}
                            </Avatar>
                            <Box>
                                <Typography variant="body2" fontWeight={500}>{user.name}</Typography>
                                <Typography variant="caption" sx={{ opacity: 0.8, textTransform: 'capitalize' }}>
                                    {user.role}
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </Box>

                <Divider />

                <List>
                    {navLinks.filter(link => link.show).map((link) => (
                        <ListItem key={link.path} disablePadding>
                            <ListItemButton
                                component={Link}
                                to={link.path}
                                selected={isActive(link.path)}
                                onClick={toggleDrawer(false)}
                            >
                                <ListItemIcon sx={{ color: isActive(link.path) ? '#bf1a2f' : 'inherit' }}>
                                    {link.icon}
                                </ListItemIcon>
                                <ListItemText primary={link.label} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>

                <Divider />

                <List>
                    {!user ? (
                        <>
                            <ListItem disablePadding>
                                <ListItemButton component={Link} to="/login" onClick={toggleDrawer(false)}>
                                    <ListItemIcon><LoginIcon /></ListItemIcon>
                                    <ListItemText primary="Patient Login" />
                                </ListItemButton>
                            </ListItem>
                            <ListItem disablePadding>
                                <ListItemButton component={Link} to="/dentist-login" onClick={toggleDrawer(false)}>
                                    <ListItemIcon><DentalIcon /></ListItemIcon>
                                    <ListItemText primary="Dentist Login" />
                                </ListItemButton>
                            </ListItem>
                        </>
                    ) : (
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => { toggleDrawer(false)(); handleLogout(); }}>
                                <ListItemIcon><LogoutIcon /></ListItemIcon>
                                <ListItemText primary="Logout" />
                            </ListItemButton>
                        </ListItem>
                    )}
                </List>
            </Box>
        </Drawer>
    );

    return (
        <AppBar position="sticky" elevation={0} sx={{ backgroundColor: 'white', borderBottom: '1px solid #e0e0e0' }}>
            <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto' }}>
                {isMobile && (
                    <IconButton
                        edge="start"
                        color="primary"
                        aria-label="menu"
                        onClick={toggleDrawer(true)}
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>
                )}

                <Box
                    component={Link}
                    to="/"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        textDecoration: 'none',
                        flexGrow: isMobile ? 1 : 0
                    }}
                >
                    <DentalIcon sx={{ fontSize: 32, color: '#bf1a2f' }} />
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            color: '#bf1a2f',
                            display: { xs: 'none', sm: 'block' }
                        }}
                    >
                        DentalCare
                    </Typography>
                </Box>

                {!isMobile && (
                    <>
                        <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, ml: 4 }}>
                            {navLinks.filter(link => link.show).map((link) => (
                                <Button
                                    key={link.path}
                                    component={Link}
                                    to={link.path}
                                    startIcon={link.icon}
                                    sx={{
                                        color: isActive(link.path) ? '#bf1a2f' : '#666',
                                        fontWeight: isActive(link.path) ? 600 : 400,
                                        '&:hover': { color: '#bf1a2f', backgroundColor: 'rgba(191, 26, 47, 0.08)' }
                                    }}
                                >
                                    {link.label}
                                </Button>
                            ))}
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {!user ? (
                                <>
                                    <Button
                                        component={Link}
                                        to="/login"
                                        variant="contained"
                                        startIcon={<PhoneIcon />}
                                    >
                                        Login / Signup
                                    </Button>
                                    <Button
                                        component={Link}
                                        to="/dentist-login"
                                        variant="text"
                                        startIcon={<DentalIcon />}
                                        sx={{ ml: 1 }}
                                    >
                                        Staff Login
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
                                        <Avatar sx={{ bgcolor: '#bf1a2f' }}>{user.avatar}</Avatar>
                                    </IconButton>
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={Boolean(anchorEl)}
                                        onClose={handleProfileMenuClose}
                                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                    >
                                        <Box sx={{ px: 2, py: 1 }}>
                                            <Typography variant="subtitle1" fontWeight={600}>{user.name}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                                {user.role}
                                            </Typography>
                                        </Box>
                                        <Divider />
                                        <MenuItem onClick={handleLogout}>
                                            <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </>
                            )}
                        </Box>
                    </>
                )}

                <MobileDrawer />
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
