/**
 * User Model for MySQL (Sequelize)
 * Includes: Admin, Dentist, Patient
 */

console.log('Loading models/User.js');

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
        validate: {
            isEmailOrNull(value) {
                if (value && value.length > 0) {
                    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!re.test(value)) {
                        throw new Error('Invalid email format');
                    }
                }
            }
        }
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    role: {
        type: DataTypes.ENUM('admin', 'dentist', 'patient'),
        defaultValue: 'patient'
    },
    phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    avatar: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    gender: {
        type: DataTypes.ENUM('Male', 'Female', 'Other'),
        allowNull: true
    },
    date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    // Dentist-specific fields
    specialization: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    experience: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    clinic: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    location: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    rating: {
        type: DataTypes.DECIMAL(2, 1),
        defaultValue: 0
    },
    total_ratings: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    qualifications: {
        type: DataTypes.JSON,
        allowNull: true
    },
    registration_no: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    membership: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    consultation_fee: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    payment_mode: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    highlights: {
        type: DataTypes.JSON,
        allowNull: true
    },
    treatments: {
        type: DataTypes.JSON,
        allowNull: true
    },
    surgeries: {
        type: DataTypes.JSON,
        allowNull: true
    },
    procedures: {
        type: DataTypes.JSON,
        allowNull: true
    },
    about: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    profile_url: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    // OTP Phone-based auth fields
    phone_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    verification_status: {
        type: DataTypes.ENUM('pending', 'verified', 'blocked'),
        defaultValue: 'pending'
    },
    last_login_at: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
        beforeCreate: async (user) => {
            if (user.password) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    }
});

// Instance method to compare password
User.prototype.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Class method to find dentists
User.getDentists = async function () {
    return await this.findAll({
        where: { role: 'dentist', is_active: true },
        attributes: { exclude: ['password'] }
    });
};

module.exports = User;
console.log('Exported User model from models/User.js');
