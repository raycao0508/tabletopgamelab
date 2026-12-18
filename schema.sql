-- Tabletop Game Lab · D1 数据库结构
-- 在 Cloudflare D1 控制台或通过 wrangler d1 execute 执行本文件

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email TEXT COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL AND email <> '';

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  online INTEGER NOT NULL DEFAULT 1,
  enabled INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO games (slug, title, title_en, description, description_en, cover, url, online, enabled, sort, created_at, updated_at) VALUES
('flip7', 'Flip 7 · 清澜版', 'Flip 7 · Qinglan Edition', '清华国学四大导师 + 清澜校园场地牌的推运气卡牌游戏，支持 2–4 人联机对战。', 'A push-your-luck card game featuring Tsinghua''s four great scholars and Qinglan campus venue cards, with 2–4 player online play.', 'games/flip7/cover.jpg', 'games/flip7/', 1, 1, 10, 0, 0);
