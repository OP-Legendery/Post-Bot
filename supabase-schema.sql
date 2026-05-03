-- ============================================================
-- POSTBOT AI — SUPABASE DATABASE SCHEMA (India Edition)
-- Updated: Razorpay payments · ₹6,999/month · Support tickets
-- Run this entire file in Supabase SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ── CUSTOMERS TABLE ─────────────────────────────────────────
CREATE TABLE customers (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at        TIMESTAMPTZ DEFAULT NOW(),

  -- Business info (from Typebot onboarding)
  business_name     TEXT NOT NULL,
  owner_name        TEXT,
  email             TEXT UNIQUE NOT NULL,
  phone             TEXT,
  niche             TEXT,
  tone              TEXT,
  target_audience   TEXT,
  brand_colors      TEXT,
  logo_url          TEXT,

  -- Platform preferences
  platforms         TEXT[],
  posting_frequency TEXT DEFAULT 'daily',
  posting_time      TEXT DEFAULT '09:00',

  -- Account status
  status            TEXT DEFAULT 'pending',  -- pending | active | paused | cancelled
  plan              TEXT DEFAULT 'pro',
  plan_price_paise  INT DEFAULT 699900,       -- ₹6,999 in paise

  -- Razorpay India Payment Fields
  razorpay_customer_id        TEXT,
  razorpay_subscription_id    TEXT,
  razorpay_payment_id         TEXT,
  razorpay_payment_link_id    TEXT,

  -- Buffer
  buffer_profile_ids  TEXT[],

  -- Misc
  notes             TEXT,
  last_post_at      TIMESTAMPTZ,
  next_post_at      TIMESTAMPTZ
);


-- ── POSTS TABLE ─────────────────────────────────────────────
CREATE TABLE posts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id     UUID REFERENCES customers(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),

  platform        TEXT NOT NULL,
  content         TEXT NOT NULL,
  hashtags        TEXT,
  image_prompt    TEXT,
  image_url       TEXT,

  status          TEXT DEFAULT 'queued',   -- queued | posted | failed
  scheduled_at    TIMESTAMPTZ,
  posted_at       TIMESTAMPTZ,

  buffer_post_id  TEXT,
  error_message   TEXT
);


-- ── ANALYTICS TABLE ─────────────────────────────────────────
CREATE TABLE analytics (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id     UUID REFERENCES customers(id) ON DELETE CASCADE,
  recorded_at     TIMESTAMPTZ DEFAULT NOW(),
  week_start      DATE,

  total_reach     INT DEFAULT 0,
  total_likes     INT DEFAULT 0,
  total_comments  INT DEFAULT 0,
  total_shares    INT DEFAULT 0,
  follower_growth INT DEFAULT 0,
  top_post_id     UUID REFERENCES posts(id),
  top_post_reach  INT DEFAULT 0
);


-- ── REPORTS TABLE ────────────────────────────────────────────
CREATE TABLE reports (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id     UUID REFERENCES customers(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  report_date     DATE,
  email_sent      BOOLEAN DEFAULT FALSE,
  email_sent_at   TIMESTAMPTZ,
  report_html     TEXT
);


-- ── OUTREACH TABLE ───────────────────────────────────────────
CREATE TABLE outreach (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at      TIMESTAMPTZ DEFAULT NOW(),

  business_name   TEXT,
  email           TEXT,
  phone           TEXT,          -- Indian mobile number (10 digits or +91...)
  whatsapp        TEXT,          -- WhatsApp number if different
  instagram       TEXT,          -- Instagram handle
  city            TEXT,
  state           TEXT,          -- Indian state
  niche           TEXT,

  status          TEXT DEFAULT 'pending',  -- pending | sent | replied | converted
  channel         TEXT,                    -- email | whatsapp | whatsapp+email
  sent_at         TIMESTAMPTZ,
  reply_at        TIMESTAMPTZ,
  converted_at    TIMESTAMPTZ,
  customer_id     UUID REFERENCES customers(id)
);


-- ── SUPPORT TICKETS TABLE ────────────────────────────────────
-- NEW: Tracks all customer support requests and AI auto-replies
CREATE TABLE support_tickets (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  customer_email  TEXT,
  subject         TEXT,
  message         TEXT,
  ai_reply        TEXT,
  status          TEXT DEFAULT 'auto_replied',  -- auto_replied | escalated | resolved
  escalated_at    TIMESTAMPTZ,
  resolved_at     TIMESTAMPTZ
);


-- ── PAYMENTS TABLE ───────────────────────────────────────────
-- NEW: Log every payment received for your records
CREATE TABLE payments (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  customer_id           UUID REFERENCES customers(id),
  customer_email        TEXT,
  razorpay_payment_id   TEXT UNIQUE,
  amount_paise          INT,
  amount_inr            NUMERIC(10,2),
  status                TEXT DEFAULT 'captured',
  payment_method        TEXT,    -- upi | card | netbanking | wallet
  notes                 JSONB
);


-- ── INDEXES ──────────────────────────────────────────────────
CREATE INDEX idx_customers_status   ON customers(status);
CREATE INDEX idx_customers_email    ON customers(email);
CREATE INDEX idx_posts_customer     ON posts(customer_id);
CREATE INDEX idx_posts_status       ON posts(status);
CREATE INDEX idx_posts_scheduled    ON posts(scheduled_at);
CREATE INDEX idx_analytics_customer ON analytics(customer_id);
CREATE INDEX idx_outreach_status    ON outreach(status);
CREATE INDEX idx_support_email      ON support_tickets(customer_email);
CREATE INDEX idx_payments_customer  ON payments(customer_id);


-- ── ROW LEVEL SECURITY ────────────────────────────────────────
ALTER TABLE customers       ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts           ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics       ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports         ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach        ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments        ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access" ON customers       FOR ALL USING (true);
CREATE POLICY "Service role full access" ON posts           FOR ALL USING (true);
CREATE POLICY "Service role full access" ON analytics       FOR ALL USING (true);
CREATE POLICY "Service role full access" ON reports         FOR ALL USING (true);
CREATE POLICY "Service role full access" ON outreach        FOR ALL USING (true);
CREATE POLICY "Service role full access" ON support_tickets FOR ALL USING (true);
CREATE POLICY "Service role full access" ON payments        FOR ALL USING (true);


-- ── HELPER VIEWS ─────────────────────────────────────────────
CREATE VIEW active_customers_due AS
SELECT * FROM customers
WHERE status = 'active'
  AND (next_post_at IS NULL OR next_post_at <= NOW());

-- Monthly revenue view (in ₹)
CREATE VIEW monthly_revenue AS
SELECT
  DATE_TRUNC('month', created_at) AS month,
  COUNT(*) AS payment_count,
  SUM(amount_inr) AS total_inr
FROM payments
WHERE status = 'captured'
GROUP BY 1
ORDER BY 1 DESC;

-- Active customers count by plan
CREATE VIEW customer_stats AS
SELECT
  status,
  COUNT(*) AS count,
  SUM(plan_price_paise) / 100.0 AS monthly_revenue_inr
FROM customers
GROUP BY status;


-- ── DONE ─────────────────────────────────────────────────────
-- PostBot AI India database is ready!
-- 7 tables: customers, posts, analytics, reports, outreach, support_tickets, payments
-- Copy Supabase URL + service_role key into n8n credentials.
