/* ============ تمرین‌ها و بازی‌های آیه ============
   هر «ابزار» (WG) هم مرحلهٔ درس آیهٔ جدید است، هم مرور، هم یک بازی مستقل در بخش «بازی‌ها».
   حالت بازی همان موتور درس را به کار می‌گیرد: sess.game پر است و ستارهٔ بازی جدا حساب می‌شود (جعبهٔ لایتنر دست نمی‌خورد). */
const MARKS = /[ً-ٰٟۖ-ۭـ]/;
const cutUnits = (w, n) => { const out = [], z = w.length / n; for (let i = 0; i < n; i++) out.push(w.slice(Math.round(i * z), Math.round((i + 1) * z)).join(' ')); return out.filter(Boolean); };
const shufNot = a => { let b = shuffle(a); for (let t = 0; t < 8 && b.every((v, i) => v === a[i]); t++) b = shuffle(a); return b; };
const mistake = () => { if (sess && sess.cur) hurt(sess.cur); };
const isInf = () => !!(sess && sess.q && sess.q[0] && sess.q[0].full);
function hurt(c) {                                                  // هر اشتباه: یک اشتباه برای آیه، و در بازی‌های بی‌نهایت یک قلب کم می‌شود
  c.mist += 1;
  if (!isInf() || sess.over) return;
  sess.hp = Math.max(0, sess.hp - 1); sess.gs = 0; sess.weak.add(c.it.s + ':' + c.it.a);
  hudDraw(true);
  if (sess.hp === 0) { sess.over = true; stopAudio(); const me = sess; setTimeout(() => { if (sess === me && me.over) { chime('bad'); draw(); window.scrollTo(0, 0); } }, 900); }
}
function addScore(n) {
  const g = sess.q[0].game, rc = (P().rec = P().rec || {}), e = rc[g] = rc[g] || { s: 0 };
  sess.score += n; if (sess.score > e.s) e.s = sess.score; save(); hudDraw(false);
}
const heartsHtml = (hp, lost) => [0, 1, 2].map(i => `<i class="ht${i < hp ? '' : ' off'}${lost && i === hp ? ' lost' : ''}">${heartSvg(i < hp)}</i>`).join('');
function hudDraw(hit) {
  const h = document.querySelector('.hud'); if (!h || !sess) return;
  h.querySelector('.hearts').innerHTML = heartsHtml(sess.hp, hit); h.querySelector('.hsc b').textContent = fa(sess.score);
  h.querySelector('.hbs b').textContent = fa(Math.max(recOf(sess.q[0].game), sess.score));
  if (hit) { h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); }
}
const vxWrap = (head, body) => isInf() ? head + `<div class="vxp">${body}</div>` : head + body;
const contBtn = '<div style="margin-top:14px"><button class="btn gold" data-act="wNext">ادامه</button></div>';
const clusters = word => { const cl = []; for (const ch of word) { if (MARKS.test(ch) && cl.length) cl[cl.length - 1] += ch; else cl.push(ch); } return cl; };
const baseOf = c => c.replace(MARKS, '');
const NOJOIN = new Set('اأإآٱدذرزوؤةىء');
function firstBits(word) {                       // حرف اول (برای «ال» تا حرف بعد از آن) + کشیده‌ی اتصال، تا بچه بفهمد بقیهٔ کلمه حذف شده
  const cl = clusters(word); let n = 1;
  if ((baseOf(cl[0]) === 'ٱ' || baseOf(cl[0]) === 'ا') && cl[1] && baseOf(cl[1]) === 'ل' && cl.length > 3) n = 3;
  if (n >= cl.length) return word;
  const head = cl.slice(0, n).join(''), last = baseOf(cl[n - 1]).slice(-1);
  return head + (NOJOIN.has(last) ? '…' : 'ـ…');
}

