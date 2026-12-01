// Service Worker für Push-Nachrichten. Läuft im Hintergrund, auch wenn die App zu ist.
// Kein Offline-Cache: nur Nachrichten anzeigen und beim Antippen die passende Seite öffnen.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let msg = {};
  try {
    msg = event.data ? event.data.json() : {};
  } catch {
    msg = { body: event.data ? event.data.text() : '' };
  }
  const scope = self.registration.scope;
  event.waitUntil(
    self.registration.showNotification(msg.title || 'Campus Pro', {
      body: msg.body || '',
      icon: scope + 'icon-192.png',
      badge: scope + 'icon-192.png',
      tag: msg.tag || undefined,
      data: { url: msg.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const scope = self.registration.scope;
  // href aus der App ("/maengel/x") relativ zum Unterpfad (z. B. /campus-pro/) auflösen
  const path = String((event.notification.data && event.notification.data.url) || '/').replace(/^\/+/, '');
  const target = new URL(path, scope).href;
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of all) {
        if (c.url.startsWith(scope) && 'focus' in c) {
          await c.focus();
          if ('navigate' in c) await c.navigate(target).catch(() => {});
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
