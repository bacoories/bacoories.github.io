// BACOORIES ADMIN - admin-sw.js (Stage 17A): shows the notifications of new orders. It only belongs to admin.html;
// the website of the buyers does not use it and nothing is cached here.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (ev) { ev.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (ev) {
  var d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = {}; }
  ev.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'New order', {
      body: d.body || 'Open the admin to see it.', tag: d.tag || 'order', renotify: true,
      icon: 'admin-icon-192.png?v=2', badge: 'admin-badge.png?v=2', vibrate: [200, 100, 200], data: { order: d.order || '' }
    }),
    self.clients.matchAll({ type: 'window' }).then(function (list) {
      if (d.order) list.forEach(function (c) { c.postMessage({ type: 'new-order', id: d.order }); });
    })
  ]));
});

self.addEventListener('notificationclick', function (ev) {
  ev.notification.close();
  var id = (ev.notification.data && ev.notification.data.order) || '';
  if (!/^[0-9a-f-]{36}$/.test(id)) id = '';
  ev.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (list) {
    var c = list.filter(function (x) { return new URL(x.url).pathname.endsWith('/admin.html'); })[0];
    if (!c) return self.clients.openWindow('admin.html' + (id ? '#order=' + id : ''));
    if (id) c.postMessage({ type: 'open-order', id: id });
    return c.focus();
  }));
});
