// v4 (watch steps, notification badge). Lets Chrome install the page as an app. Passes every request straight to the network.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request));
});
// Watch steps: a tap on Done / Skip rest (on the phone or the Pixel Watch) goes to the open app without opening it.
self.addEventListener('notificationclick', function (e) {
  var act = e.action || '';
  if (act) e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    var mine = list.filter(function (c) { return c.url.indexOf('/training/') >= 0; });
    if (act && mine.length) { mine.forEach(function (c) { c.postMessage({ type: 'lt-watch-act', action: act }); }); return; }
    if (mine.length) return mine[0].focus();
    return self.clients.openWindow('/training/#today');
  }));
});
