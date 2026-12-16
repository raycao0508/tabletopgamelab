-- 初始管理员账号（用户名 raycao0508）
-- 首次部署时执行一次；登录后请立刻在“我的账号”页面修改密码
INSERT OR IGNORE INTO users (username, password_hash, role, disabled, created_at) VALUES
('raycao0508', 'pbkdf2$120000$lrYT6uPH6xc5pA3HnvbsGA==$gMk0bNAKvSNgrBHmSIP5F4xzx0aTPb7Eg0VOu6qnNnQ=', 'admin', 0, 0);
