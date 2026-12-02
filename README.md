# Heartfelt – Healing Clinic

Clinic Queue Management System built with React, Vite, JavaScript/JSX, and Supabase.

## Features

- **Staff Login** (`/login`): Supabase Email + Password authentication with role detection via `my_role()`.
- **Front Desk Dashboard** (`/desk`): Register patients via `register_patient()`, monitor per-doctor queue status, and search/filter visits.
- **Doctor Dashboard** (`/doctor`): View assigned patient queue via `my_doctor_id()`, call next patient via `call_next()`, mark consultations done via `mark_done()`, and search doctor visits.
- **Public Queue Display** (`/display`): Waiting-room screen powered by `public_display()` with auto-refresh and fullscreen mode.

## Setup & Running Locally

1. Configure your Supabase publishable/anon key in `.env`:

   ```env
   VITE_SUPABASE_URL=https://tupubpufrfekkpgpmobl.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
   ```

2. Install dependencies (if not already installed):

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production (e.g., for Vercel deployment):

   ```bash
   npm run build
   ```
