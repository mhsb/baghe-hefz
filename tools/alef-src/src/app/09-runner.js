/* ============ دونده ============
   صحنهٔ شبه‌سه‌بعدی روی canvas دوبعدی (سبک و سریع): دوربین پشت دونده، مسیر و درخت‌ها با پرسپکتیو واقعی از فاصلهٔ z.
   دونده یک اسکلت سه‌بعدی کوچک دارد (ران، ساق، بازو) که هر فریم به صفحه تصویر می‌شود.
   سرعت دویدن همیشه ثابت است. فاصلهٔ دروازه‌ها طوری تنظیم می‌شود که صدای آیهٔ جواب‌داده‌شده در راه پخش شود.
   ترتیب: بسم‌الله‌ی سوره ← آیه‌های ناس ← (مرحلهٔ سکه) ← بسم‌الله‌ی فلق ... تا جایی که کودک پشت‌سرهم حفظ کرده. */
const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
const RN_SPEED = 3.8;                                       // فقط یک سرعت (تند): مدت طی‌کردن RN_D متر
const RN_D = 24, RN_Z0 = 5;                                 // دید (متر) و ضریب پرسپکتیو
const RN = { phase: 'idle', loop: false, cv: null, W: 0, H: 0, lane: 1, rx: 0, t: 0, dist: 0, ev: [], ei: 0, q: null, score: 0, coins: 0, ayahs: 0, sdone: 0, atok: 0, bonus: null, dt: 0, last: 0, newBest: false, stars: 0, pend: null, shown: 0, vx: 0 };

function runPlan() {                                   // سوره‌هایی که از ناس به ترتیب و پشت‌سرهم حفظ شده‌اند (آیه‌ها هم از اول سوره به ترتیب)
  const segs = [];
  for (const sid of PATH) {
    const vl = byId[sid].v.length; let n = 0; while (n < vl && learned(sid, n + 1)) n++;
    if (!n) break; segs.push({ s: sid, n, full: n === vl }); if (n < vl) break;
  }
  return segs;
}
function runEvents() {
  const ev = []; runPlan().forEach((g, si) => { for (let a = 0; a <= g.n; a++) ev.push({ k: 'q', s: g.s, a, si }); if (g.full) ev.push({ k: 'bonus', s: g.s, si }); });
  return ev;
}
const rnV = () => RN_D / RN_SPEED;
function rnNextLearn() {                                // اولین آیه‌ای که مسیر دونده را بلندتر می‌کند
  const segs = runPlan(), last = segs[segs.length - 1]; if (!last) return { s: PATH[0], a: 1 };
  if (last.n < byId[last.s].v.length) return { s: last.s, a: last.n + 1 };
  const i = PATH.indexOf(last.s); return i + 1 < PATH.length ? { s: PATH[i + 1], a: 1 } : null;
}
const rnNL = nl => nl ? `سورهٔ ${byId[nl.s].fa}، آیهٔ ${fa(nl.a)}` : '';
function rnBanner(t) { const b = $('#rnBanner'); if (!b) return; RN.banner = t; b.textContent = t || ''; b.hidden = !t; }
const rnAyText = ev => ev.a ? byId[ev.s].v[ev.a - 1][0] : BISM;

function rnOpts(ev) {
  const g = byId[ev.s], cor = rnAyText(ev), pool = [], add = t => { if (t !== cor && !pool.includes(t)) pool.push(t); };
  if (ev.a === 0) add(g.v[0][0]);                      // آیهٔ اول سوره بعد از بسم‌الله می‌آید، پس به‌جای بسم‌الله مانع است
  shuffle(g.v.map(v => v[0])).forEach(add);
  if (pool.length < 3) shuffle(SUR.flatMap(s => s.v.map(v => v[0]))).forEach(t => pool.length < 8 && add(t));
  const wr = ev.a === 0 ? [g.v[0][0], ...shuffle(pool.filter(t => t !== g.v[0][0]))].slice(0, 2) : shuffle(pool).slice(0, 2);
  const texts = [cor, ...wr]; let shown = texts;
  for (let k = 3; k <= 12; k++) {
    shown = texts.map(t => { const w = t.split(' '); return w.length <= k + 1 ? t : w.slice(0, k).join(' ') + ' …'; });
    if (new Set(shown).size === 3) break;
  }
  const order = shuffle([0, 1, 2]);
  return { cards: order.map(i => shown[i]), correct: order.indexOf(0) };
}

