import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import './ThreeButton.css';

// Modern 3D Button with CSS animations
export function ThreeButton({
    children,
    onClick,
    variant = 'primary',
    size = 'medium',
    fullWidth = false,
    disabled = false,
    sx = {}
}) {
    const [isPressed, setIsPressed] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const variants = {
        primary: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #8c1322 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(191, 26, 47, 0.5)'
        },
        secondary: {
            background: 'linear-gradient(135deg, #454e9e 0%, #2e3570 100%)',
            shadow: '#1e2350',
            glow: 'rgba(69, 78, 158, 0.5)'
        },
        success: {
            background: 'linear-gradient(135deg, #018e42 0%, #006630 100%)',
            shadow: '#004420',
            glow: 'rgba(1, 142, 66, 0.5)'
        },
        error: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #8c1322 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(191, 26, 47, 0.5)'
        },
        warning: {
            background: 'linear-gradient(135deg, #f7d002 0%, #c4a600 100%)',
            shadow: '#8a7400',
            glow: 'rgba(247, 208, 2, 0.5)'
        },
        gradient: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #f00699 50%, #454e9e 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(240, 6, 153, 0.5)'
        },
    };

    const sizes = {
        small: { width: 120, height: 40, fontSize: '0.875rem', padding: '8px 16px' },
        medium: { width: 180, height: 50, fontSize: '1rem', padding: '12px 24px' },
        large: { width: 220, height: 60, fontSize: '1.1rem', padding: '14px 32px' },
    };

    const { background, shadow, glow } = variants[variant] || variants.primary;
    const { width, height, fontSize, padding } = sizes[size] || sizes.medium;

    const handleClick = (e) => {
        if (disabled) return;
        setIsPressed(true);
        setTimeout(() => setIsPressed(false), 150);
        if (onClick) onClick(e);
    };

    return (
        <Box
            className={`three-button ${isHovered ? 'hovered' : ''} ${isPressed ? 'pressed' : ''} ${disabled ? 'disabled' : ''}`}
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            sx={{
                width: fullWidth ? '100%' : width,
                height: height,
                padding: padding,
                background: background,
                boxShadow: isPressed
                    ? `0 2px 0 ${shadow}, 0 2px 10px ${glow}`
                    : isHovered
                        ? `0 6px 0 ${shadow}, 0 10px 30px ${glow}, 0 0 40px ${glow}`
                        : `0 4px 0 ${shadow}, 0 6px 20px rgba(0,0,0,0.2)`,
                transform: isPressed
                    ? 'translateY(2px) scale(0.98)'
                    : isHovered
                        ? 'translateY(-2px) scale(1.02) rotateX(5deg)'
                        : 'translateY(0) scale(1)',
                borderRadius: '12px',
                cursor: disabled ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                perspective: '1000px',
                transformStyle: 'preserve-3d',
                opacity: disabled ? 0.6 : 1,
                userSelect: 'none',
                ...sx
            }}
        >
            {/* Shine effect */}
            <Box
                className="shine-effect"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                    transition: 'left 0.5s ease',
                    ...(isHovered && { left: '100%' })
                }}
            />

            {/* Top highlight */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '50%',
                    background: 'linear-gradient(to bottom, rgba(255,255,255,0.2), transparent)',
                    borderRadius: '12px 12px 0 0',
                    pointerEvents: 'none'
                }}
            />

            <Typography
                sx={{
                    color: 'white',
                    fontSize: fontSize,
                    fontWeight: 600,
                    fontFamily: '"Poppins", sans-serif',
                    textShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    zIndex: 1,
                    letterSpacing: '0.5px'
                }}
            >
                {children}
            </Typography>
        </Box>
    );
}

// Icon Button with 3D effect
export function ThreeIconButton({
    icon,
    onClick,
    variant = 'primary',
    size = 50,
    sx = {}
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [isPressed, setIsPressed] = useState(false);

    const variants = {
        primary: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #8c1322 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(191, 26, 47, 0.5)'
        },
        secondary: {
            background: 'linear-gradient(135deg, #454e9e 0%, #2e3570 100%)',
            shadow: '#1e2350',
            glow: 'rgba(69, 78, 158, 0.5)'
        },
        success: {
            background: 'linear-gradient(135deg, #018e42 0%, #006630 100%)',
            shadow: '#004420',
            glow: 'rgba(1, 142, 66, 0.5)'
        },
        error: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #8c1322 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(191, 26, 47, 0.5)'
        },
    };

    const { background, shadow, glow } = variants[variant] || variants.primary;

    return (
        <Box
            onClick={(e) => {
                setIsPressed(true);
                setTimeout(() => setIsPressed(false), 150);
                if (onClick) onClick(e);
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            sx={{
                width: size,
                height: size,
                background: background,
                boxShadow: isPressed
                    ? `0 2px 0 ${shadow}`
                    : isHovered
                        ? `0 6px 0 ${shadow}, 0 10px 30px ${glow}`
                        : `0 4px 0 ${shadow}`,
                transform: isPressed
                    ? 'translateY(2px) rotate(0deg)'
                    : isHovered
                        ? 'translateY(-2px) rotate(10deg) scale(1.1)'
                        : 'translateY(0)',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                ...sx
            }}
        >
            <Typography sx={{ color: 'white', fontSize: size * 0.4 }}>
                {icon}
            </Typography>
        </Box>
    );
}

// Floating Action Button
export function ThreeFAB({
    icon,
    onClick,
    variant = 'primary',
    size = 70,
    sx = {}
}) {
    const [isHovered, setIsHovered] = useState(false);

    const variants = {
        primary: {
            background: 'linear-gradient(135deg, #bf1a2f 0%, #8c1322 100%)',
            shadow: '#6b0d18',
            glow: 'rgba(191, 26, 47, 0.6)'
        },
        secondary: {
            background: 'linear-gradient(135deg, #454e9e 0%, #2e3570 100%)',
            shadow: '#1e2350',
            glow: 'rgba(69, 78, 158, 0.6)'
        },
        success: {
            background: 'linear-gradient(135deg, #018e42 0%, #006630 100%)',
            shadow: '#004420',
            glow: 'rgba(1, 142, 66, 0.6)'
        },
    };

    const { background, shadow, glow } = variants[variant] || variants.primary;

    return (
        <Box
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="floating-button"
            sx={{
                width: size,
                height: size,
                background: background,
                boxShadow: isHovered
                    ? `0 8px 0 ${shadow}, 0 15px 40px ${glow}, 0 0 60px ${glow}`
                    : `0 6px 0 ${shadow}, 0 10px 25px rgba(0,0,0,0.3)`,
                transform: isHovered ? 'translateY(-4px) scale(1.1)' : 'translateY(0)',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                animation: 'float 3s ease-in-out infinite',
                position: 'relative',
                ...sx
            }}
        >
            {/* Pulse ring effect */}
            {isHovered && (
                <Box
                    sx={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        border: `3px solid ${glow}`,
                        animation: 'pulse-ring 1s ease-out infinite',
                    }}
                />
            )}
            <Typography sx={{ color: 'white', fontSize: size * 0.4 }}>
                {icon}
            </Typography>
        </Box>
    );
}

export default ThreeButton;