-- ============================================================
-- 🦷 DENTIST APPOINTMENT MANAGEMENT SYSTEM — MySQL Database
-- ============================================================
-- Run this file in MySQL to set up the complete database:
--   mysql -u root -p < database.sql
-- ============================================================

-- ============================================================
-- 1. CREATE DATABASE
-- ============================================================
CREATE DATABASE IF NOT EXISTS `dentist_appointment`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `dentist_appointment`;

-- ============================================================
-- 2. USERS TABLE (Admin, Dentist, Patient)
-- ============================================================
DROP TABLE IF EXISTS `appointments`;
DROP TABLE IF EXISTS `otp_logs`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `name`              VARCHAR(100)    NOT NULL,
    `email`             VARCHAR(100)    DEFAULT NULL,
    `password`          VARCHAR(255)    DEFAULT NULL,
    `role`              ENUM('admin', 'dentist', 'patient') DEFAULT 'patient',
    `phone`             VARCHAR(20)     DEFAULT NULL,
    `avatar`            VARCHAR(10)     DEFAULT NULL,
    `gender`            ENUM('Male', 'Female', 'Other') DEFAULT NULL,
    `date_of_birth`     DATE            DEFAULT NULL,

    -- Dentist-specific fields
    `specialization`    VARCHAR(100)    DEFAULT NULL,
    `experience`        VARCHAR(50)     DEFAULT NULL,
    `clinic`            VARCHAR(200)    DEFAULT NULL,
    `address`           TEXT            DEFAULT NULL,
    `location`          VARCHAR(100)    DEFAULT NULL,
    `rating`            DECIMAL(2,1)    DEFAULT 0.0,
    `total_ratings`     INT             DEFAULT 0,
    `qualifications`    JSON            DEFAULT NULL,
    `registration_no`   VARCHAR(100)    DEFAULT NULL,
    `membership`        VARCHAR(100)    DEFAULT NULL,
    `consultation_fee`  DECIMAL(10,2)   DEFAULT 0.00,
    `payment_mode`      VARCHAR(50)     DEFAULT NULL,
    `highlights`        JSON            DEFAULT NULL,
    `treatments`        JSON            DEFAULT NULL,
    `surgeries`         JSON            DEFAULT NULL,
    `procedures`        JSON            DEFAULT NULL,
    `about`             TEXT            DEFAULT NULL,
    `profile_url`       VARCHAR(255)    DEFAULT NULL,
    `is_active`         TINYINT(1)      DEFAULT 1,

    -- OTP Phone-based auth fields
    `phone_verified`    TINYINT(1)      DEFAULT 0,
    `verification_status` ENUM('pending', 'verified', 'blocked') DEFAULT 'pending',
    `last_login_at`     DATETIME        DEFAULT NULL,

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_users_email` (`email`),
    INDEX `idx_users_role` (`role`),
    INDEX `idx_users_phone` (`phone`),
    INDEX `idx_users_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 3. APPOINTMENTS TABLE
-- ============================================================
CREATE TABLE `appointments` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `patient_id`        INT             NOT NULL,
    `dentist_id`        INT             NOT NULL,
    `appointment_date`  DATE            NOT NULL,
    `time_slot`         VARCHAR(50)     DEFAULT NULL,
    `reason`            VARCHAR(255)    DEFAULT NULL,
    `notes`             TEXT            DEFAULT NULL,

    -- Payment fields
    `payment_id`        VARCHAR(100)    DEFAULT NULL,
    `order_id`          VARCHAR(100)    DEFAULT NULL,
    `payment_amount`    DECIMAL(10,2)   DEFAULT NULL,
    `payment_status`    ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    `payment_date`      DATETIME        DEFAULT NULL,

    -- Appointment status
    `status`            ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_appointments_patient` (`patient_id`),
    INDEX `idx_appointments_dentist` (`dentist_id`),
    INDEX `idx_appointments_date` (`appointment_date`),
    INDEX `idx_appointments_status` (`status`),
    INDEX `idx_appointments_payment_status` (`payment_status`),

    CONSTRAINT `fk_appointments_patient`
        FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT `fk_appointments_dentist`
        FOREIGN KEY (`dentist_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 4. PAYMENTS TABLE (Razorpay transaction log)
