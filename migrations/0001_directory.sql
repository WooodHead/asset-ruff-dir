CREATE TABLE IF NOT EXISTS discovered_dam_tools (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  stars INTEGER NOT NULL DEFAULT 0,
  source_updated_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'auto_indexed',
  discovered_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS idx_discovered_dam_status_time
  ON discovered_dam_tools (status, discovered_at DESC, stars DESC);

CREATE TABLE IF NOT EXISTS discovery_runs (
  day TEXT PRIMARY KEY,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  attempts INTEGER NOT NULL DEFAULT 0,
  result_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS analytics_visitors (
  visitor_id TEXT PRIMARY KEY,
  visit_count INTEGER NOT NULL DEFAULT 1,
  last_seen_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_name TEXT NOT NULL,
  target_slug TEXT NOT NULL DEFAULT '',
  entry_point TEXT NOT NULL DEFAULT '/',
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time
  ON analytics_events (event_name, created_at DESC);

CREATE TABLE IF NOT EXISTS directory_submissions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  domain TEXT NOT NULL,
  topic TEXT NOT NULL,
  summary TEXT NOT NULL,
  offer TEXT NOT NULL DEFAULT '',
  tier TEXT NOT NULL DEFAULT 'standard',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  approved_at INTEGER
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_dir_submissions_domain_tier
  ON directory_submissions (domain, tier);

CREATE INDEX IF NOT EXISTS idx_dir_submissions_status_tier
  ON directory_submissions (status, tier, approved_at DESC);

CREATE INDEX IF NOT EXISTS idx_dir_submissions_account_time
  ON directory_submissions (account_id, created_at DESC);
