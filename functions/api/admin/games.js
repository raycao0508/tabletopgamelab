import { json, requireAdmin } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const { res } = await requireAdmin(request, env);
  if (res) return res;
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, slug, title, title_en, description, description_en, cover, url, online, enabled, sort FROM games ORDER BY sort ASC, id ASC'
    ).all();
    return json({ games: results || [] });
  } catch (e) {
    return json({ error: '读取桌游失败：' + (e.message || '数据库错误') }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const { res: authRes } = await requireAdmin(request, env);
  if (authRes) return authRes;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: '请求格式错误' }, 400);
  }
  const action = String(body.action || '');
  try {
    if (action === 'delete') {
      const id = Number(body.id);
      if (!id) return json({ error: '缺少桌游 id' }, 400);
      await env.DB.prepare('DELETE FROM games WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
    if (action === 'save') {
      const id = Number(body.id) || 0;
      const slug = String(body.slug || '').trim().toLowerCase();
      const title = String(body.title || '').trim();
      const titleEn = String(body.title_en || '').trim();
      const url = String(body.url || '').trim();
      const description = String(body.description || '').trim();
      const descriptionEn = String(body.description_en || '').trim();
      const cover = String(body.cover || '').trim();
      const online = body.online ? 1 : 0;
      const enabled = body.enabled ? 1 : 0;
      const sort = Number.isFinite(Number(body.sort)) ? Number(body.sort) : 0;
      if (!slug || !title || !url) return json({ error: 'slug、标题、链接为必填项' }, 400);
      if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return json({ error: 'slug 只能包含小写字母、数字和连字符' }, 400);
      const now = Date.now();
      if (id) {
        await env.DB.prepare(
          'UPDATE games SET slug = ?, title = ?, title_en = ?, description = ?, description_en = ?, cover = ?, url = ?, online = ?, enabled = ?, sort = ?, updated_at = ? WHERE id = ?'
        ).bind(slug, title, titleEn, description, descriptionEn, cover, url, online, enabled, sort, now, id).run();
      } else {
        await env.DB.prepare(
          'INSERT INTO games (slug, title, title_en, description, description_en, cover, url, online, enabled, sort, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(slug, title, titleEn, description, descriptionEn, cover, url, online, enabled, sort, now, now).run();
      }
      return json({ ok: true });
    }
    return json({ error: '未知操作' }, 400);
  } catch (e) {
    return json({ error: '操作失败：' + (e.message || '数据库错误') }, 500);
  }
}
