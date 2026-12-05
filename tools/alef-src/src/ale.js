/* ===== موتور درس الفبا =====
   هر درس: مرور ← مطلب جدید ← تثبیت ← تمرینات ← پایان (کاشت در باغچه).
   صدا: audio/alef/<شناسه>.mp3 ؛ اگر فایل نبود، فقط یک زنگ ملایم (جای‌نگهدار) پخش می‌شود. صدای مصنوعی تولید نمی‌شود. */
const aleItem = id => ALE_ITEMS[id] || ALE_SHAPES[id];
const ALE_MK = /[ً-ٰٟۖ-ۭـ]/;
const aleNorm = c => /[أإآٱ]/.test(c) ? 'ا' : c === 'ى' ? 'ي' : c;
const aleD = () => { const p = P(); if (!p.ale) p.ale = { done: {}, items: {} }; return p.ale; };
function cleanAle(a) {
  const o = { done: {}, items: {} }; if (!a || typeof a !== 'object') return o;
  for (const id in (a.done || {})) if (ALE_LESSONS[id]) o.done[id] = 1;
  for (const id in (a.items || {})) { const x = a.items[id]; if (ALE_ITEMS[id] && x) o.items[id] = { n: Math.max(0, Math.min(99, Math.round(+x.n) || 0)), w: x.w ? 1 : 0 }; }
  return o;
}
let ALE = null, aleTok = 0, ALE_AC = null; const ALE_MISS = new Set(), ALE_AU = new Audio();
function aleChime(f = 660) {
  try {
    ALE_AC = ALE_AC || new (window.AudioContext || window.webkitAudioContext)(); const t = ALE_AC.currentTime, o = ALE_AC.createOscillator(), g = ALE_AC.createGain();
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.22, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .4);
    o.connect(g); g.connect(ALE_AC.destination); o.start(t); o.stop(t + .45);
  } catch (e) { }
}
function aleSnd(id) {
  return new Promise(res => {
    if (S.set.sound === false) return res('mute');
    const miss = () => { ALE_MISS.add(id); aleChime(); setTimeout(() => res('miss'), 450); };
    if (ALE_MISS.has(id)) { aleChime(); return setTimeout(() => res('miss'), 450); }
    stopAudio(); const a = ALE_AU; a.onended = () => res('ok'); a.onerror = miss; a.src = 'audio/alef/' + id + '.mp3';
    const p = a.play(); if (p && p.catch) p.catch(e => { if (e && e.name !== 'NotAllowedError') miss(); else res('blocked'); });
  });
}
const aleCard = id => { const it = aleItem(id); return `<span class="ale-ch">${it.ch}</span>`; };
const aleGuide = (say = '') => `<div class="ale-guide" aria-hidden="true">🐥</div>`;
const aleBar = () => `<div class="ale-top"><button class="btn ghost small" data-act="aleExit" style="width:auto">✕</button><div class="ale-dots">${aleSteps().map((s, i) => `<i class="${i < ALE.si ? 'd' : i === ALE.si ? 'c' : ''}"></i>`).join('')}</div></div>`;
const aleSteps = () => ALE.steps;

/* ----- مسیر (نقشهٔ ۴۰ درس) ----- */
VIEW.alf_old = VIEW.alf;
VIEW.alf = arg => {
  const [sec, x] = arg;
  if (sec === 'l') return aleLessonView(x);
  if (sec) return VIEW.alf_old(arg);
  const d = aleD(), tiers = [1, 2, 3, 4];
  const open = (i) => { const id = ALE_PLAN[i][0]; if (!ALE_LESSONS[id]) return false; return i === 0 || d.done[ALE_PLAN[i - 1][0]] || d.done[id]; };
  const planted = Object.keys(d.items).map(id => `<span class="ale-pl">${ALE_ITEMS[id].ch}</span>`).join('');
  return `<div class="stack"><h1>الفبای قرآن 🔤</h1>
    <div class="card ale-garden"><b>🌷 باغچهٔ من</b><div class="ale-pls">${planted || '<span class="muted">هنوز چیزی نکاشته‌ای</span>'}</div></div>
    ${tiers.map(t => `<div><p class="ale-tier">دستهٔ ${fa(t)}</p><div class="ale-path">${ALE_PLAN.map((p, i) => ({ p, i })).filter(o => o.p[0][0] == t).map(({ p, i }) => {
      const id = p[0], ok = open(i), dn = d.done[id];
      return `<button class="ale-node${dn ? ' dn' : ''}${ok ? '' : ' lk'}" ${ok ? `data-act="aleStart" data-id="${id}"` : 'disabled'} aria-label="درس ${id}"><span>${p[1]}</span><small>${dn ? '✅' : ok ? '▶' : '🔒'}</small></button>`;
    }).join('')}</div></div>`).join('')}
    <button class="gcard" style="--gh:330" data-act="go" data-to="alf/r"><span class="gem" aria-hidden="true">📖</span><span class="gtx"><b>آیه‌خوانی</b><small>کلمه‌ها را لمس کن و بشنو</small></span></button>
    <button class="gcard" style="--gh:200" data-act="go" data-to="alf/L"><span class="gem" aria-hidden="true">🔤</span><span class="gtx"><b>همهٔ حرف‌ها</b><small>مرور آزاد حرف‌ها و حرکت‌ها</small></span></button></div>`;
};
VIEW.alf_after = arg => { if (arg[0] === 'l') aleAfter(); };

