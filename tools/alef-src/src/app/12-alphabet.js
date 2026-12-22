/* ============ آموزش الفبا و روخوانی (برای کودکان بی‌سواد) ============
   همه‌چیز با صدای واقعی همان کلمه‌های جزء ۳۰ (audio/words) و تصویر/ایموجی کار می‌کند؛ خواندن فارسی لازم نیست.
   وضعیت: P().al = { L:{حرف:1}, h:{کلید:1}, r:{سوره:1} } */
const ZWJ = '‍';
const LET = [   // حرف، نام فارسی، نام عربی (برای صدای ماشینی اگر دستگاه داشت)، کلمهٔ نمونه (سوره:آیه:شمارهٔ کلمه)، ایموجی
  ['ا', 'الف', 'ألف', '79:16:1', '🔑'], ['ب', 'با', 'باء', '79:30:2', '⏩'], ['ت', 'تا', 'تاء', '111:1:1', '✋'], ['ث', 'ثا', 'ثاء', '83:36:2', '👕'],
  ['ج', 'جیم', 'جيم', '88:10:2', '🌳'], ['ح', 'حا', 'حاء', '111:5:3', '🪢'], ['خ', 'خا', 'خاء', '86:5:4', '🌱'], ['د', 'دال', 'دال', '98:5:15', '🕌'],
  ['ذ', 'ذال', 'ذال', '78:39:1', '👉'], ['ر', 'را', 'راء', '78:37:1', '🤲'], ['ز', 'زا', 'زاي', '99:1:2', '🌍'], ['س', 'سین', 'سين', '87:1:1', '📿'],
  ['ش', 'شین', 'شين', '97:3:6', '🌙'], ['ص', 'صاد', 'صاد', '82:8:3', '🖼️'], ['ض', 'ضاد', 'ضاد', '79:29:4', '☀️'], ['ط', 'طا', 'طاء', '105:3:3', '🐦'],
  ['ظ', 'ظا', 'ظاء', '94:3:3', '🧍'], ['ع', 'عین', 'عين', '88:5:3', '👁️'], ['غ', 'غین', 'غين', '87:5:2', '🫧'], ['ف', 'فا', 'فاء', '90:13:1', '🔓'],
  ['ق', 'قاف', 'قاف', '109:1:1', '🗣️'], ['ك', 'کاف', 'كاف', '83:7:3', '📖'], ['ل', 'لام', 'لام', '78:38:11', '💡'], ['م', 'میم', 'ميم', '78:14:4', '💧'],
  ['ن', 'نون', 'نون', '90:20:2', '🔥'], ['ه', 'ها', 'هاء', '83:17:3', '👈'], ['و', 'واو', 'واو', '83:1:1', '😢'], ['ي', 'یا', 'ياء', '78:17:2', '🌞']];
const HRK = [   // کلید، نام، نماد روی «ب»، توضیح برای بزرگ‌ترها، کلمه‌های نمونه
  ['fat', 'فتحه', 'بَ', 'خط کوچک بالای حرف؛ صدای «اَ» (بَ). دهان را باز می‌کنیم.', ['79:30:2', '111:5:3']],
  ['kas', 'کسره', 'بِ', 'خط کوچک زیر حرف؛ صدای «اِ» (بِ).', ['83:7:3', '98:5:15']],
  ['dam', 'ضمه', 'بُ', 'مثل «و» کوچک بالای حرف؛ صدای «اُ» (بُ). لب‌ها گرد می‌شود.', ['109:1:1', '82:8:3']],
  ['tan', 'تنوین', 'بٌ', 'دو حرکت روی هم، آخر کلمه؛ صدای «ـَن، ـِن، ـُن» می‌دهد.', ['105:3:3', '88:5:3', '90:20:2']],
  ['suk', 'سکون', 'بْ', 'دایرهٔ کوچک؛ یعنی حرف بی‌حرکت است و به حرف قبلی می‌چسبد.', ['87:14:1', '97:3:6']],
  ['shd', 'تشدید', 'بّ', 'شبیه سرِ «ش»؛ یعنی حرف دو بار خوانده می‌شود.', ['111:1:1', '88:10:2']],
  ['mad', 'مد', 'بَا', 'کشیدن صدا: «ـَا، ـِي، ـُو». ', ['78:14:4', '78:39:1']]];
