self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients => {
    for (const client of clients) { if ('focus' in client) return client.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('/');
  }));
});
self.addEventListener('push', event => {
  let data = { title: 'Petpaw', body: 'Ada pembaruan layanan untuk hewan kesayanganmu.', url: '/' };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch {}
  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/assets/petpaw-mark.svg',
    badge: '/assets/petpaw-mark.svg',
    data: { url: data.url || '/' }
  }));
});