/* ----- راه‌اندازی درس ----- */
function aleBegin(id) {
  const L = ALE_LESSONS[id]; if (!L) return;
  const steps = []; if (L.intro) steps.push('intro'); else if (L.review.length) steps.push('rev');
  steps.push('new', 'chk'); L.activities.forEach(a => steps.push('act')); steps.push('end');
  ALE = { id, L, steps, si: 0, qi: 0, first: 0, tried: false, bad: [], retried: false, weak: false, list: null, ai: 0, st: {}, tok: ++aleTok };
  aleEnter(); go('alf/l/' + id); draw();
}
function aleEnter() {
  const ph = ALE.steps[ALE.si]; ALE.qi = 0; ALE.first = 0; ALE.tried = false; ALE.bad = []; ALE.st = {};
  if (ph === 'rev') ALE.list = ALE.L.review.slice(0, 4).map(r => { const o = shuffle(Object.keys(ALE_ITEMS).filter(k => k !== r))[0]; return { k: 'hear', say: r, opts: [r, o || 'star'] }; });
  if (ph === 'chk') ALE.list = ALE.list && ALE.retried ? shuffle(ALE.L.checks) : ALE.L.checks;
  if (ph === 'act') { ALE.act = ALE.L.activities[ALE.steps.slice(0, ALE.si).filter(s => s === 'act').length]; ALE.tr = 0; ALE.found = 0; }
  ALE.auto = ph;
}
function aleNext() {
  if (!ALE) return; ALE.si++; aleEnter(); draw();
}
const aleOk = () => /#\/alf\/l\//.test(location.hash) && ALE;

