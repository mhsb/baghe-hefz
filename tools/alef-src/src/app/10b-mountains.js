/* ============ کوه‌های معدن ============
   هر کوه هرمی از مکعب‌های حرف‌دار است. حرف هر خانه از روی مختصاتش حساب می‌شود (ذخیره لازم ندارد)؛
   فقط خانه‌های کنده‌شده در P().wd.dug می‌مانند و دیگر پر نمی‌شوند، پس می‌شود داخل کوه تونل زد.
   همه بیرون از محدودهٔ دنیای قدیم (±۷۶) هستند تا روی برج‌ها و بلوک‌های ذخیره‌شده نیفتند. */
const W_MTS = [{ x: -104, z: -24, r: 10 }, { x: 18, z: -108, r: 11 }, { x: -36, z: 112, r: 10 }, { x: 112, z: 58, r: 10 }, { x: 108, z: -100, r: 9 }];
const W_MT_LETTERS = 'ااااااااااللللللليييييوووووممممنننننرررهههبببففككتتععددسسذذققححججةةششصصخخءءثثططززضضئئغغظؤ';   // به نسبت تکرار در سوره‌ها
const wdMtAt = (x, z, pad = 0) => W_MTS.find(m => Math.abs(x - m.x) <= m.r + pad && Math.abs(z - m.z) <= m.r + pad);
function wdRockAt(x, y, z) {                              // آیا این خانه هنوز سنگِ کوه است؟
  if (y < 0) return false; const m = wdMtAt(x, z); if (!m || Math.max(Math.abs(x - m.x), Math.abs(z - m.z)) > m.r - y) return false;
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
  const g = WD.gl, gl = g.gl, m = W_MTS[k], a = [];
  for (let y = 0; y <= m.r; y++) for (let x = m.x - m.r + y; x <= m.x + m.r - y; x++) for (let z = m.z - m.r + y; z <= m.z + m.r - y; z++) {
    if (!wdRockAt(x, y, z)) continue; const f = [];
    if (!wdRockAt(x, y + 1, z)) f.push('top'); if (y > 0 && !wdRockAt(x, y - 1, z)) f.push('bot'); if (!wdRockAt(x + 1, y, z)) f.push('px'); if (!wdRockAt(x - 1, y, z)) f.push('nx'); if (!wdRockAt(x, y, z + 1)) f.push('pz'); if (!wdRockAt(x, y, z - 1)) f.push('nz');
    if (f.length) wdCellBox(a, x, z, y, y + 1, .5, wdCell(wdRockLetter(x, y, z), 's'), f);
  }
  if (WD.mtV[k]) gl.deleteBuffer(WD.mtV[k].b);
  WD.mtV[k] = a.length ? wdVBO(g, a) : null; wdAtlasSync();
}
function wdDig(x, y, z) {                                 // کندن یک سنگ: حرف به کوله می‌رود و جایش خالی می‌ماند
  const l = wdRockLetter(x, y, z), k = x + ',' + y + ',' + z, d = wdData(), L = wdL();
  WD.dug.add(k); (d.dug = d.dug || []).push(k); L[l] = Math.min(99, (L[l] || 0) + 1); save();
  if (WD.gl) wdMtGeo(W_MTS.indexOf(wdMtAt(x, z)));
  return l;
}
function wdMtCheck() {                                    // نزدیک‌شدن به کوهِ تازه یعنی کشف معدن
  const p = WD.pl, k = W_MTS.findIndex(m => Math.abs(p.x - m.x) < m.r + 4 && Math.abs(p.z - m.z) < m.r + 4); if (k < 0) return;
  const d = wdData(); d.mt = d.mt || []; if (d.mt.includes(k)) return;
  d.mt.push(k); save(); chime('big'); toast('⛰️ معدن کوهستان را پیدا کردی! سنگ‌ها را بکن؛ پشتشان حرف‌های تازه است');
}
const wdMtNearest = () => W_MTS.reduce((b, m) => Math.hypot(m.x - WD.pl.x, m.z - WD.pl.z) < Math.hypot(b.x - WD.pl.x, b.z - WD.pl.z) ? m : b);