/* ---- مدت صدا (برای فاصلهٔ دروازهٔ بعدی) ---- */
const rnProbe = url => new Promise(res => {
  const a = new Audio(); a.preload = 'metadata'; let d = false; const f = v => { if (!d) { d = true; a.onloadedmetadata = a.onerror = null; res(v); } };
  a.onloadedmetadata = () => f(isFinite(a.duration) ? a.duration : null); a.onerror = () => f(null); setTimeout(() => f(null), 1500); a.src = url;
});
async function rnAnsDur(ev) {
  const s = ev.s, a = ev.a, est = a ? Math.max(1.5, words(s, a).length * .85 + .5) : .4;
  try {
    await loadTimings();
    const bs = bismSpan(s);
    if (!a) return bs ? bs[1] - bs[0] : 0.4;
    const sp = tSpan(s, a);
    if (sp) {
      if (sp[1] != null) return sp[1] - sp[0];
      const d = await rnProbe(suUrl(s)); if (d) return d - sp[0];
    }
    const d = await rnProbe(ayUrl(s, a)); if (d) return d - (a === 1 && timings && timings.v === 2 && sp ? sp[0] : 0);
  } catch (e) { }
  return est;
}

/* ---- شروع و پایان ---- */
const RN_CLEARS = 30;                                  // هر سوره حداقل این‌قدر بار گذرانده شود تا بشود «ذخیره»اش کرد
function rnRec(g) {                                     // رکورد هر سوره در پروفایل: n بار گذرانده، sc/co بهترین امتیاز و سکهٔ همان سوره، sv ذخیره‌شده، L تعداد آیه‌های زمان شمارش
  const p = P(); p.rn = p.rn || {}; let r = p.rn[g.s];
  if (!r || r.L !== g.n) r = p.rn[g.s] = { n: 0, sc: 0, co: 0, sv: 0, L: g.n };
  return r;
}
function rnStartInfo() {                                // از کدام سوره‌ها می‌شود شروع کرد: از اول یا هر سوره‌ای که همهٔ سوره‌های قبلش ذخیره شده باشد
  const segs = runPlan(); let k = 0; while (k < segs.length && segs[k].full && rnRec(segs[k]).sv) k++;
  const maxJ = Math.min(k, segs.length - 1); return { segs, maxJ };
}
const rnCredit = j => { const { segs } = rnStartInfo(); let sc = 0, co = 0; for (let i = 0; i < j; i++) { const r = rnRec(segs[i]); sc += r.sc; co += r.co; } return { sc, co }; };
function rnClear(si) {                                  // سورهٔ si تا آخر گذرانده شد
  const g = runPlan()[si]; if (!g || !RN.seg || RN.seg.si !== si) return;
  const r = rnRec(g); r.n++; r.sc = Math.max(r.sc, RN.score - RN.seg.s0); r.co = Math.max(r.co, RN.coins - RN.seg.c0); save();
  if (g.full && r.n === RN_CLEARS) rnPopup(`💾 سورهٔ ${byId[g.s].fa} ${fa(RN_CLEARS)} بار تمام شد! حالا می‌توانی ذخیره‌اش کنی`);
  RN.seg = null;
}
function rnStart() {
  const { maxJ } = rnStartInfo(), j = Math.min(RN.startIdx == null ? maxJ : RN.startIdx, maxJ), cr = rnCredit(j);
  RN.ev = runEvents().filter(e => e.si >= j); if (!RN.ev.length) return;
  Object.assign(RN, { ei: 0, score: cr.sc, coins: cr.co, seg: null, ayahs: 0, sdone: 0, lane: 1, bonus: null, newBest: false, stars: 0, q: null, pend: null, dt: 0, shown: 0 });
  stopAudio(); RN.atok++; RN.phase = 'run'; rnGate(); rnWait(RN.ev[0], 6);
  rnHud(); rnOverlay();
}
function rnSpawn(ev, dur, waited) {                     // دروازه درست وقتی به دونده می‌رسد که صدای آیهٔ قبلی تمام شود؛ وسط صدا گزینه‌ها پیدا می‌شوند
  const v = rnV(), o = rnOpts(ev), T = Math.max(4, dur + (RN.ei > 0 ? RN.lat + .15 : 0));
  if (ev.a === 0) RN.seg = { si: ev.si, s0: RN.score, c0: RN.coins };
  RN.q = { e: ev, o, z: v * Math.max(.6, T - waited), zv: v * T / 2, over: null }; RN.pend = null; rnGate(); rnHud();
  rnBanner(RN.ei === RN.ev.length - 1 ? '🏁 آخرین آیهٔ مسیر تو' : null);
}
function rnWait(ev, dur) {                              // دروازهٔ بعدی وقتی ظاهر می‌شود که صدای آیهٔ قبلی تمام شده باشد
  const me = RN.pend = { t: RN.t, ev };
  const run = d => { if (RN.pend === me && (RN.phase === 'run')) rnSpawn(ev, d, RN.t - me.t); };
  if (typeof dur === 'number') run(dur); else dur.then(run);
}
function rnAdvance() {                                  // به رویداد بعدی
  const e = RN.ev[RN.ei];
  if (!e) return false;
  if (e.k === 'q') return true;
  RN.sdone++; RN.score += 50 * (e.si + 1); RN.q = null; RN.pend = null; RN.phase = 'bonus'; RN.bonus = { t: 0, spawn: .5, coins: [], run: 0, lane: 1, got: 0 };
  rnGate(); rnPopup('مرحلهٔ سکه‌ها 🪙'); chime('big'); rnHud(); return true;
}
function rnFinish(win) {
  const p = P(); rnBanner(null); RN.nextL = rnNextLearn(); RN.phase = win ? 'win' : 'dead'; RN.dt = 0; RN.shown = 0;
  if (RN.score > (p.rb || 0)) { p.rb = RN.score; RN.newBest = RN.score > 0; }
  RN.stars = Math.min(5, RN.sdone); if (RN.stars) addStars(RN.stars); else touchDay();
  save();
}
RN.lat = .8;                                            // تأخیر معمول از دستور پخش تا شنیده‌شدن صدا (به‌طور خودکار تنظیم می‌شود)
function rnAudio(ev) {
  const t0 = performance.now(); AU.addEventListener('playing', () => { RN.lat = Math.min(1.5, Math.max(.05, (performance.now() - t0) / 1000)); }, { once: true });                                  // صدای آیهٔ جواب‌داده‌شده، همین‌طور که دونده می‌دود. بسم‌الله = بسم‌الله‌ی همان سوره
  const my = ++RN.atok;
  const prev = RN.pa;                                   // اگر دم صدای قبلی هنوز تمام نشده، کمی صبر کن تا بریده نشود
  const pr = (async () => { if (prev) await Promise.race([prev, sleep(450)]); if (my !== RN.atok) return; try { await (ev.a ? playAyah(ev.s, ev.a) : playBism(ev.s)); } catch (e) { } })();
  RN.pa = pr; return pr.then(() => my === RN.atok);
}
function rnResolve() {
  const q = RN.q, ok = RN.lane === q.o.correct;
  if (!ok) { chime('bad'); if (RN.g) rn3Fx('fire', (RN.lane - 1) * RN_LW, .5, 0); q.over = 'burn'; RN.phase = 'dying'; RN.dt = 0; stopAudio(); RN.atok++; rnGate(); return; }
  const prev = q.e, pts = 10 * (prev.si + 1); RN.score += pts; RN.ayahs++; chime(); if (RN.g) rn3Fx('gold', (RN.lane - 1) * RN_LW, 1.5, 0); rnPopup(`+${fa(pts)}`);
  const au = rnAudio(prev), dur = rnAnsDur(prev); RN.ei++; RN.q = null; rnGate(); rnHud();
  if (!RN.ev[RN.ei]) {                                  // آخرین آیهٔ مسیر: بعد از تمام‌شدن صدا (یا حداکثر کمی بیشتر از مدت صدا) بازی تمام می‌شود
    rnClear(prev.si); rnBanner('🏁 به آخرین آیهٔ حفظ‌شده‌ات رسیدی!');
    Promise.race([au, dur.then(d => sleep(d * 1000 + 1500))]).then(() => { if (RN.phase === 'run' && !RN.q && RN.ei >= RN.ev.length) rnFinish(true); }); return;
  }
  if (rnAdvance() && RN.ev[RN.ei].k === 'q') rnWait(RN.ev[RN.ei], dur);
}

