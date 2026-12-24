/* ============ درس ============ */
function orderedUnlearned(from) {
  const p = P(), out = [], order = [from, ...PATH.filter(x => x !== from)];
  for (const sid of order) for (let a = 1; a <= byId[sid].v.length; a++) if (!p.ay[key(sid, a)]) out.push({ t: 'new', s: sid, a });
  return out;
}
function startSession(queue) {
  if (!queue.length) { toast('فعلاً چیزی برای تمرین نیست'); return; }
  sess = { q: queue, i: 0, stars: 0, newN: [], rev: 0, good: 0, surahDone: null, gs: 0, bs: 0, gstar: 0, newRec: false, hp: 3, score: 0, over: false, weak: new Set(), bonus: 0, rec0: queue[0].game && queue[0].full ? recOf(queue[0].game) : 0, locked: queue[0].game ? [] : lockedGames() };
  beginItem(); go('lesson');
}
function startMode(mode) {
  const p = P(), pl = plan(), q = [];
  if (mode !== 'new') dueList().slice(0, p.goal.revMax).forEach(x => q.push({ t: 'rev', s: x.s, a: x.a }));
  if (mode !== 'mode_rev') { const cnt = mode === 'new' ? Math.max(pl.newLeft, 1) : pl.newLeft; if (mode !== 'rev' && cnt) q.push(...orderedUnlearned(p.cur).slice(0, cnt)); }
  startSession(q);
}
function startLearnFrom(s, a) {
  const p = P(); p.cur = s; save();
  const list = []; for (let i = a; i <= byId[s].v.length && list.length < Math.max(1, p.goal.newPerDay); i++) if (!learned(s, i)) list.push({ t: 'new', s, a: i });
  startSession(list);
}
const unitsOf = w => { if (w.length <= 6) return w.slice(); const n = Math.ceil(w.length / 4), sz = Math.ceil(w.length / n), u = []; for (let i = 0; i < w.length; i += sz) u.push(w.slice(i, i + sz).join(' ')); return u; };
function pickKind(it) {
  const x = P().ay[key(it.s, it.a)], b = x ? x.b : 1, w = words(it.s, it.a), hasNext = it.a < byId[it.s].v.length;
  const opts = []; const add = (k, n) => { for (let i = 0; i < n; i++) opts.push(k); };
  const canOrder = unitsOf(w).length >= 3, canBlank = w.length >= 2;
  if (b <= 1) { canBlank && add('blank', 6); canOrder && add('order', 4); }
  else if (b === 2) { canOrder && add('order', 4); canBlank && add('blank', 3); hasNext && add('next', 3); }
  else if (b === 3) { hasNext && add('next', 4); canOrder && add('order', 3); add('recite', 3); }
  else { add('recite', 5); hasNext && add('next', 3); canOrder && add('order', 2); }
  const nw = w.length, fx = (k, n, ok) => ok && add(k, n);
  if (b <= 1) { fx('puzzle', 3, nw >= 3); fx('fade', 2, nw >= 2); }
  else if (b === 2) { fx('puzzle', 2, nw >= 3); fx('spot', 2, nw >= 2); fx('letters', 2, nw >= 2); }
  else if (b === 3) { fx('spot', 2, nw >= 2); fx('letters', 3, nw >= 2); }
  else { fx('letters', 2, nw >= 2); fx('spot', 1, nw >= 2); }
  if (!opts.length) add('recite', 1);
  return pick(opts);
}
let _bg = null;
const BG = () => _bg || (_bg = new Set(SUR.flatMap(s => s.v.flatMap(v => { const t = v[0].split(' '); return t.slice(1).map((x, i) => t[i] + ' ' + x); }))));
function distractWords(target, sid, ctx) {            // ctx: اگر داده شود، کلمه‌ای که با همسایه‌هایش در جایی از قرآن (این جزء) آمده، «درست» حساب می‌شود و کنار گذاشته می‌شود
  const set = new Set(), local = [], all = [], bg = BG();
  const ok = x => !ctx || !((ctx.prev && bg.has(ctx.prev + ' ' + x)) || (ctx.next && bg.has(x + ' ' + ctx.next)));
  byId[sid].v.forEach(v => v[0].split(' ').forEach(w => { if (w !== target && !set.has(w) && ok(w)) { set.add(w); local.push(w); } }));
  SUR.forEach(s => s.v.forEach(v => v[0].split(' ').forEach(w => { if (w !== target && !set.has(w) && ok(w)) { set.add(w); all.push(w); } })));
  const rank = arr => shuffle(arr).sort((p, q) => Math.abs(p.length - target.length) - Math.abs(q.length - target.length)).slice(0, 8);
  const pool = local.length >= 4 ? rank(local) : rank(all);
  return shuffle(pool).slice(0, 2);
}
function distractAyahs(s, a) {
  const n = byId[s].v.length, want = byId[s].v[a][0], out = [], seen = new Set([want, byId[s].v[a - 1][0]]);
  const add = t => { if (!seen.has(t)) { seen.add(t); out.push(t); } };
  shuffle([...Array(n).keys()].map(i => byId[s].v[i][0])).forEach(t => out.length < 2 && add(t));
  if (out.length < 2) shuffle(SUR.flatMap(x => x.v.map(v => v[0])).filter(t => Math.abs(t.length - want.length) < want.length * .6 + 10)).forEach(t => out.length < 2 && add(t));
  return out.slice(0, 2);
}
function beginItem() {
  const it = sess.q[sess.i]; if (!it) { sess.cur = null; return; }
  const w = words(it.s, it.a);
  let steps;
  if (it.t === 'new') steps = lessonSteps(w);
  else steps = [it.kind || pickKind(it)];
  sess.cur = { it, steps, si: 0, mist: 0, st: null, done: false, res: null, used: new Set(), bn: 0 };
  initStep();
}
function initStep() {
  const c = sess.cur, it = c.it, kind = c.steps[c.si], w = words(it.s, it.a); let st = {};
  if (kind === 'listen') st = { n: S.set.repeats, done: 0, playing: false, noAudio: false, blocked: false, run: 0, meaning: false };
  if (c.si === 0 && kind === 'listen') { c.used = new Set(); c.bn = 0; }
  if (WG[kind]) st = WG[kind].init(it);
  if (kind === 'blank') {
    const n = w.length, r = c.bn++;
    let k = n <= 3 ? 1 : n <= 8 ? 2 : 3;
    if (it.t === 'new') k = r === 0 ? (n <= 3 ? 1 : 2) : r === 1 ? Math.ceil(n / 2) : Math.min(6, Math.max(3, Math.ceil(n * .75)));
    k = Math.max(1, Math.min(k, n, 6));
    const fresh = shuffle([...w.keys()].filter(i => !c.used.has(i))), rest = shuffle([...w.keys()].filter(i => c.used.has(i)));
    const hidden = [...fresh, ...rest].slice(0, k).sort((a, b) => a - b); hidden.forEach(i => c.used.add(i));
    st = { hidden, k: 0, wrong: 0 }; st.opts = blankOpts(st, w, it);
  }
  if (kind === 'order') {
    const u = unitsOf(w); let bank = shuffle([...u.keys()]);
    for (let t = 0; t < 6 && bank.every((v, i) => u[v] === u[i]); t++) bank = shuffle(bank);
    st = { u, bank, placed: [] };
  }
  if (kind === 'next') { const nx = byId[it.s].v[it.a][0]; st = { opts: shuffle([{ t: nx, ok: true }, ...distractAyahs(it.s, it.a).map(t => ({ t, ok: false }))]), wrong: 0, solved: false }; }
  if (kind === 'recite') st = { revealed: false };
  c.st = st;
}
function blankOpts(st, w, it) { const i = st.hidden[st.k], t = w[i]; return shuffle([{ t, ok: true }, ...distractWords(t, it.s, { prev: w[i - 1], next: w[i + 1] }).map(x => ({ t: x, ok: false }))]); }

