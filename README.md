# Heartfelt – Healing Clinic
### Clinic Patient Management and Digital Queue System

## 1. Project Overview

**Heartfelt – Healing Clinic** is a web-based Clinic Patient Management System designed to simplify patient registration, doctor consultations, and queue management.

The system replaces manual queue management with a digital solution. Receptionists can register patients and generate queue numbers automatically. Doctors can view their assigned patients, call the next patient, and mark consultations as completed.

A public waiting-room display allows patients to check queue updates without showing their personal information.

The main goal of this project is to reduce waiting-room confusion, improve clinic workflow, and provide a simple and organized experience for receptionists, doctors, and patients.

---

## 2. Problem Statement

In many small clinics, patient registration and queue management are handled manually.

This creates several problems:

- Receptionists manually maintain patient details.
- Patients frequently ask when their turn will come.
- Queue numbers may be duplicated during busy hours.
- Doctors may have difficulty tracking their assigned patients.
- Patients have limited visibility into the current queue.
- Manual records make it difficult to track daily patient activity.

Heartfelt – Healing Clinic addresses these problems through a centralized digital queue management system.

---

## 3. Project Objectives

- Automate patient registration.
- Generate unique queue numbers automatically.
- Provide separate login access for receptionists and doctors.
- Allow doctors to manage only their assigned patients.
- Display real-time queue information.
- Protect patient personal information.
- Maintain daily patient registration and consultation timestamps.
- Make clinic operations simpler and more organized.

---

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Web page structure |
| CSS | Styling and responsive design |
| JavaScript | Application logic |
| React.js | Frontend development |
| Vite | Development server and build tool |
| Supabase | Backend services |
| PostgreSQL | Database |
| Supabase Auth | User authentication |
| Supabase RLS | Database access control |
| Git and GitHub | Version control |
| Vercel | Website deployment |

---

## 5. User Roles

The application supports three types of users.

### 5.1 Receptionist / Front Desk

The receptionist manages patient registration and the daily queue.

Responsibilities:

- Sign in using the authorized receptionist account.
- Register new patients.
- Enter patient name, age, and mobile number.
- Select the doctor.
- Generate the next queue number automatically.
- View today's registered patients.
- View patient registration and consultation timestamps.

### 5.2 Doctor

Each doctor has an individual account.

Responsibilities:

- Sign in using the authorized doctor account.
- View only their assigned patient queue.
- View waiting patients.
- Call the next patient.
- Mark the consultation as completed.
- Manage their own consultation queue.

### 5.3 Waiting Patients / Public Display

Patients can access the public waiting-room display without signing in.

The public display shows:

- Doctor names.
- Currently serving queue number.
- Next three queue numbers.
- Automatic queue updates.

**Privacy:** Patient names and mobile numbers must never appear on the public display.

---

## 6. Test Sign-In Accounts (Configured in Supabase Auth)

The following test accounts are configured in Supabase Authentication for application testing.

| Role | Assigned Staff | Email | Password | Authorized Route |
|---|---|---|---|---|
| desk | Receptionist / Front Desk | desk@test.com | Configured in Supabase Auth | `/desk` |
| doctor | Dr. Anitha | anitha@test.com | Configured in Supabase Auth | `/doctor` |
| doctor | Dr. Karthik | karthik@test.com | Configured in Supabase Auth | `/doctor` |

**Important:**
- Passwords are managed securely through Supabase Auth and are not stored in this README.
- Each account must access only its authorized dashboard.
- The doctor account must display the correct doctor's assigned queue.
- These are test accounts, not production staff credentials.

---

## 7. Main Features

### 7.1 Authentication and Role-Based Access

- Separate receptionist and doctor login options.
- Supabase Authentication.
- Role verification using the profiles table.
- Protected dashboard access.
- Doctors can access only their authorized dashboard.

### 7.2 Patient Registration

The receptionist enters:

- Patient name.
- Age.
- Mobile number.
- Selected doctor.

The system automatically generates the next queue number.

The receptionist does not manually enter a queue number.

### 7.3 Automatic Queue Number Generation

Queue numbers are generated through the existing Supabase registration function.

The database manages queue numbering to prevent duplicate numbers during simultaneous registrations.

### 7.4 Doctor Queue Management

Each doctor can view their own queue.

Available operations:

- View waiting patients.
- Call next patient.
- Mark patient as done.

Doctors cannot manage another doctor's queue.

### 7.5 Public Queue Display

The public display provides waiting-room queue information.

For each doctor, it displays:

- Currently serving number.
- Next three queue numbers.

The display updates automatically without requiring a manual page refresh.

### 7.6 Daily Patient Records

The receptionist can view today's registered patients.

The system tracks:

- Registration time.
- Called time.
- Completed time.

Patient records are maintained in the database.

---

## 8. Additional Features – Stretch Goals

The following features are additional enhancements based on the project requirements.

### 8.1 English and Tamil Public Display

- Language selection between English and Tamil.
- Queue information displayed in the selected language.
- Queue numbers remain unchanged when switching languages.

### 8.2 Browser Voice Announcement

- Browser announces the queue number when a doctor calls the next patient.
- Supports English and Tamil announcements where browser voices are available.
- Includes mute and unmute controls.
- Avoids repeated announcements.

### 8.3 Patients Per Doctor Per Hour

- Displays the number of patients registered for each doctor.
- Groups registrations by hour.
- Uses registration timestamps.
- Helps understand daily patient arrival patterns.

