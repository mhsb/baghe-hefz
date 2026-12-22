/* ============ صدا ============ */
const AU = new Audio(); AU.preload = 'auto';
const pad = (n, w = 3) => String(n).padStart(w, '0');
const ayUrl = (s, a) => `audio/${pad(s)}${pad(a)}.mp3`;
const suUrl = s => `audio/${pad(s)}.mp3`;
/* ===== صدای تک‌تک کلمه‌ها (audio/words/s_a_i.mp3 + audio/words.json). اگر نبود، بی‌صدا ===== */
const AW = new Audio(); AW.preload = 'auto';
let wordMan = null, wordManP = null, wordIdx = null;
function loadWordMan() {
  if (wordManP) return wordManP;
  if (window.HIFZ_WORDS) return wordManP = Promise.resolve(wordMan = window.HIFZ_WORDS);
  return wordManP = fetch('audio/words.json').then(r => r.ok ? r.json() : null).then(j => wordMan = j).catch(() => (wordManP = null));
}
const wUrl = (s, a, i) => `audio/words/${s}_${a}_${i}.mp3`;
function buildWordIdx() {                              // متن کلمه (با حرکت، و بدون حرکت) ← نشانی فایل صدا
  if (wordIdx) return wordIdx; wordIdx = new Map();
  const add = (t, u) => { if (!wordIdx.has(t)) wordIdx.set(t, u); const k = '~' + wdK(t); if (!wordIdx.has(k)) wordIdx.set(k, u); };
  for (const s of SUR) for (let a = 1; a <= s.v.length; a++) { const w = words(s.id, a); if (wordMan[s.id + ':' + a] === w.length) w.forEach((t, i) => add(t, wUrl(s.id, a, i + 1))); }
  if (wordMan['1:1'] >= 4) BISM.split(' ').forEach((t, i) => add(t, wUrl(1, 1, i + 1)));
  return wordIdx;
}
async function playWordText(t) {                       // هر کلمه‌ای که کودک انتخاب می‌کند
  try {
    if (!t || S.set.sound === false) return; await loadWordMan(); if (!wordMan) return;
    const u = buildWordIdx().get(t) || buildWordIdx().get('~' + wdK(t)); if (!u) return;
    AW.pause(); AW.src = u; AW.volume = 1; const p = AW.play(); if (p && p.catch) p.catch(() => { });
  } catch (e) { }
}
let playTok = 0, audioMode = {}, timings = null, timingsTried = false, audioWarned = false;
function stopAudio() { playTok++; try { AU.pause(); } catch (e) { } }
let timingsP = null;
function loadTimings() {                               // یک بار بارگیری؛ همهٔ درخواست‌های هم‌زمان منتظر همان نتیجه می‌مانند (قبلاً درخواست دوم null می‌گرفت)
  if (timingsP) return timingsP;
  if (window.HIFZ_TIMINGS) return timingsP = Promise.resolve(timings = window.HIFZ_TIMINGS);   // از audio/timings.js (روی file:// هم کار می‌کند)
  return timingsP = fetch('audio/timings.json').then(r => r.ok ? r.json() : null).then(j => timings = j).catch(() => (timingsP = null));
}
window.addEventListener('online', () => { audioMode = {}; });   // قطعی لحظه‌ای نباید صدا را تا بارگذاری بعد خاموش کند
let urlGen = 0;
function playUrl(url, start, stop, tok) {
  return new Promise(res => {
    const my = ++urlGen; let fin = false; const iv = setInterval(() => { if (tok !== playTok) done('cancel'); }, 80);
    /* مهم: پخش قبلی که لغو می‌شود نباید کنترل‌کننده‌های پخش تازه را پاک کند (قبلاً باعث می‌شد گاهی آیه‌ای پخش نشود یا هرگز تمام نشود) */
    function done(r) { if (fin) return; fin = true; clearInterval(iv); if (urlGen === my) AU.onended = AU.onerror = AU.ontimeupdate = AU.onloadedmetadata = null; res(r); }
    AU.onerror = () => done('fail'); AU.onended = () => done('ended');
    if (stop != null) AU.ontimeupdate = () => { if (AU.currentTime >= stop) { AU.pause(); done('ended'); } };
    AU.src = url; AU.defaultPlaybackRate = AU.playbackRate = S.set.rate || 1;
    const go = () => { if (start) { try { AU.currentTime = start; } catch (e) { } } const pr = AU.play(); if (pr && pr.catch) pr.catch(e => done(e && e.name === 'NotAllowedError' ? 'blocked' : 'fail')); };
    if (start) AU.onloadedmetadata = go; else go();
  });
}
/* جدول زمان‌ها (timings.json، نسخهٔ ۲): برای هر سوره n+۱ عدد. عدد ۰ شروع بسم‌الله، عدد ۱ شروع آیهٔ ۱ (= پایان بسم‌الله)، عدد a شروع آیهٔ a.
   قالب قدیمی (بدون «v») فقط شروع آیه‌هاست و بسم‌الله ندارد. */