const RSUR = [112, 114, 113, 108, 103, 110, 105, 106];
const alD = () => { const p = P(); if (!p.al) p.al = { L: {}, h: {}, r: {} }; return p.al; };
function cleanAl(a) {
  const o = { L: {}, h: {}, r: {} }; if (!a || typeof a !== 'object') return o;
  for (const [c] of LET) if (a.L && a.L[c]) o.L[c] = 1;
  for (const h of HRK) if (a.h && a.h[h[0]]) o.h[h[0]] = 1;
  for (const s of RSUR) if (a.r && a.r[s]) o.r[s] = 1;
  return o;
}
const alWord = id => { const [s, a, i] = id.split(':').map(Number); return words(s, a)[i - 1]; };
let alWarned = false;
async function alfPlay(id) {                                  // صدای واقعی کلمه؛ اگر هنوز دانلود نشده باشد راهنمایی می‌دهد
  const [s, a, i] = id.split(':').map(Number);
  try {
    if (S.set.sound === false) return false; await loadWordMan();
    if (!wordMan || wordMan[s + ':' + a] !== words(s, a).length) { if (!alWarned) { alWarned = true; toast('صدای کلمه‌ها پیدا نشد (والدین ← دانلودها)'); } return false; }
    stopAudio(); AW.pause(); AW.src = wUrl(s, a, i); AW.volume = 1; AW.playbackRate = S.set.rate || 1; const p = AW.play(); if (p && p.catch) p.catch(() => { }); return true;
  } catch (e) { return false; }
}
function alfSpeak(t) {
  try {
    const sy = window.speechSynthesis; if (!sy) return false; const v = sy.getVoices().find(x => /^ar/i.test(x.lang)); if (!v) return false;
    const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .7; sy.cancel(); sy.speak(u); return true;
  } catch (e) { return false; }
}
const alfProg = () => { const a = alD(); return { L: Object.keys(a.L).length, h: Object.keys(a.h).length, r: Object.keys(a.r).length }; };
const alfBack = (to, t) => `<button class="btn ghost small" data-act="go" data-to="${to}" style="width:auto">→ ${t}</button>`;