/* ---- بروزرسانی ---- */
function rnUpdate(dt) {
  RN.t += dt; const ph = RN.phase, v = rnV();
  if (ph === 'run' || ph === 'bonus') RN.dist += v * dt; else if (ph === 'idle') RN.dist += v * dt * .3;
  RN.vx = RN.vx * .85;
  if (ph === 'run' && RN.q) {
    const q = RN.q; q.z -= v * dt; if (q.z <= 0) rnResolve();
    const el = $('#rnGate'); if (el && RN.q === q) { const show = q.z <= q.zv; if (show !== !!q.shown) { q.shown = show; el.classList.toggle('show', show); } const tb = $('#rnTime i'); if (tb) tb.style.width = show ? Math.max(0, Math.min(100, q.z / q.zv * 100)) + '%' : '100%'; }
  } else if (ph === 'bonus') {
    const b = RN.bonus; b.t += dt; b.spawn -= dt;
    if (b.t < 9 && b.spawn <= 0) {
      if (!b.run) { b.run = Math.random() < .5 ? 3 : 1; b.lane = Math.random() * 3 | 0; }
      b.coins.push({ l: b.lane, z: RN_D }); b.run--; b.spawn = b.run ? .3 : .75;
    }
    b.coins.forEach(c => c.z -= v * dt);
    b.coins = b.coins.filter(c => { if (c.z > 0) return true; if (c.l === RN.lane) { RN.coins++; RN.score += 5; b.got++; chime(); if (RN.g) rn3Fx('gold', (RN.lane - 1) * RN_LW, 1, 0); rnHud(); } return false; });
    if (b.t >= 9 && !b.coins.length) {
      rnClear(RN.ev[RN.ei].si); RN.ei++; RN.bonus = null; RN.phase = 'run';
      if (!RN.ev[RN.ei]) rnFinish(true); else rnWait(RN.ev[RN.ei], 4);
    }
  } else if (ph === 'dying') { RN.dt += dt; if (RN.dt > 1.5) rnFinish(false); }
  else if (ph === 'dead' || ph === 'win') { RN.dt += dt; if (RN.dt > .4 && !RN.shown) { RN.shown = 1; rnOverlay(); } }
}

