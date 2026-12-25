/* ============ اتصال دکمه‌ها ============ */
const applyFs = () => document.documentElement.style.setProperty('--fs', S.set.fs);
const same = (c) => sess && sess.cur === c;

function advance() {
  const c = sess.cur;
  if (c.si + 1 < c.steps.length) { c.si++; initStep(); }
  else completeItem(c.it.t === 'new' ? 'good' : qRes(c.mist));
  draw();
}
function cleanWd(w) {
  const out = { b: [], inv: {}, L: {}, M: {}, bl: [], tr: [], q: 0 }; if (!w) return out;
  out.q = Math.max(0, Math.min(5, Math.round(+w.q) || 0));
  if (w.M && typeof w.M === 'object') for (const k of [1, 2, 3, 4]) { const c = Math.min(999, Math.round(+w.M[k]) || 0); if (c > 0) out.M[k] = c; }
  if (Array.isArray(w.bl)) for (const q of w.bl.slice(0, 3000)) { if (!Array.isArray(q)) continue; const x = Math.round(+q[0]), y = Math.round(+q[1]), z = Math.round(+q[2]), ty = Math.round(+q[3]); if (Math.abs(x) <= W_LIM && Math.abs(z) <= W_LIM && y >= 0 && y <= 40 && ty >= 1 && ty <= 4) out.bl.push([x, y, z, ty]); }
  if (Array.isArray(w.tr)) out.tr = w.tr.filter(k => typeof k === 'string' && /^-?\d+,-?\d+$/.test(k)).slice(0, 600);
  if (Array.isArray(w.dug)) out.dug = w.dug.filter(k => typeof k === 'string' && /^-?\d{1,3},\d{1,2},-?\d{1,3}$/.test(k)).slice(0, 9000);
  if (Array.isArray(w.mt)) out.mt = [...new Set(w.mt.filter(k => Number.isInteger(k) && W_MTS[k]))];
  if (w.mtSkip) out.mtSkip = true;
  if (w.L && typeof w.L === 'object') for (const k in w.L) { const c = Math.min(99, Math.round(+w.L[k]) || 0); const b = wdLet(k)[0]; if (c > 0 && b) out.L[b] = Math.min(99, (out.L[b] || 0) + c); }
  if (w.inv && typeof w.inv === 'object') for (const k in w.inv) { const c = Math.min(99, Math.round(+w.inv[k]) || 0); if (c > 0 && k.length <= 40) out.inv[k] = c; }
  if (!Array.isArray(w.b)) return out;
  for (const b of w.b) { const s = +b.s; if (!byId[s] || out.b.some(x => x.s === s)) continue; const x = Math.round(+b.x), y = Math.round(+b.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > W_LIM || Math.abs(y) > W_LIM) continue; out.b.push({ s, x, y, n: Math.max(0, Math.min(byId[s].v.length, Math.round(+b.n) || 0)) }); }
  return out;
}
const cleanRec = r => { const o = {}; for (const k in (r || {})) if (GAMES[k]) o[k] = { s: Math.max(0, Math.min(9999999, Math.floor(+(r[k] || {}).s || 0))) }; return o; };
function cleanProfile(p) {
  const n = x => Number.isFinite(+x) ? +x : 0;
  const q = { id: String(p.id || uid()).replace(/[^\w-]/g, ''), name: String(p.name || 'کودک').slice(0, 20), av: AVATARS.includes(p.av) ? p.av : AVATARS[0],
    ay: {}, days: {}, stars: n(p.stars), streak: { cur: n(p.streak && p.streak.cur), best: n(p.streak && p.streak.best), last: /^\d{4}-\d\d-\d\d$/.test(p.streak && p.streak.last) ? p.streak.last : '' },
    goal: { newPerDay: Math.min(5, Math.max(1, n(p.goal && p.goal.newPerDay) || 2)), revMax: Math.min(20, Math.max(5, n(p.goal && p.goal.revMax) || 10)) },
    rb: Math.max(0, n(p.rb)), wd: cleanWd(p.wd), al: cleanAl(p.al), ale: cleanAle(p.ale), rec: cleanRec(p.rec), cur: byId[p.cur] ? +p.cur : PATH[0], created: /^\d{4}-\d\d-\d\d$/.test(p.created) ? p.created : today() };
  for (const k in (p.ay || {})) {
    const [s, a] = k.split(':').map(Number), x = p.ay[k];
    if (byId[s] && a >= 1 && a <= byId[s].v.length && x && /^\d{4}-\d\d-\d\d$/.test(x.d)) q.ay[k] = { b: Math.min(5, Math.max(1, n(x.b) || 1)), d: x.d, n: n(x.n), l: n(x.l), t: /^\d{4}-\d\d-\d\d$/.test(x.t) ? x.t : x.d };
  }
  q.rn = {}; for (const k in (p.rn || {})) { const r = p.rn[k] || {}; if (byId[k]) q.rn[k] = { n: Math.max(0, n(r.n)), sc: Math.max(0, n(r.sc)), co: Math.max(0, n(r.co)), sv: r.sv ? 1 : 0, L: Math.max(0, n(r.L)) }; }
  for (const d in (p.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) { const r = p.days[d] || {}; q.days[d] = { st: n(r.st), nw: n(r.nw), rv: n(r.rv), star: r.star ? 1 : 0 }; }
  return q;
}
const unlock = () => { unlockUntil = Date.now() + 10 * 60 * 1000; gateQ = null; draw(); };
let surahRun = 0;

const A = {
  go: el => { if (demo && el.dataset.to === 'who') { toast('در حالت آزمایشی نمی‌شود کودک را عوض کرد'); return; } go(el.dataset.to || ''); },
  close: () => closeModal(),
  doConfirm: () => { const f = window._cf; closeModal(); f && f(); },
  install: async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) { } deferredPrompt = null; draw(); },

  /* کودکان */
  pick: el => { S.active = el.dataset.id; save(); go(''); },
  av: el => { tmpAv = el.dataset.av; document.querySelectorAll('.avs button').forEach(b => b.setAttribute('aria-pressed', b === el)); },
  create: () => {
    const name = ($('#nm').value || '').trim().slice(0, 20); if (!name) { toast('اسمت را بنویس'); $('#nm').focus(); return; }
    newProfile(name, tmpAv); tmpAv = AVATARS[0]; go('');
  },

  /* درس */
  start: el => startMode(el.dataset.mode),
  learnFrom: el => { closeModal(); startLearnFrom(+el.dataset.s, +el.dataset.a); },
  practiceOne: el => { closeModal(); startSession([{ t: 'rev', s: +el.dataset.s, a: +el.dataset.a, pr: true }]); },
  practiceSurah: el => {
    const sid = +el.dataset.s, q = [];
    for (let a = 1; a <= byId[sid].v.length; a++) if (learned(sid, a)) q.push({ t: 'rev', s: sid, a, pr: true });
    startSession(shuffle(q).slice(0, 8));
  },
  sheet: el => sheet(+el.dataset.s, +el.dataset.a),
  quit: () => confirmBox('درس نیمه‌کاره بماند؟ آیه‌هایی که تمام کرده‌ای ذخیره شده‌اند.', 'خروج', () => { const back = isInf() ? 'games' : ''; stopAudio(); sess = null; go(back); }),
  endSess: el => { stopAudio(); const to = el.dataset.to; sess = null; go(to); },
  nextItem: () => { sess.i++; if (sess.i >= sess.q.length) { if (isInf() && !sess.over && sess.hp > 0) { sess.bonus = sess.hp * 50; addScore(sess.bonus); } endOfSessionAward(); } else beginItem(); draw(); window.scrollTo(0, 0); },
  step: () => { const c = sess.cur; if (c.steps[c.si] === 'listen') { stopAudio(); c.st.run++; } advance(); },
  play: () => listenLoop(),
  readAloud: () => { const st = sess.cur.st; if (st.done < st.n) st.done++; draw(); },
  meaning: () => { const st = sess.cur.st; st.meaning = !st.meaning; draw(); },
  hear: el => hear(+el.dataset.s, +el.dataset.a),
  reveal: () => { sess.cur.st.revealed = true; draw(); },
  rate: el => {
    const c = sess.cur, r = el.dataset.r;
    const last = c.si === c.steps.length - 1;
    if (c.it.t === 'new') {
      if (r === 'again') { if (last) { c.si = 0; c.used = new Set(); c.bn = 0; } initStep(); draw(); return; }
      advance(); return;
    }
    completeItem(r); draw();
  },
  bPick: el => {
    const c = sess.cur, st = c.st, o = st.opts[+el.dataset.i]; playWordText(o.t);
    if (o.ok) {
      el.classList.add('ok'); chime(); document.querySelectorAll('.opts .opt').forEach(b => b.disabled = true);
      setTimeout(() => { if (!same(c)) return; st.k++; if (st.k >= st.hidden.length) advance(); else { st.opts = blankOpts(st, words(c.it.s, c.it.a), c.it); draw(); } }, 500);
    } else { hurt(c); st.wrong++; el.classList.add('no'); el.disabled = true; chime('bad'); }
  },
  oPick: el => {
    const c = sess.cur, st = c.st, i = +el.dataset.i; playWordText(st.u[i]);
    if (st.u[i] === st.u[st.placed.length]) { st.placed.push(i); chime(); draw(); }
    else { hurt(c); el.classList.add('no'); chime('bad'); setTimeout(() => el.classList.remove('no'), 500); }
  },
  nPick: el => {
    const c = sess.cur, st = c.st; if (st.solved) return; const o = st.opts[+el.dataset.i]; playWordText(o.t);
    if (o.ok) { o.cls = 'ok'; st.solved = true; chime(); } else { o.cls = 'no'; st.wrong++; hurt(c); chime('bad'); }
    draw();
  },
  peek: el => { const c = sess.cur, st = c.st; st.shown.add(+el.dataset.i); draw(); },
  fadeNext: () => { const c = sess.cur, st = c.st; if (st.level < st.max) { st.level++; st.shown = new Set(); draw(); } else advance(); },
  wNext: () => { stopAudio(); advance(); },
  pzPick: el => { const st = sess.cur.st, i = +el.dataset.pc; playWordText(st.u[i]); st.sel = st.sel === i ? null : i; draw(); },
  pzSlot: el => { const st = sess.cur.st; if (st.sel != null) pzPlace(st.sel, +el.dataset.slot); },
  bubTap: el => {
    const c = sess.cur, st = c.st, i = +el.dataset.i; playWordText(st.u[i]);
    const g3 = !!document.getElementById('b3c');
    if (st.u[i] === st.u[st.next] && !st.got.includes(i)) {          // کلمهٔ تکراری: هر کدام را زد درست است
      st.got.push(i); st.next++;
      if (g3 && st.next < st.u.length) {                            // بدون بازکشیدن صفحه: حباب جلوی چشم می‌ترکد
        bubPop(i); chime(); el.style.pointerEvents = 'none'; const bt = document.querySelector('.built'); if (bt) bt.innerHTML = st.got.map(k => esc(st.u[k])).join(' ');
      } else if (g3) { bubPop(i); chime(); setTimeout(() => same(c) && draw(), 650); }
      else { chime(); el.classList.add('pop'); setTimeout(() => same(c) && draw(), 180); }
    } else { hurt(c); chime('bad'); if (g3) bubWrong(i); else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 450); } }
  },
  spotTap: el => {
    const c = sess.cur, st = c.st, i = +el.dataset.i; playWordText(st.w2[i]);
    if (st.bad.includes(i)) { st.found = true; chime(); if (document.body.classList.contains('vx')) { vxMine(el); setTimeout(() => same(c) && draw(), 560); } else draw(); }
    else { hurt(c); st.wrong++; chime('bad'); el.classList.add('no'); if (st.wrong >= 2) { st.tip = true; draw(); } }
  },
  seqTap: el => {
    const c = sess.cur, st = c.st, i = +el.dataset.i;
    if (!st.picked.includes(i) && ayText(c.it.set[i]) === ayText(c.it.set[st.picked.length])) { st.picked.push(i); chime(); draw(); }
    else { hurt(c); chime('bad'); el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 450); }
  },
  lpPlay: async () => { const c = sess.cur, st = c.st, it = c.it; st.played = true; const r = await playAyah(it.s, it.a); if (same(c) && r === 'fail') { st.noAudio = true; } if (same(c)) draw(); },
  lpPick: el => {
    const c = sess.cur, st = c.st; if (st.solved) return; const o = st.opts[+el.dataset.i];
    if (o.ok) { o.cls = 'ok'; st.solved = true; chime(); } else { o.cls = 'no'; hurt(c); chime('bad'); }
    draw();
  },
  gameStart: el => startGame(el.dataset.g),
  lockedGame: el => openLocked(el.dataset.g),
  seaOpen: () => openSea(),
  stat: el => toast(el.dataset.k === 'stars' ? '⭐ ستاره‌هایی که با تمرین جمع کرده‌ای' : '☀️ چند روز پشت‌سرهم تمرین کرده‌ای'),
  wdQLearn: () => { stopAudio(); WD.tb = null; startLearnFrom(114, 1); if (sess) sess.back = 'world'; },
  unlockGo: el => { closeModal(); if (el.dataset.g === 'run') startLearnFrom(114, 1); else startMode('new'); },
  playNow: el => { const g = el.dataset.g; stopAudio(); sess = null; if (g === 'run') A.runOpen(); else if (g === 'world') A.wdOpen(); else startGame(g); },
  gameLearn: () => { stopAudio(); sess = null; startMode('new'); },
  gameAgain: () => { const g = sess.q[0].game; sess = null; startGame(g); },
  sideGame: el => {
    const g = el.dataset.g; closeModal();
    startSession([{ t: 'rev', s: +el.dataset.s, a: +el.dataset.a, kind: GAMES[g].kind, pr: true, game: g }]);
  },
  finishQ: () => { const c = sess.cur; completeItem(qRes(c.st.wrong)); draw(); },

  /* دونده */
  runOpen: () => { if (!runPlan().length) { toast('اول آیهٔ اول سورهٔ ناس را بکار'); return; } RN.phase = 'idle'; go('run'); },
  rnStart: () => rnStart(),
  rnAgain: () => { RN.phase = 'idle'; RN.shown = 0; RN.q = null; RN.pend = null; rnGate(); rnBanner(null); rnOverlay(); },
  rnFrom: el => { RN.startIdx = +el.dataset.j; rnOverlay(); },
  rnSave: el => { const g = runPlan().find(x => x.s === +el.dataset.s); if (!g) return; const r = rnRec(g); if (r.n < RN_CLEARS) return; r.sv = 1; save(); chime('big'); toast(`سورهٔ ${byId[g.s].fa} ذخیره شد`); RN.startIdx = null; rnOverlay(); },
  rnLearn: () => { const nl = RN.nextL || rnNextLearn(); if (!nl) return; stopAudio(); RN.phase = 'idle'; startLearnFrom(nl.s, nl.a); },
  rnQuit: () => { stopAudio(); RN.atok++; RN.phase = 'idle'; go('games'); },

  /* شهر حروف */
  wdOpen: () => { go('world'); },
  wdQuit: () => { stopAudio(); WD.tb = null; go('games'); },
  wdJump: () => { WD.jump = true; },
  wdAct: () => { if (WD.near) wdOpen(WD.near); },
  wdClose: () => { stopAudio(); WD.tb = null; wdOv(); wdActBtn(); },
  wdSur: el => { const t = WD.tb; t.s = +el.dataset.s; wdTableInit(t); wdOv(); },
  wdInv: () => wdBagOpen(!WD.bag),
  wdBagClose: () => wdBagOpen(false),
  wdLetter: el => wdPush(el.dataset.l),
  wdUndo: () => wdUnpush(false),
  wdPickW: el => wdMakeBlock(el.dataset.w),
  wdMine: () => wdMineNow(),
  wdPlace: () => wdPlaceNow(),
  wdSel: el => { WD.sel = +el.dataset.t; wdBarRender(); },
  wdPick: el => { const t = WD.tb; if (!t || t.bad) return; const w = t.inv[+el.dataset.id], i = t.slots.indexOf(-1); if (i < 0 || w.used >= 0) return; playWordText(wdShow(w.t, t.want)); w.used = i; t.slots[i] = w.id; wdOv(); wdCheck(); },
  wdSlot: el => { const t = WD.tb; if (!t || t.bad) return; const i = +el.dataset.i, id = t.slots[i]; if (id < 0) return; t.inv[id].used = -1; t.slots[i] = -1; wdOv(); },
  wdHear: () => { const t = WD.tb; if (!t) return; stopAudio(); (t.a === 0 ? playBism(t.s) : playAyah(t.s, t.a)).catch(() => { }); },
  wdLearn: () => { const l = WD.tb && WD.tb.learn; if (!l) return; stopAudio(); WD.tb = null; startLearnFrom(l.s, l.a); },
  wdTowers: () => wdTowers(),
  wdMap: () => wdMap(),
  g3Fly: el => g3Fly(+el.dataset.s),
  g3Cam: el => { const k = el.dataset.k; if (k === 'in') G3.D *= .75; else if (k === 'out') G3.D *= 1.33; else if (k === 'l') G3.yaw += .5; else if (k === 'r') G3.yaw -= .5; else if (k === 'tilt') G3.pit = G3.pit > 1 ? .78 : 1.3; else { G3.fly = { x: 0, z: 0, D: G3.ext * 1.5 }; } G3.fly = k === 'all' ? G3.fly : null; },
  wdQSkip: () => confirmBox('آموزش مأموریت‌ها رد شود؟', 'بله، رد کن', () => { closeModal(); wdData().q = 5; save(); const e = $('#wdQ'); if (e) e.hidden = true; }),
  wdQSkipMt: () => { wdData().mtSkip = true; save(); },
  wdQClose: () => { const e = $('#wdQD'); if (e) e.hidden = true; },
  wdMute: () => wdMute(),
  wdMapOk: () => wdMapOk(),
  wdGo: el => wdGo(+el.dataset.s),

  /* باغ */
  listenSurah: async el => {
    if (el.dataset.on) { surahRun++; stopAudio(); el.removeAttribute('data-on'); el.textContent = '🔊 گوش دادن به کل سوره'; return; }
    const s = +el.dataset.s, my = ++surahRun; el.dataset.on = 1; el.textContent = '⏹ توقف';
    let r = await playSurahFile(s);
    if (r === 'fail' && my === surahRun) { for (let a = 1; a <= byId[s].v.length && my === surahRun; a++) { r = await playAyah(s, a); if (r !== 'ended') break; await sleep(350); } }
    if (my !== surahRun) return;
    if (r === 'fail') toast('فایل صوتی پیدا نشد. راهنما در بخش والدین است');
    const b = $('#lsBtn'); if (b) { b.removeAttribute('data-on'); b.textContent = '🔊 گوش دادن به کل سوره'; }
  },

  /* والدین */
  mathGo: () => { const v = normDigits($('#ans').value); if (gateQ && v === String(gateQ.r)) unlock(); else { toast('جواب درست نبود. دوباره امتحان کن'); gateQ = mathQ(!!(gateQ && gateQ.hard)); draw(); } },
  pinGo: () => { if (normDigits($('#pin').value) === S.set.pin) unlock(); else { toast('رمز درست نبود'); $('#pin').value = ''; } },
  pinForgot: () => { gateQ = mathQ(true); draw(); },
  lockNow: () => { endDemo(true); unlockUntil = 0; gateQ = null; go(''); },
  setPin: () => openModal(`<div class="stack"><b style="font-size:1.15rem">رمز چهار رقمی</b>
    <input type="password" id="npin" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="رمز تازه" style="text-align:center;font-size:1.6rem;letter-spacing:.5em">
    <button class="btn" data-act="savePin">ذخیره</button><button class="btn ghost" data-act="close">بیخیال</button></div>`),
  savePin: () => { const v = normDigits($('#npin').value); if (!/^\d{4}$/.test(v)) { toast('رمز باید چهار رقم باشد'); return; } S.set.pin = v; save(); closeModal(); toast('رمز ذخیره شد'); draw(); },
  clearPin: () => { S.set.pin = ''; save(); draw(); },
  addKid: () => go('who'),
  pEdit: el => editKid(el.dataset.id),
  saveKid: el => {
    const p = S.profiles[el.dataset.id], nm = ($('#ename').value || '').trim().slice(0, 20);
    if (nm) p.name = nm; p.goal.newPerDay = +$('#enew').value; p.goal.revMax = +$('#erev').value; save(); closeModal(); draw(); toast('ذخیره شد');
  },
  useKid: el => { S.active = el.dataset.id; save(); closeModal(); draw(); toast('کودک فعال عوض شد'); },
  resetKid: el => { const id = el.dataset.id; confirmBox('همهٔ پیشرفت این کودک پاک می‌شود. مطمئنی؟', 'پاک کن', () => { const p = S.profiles[id]; for (const k of ['wd', 'al', 'ale', 'rec', 'rn', 'rb']) delete p[k]; p.ay = {}; p.days = {}; p.stars = 0; p.streak = { cur: 0, best: 0, last: '' }; p.cur = PATH[0]; save(); draw(); }, true); },
  delKid: el => { const id = el.dataset.id; confirmBox('این کودک و پیشرفتش حذف می‌شود. مطمئنی؟', 'حذف کن', () => { delete S.profiles[id]; if (S.active === id) S.active = Object.keys(S.profiles)[0] || null; save(); draw(); }, true); },
  snd: () => { S.set.sound = !S.set.sound; save(); draw(); },
  img: () => { S.set.img = !S.set.img; save(); draw(); },
  export: () => exportBackup(),

  /* حالت آزمایشی */
  demoStart: () => startDemo(),
  demoTools: () => demoTools(),
  demoExit: () => endDemo(),
  demoRun: () => {
    const s = +$('#dsur').value, a = +$('#day').value, kind = $('#dkind').value, bx = +$('#dbox').value;
    if (kind === 'puzzle' && words(s, a).length < 3) { toast('این آیه برای پازل خیلی کوتاه است'); return; }
    if (kind === 'next' && a >= byId[s].v.length) { toast('آیهٔ آخر سوره «آیهٔ بعدی» ندارد'); return; }
    closeModal();
    if (kind === 'new') startSession([{ t: 'new', s, a }]);
    else { P().ay[key(s, a)] = { b: bx, d: today(), n: 1, l: 0, t: today() }; startSession([{ t: 'rev', s, a, kind }]); }
  },
  demoPlant: () => { const bx = +$('#dgrow').value, t = today(); SUR.forEach(s => s.v.forEach((_, i) => { P().ay[key(s.id, i + 1)] = { b: bx, d: addDays(t, 1), n: 1, l: 0, t }; })); toast(`همه در مرحلهٔ «${GROW[bx]}» کاشته شدند. «باغ من» را ببینید`); draw(); },
  demoThirst: () => { const t = today(); for (const k in P().ay) P().ay[k].d = t; toast('همهٔ گیاه‌ها تشنه شدند'); draw(); },
  demoDay: () => { dayShift++; const b = $('[data-act=demoDay]'); if (b) b.textContent = dayLabel(); toast(`${fa(dayShift)} روز جلوتر. آیه‌های سررسیدشده تشنه می‌شوند`); draw(); },
  demoParty: () => { celebrate(70); chime('big'); },
  demoClear: () => { const p = P(); p.ay = {}; p.days = {}; p.stars = 0; p.streak = { cur: 0, best: 0, last: '' }; p.cur = PATH[0]; toast('باغ آزمایشی پاک شد'); draw(); },

  /* دانلودها */
  dlAll: () => dlRun('all'),
  dlAudio: () => dlRun('audio'),
  dlImg: () => dlRun('img'),
  dlCancel: () => { dl.cancel = true; dlUI(true, 'در حال توقف…'); },
  dlDel: el => confirmBox(el.dataset.what === 'audio' ? 'صداهای ذخیره‌شده پاک شوند؟' : 'تصویرهای ذخیره‌شده پاک شوند؟', 'پاک کن', () => dlDelete(el.dataset.what), true),
  import: () => $('#impf').click(),
};
Object.assign(A, ALA);

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) { if (!el.disabled && A[el.dataset.act]) A[el.dataset.act](el, e); return; }
  const w = e.target.closest('#rec .w.hide'); if (w) w.classList.remove('hide');
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.inp; if (!k) return;
  const v = +e.target.value; S.set[k] = v;
  if (k === 'repeats') $('#rpv').textContent = fa(v);
  if (k === 'rate') $('#rtv').textContent = fa(v.toFixed(2));
  if (k === 'fs') applyFs();
  save();
});
document.addEventListener('change', e => {
  if (e.target.id === 'dsur') { fillAyahs(); return; }
  if (e.target.id !== 'impf') return;
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => {
    try {
      const j = JSON.parse(t); if (!(j && j.v === 1 && j.profiles && typeof j.profiles === 'object')) throw 0;
      confirmBox('پیشرفت فعلی این دستگاه با فایل پشتیبان جایگزین می‌شود. ادامه می‌دهی؟', 'جایگزین کن', () => {
        const ns = fresh(); ns.set = Object.assign(ns.set, j.set || {});
        ns.set.rate = Math.min(1.2, Math.max(.7, +ns.set.rate || 1)); ns.set.repeats = Math.min(7, Math.max(1, +ns.set.repeats || 3)); ns.set.fs = Math.min(1.4, Math.max(.9, +ns.set.fs || 1));
        ns.set.pin = /^\d{4}$/.test(ns.set.pin) ? ns.set.pin : ''; ns.set.sound = ns.set.sound !== false; ns.set.img = ns.set.img !== false;
        Object.values(j.profiles).forEach(p => { const q = cleanProfile(p || {}); ns.profiles[q.id] = q; });
        ns.active = ns.profiles[j.active] ? j.active : Object.keys(ns.profiles)[0] || null;
        S = ns; save(); applyFs(); toast('بازیابی شد'); draw();
      }, true);
    } catch (_) { toast('این فایل پشتیبان معتبر نیست'); }
    e.target.value = '';
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key !== 'Enter') return;
  const m = { pin: 'pinGo', ans: 'mathGo', nm: 'create', npin: 'savePin' }[e.target.id]; if (m) { e.preventDefault(); A[m](); }
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (R().name !== 'lesson') draw(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
applyFs(); route();

/* کشیدن تکه‌های پازل با انگشت یا ماوس (زدن هم کار می‌کند) */
(function () {
  let d = null, moved = false;
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('.pz-piece'); if (!el) return;
    d = { el, x: e.clientX, y: e.clientY, r: el.getBoundingClientRect(), id: e.pointerId }; moved = false;
  });
  document.addEventListener('pointermove', e => {
    if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!moved && Math.hypot(dx, dy) < 10) return;
    if (!moved) { moved = true; d.el.classList.add('drag'); d.el.style.width = d.r.width + 'px'; }
    d.el.style.left = (d.r.left + dx) + 'px'; d.el.style.top = (d.r.top + dy) + 'px'; e.preventDefault();
  }, { passive: false });
  const end = e => {
    if (!d) return; const el = d.el, was = moved; d = null;
    if (!was) return;
    el.style.pointerEvents = 'none';
    const t = document.elementFromPoint(e.clientX, e.clientY), sl = t && t.closest('.pz-slot:not(.full)');
    el.classList.remove('drag'); el.style.cssText = '';
    if (sl) pzPlace(+el.dataset.pc, +sl.dataset.slot);
    window._noClick = Date.now();
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => { if (window._noClick && Date.now() - window._noClick < 300 && e.target.closest('.pz-piece')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();
