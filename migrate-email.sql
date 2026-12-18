-- 为已有数据库添加邮箱字段（新部署不需要执行：schema.sql 已包含）
ALTER TABLE users ADD COLUMN email TEXT COLLATE NOCASE;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL AND email <> '';
UPDATE users SET email = 'raycao0508@gmail.com' WHERE username = 'raycao0508' AND (email IS NULL OR email = '');
