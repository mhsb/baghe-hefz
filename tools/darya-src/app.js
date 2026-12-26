/* ============ دریای معنا ============ */
const D = window.DARYA_DATA, LS = 'darya-mana-v1', HIFZ = 'baghe-hifz-v1', INTERVAL = [0, 1, 2, 4, 8, 16];
const $ = q => document.querySelector(q), FA = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- پیشرفت ---------- */
function hifz() {                                            // فقط خواندن؛ هرگز در کلید باغ حفظ نوشته نمی‌شود
  try { const h = JSON.parse(localStorage.getItem(HIFZ)); const p = h.profiles[h.active]; if (p) return { id: h.active, name: String(p.name || ''), ay: p.ay || {}, sound: !h.set || h.set.sound !== false }; } catch (e) { }
  return { id: 'guest', name: '', ay: {}, sound: true };
}
const KID = hifz();
let S = { v: 1, p: {} };
try { const r = JSON.parse(localStorage.getItem(LS)); if (r && r.v === 1 && r.p) S = r; } catch (e) { }
const ME = S.p[KID.id] = S.p[KID.id] || { w: {}, a: {}, pearls: 0 };
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { say('پیشرفت ذخیره نشد'); } };

/* ---------- کلمه‌ها ---------- */
const WORDS = {};                                            // هر «کلمه + معنی» یک کارت
D.forEach(s => s.ay.forEach((r, a) => r.w.forEach(([ar, fa], i) => {
  const k = ar + '|' + fa; WORDS[k] = WORDS[k] || { k, ar, fa, au: `${s.id}_${a + 1}_${i + 1}` };
})));
const surahWords = s => [...new Set(s.ay.flatMap(r => r.w.map(([ar, fa]) => ar + '|' + fa)))];
const ayReady = r => r.w.every(([ar, fa]) => ME.w[ar + '|' + fa]);
function plan(s) {                                           // یک غواصی: مرورها، بعد کلمه‌های تازه، بعد آیه‌ها
  const t = today(), keys = surahWords(s);
  const due = keys.filter(k => ME.w[k] && ME.w[k].d <= t);
  const memo = k => s.ay.some((r, a) => KID.ay[s.id + ':' + (a + 1)] && r.w.some(([ar, fa]) => ar + '|' + fa === k));
  const fresh = keys.filter(k => !ME.w[k]).sort((a, b) => memo(b) - memo(a));
  const words = due.concat(fresh).slice(0, 4).map(k => ({ type: 'w', k }));
  const ready = s.ay.map((r, a) => ({ type: 'a', s, a, r, x: ME.a[s.id + ':' + (a + 1)] })).filter(o => ayReady(o.r) && (!o.x || o.x.d <= t));
  const q = words.concat(ready.slice(0, words.length ? 2 : 4));
  return q.length ? q : shuffle(keys.slice()).slice(0, 4).map(k => ({ type: 'w', k }));
}
function grade(it, clean) {
  const map = it.type === 'w' ? ME.w : ME.a, k = it.type === 'w' ? it.k : it.s.id + ':' + (it.a + 1), x = map[k];
  if (x && x.d > today() && clean) return;                    // تمرین زودتر از موعد جعبه را جلو نمی‌برد
  const b = !clean ? 1 : x ? Math.min(5, x.b + 1) : 1;
  map[k] = { b, d: today(INTERVAL[b]) };
}

/* ---------- صدا ---------- */
let AC = null, player = null;
function tone(notes) {
  if (!KID.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .12; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .26); });
  } catch (e) { }
}
function playList(list) {
  if (!KID.sound) return;
  player = player || new Audio();
  let i = 0; const next = () => { if (i >= list.length) return; player.src = `../audio/words/${list[i++]}.mp3`; player.play().catch(() => { }); };
  player.onended = next; next();
}
const hear = it => playList(it.type === 'w' ? [WORDS[it.k].au] : it.r.w.map((_, i) => `${it.s.id}_${it.a + 1}_${i + 1}`));

