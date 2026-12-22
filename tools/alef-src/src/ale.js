/* ===== موتور درس الفبا =====
   هر درس: مرور ← مطلب جدید ← تثبیت ← تمرینات ← پایان (کاشت در باغچه).
   صدا: audio/alef/<شناسه>.mp3 ؛ اگر فایل نبود، فقط یک زنگ ملایم (جای‌نگهدار) پخش می‌شود. صدای مصنوعی تولید نمی‌شود. */
const ALE_MK = /[ً-ٰٟۖ-ۭـ]/;
const aleNorm = c => /[أإآٱ]/.test(c) ? 'ا' : /[ىیي]/.test(c) ? 'ي' : c === 'ک' ? 'ك' : c;
const aleHit = (c, it) => it.t === 'letter' ? aleNorm(c[0]) === it.ch : !!it.mk && new RegExp(it.mk).test(c.slice(1));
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
function aleAlt(id) {
  if (ALE_SIGN[id]) return 'mim-' + ALE_SIGN[id]; if (id.includes('~')) return id.split('~')[0];
  const w = ALE_WORDS[id]; return w && w.same ? w.alt : null;   // جایگزین فقط وقتی همان تلفظ است
}
/* ALE_HAVE را build.py از روی فایل‌های audio/alef می‌سازد. سؤالی که صدایش ضبط نشده پرسیده نمی‌شود. */
const aleHas = id => {
  if (!id || ALE_SHAPES[id]) return true;
  id = String(id).split('~')[0]; id = ALE_ALIAS[id] || id;
  return ALE_HAVE.has(id) || !!(ALE_WORDS[id] && ALE_WORDS[id].same && ALE_HAVE.has(ALE_WORDS[id].alt));
};
const aleAskable = q => q.k === 'q' ? aleHas(q.snd) : q.k === 'see' ? q.opts.every(aleHas) && (!q.pre || aleHas(q.pre)) : aleHas(q.say || q.target);
function aleUsable(a) {   // فعالیت بدون موارد بی‌صدا؛ اگر چیزی نماند null
  const some = (k, v) => v.length ? Object.assign({}, a, { [k]: v }) : null;
  if (a.k === 'pick' || a.k === 'sort') return some('items', a.items.filter(aleHas));
  if (a.k === 'memory') { const v = a.items.filter(aleHas); return v.length > 1 ? some('items', v) : null; }
  if (a.k === 'say') return some('ids', a.ids.filter(aleHas));
  if (a.k === 'rhythm') return some('seq', a.seq.filter(aleHas));
  if (a.k === 'listen') return some('pairs', a.pairs.filter(p => p.every(aleHas)));
  if (a.k === 'show') return a.frames.every(aleHas) ? a : null;
  if (a.k === 'mark') {
    if (a.words) return a.signs.every(aleHas) || a.words.every(aleHas) ? some('words', a.words.filter(aleHas)) : null;
    return some('signs', a.signs.filter(sg => ALE_ITEMS[sg].ns ? a.letters.every(l => aleHas(l + '-' + ALE_SIGN[sg])) : aleHas(sg)));
  }
  return a;
}
function aleSnd(id, alt) {   // اگر صدای id نبود و alt داشتیم (یا id نام علامت/واژه/شکل بود)، صدای جایگزین پخش می‌شود
  if (!id) return Promise.resolve('none');
  id = ALE_ALIAS[id] || id; alt = alt || aleAlt(id);
  return new Promise(res => {
    if (S.set.sound === false) return res('mute');
    const miss = () => { ALE_MISS.add(id); if (alt) return aleSnd(alt).then(res); aleChime(); setTimeout(() => res('miss'), 450); };
    if (ALE_MISS.has(id)) { if (alt) return aleSnd(alt).then(res); aleChime(); return setTimeout(() => res('miss'), 450); }
    stopAudio(); const a = ALE_AU; a.onended = () => res('ok'); a.onerror = miss; a.src = 'audio/alef/' + id + '.mp3';
    const p = a.play(); if (p && p.catch) p.catch(e => { if (e && e.name !== 'NotAllowedError') miss(); else res('blocked'); });
  });
}
const aleCard = id => { const it = aleItem(id); return `<span class="ale-ch${it.t === 'word' ? ' aw' : it.t === 'form' || it.t === 'sign' ? ' fm' : ''}">${it.ch}</span>`; };
/* ----- مسکات: «آقاجون»، پیرمرد ریش‌سفید مهربان و بانمک؛ وقتی صدا پخش شود دهانش با آن می‌جنبد ----- */
function mascot(cls = '') {
  const br = (x1, y1, cx, cy, x2, y2) => `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" stroke="#c9d1da" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  return `<div class="mas ${cls}" aria-hidden="true"><svg viewBox="0 0 200 232" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 232C20 182 56 162 100 162s80 20 80 70z" fill="#8a6a45"/><path d="M20 232C20 196 34 180 52 172l8 60zM180 232c0-36-14-52-32-60l-8 60z" fill="#74573a"/>
  <path d="M74 164c6 12 20 18 26 18s20-6 26-18" fill="#f7f3ea" stroke="#e3dccb" stroke-width="2"/>
  <circle cx="52" cy="100" r="10" fill="#e3ad7f"/><circle cx="148" cy="100" r="10" fill="#e3ad7f"/>
  <ellipse cx="100" cy="94" rx="47" ry="49" fill="#f1c496"/>
  <path d="M48 72C44 20 156 20 152 72c-14-9-90-9-104 0z" fill="#fff" stroke="#d3d9e1" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M56 54c30-14 62-14 92 0M52 64c32-12 66-12 98 0" fill="none" stroke="#dde2e9" stroke-width="3" stroke-linecap="round"/>
  <path d="M47 73c18-10 88-10 106 0" fill="none" stroke="#d3d9e1" stroke-width="3"/>
  <circle cx="66" cy="110" r="8" fill="#e8907f" opacity=".4"/><circle cx="134" cy="110" r="8" fill="#e8907f" opacity=".4"/>
  <g class="brow-l">${br(64, 82, 78, 76, 93, 80)}</g><g class="brow-r">${br(107, 80, 122, 76, 136, 82)}</g>
  <g class="eye eye-l"><ellipse cx="80" cy="94" rx="6" ry="7.5" fill="#3b2a20"/><circle cx="82" cy="91" r="2.2" fill="#fff"/></g>
  <g class="eye eye-r"><ellipse cx="120" cy="94" rx="6" ry="7.5" fill="#3b2a20"/><circle cx="122" cy="91" r="2.2" fill="#fff"/></g>
  <path d="M68 105q12 8 24 0M108 105q12 8 24 0" fill="none" stroke="#d9a879" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="100" cy="110" rx="11" ry="9" fill="#e2967a"/>
  <path d="M50 102C42 154 68 206 100 220c32-14 58-66 50-118-8 16-24 22-50 22S58 118 50 102z" fill="#fff" stroke="#cdd4dd" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M72 152q8 14 22 10M128 152q-8 14-22 10M84 182q16 10 32 0" fill="none" stroke="#dfe4ea" stroke-width="3" stroke-linecap="round"/>
  <ellipse class="mouth" cx="100" cy="134" rx="10" ry="3.6" fill="#9c3d36"/>
  <path d="M100 120c-6-6-18-6-24 2 8 4 16 2 24 0zM100 120c6-6 18-6 24 2-8 4-16 2-24 0z" fill="#fff" stroke="#cdd4dd" stroke-width="2.2" stroke-linejoin="round"/>
  </svg></div>`;
}
(function () {   // دهان مسکات با هر صدایی که پخش شود هماهنگ می‌شود
  const sync = () => document.body.classList.toggle('speaking', [AU, AW, ALE_AU].some(a => a && a.src && !a.paused && !a.ended));
  [AU, AW, ALE_AU].forEach(a => ['play', 'playing', 'pause', 'ended', 'error', 'emptied', 'abort'].forEach(e => a.addEventListener(e, sync)));
})();
const MAS_SAY = ['سلام نازنین! امروز کدوم حرف رو شکار کنیم؟', 'ریشم سفید شده، ولی حرف‌ها رو خوب یادمه. بیا امتحان کن!', 'آقاجون فدات بشه، یه درس دیگه بریم؟', 'هر حرفی که یاد بگیری، یه گل تو باغچه‌ات می‌کارم.'];
const aleGuide = () => mascot('big');
const aleBar = () => `<div class="ale-top"><button class="btn ghost small" data-act="aleExit" style="width:auto">✕</button><div class="ale-dots">${aleSteps().map((s, i) => `<i class="${i < ALE.si ? 'd' : i === ALE.si ? 'c' : ''}"></i>`).join('')}</div>${mascot('mini')}</div>`;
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
  const nd = Object.keys(d.done).length, say = MAS_SAY[(nd + new Date().getDate()) % MAS_SAY.length];
  return `<div class="stack"><div class="mas-hero"><button class="mas-tap" data-act="aleHello" aria-label="آقاجون">${mascot('big')}</button><div class="mas-bubble"><b>الفبای قرآن</b><span>${say}</span><small>${fa(nd)} از ${fa(Object.keys(ALE_LESSONS).length)} درس</small><i class="mas-bar"><u style="width:${Math.round(100 * nd / Object.keys(ALE_LESSONS).length)}%"></u></i></div></div>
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
  const weakRev = Object.entries(aleD().items).filter(([k, v]) => v.w && k !== L.new && ALE_ITEMS[k] && ALE_ITEMS[k].t !== 'concept' && aleHas(k)).map(([k]) => k).slice(0, 2);
  const acts = L.activities.map(aleUsable).filter(Boolean);
  const steps = []; if (L.intro) steps.push('intro'); else if (L.review.length || weakRev.length) steps.push('rev');
  steps.push('new', 'chk'); acts.forEach(a => steps.push('act')); if (L.assess) steps.push('asm'); steps.push('end');
  ALE = { weakSet: new Set(), weakRev, acts, id, L, steps, si: 0, qi: 0, first: 0, tried: false, bad: [], retried: false, weak: false, list: null, ai: 0, st: {}, tok: ++aleTok };
  aleEnter(); go('alf/l/' + id); draw();
}
function aleKnown() {   // آنچه کودک تا همین درس دیده است
  const K = { L: [], S: [], C: [] };
  for (const [id] of ALE_PLAN) { const l = ALE_LESSONS[id]; if (!l) continue; const n = ALE_ITEMS[l.new]; if (n) (n.t === 'letter' ? K.L : n.t === 'sign' ? K.S : K.C).push(l.new); if (id === ALE.id) break; }
  return K;
}
function aleOthers(id, n = 1) {
  const it = aleItem(id) || {}, K = aleKnown(); let pool = [];
  if (it.t === 'letter') pool = K.L.filter(x => x !== id);
  else if (it.t === 'syl') pool = K.L.filter(x => x !== it.base).map(x => x + '-' + it.v);
  else if (it.t === 'form') pool = K.L.filter(x => x !== it.base).map(x => x + '~' + it.f);
  else if (it.t === 'sign') pool = K.S.filter(x => x !== id && x !== 'tnw');
  else if (it.t === 'concept') pool = K.C.filter(x => x !== id);
  else if (it.t === 'word') pool = Object.keys(ALE_WORDS).filter(x => x !== id && ALE_WORDS[x].g === it.g);
  if (!pool.length) pool = ['star'];
  return shuffle(pool).slice(0, n);
}
function aleEnter() {
  const ph = ALE.steps[ALE.si]; ALE.qi = 0; ALE.first = 0; ALE.tried = false; ALE.bad = []; ALE.st = {}; ALE.list = null; ALE.sel = null;
  if (ph === 'rev') ALE.list = [...new Set([...ALE.weakRev, ...ALE.L.review])].slice(0, 4).map((r, i) => { const o = aleOthers(r)[0] || 'star'; return i % 2 ? { k: 'see', show: r, opts: [r, o] } : { k: 'hear', say: r, opts: [r, o] }; });
  if (ph === 'chk') ALE.list = ALE.retried ? shuffle(ALE.L.checks) : ALE.L.checks;
  if (ph === 'asm') ALE.list = ALE.L.assess.map(r => ({ k: 'hear', say: r, opts: [r, ...aleOthers(r)] }));
  if (ph === 'act') {
    const a = ALE.act = ALE.acts[ALE.steps.slice(0, ALE.si).filter(x => x === 'act').length]; ALE.tr = 0; ALE.found = 0; ALE.st.i = 0;
    if (a.k === 'pick') ALE.list = Array.from({ length: a.rounds }, (x, i) => { const r = a.items[i % a.items.length]; return { k: 'hear', say: r, opts: [r, ...shuffle(a.items.filter(z => z !== r)).slice(0, 2)] }; }).sort(() => Math.random() - .5);
    if (a.k === 'teacher') ALE.list = [{ k: 'see', show: a.item, opts: [a.item, a.said], pre: a.said }];
    if (a.k === 'memory') ALE.st.cards = shuffle([...a.items.map(i => ({ id: i, t: 'c' })), ...a.items.map(i => ({ id: i, t: 's' }))]), ALE.st.open = [];
    if (a.k === 'mark') ALE.st.pairs = a.words ? a.words.map(w => [w, a.signs[0], w]) : a.letters.flatMap(l => a.signs.map(sg => [l, sg, l + '-' + ALE_SIGN[sg]]));
    if (a.k === 'show') ALE.st.done = 0;
    if (a.k === 'sort') ALE.st.items = shuffle(a.items);
    if (a.k === 'dots') ALE.st.placed = [], ALE.st.miss = 0;
  }
  if (ph === 'rev' || ph === 'chk' || ph === 'asm') {
    ALE.list = ALE.list.filter(aleAskable);
    if (!ALE.list.length && ALE.si < ALE.steps.length - 1) { ALE.si++; aleEnter(); return; }
  }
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
  else if (ph === 'rev' || ph === 'chk' || ph === 'asm') body = aleCheckView();
  else if (ph === 'new') body = `<div class="ale-c"><div class="ale-big pop">${it.ch}</div><div class="ale-pic">${it.pic}</div><div class="row" style="gap:14px;justify-content:center"><button class="ale-spk" data-act="aleSay" data-s="${L.new}" aria-label="بشنو">🔊</button><button class="ale-go" data-act="aleNext" aria-label="ادامه">▶</button></div></div>`;
  else if (ph === 'act') body = aleActView();
  else if (ph === 'end') body = `<div class="ale-c">${mascot('cheer')}<div class="ale-big pop">${it.ch}</div><div class="ale-plant">🌷</div><p class="muted">در باغچه‌ات کاشته شد!</p><button class="ale-go" data-act="aleDone" aria-label="تمام">✔</button></div>`;
  return `<div class="ale">${aleBar()}${body}</div>`;
}
function aleOptHtml(id, extra = '') { return `<button class="ale-opt${ALE.bad.includes(id) ? ' gone' : ''}" data-act="aleAns" data-v="${id}" ${ALE.bad.includes(id) ? 'disabled' : ''}>${extra || aleCard(id)}</button>`; }
function aleCheckView() {
  const q = ALE.list[ALE.qi]; let head = '', opts = '';
  if (q.k === 'hear') { head = `<button class="ale-spk big" data-act="aleSay" data-s="${q.say}" aria-label="بشنو">🔊</button>`; opts = shuffleOnce(q.opts).map(o => aleOptHtml(o)).join(''); }
  else if (q.k === 'see') { head = `<div class="ale-big sm">${aleItem(q.show).ch}</div>`; opts = shuffleOnce(q.opts).map((o, i) => `<button class="ale-opt ale-hear c${i}${ALE.bad.includes(o) ? ' gone' : ''}${ALE.sel === o ? ' sel' : ''}" data-act="aleHear" data-v="${o}" ${ALE.bad.includes(o) ? 'disabled' : ''}><span class="ale-ch">🔊</span></button>`).join('') + `<div class="ale-cf"><button class="ale-go" id="aleCf" data-act="aleConfirm" aria-label="این است" ${ALE.sel ? '' : 'disabled'}>✔</button></div>`; }
  else if (q.k === 'q') { head = `<div class="ale-big sm">${q.icon}</div><button class="ale-spk" data-act="aleSay" data-s="${q.snd}" aria-label="بشنو">🔊</button>`; opts = shuffleOnce(q.opts).map(o => aleOptHtml(o)).join(''); }
  else { head = `<button class="ale-spk big" data-act="aleSay" data-s="${q.target}" aria-label="بشنو">🔊</button>`; opts = shuffleOnce(q.pool).map(o => aleOptHtml(o)).join(''); }
  return `<div class="ale-c">${head}<div class="ale-opts n${(q.opts || q.pool).length}">${opts}</div></div>`;
}
function shuffleOnce(a) { const k = 'o' + ALE.qi + ALE.steps[ALE.si]; return ALE.st[k] || (ALE.st[k] = shuffle(a)); }
function aleActView() {
  const a = ALE.act, it = aleItem(a.item || a.target) || {};
  if (a.k === 'pick' || a.k === 'teacher') return aleCheckView();
  if (['memory', 'mark', 'rhythm', 'say', 'sort', 'listen', 'dots', 'show', 'steam'].includes(a.k)) return aleActView2(a);
  if (a.k === 'trace') return `<div class="ale-c"><svg id="aleTr" class="ale-tr" viewBox="0 0 100 160" aria-label="ردیابی"><path class="bg" d="${it.bg}" fill-rule="evenodd"/><path id="aleG" d="${it.path}" class="${ALE.st.dm ? 'full c' + (ALE.tr % 3) : 'g'}"/>${ALE.st.dm ? it.dots.map((d, i) => `<circle class="dot" data-act="aleDot" cx="${d[0]}" cy="${d[1]}" r="11"/>`).join('') : `<polyline id="aleP" class="p c${ALE.tr % 3}" points=""/>`}</svg><div class="ale-dots2">${[0, 1, 2].map(i => `<i class="${i < ALE.tr ? 'd' : ''}"></i>`).join('')}</div></div>`;
  if (a.k === 'hunt') {
    if (!ALE.st.tiles) { const t = []; for (let i = 0; i < a.n; i++) t.push([a.target, 1]); while (t.length < 12) t.push([pick(a.decoys), 0]); ALE.st.tiles = shuffle(t); }
    return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${a.target}" aria-label="بشنو">🔊</button><div class="ale-hunt">${ALE.st.tiles.map((t, i) => `<button class="ale-t${t[2] ? ' f' : ''}" data-act="aleHunt" data-i="${i}">${aleCard(t[0])}</button>`).join('')}</div></div>`;
  }
  if (a.k === 'drag') return `<div class="ale-c"><div class="ale-slot" id="aleSlot"><span class="ale-ch big">${it.ch}</span></div><div class="ale-piece" id="alePiece"><span class="ale-ch big">${it.ch}</span></div></div>`;
  if (a.k === 'gem') {
    const [s, ay] = a.ayah.split(':').map(Number), ws = words(s, ay); let n = 0;
    const html = ws.map(w => { const cl = []; for (const c of w) { if (ALE_MK.test(c) && cl.length) cl[cl.length - 1] += c; else cl.push(c); }
      return `<span class="ale-wd">${cl.map(c => { const h = aleHit(c, it), i = n++;
        if (a.game) return `<b class="gc${ALE.st.gf && ALE.st.gf[i] ? ' gold' : ''}" data-act="aleGem" data-i="${i}" data-h="${h ? 1 : 0}">${c}</b>`;
        return h ? `<b class="gold" data-act="aleSay" data-s="${a.item}">${c}</b>` : c; }).join('')}</span>`; }).join(' ');
    if (a.game) { ALE.st.gt = ws.reduce((t, w) => { const cl = []; for (const c of w) { if (ALE_MK.test(c) && cl.length) cl[cl.length - 1] += c; else cl.push(c); } return t + cl.filter(c => aleHit(c, it)).length; }, 0); }
    return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${a.item}" aria-label="بشنو">🔊</button><div class="ayah ale-ay">${html}</div>${a.game ? '' : '<button class="ale-go" data-act="aleNext" aria-label="ادامه">▶</button>'}</div>`;
  }
  return '';
}