function aleLessonView(id) {
  if (!ALE || ALE.id !== id) return VIEW.alf([]);
  const ph = ALE.steps[ALE.si], L = ALE.L, it = aleItem(L.new);
  let body = '';
  if (ph === 'intro') body = `<div class="ale-c">${aleGuide()}<button class="ale-spk" data-act="aleSay" data-s="welcome" aria-label="بشنو">🔊</button><button class="ale-go" data-act="aleNext" aria-label="ادامه">▶</button></div>`;
  else if (ph === 'rev' || ph === 'chk') body = aleCheckView();
  else if (ph === 'new') body = `<div class="ale-c"><div class="ale-big pop">${it.ch}</div><div class="ale-pic">${it.pic}</div><div class="row" style="gap:14px;justify-content:center"><button class="ale-spk" data-act="aleSay" data-s="${L.new}" aria-label="بشنو">🔊</button><button class="ale-go" data-act="aleNext" aria-label="ادامه">▶</button></div></div>`;
  else if (ph === 'act') body = aleActView();
  else if (ph === 'end') body = `<div class="ale-c"><div class="ale-big pop">${it.ch}</div><div class="ale-plant">🌷</div><p class="muted">در باغچه‌ات کاشته شد!</p><button class="ale-go" data-act="aleDone" aria-label="تمام">✔</button></div>`;
  return `<div class="ale">${aleBar()}${body}</div>`;
}
function aleOptHtml(id, extra = '') { return `<button class="ale-opt${ALE.bad.includes(id) ? ' gone' : ''}" data-act="aleAns" data-v="${id}" ${ALE.bad.includes(id) ? 'disabled' : ''}>${extra || aleCard(id)}</button>`; }
function aleCheckView() {
  const q = ALE.list[ALE.qi]; let head = '', opts = '';
  if (q.k === 'hear') { head = `<button class="ale-spk big" data-act="aleSay" data-s="${q.say}" aria-label="بشنو">🔊</button>`; opts = shuffleOnce(q.opts).map(o => aleOptHtml(o)).join(''); }
  else if (q.k === 'see') { head = `<div class="ale-big sm">${aleItem(q.show).ch}</div>`; opts = shuffleOnce(q.opts).map(o => aleOptHtml(o, `<span class="ale-ch">🔊</span>`)).join(''); }
  else { head = `<button class="ale-spk big" data-act="aleSay" data-s="${q.target}" aria-label="بشنو">🔊</button>`; opts = shuffleOnce(q.pool).map(o => aleOptHtml(o)).join(''); }
  return `<div class="ale-c">${head}<div class="ale-opts n${(q.opts || q.pool).length}">${opts}</div></div>`;
}
function shuffleOnce(a) { const k = 'o' + ALE.qi + ALE.steps[ALE.si]; return ALE.st[k] || (ALE.st[k] = shuffle(a)); }
function aleActView() {
  const a = ALE.act, it = aleItem(a.item || a.target);
  if (a.k === 'trace') return `<div class="ale-c"><svg id="aleTr" class="ale-tr" viewBox="0 0 100 160" aria-label="ردیابی"><path id="aleG" d="${it.path}" class="g"/><polyline id="aleP" class="p c${ALE.tr % 3}" points=""/></svg><div class="ale-dots2">${[0, 1, 2].map(i => `<i class="${i < ALE.tr ? 'd' : ''}"></i>`).join('')}</div></div>`;
  if (a.k === 'hunt') {
    if (!ALE.st.tiles) { const t = []; for (let i = 0; i < a.n; i++) t.push([a.target, 1]); while (t.length < 12) t.push([pick(a.decoys), 0]); ALE.st.tiles = shuffle(t); }
    return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${a.target}" aria-label="بشنو">🔊</button><div class="ale-hunt">${ALE.st.tiles.map((t, i) => `<button class="ale-t${t[2] ? ' f' : ''}" data-act="aleHunt" data-i="${i}">${aleCard(t[0])}</button>`).join('')}</div></div>`;
  }
  if (a.k === 'drag') return `<div class="ale-c"><div class="ale-slot" id="aleSlot"><span class="ale-ch big">${it.ch}</span></div><div class="ale-piece" id="alePiece"><span class="ale-ch big">${it.ch}</span></div></div>`;
  if (a.k === 'gem') {
    const [s, ay] = a.ayah.split(':').map(Number), ws = words(s, ay);
    const html = ws.map(w => { const cl = []; for (const c of w) { if (ALE_MK.test(c) && cl.length) cl[cl.length - 1] += c; else cl.push(c); } return `<span class="ale-wd">${cl.map(c => aleNorm(c[0]) === it.ch ? `<b class="gold" data-act="aleSay" data-s="${a.item}">${c}</b>` : c).join('')}</span>`; }).join(' ');
    return `<div class="ale-c"><p class="muted" style="margin:0">حرف طلایی را پیدا کن ✨</p><div class="ayah ale-ay">${html}</div><button class="ale-go" data-act="aleNext" aria-label="ادامه">▶</button></div>`;
  }
  return '';
}