/* ---------- جهان ---------- */
const HALF = 7, FLOOR = -34, DEEP = -19, AIR = 45;
let G = null, stat = null, last = 0, sayT = 0;
const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
function buildSea() {
  const a = [], B = GX.box;
  for (let x = -30; x <= 30; x += 3) for (let z = -18; z <= 3; z += 3) B(a, x, FLOOR - 1 + rnd(x * 7 + z) * .8, z, 3, 2, 3, rnd(x + z * 5) > .5 ? [.86, .76, .52] : [.8, .7, .47]);
  for (let i = 0; i < 46; i++) {                              // دیواره‌های صخره‌ای دو طرف
    const sx = i % 2 ? 1 : -1, y = FLOOR + (i >> 1) * 1.45, w = 2 + rnd(i) * 3;
    B(a, sx * (HALF + 1.2 + w / 2), y, -3 - rnd(i + 9) * 4, w, 2.2, 3, [.33 + rnd(i) * .12, .38, .44]);
    if (i % 3 === 0) B(a, sx * (HALF + 1.4), y + 1.4, -2, .9, .9, .9, [[1, .45, .5], [1, .65, .25], [.75, .5, 1]][i % 9 / 3]);
  }
  for (let i = 0; i < 40; i++) {                              // گیاه و مرجان
    const x = -14 + rnd(i + 3) * 28, z = -2 - rnd(i + 50) * 12, n = 2 + rnd(i + 80) * 6 | 0, coral = i % 4 === 0;
    for (let j = 0; j < (coral ? 2 : n); j++) B(a, x + (j % 2) * .35, FLOOR + .6 + j * .8, z, coral ? 1.6 - j * .7 : .45, .8, .45, coral ? [1, .42, .48] : [.16, .55 + j * .04, .33]);
  }
  for (let x = -24; x <= 24; x += 4) B(a, x + rnd(x) * 2, .35, -9 - rnd(x + 1) * 6, 3, .15, .6, [.85, .97, 1]);   // موج‌ها
  B(a, -3.6, .7, -1, 4.2, 1, 1.8, [.62, .38, .2]); B(a, -3.6, 1.35, -1, 4.6, .3, 2, [.8, .55, .3]);                // قایق
  B(a, -3.6, 2.6, -1, .25, 2.4, .25, [.5, .3, .16]); B(a, -2.8, 2.9, -1, 1.4, 1.3, .12, [1, .95, .85]);
  return GX.mesh(a);
}
function diver(a, t) {
  const B = GX.box, { x, y, face, move } = G.d, sk = [.95, .78, .55], shirt = [.18, .62, .42], pants = [.22, .32, .55];
  const kick = Math.sin(t * (move ? 12 : 3)) * (move ? .28 : .1);
  B(a, x, y, 0, .95, 1, .5, shirt); B(a, x - face * .55, y + .1, .1, .35, .8, .45, [.95, .7, .2]);              // تنه و کپسول
  B(a, x + face * .05, y + .88, 0, .76, .76, .7, sk); B(a, x + face * .05, y + 1.3, 0, .82, .2, .76, [.17, .12, .08]);
  B(a, x + face * .22, y + .95, .38, .55, .3, .1, [.55, .9, 1]);                                               // ماسک
  for (const s of [-1, 1]) {
    B(a, x + s * .25, y - .82 + s * kick * .4, 0, .34, .66, .36, pants);
    B(a, x + s * .25 - face * .18, y - 1.28 + s * kick, 0, .55, .22, .6, [1, .55, .15]);                       // کفش غواصی
    B(a, x + s * .66, y + .05 - s * kick * .5, .1, .24, .8, .28, sk);
  }
  if (G.carry) pearl(a, x + face * .9, y + .1, .5);
}
const pearl = (a, x, y, z) => { GX.box(a, x, y, z, .7, .7, .7, [1, .97, .85]); GX.box(a, x - .12, y + .15, z + .38, .2, .2, .05, [1, 1, 1]); };
function shell(a, o, t) {
  const B = GX.box, y = o.y + Math.sin(t * 1.6 + o.x) * .15, c = o.state === 'no' ? [.55, .5, .55] : [1, .6, .66], open = o.state === 'open' ? .8 : .22;
  B(a, o.x, y - .4, 0, 2, .4, 1.2, c); B(a, o.x, y + open, -.2, 2, .4, 1.2, c);
  for (const k of [-.6, 0, .6]) B(a, o.x + k, y + open + .24, -.2, .2, .12, 1.15, [1, .82, .84]);
  if (o.state !== 'no' && !(o.state === 'open' && o.ok)) pearl(a, o.x, y, .1);
}
function fish(a, i, t) {
  const sp = 1 + rnd(i) * 1.5, dir = i % 2 ? 1 : -1, x = ((t * sp + rnd(i + 2) * 40) % 30 - 15) * dir, y = -3 - rnd(i + 5) * 28 + Math.sin(t + i) * .4, z = -4 - rnd(i + 7) * 6;
  const c = [[1, .7, .2], [1, .45, .35], [.55, .85, 1], [1, .9, .35]][i % 4];
  GX.box(a, x, y, z, 1, .55, .35, c); GX.box(a, x - dir * .68, y, z, .36, .7, .12, c); GX.box(a, x + dir * .32, y + .1, z + .2, .14, .14, .06, [.05, .08, .1]);
}

