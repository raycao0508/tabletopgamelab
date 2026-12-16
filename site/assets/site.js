// 公共前端脚本：API 封装、导航栏、工具函数
async function api(path, opts = {}) {
  const headers = Object.assign(
    opts.body ? { 'Content-Type': 'application/json' } : {},
    opts.headers || {}
  );
  let res;
  try {
    res = await fetch(path, Object.assign({ credentials: 'same-origin' }, opts, { headers }));
  } catch (e) {
    return { res: { ok: false, status: 0 }, data: { error: '网络连接失败' } };
  }
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  return { res, data };
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

async function getMe() {
  const { res, data } = await api('/api/auth/me');
  if (res.ok && data && data.user) return data.user;
  return null;
}

async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  location.href = '/';
}

async function initNav() {
  const el = document.getElementById('nav-auth');
  if (!el) return null;
  const user = await getMe();
  if (user) {
    el.innerHTML =
      `<span class="user-chip">${esc(user.username)}</span>` +
      (user.role === 'admin' ? ` <a href="/admin.html">管理后台</a>` : '') +
      ` <a href="/account.html">我的账号</a>` +
      ` <a href="#" id="nav-logout">退出</a>`;
    const lo = document.getElementById('nav-logout');
    if (lo) lo.addEventListener('click', e => { e.preventDefault(); logout(); });
  } else {
    el.innerHTML = `<a href="/login.html">登录</a> <a class="nav-btn" href="/register.html">注册</a>`;
  }
  return user;
}

function fmtTime(ms) {
  if (!ms) return '—';
  try {
    return new Date(Number(ms)).toLocaleString('zh-CN', { hour12: false });
  } catch (e) {
    return '—';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('nav-auth')) initNav();
});
