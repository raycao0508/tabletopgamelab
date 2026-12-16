import { json, getUser } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  try {
    const user = await getUser(request, env);
    return json({ user: user || null });
  } catch (e) {
    return json({ user: null });
  }
}