/* ---------- گفتن و برچسب‌ها ---------- */
function say(text, sec = 3) { $('#say').innerHTML = text ? `<span>${esc(text)}</span>` : ''; sayT = text ? sec : 0; }
function setLabels() {
  const box = $('#labels'); box.innerHTML = '';
  (G ? G.shells : []).forEach(o => { o.el = document.createElement('div'); o.el.className = 'lb'; o.el.textContent = o.label; box.appendChild(o.el); });
}

/* ---------- غواصی ---------- */
function start(sid) {
  const s = D.find(x => x.id === sid);
  G = { s, q: plan(s), i: 0, done: [], d: { x: 0, y: -1, face: 1, move: false }, air: AIR, carry: null, shells: [], auto: false };
  $('#screen').innerHTML = ''; $('#hud').hidden = false; round(); tone([523, 659]);
}
function round() {
  const it = G.item = G.q[G.i], isW = it.type === 'w';
  const good = isW ? WORDS[it.k].fa : it.r.t;
  const pool = [...new Set(isW ? Object.values(WORDS).map(w => w.fa) : D.flatMap(s => s.ay.map(r => r.t)))].filter(f => f !== good);
  const labels = shuffle([good, ...shuffle(pool).slice(0, 2)]);
  const xs = [-3.8, 0, 3.8], ys = shuffle(isW ? [-6, -9.5, -13] : [-21, -25.5, -30]);
  G.shells = labels.map((l, i) => ({ label: l, ok: l === good, x: xs[i], y: ys[i], state: '' }));
  G.miss = 0; G.carry = null;
  const t = $('#target'); t.classList.toggle('long', !isW);
  t.querySelector('b').textContent = isW ? WORDS[it.k].ar : it.r.w.map(w => w[0]).join(' ');
  t.querySelector('small').textContent = `🔊 ${FA(G.i + 1)} از ${FA(G.q.length)}`;
  setLabels(); say(isW ? '🐚 صدفِ معنیِ این کلمه را پیدا کن' : '🌊 برو ته دریا و معنیِ آیه را پیدا کن', 4); hear(it);
}
function touch(o) {
  if (o.ok) { o.state = 'open'; o.el.classList.add('got'); G.carry = o; tone([659, 784, 988]); say('⬆️ آفرین! مروارید را بالا ببر', 5); }
  else { o.state = 'no'; o.el.classList.add('no'); G.miss++; tone([330]); say(`این صدف «${o.label}» است؛ صدف دیگری را ببین`, 3.5); }
}
function deliver() {
  const it = G.item; G.carry = null; G.air = AIR; grade(it, G.miss === 0); ME.pearls++; save(); tone([523, 659, 784, 1047]); hear(it);
  G.done.push(it); G.shells = []; setLabels(); say('');
  board(it);
}
function next() {
  $('#screen').innerHTML = ''; G.i++; G.d.y = -1; keys.clear(); joyEnd();
  if (G.i < G.q.length) return round();
  const n = G.done.length, id = G.s.id; home(); say(`🎉 ${FA(n)} مروارید آوردی!`, 4); G = null; $('#hud').hidden = true; setLabels(); return id;
}
function step(dt) {
  const d = G.d;
  let vx = joy.x + (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), vy = joy.y + (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0);
  G.air = d.y > -1.6 ? Math.min(AIR, G.air + dt * 40) : G.air - dt;
  if (G.air <= 0 && !G.auto) { G.auto = true; say('🫧 برویم بالا نفس تازه کنیم', 4); }
  if (G.auto) { vx = 0; vy = 1.2; if (d.y > -1.6 && G.air >= AIR) G.auto = false; }
  d.move = !!(vx || vy);
  if (vx) d.face = vx > 0 ? 1 : -1;
  d.x = Math.max(-HALF + 1.5, Math.min(HALF - 1.5, d.x + vx * 6 * dt));
  d.y = Math.max(FLOOR + 2, Math.min(-.4, d.y + vy * 7 * dt));
  $('#air i').style.height = Math.max(0, G.air / AIR * 100) + '%';
  if (!G.carry && !G.auto) { const o = G.shells.find(o => !o.state && Math.hypot(o.x - d.x, o.y - d.y) < 1.7); if (o) touch(o); }
  if (G.carry && d.y > -1.2) deliver();
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000; last = now;
  if (sayT && (sayT -= dt) <= 0) say('');
  if (G && !$('#screen').firstChild) step(dt);
  const a = [], y = G ? G.d.y : -5;
  const dist = Math.max(20, 7 * innerHeight / innerWidth / .546);   // پهنای دریا روی صفحهٔ باریک هم دیده شود
  const cam = [G ? G.d.x * .25 : Math.sin(t * .2), Math.min(-2.5, y - (y < -3 ? 1 : 0)), Math.min(dist, 30)];
  for (let i = 0; i < 14; i++) fish(a, i, t);
  if (G) {
    G.shells.forEach(o => shell(a, o, t)); diver(a, t);
    for (let i = 0; i < 5; i++) { const k = (t * .8 + i / 5) % 1; if (G.d.y + 1.5 + k * 3 < 0) GX.box(a, G.d.x + G.d.face * .4 + Math.sin(k * 9 + i) * .25, G.d.y + 1.2 + k * 3, .2, .16, .16, .16, [.85, .97, 1]); }
  }
  GX.draw(cam, stat, a);
  if (G) G.shells.forEach(o => {                                // برچسب‌ها همیشه داخل صفحه می‌مانند، تا کودک مسیر را ببیند
    if (!o.el) return;
    const p = GX.project(o.x, o.y - .9, .6), w = o.el.offsetWidth / 2 + 4;
    o.el.style.left = Math.max(w, Math.min(innerWidth - w, p[0])) + 'px';
    o.el.style.top = Math.max(126, Math.min(innerHeight - o.el.offsetHeight - 70, p[1])) + 'px';
  });
  requestAnimationFrame(frame);
}

