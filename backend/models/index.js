/**
 * Models Index - Setup associations
 */

const { sequelize } = require('../config/database');
const User = require('./User');
const Appointment = require('./Appointment');

// Debugging: log types to catch incorrect exports
try {
    console.log('models/index.js: User export type =', typeof User);
    console.log('models/index.js: Appointment export type =', typeof Appointment);
    if (!User || typeof User.hasMany !== 'function') {
        console.error('models/index.js: Loaded User is invalid or missing hasMany -', User);
    }
    if (!Appointment) {
        console.error('models/index.js: Loaded Appointment is invalid -', Appointment);
    }
} catch (err) {
    console.error('models/index.js: debug log failed', err);
}

// Define associations
User.hasMany(Appointment, {
    foreignKey: 'patient_id',
    as: 'patientAppointments'
});

User.hasMany(Appointment, {
    foreignKey: 'dentist_id',
    as: 'dentistAppointments'
});

Appointment.belongsTo(User, {
    foreignKey: 'patient_id',
    as: 'patient'
});

Appointment.belongsTo(User, {
    foreignKey: 'dentist_id',
    as: 'dentist'
});

// Sync all models
const syncDatabase = async (force = false) => {
    try {
        await sequelize.sync({ force });
        console.log('✅ Database tables synchronized');
        return true;
    } catch (error) {
        console.error('❌ Error syncing database:', error.message);
        return false;
    }
};

module.exports = {
    sequelize,
    User,
    Appointment,
    syncDatabase
};
