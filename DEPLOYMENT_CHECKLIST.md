# Shiv Sagar Furniture — Production & Deployment Checklist

## 1. Environment & Business Details
- [ ] Copy `.env.example` to `.env.local` (local) and configure hosting environment secrets.
- [ ] Populate `NEXT_PUBLIC_FOUNDER_NAME`, `NEXT_PUBLIC_MANAGER_NAME`, and `NEXT_PUBLIC_BUSINESS_GSTIN`.
- [ ] Populate Primary Branch address and verify Secondary Branch address (`NEXT_PUBLIC_SECONDARY_BRANCH_VERIFIED=true`).
- [ ] Configure all 3 business contact/WhatsApp numbers (`NEXT_PUBLIC_CONTACT_PRIMARY`, `NEXT_PUBLIC_CONTACT_SECONDARY_1`, `NEXT_PUBLIC_CONTACT_SECONDARY_2`).

## 2. Security & Auth
- [ ] Set a strong 32+ char `SESSION_SECRET`.
- [ ] Change default `owner@shivsagarfurniture.local` and `manager@shivsagarfurniture.local` passwords in production database.
- [ ] Verify `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `SESSION_SECRET` are never exposed to client bundles.

## 3. Supabase (Authentication, Database, Security & Storage)
- [ ] Apply reference SQL in `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_branches_settings_audit_rls.sql` in your Supabase project.
- [ ] Configure Supabase Auth redirect URLs (`/login`, `/admin`, `/orders`) and RLS policies (`owner` / `manager` / `customer`).
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` and hosting environment variables.

## 4. Payments & Webhook
- [ ] Test Full UPI, Full Card, and 20% COD Advance / 80% Balance in Razorpay Test Mode first.
- [ ] Configure Razorpay Webhook URL to `https://<your-domain>/api/payments/webhook` with `payment.captured` and `payment.failed` events.
- [ ] Flip `PAYMENT_LIVE_ENABLED=true` ONLY after KYC approval and live merchant keys are verified.

## 5. Domain, HTTPS & Monitoring
- [ ] Attach custom domain with automatic TLS/HTTPS.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your canonical `https://` domain so `sitemap.xml` and OpenGraph URLs resolve accurately.
- [ ] Enable runtime error monitoring (Sentry or hosting logs) and uptime checks against `/api/health`.