/* مسیر یادگیری آیهٔ جدید: چند دور جای خالی با کلمه‌های متفاوت، پازل، چیدن، محو تدریجی، اشتباه‌یاب، حرف اول و در پایان از حفظ */
function lessonSteps(w) {
  const n = w.length;
  if (n <= 3) return ['listen', 'blank', ...(n >= 3 ? ['puzzle'] : []), 'fade', 'letters', 'blank', 'recite'];
  if (n <= 8) return ['listen', 'blank', 'puzzle', 'blank', 'order', 'fade', 'spot', 'letters', 'blank', 'recite'];
  return ['listen', 'blank', 'puzzle', 'blank', 'fade', 'order', 'spot', 'letters', 'blank', 'recite'];
}

const rateButtons = (it, c) => {
  const isNew = it.t === 'new', last = c.si === c.steps.length - 1;
  return `<p class="prompt" style="margin-top:10px">${isNew && !last ? 'درست خواندی؟' : 'خواندنت چطور بود؟'}</p>
    <div class="rate">${isNew ? `<button class="btn" data-act="rate" data-r="good">درست خواندم ✅</button><button class="btn ghost" data-act="rate" data-r="again">دوباره تمرین می‌کنم 🔁</button>`
      : `<button class="btn" data-act="rate" data-r="good">خوب بود ✅</button><button class="btn ghost" data-act="rate" data-r="ok">کمی فراموش کردم 🤔</button><button class="btn ghost" data-act="rate" data-r="bad">یادم نبود</button>`}
      <button class="btn water small" data-act="hear" data-s="${it.s}" data-a="${it.a}" style="align-self:center">🔊 بشنو</button></div>`;
};

const WG = {};

/* ---- پازل ---- */
const puzzleUnits = w => cutUnits(w, Math.min(6, Math.max(3, Math.ceil(w.length / 2))));
WG.puzzle = {
  init: it => { const u = puzzleUnits(words(it.s, it.a)); return { u, slots: u.map(() => null), bank: shufNot(u.map((_, i) => i)), sel: null }; },
  html: (it, st) => {
    const solved = st.slots.every(x => x != null), rem = st.bank.filter(i => !st.slots.includes(i));
    return `<p class="prompt">${solved ? 'آفرین! پازل کامل شد. حالا آیه را بلند بخوان' : 'پازل را کامل کن: تکه‌ها را بکش یا بزن و جای درستشان بگذار'}</p>
      <div class="pz-board">${st.u.map((t, i) => st.slots[i] != null ? `<div class="pz-slot full" data-slot="${i}">${esc(st.u[st.slots[i]])}</div>`
        : `<button class="pz-slot" data-act="pzSlot" data-slot="${i}" aria-label="جای ${fa(i + 1)}"><b>${fa(i + 1)}</b></button>`).join('')}</div>
      ${solved ? contBtn : `<div class="pz-bank">${rem.map(i => `<button class="pz-piece${st.sel === i ? ' sel' : ''}" style="--h:${(i * 53 + 190) % 360}" data-act="pzPick" data-pc="${i}">${esc(st.u[i])}</button>`).join('')}</div>`}`;
  }
};
function pzPlace(pc, slot) {
  const c = sess && sess.cur; if (!c || c.steps[c.si] !== 'puzzle') return; const st = c.st;
  if (st.slots[slot] != null || st.slots.includes(pc)) return;
  if (st.u[pc] === st.u[slot]) { st.slots[slot] = pc; st.sel = null; chime(); draw(); }
  else { hurt(c); chime('bad'); const el = document.querySelector(`.pz-piece[data-pc="${pc}"]`), sl = document.querySelector(`.pz-slot[data-slot="${slot}"]`); [el, sl].forEach(x => { if (x) { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); } }); }
}