const wordSpans = (w, hideSet, hl) => w.map((x, i) => `<span class="w${hideSet.has(i) ? ' hide' : ''}${hl === i ? ' hl' : ''}" data-i="${i}">${esc(x)}</span>`).join(' ');
function lessonHead() {
  const c = sess.cur, n = sess.q.length;
  const bars = n > 24 ? `<i class="long" style="flex:none;width:${Math.round(100 * sess.i / n)}%;max-width:100%"></i>` : sess.q.map((_, i) => `<i class="${i < sess.i ? 'done' : i === sess.i ? 'on' : ''}"></i>`).join('');
  const g = n && sess.q[0].game, lab = g ? `${GAMES[g].emoji} ${GAMES[g].name}` : c && c.it.t === 'new' ? '🌱 آیهٔ جدید' : '💧 مرور';
  const hud = g && sess.q[0].full ? `<div class="hud"><span class="hearts" aria-label="جان‌های باقی‌مانده">${heartsHtml(sess.hp)}</span><span class="hsc">امتیاز <b>${fa(sess.score)}</b></span><span class="hbs">🏆 <b>${fa(Math.max(recOf(g), sess.score))}</b></span></div>` : '';
  return `<div class="qhead"><span>${lab} · ${fa(Math.min(sess.i + 1, n))} از ${fa(n)}</span><button class="x" data-act="quit" aria-label="خروج">✕</button></div>${hud}<div class="steps" aria-hidden="true">${bars}</div>`;
}
const BISM_T = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
const bismLine = (s, a) => a === 1 && s !== 1 ? `<div class="bism" aria-label="بسم‌الله"><small>بسم‌الله (جدا از آیهٔ ۱)</small>${BISM_T}</div>` : '';
const where = it => `<div class="muted" style="text-align:center;font-weight:700">سورهٔ ${esc(byId[it.s].fa)}${it.multi ? '' : ' · آیهٔ ' + fa(it.a)}</div>${it.multi ? '' : bismLine(it.s, it.a)}`;
VIEW.lesson = () => {
  if (sess.over) return vxWrap(lessonHead(), gameOver());
  if (sess.i >= sess.q.length) return isInf() ? vxWrap(lessonHead(), lessonEnd()) : lessonEnd();
  const c = sess.cur, it = c.it, kind = c.steps[c.si], st = c.st, w = words(it.s, it.a);
  const head = lessonHead(); let h = '';
  if (c.done) return vxWrap(head, feedback());
  const stepBar = c.it.t === 'new' && c.steps.length > 1 ? `<div class="steps" aria-hidden="true" style="margin-top:0">${c.steps.map((_, i) => `<i class="${i < c.si ? 'done' : i === c.si ? 'on' : ''}"></i>`).join('')}</div>` : '';
  h += stepBar + where(it);
  if (kind === 'listen') {
    const ready = st.done >= st.n;
    h += `<div class="ayah big" id="ay" data-ayimg="${it.s}:${it.a}">${wordSpans(w, new Set())}</div>
      <div class="dots" id="dots" aria-label="تعداد شنیدن">${[...Array(st.n)].map((_, i) => `<i class="${i < st.done ? 'done' : ''}"></i>`).join('')}</div>
      <p class="prompt">${st.noAudio ? 'فایل صوتی پیدا نشد. با صدای بلند بخوان' : 'خوب گوش بده و با خودت تکرار کن'}</p>
      ${st.meaning ? `<div class="meaning">${esc(byId[it.s].v[it.a - 1][1])}</div>` : ''}
      <div class="stack" style="margin-top:12px">
      ${st.noAudio ? `<button class="btn ${ready ? 'ghost' : ''}" data-act="readAloud">${ready ? 'دوباره خواندم' : `بلند خواندم ✔ (${fa(st.done)} از ${fa(st.n)})`}</button>` :
        st.playing ? `<button class="btn ghost" disabled>در حال پخش…</button>` : `<button class="btn ${ready ? 'ghost' : 'water'}" data-act="play">${ready ? '🔁 دوباره بشنو' : st.done ? '▶ ادامه' : '▶ بشنو'}</button>`}
      <div class="row"><button class="btn ghost small" data-act="meaning">${st.meaning ? 'پنهان‌کردن معنی' : 'معنی'}</button>
      <button class="btn ${ready ? 'gold' : 'ghost'} small" data-act="step" ${ready ? '' : 'disabled'}>ادامه</button></div></div>`;
  }
  if (kind === 'blank') {
    const hid = new Set(st.hidden.slice(st.k)), hl = st.hidden[st.k];
    h += `<p class="prompt">کدام کلمه جا افتاده است؟ جواب بده و بلند تکرار کن</p><div class="ayah big">${wordSpans(w, hid, hl)}</div>
      <div class="opts words" role="group">${st.opts.map((o, i) => `<button class="opt" data-act="bPick" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>`;
  }
  if (kind === 'order') {
    const done = st.placed.length === st.u.length;
    h += `<p class="prompt">${done ? 'آفرین! درست چیدی. حالا بلند تکرار کن' : 'کلمه‌ها را به ترتیب بچین و بلند تکرار کن'}</p>
      <div class="slots${done ? ' ok' : ''}" aria-live="polite">${st.placed.map(i => `<span class="chip placed">${esc(st.u[i])}</span>`).join('') || '<span class="muted" style="align-self:center">از راست شروع کن</span>'}</div>
      <div class="bank">${st.bank.filter(i => !st.placed.includes(i)).map(i => `<button class="chip" data-act="oPick" data-i="${i}">${esc(st.u[i])}</button>`).join('')}</div>
      ${done ? '<div style="margin-top:14px"><button class="btn gold" data-act="step">ادامه</button></div>' : ''}`;
  }
  if (kind === 'next') {
    h += `<p class="prompt">بعد از این آیه، کدام آیه می‌آید؟ جواب بده و بلند تکرار کن</p><div class="ayah" style="padding-bottom:0">${esc(byId[it.s].v[it.a - 1][0])}</div>
      <div class="row" style="margin:6px 0 10px"><button class="btn ghost small" data-act="hear" data-s="${it.s}" data-a="${it.a}">🔊 بشنو</button></div>
      <div class="opts">${st.opts.map((o, i) => `<button class="opt ${o.cls || ''}" data-act="nPick" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>
      ${st.solved ? '<div style="margin-top:14px"><button class="btn gold" data-act="finishQ">ادامه</button></div>' : ''}`;
  }
  if (WG[kind]) h += WG[kind].html(it, st, c);
  if (kind === 'recite') {
    const isNew = it.t === 'new';
    h += `<p class="prompt">${isNew ? 'حالا از حفظ بخوان!' : 'این آیه را از حفظ بخوان'}</p>
      <div class="ayah big" id="rec">${st.revealed ? wordSpans(w, new Set()) : wordSpans(w, new Set(w.keys()))}</div>
      ${st.revealed ? rateButtons(it, c) :
        `<div class="stack" style="margin-top:14px"><button class="btn gold" data-act="reveal">نشانم بده</button><p class="muted" style="text-align:center;margin:0">روی جای خالی بزنی، همان کلمه باز می‌شود.</p></div>`}`;
  }
  return vxWrap(head, h);
};
function feedback() {
  const c = sess.cur, it = c.it, r = c.res;
  const isNew = it.t === 'new', g = it.game;
  if (g && it.full) {
    const m = c.mist, good = !m;
    return `<div class="card empty fb"><div class="big-emoji">${good ? '💎' : '👏'}</div><h1 style="font-size:1.3rem">${good ? 'عالی! بدون اشتباه' : 'آفرین! ادامه بده'}</h1>
      <p class="pts"><b>+${fa(c.pts || 0)} امتیاز</b>${good && sess.gs > 1 ? ` · 🔥 ${fa(sess.gs)} بار پشت‌سرهم` : ''}</p>${good ? '' : `<p class="muted">${fa(m)} اشتباه. بدون اشتباه، امتیاز بیشتری می‌گیری</p>`}
      <div style="margin-top:12px"><button class="btn" data-act="nextItem">${sess.i + 1 >= sess.q.length ? 'تمام' : 'بعدی'}</button></div></div>`;
  }
  if (g) {
    const good = r === 'good';
    return `<div class="card empty" style="margin-top:14px"><div class="big-emoji">${good ? '🎉' : '👏'}</div><h1 style="font-size:1.3rem">${good ? 'عالی بود! بدون اشتباه' : 'آفرین! تمامش کردی'}</h1>${good && sess.gs > 1 ? `<p><b>🔥 ${fa(sess.gs)} بار پشت‌سرهم بدون اشتباه</b></p>` : ''}${good ? '<p class="muted">+۱ ستاره ⭐</p>' : '<p class="muted">دفعهٔ بعد بدون اشتباه هم می‌شود</p>'}
      <div style="margin-top:12px"><button class="btn" data-act="nextItem">${sess.i + 1 >= sess.q.length ? 'تمام' : 'دور بعد'}</button></div></div>`;
  }
  const emoji = isNew ? '🌱' : r === 'good' ? '🌸' : r === 'ok' ? '🌿' : '💧';
  const msg = isNew ? `آیهٔ ${fa(it.a)} کاشته شد!` : r === 'good' ? 'آفرین! گیاهت بزرگ‌تر شد' : r === 'ok' ? 'خوب بود! دوباره هم مرورش می‌کنیم' : 'اشکالی ندارد! به این گیاه آب بیشتر می‌دهیم';
  const sub = isNew ? `<div class="garden" style="padding:6px">${plantEl(it.s, it.a, 76, true)}</div><p class="muted">+۳ ستاره ⭐ · فردا دوباره مرورش می‌کنیم</p>` : r === 'good' ? '<p class="muted">+۱ ستاره ⭐</p>' : '';
  const sd = isNew && sess.surahDone === it.s ? `<div class="card" style="background:#fff7dc;margin:10px 0"><b>🏅 سورهٔ ${esc(byId[it.s].fa)} را کامل کاشتی!</b></div>` : '';
  return `<div class="card empty" style="margin-top:14px"><div class="big-emoji">${emoji}</div><h1 style="font-size:1.3rem">${msg}</h1>${sub}${sd}
    <div style="margin-top:12px"><button class="btn" data-act="nextItem">${sess.i + 1 >= sess.q.length ? 'تمام' : 'بعدی'}</button></div></div>`;
}
function gameOver() {
  const g = sess.q[0].game, best = recOf(g), nr = sess.score > sess.rec0, n = sess.q.length;
  const weak = [...sess.weak].slice(0, 3).map(k => { const [a, b] = k.split(':'); return `سورهٔ ${esc(byId[a].fa)} · آیهٔ ${fa(b)}`; });
  return `<div class="card empty" style="margin-top:14px"><div class="hearts big" aria-hidden="true">${heartsHtml(0)}</div><h1 style="font-size:1.4rem">قلب‌هایت تمام شد!</h1>
    <p class="muted" style="margin:0">سه اشتباه شد، پس دوباره از اول شروع می‌کنیم. اشکالی ندارد، هر دور یاد می‌گیری!</p>
    ${nr ? `<div class="card gold-note"><b>🏆 رکورد تازه! ${fa(sess.score)} امتیاز</b></div>` : ''}
    <div class="stat-grid" style="margin:14px 0"><div><b>${fa(sess.score)}</b><span>امتیاز این دور</span></div><div><b>${fa(sess.good)} از ${fa(n)}</b><span>بدون اشتباه</span></div><div><b>${fa(best)}</b><span>🏆 رکورد تو</span></div></div>
    ${weak.length ? `<div class="card" style="background:#fff7dc;margin:10px 0;text-align:start"><b>این آیه‌ها را بیشتر مرور کن:</b><div class="muted" style="margin-top:4px">${weak.join('<br>')}</div></div>` : ''}
    <div class="stack" style="margin-top:12px"><button class="btn gold" data-act="gameAgain">از اول شروع کن 🔁</button><button class="btn ghost" data-act="endSess" data-to="games">بازی‌های دیگر</button><button class="btn ghost" data-act="endSess" data-to="">صفحهٔ اصلی</button></div></div>`;
}
function lessonEnd() {
  const p = P(), rec = p.days[today()] || {}, g = sess.q[0] && sess.q[0].game;
  if (g && sess.q[0].full) {
    const n = sess.q.length, best = recOf(g), nr = sess.score > sess.rec0;
    return `<div class="card empty" style="margin-top:24px"><div class="big-emoji">${GAMES[g].emoji}</div><h1>آفرین ${esc(p.name)}!</h1>
    ${nr ? `<div class="card gold-note"><b>🏆 رکورد تازه! ${fa(sess.score)} امتیاز</b></div>` : ''}
    <div class="hearts big" aria-hidden="true">${heartsHtml(sess.hp)}</div>
    <div class="stat-grid" style="margin:14px 0"><div><b>${fa(sess.score)}</b><span>امتیاز این دور</span></div><div><b>${fa(sess.good)} از ${fa(n)}</b><span>بدون اشتباه</span></div><div><b>${fa(best)}</b><span>🏆 رکورد تو</span></div></div>
    ${sess.bonus ? `<p class="muted" style="margin:0">پاداش قلب‌های باقی‌مانده: +${fa(sess.bonus)} امتیاز</p>` : ''}
    <div class="card" style="background:#eaf6ef;margin:10px 0;text-align:start"><b>🌱 همهٔ آیه‌هایی که تا حالا حفظ کرده‌ای را بازی کردی!</b><p class="muted" style="margin:6px 0 10px">هر آیهٔ تازه‌ای که بکاری، بازی‌ها بزرگ‌تر می‌شوند و می‌توانی رکوردت را بالاتر ببری.</p><button class="btn" data-act="gameLearn">آیهٔ تازه بکارم</button></div>
    <div class="stack" style="margin-top:12px"><button class="btn gold" data-act="gameAgain">یک بار دیگر 🔁</button><button class="btn ghost" data-act="endSess" data-to="games">بازی‌های دیگر</button><button class="btn ghost" data-act="endSess" data-to="">صفحهٔ اصلی</button></div></div>`;
  }
  if (g) return `<div class="card empty" style="margin-top:24px"><div class="big-emoji">${GAMES[g].emoji}</div><h1>آفرین ${esc(p.name)}!</h1>
    <div class="stat-grid" style="margin:14px 0"><div><b>${fa(sess.stars)}</b><span>ستارهٔ بازی</span></div><div><b>${fa(sess.q.length)}</b><span>دور بازی</span></div></div>
    <div class="stack" style="margin-top:12px"><button class="btn gold" data-act="gameAgain">یک بار دیگر 🔁</button><button class="btn" data-act="endSess" data-to="games">بازی‌های دیگر</button><button class="btn ghost" data-act="endSess" data-to="">صفحهٔ اصلی</button></div></div>`;
  return `<div class="card empty" style="margin-top:24px"><div class="big-emoji">🌟</div><h1>آفرین ${esc(p.name)}!</h1>${sess.back === 'world' ? '<button class="btn gold" data-act="endSess" data-to="world">🧱 برگرد به شهر حروف</button>' : ''}${unlockedCard()}
    <div class="stat-grid" style="margin:14px 0"><div><b>${fa(sess.stars)}</b><span>ستارهٔ تازه</span></div><div><b>${fa(sess.newN.length)}</b><span>آیهٔ کاشته‌شده</span></div><div><b>${fa(sess.rev)}</b><span>آیهٔ مرورشده</span></div></div>
    ${rec.star ? '<p><b>🌟 ستارهٔ امروز را گرفتی!</b></p>' : ''}
    ${streakNow() > 1 ? `<p class="muted">☀️ ${fa(streakNow())} روز پشت‌سرهم باغت را آب داده‌ای</p>` : ''}
    <div class="stack" style="margin-top:12px"><button class="btn" data-act="endSess" data-to="garden">دیدن باغ</button><button class="btn ghost" data-act="endSess" data-to="">صفحهٔ اصلی</button></div></div>`;
};
function completeItem(res) {
  const c = sess.cur, it = c.it; c.done = true; c.res = res;
  if (it.t === 'new') {
    plantNew(it.s, it.a); addStars(3); sess.stars += 3; sess.newN.push(it); dayRec().nw++;
    if (surahStats(it.s).done) { sess.surahDone = it.s; celebrate(70); chime('big'); } else { celebrate(14); chime(); }
  } else if (it.game && it.full) {
    if (sess.over) return;
    const m = c.mist, pts = m === 0 ? 100 + 10 * Math.min(sess.gs, 9) : Math.max(20, 100 - 35 * m);
    c.pts = pts;
    if (m === 0) { sess.good++; sess.gs++; sess.bs = Math.max(sess.bs || 0, sess.gs); if (++sess.gstar <= 10) { addStars(1); sess.stars++; } chime('big'); } else { sess.gs = 0; chime(); }
    addScore(pts); touchDay();
  } else if (it.game) {
    if (res === 'good') { sess.good++; addStars(1); sess.stars++; chime('big'); } else chime();
    touchDay();
  } else if (!it.pr && !it.retry) {
    grade(it.s, it.a, res); touchDay(); dayRec().rv++; sess.rev++;
    if (res === 'good') { addStars(1); sess.stars++; sess.good++; chime(); } else chime('bad');
    if (res === 'bad') sess.q.push({ t: 'rev', s: it.s, a: it.a, retry: true });
  } else { chime(); }
  save();
}
const qRes = m => m === 0 ? 'good' : m === 1 ? 'ok' : 'bad';
function endOfSessionAward() {
  const p = P(), pl = plan(), rec = dayRec();
  if (!rec.star && (rec.nw >= p.goal.newPerDay || !pl.nn) && (pl.due === 0 || rec.rv >= p.goal.revMax) && (rec.nw + rec.rv) > 0) { rec.star = 1; addStars(5); sess.stars += 5; celebrate(40); chime('big'); }
  save();
}
async function listenLoop() {
  const c = sess.cur, st = c.st, it = c.it, tok = ++st.run; st.playing = true; st.noAudio = false; st.blocked = false; draw();
  while (st.done < st.n) {
    if (it.a === 1 && st.done === 0 && !st.bismDone) {        // بسم‌الله فقط یک‌بار، قبل از اولین خواندن
      const r0 = await playBism(it.s); if (sess.cur !== c || st.run !== tok || r0 === 'cancel') return;
      st.bismDone = true; if (r0 === 'ended') await sleep(350); if (sess.cur !== c || st.run !== tok) return;
    }
    const r = await playAyah(it.s, it.a);
    if (sess.cur !== c || st.run !== tok || r === 'cancel') return;
    if (r === 'ended') { st.done++; const d = $('#dots'); d && d.children[st.done - 1] && d.children[st.done - 1].classList.add('done'); if (st.done < st.n) await sleep(450); if (sess.cur !== c || st.run !== tok) return; }
    else { st.noAudio = r === 'fail'; st.blocked = r === 'blocked'; if (r === 'blocked') toast('برای پخش صدا دکمهٔ «بشنو» را بزن'); break; }
  }
  st.playing = false; if (sess.cur === c) draw();
}
async function hear(s, a) {
  if (a === 1 && s !== 1) { const r0 = await playBism(s); if (r0 === 'cancel' || r0 === 'blocked') return; if (r0 === 'ended') await sleep(300); }
  const r = await playAyah(s, a);
  if (r === 'fail' && !audioWarned) { audioWarned = true; toast('فایل صوتی پیدا نشد. راهنما در بخش والدین است'); }
}

