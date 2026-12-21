/* NEXO · service worker (avisos push). Súbelo a la raíz del hosting como /sw.js */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function parsePayload(event) {
  if (!event.data) return {};
  try { return event.data.json(); } catch (_) { return { title: 'NEXO', body: event.data.text() }; }
}

self.addEventListener('push', (event) => {
  const d = parsePayload(event);
  const title = d.title || 'NEXO';
  const url = d.url || '/';
  const peerMatch = /[?&]chat=([0-9a-f-]{36})/i.exec(url);
  const options = {
    body: d.body || 'Tienes algo nuevo',
    tag: d.tag || (peerMatch ? 'chat-' + peerMatch[1] : 'nexo'),
    renotify: true,
    vibrate: [120, 60, 120],
    silent: false,
    badge: '/apple-touch-icon.png',
    icon: '/apple-touch-icon.png',
    data: { url, peerId: peerMatch ? peerMatch[1] : null },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const url = data.url || '/';
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if ('focus' in c) {
        await c.focus();
        if (data.peerId) c.postMessage({ type: 'open-chat', peerId: data.peerId });
        return;
      }
    }
    return self.clients.openWindow(url);
  })());
});
