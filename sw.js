self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.searchParams.has('share')) {
    event.respondWith(Response.redirect('/?receiving=1', 303));
    event.waitUntil((async () => {
      const formData = await event.request.formData();
      const media = formData.get('media');
      const text = formData.get('text') || formData.get('title') || '';
      const client = await self.clients.get(event.resultingClientId);
      if (client) {
        client.postMessage({ type: 'SHARED_DATA', media, text });
      } else {
        const allClients = await self.clients.matchAll({ type: 'window' });
        allClients.forEach(c => c.postMessage({ type: 'SHARED_DATA', media, text }));
      }
    })());
  }
});
