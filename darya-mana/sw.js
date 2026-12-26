/* سرویس‌ورکر دریای معنا: فقط کش‌های darya- */
const CACHE = 'darya-21b0dedf60', FILES = ["./", "index.html", "manifest.json", "../fonts/scheherazade-new-regular.woff2"], AUDIO = ["../audio/words/114_1_1.mp3", "../audio/words/114_1_2.mp3", "../audio/words/114_1_3.mp3", "../audio/words/114_1_4.mp3", "../audio/words/114_2_1.mp3", "../audio/words/114_2_2.mp3", "../audio/words/114_3_1.mp3", "../audio/words/114_3_2.mp3", "../audio/words/114_4_1.mp3", "../audio/words/114_4_2.mp3", "../audio/words/114_4_3.mp3", "../audio/words/114_4_4.mp3", "../audio/words/114_5_1.mp3", "../audio/words/114_5_2.mp3", "../audio/words/114_5_3.mp3", "../audio/words/114_5_4.mp3", "../audio/words/114_5_5.mp3", "../audio/words/114_6_1.mp3", "../audio/words/114_6_2.mp3", "../audio/words/114_6_3.mp3", "../audio/words/113_1_1.mp3", "../audio/words/113_1_2.mp3", "../audio/words/113_1_3.mp3", "../audio/words/113_1_4.mp3", "../audio/words/113_2_1.mp3", "../audio/words/113_2_2.mp3", "../audio/words/113_2_3.mp3", "../audio/words/113_2_4.mp3", "../audio/words/113_3_1.mp3", "../audio/words/113_3_2.mp3", "../audio/words/113_3_3.mp3", "../audio/words/113_3_4.mp3", "../audio/words/113_3_5.mp3", "../audio/words/113_4_1.mp3", "../audio/words/113_4_2.mp3", "../audio/words/113_4_3.mp3", "../audio/words/113_4_4.mp3", "../audio/words/113_4_5.mp3", "../audio/words/113_5_1.mp3", "../audio/words/113_5_2.mp3", "../audio/words/113_5_3.mp3", "../audio/words/113_5_4.mp3", "../audio/words/113_5_5.mp3"];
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
