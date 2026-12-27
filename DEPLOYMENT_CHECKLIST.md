# Shiv Sagar Furniture — Production & Deployment Checklist

## 1. Environment & Business Details
- [x] Copy `.env.example` to `.env.local` (local) and configure hosting environment secrets.
- [x] Founder & Online Desk Lead: `Chandrabhan Ramsamujh Chaurasiya`.
- [x] Verified Malad West (Charkop Naka, Marve Road, Opp. Tata Power House, Mumbai 400064) & Kandivali West (Ekta Nagar, Near Ganesh Nagar, Charkop, In Front of Abhyadaya Bank, Mumbai 400067) branches.
- [x] Official WhatsApp numbers configured (`+91 9819957018` primary enquiry, `+91 7559315089` secondary support).

## 2. Security & Auth
- [ ] Ensure a strong 32+ char `SESSION_SECRET` is configured in Vercel / hosting environment variables.
- [ ] Change default `owner@shivsagarfurniture.local` and `manager@shivsagarfurniture.local` passwords after seeding production Supabase.
- [ ] Verify `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `SESSION_SECRET` are set as server-only environment variables (never `NEXT_PUBLIC_`).

## 3. Supabase (Authentication, Database, Security & Storage)
- [ ] Run `supabase/FULL_SUPABASE_SETUP.sql` in your Supabase SQL Editor (`https://supabase.com/dashboard/project/<ref>/sql/new`).
- [ ] Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` and Vercel Project Environment Variables.
- [ ] Run `npm run supabase:seed` to create initial `owner`, `manager`, and `customer` accounts in Supabase `users`.

## 4. Payments & Webhook
- [ ] Test Full UPI, Full Card, and 20% COD Advance / 80% Balance in Razorpay Test Mode first.
- [ ] Configure Razorpay Webhook URL to `https://<your-domain>/api/payments/webhook` with `payment.captured` and `payment.failed` events.
- [ ] Flip `PAYMENT_LIVE_ENABLED=true` ONLY after KYC approval and live merchant keys are verified.

## 5. Deploy to Vercel / Production
- [ ] Push repository to GitHub/GitLab or deploy via `vercel --prod`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your canonical `https://` domain so `sitemap.xml` and OpenGraph URLs resolve accurately.
- [ ] Confirm `GET /api/health` returns `"database": "supabase"` and `"supabase_connected": true`.