/* ----- پس از رسم: ردیابی و کشیدن ----- */
function aleAfter() {
  if (!ALE) return; const ph = ALE.steps[ALE.si], my = ALE.tok;
  if (ph === 'new' && ALE.auto === 'new') { ALE.auto = ''; (async () => { for (let i = 0; i < 3; i++) { if (!aleOk() || ALE.tok !== my || ALE.steps[ALE.si] !== 'new') return; await aleSnd(ALE.L.new); await sleep(500); } })(); }
  if ((ph === 'chk' || ph === 'rev' || ph === 'asm' || (ph === 'act' && ALE.list)) && ALE.auto) {
    ALE.auto = ''; const q = ALE.list[ALE.qi], snd = q.k === 'see' ? q.pre : q.k === 'q' ? q.snd : q.say || q.target; if (snd) setTimeout(() => aleOk() && aleSnd(snd), 250);
    if (ph === 'act') return;
  }
  if (ph === 'intro' && ALE.auto) { ALE.auto = ''; setTimeout(() => aleOk() && aleSnd('welcome'), 300); }
  if (ph === 'act') { const a = ALE.act, st = ALE.st; if (ALE.auto && ['say', 'rhythm', 'mark', 'sort', 'listen', 'dots', 'show'].includes(a.k)) { ALE.auto = ''; aleActAuto(a, st); }
    if (a.k === 'steam') aleSteam();
    if (a.k === 'trace' && !st.dm) aleTrace(); if (a.k === 'drag') aleDrag(); if (a.k === 'dots') aleDots(); if (a.k === 'hunt' && ALE.auto) { ALE.auto = ''; setTimeout(() => aleOk() && aleSnd(a.target), 250); } }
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
      setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; if ((aleItem(ALE.act.item).dots || []).length) { ALE.tr--; ALE.st.dm = 1; ALE.st.dl = aleItem(ALE.act.item).dots.length; draw(); } else if (ALE.tr >= ALE.act.times) aleNext(); else draw(); }, 700); }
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
  aleHello: () => { const m = $('.mas-hero .mas'); if (m) { m.classList.remove('hi'); void m.offsetWidth; m.classList.add('hi'); } aleSnd('welcome'); },
  aleExit: () => { ALE = null; stopAudio(); go('alf'); },
  aleNext: () => aleNext(),
  aleSay: el => { aleSnd(el.dataset.s); },
  aleAns: el => {
    const q = ALE.list[ALE.qi], v = el.dataset.v, right = q.k === 'hear' ? q.say : q.k === 'see' ? q.show : q.k === 'q' ? q.right : q.target;
    if (v === right) {
      if (!ALE.tried && ALE.steps[ALE.si] === 'rev') { const x = aleD().items[right]; if (x && x.w) { x.w = 0; save(); } }
      if (!ALE.tried) ALE.first++; else if (ALE.steps[ALE.si] === 'asm') ALE.weakSet.add(right); el.classList.add('ok'); aleChime(784); const my = ALE.tok;
      setTimeout(() => {
        if (!aleOk() || ALE.tok !== my) return; ALE.qi++; ALE.tried = false; ALE.bad = []; ALE.sel = null;
        if (ALE.qi < ALE.list.length) { ALE.auto = ALE.steps[ALE.si]; draw(); return; }
        const ph = ALE.steps[ALE.si];
        if (ph === 'chk' && ALE.first < Math.min(2, ALE.list.length)) { if (!ALE.retried) { ALE.retried = true; ALE.si--; aleEnter(); draw(); return; } ALE.weak = true; }
        aleNext();
      }, 700);
    } else { if (ALE.steps[ALE.si] === 'asm') ALE.weakSet.add(right); ALE.tried = true; ALE.bad.push(v); ALE.sel = null; el.classList.add('no'); setTimeout(() => aleSnd('again'), 150); setTimeout(() => aleOk() && draw(), 450); }
  },
  aleHunt: el => {
    const t = ALE.st.tiles[+el.dataset.i]; if (t[2]) return;
    if (t[1]) { t[2] = 1; ALE.found++; aleSnd(ALE.act.target); el.classList.add('f'); if (ALE.found >= ALE.act.n) { const my = ALE.tok; setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 900); } }
    else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); }
  },
  aleDone: () => {
    const d = aleD(), id = ALE.L.new, first = !d.done[ALE.id]; d.done[ALE.id] = 1; const x = d.items[id] || { n: 0, w: 0 }; x.n++; x.w = ALE.weak ? 1 : 0; d.items[id] = x;
    (ALE.L.assess || []).forEach(k => { const y = d.items[k] || { n: 1, w: 0 }; y.w = ALE.weakSet.has(k) ? 1 : 0; d.items[k] = y; });
    if (first) addStars(2); save(); celebrate(); aleSnd('good'); ALE = null; go('alf');
  }
};

