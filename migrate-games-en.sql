-- 为已有数据库添加桌游英文标题/简介字段
ALTER TABLE games ADD COLUMN title_en TEXT NOT NULL DEFAULT '';
ALTER TABLE games ADD COLUMN description_en TEXT NOT NULL DEFAULT '';
UPDATE games SET title_en = 'Flip 7 · Qinglan Edition' WHERE slug = 'flip7' AND (title_en IS NULL OR title_en = '');
UPDATE games SET description_en = 'A push-your-luck card game featuring Tsinghua''s four great scholars and Qinglan campus venue cards, with 2–4 player online play.' WHERE slug = 'flip7' AND (description_en IS NULL OR description_en = '');
