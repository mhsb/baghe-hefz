/* ============ کوه‌های معدن ============
   هر کوه توده‌ای ناهموار از ستون‌های مکعبی است. بیشترش سنگ قهوه‌ایِ معمولی است؛ فقط یک رگهٔ حرف‌دار از دامنه (رو به شهر) تا دل کوه می‌رود و در مرکز پهن می‌شود.
   جنس و حرف هر خانه از روی مختصاتش حساب می‌شود (ذخیره لازم ندارد)؛ فقط خانه‌های کنده‌شده در P().wd.dug می‌مانند و دیگر پر نمی‌شوند.
   همه بیرون از محدودهٔ دنیای قدیم (±۷۶) هستند تا روی برج‌ها و بلوک‌های ذخیره‌شده نیفتند. */
const W_MTS = [{ x: -104, z: -24, r: 19, dx: 1, dz: 0 }, { x: 18, z: -108, r: 21, dx: 0, dz: 1 }, { x: -36, z: 112, r: 19, dx: 0, dz: -1 }, { x: 112, z: 58, r: 18, dx: -1, dz: 0 }, { x: 108, z: -100, r: 17, dx: -1, dz: 0 }];   // dx,dz: سمت دهانهٔ معدن
const wdNoise = (x, z) => {                               // نویز نرم برای ناهمواری
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = t => t * t * (3 - 2 * t), a = wdHash(i, j), b = wdHash(i + 1, j), c = wdHash(i, j + 1), d = wdHash(i + 1, j + 1);
  return a + (b - a) * s(u) + (c - a) * s(v) + (a - b - c + d) * s(u) * s(v);
};
function wdMtH(m, x, z) {                                 // بلندیِ ستونِ سنگ در این خانه
  if (!m.h) m.h = new Map(); const k = x + ',' + z; let h = m.h.get(k);
  if (h === undefined) {
    const a = x - m.x, b = z - m.z, d = Math.hypot(a, b), u = a * m.dx + b * m.dz, t = Math.abs(a * m.dz - b * m.dx);
    h = d > m.r ? 0 : Math.max(0, Math.round((m.r - d) * .95 + (wdNoise(x / 5, z / 5) - .5) * 9 + (wdNoise(x / 2.2 + 40, z / 2.2) - .5) * 4));
    if (u >= 0 && t <= 3) h = u > m.r - 1 ? 0 : Math.max(h, 5);           // دهانه: دیوارهٔ صاف و راهِ باز جلویش
    else if (u > m.r - 1 && t <= 5) h = Math.min(h, 1);
    m.h.set(k, h);
  }
  return h;
}
function wdVein(x, y, z) {                                // آیا این خانه از رگهٔ حرف‌دار است؟
  const m = wdMtAt(x, z); if (!m) return false; const a = x - m.x, b = z - m.z;
  return (y <= 3 && a * m.dx + b * m.dz >= 0 && Math.abs(a * m.dz - b * m.dx) <= 2) || (y <= 5 && Math.max(Math.abs(a), Math.abs(b)) <= 4);
}
const wdMtMouth = (m, d) => ({ x: m.x + m.dx * (m.r + d), z: m.z + m.dz * (m.r + d) });
const W_MT_LETTERS = 'ااااااااااللللللليييييوووووممممنننننرررهههبببففككتتععددسسذذققححججةةششصصخخءءثثططززضضئئغغظؤ';   // به نسبت تکرار در سوره‌ها
const wdMtAt = (x, z, pad = 0) => W_MTS.find(m => Math.abs(x - m.x) <= m.r + pad && Math.abs(z - m.z) <= m.r + pad);
function wdRockAt(x, y, z) {                              // آیا این خانه هنوز سنگِ کوه است؟
  if (y < 0) return false; const m = wdMtAt(x, z); if (!m || y >= wdMtH(m, x, z)) return false;
  return !WD.dug.has(x + ',' + y + ',' + z);
}
const wdRockLetter = (x, y, z) => W_MT_LETTERS[Math.floor(wdHash(x + y * 57.31, z - y * 23.17) * W_MT_LETTERS.length) % W_MT_LETTERS.length];
function wdRockHit(x, z, r, y0, y1) {                     // برخورد استوانهٔ بازیکن با سنگ کوه بین دو بلندی
  if (!wdMtAt(x, z, 2)) return false;
  const cx = Math.round(x), cz = Math.round(z);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if (Math.abs(x - cx - i) >= .5 + r || Math.abs(z - cz - j) >= .5 + r) continue;
    for (let y = Math.max(0, Math.floor(y0)); y < y1; y++) if (y + 1 > y0 && wdRockAt(cx + i, y, cz + j)) return true;
  }
  return false;
}
function wdRockFloor(x, z, h) {                           // بلندترین سنگی که می‌شود رویش ایستاد
  let f = 0; if (!wdMtAt(x, z, 2)) return f;
  const cx = Math.round(x), cz = Math.round(z);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if (Math.abs(x - cx - i) >= .5 + PR * .8 || Math.abs(z - cz - j) >= .5 + PR * .8) continue;
    for (let y = Math.floor(h + .35) - 1; y >= 0 && y + 1 > f; y--) if (wdRockAt(cx + i, y, cz + j)) { f = y + 1; break; }
  }
  return f;
}
function wdMtGeo(k) {                                     // فقط رویه‌هایی که به هوا باز است کشیده می‌شود
  const g = WD.gl, gl = g.gl, m = W_MTS[k], a = [], r = [];
  for (let x = m.x - m.r; x <= m.x + m.r; x++) for (let z = m.z - m.r; z <= m.z + m.r; z++) for (let y = 0, top = wdMtH(m, x, z); y < top; y++) {
    if (!wdRockAt(x, y, z)) continue; const f = [];
    if (!wdRockAt(x, y + 1, z)) f.push('top'); if (y > 0 && !wdRockAt(x, y - 1, z)) f.push('bot'); if (!wdRockAt(x + 1, y, z)) f.push('px'); if (!wdRockAt(x - 1, y, z)) f.push('nx'); if (!wdRockAt(x, y, z + 1)) f.push('pz'); if (!wdRockAt(x, y, z - 1)) f.push('nz');
    if (!f.length) continue;
    if (wdVein(x, y, z)) wdCellBox(a, x, z, y, y + 1, .5, wdCell(wdRockLetter(x, y, z), 's'), f);
    else { const h = .88 + wdHash(x + y * 13, z - y * 7) * .24; wdBoxV(r, x - .5, y, z - .5, x + .5, y + 1, z + .5, [.5 * h, .35 * h, .23 * h], f.join(',')); }
  }
  for (const v of [WD.mtV[k], WD.mtR[k]]) if (v) gl.deleteBuffer(v.b);
  WD.mtV[k] = a.length ? wdVBO(g, a) : null; WD.mtR[k] = r.length ? wdVBO(g, r) : null; wdAtlasSync();
}
function wdFound(k) {                                     // ثبت کشف معدن
  const d = wdData(); d.mt = d.mt || []; if (k < 0 || d.mt.includes(k)) return false;
  d.mt.push(k); save(); return true;
}
function wdDig(x, y, z) {                                 // کندن یک خانه: از رگه حرف و از بقیه سنگ می‌دهد؛ جایش خالی می‌ماند
  const l = wdVein(x, y, z) ? wdRockLetter(x, y, z) : '', k = x + ',' + y + ',' + z, d = wdData(), i = W_MTS.indexOf(wdMtAt(x, z));
  WD.dug.add(k); (d.dug = d.dug || []).push(k);
  if (l) { const L = wdL(); L[l] = Math.min(99, (L[l] || 0) + 1); wdFound(i); } else wdGive(2, 1);
  save(); if (WD.gl) wdMtGeo(i);
  return l;
}
function wdMtCheck() {                                    // رسیدن به دهانهٔ حرف‌دار یعنی کشف معدن
  const p = WD.pl, k = W_MTS.findIndex(m => { const q = wdMtMouth(m, 1); return Math.hypot(p.x - q.x, p.z - q.z) < 8; });
  if (k >= 0 && wdFound(k)) { chime('big'); toast('⛰️ معدن دلِ کوه را پیدا کردی! سنگ‌های حرف‌دار را بکن و جلو برو'); }
}
const wdMtNearest = () => W_MTS.map(m => wdMtMouth(m, 1)).reduce((b, q) => Math.hypot(q.x - WD.pl.x, q.z - WD.pl.z) < Math.hypot(b.x - WD.pl.x, b.z - WD.pl.z) ? q : b);
