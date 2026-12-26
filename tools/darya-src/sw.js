/* سرویس‌ورکر دریای معنا: فقط کش‌های darya- */
const CACHE = 'darya-__VER__', FILES = __FILES__, AUDIO = __AUDIO__;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES);
  await Promise.all(AUDIO.map(u => c.add(u).catch(() => { })));   // نبودِ صدا نباید نصب را خراب کند
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('darya-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(q.url, { ignoreSearch: true });
    if (!hit) return fetch(q);
    const range = /bytes=(\d+)-(\d*)/.exec(q.headers.get('range') || '');
    if (!range) return hit;
    const buf = await hit.arrayBuffer(), a = +range[1], b = range[2] ? +range[2] : buf.byteLength - 1;
    return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': b - a + 1 } });
  })());
});