/* ---- هندسه ---- */
const rnG = () => {
  const W = RN.W, H = RN.H, hor = H * .27, yr = H * .84, lw = W * .3, sc = z => 1 / (1 + z / RN_Z0);
  return { W, H, hor, yr, lw, sc, y: z => hor + (yr - hor) * sc(z), x: (l, z) => W / 2 + (l - 1) * lw * sc(z) };
};
function rnSize() {
  const st = $('#rnStage'); if (!st || !RN.cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1); RN.W = st.clientWidth; RN.H = st.clientHeight;
  RN.cv.width = RN.W * dpr; RN.cv.height = RN.H * dpr; if (!RN.g) RN.cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  RN.rx = rnG().x(RN.lane, 0);
}
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function flame(g, x, y, w, h, t, k) {
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * w / 5, hh = h * (.6 + .4 * Math.sin(t * 9 + i * 1.7 + k)), ww = w / 4.2;
    const gr = g.createLinearGradient(0, y, 0, y - hh); gr.addColorStop(0, '#ff5a1f'); gr.addColorStop(.55, '#ffab2e'); gr.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(fx - ww, y); g.quadraticCurveTo(fx - ww * .6, y - hh * .6, fx + Math.sin(t * 7 + i) * ww * .4, y - hh); g.quadraticCurveTo(fx + ww * .7, y - hh * .5, fx + ww, y); g.closePath(); g.fill();
  }
}

