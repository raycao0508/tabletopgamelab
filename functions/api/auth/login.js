import { json, verifyPassword, createSession } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: '请求格式错误' }, 400);
  }
  const identifier = String(body.username || body.email || '').trim();
  const password = String(body.password || '');
  if (!identifier || !password) return json({ error: '请输入用户名（或邮箱）和密码' }, 400);
  try {
    const row = await env.DB.prepare(
      'SELECT id, username, email, password_hash, role, disabled FROM users WHERE username = ? OR email = ?'
    ).bind(identifier, identifier.toLowerCase()).first();
    if (!row) return json({ error: '用户名/邮箱或密码错误' }, 401);
    if (row.disabled) return json({ error: '该账号已被管理员禁用' }, 403);
    const ok = await verifyPassword(password, row.password_hash);
    if (!ok) return json({ error: '用户名/邮箱或密码错误' }, 401);
    await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(Date.now(), row.id).run();
    const session = await createSession(env, row.id, request);
    return json({
      ok: true,
      user: { id: row.id, username: row.username, email: row.email || '', role: row.role },
      token: session.token,
    }, 200, { 'Set-Cookie': session.cookie });
  } catch (e) {
    return json({ error: '登录失败：' + (e.message || '数据库错误') }, 500);
  }
}