/* ---- حباب کلمه ---- */
WG.bubbles = {
  init: it => {
    const w = words(it.s, it.a), u = w.length <= 8 ? w.slice() : cutUnits(w, 8), n = u.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const cells = shuffle([...Array(cols * rows).keys()]).slice(0, n);
    const pos = u.map((_, i) => { const k = cells[i], cx = k % cols, cy = Math.floor(k / cols); return { x: ((cx + .5 + (Math.random() - .5) * .3) / cols * 100).toFixed(1), y: ((cy + .5 + (Math.random() - .5) * .25) / rows * 100).toFixed(1), d: (3 + Math.random() * 2).toFixed(1), h: (180 + Math.random() * 140) | 0 }; });
    return { u, pos, next: 0, got: [] };
  },
  html: (it, st) => {
    const solved = st.next >= st.u.length;
    return `<p class="prompt">${solved ? 'آفرین! همهٔ حباب‌ها ترکید. آیه را بلند بخوان' : 'حباب‌ها را به ترتیب آیه بترکان'}</p>
      <div class="built ayah" aria-live="polite">${st.got.length ? st.got.map(i => esc(st.u[i])).join(' ') : '<span class="muted" style="font-size:1rem;font-family:var(--ui)">کلمهٔ اول را پیدا کن</span>'}</div>
      ${solved ? contBtn : bubSupported()
        ? `<div class="bub3d"><canvas id="b3c" aria-hidden="true"></canvas>${st.u.map((t, i) => st.got.includes(i) ? '' : `<button class="b3w" data-act="bubTap" data-i="${i}">${esc(t)}</button>`).join('')}</div>`
        : `<div class="bubbles">${st.u.map((t, i) => st.got.includes(i) ? '' : `<button class="bubble" style="left:${st.pos[i].x}%;top:${st.pos[i].y}%;--h:${st.pos[i].h};--dur:${st.pos[i].d}s" data-act="bubTap" data-i="${i}">${esc(t)}</button>`).join('')}</div>`}`;
  }
};

/* ---- اشتباه‌یاب ---- */
WG.spot = {
  init: it => {
    const w = words(it.s, it.a), n = w.length; let w2 = w.slice(), bad = [], type = 'sub';
    for (const i of shuffle([...w.keys()])) {                         // جایگزینی: فقط کلمه‌ای که با همسایه‌هایش در هیچ آیه‌ای نیامده باشد
      const d = distractWords(w[i], it.s, { prev: w[i - 1], next: w[i + 1] })[0];
      if (d) { w2[i] = d; bad = [i]; break; }
    }
    if (!bad.length) for (const i of shuffle([...Array(Math.max(0, n - 1)).keys()])) {   // جابه‌جایی دو کلمه، اگر ترتیب جدید هم‌جایی معتبر نباشد
      if (w[i] === w[i + 1]) continue; const t = w.slice(); [t[i], t[i + 1]] = [t[i + 1], t[i]];
      if (![[t[i - 1], t[i]], [t[i], t[i + 1]], [t[i + 1], t[i + 2]]].some(p => p[0] != null && p[1] != null && BG().has(p[0] + ' ' + p[1]))) { w2 = t; bad = [i, i + 1]; type = 'swap'; break; }
    }
    return { w2, bad, type, wrong: 0, found: false, tip: false };
  },
  html: (it, st) => {
    const w = words(it.s, it.a);
    if (st.found) return `<p class="prompt">آفرین! پیدایش کردی. آیهٔ درست این است؛ بلند بخوانش</p>
      <div class="ayah big">${w.map((x, i) => `<span class="w${st.bad.includes(i) ? ' good' : ''}">${esc(x)}</span>`).join(' ')}</div>${contBtn}`;
    return `<p class="prompt">یکی از جاهای این آیه اشتباه است. پیدایش کن!</p>
      <div class="ayah big">${st.w2.map((x, i) => `<span class="w tap${st.tip && st.bad.includes(i) ? ' tip' : ''}" data-act="spotTap" data-i="${i}" role="button" tabindex="0">${esc(x)}</span>`).join(' ')}</div>
      <p class="muted" style="text-align:center">${st.tip ? 'راهنما: دور همان جای اشتباه خط‌چین کشیدم' : 'گاهی یک کلمه عوض شده، گاهی دو کلمه جایشان عوض شده'}</p>`;
  }
};

