// POST { email, first_name?, source?, website? (honeypot) }
// Single opt-in: the reader is on the list straight away and gets the welcome email
// with the bonus chapter. Returns the chapter link so the website can show it at once.
import { cfg, db, json, preflight, EMAIL_RE } from '../_shared/util.ts';
import { welcomeReader } from '../_shared/welcome.ts';

Deno.serve(async (req) => {
  const pf = preflight(req); if (pf) return pf;
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  try {
    const b = await req.json().catch(() => ({}));
    const first_name = String(b.first_name || '').trim().slice(0, 60) || null;
    // same answer for everyone, so nobody can check who is on the list
    const done = () => json({ ok: true, first_name, magnet_url: cfg.magnetUrl, magnet_name: cfg.magnetName });
    if (b.website) return done();                                    // bots fill the hidden field
    const email = String(b.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: 'That email doesn’t look quite right.' }, 400);
    const source = String(b.source || 'website').replace(/[^\w .:/-]/g, '').slice(0, 60);

    const [existing] = await db(`subscribers?email=eq.${encodeURIComponent(email)}&select=*`);
    let sub = existing;
    if (!sub) {
      [sub] = await db('subscribers', { method: 'POST', body: JSON.stringify({ email, first_name, source, status: 'pending' }) });
    } else if (sub.status === 'confirmed') {
      return done();
    } else if (sub.status === 'unsubscribed') {
      [sub] = await db(`subscribers?id=eq.${sub.id}`, { method: 'PATCH', body: JSON.stringify({
        status: 'pending', consent_at: new Date().toISOString(), confirm_token: crypto.randomUUID(),
        unsubscribe_token: crypto.randomUUID(), unsubscribed_at: null, source, first_name: first_name || sub.first_name }) });
    }
    await welcomeReader(sub);
    return done();
  } catch (e) {
    console.error(e);
    return json({ error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
});