/* ---- دونده: اسکلت سه‌بعدی ساده (x راست، y بالا، z جلو) ---- */
function rnRunner(g, X, Y, S, st) {
  const { dead, run, lean } = st, φ = RN.t * 11.5, L1 = .36, L2 = .36, lean0 = run ? .2 : 0;
  const leg = σ => {
    const ph = φ + (σ > 0 ? 0 : Math.PI), a1 = run ? .8 * Math.sin(ph) : 0, kf = run ? .15 + 1.15 * Math.max(0, Math.cos(ph)) : 0, a2 = a1 - kf;
    return { a1, a2, rise: L1 * Math.cos(a1) + L2 * Math.cos(a2), ph };
  };
  const lg = [leg(-1), leg(1)], hipY = Math.max(lg[0].rise, lg[1].rise) + .02;
  const ZV = .18, pr = (x, y, z) => { const pf = 1 / (1 + z * .12); return [X + (x + lean * y * .12) * S * pf, Y - y * S * pf - z * S * ZV]; };
  const hip = [0, hipY, 0], sh = [0, hipY + .56 * Math.cos(lean0), .56 * Math.sin(lean0)];
  const parts = [];
  const limb = (p, q, w, col, key) => parts.push({ key, f: () => { const a = pr(...p), b = pr(...q); g.strokeStyle = col; g.lineWidth = w * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } });
  const sk = dead ? '#c98a5a' : '#f1c27d', shirt = dead ? '#8a4a3a' : '#2f9e6b', pants = '#34527f';
  [-1, 1].forEach((σ, i) => {
    const l = lg[i], hp = [σ * .1, hipY, 0], kn = [σ * .1, hipY - L1 * Math.cos(l.a1), L1 * Math.sin(l.a1)], an = [σ * .1, kn[1] - L2 * Math.cos(l.a2), kn[2] + L2 * Math.sin(l.a2)];
    limb(hp, kn, .13, pants, kn[2] - .5); limb(kn, an, .095, sk, an[2] - .45);
    parts.push({ key: an[2] - .44, f: () => { const a = pr(...an); g.fillStyle = '#e8e8ee'; g.beginPath(); g.ellipse(a[0], a[1] + S * .02, S * .085, S * .05, 0, 0, 7); g.fill(); g.fillStyle = '#e0572b'; g.beginPath(); g.ellipse(a[0], a[1] + S * .045, S * .085, S * .025, 0, 0, 7); g.fill(); } });
    const ph = l.ph, b1 = run ? -.95 * Math.sin(ph) : .1, b2 = b1 + (run ? 1.35 : .3), shP = [σ * .27 + lean * .05, sh[1] - .04, sh[2] - σ * (run ? .05 * Math.sin(φ) : 0)],
      el = [shP[0] + σ * .07, shP[1] - .27 * Math.cos(b1), shP[2] + .27 * Math.sin(b1)], ha = [el[0], el[1] - .26 * Math.cos(b2), el[2] + .26 * Math.sin(b2)];
    limb(shP, el, .095, shirt, el[2] + .3); limb(el, ha, .08, sk, ha[2] + .3);
    parts.push({ key: ha[2] + .29, f: () => { const a = pr(...ha); g.fillStyle = sk; g.beginPath(); g.arc(a[0], a[1], S * .05, 0, 7); g.fill(); } });
  });
  parts.push({ key: .05, f: () => {                           // پیراهن و کوله‌پشتی
    const a = pr(-.15, hipY + .02, 0), b = pr(.15, hipY + .02, 0), c = pr(.26, sh[1], sh[2]), d = pr(-.26, sh[1], sh[2]);
    g.fillStyle = shirt; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
    const m = pr(0, hipY + .3, -.06); g.fillStyle = '#f2b134'; g.beginPath(); g.ellipse(m[0], m[1], S * .13, S * .17, 0, 0, 7); g.fill(); g.strokeStyle = '#c98a14'; g.lineWidth = S * .02; g.stroke();
  } });
  parts.push({ key: -1, f: () => {                            // سر، از پشت
    const n = pr(0, sh[1] + .06, sh[2]), h = pr(0, sh[1] + .24, sh[2] + .03);
    g.fillStyle = sk; g.fillRect(n[0] - S * .035, h[1], S * .07, n[1] - h[1]);
    for (const σ of [-1, 1]) { g.beginPath(); g.arc(h[0] + σ * S * .125, h[1] + S * .01, S * .035, 0, 7); g.fill(); }
    g.fillStyle = '#2b2118'; g.beginPath(); g.arc(h[0], h[1], S * .15, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(h[0] - S * .04, h[1] - S * .05, S * .05, S * .03, -.5, 0, 7); g.fill();
  } });
  const sh0 = pr(0, 0, 0); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(sh0[0], Y + 2, S * .3, S * .07, 0, 0, 7); g.fill();
  parts.sort((p, q) => q.key - p.key).forEach(p => p.f());
  if (dead) { flame(g, X, Y, S * .7, S * 1.2, RN.t, 3); flame(g, X - S * .1, Y - S * .35, S * .5, S * .9, RN.t + 1, 5); }
}

const rnDraw = () => RN.g ? rn3Draw() : rnDraw2D();
function rnDraw2D() {
  const c = RN.cv; if (!c || !RN.W) return; const g = c.getContext('2d'), o = rnG(), { W, H, hor, yr, lw, sc } = o, d = RN.dist;
  let gr = g.createLinearGradient(0, 0, 0, hor + 20); gr.addColorStop(0, '#8fd0e8'); gr.addColorStop(1, '#eaf8ef'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffd86b'; g.beginPath(); g.arc(W * .8, hor * .62, 24, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { const cx = ((i * 190 - d * 2.5) % (W + 160) + W + 160) % (W + 160) - 80, cy = 30 + i * 22; g.beginPath(); g.ellipse(cx, cy, 48, 13, 0, 0, 7); g.ellipse(cx + 22, cy - 8, 28, 12, 0, 0, 7); g.fill(); }
  g.fillStyle = '#86d3a3'; g.beginPath(); g.moveTo(0, hor + 2); for (let x = 0; x <= W; x += 16) g.lineTo(x, hor - 20 - 12 * Math.sin(x / 50 + d * .01)); g.lineTo(W, hor + 2); g.fill();
  const ZF = 90;
  g.fillStyle = '#5cbb7f'; g.fillRect(0, hor, W, H - hor);       // چمن راه‌راه برای حس سرعت
  const S6 = 6, i0 = Math.floor(d / S6);
  for (let i = i0 + Math.ceil(ZF / S6); i >= i0 - 1; i--) {
    if (i % 2) continue; const za = i * S6 - d, zb = za + S6; if (zb < -3) continue;
    const ya = o.y(Math.min(ZF, Math.max(-3, za))), yb = o.y(Math.min(ZF, Math.max(-3, zb)));
    g.fillStyle = '#4fae73'; g.fillRect(0, Math.min(ya, yb), W, Math.abs(ya - yb) + 1);
  }
  g.fillStyle = '#ecdcae'; g.beginPath();                           // مسیر شنی
  const e = z => 1.5 * lw * sc(z); g.moveTo(W / 2 - e(ZF), o.y(ZF)); g.lineTo(W / 2 + e(ZF), o.y(ZF)); g.lineTo(W / 2 + e(-3), o.y(-3)); g.lineTo(W / 2 - e(-3), o.y(-3)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round';
  const D2 = 2.4, j0 = Math.floor(d / D2);
  for (let j = j0 + Math.ceil(50 / D2); j >= j0 - 1; j--) {
    const za = j * D2 - d, zb = za + 1.1; if (zb < -3) continue; g.lineWidth = Math.max(1, 5 * sc(za));
    for (const dd of [-.5, .5]) { g.beginPath(); g.moveTo(W / 2 + dd * lw * sc(Math.max(-3, za)), o.y(Math.max(-3, za))); g.lineTo(W / 2 + dd * lw * sc(zb), o.y(zb)); g.stroke(); }
  }
  const T = 3.2, k0 = Math.floor(d / T);                           // درخت‌ها و بوته‌ها، دور به نزدیک
  for (let k = k0 + Math.ceil(70 / T); k >= k0 - 1; k--) {
    const z = k * T - d; if (z < -2) continue; const s = sc(z);
    for (const side of [-1, 1]) {
      const h = hash(k * 2 + (side > 0 ? 1 : 0)), x = W / 2 + side * lw * s * (1.95 + h * 1.6), y = o.y(z);
      if (h < .22) { g.fillStyle = '#9b9b95'; g.beginPath(); g.ellipse(x, y, 16 * s, 9 * s, 0, 0, 7); g.fill(); continue; }
      if (h < .4) { g.fillStyle = '#2f8f58'; g.beginPath(); g.ellipse(x, y - 8 * s, 20 * s, 14 * s, 0, 0, 7); g.fill(); continue; }
      const r = (26 + h * 14) * s * 1.6;
      g.fillStyle = '#7a5a3a'; g.fillRect(x - 4 * s * 1.6, y - 34 * s * 1.6, 8 * s * 1.6, 34 * s * 1.6);
      g.fillStyle = h > .7 ? '#2f8f58' : '#3aa766'; g.beginPath(); g.arc(x, y - 46 * s * 1.6, r, 0, 7); g.arc(x - r * .6, y - 34 * s * 1.6, r * .7, 0, 7); g.arc(x + r * .6, y - 34 * s * 1.6, r * .7, 0, 7); g.fill();
    }
  }
  const q = RN.q;
  if (q && RN.phase !== 'bonus' && q.z <= q.zv && q.z < 120) {            // دیوار آتش در هر سه مسیر (جواب لو نمی‌رود)
    const s = sc(q.z), y = o.y(q.z);
    for (let l = 0; l < 3; l++) {
      if (q.over === 'ok' && l === q.o.correct) continue;
      const x = o.x(l, q.z), w = lw * s * .92;
      g.fillStyle = '#6b4a2c'; g.fillRect(x - w / 2, y - 16 * s * 1.6, w, 16 * s * 1.6);
      g.fillStyle = '#8a6137'; g.fillRect(x - w / 2, y - 16 * s * 1.6, w, 4 * s * 1.6);
      flame(g, x, y - 12 * s * 1.6, w * 1.05, 80 * s * 1.6, RN.t, l);
    }
  }
  if (RN.bonus && RN.phase === 'bonus') RN.bonus.coins.forEach(cn => {
    const s = sc(cn.z), x = o.x(cn.l, cn.z), y = o.y(cn.z) - 22 * s * 1.5, rx = 17 * s * 1.5 * (.75 + .25 * Math.abs(Math.cos(RN.t * 5 + cn.l))), ry = 17 * s * 1.5;
    g.fillStyle = '#f2b134'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#c98a14'; g.lineWidth = 2 * s * 1.5; g.stroke();
    g.fillStyle = '#ffe596'; g.beginPath(); g.ellipse(x - rx * .25, y - ry * .25, rx * .35, ry * .4, 0, 0, 7); g.fill();
  });
  const tx = o.x(RN.lane, 0), old = RN.rx; RN.rx += (tx - RN.rx) * .22; const vx = RN.rx - old; RN.vx = RN.vx * .6 + vx * .4;
  const dead = RN.phase === 'dying' || RN.phase === 'dead', run = RN.phase === 'run' || RN.phase === 'bonus' || RN.phase === 'idle';
  rnRunner(g, RN.rx, yr, H * .24, { dead, run: run && !dead, lean: Math.max(-1, Math.min(1, RN.vx / 6)) });
}

/* ---- دروازه (کارت‌های بالای صحنه) ---- */
function rnGate() {
  const el = $('#rnGate'); if (!el) return; const q = RN.q; clearTimeout(RN.gt);
  if (!q) { el.querySelectorAll('.rn-card').forEach(c => c.classList.add('pass')); RN.gt = setTimeout(() => { if (!RN.q) { el.innerHTML = ''; el.classList.remove('show'); } }, 600); return; }
  q.shown = false; el.classList.remove('show');
  el.innerHTML = q.o.cards.map((t, i) => `<div class="rn-card${q.over === 'burn' ? (i === q.o.correct ? ' good' : ' burn') : ''}"><span>${esc(t)}</span></div>`).join('');
  if (q.over === 'burn') el.classList.add('show');
}
function rnPopup(t) { const m = $('#rnMsg'); if (!m) return; m.textContent = t; m.classList.remove('go'); void m.offsetWidth; m.classList.add('go'); }
function rnHud() {
  const a = $('#rnSc'), b = $('#rnCo'), c = $('#rnSu'); if (!a) return;
  a.textContent = '⭐ ' + fa(RN.score); b.textContent = '🪙 ' + fa(RN.coins);
  const pg = $('#rnProg i'); if (pg) pg.style.width = (RN.ev.length ? Math.min(100, RN.ei / RN.ev.length * 100) : 0) + '%';
  const e = RN.ev[Math.min(RN.ei, RN.ev.length - 1)]; c.textContent = e ? 'سورهٔ ' + byId[e.s].fa : '';
}
const rnTouch = () => window.matchMedia && matchMedia('(pointer:coarse)').matches;
function rnOverlay() {
  const ov = $('#rnOv'); if (!ov) return; const ph = RN.phase, p = P();
  if (ph === 'run' || ph === 'bonus' || ph === 'dying') { ov.innerHTML = ''; ov.hidden = true; return; }
  ov.hidden = false;
  const nl = rnNextLearn(), { segs, maxJ } = rnStartInfo();
  if (RN.startIdx == null || RN.startIdx > maxJ) RN.startIdx = maxJ;
  const saveBtns = segs.filter(g => g.full).map(g => ({ g, r: rnRec(g) })).filter(x => x.r.n >= RN_CLEARS && !x.r.sv)
    .map(x => `<button class="btn small" data-act="rnSave" data-s="${x.g.s}">💾 ذخیرهٔ سورهٔ ${esc(byId[x.g.s].fa)} <span class="muted">(+${fa(x.r.sc)} امتیاز، +${fa(x.r.co)} سکه)</span></button>`).join('');
  const pathChips = segs.map((g, i) => { const r = rnRec(g); return `<span class="${r.sv ? 'saved' : g.full ? 'full' : ''}">${esc(byId[g.s].fa)} ${r.sv ? '💾' : g.full ? fa(Math.min(r.n, RN_CLEARS)) + '/' + fa(RN_CLEARS) : fa(g.n) + ' آیه'}</span>`; }).join('<i>›</i>') + (nl ? '<i>›</i><span class="next">؟</span>' : '<i>›</i><span class="full">🏁</span>');
  if (ph === 'idle') {
    const na = segs.reduce((t, g) => t + g.n, 0);
    const starts = maxJ ? `<div class="muted" style="font-weight:700;margin:6px 0 4px">شروع از</div><div class="row" style="justify-content:center;flex-wrap:wrap;margin-bottom:8px">${[...Array(maxJ + 1).keys()].map(j => { const c = rnCredit(j); return `<button class="btn small ${RN.startIdx === j ? '' : 'ghost'}" data-act="rnFrom" data-j="${j}">${j ? 'سورهٔ ' + esc(byId[segs[j].s].fa) + (c.sc || c.co ? ` <span class="muted">(+${fa(c.sc)} ⭐ +${fa(c.co)} 🪙)</span>` : '') : 'از اول'}</button>`; }).join('')}</div>` : '';
    ov.innerHTML = `<div class="rn-panel"><div class="big-emoji">🏃</div><h1>دونده</h1>
      <div class="rn-path">${pathChips}</div>
      <p class="muted" style="margin:8px 0">${fa(segs.length)} سوره، ${fa(na)} آیه در مسیر تو هست. اول «بسم‌الله» را انتخاب کن؛ هر بار آیهٔ درستِ بعدی راه را باز می‌کند و بقیه آتش‌اند! هر سوره را ${fa(RN_CLEARS)} بار که بگذرانی می‌توانی «ذخیره»اش کنی و دفعهٔ بعد مستقیم از سورهٔ بعد شروع کنی.</p>
      ${starts}${saveBtns ? `<div class="stack" style="margin-bottom:8px">${saveBtns}</div>` : ''}
      <p style="margin:0 0 10px;font-weight:700">${rnTouch() ? '👆 انگشتت را به چپ و راست بکش' : '⌨️ با کلیدهای ← و → حرکت کن'}</p>
      <div class="rn-tip">${nl ? `✨ هر آیه‌ای که حفظ کنی، مسیر دونده‌ات درازتر می‌شود! آیهٔ بعدیِ مسیر: <b>${rnNL(nl)}</b>` : '🎉 همهٔ جزء ۳۰ در مسیر توست!'}</div>
      ${p.rb ? `<p class="muted">🏆 بهترین امتیاز: ${fa(p.rb)}</p>` : ''}
      <button class="btn gold" data-act="rnStart">شروع</button></div>`;
    return;
  }
  const win = ph === 'win';
  ov.innerHTML = `<div class="rn-panel"><div class="big-emoji">${win ? '🏁' : '🔥'}</div><h1>${win ? 'به آخر مسیرت رسیدی!' : 'سوختی! اشکالی ندارد'}</h1>
    <div class="stat-grid" style="margin:12px 0"><div><b>${fa(RN.score)}</b><span>امتیاز</span></div><div><b>${fa(RN.ayahs)}</b><span>آیه</span></div><div><b>${fa(RN.coins)}</b><span>سکه</span></div></div>
    ${RN.newBest ? '<p><b>🏆 رکورد تازه!</b></p>' : p.rb ? `<p class="muted">بهترین امتیاز: ${fa(p.rb)}</p>` : ''}
    ${RN.stars ? `<p class="muted">+${fa(RN.stars)} ستاره ⭐ برای سوره‌های کامل</p>` : ''}
    <div class="rn-tip">${win ? (nl ? `✨ دونده‌ات به آخرین آیه‌ای که حفظ کرده‌ای رسید. آیه‌های بیشتری حفظ کن تا بازی درازتر شود و امتیازت بالاتر برود!` : '🎉 همهٔ جزء ۳۰ را دویدی!') : '💪 آیه‌ها را بیشتر مرور کن تا دفعهٔ بعد راه درازتری بدوی و آتش را رد کنی!'}</div>
    ${saveBtns ? `<div class="rn-tip">💾 سوره‌ای را ${fa(RN_CLEARS)} بار گذرانده‌ای؛ می‌توانی ذخیره‌اش کنی:</div><div class="stack" style="margin-bottom:8px">${saveBtns}</div>` : ''}
    <div class="stack">${win && nl ? `<button class="btn" data-act="rnLearn">🌱 یاد گرفتن ${rnNL(nl)}</button>` : ''}<button class="btn gold" data-act="rnAgain">دوباره 🔁</button><button class="btn ghost" data-act="go" data-to="games">بازی‌ها</button></div></div>`;
}

/* ---- حلقه و ورودی ---- */
function rnFrame(now) {
  if (R().name !== 'run') { RN.loop = false; RN.phase = 'idle'; stopAudio(); return; }
  const cv = $('#rncv'); if (!cv) { RN.loop = false; return; }
  if (cv !== RN.cv) rn3Setup(cv);
  const dt = Math.min(.05, (now - (RN.last || now)) / 1000); RN.last = now;
  RN.fdt = dt; rnUpdate(dt); rnDraw(); requestAnimationFrame(rnFrame);
}
VIEW.run = () => `<div class="rn" id="rn">
  <div class="rn-top"><button class="x" data-act="rnQuit" aria-label="خروج">✕</button><b id="rnSc" class="rn-pill"></b><b id="rnCo" class="rn-pill"></b><span id="rnSu" class="rn-surah"></span></div>
  <div id="rnProg" aria-hidden="true"><i></i><span>🏁</span></div>
  <div class="rn-stage" id="rnStage"><canvas id="rncv" aria-label="صحنهٔ بازی دونده"></canvas><div id="rnTime"><i></i></div><div id="rnGate" aria-live="polite"></div><div id="rnMsg" class="rn-msg" aria-hidden="true"></div><div id="rnBanner" class="rn-banner" hidden></div><div id="rnOv" class="rn-ov" hidden></div></div></div>`;
VIEW.run_after = () => {
  if (!runPlan().length) { go('games'); return; }
  rn3Setup($('#rncv'));
  if (RN.phase === 'run' || RN.phase === 'bonus' || RN.phase === 'dying') { RN.q && (RN.q.shown = false); rnGate(); } else if (RN.phase !== 'dead' && RN.phase !== 'win') RN.phase = 'idle';
  rnHud(); rnOverlay(); rnBanner(RN.banner || null);
  if (!RN.loop) { RN.loop = true; RN.last = 0; requestAnimationFrame(rnFrame); }
  const st = $('#rnStage'); let x0 = null;                       // کشیدن انگشت (یا ماوس) به چپ و راست
  st.addEventListener('pointerdown', e => { if (!e.target.closest('button')) x0 = e.clientX; });
  st.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 30) { rnMove(dx > 0 ? 1 : -1); x0 = null; } });   // هر کشیدن فقط یک مسیر
  const up = () => { x0 = null; }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
};
const rnMove = d => { if (RN.phase === 'run' || RN.phase === 'bonus') RN.lane = Math.min(2, Math.max(0, RN.lane + d)); };
window.addEventListener('keydown', e => { if (R().name !== 'run') return; if (e.key === 'ArrowLeft') { rnMove(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { rnMove(1); e.preventDefault(); } });
window.addEventListener('resize', () => { if (R().name === 'run') rnSize(); });

