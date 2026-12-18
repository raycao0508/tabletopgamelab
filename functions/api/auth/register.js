import {
  json, hashPassword, validateUsername, validatePassword, validateEmail, createSession,
} from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: '请求格式错误' }, 400);
  }
  const username = String(body.username || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!validateUsername(username)) {
    return json({ error: '用户名需为 3–24 位字母、数字、下划线或中文' }, 400);
  }
  if (!validateEmail(email)) {
    return json({ error: '请输入正确的邮箱地址' }, 400);
  }
  if (!validatePassword(password)) {
    return json({ error: '密码需为 6–72 位' }, 400);
  }
  try {
    const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
    if (existing) return json({ error: '该用户名已被使用' }, 409);
    const existingEmail = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existingEmail) return json({ error: '该邮箱已被其他账号绑定' }, 409);

    const total = await env.DB.prepare('SELECT COUNT(*) AS c FROM users').first();
    const role = (total.c === 0 && username.toLowerCase() === 'raycao0508') ? 'admin' : 'user';
    const hash = await hashPassword(password);
    const now = Date.now();
    const result = await env.DB.prepare(
      'INSERT INTO users (username, email, password_hash, role, disabled, created_at) VALUES (?, ?, ?, ?, 0, ?)'
    ).bind(username, email, hash, role, now).run();
    const id = result.meta && result.meta.last_row_id;
    const session = await createSession(env, id, request);
    return json({ ok: true, user: { id, username, email, role }, token: session.token }, 200, { 'Set-Cookie': session.cookie });
  } catch (e) {
    return json({ error: '注册失败：' + (e.message || '数据库错误') }, 500);
  }
}