/* ----- پس از رسم: ردیابی و کشیدن ----- */
function aleAfter() {
  if (!ALE) return; const ph = ALE.steps[ALE.si], my = ALE.tok;
  if (ph === 'new' && ALE.auto === 'new') { ALE.auto = ''; (async () => { for (let i = 0; i < 3; i++) { if (!aleOk() || ALE.tok !== my || ALE.steps[ALE.si] !== 'new') return; await aleSnd(ALE.L.new); await sleep(500); } })(); }
  if ((ph === 'chk' || ph === 'rev') && ALE.auto) { ALE.auto = ''; const q = ALE.list[ALE.qi]; if (q.k !== 'see') setTimeout(() => aleOk() && aleSnd(q.say || q.target), 250); }
  if (ph === 'intro' && ALE.auto) { ALE.auto = ''; setTimeout(() => aleOk() && aleSnd('welcome'), 300); }
  if (ph === 'act') { const a = ALE.act; if (a.k === 'trace') aleTrace(); if (a.k === 'drag') aleDrag(); if (a.k === 'hunt' && ALE.auto) { ALE.auto = ''; setTimeout(() => aleOk() && aleSnd(a.target), 250); } }
}
function aleTrace() {
  const svg = $('#aleTr'); if (!svg) return; const g = $('#aleG'), poly = $('#aleP'), len = g.getTotalLength(), pts = [];
  for (let i = 0; i <= 24; i++) { const p = g.getPointAtLength(len * i / 24); pts.push([p.x, p.y, false]); }
  let down = false, line = [], started = false, fin = false;
  const toS = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const reset = () => { poly.style.transition = 'opacity .5s'; poly.style.opacity = 0; line = []; pts.forEach(q => q[2] = false); started = false; setTimeout(() => { poly.setAttribute('points', ''); poly.style.transition = ''; }, 520); };
  svg.onpointerdown = e => { if (fin) return; down = true; line = []; started = false; pts.forEach(q => q[2] = false); poly.style.opacity = 1; try { svg.setPointerCapture(e.pointerId); } catch (x) { } svg.onpointermove(e); e.preventDefault(); };
  svg.onpointermove = e => {
    if (!down || fin) return; const p = toS(e); line.push(p.x.toFixed(1) + ',' + p.y.toFixed(1)); poly.setAttribute('points', line.join(' '));
    let near = 1e9; for (const q of pts) { const d = Math.hypot(p.x - q[0], p.y - q[1]); if (d < near) near = d; if (d < 17) q[2] = true; }
    if (near < 24) started = true; else if (started && near > 36) { reset(); return; }
    if (pts.every(q => q[2])) { fin = true; down = false; ALE.tr++; aleChime(784); const my = ALE.tok;
      setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; if (ALE.tr >= ALE.act.times) aleNext(); else draw(); }, 700); }
  };
  svg.onpointerup = svg.onpointercancel = () => { if (down && !fin) { down = false; if (!pts.every(q => q[2])) reset(); } };
}
function aleDrag() {
  const pc = $('#alePiece'), sl = $('#aleSlot'); if (!pc || !sl) return; let d = null;
  pc.onpointerdown = e => { d = { x: e.clientX, y: e.clientY }; pc.style.transition = ''; try { pc.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); };
  pc.onpointermove = e => { if (d) pc.style.transform = `translate(${e.clientX - d.x}px,${e.clientY - d.y}px)`; };
  const end = e => {
    if (!d) return; d = null; const a = pc.getBoundingClientRect(), b = sl.getBoundingClientRect();
    if (Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2) < 60) {
      pc.style.display = 'none'; sl.classList.add('ok'); aleChime(784); const my = ALE.tok; setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 800);
    } else { pc.style.transition = 'transform .25s'; pc.style.transform = ''; }
  };
  pc.onpointerup = pc.onpointercancel = end;
}

/* ----- اقدام‌ها ----- */
const ALE_ACT = {
  aleStart: el => aleBegin(el.dataset.id),
  aleExit: () => { ALE = null; stopAudio(); go('alf'); },
  aleNext: () => aleNext(),
  aleSay: el => { aleSnd(el.dataset.s); },
  aleAns: el => {
    const q = ALE.list[ALE.qi], v = el.dataset.v, right = q.k === 'hear' ? q.say : q.k === 'see' ? q.show : q.target;
    if (v === right) {
      if (!ALE.tried) ALE.first++; el.classList.add('ok'); aleChime(784); const my = ALE.tok;
      setTimeout(() => {
        if (!aleOk() || ALE.tok !== my) return; ALE.qi++; ALE.tried = false; ALE.bad = [];
        if (ALE.qi < ALE.list.length) { ALE.auto = ALE.steps[ALE.si]; draw(); return; }
        const ph = ALE.steps[ALE.si];
        if (ph === 'chk' && ALE.first < 2) { if (!ALE.retried) { ALE.retried = true; ALE.si--; aleEnter(); draw(); return; } ALE.weak = true; }
        aleNext();
      }, 700);
    } else { ALE.tried = true; ALE.bad.push(v); el.classList.add('no'); setTimeout(() => aleSnd('again'), 150); setTimeout(() => aleOk() && draw(), 450); }
  },
  aleHunt: el => {
    const t = ALE.st.tiles[+el.dataset.i]; if (t[2]) return;
    if (t[1]) { t[2] = 1; ALE.found++; aleSnd(ALE.act.target); el.classList.add('f'); if (ALE.found >= ALE.act.n) { const my = ALE.tok; setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 900); } }
    else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); }
  },
  aleDone: () => {
    const d = aleD(), id = ALE.L.new, first = !d.done[ALE.id]; d.done[ALE.id] = 1; const x = d.items[id] || { n: 0, w: 0 }; x.n++; x.w = ALE.weak ? 1 : 0; d.items[id] = x;
    if (first) addStars(2); save(); celebrate(); aleSnd('good'); ALE = null; go('alf');
  }
};
