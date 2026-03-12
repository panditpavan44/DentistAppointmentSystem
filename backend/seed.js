/**
 * MySQL Database Seeder
 * Run: npm run seed
 * This will create the initial admin and dentist accounts
 */

require('dotenv').config();
const { sequelize, User, syncDatabase } = require('./models');

const seedData = async () => {
    try {
        // Test database connection
        await sequelize.authenticate();
        console.log('✅ Connected to MySQL Database');

        // Sync database tables (create if not exists)
        await syncDatabase(false); // Set to true to drop and recreate tables
        console.log('✅ Database tables ready');

        // Check if admin exists
        const existingAdmin = await User.findOne({ where: { role: 'admin' } });
        if (existingAdmin) {
            console.log('ℹ️  Admin already exists:', existingAdmin.email);
        } else {
            // Create Admin
            const admin = await User.create({
                name: 'Admin',
                email: process.env.ADMIN_EMAIL || 'admin@blissdentalcare.com',
                password: process.env.ADMIN_PASSWORD || 'Admin@123',
                role: 'admin',
                phone: '+91 9876543210',
                avatar: 'AD'
            });
            console.log('✅ Admin created:', admin.email);
        }

        // Check if Dr. Atul Bhandari exists
        const existingDentist = await User.findOne({
            where: { email: 'atul.bhandari@blissdentalcare.com' }
        });

        if (existingDentist) {
            console.log('ℹ️  Dr. Atul Bhandari already exists');
        } else {
            // Create Dr. Atul Bhandari
            const dentist = await User.create({
                name: 'Dr. Atul Bhandari',
                email: 'atul.bhandari@blissdentalcare.com',
                password: 'dentist123',
                role: 'dentist',
                phone: 'Contact via JustDial',
                avatar: 'AB',
                specialization: 'Prosthodontist & Dentist',
                experience: '20 Years in Healthcare',
                clinic: 'Bliss Dental Care',
                address: 'C/O Bliss Dental Care, Magarpur House, Near Shiv Shakti Mandir, Tansen Nagar, Gwalior-474002, Madhya Pradesh',
                location: 'Tansen Nagar, Gwalior',
                rating: 4.3,
                total_ratings: 16,
                qualifications: JSON.stringify([
                    'MDS (Prosthodontics) - GDC - 2010',
                    'BDS (Dentist) - GDC - 2005'
                ]),
                registration_no: 'A-4591-Madhya Pradesh State Dental Council-2005',
                membership: 'Dental Council Of India',
                consultation_fee: 100,
                payment_mode: 'Cash',
                highlights: JSON.stringify(['Clean & hygienic']),
                treatments: JSON.stringify([
                    'Oral Thrush',
                    'Bleeding Gums',
                    'Dental Cavities',
                    'Teeth Cleaning and Polish',
                    'RCT (Root Canal)',
                    'Broken Teeth',
                    'Painful Teething',
                    'Tooth Decay',
                    'Tooth Polishing'
                ]),
                surgeries: JSON.stringify(['Surgical Tooth Extraction']),
                procedures: JSON.stringify(['Fixed Prosthodontics', 'Dental Filling']),
                about: 'Well-respected doctor with 18 years of experience; specializing in various fields including Prosthodontics and General Dentistry.',
                profile_url: 'https://jsdl.in/DT-99UA6Y2E2YY'
            });
            console.log('✅ Dr. Atul Bhandari created:', dentist.email);
        }

        // Create a sample patient (for testing)
        const existingPatient = await User.findOne({
            where: { email: 'patient@example.com' }
        });

        if (!existingPatient) {
            const patient = await User.create({
                name: 'Test Patient',
                email: 'patient@example.com',
                password: 'patient123',
                role: 'patient',
                phone: '+91 9876543211',
                gender: 'Male',
                date_of_birth: '1990-01-15'
            });
            console.log('✅ Test patient created:', patient.email);
        }

        console.log('\n========================================');
        console.log('🎉 MySQL Database seeding completed!');
        console.log('========================================\n');
        console.log('Login Credentials:');
        console.log('------------------');
        console.log('Admin:');
        console.log('  Email: admin@blissdentalcare.com');
        console.log('  Password: Admin@123');
        console.log('\nDentist:');
        console.log('  Email: atul.bhandari@blissdentalcare.com');
        console.log('  Password: dentist123');
        console.log('\nPatient (Test):');
        console.log('  Email: patient@example.com');
        console.log('  Password: patient123');
        console.log('========================================\n');

        process.exit(0);

    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        console.error(error);
        process.exit(1);
    }
};

seedData();
