/* ============ ذخیره‌سازی ============ */
const LS = 'baghe-hifz-v1';
const fresh = () => ({ v: 1, active: null, set: { sound: true, rate: 1, repeats: 3, fs: 1, pin: '', img: true }, profiles: {} });
let loadBroken = false;
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(LS);
    const r = JSON.parse(raw); if (r && r.v === 1 && r.profiles) { r.set = Object.assign(fresh().set, r.set); return r; }
  } catch (e) { }
  if (raw) {   // دادهٔ ناخوانا: پیش از هر ذخیره، یک نسخه از آن کنار گذاشته می‌شود
    loadBroken = true;
    try { localStorage.setItem(LS + '-broken-' + Date.now(), raw); } catch (e) { }
  }
  return fresh();
}
let S = load();
let storageOK = true;
function save() {
  try { localStorage.setItem(LS, JSON.stringify(S)); storageOK = true; }
  catch (e) { if (storageOK) toast('پیشرفت ذخیره نشد! حافظهٔ دستگاه را بررسی کنید'); storageOK = false; }
}
/* اگر برنامه در زبانهٔ دیگری هم باز باشد، نسخهٔ تازه‌تر خوانده می‌شود تا روی آن نوشته نشود */
window.addEventListener('storage', e => {
  if (e.key !== LS || !e.newValue) return;
  S = load(); if (!/^(lesson|run|world)$/.test(R().name) && !(R().name === 'alf' && R().arg[0] === 'l')) draw();
});
window.addEventListener('load', () => { if (loadBroken) toast('دادهٔ قبلی خوانده نشد؛ یک نسخهٔ پشتیبان از آن نگه داشته شد'); });
const P = () => demo ? demo.p : S.profiles[S.active];
function newProfile(name, av) {
  const id = uid();
  S.profiles[id] = { id, name, av, ay: {}, days: {}, stars: 0, streak: { cur: 0, best: 0, last: '' }, goal: { newPerDay: 2, revMax: 10 }, cur: PATH[0], created: today() };
  S.active = id; save(); return id;
}

/* ============ مرور فاصله‌دار (لایتنر) ============ */
const INTERVAL = [0, 1, 2, 4, 8, 16];                 // روز، برای جعبهٔ ۱ تا ۵
const learned = (s, a) => !!P().ay[key(s, a)];
const stageOf = (s, a) => { const x = P().ay[key(s, a)]; return x ? Math.min(x.b, 5) : 0; };
const isDue = (s, a) => { const x = P().ay[key(s, a)]; return !!x && x.d <= today(); };
function dueList() {
  const t = today(), out = [];
  for (const k in P().ay) { const x = P().ay[k]; if (x.d <= t) { const [s, a] = k.split(':').map(Number); out.push({ s, a, b: x.b, d: x.d }); } }
  return out.sort((p, q) => p.b - q.b || (p.d < q.d ? -1 : 1) || p.s - q.s || p.a - q.a);
}
function plantNew(s, a) { P().ay[key(s, a)] = { b: 1, d: addDays(today(), 1), n: 1, l: 0, t: today() }; }
function grade(s, a, res) {
  const x = P().ay[key(s, a)]; if (!x) return;
  const nb = res === 'good' ? x.b + 1 : res === 'ok' ? x.b : Math.max(1, x.b - 2);
  const days = res === 'bad' ? 1 : (res === 'good' && x.b >= 5) ? 30 : INTERVAL[Math.min(nb, 5)];
  x.b = Math.min(nb, 5); x.d = addDays(today(), Math.max(1, days)); x.n = (x.n || 0) + 1; if (res === 'bad') x.l = (x.l || 0) + 1;
}
function surahStats(sid) {
  const n = byId[sid].v.length; let l = 0, b3 = 0, b5 = 0, due = 0;
  for (let a = 1; a <= n; a++) { const x = P().ay[key(sid, a)]; if (x) { l++; if (x.b >= 3) b3++; if (x.b >= 5) b5++; if (x.d <= today()) due++; } }
  return { n, l, b3, b5, due, done: l === n };
}
const medalOf = sid => { const t = surahStats(sid); return !t.done ? '' : t.b5 === t.n ? '🥇' : t.b3 === t.n ? '🥈' : '🥉'; };
function nextNew(from) {
  const p = P(), order = [from || p.cur, ...PATH.filter(x => x !== (from || p.cur))];
  for (const sid of order) { const n = byId[sid].v.length; for (let a = 1; a <= n; a++) if (!p.ay[key(sid, a)]) return { s: sid, a }; }
  return null;
}
function dayRec() { const p = P(), t = today(); return p.days[t] || (p.days[t] = { st: 0, nw: 0, rv: 0, star: 0 }); }
function touchDay() {
  const p = P(), t = today(); dayRec();
  if (p.streak.last !== t) {
    const gap = p.streak.last ? daysBetween(p.streak.last, t) : 99;
    p.streak.cur = gap <= 2 ? p.streak.cur + 1 : 1;     // یک روز غیبت مجاز است
    p.streak.best = Math.max(p.streak.best, p.streak.cur); p.streak.last = t;
  }
}
function addStars(n) { touchDay(); P().stars += n; dayRec().st += n; }
function totals() {
  let l = 0, bloom = 0; for (const k in P().ay) { l++; if (P().ay[k].b >= 5) bloom++; }
  return { l, bloom, due: dueList().length };
}
const streakNow = () => { const s = P().streak; return s.last && daysBetween(s.last, today()) <= 2 ? s.cur : 0; };

