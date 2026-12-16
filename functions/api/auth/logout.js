import { json, destroySession, clearSessionCookie } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  try {
    await destroySession(env, request);
  } catch (e) {
    // ignore
  }
  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(request) });
}
