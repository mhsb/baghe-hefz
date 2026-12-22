/* ============ حالت آزمایشی والدین ============
   یک پروفایل موقت فقط در حافظه است؛ هیچ‌چیز از آن در S.profiles یا localStorage نمی‌نشیند.
   با «خروج»، قفل‌کردن بخش والدین یا بازکردن دوبارهٔ صفحه، همه‌چیز پاک می‌شود. */
function startDemo() {
  demo = { p: { id: 'demo', name: 'آزمایشی', av: '🧪', ay: {}, days: {}, stars: 0, streak: { cur: 0, best: 0, last: '' }, goal: { newPerDay: 3, revMax: 20 }, cur: PATH[0], created: today() } };
  dayShift = 0; sess = null; stopAudio(); go('');
  setTimeout(demoTools, 60);
}
function endDemo(silent) {
  if (!demo) return;
  demo = null; dayShift = 0; sess = null; stopAudio(); closeModal(); drawDemoBar();
  if (!silent) { go('parents'); toast('حالت آزمایشی تمام شد. همه‌چیز به حالت عادی برگشت'); }
}
function drawDemoBar() {
  let b = $('#demobar');
  if (!demo) { if (b) b.remove(); document.body.classList.remove('demo'); return; }
  if (!b) { b = document.createElement('div'); b.id = 'demobar'; document.body.appendChild(b); }
  document.body.classList.add('demo');
  b.innerHTML = `<span>🧪 حالت آزمایشی${dayShift ? ` · ${fa(dayShift)} روز جلوتر` : ''}</span><button data-act="demoTools">ابزارها</button><button data-act="demoExit">خروج</button>`;
}
const GROW = ['', 'جوانه', 'برگ‌دار', 'بلندتر', 'غنچه', 'شکفته'];
const dayLabel = () => `⏭ یک روز جلو (اکنون: ${dayShift ? fa(dayShift) + ' روز جلوتر' : 'امروز'})`;
function fillAyahs() {
  const s = +$('#dsur').value, n = byId[s].v.length, keep = +$('#day').value || 1;
  $('#day').innerHTML = [...Array(n).keys()].map(i => `<option value="${i + 1}"${i + 1 === Math.min(keep, n) ? ' selected' : ''}>آیهٔ ${fa(i + 1)}</option>`).join('');
}
function demoTools() {
  if (!demo) return;
  const sOpts = SUR.map(s => `<option value="${s.id}"${s.id === 114 ? ' selected' : ''}>${fa(s.id)} · ${s.fa}</option>`).join('');
  const bOpts = [1, 2, 3, 4, 5].map(i => `<option value="${i}">${fa(i)} · ${GROW[i]}</option>`).join('');
  openModal(`<div class="stack"><b style="font-size:1.2rem">🧪 ابزار آزمایش</b>
    <p class="muted" style="margin:0;font-size:.92rem">هر کاری اینجا بکنید فقط در حالت آزمایشی است و حساب کودکان دست نمی‌خورد.</p>
    <div class="card stack"><b>یک درس مشخص</b>
      <div><label class="f" for="dsur">سوره</label><select id="dsur">${sOpts}</select></div>
      <div><label class="f" for="day">آیه</label><select id="day"></select></div>
      <div><label class="f" for="dkind">نوع درس</label><select id="dkind"><option value="new">آیهٔ جدید (همهٔ مرحله‌ها)</option><option value="blank">مرور: جای خالی</option><option value="order">مرور: چیدن کلمه‌ها</option><option value="next">مرور: آیهٔ بعدی</option><option value="recite">مرور: از حفظ‌خواندن</option><option value="puzzle">تمرین: پازل</option><option value="fade">تمرین: محو تدریجی</option><option value="spot">تمرین: اشتباه‌یاب</option><option value="letters">تمرین: حرف اول</option><option value="bubbles">تمرین: حباب‌ها</option><option value="lp">تمرین: گوش‌تیز</option></select></div>
      <div><label class="f" for="dbox">مرحلهٔ رشد گیاه (برای مرور)</label><select id="dbox">${bOpts}</select></div>
      <button class="btn" data-act="demoRun">شروع این درس</button></div>
    <div class="card stack"><b>باغ و زمان</b>
      <div><label class="f" for="dgrow">همهٔ آیه‌ها را در این مرحله بکار</label><select id="dgrow">${bOpts}</select></div>
      <button class="btn ghost small" data-act="demoPlant">کاشتن همه</button>
      <button class="btn ghost small" data-act="demoThirst">همه تشنه شوند 💧</button>
      <button class="btn ghost small" data-act="demoDay">${dayLabel()}</button>
      <button class="btn ghost small" data-act="demoParty">🎉 دیدن جشن</button>
      <button class="btn ghost small" data-act="demoClear">پاک‌کردن باغ آزمایشی</button></div>
    <button class="btn ghost" data-act="close">بستن</button></div>`);
  fillAyahs();
}

