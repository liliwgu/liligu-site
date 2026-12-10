// v6 (offline shell; each page keeps its own saved copy, app.html = app run straight from liligu.com). Lets Chrome install the page as an app. Pages load from the network, but if liligu.com is slow
// (over 3.5 s) or unreachable, the last saved copy opens right away and the fresh one is saved for next time.
var SHELL='lt-shell-v2',KEEP=['/training/','/training/manifest.json','/training/icon-192.png?v=2','/training/icon.svg?v=2','/training/favicon-32.png?v=2'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(function (c) { return Promise.all(KEEP.map(function (u) { return c.add(u).catch(function () {}); })); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('lt-shell-') === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function page(u) { return /\/training\/app\.html$/.test(u.pathname) ? '/training/app.html' : '/training/'; }
function saved(req) { var k = req.mode === 'navigate' ? page(new URL(req.url)) : req; return caches.open(SHELL).then(function (c) { return c.match(k, { ignoreSearch: true }).then(function (r) { return r || (req.mode === 'navigate' ? c.match('/training/') : r); }); }); }
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (url.origin !== location.origin || req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    var net = fetch(req).then(function (r) {
      if (r && r.ok) { var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put(page(url), copy); }); }
      return r;
    });
    e.waitUntil(net.catch(function () {}));
    e.respondWith(new Promise(function (done) {
      var sent = false, send = function (r) { if (!sent && r) { sent = true; done(r); } };
      var t = setTimeout(function () { saved(req).then(send); }, 3500);
      net.then(function (r) { clearTimeout(t); send(r); }, function () { clearTimeout(t); saved(req).then(function (r) { if (r) send(r); else send(Response.error()); }); });
    }));
    return;
  }
  if (KEEP.some(function (u) { return url.pathname === u.split('?')[0]; })) {
    e.respondWith(fetch(req).catch(function () { return saved(req); }));
  }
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