/* ----- نمای اصلی ----- */
VIEW.alf = ([sec, x, y]) => {
  const pg = alfProg();
  if (!sec) {
    const card = (to, em, t, sub, c) => `<button class="gcard" style="--gh:${c}" data-act="go" data-to="${to}"><span class="gem" aria-hidden="true">${em}</span><span class="gtx"><b>${t}</b><small>${sub}</small></span></button>`;
    return `<div class="stack"><h1>الفبای قرآن 🔤</h1>
      <p class="muted" style="margin:0">با گوش دادن و دیدن؛ بدون نیاز به خواندن. از بالا به پایین پیش برو.</p>
      <div>${card('alf/L', '🔤', 'حرف‌ها', `${fa(pg.L)} از ۲۸`, 150)}${card('alf/h', '〰️', 'حرکت‌ها', `${fa(pg.h)} از ۷`, 40)}
      ${card('alf/g', '🎧', 'بازی گوش کن و پیدا کن', 'حرف اول کلمه و کلمهٔ شنیده‌شده', 200)}${card('alf/r', '📖', 'آیه‌خوانی', `${fa(pg.r)} از ${fa(RSUR.length)} سوره`, 330)}</div>
      <div class="card"><b>برای بزرگ‌ترها</b><p class="muted" style="margin:6px 0 0">کودک هر حرف را روی صفحه ببیند، کلمهٔ نمونه را از قاریِ برنامه بشنود و تکرار کند. نام حرف را همراه کودک بگویید. صدای کلمه‌ها باید دانلود شده باشد (والدین ← دانلودها).</p></div></div>`;
  }
  if (sec === 'L') {
    if (x == null || !LET[+x]) {
      return `<div class="stack">${alfBack('alf', 'الفبا')}<h1>حرف‌ها</h1><div class="alf-grid">${LET.map((l, i) => `<button class="alf-t${alD().L[l[0]] ? ' on' : ''}" data-act="go" data-to="alf/L/${i}" aria-label="${l[1]}">${l[0]}</button>`).join('')}</div></div>`;
    }
    const i = +x, [c, nm, , wid, em] = LET[i], w = alWord(wid), done = alD().L[c];
    const form = (t, cap) => `<div class="alf-f"><span>${t}</span><small>${cap}</small></div>`;
    return `<div class="stack">${alfBack('alf/L', 'همهٔ حرف‌ها')}
      <div class="card alf-card"><div class="alf-big" id="alfBig">${c}</div><b class="alf-nm">${nm}</b>
        <div class="alf-forms">${form(c, 'تنها')}${form(c + ZWJ, 'اول')}${form(ZWJ + c + ZWJ, 'وسط')}${form(ZWJ + c, 'آخر')}</div>
        <button class="alf-ex" data-act="alfW" data-id="${wid}"><span class="alf-em">${em}</span><span class="alf-w1">${esc(w)}</span><span aria-hidden="true">🔊</span></button>
        <div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost small" data-act="alfSay" data-i="${i}">🔈 نام حرف</button><button class="btn ghost small" data-act="alfW" data-id="${wid}">🔊 کلمه</button></div></div>
      <button class="btn ${done ? 'ghost' : 'gold'}" data-act="alfLetterOk" data-i="${i}">${done ? '✅ یاد گرفتی' : '⭐ این حرف را یاد گرفتم'}</button>
      <div class="row" style="gap:10px">${i > 0 ? `<button class="btn ghost small" data-act="go" data-to="alf/L/${i - 1}">→ قبلی</button>` : ''}${i < 27 ? `<button class="btn small" data-act="go" data-to="alf/L/${i + 1}">بعدی ←</button>` : ''}</div></div>`;
  }
  if (sec === 'h') {
    return `<div class="stack">${alfBack('alf', 'الفبا')}<h1>حرکت‌ها</h1>
      ${HRK.map(([k, nm, sym, tx, ex]) => `<div class="card alf-h"><div class="alf-hs">${sym}</div><div style="flex:1"><b>${nm}</b><p class="muted" style="margin:2px 0 8px;font-size:.92rem">${tx}</p>
        <div class="row" style="gap:6px;flex-wrap:wrap">${ex.map(id => `<button class="alf-chip" data-act="alfW" data-id="${id}">🔊 ${esc(alWord(id))}</button>`).join('')}</div></div>
        <button class="alf-ok${alD().h[k] ? ' on' : ''}" data-act="alfHrkOk" data-k="${k}" aria-label="یاد گرفتم">${alD().h[k] ? '✅' : '⭐'}</button></div>`).join('')}</div>`;
  }
  if (sec === 'r') {
    if (!x || !byId[+x] || !RSUR.includes(+x)) return `<div class="stack">${alfBack('alf', 'الفبا')}<h1>آیه‌خوانی</h1><p class="muted" style="margin:0">کلمه‌ها را یکی‌یکی لمس کن و بشنو؛ بعد کل آیه را.</p>
      <div>${RSUR.map(s => `<button class="gcard" style="--gh:${hueOf(s)}" data-act="go" data-to="alf/r/${s}"><span class="gem" aria-hidden="true">${alD().r[s] ? '✅' : '📖'}</span><span class="gtx"><b>سورهٔ ${byId[s].fa}</b><small>${fa(byId[s].v.length)} آیه</small></span></button>`).join('')}</div></div>`;
    const s = +x, sr = byId[s];
    return `<div class="stack">${alfBack('alf/r', 'سوره‌ها')}<h1>سورهٔ ${sr.fa}</h1>
      ${sr.v.map((v, ai) => `<div class="card" style="text-align:center"><div class="ayah alf-ay">${words(s, ai + 1).map((t, wi) => `<button class="alf-w" data-act="alfW" data-id="${s}:${ai + 1}:${wi + 1}">${esc(t)}</button>`).join(' ')}<span class="badge">${fa(ai + 1)}</span></div>
        <button class="btn ghost small" data-act="alfAy" data-s="${s}" data-a="${ai + 1}">▶ کل آیه را بشنو</button></div>`).join('')}
      <button class="btn ${alD().r[s] ? 'ghost' : 'gold'}" data-act="alfRdOk" data-s="${s}">${alD().r[s] ? '✅ خواندمش' : '⭐ این سوره را خواندم'}</button></div>`;
  }
  if (sec === 'g') {
    if (!x) return `<div class="stack">${alfBack('alf', 'الفبا')}<h1>بازی‌ها</h1>
      <button class="gcard" style="--gh:200" data-act="alfG" data-m="1"><span class="gem" aria-hidden="true">🎧</span><span class="gtx"><b>حرف اول کلمه</b><small>کلمه را بشنو؛ با کدام حرف شروع شد؟</small></span></button>
      <button class="gcard" style="--gh:40" data-act="alfG" data-m="2"><span class="gem" aria-hidden="true">👂</span><span class="gtx"><b>کدام کلمه بود؟</b><small>صدا را بشنو و کلمه را پیدا کن</small></span></button></div>`;
    return alfGameView(x);
  }
  return VIEW.alf([]);
};