/* ---------- صفحه‌ها ---------- */
function ayHtml(s, a, r, mark) {
  const done = ME.a[s.id + ':' + (a + 1)];
  return `<div class="ay"><div class="words">${r.w.map(([ar, fa], i) => { const k = ar + '|' + fa; return `<button class="wd${k === mark ? ' new' : ''}" data-au="${s.id}_${a + 1}_${i + 1}"><b>${ar}</b><small>${ME.w[k] ? esc(fa) : '🐚'}</small></button>`; }).join('')}</div>${done ? `<div class="full">${esc(r.t)}</div>` : ''}</div>`;
}
const NOTE = '<p class="note">معنی‌ها آزمایشی‌اند و هنوز بازبینی نشده‌اند.</p>';
function board(it) {
  const s = G.s;
  const list = it.type === 'a' ? [[it.a, it.r]] : s.ay.map((r, a) => [a, r]).filter(([, r]) => r.w.some(([ar, fa]) => ar + '|' + fa === it.k)).slice(0, 1);
  $('#screen').innerHTML = `<div class="card"><p>${it.type === 'w' ? '✨ معنی سر جایش نشست' : '🌟 معنیِ یک آیه را آوردی'}</p>${list.map(([a, r]) => ayHtml(s, a, r, it.k)).join('')}${NOTE}<div class="row"><button data-act="next">${G.i + 1 < G.q.length ? 'غواصی بعدی 🤿' : 'برگشت به ساحل 🏖️'}</button></div></div>`;
}
function book(id) {
  const s = D.find(x => x.id === id);
  $('#screen').innerHTML = `<div class="card"><h1>سورهٔ ${s.fa}</h1>${s.ay.map((r, a) => ayHtml(s, a, r)).join('')}${NOTE}<div class="row"><button data-act="home">برگشت 🏖️</button></div></div>`;
}
function home() {
  $('#screen').innerHTML = `<div class="card"><h1>🌊 دریای معنا</h1><p>${KID.name ? `سلام ${esc(KID.name)}! ` : ''}آقاجون می‌گوید: معنیِ کلمه‌ها مثل مروارید ته دریاست. برویم پیدایشان کنیم؟</p>
  ${D.map(s => { const k = surahWords(s); return `<div class="sura"><button class="go" data-go="${s.id}">🤿 سورهٔ ${s.fa}<small>${FA(k.filter(x => ME.w[x]).length)} از ${FA(k.length)} کلمه، ${FA(s.ay.filter((_, a) => ME.a[s.id + ':' + (a + 1)]).length)} از ${FA(s.ay.length)} آیه</small></button><button class="book" data-book="${s.id}" aria-label="دفتر معنی‌های ${s.fa}">📖</button></div>`; }).join('')}
  <p>🕹️ انگشتت را روی دریا بگذار و بکش تا شنا کنی</p><div class="row"><a class="btn" href="../index.html">برگشت به باغ حفظ</a></div></div>`;
}

