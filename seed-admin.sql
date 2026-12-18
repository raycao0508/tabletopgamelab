-- 初始管理员账号（用户名 raycao0508）
-- 首次部署时执行一次；登录后请立刻在“我的账号”页面修改密码
INSERT OR IGNORE INTO users (username, email, password_hash, role, disabled, created_at) VALUES
('raycao0508', 'raycao0508@gmail.com', 'pbkdf2$100000$8kMrdFMP/NxFEXrDcqwQng==$l7hv5egeNeGAWX4+8a5wsGhCqIRNwH27wXnXy7J0htE=', 'admin', 0, 0);
