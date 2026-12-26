# SHIV SAGAR FURNITURE — Development Progress Log

> Master digital business platform build tracker. Updated at every significant milestone.

---

## Milestone 0 — Project Audit & Architectural Blueprint (Completed)
**Timestamp:** 2026-12-20

- Audited `C:\Projects\SSF` (initially empty), verified `Node v26.13.1`, `npm 11.20.0`, `git 2.55.0`.

## Milestone 1 — Foundation, Brand Assets, Relational Database & Core Storefront (Completed)
**Timestamp:** 2026-12-20

- Scaffolded Next.js `16.5.3` + React `19.3.1` + TypeScript + Tailwind CSS `4.3.3` + SQLite (`node:sqlite`).
- Created SVG logo mark, editorial color/font system, 5 bespoke solid-wood photographs, 5 collections, 10 seeded SKUs, Catalog, Custom Orders, Craftsmanship, Quote Shortlist, and SEO routes (`robots.txt`, `sitemap.xml`).

## Milestone 2 — Security, Multi-Branch Config, WhatsApp, Cart/COD Checkout & Production Readiness (Completed)
**Timestamp:** 2026-12-20

### Completed Work
- **Centralized Business & Branch Architecture ([business.ts](file:///c:/Projects/SSF/src/lib/config/business.ts)):**
  - Configured Shiv Sagar Furniture brand profile, Founder/Manager slots, Primary Showroom branch, Secondary Branch explicitly flagged for address verification (`NEXT_PUBLIC_SECONDARY_BRANCH_VERIFIED=false`), and 3 contact/WhatsApp slots (`NEXT_PUBLIC_CONTACT_PRIMARY`, `NEXT_PUBLIC_CONTACT_SECONDARY_1`, `NEXT_PUBLIC_CONTACT_SECONDARY_2`).
  - Rendered on homepage via [BranchContactBand.tsx](file:///c:/Projects/SSF/src/components/whatsapp/BranchContactBand.tsx).
- **WhatsApp Integration ([whatsapp.ts](file:///c:/Projects/SSF/src/lib/whatsapp.ts), [WhatsAppProductButton.tsx](file:///c:/Projects/SSF/src/components/whatsapp/WhatsAppProductButton.tsx)):**
  - Click-to-chat `wa.me` builders for general inquiries across all 3 contacts and product-specific inquiries (auto-populating SKU, timber, selected finish, dimensions, and INR price). Safely shows awaiting-configuration notice until owner supplies numbers.
- **Role-Based Auth & Order Isolation ([session.ts](file:///c:/Projects/SSF/src/lib/auth/session.ts), `/login`, `/orders`, `/admin`):**
  - Scrypt password hashing + HMAC-SHA256 HTTP-only `ssf_session` cookies.
  - Enforced `owner`, `manager`, and `customer` roles across `/admin`, `/orders`, `/orders/[orderNumber]`, and all mutation/order/inquiry APIs.
  - Customers cannot access `/admin` (`403`) or another customer's order (`403`). Managers can manage inquiries, dispatch status, stock flags, and 80% COD balance collection; Owner-only controls gate SKU creation, pricing, featured flags, and order cancellations.
- **Checkout, Full UPI/Card, 20% COD Advance & Webhook Verification ([pricing.ts](file:///c:/Projects/SSF/src/lib/payments/pricing.ts), [orders.ts](file:///c:/Projects/SSF/src/lib/orders.ts), `/checkout`):**
  - Integer-safe rounding (`calculateOrderTotals`) ensuring `advanceRequiredInr + balanceDueInr === totalInr`.
  - Duplicate payment protection (`idempotency_key` + `gateway_payment_id` uniqueness returning `409`), failed payment recovery & retry, and constant-time HMAC-SHA256 webhook signature verification (`/api/payments/webhook`).
  - Live gateway transactions locked (`PAYMENT_LIVE_ENABLED=false`) until business Razorpay credentials and live approval are configured.
- **Production & Deployment Preparation:**
  - Added [.env.example](file:///c:/Projects/SSF/.env.example), [supabase/migrations/001_initial_schema.sql](file:///c:/Projects/SSF/supabase/migrations/001_initial_schema.sql), and [DEPLOYMENT_CHECKLIST.md](file:///c:/Projects/SSF/DEPLOYMENT_CHECKLIST.md).
- **Development & Production Server Diagnostics:**
  - Fixed `localhost:3099` unavailability by configuring `"dev": "next dev -p 3099"` and `"start": "next start -p 3099"` in `package.json` and keeping the production server running on port `3099`.

### Verification Performed
- `npx tsc --noEmit`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm run build`: Passed (`43/43` routes compiled and prerendered cleanly).
- `npm test` (`TEST_BASE_URL=http://localhost:3099`): `3/3` test suites passed (COD 20%/80% rounding invariants, HMAC-SHA256 webhook signature verification, and full E2E security/payment/duplicate/webhook isolation suite).
- Browser E2E Verification (`http://localhost:3099`): Verified homepage branches & 3 contact slots, signed-out `/admin` redirect to `/login?next=/admin`, Owner sign-in to `/admin`, and `/checkout` 20% COD Advance (`₹25,600`) / 80% Balance (`₹1,02,400`) breakdown with zero console errors and zero blank screens.

### Local Development Demo Accounts (Non-Production Only)
- Owner: `owner@shivsagarfurniture.local` (override with `DEV_OWNER_PASSWORD`, default `SsfOwner#2026`)
- Manager: `manager@shivsagarfurniture.local` (override with `DEV_MANAGER_PASSWORD`, default `SsfManager#2026`)
- Customer 1: `customer@shivsagarfurniture.local` (override with `DEV_CUSTOMER_PASSWORD`, default `SsfCustomer#2026`)
- Customer 2: `customer2@shivsagarfurniture.local` (override with `DEV_CUSTOMER_PASSWORD`, default `SsfCustomer#2026`)

---

## Milestone 2.1 — Official WhatsApp & Contact Configuration Update (Completed)
**Timestamp:** 2026-12-20

- **Primary WhatsApp & Customer Enquiry:** `+91 7559315089` (`https://wa.me/917559315089?text=...`)
- **Secondary WhatsApp & Customer Support:** `+91 9819957018` (`https://wa.me/919819957018?text=...`)
- **Removed:** Confirmed `0` references to `7304286125` across `src/`, `.env*`, `tests/`, and rendered DOM.
- **Updated Surfaces:** [business.ts](file:///c:/Projects/SSF/src/lib/config/business.ts), [whatsapp.ts](file:///c:/Projects/SSF/src/lib/whatsapp.ts), [WhatsAppProductButton.tsx](file:///c:/Projects/SSF/src/components/whatsapp/WhatsAppProductButton.tsx), [BranchContactBand.tsx](file:///c:/Projects/SSF/src/components/whatsapp/BranchContactBand.tsx), [contact/page.tsx](file:///c:/Projects/SSF/src/app/contact/page.tsx), [SiteHeader.tsx](file:///c:/Projects/SSF/src/components/layout/SiteHeader.tsx), [MobileWhatsAppFab.tsx](file:///c:/Projects/SSF/src/components/whatsapp/MobileWhatsAppFab.tsx), [SiteFooter.tsx](file:///c:/Projects/SSF/src/components/layout/SiteFooter.tsx), [AdminConsole.tsx](file:///c:/Projects/SSF/src/components/admin/AdminConsole.tsx), [sitemap.ts](file:///c:/Projects/SSF/src/app/sitemap.ts), and [.env.example](file:///c:/Projects/SSF/.env.example).
- **Verified:** `npx tsc --noEmit`, `npm run lint`, `npm run build` (`44/44` routes), `npm test` (`4/4` pass), and live browser verification across `/`, `/contact`, `/products/aravalli-teak-3-seater-sofa`, `390×844` mobile view, and `/admin` with zero console errors.

---

## Milestone 3 — Database Audit, Owner Branch & Verification Console, Contact UI Polish & Neon Migration Prep (Completed)
**Timestamp:** 2026-12-20

- **Database Audit & Additive Schema:** Audited existing 7 tables in `data/ssf.db` without deleting any existing data. Added `branches`, `business_settings`, and `audit_logs` tables ([schema.ts](file:///c:/Projects/SSF/src/lib/db/schema.ts), [seed.ts](file:///c:/Projects/SSF/src/lib/db/seed.ts)) and repository module [branches.ts](file:///c:/Projects/SSF/src/lib/branches.ts).
- **Owner-Only Governance & Audit Logs:** Added [GET /api/admin/branches](file:///c:/Projects/SSF/src/app/api/admin/branches/route.ts), [PATCH /api/admin/branches/[slug]](file:///c:/Projects/SSF/src/app/api/admin/branches/[slug]/route.ts), [POST /api/admin/branches/[slug]/verify](file:///c:/Projects/SSF/src/app/api/admin/branches/[slug]/verify/route.ts), [PATCH /api/admin/settings](file:///c:/Projects/SSF/src/app/api/admin/settings/route.ts), and [BranchManagementPanel.tsx](file:///c:/Projects/SSF/src/components/admin/BranchManagementPanel.tsx). Strictly isolated to `owner` role (`403` for `manager` & `customer`).
- **Contact & Branch Card Polish:** Updated [BranchContactBand.tsx](file:///c:/Projects/SSF/src/components/whatsapp/BranchContactBand.tsx) and [contact/page.tsx](file:///c:/Projects/SSF/src/app/contact/page.tsx) to read live DB state, remove all technical placeholders, add map direction links (`Get Directions` when map URL/coordinates are configured), and show Payment & Warranty policies.
- **Supabase Architecture Choice (Owner-Managed):** Recorded owner decision to use **Supabase** for authentication, database, documentation, and security (RLS). Removed unused Neon migration artifacts (`db/migrations/neon/`) and added [002_branches_settings_audit_rls.sql](file:///c:/Projects/SSF/supabase/migrations/002_branches_settings_audit_rls.sql) as SQL reference documentation without modifying any live Supabase project.
- **Verified:** `npx tsc --noEmit`, `npm run lint`, `npm run build` (`46/46` routes), `npm test` (`4/4` pass), and live browser verification across `/contact` (desktop & `390×844` mobile), Manager RBAC on `/admin`, Owner Branches & Policies + Audit Log on `/admin`, `/` and `/collections` with zero console errors.

---

## Milestone 3.1 — WhatsApp Enquiry & Support Numbers Interchanged (Completed)
**Timestamp:** 2026-12-20

- Swapped Primary WhatsApp & Customer Enquiry to **`+91 9819957018`** (`https://wa.me/919819957018?text=...`) and Secondary WhatsApp & Customer Support to **`+91 7559315089`** (`https://wa.me/917559315089?text=...`) across [business.ts](file:///c:/Projects/SSF/src/lib/config/business.ts), [seed.ts](file:///c:/Projects/SSF/src/lib/db/seed.ts), `data/ssf.db` (`branches`), [contact/page.tsx](file:///c:/Projects/SSF/src/app/contact/page.tsx), [SiteHeader.tsx](file:///c:/Projects/SSF/src/components/layout/SiteHeader.tsx), [SiteFooter.tsx](file:///c:/Projects/SSF/src/components/layout/SiteFooter.tsx), [MobileWhatsAppFab.tsx](file:///c:/Projects/SSF/src/components/whatsapp/MobileWhatsAppFab.tsx), [.env.example](file:///c:/Projects/SSF/.env.example), and [tests/core.test.mjs](file:///c:/Projects/SSF/tests/core.test.mjs).
- Verified `npm run build` (`46/46` routes), `npm test` (`4/4` pass), and live browser checks on `http://localhost:3099` across `/`, `/contact`, `/products/aravalli-teak-3-seater-sofa`, mobile `390×844`, and `/admin` with zero console errors.

---

## Milestone 4 — Realistic Pricing, Cross-Device Hardening & UI/UX System Design (Completed)
**Timestamp:** 2026-12-20

- **Honest Copy & Realistic Market Pricing:** Replaced unverified promotional pledges with realistic workshop language, cleared artificial compare-at discounts, and set seeded catalog prices to realistic Indian solid-wood market averages (`₹13,500`–`₹74,500`) across [seed.ts](file:///c:/Projects/SSF/src/lib/db/seed.ts) and `data/ssf.db`.
- **Owner Manual Price Control:** Added inline INR price editing per SKU inside `/admin` ([AdminConsole.tsx](file:///c:/Projects/SSF/src/components/admin/AdminConsole.tsx)) with immediate cache invalidation (`revalidateTag("catalog", { expire: 0 })` in [PATCH /api/products/[id]](file:///c:/Projects/SSF/src/app/api/products/%5Bid%5D/route.ts)).
- **Cross-Device Compatibility (iOS, Android, Mac, Windows):** Added [icon.svg](file:///c:/Projects/SSF/src/app/icon.svg), Next.js `Viewport` + `appleWebApp` config in [layout.tsx](file:///c:/Projects/SSF/src/app/layout.tsx), `100dvh` + `safe-area-inset-bottom` support on drawers & floating WhatsApp FAB, `16px` mobile input floor to prevent iOS Safari auto-zoom, and keyboard `focus-visible` outlines in [globals.css](file:///c:/Projects/SSF/src/app/globals.css).
- **UI/UX System Design:** Created wood-finish swatch tokens ([swatches.ts](file:///c:/Projects/SSF/src/lib/ui/swatches.ts)), [SectionHeading.tsx](file:///c:/Projects/SSF/src/components/ui/SectionHeading.tsx), interactive [ProductGallery.tsx](file:///c:/Projects/SSF/src/components/catalog/ProductGallery.tsx) + breadcrumbs, swatch previews on [ProductCard.tsx](file:///c:/Projects/SSF/src/components/catalog/ProductCard.tsx) & [ProductDetailActions.tsx](file:///c:/Projects/SSF/src/components/catalog/ProductDetailActions.tsx), `Escape`/backdrop close + slide-in animation on [ShortlistProvider.tsx](file:///c:/Projects/SSF/src/components/shortlist/ShortlistProvider.tsx), Seamless Ordering band on [page.tsx](file:///c:/Projects/SSF/src/app/page.tsx), and redesigned `/custom-orders` + [InquiryForm.tsx](file:///c:/Projects/SSF/src/components/forms/InquiryForm.tsx) with a 3-step progressive layout and live Specification Sheet preview.
- **Verified:** `npx tsc --noEmit`, `npm run lint` (0 errors, 0 warnings), `npm run build` (`47/47` routes), `node --test tests/core.test.mjs` (`4/4` pass), and live browser verification across `/custom-orders`, `/products/aravalli-teak-3-seater-sofa`, `/` (`1280×800` & `390×844`), and `/admin` with zero console errors.

---

## Milestone 4.1 — Bilingual Hindi + English WhatsApp Enquiry Chat & Icon (Completed)
**Timestamp:** 2026-12-20

- Added official WhatsApp SVG glyph ([WhatsAppIcon.tsx](file:///c:/Projects/SSF/src/components/icons/WhatsAppIcon.tsx)) and bilingual (English + हिन्दी) WhatsApp message builders ([whatsapp.ts](file:///c:/Projects/SSF/src/lib/whatsapp.ts)).
- Replaced mobile-only FAB with cross-device floating **Enquiry Chat** widget ([EnquiryChatWidget.tsx](file:///c:/Projects/SSF/src/components/whatsapp/EnquiryChatWidget.tsx) in [layout.tsx](file:///c:/Projects/SSF/src/app/layout.tsx)) featuring quick topic chips, language selector (defaulting to **EN + हिन्दी**), name/city/message inputs, and direct redirect to `https://wa.me/919819957018?text=...` (with support link to `+91 7559315089`).
- Updated [WhatsAppProductButton.tsx](file:///c:/Projects/SSF/src/components/whatsapp/WhatsAppProductButton.tsx), [InquiryForm.tsx](file:///c:/Projects/SSF/src/components/forms/InquiryForm.tsx), [BranchContactBand.tsx](file:///c:/Projects/SSF/src/components/whatsapp/BranchContactBand.tsx), [SiteHeader.tsx](file:///c:/Projects/SSF/src/components/layout/SiteHeader.tsx), and [SiteFooter.tsx](file:///c:/Projects/SSF/src/components/layout/SiteFooter.tsx) to use `<WhatsAppIcon />` and bilingual Hindi + English messages.
- **Verified:** `npx tsc --noEmit`, `npm run lint` (`0` errors, `0` warnings), `npm run build` (`47/47` routes), `node --test tests/core.test.mjs` (`4/4` pass), and live browser verification on `/custom-orders` (`1280×800` & `390×844`) and `/products/aravalli-teak-3-seater-sofa` confirming decoded bilingual `wa.me/919819957018` URLs and zero console errors.

---

## Milestone 5 — Interactive 3D Joinery Studio, 3D Motion & Category Editorial Content (Completed)
**Timestamp:** 2026-12-20

- **Interactive 3D Joinery & Furniture Studio ([WoodCraft3DShowcase.tsx](file:///c:/Projects/SSF/src/components/three/WoodCraft3DShowcase.tsx)):**
  - True 3D CSS `preserve-3d` hardware-accelerated viewer supporting 360° touch/mouse drag, auto-orbit toggle, 3 structural studies (`Mortise & Tenon Joint`, `Teak Dining Architecture`, `Woven Cane Platform Frame`), Exploded/Assemble Joinery animation, and live wood finish shading (`Natural Satin Oil`, `Warm Honey Teak`, `Smoked Walnut`, `Deep Espresso Stain`).
- **3D Tilt & Scroll Motion ([Tilt3D.tsx](file:///c:/Projects/SSF/src/components/ui/Tilt3D.tsx), [RevealOnScroll.tsx](file:///c:/Projects/SSF/src/components/ui/RevealOnScroll.tsx)):**
  - Subtle 3D perspective card tilt on Signature Collection cards and scroll reveal transitions with `650ms` safety fallback and `prefers-reduced-motion` support.
- **Category-Specific Furniture Content ([RoomProportionGuide.tsx](file:///c:/Projects/SSF/src/components/editorial/RoomProportionGuide.tsx), [categoryGuides.ts](file:///c:/Projects/SSF/src/lib/editorial/categoryGuides.ts)):**
  - Interactive 5-category Room Proportion & Timber Guide on [page.tsx](file:///c:/Projects/SSF/src/app/page.tsx), Category Planning Notes on [collections/[slug]/page.tsx](file:///c:/Projects/SSF/src/app/collections/%5Bslug%5D/page.tsx), and Indian Climate Solid-Wood Care Guide on [craftsmanship/page.tsx](file:///c:/Projects/SSF/src/app/craftsmanship/page.tsx).
- **Verified:** `npx tsc --noEmit`, `npm run lint` (`0` errors, `0` warnings), `npm run build` (`47/47` routes), `node --test tests/core.test.mjs`, and live browser verification across `/`, `/collections/dining-gathering`, and `/craftsmanship` (`1280×800` & `390×844`) with zero console errors.

---

## Milestone 6 — Branch Map Bar Below Navbar, Founder & 11-Year Heritage, Refined Motion & Color Palette (Completed)
**Timestamp:** 2026-12-20

- **Founder & 11-Year Legacy ([business.ts](file:///c:/Projects/SSF/src/lib/config/business.ts), [seed.ts](file:///c:/Projects/SSF/src/lib/db/seed.ts), [branches.ts](file:///c:/Projects/SSF/src/lib/branches.ts), [page.tsx](file:///c:/Projects/SSF/src/app/page.tsx), [contact/page.tsx](file:///c:/Projects/SSF/src/app/contact/page.tsx), [craftsmanship/page.tsx](file:///c:/Projects/SSF/src/app/craftsmanship/page.tsx), [SiteFooter.tsx](file:///c:/Projects/SSF/src/components/layout/SiteFooter.tsx), [BranchContactBand.tsx](file:///c:/Projects/SSF/src/components/whatsapp/BranchContactBand.tsx)):**
  - Configured founder **Chandrabhan Ram Samujh Chaurasia** as founder and lead managing all online enquiries and digital orders across configuration defaults, SQLite `business_settings`/`branches` seed & live DB row, homepage hero/heritage, `/contact`, `/craftsmanship`, footer, and contact band.
  - Added consistent **11 years** of customer service and trust messaging across top bar, hero badge, heritage section, contact page, craftsmanship narrative, and footer.
- **Below-Navbar Branch Visit & Map Bar ([BranchVisitBar.tsx](file:///c:/Projects/SSF/src/components/layout/BranchVisitBar.tsx), [BranchVisitBarClient.tsx](file:///c:/Projects/SSF/src/components/layout/BranchVisitBarClient.tsx), [layout.tsx](file:///c:/Projects/SSF/src/app/layout.tsx)):**
  - Added a dedicated visit/map bar directly below `<SiteHeader />` with map pin icons ordered **Branch 1 (Primary)** followed by **Branch 2 (Secondary)**.
  - Clicking either branch toggles an expandable showroom visit card showing verification status (never fabricating unverified street addresses/coordinates), embedded OpenStreetMap preview & Google Maps link once Owner-configured, operating hours, direct phone link, and bilingual WhatsApp live location request (`+91 9819957018` / `+91 7559315089`).
- **Wood-Atelier Palette, Smooth Motion & Desktop Header Fit ([globals.css](file:///c:/Projects/SSF/src/app/globals.css), [WoodCraft3DShowcase.tsx](file:///c:/Projects/SSF/src/components/three/WoodCraft3DShowcase.tsx), [SiteHeader.tsx](file:///c:/Projects/SSF/src/components/layout/SiteHeader.tsx)):**
  - Harmonized UI palette around warm Alabaster (`#FBF8F3`), Sandstone Linen (`#F3ECE0`), Roasted Teak (`#2A1A11`), Honey Amber Teak (`#A86A28`), Antique Gold (`#E0B167`), and Forest Olive (`#2F523E`).
  - Replaced jarring spin animation on `<RotateCw />` in [WoodCraft3DShowcase.tsx](file:///c:/Projects/SSF/src/components/three/WoodCraft3DShowcase.tsx) with smoother animation text (`explodeHint`), subtle `ssf-fade-up` note transitions, and staggered hero entrance (`.ssf-hero-enter` with `prefers-reduced-motion` guard).
  - Adjusted `xl` navbar spacing in [SiteHeader.tsx](file:///c:/Projects/SSF/src/components/layout/SiteHeader.tsx) so all links (including `Studio Desk` & `Sign Out`) and `Cart 0` fit with `32px` right margin at `1280×800`.
- **Verified:** `npx tsc --noEmit`, `npm run lint` (`0` errors, `0` warnings), `npm run build` (`47/47` routes), `node --test tests/core.test.mjs` (`4/4` pass), and live browser verification on `http://localhost:3099` (`1280×800` & `390×844`) across `/`, `/contact`, and `/craftsmanship` with zero console errors and zero horizontal overflow.