/* ----- فعالیت‌های تازه ----- */
function aleActAuto(a, st) {
  const my = ALE.tok;
  if (a.k === 'say') setTimeout(() => aleOk() && aleSnd(a.ids[st.i]), 250);
  if (a.k === 'rhythm') setTimeout(() => aleOk() && aleSnd(a.seq[st.i]), 250);
  if (a.k === 'mark') { const p = st.pairs[st.i]; setTimeout(() => aleOk() && (a.words || ALE_ITEMS[p[1]].ns ? aleSnd(p[2]) : aleSnd(p[1], p[2])), 250); }
  if (a.k === 'show') (async () => { const run = st.run = (st.run || 0) + 1; st.done = 0; for (let i = 0; i < a.frames.length; i++) { if (!aleOk() || ALE.tok !== my || st.run !== run) return; st.i = i; draw(); await sleep(250); await aleSnd(a.frames[i]); await sleep(550); } if (!aleOk() || ALE.tok !== my || st.run !== run) return; st.done = 1; draw(); })();
  if (a.k === 'sort') setTimeout(() => aleOk() && aleSnd(st.items[st.i]), 250);
  if (a.k === 'dots') setTimeout(() => aleOk() && aleSnd(a.items[st.i]), 250);
  if (a.k === 'listen') (async () => { const [x, y] = a.pairs[st.i]; await sleep(300); if (!aleOk() || ALE.tok !== my) return; await aleSnd(x); await sleep(300); if (!aleOk() || ALE.tok !== my) return; await aleSnd(y); })();
}
const ALE_BAL = ['#e8577d', '#3b9ad9'];
const aleBalloons = same => `<span class="ale-bal"><i style="background:${ALE_BAL[0]}"></i><i style="background:${same ? ALE_BAL[0] : ALE_BAL[1]}"></i></span>`;
function aleActView2(a) {
  const st = ALE.st;
  if (a.k === 'memory') return `<div class="ale-c"><div class="ale-mem">${st.cards.map((c, i) => { const op = st.open.includes(i) || c.ok; return `<button class="ale-mc${c.ok ? ' ok' : ''}" data-act="aleMem" data-i="${i}">${op ? (c.t === 'c' ? aleCard(c.id) : '<span class="ale-ch">🔊</span>') : '<span class="ale-ch">❔</span>'}</button>`; }).join('')}</div></div>`;
  if (a.k === 'mark') { const [l, sg, res] = st.pairs[st.i], ps = a.words || ALE_ITEMS[sg].ns ? res : sg; return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${ps}" aria-label="بشنو">🔊</button><div class="ale-big sm${a.words ? ' aw' : ''}">${st.shown ? aleItem(res).ch : ALE_WORDS[l] ? (ALE_WORDS[l].bare || ALE_WORDS[l].ch) : aleItem(l).ch}</div><div class="ale-opts">${a.pool.map(p => `<button class="ale-opt" data-act="aleMark" data-v="${p}"><span class="ale-ch fm">${ALE_ITEMS[p].ch}</span></button>`).join('')}</div></div>`; }
  if (a.k === 'rhythm') return `<div class="ale-c"><div class="ale-rh">${a.seq.map((id, i) => `<button class="ale-rc${i === st.i ? ' cur' : i < st.i ? ' dn' : ''}" data-act="aleRh" data-i="${i}">${aleCard(id)}</button>`).join('')}</div><button class="ale-spk" data-act="aleSay" data-s="${a.seq[st.i]}" aria-label="بشنو">🔊</button></div>`;
  if (a.k === 'say') return `<div class="ale-c"><div class="ale-big sm">${aleItem(a.ids[st.i]).ch}</div><div class="row" style="gap:14px;justify-content:center"><button class="ale-spk" data-act="aleSay" data-s="${a.ids[st.i]}" aria-label="بشنو">🔊</button><button class="ale-go" data-act="aleSayOk" aria-label="گفتم">✔</button></div></div>`;
  if (a.k === 'sort') { const id = st.items[st.i]; return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${id}" aria-label="بشنو">🔊</button><div class="ale-big sm">${aleItem(id).ch}</div><div class="ale-opts">${a.baskets.map(b => `<button class="ale-opt basket" data-act="aleBasket" data-v="${b.id}"><span class="ale-ch">${b.ic}</span></button>`).join('')}</div></div>`; }
  if (a.k === 'dots') { const id = a.items[st.i], it = aleItem(id), left = it.dots.length - st.placed.length;
    return `<div class="ale-c"><button class="ale-spk" data-act="aleSay" data-s="${id}" aria-label="بشنو">🔊</button><svg id="aleDt" class="ale-tr" viewBox="0 0 100 160"><path class="body" d="${it.body}" fill-rule="evenodd"/>${st.placed.map(d => `<circle class="dot hit" cx="${d[0]}" cy="${d[1]}" r="${it.dots.length > 1 ? 6 : 9}"/>`).join('')}${st.miss >= 2 ? it.dots.filter(d => !st.placed.some(p => p[0] === d[0] && p[1] === d[1])).map(d => `<circle class="hintc" cx="${d[0]}" cy="${d[1]}" r="${it.dots.length > 1 ? 8 : 12}"/>`).join('') : ''}</svg><div class="ale-tray">${Array.from({ length: left }, () => '<span class="ale-dotp"></span>').join('')}</div></div>`; }
  if (a.k === 'show') return `<div class="ale-c"><div class="ale-big pop${aleItem(a.frames[st.i]).t === 'word' ? ' aw' : ''}">${aleItem(a.frames[st.i]).ch}</div><div class="ale-dots2">${a.frames.map((f, i) => `<i class="${i <= st.i ? 'd' : ''}"></i>`).join('')}</div><div class="row" style="gap:14px;justify-content:center"><button class="ale-spk" data-act="aleReplay" aria-label="دوباره">🔁</button><button class="ale-go" data-act="aleNext" aria-label="ادامه" ${st.done ? '' : 'disabled'}>▶</button></div></div>`;
  if (a.k === 'steam') return `<div class="ale-c"><div class="ale-steam"><span class="ale-ch big">${aleItem(a.item).ch}</span><canvas id="aleCv" width="260" height="260"></canvas></div><div class="ale-pic">👆</div></div>`;
  if (a.k === 'listen') return `<div class="ale-c"><button class="ale-spk big" data-act="aleReplay" aria-label="دوباره">🔊</button><div class="ale-opts"><button class="ale-opt" data-act="aleSame" data-v="1">${aleBalloons(true)}</button><button class="ale-opt" data-act="aleSame" data-v="0">${aleBalloons(false)}</button></div></div>`;
  return '';
}
Object.assign(ALE_ACT, {
  aleHear: el => { ALE.sel = el.dataset.v; aleSnd(el.dataset.v); document.querySelectorAll('.ale-hear').forEach(b => b.classList.toggle('sel', b === el)); const c = $('#aleCf'); if (c) c.disabled = false; },
  aleConfirm: () => { if (!ALE.sel) return; const el = document.querySelector('.ale-hear.sel'); if (el) ALE_ACT.aleAns({ dataset: { v: ALE.sel }, classList: el.classList }); },
  aleDot: el => { if (el.classList.contains('hit')) return; el.classList.add('hit'); aleChime(880); if (--ALE.st.dl <= 0) { const my = ALE.tok; ALE.tr++; ALE.st.dm = 0; setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; if (ALE.tr >= ALE.act.times) aleNext(); else draw(); }, 600); } },
  aleMem: el => {
    const st = ALE.st, i = +el.dataset.i, c = st.cards[i]; if (c.ok || st.open.includes(i) || st.open.length >= 2) return;
    st.open.push(i); if (c.t === 's') aleSnd(c.id); else aleChime(520); draw();
    if (st.open.length === 2) {
      const [x, y] = st.open.map(k => st.cards[k]), my = ALE.tok;
      setTimeout(() => {
        if (!aleOk() || ALE.tok !== my) return; if (x.id === y.id && x.t !== y.t) { x.ok = y.ok = true; aleChime(784); } st.open = [];
        if (st.cards.every(k => k.ok)) { setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 500); } draw();
      }, 900);
    }
  },
  aleMark: el => {
    const st = ALE.st, [l, sg, res] = st.pairs[st.i], my = ALE.tok; if (st.shown) return;
    if (el.dataset.v === sg) { st.shown = 1; aleSnd(res); draw(); setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; st.shown = 0; st.i++; if (st.i >= st.pairs.length) aleNext(); else { ALE.auto = 'act'; draw(); } }, 1300); }
    else { el.classList.add('no'); aleSnd('again'); setTimeout(() => el.classList.remove('no'), 400); }
  },
  aleRh: el => { const st = ALE.st, a = ALE.act; if (+el.dataset.i !== st.i) { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 300); return; } st.i++; aleChime(700); if (st.i >= a.seq.length) { const my = ALE.tok; setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 500); return; } ALE.auto = 'act'; draw(); },
  aleSayOk: () => { const st = ALE.st, a = ALE.act; st.i++; aleChime(700); if (st.i >= a.ids.length) { aleNext(); return; } ALE.auto = 'act'; draw(); },
  aleBasket: el => {
    const st = ALE.st, a = ALE.act, id = st.items[st.i], it = aleItem(id), want = a.by ? it[a.by] : it.t === 'syl' ? it.v : it.dp, my = ALE.tok;
    if (el.dataset.v === want) { aleChime(784); el.classList.add('ok'); setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; st.i++; if (st.i >= st.items.length) aleNext(); else { ALE.auto = 'act'; draw(); } }, 600); }
    else { el.classList.add('no'); aleSnd('again'); setTimeout(() => el.classList.remove('no'), 400); }
  },
  aleReplay: () => { aleActAuto(ALE.act, ALE.st); },
  aleGem: el => {
    const a = ALE.act, st = ALE.st, my = ALE.tok; if (!st.gf) st.gf = {};
    if (el.dataset.h === '1') {
      if (st.gf[el.dataset.i]) return; st.gf[el.dataset.i] = 1; el.classList.add('gold'); aleChime(880); aleSnd(a.item);
      if (Object.keys(st.gf).length >= st.gt) setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 1300);
    } else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); }
  },
  aleSame: el => {
    const st = ALE.st, a = ALE.act, [x, y] = a.pairs[st.i], my = ALE.tok;
    if ((el.dataset.v === '1') === (x === y)) { aleChime(784); el.classList.add('ok'); setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; st.i++; if (st.i >= a.pairs.length) aleNext(); else { ALE.auto = 'act'; draw(); } }, 700); }
    else { el.classList.add('no'); aleSnd('again'); setTimeout(() => el.classList.remove('no'), 400); }
  }
});

