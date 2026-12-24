/* ============ ناوبری و قالب ============ */
const IC = {
  alf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3v9"/><path d="M3 14c0 5 18 5 18 0"/><circle cx="12" cy="21.2" r="1" fill="currentColor"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f2b134" d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#f7a531"/><g stroke="#f7a531" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></g></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  garden: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V11"/><path d="M12 15c-4 0-6-2-6-5 4 0 6 2 6 5zM12 13c0-3 2-5 6-5 0 3-2 5-6 5z"/><circle cx="12" cy="6" r="3"/></svg>',
  games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7h8a5 5 0 015 5v1a3 3 0 01-5.4 1.8L14.5 13h-5l-1.1 1.8A3 3 0 013 13v-1a5 5 0 015-5z"/><path d="M8 10v3M6.5 11.5h3"/><circle cx="15.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="12" r=".8" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'
};
const R = () => { const h = location.hash.replace(/^#\/?/, ''); const [name, ...arg] = h.split('/'); return { name: name || 'home', arg }; };
/* ---- ناوبری سلسله‌مراتبی: خانه(۰) › زبانه‌ها(۱) › صفحه‌های داخلی(۲+) ---- */
const TABS = ['garden', 'alf', 'games', 'parents'];
const NAVD = () => (history.state && typeof history.state.d === 'number') ? history.state.d : 0;
let navPend = null, navPrev = 'home';
const lvlOf = p => { const n = (p || '').split('/')[0]; return !n ? 0 : (TABS.includes(n) && p === n) ? 1 : 2; };
const goSet = (p, mode) => { const d = lvlOf(p) === 2 ? NAVD() + (mode === 'push' ? 1 : 0) : lvlOf(p); history[mode + 'State']({ d }, '', '#/' + p); };
const go = p => {
  if (p === 'home') p = '';
  if (location.hash.replace(/^#\/?/, '') === p && !navPend) { draw(); return; }
  const L = lvlOf(p), d = NAVD();
  if (L === 0) { if (d > 0) { navPend = { p: '', mode: 'replace' }; history.go(-d); } else draw(); return; }
  if (L === 1) {
    if (d === 0) { goSet(p, 'push'); route(); }
    else if (d === 1) { goSet(p, 'replace'); route(); }
    else { navPend = { p, mode: 'replace' }; history.go(-(d - 1)); }
    return;
  }
  goSet(p, 'push'); route();
};
window.addEventListener('popstate', () => {
  if (navPend) { const q = navPend; navPend = null; if (q.p === '') history.replaceState({ d: 0 }, '', '#/'); else history.replaceState({ d: lvlOf(q.p) }, '', '#/' + q.p); }
  if (/^(lesson|run|world)$/.test(navPrev) && sess && !/^(lesson|run|world)$/.test(R().name)) { sess = null; }
  route();
});
(function () {                                                      // شروع سرد: پشتهٔ طبیعی بساز تا «بک» به صفحهٔ بالاتر برود
  const n = R().name, arg = R().arg;
  if (history.state && typeof history.state.d === 'number') return;
  if (n === 'home' || n === 'who') { history.replaceState({ d: 0 }, ''); return; }
  const cur = location.hash; history.replaceState({ d: 0 }, '', location.pathname + location.search);
  const par = n === 's' ? 'garden' : n === 'alf' && arg.length ? 'alf' : n === 'downloads' ? 'parents' : null;
  let d = 0; if (par) { history.pushState({ d: 1 }, '', '#/' + par); d = 1; }
  history.pushState({ d: d + 1 }, '', cur);
})();
const VIEW = {};
let sess = null, unlockUntil = 0, gateQ = null, tmpAv = AVATARS[0], deferredPrompt = null, audioReport = null;

function route() { stopAudio(); draw(); window.scrollTo(0, 0); navPrev = R().name; }
function draw() {
  const { name, arg } = R();
  let v = name;
  if (!P()) v = 'who';
  if (v === 'lesson' && !sess) { go('home'); return; }
  const hideNav = v === 'lesson' || v === 'who' || v === 'run' || v === 'world' || (v === 'alf' && arg[0] === 'l');
  document.body.classList.toggle('hide-nav', hideNav);
  const top = $('#top'), nav = $('#nav');
  if (P() && !hideNav) {
    const p = P();
    top.innerHTML = `<button class="who" data-act="go" data-to="who" aria-label="تغییر کودک"><span class="av">${p.av}</span>${esc(p.name)}</button>
      <div class="stats"><button class="pill" data-act="stat" data-k="stars" aria-label="ستاره‌ها">${IC.star}${fa(p.stars)}</button><button class="pill" data-act="stat" data-k="streak" aria-label="روزهای پشت‌سرهم">${IC.sun}${fa(streakNow())}</button><button class="pill par" data-act="go" data-to="parents" aria-label="بخش والدین">${IC.lock}</button></div>`;
    const cur = v === 'home' ? 'home' : (v === 'garden' || v === 's') ? 'garden' : v === 'games' ? 'games' : (v === 'parents' || v === 'downloads') ? 'parents' : v === 'alf' ? 'alf' : '';
    const tab = (id, ic, t) => `<button data-act="go" data-to="${id === 'home' ? '' : id}" ${cur === id ? 'aria-current="page"' : ''}>${IC[ic]}${t}</button>`;
    nav.innerHTML = `<div class="in">${tab('home', 'home', 'امروز')}${tab('garden', 'garden', 'باغ من')}${tab('alf', 'alf', 'الفبا')}${tab('games', 'games', 'بازی‌ها')}</div>`;
    nav.hidden = false; top.hidden = false;
  } else { top.innerHTML = ''; nav.innerHTML = ''; nav.hidden = true; top.hidden = true; }
  const vxg = v === 'lesson' && sess && sess.q[0] && sess.q[0].full ? sess.q[0].game : '';
  vxTex(); document.body.classList.toggle('vx', !!vxg); document.body.dataset.vx = vxg;
  $('#main').innerHTML = (VIEW[v] || VIEW.home)(arg);
  if (VIEW[v + '_after']) VIEW[v + '_after'](arg);
  if (document.getElementById('b3c')) bubStart();
  hydrateAyImgs($('#main'));
  drawDemoBar();
}

/* ============ انتخاب کودک ============ */
VIEW.who = () => {
  const ps = Object.values(S.profiles);
  const list = ps.map(p => `<button class="plot" data-act="pick" data-id="${p.id}"><span class="av">${p.av}</span><span class="nm" style="flex:1">${esc(p.name)}<div class="meta">${fa(Object.keys(p.ay).length)} آیه · ${fa(p.stars)} ستاره</div></span></button>`).join('');
  return `<div class="stack" style="padding-top:18px">
    <div style="text-align:center"><div class="big-emoji">🌱</div><h1>باغ حفظ</h1><p class="muted">${ps.length ? 'چه کسی می‌خواهد امروز باغش را آب بدهد؟' : 'برای شروع، یک اسم و یک دوست انتخاب کن.'}</p></div>
    ${list ? `<div>${list}</div>` : ''}
    <div class="card"><b>${ps.length ? 'کودک تازه' : 'اسم تو چیست؟'}</b>
      <label class="f" for="nm">اسم</label><input type="text" id="nm" maxlength="20" autocomplete="off">
      <label class="f">یک دوست انتخاب کن</label>
      <div class="avs">${AVATARS.map(a => `<button data-act="av" data-av="${a}" aria-pressed="${a === tmpAv}" aria-label="${a}">${a}</button>`).join('')}</div>
      <button class="btn gold" data-act="create">بزن بریم</button></div>
    ${ps.length && S.active ? '<button class="btn ghost" data-act="go" data-to="">بازگشت</button>' : ''}</div>`;
};

/* ============ خانه ============ */
function plan() {
  const p = P(), due = dueList(), nn = nextNew();
  if (nn && nn.s !== p.cur && surahStats(p.cur).done) { p.cur = nn.s; save(); }
  const doneNew = (p.days[today()] || {}).nw || 0;
  return { due: due.length, rev: Math.min(due.length, p.goal.revMax), nn, doneNew, newLeft: nn ? Math.max(0, p.goal.newPerDay - doneNew) : 0 };
}
const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/* باغ طبیعی: جای هر گیاه ثابت ولی پراکنده است؛ ردیف‌های عقب کوچک‌ترند و علف و گل و پروانه دور و برشان هست */
function wildGarden(sid) {
  const n = byId[sid].v.length, rows = n <= 7 ? 2 : n <= 15 ? 3 : n <= 30 ? 4 : 6, per = Math.ceil(n / rows);
  const base = n <= 7 ? 58 : n <= 15 ? 46 : n <= 30 ? 36 : 28, step = base * .92, H = Math.ceil(16 + (rows - .25) * step + base * 1.4 * 1.1 + 8);
  let back = '', front = '';
  for (let k = 0; k < 14 + rows * 3; k++) {
    const x = rnd(sid, 300 + k) * 94 + 3, y = 10 + rnd(sid, 400 + k) * (H - 22), kind = k % 5;
    back += kind < 2 ? `<svg class="deco tuft" style="right:${x}%;top:${y}px" viewBox="0 0 24 14" aria-hidden="true"><path d="M2 14L6 3M9 14L12 0M15 14L19 4M22 14L20 8" stroke="#2f8f5b" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`
      : kind === 2 ? `<i class="deco pebble" style="right:${x}%;top:${y}px"></i>`
      : `<i class="deco bloom" style="right:${x}%;top:${y}px;--h:${(FL[(k + sid) % FL.length])}"></i>`;
  }
  for (let i = 0; i < n; i++) {
    const a = i + 1, row = Math.floor(i / per), col = i % per, cols = row < rows - 1 ? per : n - per * (rows - 1);
    let x = (col + .5 + (per - cols) / 2 + (row % 2 ? .3 : -.1)) / per + (rnd(sid, i) - .5) * .8 / per;
    x = Math.min(.94, Math.max(.06, x));
    const depth = (row + .5) / rows, sc = .84 + .28 * depth + (rnd(sid, i + 50) - .5) * .1, pw = Math.round(base * sc);
    const top = Math.round(16 + (row + (rnd(sid, i + 99) - .5) * .5) * step), rot = ((rnd(sid, i + 150) - .5) * 6).toFixed(1);
    front += `<span class="spot" style="right:${(x * 100).toFixed(1)}%;top:${top}px;z-index:${top};transform:translateX(50%) rotate(${rot}deg)">${plantEl(sid, a, pw)}</span>`;
  }
  return `<div class="garden wild" style="height:${H}px">${back}<span class="butterfly" aria-hidden="true">🦋</span>${front}</div>`;
}
VIEW.home = () => {
  const p = P(), pl = plan(), s = byId[p.cur], n = s.v.length, st = surahStats(p.cur);
  const pw = n <= 7 ? 58 : n <= 15 ? 46 : n <= 30 ? 36 : 28;
  const rec = p.days[today()] || {};
  const total = pl.rev + pl.newLeft;
  let body;
  if (total > 0) {
    body = `<p style="margin:0 0 10px;font-weight:700">درس امروز</p>
      <div class="row" style="margin-bottom:14px;gap:8px">
        <div class="pill" style="justify-content:center;padding:8px">💧 مرور: ${fa(pl.rev)}</div>
        <div class="pill" style="justify-content:center;padding:8px">🌱 آیهٔ جدید: ${fa(pl.newLeft)}</div></div>
      <button class="btn" data-act="start" data-mode="all">شروع کنیم</button>
      ${pl.rev && pl.newLeft ? `<div class="row" style="margin-top:14px"><button class="btn ghost small" data-act="start" data-mode="rev">فقط مرور</button><button class="btn ghost small" data-act="start" data-mode="new">فقط آیهٔ جدید</button></div>` : ''}`;
  } else {
    body = `<div style="text-align:center"><div class="big-emoji">${rec.star ? '🌟' : '🌸'}</div><b style="font-size:1.2rem">${rec.star ? 'آفرین! امروز ستارهٔ روز را گرفتی' : pl.nn ? 'برای امروز کاری نمانده' : 'همهٔ جزء ۳۰ را کاشته‌ای!'}</b>
      <p class="muted">${pl.nn ? 'اگر دوست داری، می‌توانی یک آیهٔ دیگر هم بکاری.' : 'هر وقت گیاه‌ها تشنه شدند، برگرد و آبشان بده.'}</p></div>
      <div class="stack" style="margin-top:10px">${pl.nn ? '<button class="btn" data-act="start" data-mode="new">یک آیهٔ دیگر بکارم</button>' : ''}<button class="btn ghost" data-act="go" data-to="garden">دیدن باغ</button></div>`;
  }
  return `<div class="stack"><div class="mas-hello">${mascot('mini hello')}<h1>سلام ${esc(p.name)}!</h1></div>
    <div class="card">${body}</div>
    ${bigGames()}
    <section class="scene" aria-label="باغ سورهٔ ${esc(s.fa)}"><i class="sun"></i><i class="cloud"></i><i class="hill"></i>
      <div class="head">سورهٔ ${s.fa}<small>${fa(st.l)} از ${fa(n)} آیه کاشته شده</small></div>
      ${wildGarden(p.cur)}</section>
    ${deferredPrompt ? '<button class="btn ghost" data-act="install">نصب برنامه روی دستگاه</button>' : ''}</div>`;
};

/* ============ باغ و سوره‌ها ============ */
const DECO = {
  tree: '<svg viewBox="0 0 60 84" aria-hidden="true"><ellipse cx="30" cy="80" rx="21" ry="4" fill="rgba(0,0,0,.14)"/><rect x="26" y="48" width="9" height="32" rx="3" fill="#8a5a3b"/><circle cx="30" cy="32" r="22" fill="#2f9e6b"/><circle cx="18" cy="42" r="15" fill="#3fae72"/><circle cx="43" cy="42" r="15" fill="#2a8f58"/><circle cx="25" cy="24" r="7" fill="#6fd09a" opacity=".6"/></svg>',
  bush: '<svg viewBox="0 0 70 46" aria-hidden="true"><ellipse cx="35" cy="42" rx="26" ry="3.5" fill="rgba(0,0,0,.14)"/><circle cx="20" cy="30" r="14" fill="#2a8f58"/><circle cx="36" cy="24" r="17" fill="#3fae72"/><circle cx="52" cy="31" r="13" fill="#2f9e6b"/><circle cx="30" cy="22" r="2.6" fill="#e8577d"/><circle cx="44" cy="28" r="2.6" fill="#e8577d"/><circle cx="22" cy="33" r="2.6" fill="#e8577d"/></svg>',
  flowers: '<svg viewBox="0 0 70 50" aria-hidden="true"><g stroke="#2a8f58" stroke-width="2.4" stroke-linecap="round"><path d="M16 48V26M35 48V16M54 48V28"/></g><circle cx="16" cy="22" r="7" fill="#ff8fb1"/><circle cx="16" cy="22" r="2.8" fill="#ffd45e"/><circle cx="35" cy="12" r="8" fill="#ffd45e"/><circle cx="35" cy="12" r="3" fill="#f2994a"/><circle cx="54" cy="24" r="7" fill="#b79cf0"/><circle cx="54" cy="24" r="2.8" fill="#ffd45e"/></svg>',
  hay: '<svg viewBox="0 0 70 52" aria-hidden="true"><ellipse cx="35" cy="48" rx="28" ry="3.5" fill="rgba(0,0,0,.14)"/><rect x="8" y="14" width="54" height="32" rx="14" fill="#e8c35f"/><path d="M14 24h42M14 32h42M14 40h42" stroke="#c9a23c" stroke-width="2" stroke-linecap="round"/><circle cx="62" cy="30" r="14" fill="#f0d27a"/><circle cx="62" cy="30" r="7" fill="none" stroke="#c9a23c" stroke-width="2"/></svg>',
  pond: '<svg viewBox="0 0 120 56" aria-hidden="true"><ellipse cx="60" cy="30" rx="54" ry="22" fill="#9bd4ea"/><ellipse cx="60" cy="30" rx="54" ry="22" fill="none" stroke="#c9ad80" stroke-width="5"/><ellipse cx="46" cy="24" rx="18" ry="5" fill="#cdeaf5" opacity=".8"/><ellipse cx="78" cy="36" rx="9" ry="4.5" fill="#3fae72"/><ellipse cx="38" cy="38" rx="7" ry="3.5" fill="#58c58b"/><circle cx="78" cy="34" r="2.4" fill="#ff8fb1"/></svg>'
};
const DECO_ORDER = ['tree', 'bush', 'flowers', 'hay', 'tree', 'flowers', 'bush'];
VIEW.garden = () => {
  const t = totals(), p = P();
  const bedOf = sid => {
    const s = byId[sid], st = surahStats(sid), pct = Math.round(st.l / st.n * 100), isCur = sid === p.cur && !st.done;
    const size = st.n <= 16 ? 'half' : 'lg', pw = st.n <= 8 ? 28 : st.n <= 16 ? 24 : st.n <= 30 ? 21 : 19;
    let plants = ''; for (let a = 1; a <= st.n; a++) plants += plantEl(sid, a, pw, false, true);
    return { size, html: `<button class="bed ${size}${isCur ? ' next' : ''}" data-act="go" data-to="s/${sid}" aria-label="سورهٔ ${esc(s.fa)}، ${fa(st.l)} از ${fa(st.n)} آیه کاشته شده${isCur ? '، ادامه' : ''}">
      <span class="sign">${isCur ? '<span class="flag">ادامه</span>' : ''}<span class="no" style="--c:hsl(${hueOf(sid)} 55% 40%)">${fa(sid)}</span>
        <span class="nmx"><b>${s.fa}</b><em class="ar" lang="ar">${s.ar}</em></span><span class="medal">${medalOf(sid)}</span></span>
      <span class="soil"><span class="crops">${plants}</span></span>
      <span class="foot"><span class="bar"><i style="width:${pct}%"></i></span><span class="meta">${fa(st.l)} از ${fa(st.n)} آیه${st.due ? ` · 💧 ${fa(st.due)}` : ''}</span></span></button>` };
  };
  const bands = ['tree|bush|flowers|hay', 'pond|flowers', 'bush|tree|hay', 'flowers|pond|bush'];
  let beds = '', k = 0, rowN = 0;
  const band = () => { const l = bands[k++ % bands.length].split('|'); return `<div class="frow band" aria-hidden="true">${l.map(x => `<span class="decor ${x}">${DECO[x]}</span>`).join('')}</div>`; };
  for (let i = 0; i < PATH.length;) {
    const x = bedOf(PATH[i]);
    if (x.size === 'lg') { beds += `<div class="frow full">${x.html}</div>`; i++; }
    else {
      const y = i + 1 < PATH.length ? bedOf(PATH[i + 1]) : null;
      if (y && y.size === 'half') { beds += `<div class="frow pair">${x.html}${y.html}</div>`; i += 2; }
      else { beds += `<div class="frow pair">${x.html}<span class="decor">${DECO.tree}</span></div>`; i++; }
    }
    if (++rowN % 3 === 0 && i < PATH.length) beds += band();
  }
  return `<div class="stack"><h1>باغ من</h1>
    <button class="btn gold" data-act="go" data-to="g3/${p.cur}">🌳 نمای سه‌بعدی باغ</button>
    <div class="card stat-grid"><div><b>${fa(t.l)}</b><span>آیهٔ کاشته‌شده</span></div><div><b>${fa(t.bloom)}</b><span>گل شکفته</span></div><div><b>${fa(t.due)}</b><span>تشنهٔ آب 💧</span></div></div>
    <div class="legend"><span>🥉 همه کاشته شد</span><span>🥈 همه جا افتاد</span><span>🥇 همه شکفت</span></div>
    <div class="farm" aria-label="نقشهٔ مزرعه؛ هر کرت یک سوره است"><div class="field">${beds}</div></div>
    <p class="muted" style="text-align:center">ترتیب کرت‌ها از کوتاه‌ترین سوره‌ها (ناس، فلق، اخلاص…) شروع می‌شود. روی هر کرت بزن.</p></div>`;
};
VIEW.s = ([id]) => {
  const sid = +id, s = byId[sid]; if (!s) return VIEW.garden();
  const st = surahStats(sid), pct = Math.round(st.l / st.n * 100), nn = nextNew(sid), nxt = nn && nn.s === sid ? nn : null;
  const rows = s.v.map((v, i) => { const a = i + 1; return `<button class="ayrow" data-act="sheet" data-s="${sid}" data-a="${a}"><span class="no">${fa(a)}</span><span class="pl">${plantEl(sid, a, 34)}</span><span class="tx">${esc(v[0])}</span></button>`; }).join('<hr style="border:0;border-top:1px solid var(--line);margin:0">');
  return `<div class="stack"><div class="row" style="gap:8px"><button class="btn ghost small" style="flex:none" data-act="go" data-to="garden" aria-label="بازگشت">→</button><h1 style="margin:0;flex:1;line-height:1.35">سورهٔ ${s.fa} ${medalOf(sid)}<span class="ar-sub" lang="ar">${s.ar}</span></h1></div>
    <div class="card"><div class="meta muted">${fa(st.l)} از ${fa(st.n)} آیه کاشته شده</div><div class="bar"><i style="width:${pct}%"></i></div>
      ${s.id !== 1 ? `<div class="bsm" style="margin-top:8px">${esc(D.bismillah)}</div>` : ''}
      <div class="stack" style="margin-top:12px">${nxt ? `<button class="btn" data-act="learnFrom" data-s="${sid}" data-a="${nxt.a}">${st.l ? 'ادامهٔ یادگیری' : 'شروع یادگیری'} (آیهٔ ${fa(nxt.a)})</button>` : ''}
      ${st.l ? `<button class="btn water" data-act="practiceSurah" data-s="${sid}">تمرین این سوره</button>` : ''}
      <button class="btn ghost" data-act="listenSurah" data-s="${sid}" id="lsBtn">🔊 گوش دادن به کل سوره</button></div></div>
    <div class="card" style="padding:6px 12px">${rows}</div></div>`;
};
function sheet(s, a) {
  const v = byId[s].v[a - 1], st = learned(s, a);
  openModal(`<div class="stack"><div class="muted" style="text-align:center;font-weight:700">سورهٔ ${byId[s].fa} · آیهٔ ${fa(a)}</div>
    ${bismLine(s, a)}<div class="ayah" data-ayimg="${s}:${a}">${esc(v[0])}</div><div class="meaning">${esc(v[1])}</div>
    <button class="btn water" data-act="hear" data-s="${s}" data-a="${a}">🔊 بشنو</button>
    ${st ? `<button class="btn" data-act="practiceOne" data-s="${s}" data-a="${a}">تمرین این آیه</button>
      <div class="sidegames"><span class="muted">بازی با این آیه:</span><div class="row">${[['puzzle', 3], ['bubbles', 2], ['spot', 2], ['listen', 1]].filter(([g, n]) => words(s, a).length >= n).map(([g]) => `<button class="btn ghost small" data-act="sideGame" data-g="${g}" data-s="${s}" data-a="${a}">${GAMES[g].emoji} ${GAMES[g].name}</button>`).join('')}</div></div>` : `<button class="btn" data-act="learnFrom" data-s="${s}" data-a="${a}">یاد بگیر و بکار</button>`}
    <button class="btn ghost" data-act="close">بستن</button></div>`);
}

/* ============ پنجره‌ها ============ */
function openModal(html) { closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.addEventListener('click', e => { if (e.target === m) closeModal(); }); $('#layer').appendChild(m); hydrateAyImgs(m); const f = $('button,input', m); f && f.focus(); }
function closeModal() { $('#layer').innerHTML = ''; }
function confirmBox(msg, label, fn, danger) { openModal(`<div class="stack"><p style="font-weight:700;text-align:center">${msg}</p><button class="btn ${danger ? 'danger' : ''}" data-act="doConfirm">${label}</button><button class="btn ghost" data-act="close">بیخیال</button></div>`); window._cf = fn; }

