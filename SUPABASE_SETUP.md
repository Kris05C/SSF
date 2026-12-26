# Shiv Sagar Furniture — Manual Supabase Connection Guide

The application is built to use **Supabase (PostgreSQL + Auth + RLS + Storage)** as its primary production backend, with an automatic local SQLite fallback when Supabase credentials are not yet set.

## Step 1: Create Your Supabase Project
1. Go to [Supabase Dashboard](https://supabase.com/dashboard) and create a new project (recommended region: **South Asia (Mumbai) `ap-south-1`**).
2. Copy from **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` / `publishable` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` / `secret` key → `SUPABASE_SERVICE_ROLE_KEY`

## Step 2: Configure `.env.local`
Copy `.env.example` to `.env.local` and fill in your Supabase values plus a strong random `SESSION_SECRET`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SESSION_SECRET=replace-with-32-plus-random-hex-characters
```

## Step 3: Run the Consolidated SQL Setup in Supabase SQL Editor
1. Open **SQL Editor** inside your Supabase Dashboard.
2. Paste and run the entire contents of `supabase/FULL_SUPABASE_SETUP.sql` (or apply `supabase/migrations/001_initial_schema.sql`, `002_branches_settings_audit_rls.sql`, and `003_saas_appointments_reviews_storage.sql` in order).
   - This creates all 13 tables (`categories`, `products`, `inquiries`, `newsletter_subscribers`, `users`, `orders`, `payment_transactions`, `branches`, `business_settings`, `audit_logs`, `appointments`, `testimonials`, `order_events`), Row-Level Security policies, indexes, the `ssf-media` storage bucket, both verified Mumbai showrooms (**Malad West** & **Kandivali West**), **15+ years** business settings, and the full catalog.

## Step 4: Seed Demo Staff & Customer Accounts (Optional for Testing)
Once `.env.local` has your Supabase credentials, run:

```bash
npm run supabase:seed
```

This creates hashed `owner`, `manager`, and `customer` accounts in Supabase `users` (and syncs them safely without overwriting existing records).

## Step 5: Verify Connection
Start the app (`npm run dev` or `npm run build && npm run start`) and check `GET /api/health`. When connected, it returns `"database": "supabase"` and `"supabase_connected": true`.