/* ---- حرف اول ---- */
WG.letters = {
  init: () => ({ revealed: false, shown: new Set() }),
  html: (it, st, c) => {
    const w = words(it.s, it.a);
    const spans = w.map((x, i) => st.revealed || st.shown.has(i) ? `<span class="w">${esc(x)}</span>` : `<span class="w hint" data-act="peek" data-i="${i}" role="button" tabindex="0">${esc(firstBits(x))}</span>`).join(' ');
    return `<p class="prompt">فقط حرف اول هر کلمه را می‌بینی. آیه را بلند بخوان!</p><div class="ayah big">${spans}</div>
      ${st.revealed ? rateButtons(it, c) : `<div class="stack" style="margin-top:14px"><button class="btn gold" data-act="reveal">نشانم بده</button><p class="muted" style="text-align:center;margin:0">روی هر حرف بزنی، همان کلمه باز می‌شود.</p></div>`}`;
  }
};

/* ---- محو تدریجی ---- */
WG.fade = {
  init: it => { const n = words(it.s, it.a).length; return { order: shuffle([...Array(n).keys()]), level: 0, max: n <= 3 ? 1 : 2, shown: new Set() }; },
  html: (it, st) => {
    const w = words(it.s, it.a), n = w.length;
    const cnt = st.level === 0 ? 0 : st.max === 1 ? Math.ceil(n / 2) : st.level === 1 ? Math.ceil(n / 3) : Math.ceil(2 * n / 3);
    const hid = new Set(st.order.slice(0, cnt).filter(i => !st.shown.has(i)));
    const msg = st.level === 0 ? 'آیه را کامل و بلند بخوان' : st.level === 1 ? 'چند کلمه پنهان شد. باز هم بلند بخوان' : 'کلمه‌های بیشتری پنهان شد. بلند بخوان';
    return `<p class="prompt">${msg}</p><div class="ayah big">${w.map((x, i) => hid.has(i) ? `<span class="w hide" data-act="peek" data-i="${i}" role="button" tabindex="0">${esc(x)}</span>` : `<span class="w">${esc(x)}</span>`).join(' ')}</div>
      <div class="stack" style="margin-top:14px"><button class="btn gold" data-act="fadeNext">خواندم ✅</button><p class="muted" style="text-align:center;margin:0">${st.level ? 'روی جای خالی بزنی، همان کلمه باز می‌شود.' : ''}</p></div>`;
  }
};

/* ---- ردیف آیه‌ها (چند آیهٔ پشت‌سرهم) ---- */
const ayText = x => byId[x.s].v[x.a - 1][0];
WG.seq = {
  init: it => ({ bank: shufNot(it.set.map((_, i) => i)), picked: [] }),
  html: (it, st) => {
    const solved = st.picked.length === it.set.length;
    return `<p class="prompt">${solved ? 'آفرین! ترتیب درست است. همه را پشت‌سرهم بلند بخوان' : `آیه‌های سورهٔ ${esc(byId[it.set[0].s].fa)} را به ترتیب بچین`}</p>
      <div class="seq-slots">${it.set.map((x, j) => st.picked[j] != null ? `<div class="seq-slot full" style="--j:${j}"><b>${fa(j + 1)}</b><span>${esc(ayText(it.set[st.picked[j]]))}</span></div>` : `<div class="seq-slot" style="--j:${j}"><b>${fa(j + 1)}</b></div>`).join('')}</div>
      ${solved ? contBtn : `<div class="seq-bank">${st.bank.filter(i => !st.picked.includes(i)).map(i => `<button class="seq-card" data-act="seqTap" data-i="${i}">${esc(ayText(it.set[i]))}</button>`).join('')}</div>`}`;
  }
};

