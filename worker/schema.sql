-- Nuraan Perfumes — Order & Sequential GST Tax Invoice Schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS invoice_counters (
  fy_code TEXT PRIMARY KEY,
  last_seq INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_ref TEXT UNIQUE NOT NULL,
  invoice_no TEXT UNIQUE,
  invoice_token TEXT NOT NULL,
  razorpay_order_id TEXT UNIQUE,
  razorpay_payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'created', -- created | paid | failed
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  items_json TEXT NOT NULL,
  subtotal REAL NOT NULL,
  discount REAL NOT NULL DEFAULT 0,
  taxable_value REAL NOT NULL,
  cgst_amount REAL NOT NULL DEFAULT 0,
  sgst_amount REAL NOT NULL DEFAULT 0,
  igst_amount REAL NOT NULL DEFAULT 0,
  total_amount REAL NOT NULL,
  created_at TEXT NOT NULL,
  paid_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_rzp_order_id ON orders(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- Blog & Content Factory Schema (Edge SSR + AEO + SEO)
CREATE TABLE IF NOT EXISTS blog_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  pillar TEXT NOT NULL,               -- comparison | longevity | gifting | education
  buyer_stage TEXT NOT NULL,          -- awareness | consideration | decision | implementation
  target_keyword TEXT NOT NULL,
  cover_image TEXT NOT NULL DEFAULT '/assets/brand/nuraan-bottles-real.jpg',
  answer_block TEXT NOT NULL,         -- 40-60 word AEO direct answer
  body_html TEXT NOT NULL,
  faqs_json TEXT NOT NULL DEFAULT '[]',
  featured_products_json TEXT NOT NULL DEFAULT '[]',
  social_hooks_json TEXT NOT NULL DEFAULT '{}',
  reading_time_mins INTEGER NOT NULL DEFAULT 5,
  status TEXT NOT NULL DEFAULT 'published', -- draft | published
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blog_status_date ON blog_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_pillar ON blog_posts(pillar);
