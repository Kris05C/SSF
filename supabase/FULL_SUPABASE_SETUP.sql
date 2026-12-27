-- ============================================================================
-- SHIV SAGAR FURNITURE — Complete Supabase PostgreSQL Setup (All-In-One)
-- Run this single script in your Supabase Dashboard → SQL Editor.
-- Covers: Schema, RLS Security Policies, Indexes, Storage Bucket,
-- Verified Malad West & Kandivali West Branches (15+ Years), Categories,
-- Products, Testimonials, and Default Business Settings.
-- ============================================================================

-- 1. TABLES
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  timber_species TEXT NOT NULL,
  finish_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  dimensions_cm TEXT NOT NULL,
  price_inr INTEGER NOT NULL CHECK (price_inr > 0),
  compare_at_inr INTEGER,
  lead_time_weeks INTEGER NOT NULL DEFAULT 4,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_customizable BOOLEAN NOT NULL DEFAULT TRUE,
  image_url TEXT NOT NULL,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  care_notes TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('quote', 'custom', 'showroom', 'trade')),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  city TEXT NOT NULL,
  product_id BIGINT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT,
  preferred_timber TEXT,
  preferred_finish TEXT,
  dimensions_note TEXT,
  budget_band TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'quoted', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'footer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auth_uid UUID UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'customer')),
  branch_scope TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  pincode TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'card', 'cod_advance')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'advance_paid', 'paid', 'failed')),
  order_status TEXT NOT NULL DEFAULT 'awaiting_payment' CHECK (order_status IN ('awaiting_payment', 'confirmed', 'in_workshop', 'dispatched', 'delivered', 'cancelled')),
  subtotal_inr INTEGER NOT NULL,
  gst_inr INTEGER NOT NULL DEFAULT 0,
  total_inr INTEGER NOT NULL,
  advance_required_inr INTEGER NOT NULL,
  advance_paid_inr INTEGER NOT NULL DEFAULT 0,
  balance_due_inr INTEGER NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  items_json JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'sandbox',
  gateway_order_id TEXT NOT NULL,
  gateway_payment_id TEXT UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  method TEXT NOT NULL CHECK (method IN ('upi', 'card')),
  amount_inr INTEGER NOT NULL,
  is_advance BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'captured', 'failed')),
  failure_reason TEXT,
  webhook_verified BOOLEAN NOT NULL DEFAULT FALSE,
  raw_payload TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS branches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  branch_type TEXT NOT NULL CHECK (branch_type IN ('primary', 'secondary')),
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  landmark TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL,
  whatsapp_digits TEXT NOT NULL,
  business_hours TEXT NOT NULL DEFAULT 'Mon–Sun: 10:00 AM – 9:00 PM',
  map_url TEXT NOT NULL DEFAULT '',
  latitude TEXT NOT NULL DEFAULT '',
  longitude TEXT NOT NULL DEFAULT '',
  manager_name TEXT NOT NULL DEFAULT '',
  manager_phone TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  verification_notes TEXT NOT NULL DEFAULT '',
  verified_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_value TEXT,
  new_value TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  branch_slug TEXT NOT NULL DEFAULT 'primary',
  service_type TEXT NOT NULL CHECK (service_type IN ('showroom_visit', 'home_measurement', 'video_consultation')),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  locality TEXT NOT NULL DEFAULT '',
  preferred_date TEXT NOT NULL,
  preferred_slot TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  assigned_staff TEXT NOT NULL DEFAULT 'Chandrabhan Ramsamujh Chaurasiya',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_name TEXT NOT NULL,
  locality TEXT NOT NULL,
  project_type TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  quote TEXT NOT NULL,
  branch_slug TEXT NOT NULL DEFAULT 'primary',
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  title TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  actor_name TEXT NOT NULL DEFAULT 'Shiv Sagar Desk',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. INDEXES
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_users_auth_uid ON users(auth_uid);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(LOWER(customer_email));
CREATE INDEX IF NOT EXISTS idx_payment_transactions_order_id ON payment_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_appointments_branch_date ON appointments(branch_slug, preferred_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_order_events_order_id ON order_events(order_id);

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read categories" ON categories;
CREATE POLICY "Public can read categories" ON categories FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Public can read products" ON products;
CREATE POLICY "Public can read products" ON products FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Public can read branches" ON branches;
CREATE POLICY "Public can read branches" ON branches FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Public can read business_settings" ON business_settings;
CREATE POLICY "Public can read business_settings" ON business_settings FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Public can read testimonials" ON testimonials;
CREATE POLICY "Public can read testimonials" ON testimonials FOR SELECT TO anon, authenticated USING (is_featured = TRUE);

DROP POLICY IF EXISTS "Public can insert inquiries" ON inquiries;
CREATE POLICY "Public can insert inquiries" ON inquiries FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Public can insert newsletter" ON newsletter_subscribers;
CREATE POLICY "Public can insert newsletter" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Public can insert appointments" ON appointments;
CREATE POLICY "Public can insert appointments" ON appointments FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "Users can read own orders" ON orders;
CREATE POLICY "Users can read own orders" ON orders FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM users u WHERE u.id = orders.user_id AND u.auth_uid = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Users can read own order events" ON order_events;
CREATE POLICY "Users can read own order events" ON order_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = order_events.order_id AND u.auth_uid = (SELECT auth.uid())));

