-- Pratham Hub Dynamic CMS & Ecosystem Database (Cloudflare D1 SQL)

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand_name TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  mission_badge TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  footer_note TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Document Tools',
  status TEXT NOT NULL DEFAULT 'LIVE' CHECK (status IN ('LIVE', 'COMING_SOON')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  is_visible INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  product_interest TEXT NOT NULL DEFAULT 'General',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'resolved')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'super_admin',
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until_epoch INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO site_settings (
  id, brand_name, hero_title, hero_subtitle, mission_badge,
  contact_phone, contact_email, footer_note, updated_at
) VALUES (
  1,
  'Pratham',
  '100% Free, Zero-Upload & Privacy-First Digital Tools for India',
  'Built with love for citizens, students, and businesses — fast, offline-ready tools with zero registration and complete privacy.',
  'Pratham Open & Free Initiative • Zero Data Sold',
  '+91-00000-00000',
  'contact@srdigitalsolution.in',
  'Pratham Ecosystem — 100% Free, Secure & Privacy-First Tools for India',
  '2026-12-01T00:00:00.000Z'
);

INSERT OR IGNORE INTO products (slug, name, tagline, description, url, category, status, sort_order, is_visible)
VALUES
  (
    'prathamdocs',
    'PrathamDocs',
    '100% Free & Offline Document Tools Suite',
    'All-in-one browser document suite: Merge PDF, Split PDF, Exam Photo & Signature Maker, KB Compressor, and more with 0 KB uploaded.',
    'https://prathamdocs.srdigitalsolution.in',
    'Document Suite',
    'LIVE',
    1,
    1
  ),
  (
    'pratham-upcoming',
    'More Pratham Free Products',
    'Privacy-First Open Utilities for India',
    'More 100% free, zero-upload tools under the Pratham ecosystem are on the way — suggest your idea in the form below!',
    '#enquiry',
    'Upcoming Suite',
    'COMING_SOON',
    2,
    1
  );
