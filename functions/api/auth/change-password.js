import {
  json, requireUser, hashPassword, verifyPassword, validatePassword, createSession,
} from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  const { user, res } = await requireUser(request, env);
  if (res) return res;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: '请求格式错误' }, 400);
  }
  const oldPassword = String(body.oldPassword || '');
  const newPassword = String(body.newPassword || '');
  if (!validatePassword(newPassword)) {
    return json({ error: '新密码需为 6–72 位' }, 400);
  }
  try {
    const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(user.id).first();
    const ok = row && await verifyPassword(oldPassword, row.password_hash);
    if (!ok) return json({ error: '原密码不正确' }, 400);

    const hash = await hashPassword(newPassword);
    await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, user.id).run();
    // 注销该用户所有旧会话，并签发新会话
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
    const session = await createSession(env, user.id, request);
    return json({ ok: true, token: session.token }, 200, { 'Set-Cookie': session.cookie });
  } catch (e) {
    return json({ error: '修改失败：' + (e.message || '数据库错误') }, 500);
  }
}