const tSpan = (s, a) => {                              // [شروع, پایان] آیه در فایل سوره
  const t = timings && timings[s]; if (!t) return null;
  if (timings.v === 2) return t[a] != null ? [t[a], t[a + 1] != null ? t[a + 1] : null] : null;
  return t[a - 1] != null ? [t[a - 1], t[a] != null ? t[a] : null] : null;
};
const bismSpan = s => { const t = timings && timings.v === 2 && timings[s]; return t && t[1] > t[0] + .3 ? [t[0], t[1]] : null; };
async function playAyah(s, a) {
  const tok = ++playTok; AU.pause();
  await loadTimings(); if (tok !== playTok) return 'cancel';
  const sp = tSpan(s, a);
  if (audioMode[s] !== 'surah' && audioMode[s] !== 'none') {       // فایل آیه‌به‌آیه: آیهٔ ۱ با بسم‌الله شروع می‌شود، از شروع خود آیه پخش می‌کنیم
    const r = await playUrl(ayUrl(s, a), a === 1 && sp && timings.v === 2 ? sp[0] : 0, null, tok);
    if (r === 'ended') { audioMode[s] = 'ayah'; return 'ended'; }
    if (r === 'cancel' || r === 'blocked') return r;
    if (audioMode[s] === 'ayah') return 'fail';
  }
  if (sp && audioMode[s] !== 'none') {
    const r = await playUrl(suUrl(s), sp[0], sp[1], tok);
    if (r === 'ended') { audioMode[s] = 'surah'; return 'ended'; }
    if (r !== 'fail') return r;
  }
  audioMode[s] = 'none'; return 'fail';
}
/* بسم‌الله‌ی اول همان سوره (از خود فایل همان سوره). اگر در جدول زمان‌ها نباشد 'fail' برمی‌گرداند و چیزی پخش نمی‌شود */
async function playBism(s) {
  const tok = ++playTok; AU.pause();
  await loadTimings(); if (tok !== playTok) return 'cancel';
  const b = bismSpan(s); if (!b) return 'fail';
  let r = 'fail';
  if (audioMode[s] !== 'ayah') r = await playUrl(suUrl(s), b[0], b[1], tok);
  if (r === 'fail' && audioMode[s] !== 'surah') r = await playUrl(ayUrl(s, 1), 0, b[1], tok);
  return r;
}
async function playSurahFile(s) { const tok = ++playTok; AU.pause(); return playUrl(suUrl(s), 0, null, tok); }
/* آیا فایل صوتی وجود دارد؟ (با خود المان صوت، تا روی file:// هم کار کند) */
function probe(url) {
  return new Promise(res => { const a = new Audio(); a.preload = 'metadata'; const f = v => { a.onloadedmetadata = a.onerror = null; res(v); }; a.onloadedmetadata = () => f(true); a.onerror = () => f(false); a.src = url; setTimeout(() => f(false), 8000); });
}

