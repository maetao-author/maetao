// POST { token } from the /confirmed page (old "one tap to confirm" links still in inboxes).
// Marks the reader confirmed, sends the welcome email with the reader magnet (once), returns the magnet link.
import { cfg, db, json, preflight, UUID_RE } from '../_shared/util.ts';
import { welcomeReader } from '../_shared/welcome.ts';

Deno.serve(async (req) => {
  const pf = preflight(req); if (pf) return pf;
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  try {
    const { token } = await req.json().catch(() => ({}));
    if (!UUID_RE.test(String(token || ''))) return json({ error: 'This link looks broken.' }, 400);
    const [sub] = await db(`subscribers?confirm_token=eq.${token}&select=*`);
    if (!sub) return json({ error: 'This link has expired. Sign up again and I’ll send a fresh one.' }, 404);
    if (sub.status === 'unsubscribed') return json({ error: 'This address unsubscribed. Sign up again to come back' }, 410);
    await welcomeReader(sub);
    return json({ ok: true, first_name: sub.first_name, magnet_url: cfg.magnetUrl, magnet_name: cfg.magnetName });
  } catch (e) {
    console.error(e);
    return json({ error: 'Something went wrong. Please refresh in a minute.' }, 500);
  }
});
