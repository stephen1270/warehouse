// NYC ASP (parking.html) service worker: shows the parked-car push alerts sent by the
// Supabase send-reminders function and opens the page when one is tapped.
// No fetch handler, so it never changes how any Warehouse page loads.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(err){ d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'NYC ASP', {
    body: d.body || '', tag: d.tag || 'nyc-asp', icon: 'parking-icon-192.png', badge: 'parking-icon-192.png',
    data: { url: d.url || './parking.html' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './parking.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
    for(const c of list) if(c.url.split(/[?#]/)[0] === url.split(/[?#]/)[0] && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