/* ============ مدیریت دانلودها ============ */
const CACHE_AU = 'hifz-audio-v1', CACHE_IM = 'hifz-img-v1';
const dl = { busy: false, cancel: false };
const mb = n => fa((n / 1048576).toFixed(n > 10 * 1048576 ? 0 : 1));
async function cacheCount(name) {
  try { if (!('caches' in window)) return -1; if (!(await caches.has(name))) return 0; return (await (await caches.open(name)).keys()).length; } catch (e) { return -1; }
}
const head = async u => { try { const r = await fetch(u, { method: 'HEAD', cache: 'no-store' }); return r.ok; } catch (e) { return false; } };
async function findAudio() {                       // فایل‌های صوتی‌ای که روی همین سایت هست
  try {
    const r = await fetch('audio/timings.json', { cache: 'no-store' });
    if (r.ok) { const t = await r.json(), urls = ['audio/timings.json']; for (const s of Object.keys(t)) if (byId[s]) urls.push(suUrl(+s));
      try { const wr = await fetch('audio/words.json', { cache: 'no-store' }); if (wr.ok) { const wm = await wr.json(); urls.push('audio/words.json'); for (const k in wm) { const [s, a] = k.split(':'); for (let i = 1; i <= wm[k]; i++) urls.push(wUrl(s, a, i)); } } } catch (e) { }
      return urls; }
  } catch (e) { }
  const jobs = [], urls = []; SUR.forEach(s => { for (let a = 1; a <= s.v.length; a++) jobs.push(ayUrl(s.id, a)); });
  await runPool(jobs, 12, async u => { if (await head(u)) urls.push(u); });
  return urls;
}
async function dlScan() {
  const el = $('#dlStat'); if (!el) return;
  const [ca, ci] = await Promise.all([cacheCount(CACHE_AU), cacheCount(CACHE_IM)]);
  if (ca < 0) { el.textContent = 'ذخیرهٔ آفلاین فقط وقتی کار می‌کند که برنامه از یک آدرس اینترنتی (https) باز شده باشد.'; return; }
  let use = ''; try { const e = await navigator.storage.estimate(); use = `<br>فضای مصرفی برنامه: ${mb(e.usage)} مگابایت`; } catch (e) { }
  el.innerHTML = `🔊 صدا: ${fa(ca)} فایل ذخیره شده<br>🖼️ تصویر آیه‌ها: ${fa(ci)} از ${fa(TOTAL)} ذخیره شده${use}`;
}
function dlUI(busy, msg, pct) {
  const b = $('#dlBar'), m = $('#dlMsg'), c = $('#dlCancel');
  if (m && msg != null) m.textContent = msg; if (b && pct != null) b.style.width = pct + '%';
  document.querySelectorAll('[data-dl]').forEach(x => x.disabled = busy); if (c) c.hidden = !busy;
}
async function dlAudio() {
  dlUI(true, 'در حال یافتن فایل‌های صوتی…', 0);
  const urls = await findAudio();
  if (!urls.length) return null;                       // صدایی روی سایت نیست (یا اینترنت قطع است)
  const cache = await caches.open(CACHE_AU), todo = []; for (const u of urls) if (!(await cache.match(u))) todo.push(u);
  let fail = 0;
  await runPool(todo, 4, async u => { if (dl.cancel) return; try { const r = await fetch(u); if (r.ok) await cache.put(u, r); else fail++; } catch (e) { fail++; } },
    (d, t) => dlUI(true, `صدا: ${fa(d)} از ${fa(t)}`, Math.round(d / t * 100)));
  return fail;
}
async function dlImages() {
  const local = await head(localImg(114, 1)), cache = await caches.open(CACHE_IM), todo = [];
  for (const s of SUR) for (let a = 1; a <= s.v.length; a++) { const u = local ? localImg(s.id, a) : imgUrl(s.id, a); if (!(await cache.match(u))) todo.push(u); }
  let fail = 0;
  await runPool(todo, 6, async u => {
    if (dl.cancel) return;
    try {
      let r; if (local) r = await fetch(u); else { try { r = await fetch(u, { mode: 'cors' }); } catch (e) { r = await fetch(u, { mode: 'no-cors' }); } }
      if (r.type !== 'opaque' && !r.ok) throw 0;
      await cache.put(u, r);
    } catch (e) { fail++; }
  }, (d, t) => dlUI(true, `تصویر آیه‌ها: ${fa(d)} از ${fa(t)}`, Math.round(d / t * 100)));
  return fail;
}
async function dlRun(what) {
  if (dl.busy) return;
  if (!('caches' in window)) { toast('ذخیرهٔ آفلاین فقط وقتی کار می‌کند که برنامه از آدرس اینترنتی (https) باز شود'); return; }
  dl.busy = true; dl.cancel = false; let fail = 0, noAudio = false;
  try {
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
    if (what !== 'img') { const r = await dlAudio(); if (r === null) noAudio = true; else fail += r; }
    if (what !== 'audio' && !dl.cancel) fail += await dlImages();
    dlUI(false, dl.cancel ? 'متوقف شد. هر چه دانلود شده بود نگه داشته شد.' : noAudio ? 'فایل صوتی پیدا نشد، پس صدا بدون اینترنت کار نمی‌کند. اینترنت یا پوشهٔ audio را بررسی کنید.' : fail ? `${fa(fail)} فایل دانلود نشد. اینترنت را بررسی و دوباره امتحان کنید.` : 'تمام شد. این فایل‌ها بدون اینترنت هم کار می‌کنند.', 100);
  } catch (e) { dlUI(false, 'در دانلود خطا پیش آمد. اینترنت را بررسی کنید.'); }
  dl.busy = false; dlUI(false); dlScan();
}
async function dlDelete(what) {
  try { if (what !== 'img') await caches.delete(CACHE_AU); if (what !== 'audio') await caches.delete(CACHE_IM); } catch (e) { }
  audioMode = {}; toast('پاک شد'); dlScan();
}
VIEW.downloads = () => {
  if (Date.now() >= unlockUntil) return VIEW.parents();
  return `<div class="stack"><div class="row" style="gap:8px"><button class="btn ghost small" style="flex:none" data-act="go" data-to="parents" aria-label="بازگشت">→</button><h1 style="margin:0;flex:1">دانلودها</h1></div>
    <div class="card stack"><b>وضعیت ذخیره‌شده‌ها</b><div id="dlStat" class="muted" role="status">در حال بررسی…</div>
      <div class="bar"><i id="dlBar" style="width:0%"></i></div><div id="dlMsg" class="muted" role="status"></div>
      <button class="btn ghost small" id="dlCancel" data-act="dlCancel" hidden>توقف</button></div>
    <button class="btn" data-dl data-act="dlAll">دانلود همه برای کار بدون اینترنت</button>
    <div class="card stack"><b>🔊 صدای تلاوت</b>
      <p class="muted" style="margin:0">فایل‌های صوتی‌ای که کنار برنامه در پوشهٔ audio گذاشته شده‌اند ذخیره می‌شوند.</p>
      <div class="row"><button class="btn water small" data-dl data-act="dlAudio">دانلود</button><button class="btn ghost small" data-dl data-act="dlDel" data-what="audio">پاک‌کردن</button></div></div>
    <div class="card stack"><b>🖼️ تصویر آیه‌ها</b>
      <p class="muted" style="margin:0">${fa(TOTAL)} تصویر از EveryAyah (یا از پوشهٔ images اگر کنار برنامه باشد). حجم‌شان چند ده مگابایت است.</p>
      <div class="row"><button class="btn water small" data-dl data-act="dlImg">دانلود</button><button class="btn ghost small" data-dl data-act="dlDel" data-what="img">پاک‌کردن</button></div></div>
    <div class="card"><b>بستهٔ کامل بدون اینترنت</b>
      <p class="muted" style="margin:6px 0">اگر اینترنت ندارید، فایل zip کامل (برنامه + صدا + تصویر آیه‌ها) را از صفحهٔ نسخه‌ها در GitHub بگیرید و پوشه را روی دستگاه باز کنید.</p>
      <a href="https://github.com/mhsb/baghe-hefz/releases" target="_blank" rel="noopener">صفحهٔ نسخه‌ها (Releases)</a></div></div>`;
};
VIEW.downloads_after = () => { dlScan(); };