**Note:** These stretch features should be marked as completed only after implementation and testing.

---

## 9. Database Design

The project uses Supabase PostgreSQL.

### 9.1 doctors

Stores doctor information.

| Column | Description |
|---|---|
| id | Unique doctor ID |
| name | Doctor name |

### 9.2 profiles

Stores application user roles and doctor assignments.

| Column | Description |
|---|---|
| id | Authentication user ID |
| role | User role |
| doctor_id | Assigned doctor ID |

Possible roles:

- desk
- doctor

### 9.3 visits

Stores patient visit and queue information.

| Column | Description |
|---|---|
| id | Unique visit ID |
| doctor_id | Assigned doctor |
| visit_date | Visit date |
| queue_number | Generated queue number |
| patient_name | Patient name |
| age | Patient age |
| mobile | Patient mobile number |
| status | Visit status |
| registered_at | Registration timestamp |
| called_at | Called timestamp |
| done_at | Completion timestamp |

Visit statuses:

- waiting
- called
- done

### 9.4 queue_counters

Maintains queue numbering for each doctor and visit date.

| Column | Description |
|---|---|
| doctor_id | Doctor ID |
| visit_date | Queue date |
| last_number | Last generated queue number |

---

## 10. Supabase Database Functions

The application uses PostgreSQL functions for important queue operations.

| Function | Purpose |
|---|---|
| `my_role()` | Gets the logged-in user's role |
| `my_doctor_id()` | Gets the logged-in doctor's ID |
| `register_patient()` | Registers a patient and generates a queue number |
| `call_next()` | Calls the next waiting patient |
| `mark_done()` | Marks the doctor's called visits as completed |
| `public_display()` | Provides public queue information without patient personal details |

These functions help maintain database-side validation and queue operations.

---

## 11. Security and Privacy

Security is an important part of this application.

The project uses:

- Supabase Authentication for login.
- Role-based authorization.
- Row Level Security (RLS).
- User-specific profile access.
- Doctor-specific patient queue access.
- Database functions for controlled queue operations.
- Public display data that excludes patient names and mobile numbers.

### Important Security Rules

- Public visitors must not access private patient records.
- Doctors must not access another doctor's queue.
- Receptionist and doctor permissions must remain separate.
- Sensitive database keys must never be exposed in frontend code.
- RLS must not be disabled to solve permission errors.

---

## 12. Project Folder Structure

A simplified example of the application structure:

```text
heartfelt-healing-clinic/
│
├── public/
│
├── src/
│   ├── components/
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── ReceptionistDashboard.jsx
│   │   ├── DoctorDashboard.jsx
│   │   └── PublicDisplay.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

Note: The actual folder and file names may differ depending on the current implementation.

---

## 13. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- A Supabase account

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project Folder

```bash
cd heartfelt-healing-clinic
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Replace the placeholders with your existing Supabase project values.

Do not upload `.env` to GitHub.

### Step 5: Start the Development Server

```bash
npm run dev
```

Open the local URL shown in the terminal.

### Step 6: Create a Production Build

```bash
npm run build
```

The production-ready files are generated in the `dist` folder.

---

## 14. Deployment

The project is deployed using Vercel.

### Deployment Steps

1. Push the project to GitHub.
2. Open Vercel.
3. Import the GitHub repository.
4. Configure the required environment variables.
5. Deploy the application.
6. Open the deployment URL and verify the application.

### Updating the Website

Whenever code changes are completed:

```bash
git add .
git commit -m "Update clinic application"
git push origin main
```

Vercel can automatically create a new deployment when changes are pushed to the connected production branch.

---

## 15. Testing

The following important behaviours should be tested.

| Test Case | Expected Result |
|---|---|
| Receptionist login | Opens Receptionist Dashboard |
| Dr. Anitha login | Opens Dr. Anitha Dashboard |
| Dr. Karthik login | Opens Dr. Karthik Dashboard |
| Patient registration | Saves patient details |
| Queue generation | Generates the next number automatically |
| Simultaneous registration | Does not generate duplicate numbers |
| Doctor queue | Shows only assigned patients |
| Call Next | Calls the next waiting patient |
| Mark Done | Updates the visit status |
| Public Display | Shows current and next three numbers |
| Automatic refresh | Updates without manual refresh |
| Patient privacy | Public users cannot read personal details |

---

## 16. Future Enhancements

Possible future improvements include:

- SMS notifications for patients.
- Appointment scheduling.
- Patient visit history.
- Downloadable daily reports.
- More advanced clinic analytics.
- Improved accessibility.
- Mobile-friendly patient check-in.

These are future possibilities and are not necessarily part of the current implementation.

---

## 17. Project Outcome

Heartfelt – Healing Clinic aims to make clinic operations more organized through digital patient registration, automated queue management, doctor-specific consultation workflows, and public queue visibility.

The system reduces manual queue handling and helps receptionists, doctors, and patients access the information they need.

---

## 18. Project Information

**Project Name:** Heartfelt – Healing Clinic

**Project Type:** Web-Based Clinic Patient Management System

**Frontend:** React.js, JavaScript, HTML, CSS

**Backend and Database:** Supabase, PostgreSQL

**Authentication:** Supabase Auth

**Deployment:** Vercel

**Version Control:** Git and GitHub

**Project Status:** Development and feature verification

---

*Heartfelt – Healing Clinic: Your Health, Our Priority.*
