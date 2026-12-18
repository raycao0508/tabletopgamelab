import { json, requireAdmin, hashPassword, validatePassword, validateEmail } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const { res } = await requireAdmin(request, env);
  if (res) return res;
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, username, email, role, disabled, created_at, last_login_at FROM users ORDER BY id ASC'
    ).all();
    return json({ users: results || [] });
  } catch (e) {
    return json({ error: '读取用户失败：' + (e.message || '数据库错误') }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const { user: admin, res: authRes } = await requireAdmin(request, env);
  if (authRes) return authRes;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: '请求格式错误' }, 400);
  }
  const action = String(body.action || '');
  const targetId = Number(body.id);
  if (!targetId) return json({ error: '缺少用户 id' }, 400);
  if (targetId === admin.id && action !== 'reset-password' && action !== 'set-role') {
    if (action === 'delete' || action === 'set-disabled') {
      return json({ error: '不能对自己执行该操作' }, 400);
    }
  }
  try {
    const target = await env.DB.prepare('SELECT id, username, role, disabled FROM users WHERE id = ?').bind(targetId).first();
    if (!target) return json({ error: '用户不存在' }, 404);

    if (action === 'delete') {
      if (targetId === admin.id) return json({ error: '不能删除自己' }, 400);
      if (target.role === 'admin') {
        const cnt = await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND disabled = 0").first();
        if (cnt.c <= 1) return json({ error: '至少保留一名管理员' }, 400);
      }
      await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(targetId).run();
      await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(targetId).run();
      return json({ ok: true });
    }

    if (action === 'set-disabled') {
      if (targetId === admin.id) return json({ error: '不能禁用自己的账号' }, 400);
      const disabled = body.disabled ? 1 : 0;
      if (disabled && target.role === 'admin') {
        const cnt = await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND disabled = 0").first();
        if (cnt.c <= 1) return json({ error: '至少保留一名可用管理员' }, 400);
      }
      await env.DB.prepare('UPDATE users SET disabled = ? WHERE id = ?').bind(disabled, targetId).run();
      if (disabled) await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(targetId).run();
      return json({ ok: true });
    }

    if (action === 'set-role') {
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (targetId === admin.id && role !== 'admin') {
        return json({ error: '不能撤销自己的管理员权限' }, 400);
      }
      if (target.role === 'admin' && role !== 'admin') {
        const cnt = await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND disabled = 0").first();
        if (cnt.c <= 1) return json({ error: '至少保留一名管理员' }, 400);
      }
      await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, targetId).run();
      return json({ ok: true });
    }

    if (action === 'reset-password') {
      const password = String(body.password || '');
      if (!validatePassword(password)) return json({ error: '密码需为 6–72 位' }, 400);
      const hash = await hashPassword(password);
      await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, targetId).run();
      await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(targetId).run();
      return json({ ok: true });
    }

    if (action === 'set-email') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!validateEmail(email)) return json({ error: '请输入正确的邮箱地址' }, 400);
      const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ? AND id <> ?').bind(email, targetId).first();
      if (exists) return json({ error: '该邮箱已被其他账号绑定' }, 409);
      await env.DB.prepare('UPDATE users SET email = ? WHERE id = ?').bind(email, targetId).run();
      return json({ ok: true });
    }

    return json({ error: '未知操作' }, 400);
  } catch (e) {
    return json({ error: '操作失败：' + (e.message || '数据库错误') }, 500);
  }
}
