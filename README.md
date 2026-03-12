# 🦷 DentalCare - Dentist Appointment Management System

A modern, user-friendly dental appointment management system built with React.js, Material UI, and React Router. This application provides a complete solution for managing dental appointments with separate panels for patients and dentists/admins.

![React](https://img.shields.io/badge/React-18.2.0-blue)
![Material UI](https://img.shields.io/badge/Material%20UI-5.14.0-purple)
![React Router](https://img.shields.io/badge/React%20Router-6.14.1-red)

## ✨ Features

### Patient Panel
- 📝 **User Registration** - Create a new patient account with validation
- 🔐 **Secure Login** - Authentication with email and password
- 📅 **Book Appointments** - Easy 3-step booking process
  - Select preferred dentist
  - Choose available date and time slot
  - Confirm appointment with reason for visit
- 📋 **View Appointments** - See all your appointments with status
- ❌ **Cancel Appointments** - Cancel pending appointments if needed
- 🔍 **Filter by Status** - Filter appointments by pending, approved, completed, etc.

### Dentist/Admin Panel
- 🔐 **Staff Login** - Separate login portal for dentists and admins
- 📊 **Dashboard** - Overview with statistics and quick actions
- ✅ **Approve/Reject Appointments** - Manage incoming appointment requests
- ✔️ **Mark as Completed** - Update appointment status after completion
- ⏰ **Time Slot Management** - Add or remove available time slots
- 📋 **View All Appointments** - See and filter all appointments

### General Features
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Clean Material Design with custom styling
- 🔔 **Notifications** - Toast notifications for all actions
- 💾 **Local Storage** - Data persistence using browser storage (mock API)
- ✅ **Form Validation** - Client-side validation for all forms

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory**
```bash
cd DentistAppointmentSystem
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

4. **Open your browser**
```
http://localhost:3000
```

## 📁 Project Structure

```
DentistAppointmentSystem/
├── public/
│   └── index.html              # HTML template
├── src/
│   ├── components/
│   │   ├── Navbar.js           # Navigation bar with responsive menu
│   │   ├── Footer.js           # Footer component
│   │   └── ProtectedRoute.js   # Route protection with role-based access
│   ├── pages/
│   │   ├── Home.js             # Landing page with features & services
│   │   ├── PatientRegister.js  # Patient registration form
│   │   ├── PatientLogin.js     # Patient login form
│   │   ├── DentistLogin.js     # Staff login portal
│   │   ├── BookingPage.js      # 3-step appointment booking
│   │   ├── AppointmentList.js  # View/manage appointments
│   │   └── AdminDashboard.js   # Dentist/Admin dashboard
│   ├── services/
│   │   └── mockApi.js          # Mock API with localStorage
│   ├── App.js                  # Main app component with routing
│   ├── App.css                 # Global styles
│   └── index.js                # React entry point with theme
└── package.json                # Dependencies and scripts
```

## 🔑 Demo Credentials

### Patient
Register a new account to test patient features.

### Dentist Accounts
| Name | Email | Password |
|------|-------|----------|
| Dr. Sarah Johnson | sarah.johnson@dentalcare.com | dentist123 |
| Dr. Michael Chen | michael.chen@dentalcare.com | dentist123 |
| Dr. Emily Parker | emily.parker@dentalcare.com | dentist123 |

### Admin Account
| Name | Email | Password |
|------|-------|----------|
| Admin User | admin@dentalcare.com | admin123 |

## 🛠️ Technologies Used

- **React.js 18** - Frontend framework with hooks
- **React Router 6** - Client-side routing
- **Material UI 5** - UI component library
- **Emotion** - CSS-in-JS styling
- **LocalStorage** - Client-side data persistence

## 📱 Responsive Design

The application is fully responsive:
- **Desktop** - Full navigation, side-by-side layouts
- **Tablet** - Adapted layouts with collapsible menu
- **Mobile** - Drawer navigation, stacked card layouts

## 🔒 Security Features

- Password field visibility toggle
- Protected routes with role-based access
- Form validation (email format, password strength, etc.)
- Unauthorized access handling

## 📈 Future Enhancements

- [ ] Email/SMS notifications
- [ ] Real backend API integration
- [ ] Payment integration
- [ ] Calendar view for appointments
- [ ] Dentist profile pages
- [ ] Patient profile management
- [ ] Appointment reminders
- [ ] Reviews and ratings

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ for better dental care management
