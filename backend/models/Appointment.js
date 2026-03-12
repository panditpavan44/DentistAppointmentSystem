/**
 * Appointment Model for MySQL (Sequelize)
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

console.log('Loading models/Appointment.js');
const Appointment = sequelize.define('Appointment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    patient_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    dentist_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    appointment_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    time_slot: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    reason: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    payment_id: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    order_id: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    payment_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    payment_status: {
        type: DataTypes.ENUM('pending', 'paid', 'failed'),
        defaultValue: 'pending'
    },
    payment_date: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'approved', 'completed', 'cancelled', 'rejected'),
        defaultValue: 'pending'
    }
}, {
    tableName: 'appointments',
    timestamps: true,
    underscored: true
});

module.exports = Appointment;
console.log('Exported Appointment model from models/Appointment.js');
