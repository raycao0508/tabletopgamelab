// 认证工具：用户名+密码（PBKDF2-SHA256）、会话 Cookie、D1 查询
const enc = new TextEncoder();

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

export function b64(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

export function b64url(buf) {
  return b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unb64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  // Cloudflare Workers 生产环境限制 PBKDF2 迭代次数 ≤ 100000
  const hash = await pbkdf2(password, salt, 100000);
  return `pbkdf2$100000$${b64(salt)}$${b64(hash)}`;
}

export async function verifyPassword(password, stored) {
  try {
    const parts = String(stored).split('$');
    if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
    const iterations = parseInt(parts[1], 10);
    if (!Number.isFinite(iterations) || iterations < 1000) return false;
    const salt = unb64(parts[2]);
    const expect = unb64(parts[3]);
    const got = await pbkdf2(password, salt, iterations);
    if (got.length !== expect.length) return false;
    let diff = 0;
    for (let i = 0; i < got.length; i++) diff |= got[i] ^ expect[i];
    return diff === 0;
  } catch (e) {
    return false;
  }
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function getCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

// 同时也支持 Authorization: Bearer <token>（GitHub Pages 跨域访问时不用 Cookie）
export function getBearerToken(request) {
  const raw = request.headers.get('Authorization') || '';
  if (raw.toLowerCase().startsWith('bearer ')) return raw.slice(7).trim() || null;
  return null;
}

export function getSessionToken(request) {
  return getBearerToken(request) || getCookie(request, 'tgl_session');
}

function cookieAttrs(request, maxAge) {
  const secure = new URL(request.url).protocol === 'https:';
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

export function sessionCookie(token, request) {
  return `tgl_session=${token}; ${cookieAttrs(request, 30 * 24 * 3600)}`;
}

export function clearSessionCookie(request) {
  return `tgl_session=; ${cookieAttrs(request, 0)}`;
}

export async function createSession(env, userId, request) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const expiresAt = now + 30 * 24 * 3600 * 1000;
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).bind(tokenHash, userId, expiresAt, now).run();
  return { token, cookie: sessionCookie(token, request) };
}

export async function destroySession(env, request) {
  const token = getSessionToken(request);
  if (!token) return;
  const tokenHash = await sha256Hex(token);
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
}

export async function getUser(request, env) {
  const token = getSessionToken(request);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    'SELECT u.id, u.username, u.email, u.role, u.disabled FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'
  ).bind(tokenHash, Date.now()).first();
  if (!row || row.disabled) return null;
  return { id: row.id, username: row.username, email: row.email || '', role: row.role };
}

export async function requireUser(request, env) {
  const user = await getUser(request, env);
  if (!user) return { user: null, res: json({ error: '请先登录' }, 401) };
  return { user, res: null };
}

export async function requireAdmin(request, env) {
  const user = await getUser(request, env);
  if (!user) return { user: null, res: json({ error: '请先登录' }, 401) };
  if (user.role !== 'admin') return { user, res: json({ error: '需要管理员权限' }, 403) };
  return { user, res: null };
}

const USERNAME_RE = /^[A-Za-z0-9_\u4e00-\u9fa5]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUsername(username) {
  return typeof username === 'string' && USERNAME_RE.test(username);
}

export function validateEmail(email) {
  if (typeof email !== 'string') return false;
  const e = email.trim();
  return e.length >= 5 && e.length <= 254 && EMAIL_RE.test(e);
}

export function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6 && password.length <= 72;
}
