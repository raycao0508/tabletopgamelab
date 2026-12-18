// 公共前端脚本：API 封装、导航栏、工具函数
// 站点可在 GitHub Pages 子路径下运行，所有页面链接都使用相对路径。
const API_BASE = (typeof window !== 'undefined' && window.TGL_API_BASE) ? String(window.TGL_API_BASE).replace(/\/+$/, '') : '';
const IS_GITHUB_PAGES = (typeof location !== 'undefined') && /\.github\.io$/i.test(location.hostname);

function getToken() {
  try { return localStorage.getItem('tgl_token') || ''; } catch (e) { return ''; }
}
function setToken(token) {
  try { if (token) localStorage.setItem('tgl_token', token); } catch (e) {}
}
function clearToken() {
  try { localStorage.removeItem('tgl_token'); } catch (e) {}
}

async function api(path, opts = {}) {
  if (!API_BASE && IS_GITHUB_PAGES) {
    return { res: { ok: false, status: 0 }, data: { error: '账号系统后端尚未配置（GitHub Pages 只能托管静态页面）' } };
  }
  const headers = Object.assign(
    opts.body ? { 'Content-Type': 'application/json' } : {},
    opts.headers || {}
  );
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const url = API_BASE ? API_BASE + path : path;
  let res;
  try {
    res = await fetch(url, Object.assign({ credentials: API_BASE ? 'omit' : 'same-origin' }, opts, { headers }));
  } catch (e) {
    return { res: { ok: false, status: 0 }, data: { error: '网络连接失败' } };
  }
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (data && data.token) setToken(data.token);
  if (path === '/api/auth/logout' && res.ok) clearToken();
  return { res, data };
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// 站内链接写成相对路径（GitHub Pages 项目站点有 /repo/ 前缀）
function gameHref(url) {
  const u = String(url || '');
  return /^https?:\/\//i.test(u) ? u : u.replace(/^\/+/, '');
}

async function getMe() {
  const { res, data } = await api('/api/auth/me');
  if (res.ok && data && data.user) return data.user;
  return null;
}

async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  clearToken();
  location.href = './';
}

async function initNav() {
  const el = document.getElementById('nav-auth');
  if (!el) return null;
  const user = await getMe();
  if (user) {
    el.innerHTML =
      `<span class="user-chip" data-no-i18n>${esc(user.username)}</span>` +
      (user.role === 'admin' ? ` <a href="admin.html">管理后台</a>` : '') +
      ` <a href="account.html">我的账号</a>` +
      ` <a href="#" id="nav-logout">退出</a>`;
    const lo = document.getElementById('nav-logout');
    if (lo) lo.addEventListener('click', e => { e.preventDefault(); logout(); });
  } else {
    el.innerHTML = `<a href="login.html">登录</a> <a class="nav-btn" href="register.html">注册</a>`;
  }
  return user;
}

function fmtTime(ms) {
  if (!ms) return '—';
  try {
    return new Date(Number(ms)).toLocaleString((window.TGL_LANG === 'en' ? 'en-US' : 'zh-CN'), { hour12: false });
  } catch (e) {
    return '—';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('nav-auth')) initNav();
});
