/* Benachrichtigungen, wenn Dream Factory zu ist. Der Weckruf kommt leer an, der Text wird erst hier geholt. */
self.window = self; importScripts('online-config.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const OC = self.DF_ONLINE, SAF = /^((?!chrome|android|firefox).)*safari/i.test(navigator.userAgent);
async function holen() {
  const s = await self.registration.pushManager.getSubscription(), H = {apikey: OC.key, 'Content-Type': 'application/json'}; if (/^eyJ/.test(OC.key)) H.Authorization = 'Bearer ' + OC.key;
  for (let i = 0; s && i < 3; i++) try { const r = await fetch(OC.url.replace(/\/+$/, '') + (OC.rpc || '/rest/v1/rpc/') + 'df_note', {method: 'POST', headers: H, cache: 'no-store', body: JSON.stringify({p_ep: s.endpoint})}); if (r.ok) return await r.json(); } catch { await new Promise(r => setTimeout(r, 1500)); }
  return null;
}
const text = x => x.k === 'test' ? 'Benachrichtigungen funktionieren' : x.k === 'on' ? `${x.n} ist online` : x.k === 'tour' ? `${x.n} ${x.old ? 'hatte dich' : 'lädt dich'} zum Turnier ${x.old ? 'eingeladen' : 'ein'}` : x.tri ? `${x.n} ${x.old ? 'hatte dich zu einem Spiel zu dritt eingeladen' : 'lädt dich zu einem Spiel zu dritt ein'}` : `${x.n} ${x.old ? 'hatte dich herausgefordert' : 'fordert dich heraus!'}`;
self.addEventListener('push', e => e.waitUntil((async () => {
  const l = await holen(), da = (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).some(c => c.visibilityState === 'visible');
  const zeig = (t, tag, still) => self.registration.showNotification(t, {body: 'Dream Factory', icon: 'icon-180.png', tag, renotify: !still, silent: !!still, lang: 'de'});
  /* Ist die Seite auf diesem Gerät gerade offen, reicht der Hinweis dort. Safari verlangt immer eine Meldung. */
  const show = (l || []).filter(x => !da || SAF || x.k === 'test');
  for (const x of show) await zeig(text(x), x.k + x.id, x.old);
  if (!show.length && (!da || SAF)) await zeig('Es gibt etwas Neues', 'neu', !!l);
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => {
  const c = (await self.clients.matchAll({type: 'window', includeUncontrolled: true}))[0]; if (c) try { return await c.focus(); } catch {}
  return self.clients.openWindow('./');
})()); });
