-- A listing is "verified" while its maker's site carries our badge, linking
-- to that listing's own page with a followed link. One row per listing page.
CREATE TABLE IF NOT EXISTS badge_verifications (
  path              TEXT PRIMARY KEY,   -- e.g. /resources/uibrik or /launches/resizedeck
  site              TEXT NOT NULL,      -- the URL we check
  verified_at       INTEGER,            -- last time the badge was found; null = not verified
  first_verified_at INTEGER,
  checked_at        INTEGER NOT NULL,   -- last check of any kind
  misses            INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS badge_verifications_verified ON badge_verifications (verified_at);