/* ----- بازی‌ها ----- */
let AG = null;
function alfGNew(m) {
  const ord = shuffle(LET.map((l, i) => i)).slice(0, 5);
  AG = { m, ord, i: 0, first: 0, tried: false, lock: false, opts: null, done: false, stars: 0 }; alfGOpts();
}
function alfGOpts() {
  const i = AG.ord[AG.i], others = shuffle(LET.map((l, j) => j).filter(j => j !== i)).slice(0, 2);
  AG.opts = shuffle([i, ...others]); AG.tried = false; AG.lock = false; AG.bad = [];
}
function alfGameView(m) {
  if (!AG || AG.m !== m) alfGNew(m);
  if (AG.done) return `<div class="stack"><div class="card" style="text-align:center"><div class="big-emoji">🌟</div><b style="font-size:1.2rem">آفرین! ${fa(AG.first)} از ${fa(AG.ord.length)} را بار اول درست گفتی</b>
    <p class="muted">${fa(AG.stars)} ستاره گرفتی</p></div><button class="btn" data-act="alfG" data-m="${m}">دوباره بازی کنیم</button>${alfBack('alf/g', 'بازی‌ها')}</div>`;
  const i = AG.ord[AG.i], l = LET[i], w = alWord(l[3]);
  setTimeout(() => { if (AG && !AG.played && /#\/alf\/g/.test(location.hash)) { AG.played = AG.i + 1; alfPlay(l[3]); } }, 80);
  if (AG.played !== AG.i + 1) AG.played = 0;
  const opts = AG.opts.map(j => m === '1'
    ? `<button class="opt alf-o${AG.bad.includes(j) ? ' no' : ''}" data-act="alfPick" data-j="${j}">${LET[j][0]}</button>`
    : `<button class="opt alf-o${AG.bad.includes(j) ? ' no' : ''}" data-act="alfPick" data-j="${j}">${esc(alWord(LET[j][3]))}</button>`).join('');
  return `<div class="stack">${alfBack('alf/g', 'بازی‌ها')}
    <div class="row" style="justify-content:space-between"><span class="pill">${fa(AG.i + 1)} / ${fa(AG.ord.length)}</span><span class="pill">⭐ ${fa(AG.first)}</span></div>
    <div class="card" style="text-align:center"><button class="alf-listen" data-act="alfW" data-id="${l[3]}" aria-label="بشنو">🔊</button><p class="muted" style="margin:6px 0 0">${m === '1' ? 'با کدام حرف شروع شد؟' : 'کدام کلمه بود؟'}</p></div>
    <div class="alf-opts">${opts}</div></div>`;
}

const ALA = {
  alfW: el => { alfPlay(el.dataset.id); const b = el.closest('.alf-ex,.alf-w,.alf-chip') || el; b.classList.add('hl'); setTimeout(() => b.classList.remove('hl'), 500); },
  alfSay: el => { const l = LET[+el.dataset.i]; if (!alfSpeak(l[2])) toast('صدای عربی روی این دستگاه نیست؛ کلمهٔ نمونه را بشنو'); },
  alfLetterOk: el => {
    const l = LET[+el.dataset.i], a = alD(); if (!a.L[l[0]]) { a.L[l[0]] = 1; addStars(1); save(); celebrate(14); }
    go(+el.dataset.i < 27 ? 'alf/L/' + (+el.dataset.i + 1) : 'alf/L');
  },
  alfHrkOk: el => { const a = alD(); if (!a.h[el.dataset.k]) { a.h[el.dataset.k] = 1; addStars(1); save(); celebrate(10); } draw(); },
  alfRdOk: el => { const a = alD(), s = +el.dataset.s; if (!a.r[s]) { a.r[s] = 1; addStars(2); save(); celebrate(24); } draw(); },
  alfAy: async el => { const r = await playAyah(+el.dataset.s, +el.dataset.a); if (r === 'fail') toast('صدای آیه پیدا نشد (والدین ← دانلودها)'); },
  alfG: el => { AG = null; alfGNew(el.dataset.m); go('alf/g/' + el.dataset.m); draw(); },
  alfPick: el => {
    if (!AG || AG.lock) return; const j = +el.dataset.j, i = AG.ord[AG.i];
    if (j === i) {
      AG.lock = true; if (!AG.tried) AG.first++; el.classList.add('ok');
      setTimeout(() => {
        if (!AG || !/#\/alf\/g/.test(location.hash)) return;
        if (AG.i + 1 >= AG.ord.length) { AG.done = true; AG.stars = AG.first >= AG.ord.length ? 2 : 1; addStars(AG.stars); save(); celebrate(); }
        else { AG.i++; alfGOpts(); }
        draw();
      }, 900);
    } else { AG.tried = true; AG.bad.push(j); el.classList.add('no'); alfPlay(LET[i][3]); }
  }
};

