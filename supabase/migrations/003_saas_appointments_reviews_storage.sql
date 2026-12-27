-- SHIV SAGAR FURNITURE — SaaS Client Handling Migration 003
-- Adds Showroom/Home Measurement Appointments, Verified Client Testimonials,
-- Order Workshop Milestone Events, Supabase Auth user linking, Indexes, and RLS.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS auth_uid UUID UNIQUE;

CREATE INDEX IF NOT EXISTS idx_users_auth_uid ON users(auth_uid);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(LOWER(customer_email));
CREATE INDEX IF NOT EXISTS idx_payment_transactions_order_id ON payment_transactions(order_id);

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

CREATE INDEX IF NOT EXISTS idx_appointments_branch_date ON appointments(branch_slug, preferred_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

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

CREATE INDEX IF NOT EXISTS idx_order_events_order_id ON order_events(order_id);

-- Enable Row-Level Security (RLS) on all new tables
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_events ENABLE ROW LEVEL SECURITY;

-- Public read access for featured testimonials
DROP POLICY IF EXISTS "Public can read testimonials" ON testimonials;
CREATE POLICY "Public can read testimonials"
  ON testimonials FOR SELECT
  TO anon, authenticated
  USING (is_featured = TRUE);

-- Public can submit showroom/measurement appointments (server API validates & generates ref code)
DROP POLICY IF EXISTS "Public can insert appointments" ON appointments;
CREATE POLICY "Public can insert appointments"
  ON appointments FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending');

-- Public can submit inquiries & newsletter signups when using anon key
DROP POLICY IF EXISTS "Public can insert inquiries" ON inquiries;
CREATE POLICY "Public can insert inquiries"
  ON inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Public can insert newsletter" ON newsletter_subscribers;
CREATE POLICY "Public can insert newsletter"
  ON newsletter_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- Authenticated users can read their own orders and order milestone events via auth_uid
DROP POLICY IF EXISTS "Users can read own orders" ON orders;
CREATE POLICY "Users can read own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = orders.user_id
        AND u.auth_uid = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can read own order events" ON order_events;
CREATE POLICY "Users can read own order events"
  ON order_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      JOIN users u ON u.id = o.user_id
      WHERE o.id = order_events.order_id
        AND u.auth_uid = (SELECT auth.uid())
    )
  );

-- Storage bucket for catalog & custom-order imagery (permission-safe)
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('ssf-media', 'ssf-media', TRUE)
  ON CONFLICT (id) DO NOTHING;

  DROP POLICY IF EXISTS "Public read ssf-media" ON storage.objects;
  CREATE POLICY "Public read ssf-media"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'ssf-media');
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped storage bucket/policy setup: %', SQLERRM;
END $$;
