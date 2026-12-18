import { json } from '../_lib/auth.js';

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, slug, title, title_en, description, description_en, cover, url, online, sort FROM games WHERE enabled = 1 ORDER BY sort ASC, id ASC'
    ).all();
    return json({ games: results || [] });
  } catch (e) {
    return json({ games: [], error: '读取桌游列表失败' }, 500);
  }
}
