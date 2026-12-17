-- Launches: products makers submit themselves. The product itself is a row in
-- `items` (section 'launches'), reviewed like everything else; this table
-- holds what only a launch has: its plan, its day, its badge and its payment.
CREATE TABLE launches (
  item_id          TEXT PRIMARY KEY REFERENCES items (id),
  slug             TEXT NOT NULL UNIQUE,
  -- list: a page only. free: a launch day, needs the badge. featured: paid day.
  plan             TEXT NOT NULL DEFAULT 'list' CHECK (plan IN ('list', 'free', 'featured')),
  launch_date      TEXT,              -- YYYY-MM-DD (UTC), null for 'list'
  -- Secret the maker's browser holds to finish or change their launch.
  token            TEXT NOT NULL,
  badge_found_at   INTEGER,           -- last time the badge was seen on their site
  badge_checked_at INTEGER,
  badge_misses     INTEGER NOT NULL DEFAULT 0,
  payment_status   TEXT NOT NULL DEFAULT 'none' CHECK (payment_status IN ('none', 'pending', 'paid', 'refunded')),
  payment_id       TEXT,
  checkout_id      TEXT,
  amount           INTEGER,           -- cents
  paid_at          INTEGER,
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL
);
CREATE INDEX launches_date ON launches (launch_date, plan);

-- Sponsor spots bought for a week: one on the home page, one on item pages.
CREATE TABLE sponsors (
  id               TEXT PRIMARY KEY,
  spot             TEXT NOT NULL CHECK (spot IN ('home', 'page')),
  status           TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'approved', 'rejected', 'refunded')),
  week_start       TEXT NOT NULL,     -- YYYY-MM-DD, a Monday (UTC)
  title            TEXT NOT NULL,
  url              TEXT NOT NULL,
  tagline          TEXT NOT NULL,
  logo             TEXT,
  name             TEXT NOT NULL,
  email            TEXT NOT NULL,
  token            TEXT NOT NULL,
  payment_id       TEXT,
  checkout_id      TEXT,
  amount           INTEGER,
  paid_at          INTEGER,
  review_note      TEXT,
  created_at       INTEGER NOT NULL,
  reviewed_at      INTEGER
);
CREATE INDEX sponsors_week ON sponsors (spot, week_start, status);

-- Webhook deliveries already handled (Dodo retries; handle each once).
CREATE TABLE webhook_events (
  id          TEXT PRIMARY KEY,
  type        TEXT NOT NULL,
  received_at INTEGER NOT NULL
);