/* ---- گوش‌تیز ---- */
function lpOpts(it) {
  const want = byId[it.s].v[it.a - 1][0], pool = shuffle(byId[it.s].v.map(v => v[0]).filter(t => t !== want));
  if (pool.length < 2) shuffle(SUR.flatMap(s => s.v.map(v => v[0])).filter(t => t !== want && !pool.includes(t))).forEach(t => pool.length < 2 && pool.push(t));
  return shuffle([{ t: want, ok: true }, ...pool.slice(0, 2).map(t => ({ t, ok: false }))]);
}
WG.lp = {
  init: it => ({ opts: lpOpts(it), played: false, noAudio: false, solved: false }),
  html: (it, st) => `<p class="prompt">${st.solved ? 'آفرین! درست شنیدی' : 'آیه را بشنو و بگو کدام بود'}</p>
    <div class="stack"><button class="btn water" data-act="lpPlay">${st.played ? '🔁 دوباره بشنو' : '▶ بشنو'}</button>
    ${st.noAudio ? '<p class="muted" style="text-align:center;margin:0">فایل صوتی پیدا نشد. می‌توانی ادامه بدهی.</p><button class="btn ghost" data-act="wNext">ادامه</button>' : ''}</div>
    <div class="opts" style="margin-top:12px">${st.opts.map((o, i) => `<button class="opt ${o.cls || ''}" data-act="lpPick" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>${st.solved ? contBtn : ''}`
};

/* ============ فضای بازی‌ها ============ */
const GAMES = {
  puzzle: { emoji: '🧩', name: 'پازل آیه', bt: 'planks', desc: 'روی میز ساخت، تکه‌های آیه را سر جایشان بگذار', hue: 205, kind: 'puzzle', need: w => w.length >= 3 },
  bubbles: { emoji: '🫧', name: 'حباب‌های کلمه', bt: 'water', desc: 'زیر آب، حباب‌ها را به ترتیب آیه بترکان', hue: 185, kind: 'bubbles', need: w => w.length >= 2 },
  spot: { emoji: '⛏️', name: 'اشتباه‌یاب', bt: 'stone', desc: 'بلوک اشتباه را پیدا کن و با کلنگ بشکن', hue: 18, kind: 'spot', need: w => w.length >= 2 },
  blank: { emoji: '🧱', name: 'جای خالی', bt: 'grass', desc: 'بلوک جاافتاده را از جعبه‌ابزار بردار و بگذار', hue: 150, kind: 'blank', need: w => w.length >= 2 },
  seq: { emoji: '🪜', name: 'ردیف آیه‌ها', bt: 'cobble', desc: 'آیه‌ها را مثل پله‌ها به ترتیب بچین', hue: 335, kind: 'seq', multi: true },
  listen: { emoji: '🎵', name: 'گوش‌تیز', bt: 'note', desc: 'صدای نوت‌بلاک را بشنو و صندوق درست را باز کن', hue: 45, kind: 'lp', need: () => true }
};
const recOf = id => ((P().rec || {})[id] || {}).s || 0;
const learnedList = () => Object.keys(P().ay).map(k => { const [s, a] = k.split(':').map(Number), x = P().ay[k]; return { s, a, b: x.b, d: x.d }; });
const weakFirst = l => l.map(x => ({ x, r: x.b + Math.random() * 2.5 - (x.d <= today() ? 1 : 0) })).sort((p, q) => p.r - q.r).map(o => o.x);
function buildGame(id) {              // به اندازهٔ همهٔ آیه‌های حفظ‌شده سؤال دارد (هر آیه یک بار، به ترتیب تصادفی)
  const g = GAMES[id], L = learnedList(), q = [];
  if (!g.multi) {
    shuffle(L.filter(x => g.need(words(x.s, x.a)))).forEach(x => q.push({ t: 'rev', s: x.s, a: x.a, kind: g.kind, pr: true, game: id, full: 1 }));
    return q;
  }
  const bySurah = {}; L.forEach(x => (bySurah[x.s] = bySurah[x.s] || []).push(x.a));
  Object.entries(bySurah).forEach(([s, l]) => {
    l.sort((p, q2) => p - q2); const runs = []; let cur = [l[0]];
    for (let i = 1; i <= l.length; i++) { if (l[i] === cur[cur.length - 1] + 1) cur.push(l[i]); else { if (cur.length >= 3) runs.push(cur); cur = [l[i]]; } }
    runs.forEach(run => {                                   // هر دنبالهٔ پشت‌سرهم به تکه‌های ۳ تا ۵ آیه‌ای بریده می‌شود
      let i = 0; while (i < run.length) { const rem = run.length - i, len = rem <= 5 ? rem : 3, set = run.slice(i, i + len).map(a => ({ s: +s, a })); i += len;
        q.push({ t: 'rev', s: set[0].s, a: set[0].a, kind: 'seq', set, multi: true, pr: true, game: id, full: 1 }); }
    });
  });
  return shuffle(q);
}
const gameReason = id => id === 'seq' ? 'سه آیهٔ پشت‌سرهم حفظ‌شده لازم است' : 'هنوز آیهٔ مناسبی نکاشته‌ای';
function startGame(id) {
  const q = buildGame(id); if (!q.length) { toast(gameReason(id)); return; }
  sess = null; startSession(q);
}
VIEW.games = () => {
  const nL = learnedList().length;
  const cards = Object.entries(GAMES).map(([id, g]) => {
    const ok = nL && buildGame(id).length > 0;
    return `<button class="gcard" style="--gh:${g.hue}" data-act="gameStart" data-g="${id}" ${ok ? '' : 'disabled'}><span class="gem blk" style="--bt:var(--t-${g.bt})" aria-hidden="true">${g.emoji}</span><span class="gtx"><b>${g.name}</b><small>${ok ? g.desc + (recOf(id) ? ' · 🏆 رکورد: ' + fa(recOf(id)) + ' امتیاز' : '') : gameReason(id)}</small></span><span class="go" aria-hidden="true">‹</span></button>`;
  }).join('');
  return `<div class="stack"><h1>بازی‌ها</h1>
    <p class="muted" style="margin:0">با آیه‌هایی که کاشته‌ای، در دنیای بلوکی بازی کن. هر دور ۳ قلب داری؛ با سه اشتباه از اول شروع می‌کنی. امتیازت ثبت می‌شود و رکوردت می‌ماند 🏆</p>
    ${nL ? '' : '<div class="card"><b>🌱 اول چند آیه بکار</b><p class="muted" style="margin:6px 0 0">بعد از کاشتن آیه‌ها، بازی‌ها باز می‌شوند.</p></div>'}
    <div>${cards}</div>
    ${runCard()}${worldCard()}</div>`;
};

const runCard = () => { const ok = runPlan().length > 0; return `<button class="gcard runner" data-act="runOpen" ${ok ? '' : 'disabled'}><span class="gem" aria-hidden="true">🏃</span><span class="gtx"><b>دونده</b><small>${ok ? 'از ناس شروع کن و آیهٔ درستِ بعدی را انتخاب کن؛ آیهٔ غلط آتش است! هر چه سوره‌های بیشتر، امتیاز بیشتر' : 'اول آیهٔ اول سورهٔ ناس را بکار'}</small></span><span class="go" aria-hidden="true">‹</span></button>`; };

const worldCard = () => `<button class="gcard world" data-act="wdOpen"><span class="gem" aria-hidden="true">🧱</span><span class="gtx"><b>شهر حروف</b><small>آیه‌هایت را کلمه‌به‌کلمه بچین و برج بساز؛ هر آیه یک طبقه!</small></span><span class="go" aria-hidden="true">‹</span></button>`;