-- ============================================================
CREATE TABLE `payments` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `appointment_id`    INT             NOT NULL,
    `patient_id`        INT             NOT NULL,
    `razorpay_order_id` VARCHAR(100)    DEFAULT NULL,
    `razorpay_payment_id` VARCHAR(100)  DEFAULT NULL,
    `razorpay_signature` VARCHAR(255)   DEFAULT NULL,
    `amount`            DECIMAL(10,2)   NOT NULL,
    `currency`          VARCHAR(10)     DEFAULT 'INR',
    `status`            ENUM('created', 'authorized', 'captured', 'refunded', 'failed') DEFAULT 'created',
    `method`            VARCHAR(50)     DEFAULT NULL COMMENT 'card, upi, netbanking, wallet, etc.',
    `description`       VARCHAR(255)    DEFAULT NULL,
    `receipt`           VARCHAR(100)    DEFAULT NULL,
    `error_code`        VARCHAR(100)    DEFAULT NULL,
    `error_description` TEXT            DEFAULT NULL,

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_payments_appointment` (`appointment_id`),
    INDEX `idx_payments_patient` (`patient_id`),
    INDEX `idx_payments_razorpay_order` (`razorpay_order_id`),
    INDEX `idx_payments_status` (`status`),

    CONSTRAINT `fk_payments_appointment`
        FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT `fk_payments_patient`
        FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 5. OTP_LOGS TABLE (Twilio SMS OTP audit trail)
-- ============================================================
CREATE TABLE `otp_logs` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `phone`             VARCHAR(20)     NOT NULL,
    `otp_hash`          VARCHAR(255)    NOT NULL COMMENT 'SHA-256 hash of OTP',
    `status`            ENUM('sent', 'verified', 'expired', 'failed', 'max_attempts') DEFAULT 'sent',
    `attempts`          INT             DEFAULT 0,
    `max_attempts`      INT             DEFAULT 5,
    `twilio_message_sid` VARCHAR(100)   DEFAULT NULL COMMENT 'Twilio message SID for tracking',
    `sms_sent`          TINYINT(1)      DEFAULT 0 COMMENT '1 = real SMS sent, 0 = demo mode',
    `ip_address`        VARCHAR(45)     DEFAULT NULL,
    `user_agent`        VARCHAR(500)    DEFAULT NULL,
    `expires_at`        DATETIME        NOT NULL,

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `verified_at`       DATETIME        DEFAULT NULL,

    PRIMARY KEY (`id`),
    INDEX `idx_otp_logs_phone` (`phone`),
    INDEX `idx_otp_logs_status` (`status`),
    INDEX `idx_otp_logs_expires` (`expires_at`),
    INDEX `idx_otp_logs_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 6. AVAILABLE_SLOTS TABLE (Dentist schedule management)
-- ============================================================
CREATE TABLE `available_slots` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `dentist_id`        INT             NOT NULL,
    `slot_date`         DATE            NOT NULL,
    `start_time`        TIME            NOT NULL,
    `end_time`          TIME            NOT NULL,
    `is_booked`         TINYINT(1)      DEFAULT 0,
    `is_blocked`        TINYINT(1)      DEFAULT 0 COMMENT 'Dentist can block slots manually',

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_slots_dentist` (`dentist_id`),
    INDEX `idx_slots_date` (`slot_date`),
    INDEX `idx_slots_booked` (`is_booked`),
    UNIQUE KEY `uk_slots_dentist_date_time` (`dentist_id`, `slot_date`, `start_time`),

    CONSTRAINT `fk_slots_dentist`
        FOREIGN KEY (`dentist_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 7. REVIEWS TABLE (Patient reviews for dentists)
-- ============================================================
CREATE TABLE `reviews` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `patient_id`        INT             NOT NULL,
    `dentist_id`        INT             NOT NULL,
    `appointment_id`    INT             DEFAULT NULL,
    `rating`            DECIMAL(2,1)    NOT NULL CHECK (`rating` >= 1.0 AND `rating` <= 5.0),
    `comment`           TEXT            DEFAULT NULL,
    `is_anonymous`      TINYINT(1)      DEFAULT 0,

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_reviews_patient` (`patient_id`),
    INDEX `idx_reviews_dentist` (`dentist_id`),
    INDEX `idx_reviews_rating` (`rating`),

    CONSTRAINT `fk_reviews_patient`
        FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT `fk_reviews_dentist`
        FOREIGN KEY (`dentist_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT `fk_reviews_appointment`
        FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 8. NOTIFICATIONS TABLE (System notifications)
