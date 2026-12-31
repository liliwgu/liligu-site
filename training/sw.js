// v13 (lockbuzz-1 several timer ends in a row, for a locked phone; v12 restwait-1 sw waits for the page buzz; v11 app font kept for offline; v10 restone-1 one alert per rest; v9 restdiag-1 push log; v8 watch taps to one window + step token; was v7: rest push alerts; offline shell; each page keeps its own saved copy, app.html = app run straight from liligu.com). Lets Chrome install the page as an app. Pages load from the network, but if liligu.com is slow
// (over 3.5 s) or unreachable, the last saved copy opens right away and the fresh one is saved for next time.
var SHELL='lt-shell-v2',KEEP=['/training/','/training/manifest.json','/training/icon-192.png?v=2','/training/icon.svg?v=2','/training/favicon-32.png?v=2','/fonts/instrument-sans-latin-2ee175.woff2'];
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
    // One tap goes to ONE window (the visible one, else the most recently used), never to every open copy of the app,
    // and carries the step token k so the app ignores a tap meant for a step it already moved past.
    var to = mine.filter(function (c) { return c.visibilityState === 'visible'; })[0] || mine[0];
    var nd = e.notification.data || {};
    if (act && to) { to.postMessage({ type: 'lt-watch-act', action: act, k: nd.k || '', at: Date.now() }); return; }
    if (mine.length) return mine[0].focus();
    return self.clients.openWindow('/training/#today');
  }));
});
// Rest alert in other apps (restpush-1): at rest end the Apps Script server sends an empty Web Push. Android may have frozen
// the app by then, so this worker shows "Go: next exercise" with a buzz. The page saved what to show in the Cache API
// (lt-push /training/__rest). Skipped when the app is on screen (it buzzes by itself) or the page already buzzed for this rest.
// restwait-1: a push that lands before or right at the rest's end waits until 2 s after it, so the page (when Android hasn't
// frozen it) buzzes first and marks the rest done. Two alerts at once made Android mute both (Lili, 12/26).
// lockbuzz-1: a rest or timer can carry the ends that follow it (arm.seq: second side, run/rest intervals). A push belongs to the
// latest end that is due and has not alerted yet. An end still more than 3 s away is never shown early.
function armEv(arm) {
  if (!arm) return null;
  var now = Date.now(), l = [arm].concat(arm.seq || []).filter(function (e) { return e && e.at && e.then && e.at < now + 3000 && now - e.at < 90000; });
  var e = l[l.length - 1]; return e && !e.done ? e : null;
}
function restWait() {
  return caches.open('lt-push').then(function (c) { return c.match('/training/__rest'); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; })
    .then(function (arm) { var ev = armEv(arm); var ms = ev ? ev.at + 2000 - Date.now() : 0; return ms > 0 ? new Promise(function (ok) { setTimeout(ok, Math.min(ms, 5000)); }) : null; });
}
self.addEventListener('push', function (e) {
  e.waitUntil(restWait().then(function () { return Promise.all([
    caches.open('lt-push').then(function (c) { return c.match('/training/__rest'); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }),
    self.registration.getNotifications({ tag: 'lt-run' })
  ]); }).then(function (a) {
    var arm = a[0], wins = a[1].filter(function (c) { return c.url.indexOf('/training/') >= 0; }), shown = a[2] || [];
    var vis = wins.some(function (c) { return c.visibilityState === 'visible'; }), ev = armEv(arm), go = ev ? arm.id + (ev === arm ? '' : '/' + ev.at) : '', dup = !!(ev && shown.some(function (n) { return n.data && n.data.go === go; }));
    plog([Date.now(), arm ? Math.round((Date.now() - (ev || arm).at) / 1000) : null, wins.length, vis, dup]);
    // restone-1: one alert per rest. No saved rest = the app was awake at rest end and already buzzed (it clears the rest);
    // done = this rest already alerted (the server can deliver the push twice). Android 15+ silences rapid repeat alerts.
    if (vis || dup || !ev) return;
    var n = ev.then;
    ev.done = 1; caches.open('lt-push').then(function (c) { return c.put('/training/__rest', new Response(JSON.stringify(arm))); }).catch(function () {});
    return self.registration.showNotification(n.title, {
      body: n.body, tag: 'lt-run', renotify: true, silent: false, vibrate: [400, 150, 400, 150, 400], requireInteraction: true,
      icon: '/training/icon-192.png', badge: '/training/badge-96.png', actions: (n.actions || []).slice(0, 2), data: { t: Date.now(), go: go, k: n.k || '' }
    });
  }));
});
// restdiag-1: last 20 pushes [time, seconds after rest end, app windows, app visible, already shown], read by the page.
function plog(x) { return caches.open('lt-push').then(function (c) { return c.match('/training/__pushlog').then(function (r) { return r ? r.json() : []; }).then(function (l) { l.push(x); return c.put('/training/__pushlog', new Response(JSON.stringify(l.slice(-20)))); }); }).catch(function () {}); }
