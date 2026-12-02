# Heartfelt – Healing Clinic

A modern, role-based Clinic Queue Management System built with **React**, **Vite**, **Supabase**, and **Vercel**. Designed with a calm white, light-blue, and pastel-pink healthcare interface to streamline patient registration, doctor consultations, and waiting room queue displays.

---

## Key Features

- **Clinic Landing Page (`/`)**
  - Welcoming full-screen hero section with quick access to the live Public Queue Display.
  - Contact Details section displaying clinic address, contact number, email address, and opening hours.

- **Role-Based Staff Authentication (`/login`, `/login?role=doctor`, `/login?role=desk`)**
  - Supabase Email + Password sign-in with show/hide password toggle.
  - Server-side role and doctor assignment verification via `my_role()` and `my_doctor_id()` RPCs.
  - Protected dashboard routing enforcing `desk` (Receptionist) and `doctor` (Doctor) access.

- **Receptionist / Front Desk Dashboard (`/desk`)**
  - Register **New** or **Existing** patients (with quick search lookup of previous visits) and assign a doctor using `register_patient()`.
  - Automatic server-side queue token generation per doctor per day (`Asia/Kolkata` timezone).
  - Live **Today's Registered Patients** table with search (by name, mobile number, or queue number), doctor filter, and status tabs (`All`, `Waiting`, `Called`, `Done`).
  - **Patients Per Doctor Per Hour** analytics breakdown grouped by registration hour (`registered_at` in `Asia/Kolkata`) without exposing patient personal details.
  - 15-second auto-refresh and manual refresh support.

- **Doctor Dashboard (`/doctor`)**
  - Displays each doctor's personal consultation queue scoped via `my_doctor_id()`.
  - Summary cards for **Waiting Patients**, **Currently Consulting**, and **Completed Today**.
  - **Current Consultation** & **Up Next** cards with **Call Next Patient** (`call_next()`) and **Complete Visit** (`mark_done()`) actions.
  - Searchable and filterable **Today's Patient Queue** table with 15-second auto-refresh.

- **Public Waiting Room Display (`/display`)**
  - Powered by the `public_display()` RPC, showing each doctor's **Now Serving** token and **Next in Queue** (up to three waiting numbers) with zero private patient information exposed.
  - **English & தமிழ் (Tamil)** language switcher saved in browser session storage (`sessionStorage`) without changing database records.
  - **Browser Voice Announcements** (`SpeechSynthesis` API) announcing newly called tokens in English or Tamil, with **Mute / Unmute** control, reload/polling deduplication, and `BroadcastChannel` sync.
  - Live clock, 5-second auto-refresh toggle, manual refresh, and Fullscreen mode.

---

## Staff Login Accounts

Use the separate email and password configured in **Supabase Auth** (`Authentication → Users`) for each clinic role:

| Role | Assigned User | Email | Password | Login URL | Dashboard |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Receptionist (`desk`) | Front Desk | `desk@test.com` | `<enter-your-desk-password>` | `/login?role=desk` | `/desk` |
| Doctor (`doctor`) | Dr. Anitha | `anitha@test.com` | `<enter-your-anitha-password>` | `/login?role=doctor` | `/doctor` |
| Doctor (`doctor`) | Dr. Karthik | `karthik@test.com` | `<enter-your-karthik-password>` | `/login?role=doctor` | `/doctor` |

> **Security Note:** Never commit real account passwords or the Supabase `service_role` key to GitHub. Manage user passwords directly in your Supabase project dashboard.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7, Lucide React
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, PostgreSQL, Row-Level Security & `SECURITY DEFINER` RPCs)
- **Deployment:** Vercel (SPA routing configured in `vercel.json`)

---

## Project Structure

```text
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
├── .env.example
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── assets/
    │   ├── doctor-bg.jpg
    │   ├── hero-clinic.jpg
    │   ├── login-reception-bg.jpg
    │   └── receptionist-bg.jpg
    ├── components/
    │   ├── Navbar.jsx
    │   ├── PatientRegistrationForm.jsx
    │   ├── PatientTable.jsx
    │   ├── ProtectedRoute.jsx
    │   └── StatusBadge.jsx
    ├── context/
    │   └── AuthContext.jsx
    ├── lib/
    │   ├── supabase.js
    │   └── voiceAnnouncement.js
    └── pages/
        ├── DeskDashboard.jsx
        ├── DoctorDashboard.jsx
        ├── HomePage.jsx
        ├── LoginPage.jsx
        └── PublicDisplayPage.jsx
```

---

## Database & RPC Overview (Supabase)

- **Tables:** `doctors`, `profiles`, `visits`, `queue_counters`
- **RPC Functions:**
  - `my_role()` — returns the signed-in user's role (`desk` or `doctor`)
  - `my_doctor_id()` — returns the signed-in doctor's UUID
  - `register_patient(p_name, p_age, p_mobile, p_doctor)` — receptionist-only registration returning the next queue number
  - `call_next()` — calls the next waiting patient for the signed-in doctor
  - `mark_done()` — marks currently called visits for the signed-in doctor as `done`
  - `public_display()` — public queue summary (`doctor_name`, `now_serving`, `next_numbers`) with no patient PII

---

## Setup & Running Locally

1. **Clone the repository**

   ```bash
   git clone https://github.com/Lakshmipriya43739-cloud/Heartfelt-Healing-Clinic.git
   cd Heartfelt-Healing-Clinic
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and add your Supabase project URL and publishable/anon key (never commit `.env` or use a `service_role` key in frontend code):

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Build for production**

   ```bash
   npm run build
   ```

---

## Deployment (Vercel)

- Connect this repository to Vercel.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel **Project Settings → Environment Variables**.
- `vercel.json` is preconfigured with SPA fallback rewrites so direct links to `/login`, `/desk`, `/doctor`, and `/display` work cleanly.