-- 4. STORAGE BUCKET (permission-safe in case storage.objects is managed via Dashboard)
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public) VALUES ('ssf-media', 'ssf-media', TRUE)
  ON CONFLICT (id) DO NOTHING;

  DROP POLICY IF EXISTS "Public read ssf-media" ON storage.objects;
  CREATE POLICY "Public read ssf-media" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'ssf-media');
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped storage bucket/policy setup (configure ssf-media in Storage UI if needed): %', SQLERRM;
END $$;

-- 5. SEED VERIFIED MUMBAI BRANCHES (MALAD WEST & KANDIVALI WEST — 15+ YEARS IN BUSINESS)
INSERT INTO branches (
  slug, branch_type, name, address, city, landmark,
  phone, whatsapp_digits, business_hours, map_url,
  latitude, longitude, manager_name, manager_phone,
  verification_status, verification_notes, verified_at
) VALUES
(
  'primary', 'primary',
  'Shiv Sagar Furniture — Malad West (Charkop Naka)',
  'Opposite Tata Power House, Charkop Naka, Marve Road, Malad West',
  'Mumbai, Maharashtra 400064',
  'Opposite Tata Power House, Charkop Naka, Marve Road',
  '+91 9819957018', '919819957018', 'Mon–Sun: 10:00 AM – 9:00 PM',
  'https://www.google.com/maps/search/?api=1&query=Shiv+Sagar+Furniture+Opposite+Tata+Power+House+Charkop+Naka+Marve+Road+Malad+West+Mumbai+400064',
  '19.2056', '72.8323',
  'Chandrabhan Ramsamujh Chaurasiya', '+91 9819957018',
  'approved', 'Verified Malad West flagship showroom (15+ years in business).', NOW()
),
(
  'secondary', 'secondary',
  'Shiv Sagar Furniture — Kandivali West (Charkop)',
  'Ekta Nagar, Near Ganesh Nagar, Charkop, In Front of Abhyadaya Bank, Kandivali West',
  'Mumbai, Maharashtra 400067',
  'Ekta Nagar, Near Ganesh Nagar, In Front of Abhyadaya Bank',
  '+91 7559315089', '917559315089', 'Mon–Sun: 10:00 AM – 9:00 PM',
  'https://www.google.com/maps/search/?api=1&query=Shiv+Sagar+Furniture+Ekta+Nagar+Near+Ganesh+Nagar+Charkop+Abhyadaya+Bank+Kandivali+West+Mumbai+400067',
  '19.2148', '72.8268',
  'Chandrabhan Ramsamujh Chaurasiya', '+91 7559315089',
  'approved', 'Verified Kandivali West Charkop branch (15+ years in business).', NOW()
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO business_settings (key, value) VALUES
  ('founder_name', 'Chandrabhan Ramsamujh Chaurasiya'),
  ('manager_name', 'Chandrabhan Ramsamujh Chaurasiya'),
  ('gstin', ''),
  ('support_email', 'concierge@shivsagarfurniture.com'),
  ('payment_policy', 'Full UPI, Full Card, or Cash on Delivery with 20% online advance and 80% balance payable at delivery.'),
  ('warranty_policy', '10-year structural joinery warranty on seasoned solid teak and sheesham frames; invoice-backed service across Malad, Kandivali & Mumbai.')
ON CONFLICT (key) DO NOTHING;

-- 6. SEED CATEGORIES & PRODUCTS
INSERT INTO categories (slug, name, tagline, description, image_url, sort_order) VALUES
  ('living-room', 'Living Room', 'Grounded timber silhouettes for serene gathering spaces', 'Handcrafted solid teakwood sofas, sofa-cum-beds, architectural coffee tables, woven rattan lounge chairs, and media consoles.', '/images/hero-living.jpg', 1),
  ('dining-gathering', 'Dining & Gathering', 'Heirloom tables built for generations of shared meals', 'Full-stave solid teak and sheesham dining tables paired with hand-woven natural cane chairs and mortise-and-tenon benches.', '/images/collection-dining.jpg', 2),
  ('bedroom-sanctuary', 'Bedroom Sanctuary', 'Calm joinery, hydraulic beds & natural cane proportions', 'King and queen platform beds, hydraulic storage beds, woven cane headboards, and bedside tables.', '/images/collection-bedroom.jpg', 3),
  ('study-office', 'Study & Executive', 'Architectural desks and ergonomic office seating', 'Executive solid-teak desks, ergonomic office chairs, and bespoke library bookcases.', '/images/collection-study.jpg', 4),
  ('bespoke-storage', 'Bespoke Storage & Cupboards', 'Custom wardrobes, credenzas, and architectural cabinetry', 'Made-to-measure 3-door teak wardrobes, cupboards, slatted credenzas, and home mandirs.', '/images/craftsmanship-studio.jpg', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-LIV-001', 'aravalli-teak-3-seater-sofa', id, 'Aravalli Teak 3-Seater Sofa', 'Kiln-seasoned CP teak frame with unbleached Belgian linen upholstery', 'Anchored by exposed mortise-and-tenon rails and gently chamfered armrests, the Aravalli Sofa pairs architectural Indian joinery with deep pocket-sprung cushions.', 'Central Provinces (CP) Teak', '["Natural Satin Oil","Warm Honey Teak","Deep Espresso Stain"]'::jsonb, '218 × 90 × 76 cm', 74500, NULL, 4, TRUE, TRUE, TRUE, '/images/hero-living.jpg', '["/images/hero-living.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Dust weekly with a dry microfiber cloth. Re-nourish exposed teak twice yearly.' FROM categories WHERE slug = 'living-room'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-LIV-002', 'narmada-sculpted-coffee-table', id, 'Narmada Sculpted Coffee Table', 'Thick-slab solid sheesham top on monolithic timber plinths', 'Carved with soft organic chamfers along a 45 mm seasoned sheesham top supported by twin recessed slab legs.', 'North Indian Sheesham', '["Natural Matte Lacquer","Warm Amber Oil","Smoked Walnut"]'::jsonb, '135 × 75 × 38 cm', 24500, NULL, 3, TRUE, TRUE, TRUE, '/images/hero-living.jpg', '["/images/hero-living.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Use coasters under hot vessels and wipe spills promptly.' FROM categories WHERE slug = 'living-room'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-LIV-003', 'malabar-cane-lounge-chair', id, 'Malabar Woven Cane Lounge Chair', 'Raked solid teak frame with double-woven natural rattan', 'Reclined backrest and seat hand-caned in tight herringbone rattan for airy year-round comfort.', 'Seasoned Burma-Grade Teak', '["Natural Satin Oil","Warm Honey Teak"]'::jsonb, '68 × 74 × 76 cm', 21500, NULL, 3, TRUE, FALSE, TRUE, '/images/hero-living.jpg', '["/images/hero-living.jpg"]'::jsonb, 'Lightly mist underside of natural cane once every six months.' FROM categories WHERE slug = 'living-room'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-LIV-004', 'marve-convertible-teak-sofa-cum-bed', id, 'Marve Convertible Teak Sofa-Cum-Bed', 'Space-saving solid teak 3-seater that glides into a double bed', 'Engineered for Mumbai apartments with heavy-duty pull-out timber undercarriage and concealed bedding storage.', 'Central Provinces (CP) Teak', '["Natural Satin Oil","Warm Honey Teak","Deep Espresso Stain"]'::jsonb, '205 × 92 × 82 cm', 49500, NULL, 3, TRUE, TRUE, TRUE, '/images/hero-living.jpg', '["/images/hero-living.jpg","/images/collection-bedroom.jpg"]'::jsonb, 'Vacuum crevices monthly and keep channels dust-free.' FROM categories WHERE slug = 'living-room'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-DIN-001', 'udaipur-8-seater-teak-dining-table', id, 'Udaipur 8-Seater Teak Dining Table', 'Full-length wedged mortise-and-tenon teak dining table', 'Highlights through-tenon corner joinery, tapered octagonal legs, and a silky hand-rubbed oil finish.', 'Central Provinces (CP) Teak', '["Natural Satin Oil","Warm Honey Teak","Antique Teak"]'::jsonb, '240 × 105 × 76 cm', 68000, NULL, 5, TRUE, TRUE, TRUE, '/images/collection-dining.jpg', '["/images/collection-dining.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Clean with a damp soft cloth followed by a dry wipe.' FROM categories WHERE slug = 'dining-gathering'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-DIN-002', 'jaipur-cane-back-dining-chair-set', id, 'Jaipur Cane-Back Dining Chair (Pair)', 'Sculpted teak frame, breathable cane backrest, boucle seat pad', 'Curved solid teak rails embrace an airy hand-woven rattan backrest with stain-resistant upholstery.', 'Seasoned Teak & Natural Cane', '["Natural Satin Oil","Warm Honey Teak"]'::jsonb, '52 × 54 × 84 cm', 23000, NULL, 3, TRUE, FALSE, TRUE, '/images/collection-dining.jpg', '["/images/collection-dining.jpg"]'::jsonb, 'Spot-clean fabric with mild pH-neutral foam.' FROM categories WHERE slug = 'dining-gathering'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-BED-001', 'sagar-cane-king-platform-bed', id, 'Sagar Woven Cane King Platform Bed', 'Rounded solid sheesham headboard inset with artisanal cane', 'Crafted with reinforced center-beam support, silent felt-lined slat rails, and optional concealed storage.', 'North Indian Sheesham & Cane', '["Warm Amber Oil","Natural Matte Lacquer","Deep Espresso Stain"]'::jsonb, '212 × 192 × 112 cm', 56000, NULL, 4, TRUE, TRUE, TRUE, '/images/collection-bedroom.jpg', '["/images/collection-bedroom.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Check slat tension once after first monsoon season.' FROM categories WHERE slug = 'bedroom-sanctuary'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-BED-002', 'sagar-rattan-bedside-table', id, 'Sagar Rattan Bedside Table', 'Single-drawer solid sheesham nightstand with lower open shelf', 'Soft-close rattan-faced drawer with carved finger pull and generous lower book shelf.', 'North Indian Sheesham & Cane', '["Warm Amber Oil","Natural Matte Lacquer"]'::jsonb, '52 × 42 × 56 cm', 13500, NULL, 2, TRUE, FALSE, TRUE, '/images/collection-bedroom.jpg', '["/images/collection-bedroom.jpg"]'::jsonb, 'Avoid placing unglazed wet ceramics directly on oiled wood.' FROM categories WHERE slug = 'bedroom-sanctuary'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-BED-003', 'charkop-hydraulic-double-storage-bed', id, 'Charkop Hydraulic Double Storage Bed', 'Full box-storage queen/king bed with soft-lift hydraulic struts', 'A perennial bestseller at our Malad West & Kandivali West showrooms with full box storage and heavy-duty gas lifts.', 'North Indian Sheesham', '["Warm Amber Oil","Smoked Walnut","Natural Matte Lacquer"]'::jsonb, '208 × 162 × 106 cm', 42500, NULL, 3, TRUE, FALSE, TRUE, '/images/collection-bedroom.jpg', '["/images/collection-bedroom.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Wipe interior storage ply dry during peak monsoon.' FROM categories WHERE slug = 'bedroom-sanctuary'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-STD-001', 'deccan-executive-teak-desk', id, 'Deccan Executive Teak Writing Desk', 'Double-pedestal solid teak desk with brushed solid brass pulls', 'Integrates six dovetailed drawers, concealed rear cable routing, and hand-finished brass pulls.', 'Central Provinces (CP) Teak', '["Natural Satin Oil","Smoked Walnut","Warm Honey Teak"]'::jsonb, '165 × 80 × 76 cm', 46500, NULL, 4, TRUE, TRUE, TRUE, '/images/collection-study.jpg', '["/images/collection-study.jpg","/images/craftsmanship-studio.jpg"]'::jsonb, 'Condition brass pulls with dry flannel.' FROM categories WHERE slug = 'study-office'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-STD-002', 'deccan-leather-study-chair', id, 'Deccan Teak & Saddle Leather Study Chair', 'Sculpted timber armrests with vegetable-tanned cognac leather', 'Pairs a steam-bent teak backrest rail with supple full-grain cognac leather upholstery.', 'Seasoned Burma-Grade Teak', '["Natural Satin Oil + Cognac Leather","Smoked Walnut + Espresso Leather"]'::jsonb, '62 × 60 × 82 cm', 22500, NULL, 3, TRUE, FALSE, TRUE, '/images/collection-study.jpg', '["/images/collection-study.jpg"]'::jsonb, 'Apply natural leather balm annually.' FROM categories WHERE slug = 'study-office'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-STD-003', 'malad-ergonomic-executive-office-chair', id, 'Malad Ergonomic Executive & Office Chair', 'Contoured lumbar support, steel chrome base & solid wood armrests', 'Built for home offices and Mumbai studios with synchronized tilt-lock and smooth casters.', 'Steel Frame & Teak Armrest Trim', '["Espresso Leatherette + Teak","Charcoal Mesh + Walnut"]'::jsonb, '64 × 62 × 114 cm', 11800, NULL, 1, TRUE, FALSE, TRUE, '/images/collection-study.jpg', '["/images/collection-study.jpg"]'::jsonb, 'Wipe casters quarterly and clean steel base dry.' FROM categories WHERE slug = 'study-office'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-STR-001', 'kaveri-slatted-teak-credenza', id, 'Kaveri Slatted Teak Credenza', 'Architectural tambour-inspired media & dining sideboard', 'Hand-milled vertical teak slats, adjustable interior shelving, soft-close brass hinges, and rear ventilation.', 'Central Provinces (CP) Teak', '["Natural Satin Oil","Warm Honey Teak","Deep Espresso Stain"]'::jsonb, '180 × 45 × 78 cm', 44000, NULL, 4, TRUE, TRUE, TRUE, '/images/craftsmanship-studio.jpg', '["/images/craftsmanship-studio.jpg","/images/hero-living.jpg"]'::jsonb, 'Level adjustable brass floor glides during installation.' FROM categories WHERE slug = 'bespoke-storage'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, slug, category_id, name, subtitle, description, timber_species, finish_options, dimensions_cm, price_inr, compare_at_inr, lead_time_weeks, in_stock, is_featured, is_customizable, image_url, gallery_urls, care_notes)
SELECT 'SSF-STR-002', 'ekta-3-door-teak-wardrobe-cupboard', id, 'Ekta 3-Door Teak Wardrobe & Cupboard', 'Full-height solid wood almirah with locker drawer & mirror option', 'Custom-proportioned bedroom cupboard with deep hanging bays, adjustable shelves, and lockable drawer.', 'Central Provinces (CP) Teak', '["Warm Honey Teak","Natural Satin Oil","Deep Espresso Stain"]'::jsonb, '150 × 58 × 210 cm', 58500, NULL, 4, TRUE, FALSE, TRUE, '/images/craftsmanship-studio.jpg', '["/images/craftsmanship-studio.jpg","/images/collection-bedroom.jpg"]'::jsonb, 'Leave 2 cm airflow gap from damp exterior walls.' FROM categories WHERE slug = 'bespoke-storage'
ON CONFLICT (sku) DO NOTHING;

-- 7. SEED CLIENT TESTIMONIALS
INSERT INTO testimonials (customer_name, locality, project_type, rating, quote, branch_slug, is_featured)
SELECT 'Rajesh & Sunita Patel', 'Charkop Sector 3, Kandivali West', 'Custom King Hydraulic Bed & 3-Door Teak Wardrobe', 5, 'We ordered our entire bedroom set from Shiv Sagar Furniture near Ekta Nagar. Their measurements were exact for our Mumbai flat and the teakwood finish looks rich even after years of monsoon seasons.', 'secondary', TRUE
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE customer_name = 'Rajesh & Sunita Patel');

INSERT INTO testimonials (customer_name, locality, project_type, rating, quote, branch_slug, is_featured)
SELECT 'Vikram Deshmukh', 'Marve Road, Malad West', '8-Seater CP Teak Dining Table & Sofa-Cum-Bed', 5, 'Known them for over a decade near Charkop Naka. Honest guidance on solid teak vs sheesham, fair pricing, and on-time home delivery without any hidden charges.', 'primary', TRUE
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE customer_name = 'Vikram Deshmukh');

INSERT INTO testimonials (customer_name, locality, project_type, rating, quote, branch_slug, is_featured)
SELECT 'Dr. Sneha Kulkarni', 'Evershine Nagar, Malad West', 'Clinic Reception & Executive Desk Setup', 5, 'Booked a home & clinic measurement visit online. Their craftsman visited the next day, shared timber swatches, and delivered sturdy office desks and ergonomic chairs right on schedule.', 'primary', TRUE
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE customer_name = 'Dr. Sneha Kulkarni');
