import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import './App.css';

// Create custom theme
const theme = createTheme({
    palette: {
        primary: {
            main: '#bf1a2f',
            light: '#d94a5c',
            dark: '#8c1322',
        },
        secondary: {
            main: '#454e9e',
            light: '#6b74c4',
            dark: '#2e3570',
        },
        success: {
            main: '#018e42',
            light: '#34b86a',
            dark: '#006630',
        },
        warning: {
            main: '#f7d002',
            light: '#f9dc4d',
            dark: '#c4a600',
        },
        info: {
            main: '#f00699',
            light: '#f44db7',
            dark: '#b8006e',
        },
        background: {
            default: '#f8f6fa',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: '"Poppins", "Source Sans 3", "Quattrocento Sans", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontFamily: '"Lilita One", "Acme", sans-serif',
            fontWeight: 400,
        },
        h2: {
            fontFamily: '"Lilita One", "Acme", sans-serif',
            fontWeight: 400,
        },
        h3: {
            fontFamily: '"Acme", "Lilita One", sans-serif',
            fontWeight: 400,
        },
        h4: {
            fontFamily: '"Poppins", sans-serif',
            fontWeight: 600,
        },
        h5: {
            fontFamily: '"Poppins", sans-serif',
            fontWeight: 500,
        },
        h6: {
            fontFamily: '"Poppins", sans-serif',
            fontWeight: 500,
        },
        subtitle1: {
            fontFamily: '"Quattrocento Sans", sans-serif',
        },
        subtitle2: {
            fontFamily: '"Quattrocento Sans", sans-serif',
        },
        body1: {
            fontFamily: '"Source Sans 3", "Poppins", sans-serif',
        },
        body2: {
            fontFamily: '"Source Sans 3", "Poppins", sans-serif',
        },
        button: {
            fontFamily: '"Poppins", sans-serif',
            fontWeight: 500,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    textTransform: 'none',
                    fontWeight: 500,
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
    },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <App />
            </ThemeProvider>
        </BrowserRouter>
    </React.StrictMode>
);
