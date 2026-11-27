# FITCORE

**Understand Your Body. Train Smarter. Live Stronger.**

FITCORE is a personal fitness intelligence platform combining deterministic metabolic calculators (BMI, Mifflin-St Jeor BMR, TDEE, and reconciled macronutrient targets), a searchable Pakistani and international food database, daily food diary, personalized diet and grocery planners (with PKR support), structured workout programming, private progress tracking, downloadable monthly PDF reports, and server-side Gemini AI features (Food Photo Scanner and AI Fitness Coach).

## Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Recharts, Lucide React, jsPDF
- **Backend API**: Express server (`server.ts`) hosting `/api/ai/coach`, `/api/ai/food-scan`, and `/api/account/delete` with rate limiting, strict file validation, and server-side `@google/genai` (`gemini-4-hydrogen`)
- **Database & Auth**: Supabase PostgreSQL (20 normalized tables), Supabase Auth, Row Level Security (`auth.uid()` ownership), and private Storage buckets (`progress-photos`, `profile-avatars`)
- **Hosting**: Vercel (`vercel.json`) + GitHub

## Environment Variables

Copy `.env.example` to `.env` locally (never commit `.env`):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
APP_URL=
```

Only `VITE_*` variables are exposed to the browser bundle. `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` remain strictly server-side.

## Database Setup

1. Create a new Supabase project.
2. Open the **SQL Editor** in Supabase and run `supabase/migrations/001_fitcore_schema.sql`.
3. In **Authentication -> URL Configuration**, add your local (`http://localhost:3000`) and Vercel production URLs to **Site URL** and **Redirect URLs**.
4. Confirm Email Verification is enabled in **Authentication -> Providers -> Email**.

## Local Development & Testing

```bash
npm install
npm run dev
```

Run calculation and engine unit tests:

```bash
npm test
```

Type-check and build for production:

```bash
npm run lint
npm run build
```

## Vercel & GitHub Deployment Checklist

1. Push source code to GitHub (`.gitignore` excludes `.env`).
2. Connect the GitHub repository to Vercel.
3. Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
4. Configure Supabase Authentication Site URL and Redirect URLs to match your Vercel domain.
5. Apply `supabase/migrations/001_fitcore_schema.sql` to your Supabase database.
6. Deploy and verify registration, email verification, onboarding, food diary persistence, workout logging, AI Food Scanner, and AI Coach.