/* ---------- ورودی‌ها ---------- */
const joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, keys = new Set();
function joyEnd() { joy.id = null; joy.x = joy.y = 0; $('#joy').hidden = true; }
const cvEl = $('#cv');
cvEl.addEventListener('pointerdown', e => {
  if (!G || joy.id !== null) return;
  joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; cvEl.setPointerCapture(e.pointerId);
  const j = $('#joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstChild.style.transform = '';
});
cvEl.addEventListener('pointermove', e => {
  if (e.pointerId !== joy.id) return;
  let x = (e.clientX - joy.ox) / 46, y = (e.clientY - joy.oy) / 46; const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  joy.x = x; joy.y = -y; $('#joy i').style.transform = `translate(${x * 38}px,${y * 38}px)`;
});
for (const ev of ['pointerup', 'pointercancel']) cvEl.addEventListener(ev, e => { if (e.pointerId === joy.id) joyEnd(); });
addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) keys.add(e.key); });
addEventListener('keyup', e => keys.delete(e.key));
addEventListener('blur', () => { keys.clear(); joyEnd(); });
addEventListener('resize', GX.size);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.go) start(+d.go);
  else if (d.book) book(+d.book);
  else if (d.au) playList([d.au]);
  else if (d.act === 'next') next();
  else if (d.act === 'home') home();
  else if (b.id === 'target') hear(G.item);
  else if (b.id === 'quit') { G = null; $('#hud').hidden = true; setLabels(); joyEnd(); say(''); home(); }
});

GX.init(); GX.size(); stat = buildSea(); home(); requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
