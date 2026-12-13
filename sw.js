/* Aurion Transkrip - service worker khusus notifikasi.
   Sengaja tanpa cache dan tanpa fetch handler: tidak mengubah cara halaman dimuat. */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// iOS mewajibkan setiap push menampilkan notifikasi, jadi selalu showNotification.
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { d = {body: event.data ? event.data.text() : ''}; }
  event.waitUntil(self.registration.showNotification(d.title || 'Aurion Transkrip', {
    body: d.body || '',
    icon: 'icon.png',
    badge: 'icon.png',
    tag: d.tag || undefined,
    data: {url: d.url || './dashboard.html', id: d.id || ''},
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || './dashboard.html', self.registration.scope);
  if (data.id) target.hash = '#upload';
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of list) {
      // Hanya halaman aplikasi (dashboard.html) yang bisa membuka hasil; halaman lain tidak mengenal pesan ini.
      let path = '';
      try { path = new URL(c.url).pathname; } catch (e) {}
      if (c.url.startsWith(self.registration.scope) && path.endsWith('/dashboard.html')) {
        try { await c.focus(); } catch (e) {}
        if (data.id) c.postMessage({type: 'open-job', id: data.id});
        return;
      }
    }
    await self.clients.openWindow(target.href);
  })());
});