-- ============================================================
CREATE TABLE `notifications` (
    `id`                INT             NOT NULL AUTO_INCREMENT,
    `user_id`           INT             NOT NULL,
    `title`             VARCHAR(200)    NOT NULL,
    `message`           TEXT            NOT NULL,
    `type`              ENUM('appointment', 'payment', 'reminder', 'system', 'otp') DEFAULT 'system',
    `is_read`           TINYINT(1)      DEFAULT 0,
    `link`              VARCHAR(255)    DEFAULT NULL COMMENT 'Optional redirect URL',

    -- Timestamps
    `created_at`        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    `read_at`           DATETIME        DEFAULT NULL,

    PRIMARY KEY (`id`),
    INDEX `idx_notifications_user` (`user_id`),
    INDEX `idx_notifications_type` (`type`),
    INDEX `idx_notifications_read` (`is_read`),

    CONSTRAINT `fk_notifications_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- ============================================================
--                    SEED DATA (Initial Records)
-- ============================================================
-- ============================================================


-- ============================================================
-- 9. SEED: Admin User
-- ============================================================
-- Password: Admin@123 (bcrypt hash)
INSERT INTO `users` (`name`, `email`, `password`, `role`, `phone`, `avatar`, `is_active`, `phone_verified`, `verification_status`)
VALUES (
    'Admin',
    'admin@blissdentalcare.com',
    '$2a$10$8K1p/a0dR1xqM8FNcTemzO5eBFyVGKiFRN0HgSUfJLKqleS5lXJHq',
    'admin',
    '+91 9876543210',
    'AD',
    1,
    1,
    'verified'
);


-- ============================================================
-- 10. SEED: Dentist — Dr. Atul Bhandari
-- ============================================================
-- Password: dentist123 (bcrypt hash)
INSERT INTO `users` (
    `name`, `email`, `password`, `role`, `phone`, `avatar`,
    `specialization`, `experience`, `clinic`, `address`, `location`,
    `rating`, `total_ratings`, `qualifications`, `registration_no`, `membership`,
    `consultation_fee`, `payment_mode`, `highlights`, `treatments`,
    `surgeries`, `procedures`, `about`, `profile_url`,
    `is_active`, `phone_verified`, `verification_status`
) VALUES (
    'Dr. Atul Bhandari',
    'atul.bhandari@blissdentalcare.com',
    '$2a$10$YQH6gPGK4fMNLp8K9cDmbuQs5/dVFH3i9mDe8rJhunaITMxvh6EEO',
    'dentist',
    'Contact via JustDial',
    'AB',
    'Prosthodontist & Dentist',
    '20 Years in Healthcare',
    'Bliss Dental Care',
    'C/O Bliss Dental Care, Magarpur House, Near Shiv Shakti Mandir, Tansen Nagar, Gwalior-474002, Madhya Pradesh',
    'Tansen Nagar, Gwalior',
    4.3,
    16,
    '["MDS (Prosthodontics) - GDC - 2010", "BDS (Dentist) - GDC - 2005"]',
    'A-4591-Madhya Pradesh State Dental Council-2005',
    'Dental Council Of India',
    100.00,
    'Cash',
    '["Clean & hygienic"]',
    '["Oral Thrush", "Bleeding Gums", "Dental Cavities", "Teeth Cleaning and Polish", "RCT (Root Canal)", "Broken Teeth", "Painful Teething", "Tooth Decay", "Tooth Polishing"]',
    '["Surgical Tooth Extraction"]',
    '["Fixed Prosthodontics", "Dental Filling"]',
    'Well-respected doctor with 18 years of experience; specializing in various fields including Prosthodontics and General Dentistry.',
    'https://jsdl.in/DT-99UA6Y2E2YY',
    1,
    1,
    'verified'
);


-- ============================================================
-- 11. SEED: Test Patient
-- ============================================================
-- Password: patient123 (bcrypt hash)
INSERT INTO `users` (`name`, `email`, `password`, `role`, `phone`, `avatar`, `gender`, `date_of_birth`, `phone_verified`, `verification_status`)
VALUES (
    'Test Patient',
    'patient@example.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMye2VcGMNERjK3k7MfybiBlTG.7xVme9dK',
    'patient',
    '+91 9876543211',
    'TP',
    'Male',
    '1990-01-15',
    1,
    'verified'
);


-- ============================================================
-- 12. SEED: Sample Available Slots for Dr. Atul Bhandari
-- ============================================================
-- Generate slots for the next 7 days (9 AM to 5 PM, 30-min intervals)
INSERT INTO `available_slots` (`dentist_id`, `slot_date`, `start_time`, `end_time`, `is_booked`)
SELECT
    2 AS dentist_id,
    DATE_ADD(CURDATE(), INTERVAL seq.n DAY) AS slot_date,
    MAKETIME(hours.h, minutes.m, 0) AS start_time,
    MAKETIME(hours.h, minutes.m + 30, 0) AS end_time,
    0 AS is_booked
FROM
    (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) seq,
    (SELECT 9 h UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 14 UNION SELECT 15 UNION SELECT 16) hours,
    (SELECT 0 m UNION SELECT 30) minutes
ORDER BY slot_date, start_time;


-- ============================================================
-- 13. SEED: Sample Notification
-- ============================================================
INSERT INTO `notifications` (`user_id`, `title`, `message`, `type`, `is_read`)
VALUES
    (1, 'Welcome to Bliss Dental Care', 'Your admin account has been set up successfully. You can now manage dentists, appointments, and patients.', 'system', 0),
    (2, 'Profile Setup Complete', 'Welcome Dr. Atul Bhandari! Your dentist profile is now live. Patients can start booking appointments.', 'system', 0),
    (3, 'Welcome!', 'Thank you for registering with Bliss Dental Care. Book your first appointment today!', 'system', 0);


-- ============================================================
-- 14. USEFUL VIEWS
-- ============================================================

-- View: Upcoming appointments with patient & dentist info
CREATE OR REPLACE VIEW `vw_upcoming_appointments` AS
SELECT
    a.id AS appointment_id,
    a.appointment_date,
    a.time_slot,
    a.reason,
    a.status AS appointment_status,
    a.payment_status,
    a.payment_amount,
    p.id AS patient_id,
    p.name AS patient_name,
    p.phone AS patient_phone,
    p.email AS patient_email,
    d.id AS dentist_id,
    d.name AS dentist_name,
    d.specialization,
    d.clinic
FROM `appointments` a
JOIN `users` p ON a.patient_id = p.id
JOIN `users` d ON a.dentist_id = d.id
WHERE a.appointment_date >= CURDATE()
    AND a.status IN ('pending', 'confirmed')
ORDER BY a.appointment_date ASC, a.time_slot ASC;


-- View: Dentist dashboard summary
CREATE OR REPLACE VIEW `vw_dentist_summary` AS
SELECT
    d.id AS dentist_id,
    d.name AS dentist_name,
    d.specialization,
    d.rating,
    d.total_ratings,
    d.consultation_fee,
    COUNT(DISTINCT a.id) AS total_appointments,
    SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_appointments,
    SUM(CASE WHEN a.status = 'pending' THEN 1 ELSE 0 END) AS pending_appointments,
    SUM(CASE WHEN a.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_appointments,
    SUM(CASE WHEN a.payment_status = 'paid' THEN a.payment_amount ELSE 0 END) AS total_revenue
FROM `users` d
LEFT JOIN `appointments` a ON d.id = a.dentist_id
WHERE d.role = 'dentist' AND d.is_active = 1
GROUP BY d.id;


-- View: OTP analytics (last 24 hours)
CREATE OR REPLACE VIEW `vw_otp_analytics` AS
SELECT
    DATE(created_at) AS otp_date,
    COUNT(*) AS total_otps_sent,
    SUM(CASE WHEN sms_sent = 1 THEN 1 ELSE 0 END) AS sms_sent_count,
    SUM(CASE WHEN sms_sent = 0 THEN 1 ELSE 0 END) AS demo_mode_count,
    SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) AS verified_count,
    SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) AS expired_count,
    SUM(CASE WHEN status = 'max_attempts' THEN 1 ELSE 0 END) AS max_attempts_count,
    COUNT(DISTINCT phone) AS unique_phones
FROM `otp_logs`
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
GROUP BY DATE(created_at);


-- View: Payment report
CREATE OR REPLACE VIEW `vw_payment_report` AS
SELECT
    py.id AS payment_id,
    py.razorpay_payment_id,
    py.amount,
    py.currency,
    py.status AS payment_status,
    py.method AS payment_method,
    py.created_at AS payment_date,
    a.appointment_date,
    a.time_slot,
    p.name AS patient_name,
    p.phone AS patient_phone,
    d.name AS dentist_name,
    d.clinic
FROM `payments` py
JOIN `appointments` a ON py.appointment_id = a.id
JOIN `users` p ON py.patient_id = p.id
JOIN `users` d ON a.dentist_id = d.id
ORDER BY py.created_at DESC;


-- ============================================================
-- 15. STORED PROCEDURES
-- ============================================================

-- Procedure: Clean up expired OTPs (run daily via MySQL Event or cron)
DELIMITER //
CREATE PROCEDURE `sp_cleanup_expired_otps`()
BEGIN
    UPDATE `otp_logs`
    SET `status` = 'expired'
    WHERE `status` = 'sent'
      AND `expires_at` < NOW();

    SELECT ROW_COUNT() AS expired_otps_cleaned;
END //
DELIMITER ;


-- Procedure: Get dentist availability for a date
DELIMITER //
CREATE PROCEDURE `sp_get_dentist_availability`(
    IN p_dentist_id INT,
    IN p_date DATE
)
BEGIN
    SELECT
        s.id AS slot_id,
        s.start_time,
        s.end_time,
        s.is_booked,
        s.is_blocked,
        CASE
            WHEN s.is_booked = 1 THEN 'Booked'
            WHEN s.is_blocked = 1 THEN 'Blocked'
            ELSE 'Available'
        END AS slot_status
    FROM `available_slots` s
    WHERE s.dentist_id = p_dentist_id
      AND s.slot_date = p_date
    ORDER BY s.start_time ASC;
END //
DELIMITER ;


-- Procedure: Monthly revenue report
DELIMITER //
CREATE PROCEDURE `sp_monthly_revenue`(
    IN p_year INT,
    IN p_month INT
)
BEGIN
    SELECT
        d.name AS dentist_name,
        COUNT(a.id) AS total_appointments,
        SUM(CASE WHEN a.payment_status = 'paid' THEN a.payment_amount ELSE 0 END) AS total_revenue,
        SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN a.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
    FROM `appointments` a
    JOIN `users` d ON a.dentist_id = d.id
    WHERE YEAR(a.appointment_date) = p_year
      AND MONTH(a.appointment_date) = p_month
    GROUP BY d.id
    ORDER BY total_revenue DESC;
END //
DELIMITER ;


-- ============================================================
-- 16. EVENT: Auto-cleanup expired OTPs every hour
-- ============================================================
-- NOTE: Requires event_scheduler to be ON
-- SET GLOBAL event_scheduler = ON;

DELIMITER //
CREATE EVENT IF NOT EXISTS `evt_cleanup_otps`
ON SCHEDULE EVERY 1 HOUR
DO
BEGIN
    CALL `sp_cleanup_expired_otps`();
END //
DELIMITER ;


-- ============================================================
-- ✅ DATABASE SETUP COMPLETE!
-- ============================================================
-- 
-- Tables Created:
--   1. users          — Admin, Dentist, Patient accounts
--   2. appointments   — Booking records with payment tracking
--   3. payments       — Razorpay transaction log
--   4. otp_logs       — Twilio SMS OTP audit trail
--   5. available_slots — Dentist schedule / time slots
--   6. reviews        — Patient reviews for dentists
--   7. notifications  — System notifications
--
-- Views Created:
--   • vw_upcoming_appointments  — Upcoming bookings dashboard
--   • vw_dentist_summary        — Dentist performance metrics
--   • vw_otp_analytics          — OTP usage analytics (24h)
--   • vw_payment_report         — Payment transaction report
--
-- Stored Procedures:
--   • sp_cleanup_expired_otps()          — Clean expired OTPs
--   • sp_get_dentist_availability(id, date) — Check slot availability
--   • sp_monthly_revenue(year, month)    — Monthly revenue report
--
-- Seed Data:
--   • Admin:   admin@blissdentalcare.com / Admin@123
--   • Dentist: atul.bhandari@blissdentalcare.com / dentist123
--   • Patient: patient@example.com / patient123
--   • 7 days of time slots for Dr. Atul Bhandari
--
-- ============================================================