/* نقطه‌گذاری: نقطه‌های طلایی را بکش و روی جای درستشان بگذار */
function aleDots() {
  const svg = $('#aleDt'); if (!svg) return; const a = ALE.act, st = ALE.st, id = a.items[st.i], it = aleItem(id), my = ALE.tok;
  document.querySelectorAll('.ale-dotp').forEach(el => {
    let d = null;
    el.onpointerdown = e => { d = { x: e.clientX, y: e.clientY }; el.style.transition = ''; try { el.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); };
    el.onpointermove = e => { if (d) el.style.transform = `translate(${e.clientX - d.x}px,${e.clientY - d.y}px)`; };
    const end = e => {
      if (!d) return; d = null; const r = el.getBoundingClientRect(), p = svg.createSVGPoint(); p.x = r.left + r.width / 2; p.y = r.top + r.height / 2; const q = p.matrixTransform(svg.getScreenCTM().inverse());
      const free = it.dots.filter(t => !st.placed.some(z => z[0] === t[0] && z[1] === t[1])); let best = null, bd = 1e9;
      free.forEach(t => { const dd = Math.hypot(q.x - t[0], q.y - t[1]); if (dd < bd) { bd = dd; best = t; } });
      if (best && bd < 26) {
        st.placed.push(best); aleChime(784);
        if (st.placed.length >= it.dots.length) { draw(); setTimeout(() => { if (!aleOk() || ALE.tok !== my) return; st.i++; st.placed = []; st.miss = 0; if (st.i >= a.items.length) aleNext(); else { ALE.auto = 'act'; draw(); } }, 900); } else draw();
      } else { st.miss++; el.style.transition = 'transform .25s'; el.style.transform = ''; aleSnd('again'); if (st.miss === 2) draw(); }
    };
    el.onpointerup = el.onpointercancel = end;
  });
}

/* شیشهٔ بخار: با انگشت بخار را پاک کن تا حرف پیدا شود */
function aleSteam() {
  const cv = $('#aleCv'); if (!cv) return; const ctx = cv.getContext('2d'), a = ALE.act, my = ALE.tok; let down = false, n = 0, fin = false;
  ctx.fillStyle = 'rgba(176,200,216,.97)'; ctx.fillRect(0, 0, 260, 260);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 260 / r.width, (e.clientY - r.top) * 260 / r.height]; };
  const check = () => {
    const d = ctx.getImageData(0, 0, 260, 260).data; let c = 0, t = 0; for (let i = 3; i < d.length; i += 4 * 61) { t++; if (d[i] < 40) c++; }
    if (c / t > .38) { fin = true; ctx.clearRect(0, 0, 260, 260); aleChime(784); aleSnd(a.item + '-a'); setTimeout(() => aleOk() && ALE.tok === my && aleNext(), 1700); }
  };
  const wipe = e => { if (!down || fin) return; const [x, y] = pos(e); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); if (++n % 5 === 0) check(); };
  cv.onpointerdown = e => { down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } wipe(e); e.preventDefault(); };
  cv.onpointermove = wipe; cv.onpointerup = cv.onpointercancel = () => { down = false; };
}
