// Welcome a reader: mark them confirmed, add them to the Resend list, and send the
// welcome email with the bonus chapter (only once per reader).
// Used by subscribe (instant sign-up) and confirm (old confirm links still in inboxes).
import { cfg, db, sendMail, unsubLink, unsubHeaders, addToResend } from './util.ts';
import { welcomeEmail } from './email.js';

export async function welcomeReader(sub: any) {
  if (sub.status !== 'confirmed') {
    await db(`subscribers?id=eq.${sub.id}&status=neq.confirmed`, { method: 'PATCH', prefer: 'return=minimal',
      body: JSON.stringify({ status: 'confirmed', confirmed_at: new Date().toISOString(), unsub_reason: null }) });
  }
  if (cfg.mailProvider === 'resend' && sub.resend_state !== 'subscribed') await addToResend(sub).catch((e) => console.error('resend contact', e));
  if (sub.magnet_delivered) return;
  // claim the delivery first so a double click can't send two welcome emails
  const claimed = await db(`subscribers?id=eq.${sub.id}&magnet_delivered=is.false`, { method: 'PATCH',
    body: JSON.stringify({ magnet_delivered: true }) });
  if (!claimed.length) return;
  try {
    await sendMail({
      kind: 'welcome', to: sub.email, subscriber_id: sub.id,
      subject: `you're in! here's ${cfg.magnetName}`,
      html: welcomeEmail({ siteUrl: cfg.site, magnetUrl: cfg.magnetUrl, magnetName: cfg.magnetName,
        firstName: sub.first_name, unsubUrl: unsubLink(sub.unsubscribe_token), address: cfg.address }),
      headers: unsubHeaders(sub.unsubscribe_token),
    });
  } catch (e) {
    await db(`subscribers?id=eq.${sub.id}`, { method: 'PATCH', prefer: 'return=minimal', body: JSON.stringify({ magnet_delivered: false }) });
    throw e;
  }
}
