# Bijli Buddy — Karachi Home Energy Helper

Built for **CodeStorm, Hack Day Karachi (Task 5 of 6: Power at home)** using **React + Vite + Tailwind CSS + Supabase + Gemini AI**.

## Features
- **Load-Shedding Schedule & Reminders:** Karachi areas with 24-hour visual power timeline, live countdown status, zone/search filters, and browser notification reminders.
- **Monthly Bill Estimator:** Quick-add Karachi appliance presets, live kWh & PKR residential slab calculation, category pie chart, and saved bill snapshots.
- **Smart Money-Saving Tips:** Dynamically generated tips ranked by PKR savings, interactive scenario simulator, and daily habits checklist.
- **Bonus — AI Bill Reader (Gemini):** Upload a bill photo to get a simple explanation in English or Urdu (plus a sample demo mode).
- **Bilingual (English / Urdu RTL) & Dark / Light Theme.**

## Setup Supabase (4 Tables)
1. Open your Supabase project → **SQL Editor**.
2. Paste and run [`supabase/schema.sql`](./supabase/schema.sql) to create:
   - `areas` (seeded with 10 Karachi areas)
   - `reminders`
   - `appliances`
   - `bill_estimates`
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   VITE_GEMINI_API_KEY= # optional
   ```
4. Restart the dev server (`npm run dev`).

> Even without `.env` keys, Bijli Buddy works smoothly in **Local Demo Mode** using `localStorage`.
