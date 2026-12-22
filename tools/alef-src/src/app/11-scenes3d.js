/* ============ دونده — صحنهٔ سه‌بعدی مکعبی (همان موتور WebGL شهر حروف) ============
   دوربین پشت دونده؛ جهان به‌سمت او می‌آید. سه مسیر در x = -2.6 / 0 / +2.6. جلو = -z.
   اگر WebGL نبود، همان صحنهٔ دوبعدی قدیمی (rnDraw2D) نشان داده می‌شود. */
const RN_LW = 2.6, RN_SEG = 64, RN_ZS = 2.3;                // RN_ZS: کشیدگی فاصله‌ها در صحنه؛ زمان‌بندی بازی همان است، ولی دویدن سریع‌تر حس می‌شود
const rnBox = (a, cx, y, cz, sx, sy, sz, col, f) => wdBoxV(a, cx - sx / 2, y, cz - sz / 2, cx + sx / 2, y + sy, cz + sz / 2, col, f);
function rn3Setup(cv) {
  RN.cv = cv; RN.g = null; RN.seg3 = null;
  try { RN.g = wdGLInit(cv); } catch (e) { RN.g = null; }
  if (RN.g) {
    const g = RN.g, gl = g.gl, wc = document.createElement('canvas'); wc.width = wc.height = 2; wc.getContext('2d').fillStyle = '#fff'; wc.getContext('2d').fillRect(0, 0, 2, 2);
    RN.tex = { block: wdTexCanvas(g, wdBlockTex(), true), white: wdTexCanvas(g, wc, false) }; RN.dyn = gl.createBuffer(); RN.pt = []; RN.lx = RN.lane;
    gl.bindTexture(gl.TEXTURE_2D, RN.tex.block); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    rn3Build();
  }
  rnSize();
}
function rn3Build() {                                     // یک تکهٔ تکرارشونده از مسیر و دور و بر (طول RN_SEG)
  const g = RN.g, a = [], c = [], S = RN_SEG, H = hash;
  const HW = 4.4;
  rnBox(a, 0, -.5, -S / 2, 200, .5, S, [.42, .78, .38], 'top');                                  // چمن
  for (let z = 0; z < S; z += 2) rnBox(a, 0, 0, -z - 1, HW * 2, .1, 2, z % 4 ? [.93, .86, .66] : [.86, .78, .58], 'top');   // مسیر شنی راه‌راه
  for (const sx of [-1, 1]) {
    rnBox(a, sx * (HW + .35), 0, -S / 2, .7, .45, S, [.62, .6, .58], 'top,px,nx');                // جدولِ سنگی
    for (let z = 1; z < S; z += 3) for (const lx of [-RN_LW / 2, RN_LW / 2]) if (sx > 0) rnBox(a, lx, .1, -z - .5, .14, .02, 1.4, [1, 1, 1], 'top');   // خط‌چین مسیرها
  }
  for (let z = 3; z < S; z += 8) for (const sx of [-1, 1]) {                                     // ستون‌های مشعل‌دار
    rnBox(a, sx * (HW + .35), .45, -z, .7, 2.1, .7, [.55, .52, .5]); rnBox(a, sx * (HW + .35), 2.55, -z, .95, .3, .95, [.4, .38, .4]); rnBox(a, sx * (HW + .35), 2.85, -z, .45, .55, .45, [1, .72, .2]);
  }
  for (let z = 1; z < S; z += 1.8) for (const sx of [-1, 1]) {                                    // درخت، بوته، سنگ، گل
    const h = H(z * 3.1 + sx * 9, 7 + sx), x = sx * (HW + 2 + h * 12), zz = -z - h * 1.5;
    if (h < .1) rnBox(a, x, 0, zz, 1.3, .8, 1.1, [.6, .6, .65]);
    else if (h < .28) { rnBox(a, x, 0, zz, 1.5, 1.1, 1.5, [.25, .6, .27]); rnBox(a, x, 1.1, zz, .9, .5, .9, [.3, .68, .3]); }
    else if (h < .4) { const col = [[1, .45, .55], [1, .85, .3], [.7, .55, 1]][(h * 100 | 0) % 3]; for (let k = 0; k < 3; k++) rnBox(a, x + k * .5 - .5, 0, zz + (k % 2) * .4, .28, .5 + k * .12, .28, col); }
    else {
      const th = 3 + h * 3, lc = h > .75 ? [.2, .55, .3] : [.3, .68, .34];
      rnBox(a, x, 0, zz, .7, th, .7, [.5, .36, .22]); rnBox(a, x, th - .4, zz, 3.4, 1.6, 3.4, lc); rnBox(a, x, th + 1.1, zz, 2.2, 1.3, 2.2, lc); rnBox(a, x, th + 2.2, zz, 1.1, .8, 1.1, [lc[0] * 1.1, lc[1] * 1.1, lc[2] * 1.1]);
    }
  }
  for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) {                                         // کوه‌های دور
    const x = sx * (46 + H(k, sx) * 30), z = -k * 16 - 8, w = 26 + H(k + 5, sx) * 12;
    for (let j = 0; j < 7; j++) { const hw = w / 2 - j * (w / 15); rnBox(a, x, j * 3.2, z, hw * 2, 3.2, hw * 2, j >= 5 ? [.95, .96, 1] : [.5 + j * .03, .46 + j * .03, .42 + j * .04]); }
  }
  for (let k = 0; k < 9; k++) {                                                                   // ابرها
    const x = (H(k, 1) - .5) * 110, z = -(k / 9) * S * 2 - H(k, 2) * 10, y = 24 + H(k, 3) * 10, w = 7 + H(k, 4) * 6;
    rnBox(c, x, y, z, w, 2, 4.5, [1, 1, 1], 'top,bot,px,nx,pz,nz'); rnBox(c, x + 1, y + 2, z, w * .6, 1.6, 3.4, [1, 1, 1]);
  }
  RN.seg3 = { s: wdVBO(g, a), c: wdVBO(g, c) };
}
function rn3Runner(a, fl, X, st) {                        // دونده: آدمک مکعبی، از پشت دیده می‌شود
  const { dead, run, lean } = st, t = RN.t * 15, bob = run ? Math.abs(Math.sin(t)) * .22 : 0, fw = run ? -.22 : 0, sk = dead ? [.78, .52, .36] : [.95, .78, .55], shirt = dead ? [.62, .32, .26] : [.18, .62, .42], pants = [.22, .32, .55];
  const ox = y => lean * .3 * y / 2.8, oz = y => fw * y / 2.8;
  rnBox(a, X, .01, 0, 1.1, .03, .8, [.05, .1, .05], 'top');                                       // سایه
  for (const sg of [-1, 1]) {
    const ph = t + (sg > 0 ? 0 : Math.PI), sw = run ? Math.sin(ph) * .85 : 0, lift = run ? Math.max(0, Math.cos(ph)) * .5 : 0;
    rnBox(a, X + sg * .24 + ox(1), .62 + lift * .5 + bob, sw * .55, .34, .62, .36, pants);
    rnBox(a, X + sg * .24 + ox(.5), .2 + lift + bob, sw, .3, .45, .32, sk);
    rnBox(a, X + sg * .24 + ox(.1), lift + bob, sw - .08, .36, .2, .5, [.95, .95, 1]);
    const as = run ? -Math.sin(ph) * .8 : 0;
    rnBox(a, X + sg * .62 + ox(1.7), 1.55 + bob, as * .6 + oz(1.7), .26, .6, .3, shirt);
    rnBox(a, X + sg * .62 + ox(1.4), 1.1 + bob + Math.max(0, -Math.sin(ph)) * .25, as + oz(1.4) - (run ? .25 : 0), .24, .5, .28, sk);
  }
  rnBox(a, X + ox(1.6), 1.2 + bob, oz(1.6), .95, 1.0, .5, shirt);                                       // بدن
  rnBox(a, X + ox(1.7), 1.35 + bob, .38 + oz(1.7), .66, .72, .3, [.95, .7, .2]);                            // کوله‌پشتی
  rnBox(a, X + ox(1.7), 1.62 + bob, .55 + oz(1.7), .5, .2, .08, [.8, .5, .1]);
  rnBox(a, X + ox(2.5), 2.2 + bob, oz(2.5), .74, .74, .74, [.17, .12, .08]);                            // سر (موی تیره)
  rnBox(a, X + ox(2.5) + .42, 2.22 + bob, oz(2.5), .08, .22, .2, sk); rnBox(a, X + ox(2.5) - .42, 2.22 + bob, oz(2.5), .08, .22, .2, sk);
  rnBox(a, X + ox(2.5), 2.1 + bob, -.2 + oz(2.5), .5, .15, .4, sk);
  if (dead) for (let i = 0; i < 9; i++) {
    const hh = .6 + .5 * Math.sin(RN.t * 12 + i * 1.7), fx = X + (i % 3 - 1) * .55 + Math.sin(RN.t * 7 + i) * .1, fz = (Math.floor(i / 3) - 1) * .4;
    rnBox(fl, fx, .1 + (i % 2) * .5, fz, .42, hh * 1.3, .42, [1, .35 + .2 * (i % 3) / 2, .08]); rnBox(fl, fx, .1 + (i % 2) * .5 + hh * 1.3, fz, .26, hh * .6, .26, [1, .85, .3]);
  }
}
function rn3Fx(kind, x, y, z) {                           // جرقه‌ها: gold = درست/سکه، fire = سوختن
  const n = kind === 'fire' ? 30 : 22, cols = kind === 'fire' ? [[1, .4, .1], [1, .8, .2], [.9, .2, .05]] : [[1, .85, .3], [1, 1, .7], [.5, 1, .6], [.6, .8, 1]];
  for (let i = 0; i < n; i++) RN.pt.push({ x: x + (Math.random() - .5) * 1.4, y: y + Math.random(), z: z + (Math.random() - .5), vx: (Math.random() - .5) * 5, vy: 2 + Math.random() * 5, vz: (Math.random() - .8) * 4, l: .8 + Math.random() * .5, c: pick(cols) });
}
function rn3Draw() {
  const g = RN.g, gl = g.gl, cv = RN.cv; if (!g || !RN.seg3 || !RN.W) return;
  const dt = RN.fdt || .016, ph = RN.phase, d = RN.dist, t = RN.t, I = [1, 1, 1], Z0 = [0, 0, 0];
  RN.lx += (RN.lane - RN.lx) * Math.min(1, dt * 11); const lean = Math.max(-1, Math.min(1, (RN.lane - RN.lx) * 1.6)), X = (RN.lx - 1) * RN_LW;
  const dead = ph === 'dying' || ph === 'dead', run = ph === 'run' || ph === 'bonus' || ph === 'idle';
  const shake = dead && ph === 'dying' ? (Math.random() - .5) * .25 : 0;
  const stp = run && !dead ? Math.sin(t * 15) : 0, eye = [X * .6 + shake + stp * .05, 3.7 + Math.abs(stp) * .12, 6.4], look = [X * .75, 1.7, -9];
  gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const vp = m4.mul(m4.persp(run && !dead ? 1.2 : 1.05, RN.W / RN.H, .1, 260), m4.look(eye, look));
  gl.uniformMatrix4fv(g.U.vp, false, new Float32Array(vp)); gl.uniform3fv(g.U.eye, eye); gl.uniform1f(g.U.fz, 1.25);
  const s = RN.seg3, BL = RN.tex.block, W = RN.tex.white, o = (d * RN_ZS) % RN_SEG;
  for (let k = 0; k < 4; k++) wdDrawV(g, s.s, BL, [0, 0, o - k * RN_SEG], I, I);
  const co = (d * .3) % (RN_SEG * 2); for (let k = 0; k < 3; k++) wdDrawV(g, s.c, BL, [0, 0, co - k * RN_SEG * 2], I, I, .12);
  const dyn = a => { if (!a.length) return null; gl.bindBuffer(gl.ARRAY_BUFFER, RN.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); return { b: RN.dyn, n: a.length / 8 }; };
  { const a = [], fl = []; rn3Runner(a, fl, X, { dead, run: run && !dead, lean }); const v = dyn(a); if (v) wdDrawV(g, v, W, Z0, I, I); const f = dyn(fl); if (f) wdDrawV(g, f, W, Z0, I, I, .35); }
  const q = RN.q;
  if (q && ph !== 'bonus' && q.z <= q.zv && q.z < 120) {                                           // دیوار آتش در هر سه مسیر
    const a = [], fl = [], z = -q.z * RN_ZS, rise = Math.max(0, Math.min(1, (q.zv - q.z) / 5));
    for (let l = 0; l < 3; l++) {
      if (q.over === 'ok' && l === q.o.correct) continue; const x = (l - 1) * RN_LW;
      rnBox(a, x, 0, z, RN_LW * .96, 1.1 * rise, 1, [.45, .33, .22]); rnBox(a, x, 1.1 * rise, z, RN_LW * .98, .25 * rise, 1.1, [.58, .42, .26]);
      for (let i = 0; i < 6; i++) {
        const hh = (1.5 + 1.3 * Math.abs(Math.sin(t * 8 + i * 1.7 + l * 2.3))) * rise, fx = x + (i - 2.5) * .4;
        rnBox(fl, fx, 1.3 * rise, z, .38, hh, .5, [1, .38, .08]); rnBox(fl, fx, 1.3 * rise + hh, z, .24, hh * .45, .34, [1, .85, .3]);
      }
    }
    const v = dyn(a); if (v) wdDrawV(g, v, BL, Z0, I, I); const f = dyn(fl); if (f) wdDrawV(g, f, W, Z0, I, I, .4);
  }
  if (RN.bonus && ph === 'bonus') {                                                                 // سکه‌ها
    const a = []; RN.bonus.coins.forEach(cn => { const sp = .15 + .85 * Math.abs(Math.cos(t * 5 + cn.l)), x = (cn.l - 1) * RN_LW; rnBox(a, x, .5 + Math.sin(t * 4 + cn.z) * .12, -cn.z * RN_ZS, 1.1 * sp, 1.1, .22, [1, .8, .25]); rnBox(a, x, .75, -cn.z * RN_ZS + .12, .5 * sp, .5, .08, [1, .95, .6]); });
    const v = dyn(a); if (v) wdDrawV(g, v, W, Z0, I, I, .05);
  }
  if (run && !dead) {                                                                               // خطوط سرعت و گرد و خاک پشت پا
    RN.sl = RN.sl || []; while (RN.sl.length < 26) RN.sl.push({ x: (Math.random() - .5) * 20, y: .2 + Math.random() * 5, z: -Math.random() * 60 });
    const sp = RN_SPEED * RN_ZS * (ph === 'idle' ? .3 : 1) * 2, a = [];
    RN.sl.forEach(l => { l.z += sp * dt; if (l.z > 8) { l.z = -50 - Math.random() * 15; l.x = (Math.random() - .5) * 22; l.y = .2 + Math.random() * 5; } if (Math.abs(l.x - X) > 1.6 || l.y > 2.6) rnBox(a, l.x, l.y, l.z, .05, .05, 3.2 + sp * .12, [1, 1, 1]); });
    const v = dyn(a); if (v) wdDrawV(g, v, W, Z0, I, I, .3);
    RN.dustT = (RN.dustT || 0) - dt; if (RN.dustT <= 0) { RN.dustT = .07; RN.pt.push({ x: X + (Math.random() - .5) * .8, y: .1, z: .5, vx: (Math.random() - .5) * 1.5, vy: .8 + Math.random(), vz: 6 + Math.random() * 3, l: .45, c: [.85, .76, .55] }); }
  }
  if (RN.pt.length) {                                                                               // ذرات
    const a = []; RN.pt = RN.pt.filter(p => (p.l -= dt) > 0); RN.pt.forEach(p => { p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(0, p.y + p.vy * dt); p.z += p.vz * dt; rnBox(a, p.x, p.y, p.z, .22, .22, .22, p.c); });
    const v = dyn(a); if (v) wdDrawV(g, v, W, Z0, I, I, .4);
  }
}

/* ============ نمای سه‌بعدی باغ: همهٔ سوره‌ها در یک باغ بزرگ ============
   هر سوره یک کرت با تابلوی نام؛ هر آیه یک گیاه مکعبی (مرحله ۰ تا ۵). آیهٔ اول با ستون طلایی و آیهٔ آخر با پرچم قرمز مشخص است
   و شمارهٔ آیه روی هر گیاه (وقتی زوم کافی است) نوشته می‌شود. صحنهٔ ثابت یک‌بار ساخته می‌شود تا روی گوشی سنگین نباشد.
   کشیدن = حرکت در باغ، دو انگشت = زوم و چرخش. با لمس گیاه برگهٔ آیه باز می‌شود. */
const G3 = { loop: false, g: null, cv: null, ov: null, yaw: .35, pit: .78, D: 30, tx: 0, tz: 0, t: 0, last: 0, idle: 0, ptr: new Map(), W: 0, H: 0, vp: null, eye: [0, 0, 0], fly: null, plots: [], pl: [], ext: 60 };
const g3Hsl = (h, s, l) => { h /= 360; const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
const g3Box = (a, cx, y, cz, sx, sy, sz, col, f) => wdBoxV(a, cx - sx / 2, y, cz - sz / 2, cx + sx / 2, y + sy, cz + sz / 2, col, f);
const G3_SP = 2.7, G3_NB = 'top,px,nx,pz,nz';
function g3Layout() {                                       // کرت‌ها ردیف‌به‌ردیف، از راست به چپ
  const items = PATH.map(sid => {
    const n = byId[sid].v.length, cols = Math.min(n, Math.max(3, Math.ceil(Math.sqrt(n * 1.5)))), rows = Math.ceil(n / cols);
    return { sid, n, cols, rows, w: cols * G3_SP + 3.6, d: rows * G3_SP + 3.6 };
  });
  const area = items.reduce((s, q) => s + (q.w + 5) * (q.d + 6), 0), maxW = Math.max(60, Math.sqrt(area) * 1.25);
  let x = 0, z = 0, rowH = 0; const rowsArr = [[]];
  items.forEach(q => { if (x + q.w > maxW && rowsArr[rowsArr.length - 1].length) { z += rowH + 7; x = 0; rowH = 0; rowsArr.push([]); } q.rx = x; q.rz = z; x += q.w + 5; rowH = Math.max(rowH, q.d); rowsArr[rowsArr.length - 1].push(q); });
  const tw = Math.max(...rowsArr.map(r => r.reduce((s, q) => s + q.w + 5, -5))), th = z + rowH;
  items.forEach(q => { q.cx = tw / 2 - (q.rx + q.w / 2); q.cz = q.rz + q.d / 2 - th / 2; });          // سمت راستِ صفحه = ابتدای ترتیب
  return { items, tw, th };
}
function g3Plant(a, p, s, due) {                            // گیاه مکعبی ثابت؛ مرحله ۰ فقط پشتهٔ خاک است
  const x = p.x, z = p.z, hue = hueOf(p.s), ht = [0, .55, .95, 1.35, 1.7, 1.85][s], drop = due ? .28 : 0;
  const stem = due ? [.55, .62, .25] : [.2, .6, .3], leaf = due ? [.6, .66, .26] : [.3, .72, .38], bx = h => drop * h * h * .5;
  const seg = s > 2 ? 3 : 2; for (let i = 0; i < seg; i++) { const y0 = ht * i / seg; g3Box(a, x + bx(y0), .34 + y0, z, .16, ht / seg + .01, .16, stem, G3_NB); }
  const L = (y, dx, dz, w, d) => g3Box(a, x + dx + bx(y), .34 + y, z + dz, w, .1, d, leaf, G3_NB);
  L(ht * .6, -.28, 0, .45, .22); L(ht * .6, .28, 0, .45, .22); if (s >= 2) { L(ht * .35, 0, -.3, .22, .45); L(ht * .35, 0, .3, .22, .45); } if (s >= 3) { L(ht * .8, -.4, .1, .6, .26); L(ht * .8, .4, -.1, .6, .26); }
  const top = .34 + ht, tx = x + bx(ht);
  if (s === 4) { g3Box(a, tx, top - .05, z, .4, .34, .4, [.25, .62, .3], G3_NB); g3Box(a, tx, top + .22, z, .36, .4, .36, g3Hsl(hue, .7, .5), G3_NB); }
  if (s >= 5) {
    const pc = g3Hsl(hue, .8, .63), pd = g3Hsl(hue, .7, .5); g3Box(a, tx, top, z, .34, .34, .34, [1, .83, .36], G3_NB);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((d, i) => g3Box(a, tx + d[0] * .4, top - .04, z + d[1] * .4, .42, .12, .42, i % 2 ? pc : pd, G3_NB));
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(d => g3Box(a, tx + d[0] * .32, top + .02, z + d[1] * .32, .3, .1, .3, pc, G3_NB));
  }
  return { tx, top };
}
function g3Setup(cv) {
  G3.cv = cv; G3.g = null; try { G3.g = wdGLInit(cv); } catch (e) { G3.g = null; } if (!G3.g) return false;
  const g = G3.g, gl = g.gl, wc = document.createElement('canvas'); wc.width = wc.height = 2; wc.getContext('2d').fillStyle = '#fff'; wc.getContext('2d').fillRect(0, 0, 2, 2);
  G3.tex = { block: wdTexCanvas(g, wdBlockTex(), true), white: wdTexCanvas(g, wc, false) }; G3.dyn = gl.createBuffer();
  gl.bindTexture(gl.TEXTURE_2D, G3.tex.block); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const LY = g3Layout(), a = [], dyn = []; G3.plots = []; G3.pl = []; G3.mark = []; G3.ext = Math.max(LY.tw, LY.th) / 2 + 30; const E = G3.ext;
  g3Box(a, 0, -.6, 0, E * 6, .6, E * 6, [.42, .78, .38], 'top');
  for (let zz = -LY.th / 2 - 5; zz < LY.th / 2 + 8; zz += 3) g3Box(a, 0, 0, zz, LY.tw + 40, .04, 1, [.85, .78, .58], 'top');   // نمای راه‌های شنی (حاشیه)
  LY.items.forEach(q => {
    const sid = q.sid, hw = q.w / 2 - 1, hd = q.d / 2 - 1, st = surahStats(sid);
    g3Box(a, q.cx, 0, q.cz, hw * 2 + 1.2, .22, hd * 2 + 1.2, [.62, .44, .26], 'top,px,nx,pz,nz'); g3Box(a, q.cx, .22, q.cz, hw * 2, .06, hd * 2, [.5, .34, .2], 'top');
    for (let x = -hw - .6; x <= hw + .7; x += 1.5) for (const z of [-hd - .6, hd + .6]) g3Box(a, q.cx + x, .22, q.cz + z, .2, 1, .2, [.72, .52, .3], G3_NB);
    for (let z = -hd - .6 + 1.5; z < hd + .6; z += 1.5) for (const x of [-hw - .6, hw + .6]) g3Box(a, q.cx + x, .22, q.cz + z, .2, 1, .2, [.72, .52, .3], G3_NB);
    for (const z of [-hd - .6, hd + .6]) g3Box(a, q.cx, .72, q.cz + z, hw * 2 + 1.4, .14, .1, [.78, .58, .34], G3_NB);
    for (const x of [-hw - .6, hw + .6]) g3Box(a, q.cx + x, .72, q.cz, .1, .14, hd * 2 + 1.4, [.78, .58, .34], G3_NB);
    const inRowLast = q.n - q.cols * (q.rows - 1);
    for (let i = 0; i < q.n; i++) {
      const r = Math.floor(i / q.cols), c = i % q.cols, inRow = r < q.rows - 1 ? q.cols : inRowLast, ay = i + 1;
      const p = { s: sid, a: ay, x: q.cx + ((inRow - 1) / 2 - c) * G3_SP, z: q.cz + (r - (q.rows - 1) / 2) * G3_SP };   // ردیف از راست به چپ
      const s = stageOf(sid, ay), due = isDue(sid, ay); g3Box(a, p.x, .28, p.z, 1.5, .16, 1.5, s ? [.45, .3, .18] : [.78, .7, .6]);
      let top = .5; if (s) { const m = g3Plant(a, p, s, due); p.tx = m.tx; top = m.top; }
      p.top = top; G3.pl.push(p);
      const x0 = P().ay[key(sid, ay)];
      if (s && (due || (x0 && x0.t === today()))) G3.mark.push({ x: p.tx, y: top + .6, z: p.z, kind: due ? 'due' : 'new', ph: ay });
      if (ay === 1) { g3Box(a, p.x + .95, .28, p.z - .95, .22, 2.2, .22, [.72, .52, .3]); g3Box(a, p.x + .95, 2.5, p.z - .95, .6, .6, .6, [1, .84, .28]); G3.mark.push({ x: p.x + .95, y: 2.5, z: p.z - .95, kind: 'star', ph: 0 }); }
      if (ay === q.n) { g3Box(a, p.x - .95, .28, p.z - .95, .16, 2.8, .16, [.9, .9, .92]); g3Box(a, p.x - .95 - .5, 2.1, p.z - .95, 1, .7, .08, [.86, .2, .22]); g3Box(a, p.x - .95 - .5, 2.1, p.z - .95, .5, .35, .09, [1, 1, 1]); }
    }
    G3.plots.push({ sid, x: q.cx, z: q.cz, hd, hw, n: q.n, l: st.l, due: st.due });
  });
  for (let k = 0; k < 90; k++) {                                                              // درخت و بوته و سنگ دور باغ
    const an = rnd(7, 500 + k) * 6.283, u = rnd(7, 600 + k), h = rnd(7, 700 + k), rx = LY.tw / 2 + 8 + u * 28, rz = LY.th / 2 + 8 + u * 28, x = Math.cos(an) * rx, z = Math.sin(an) * rz;
    if (h < .5) { const th = 3 + h * 6; g3Box(a, x, 0, z, .8, th, .8, [.5, .36, .22]); g3Box(a, x, th - .5, z, 3.6, 1.8, 3.6, [.28, .66, .34]); g3Box(a, x, th + 1.2, z, 2.4, 1.4, 2.4, [.34, .72, .38]); g3Box(a, x, th + 2.4, z, 1.2, .9, 1.2, [.4, .78, .42]); }
    else if (h < .75) { g3Box(a, x, 0, z, 1.8, 1.2, 1.8, [.25, .6, .27]); g3Box(a, x, 1.2, z, 1.1, .6, 1.1, [.3, .68, .3]); } else g3Box(a, x, 0, z, 1.6, .9, 1.4, [.62, .62, .66]);
  }
  for (let k = 0; k < 6; k++) { const an = k / 6 * 6.283, x = Math.cos(an) * (E + 70), z = Math.sin(an) * (E + 70), w = 70 + (k % 3) * 14; for (let j = 0; j < 7; j++) { const h2 = w / 2 - j * w / 15; g3Box(a, x, j * 6, z, h2 * 2, 6, h2 * 2, j >= 5 ? [.95, .96, 1] : [.5 + j * .03, .6 + j * .03, .5 + j * .03]); } }
  const c = []; for (let k = 0; k < 14; k++) { const x = (rnd(9, 900 + k) - .5) * E * 4, z = (rnd(9, 920 + k) - .5) * E * 4, y = 45 + rnd(9, 940 + k) * 14; g3Box(c, x, y, z, 18, 3, 8, [1, 1, 1], 'top,bot,px,nx,pz,nz'); g3Box(c, x + 3, y + 3, z, 10, 2.4, 5, [1, 1, 1]); }
  G3.stat = wdVBO(g, a); G3.clouds = wdVBO(g, c); G3.cx = [-E * 2, E * 2];
  const cur = G3.plots.find(q => q.sid === P().cur) || G3.plots[0]; G3.tx = cur.x; G3.tz = cur.z; G3.D = Math.max(22, Math.max(cur.hw, cur.hd) * 3.1 + 8);
  g3Resize(); return true;
}
function g3Resize() {
  const st = $('#g3Stage'); if (!st || !G3.cv) return; const dpr = Math.min(2, window.devicePixelRatio || 1);
  G3.W = st.clientWidth; G3.H = st.clientHeight; G3.cv.width = G3.W * dpr; G3.cv.height = G3.H * dpr;
  if (G3.ov) { G3.ov.width = G3.W * dpr; G3.ov.height = G3.H * dpr; G3.dpr = dpr; }
}
const g3Proj = (x, y, z) => { const vp = G3.vp, o = [0, 1, 2, 3].map(i => vp[i] * x + vp[4 + i] * y + vp[8 + i] * z + vp[12 + i]); if (o[3] <= .1) return null; return { x: (o[0] / o[3] * .5 + .5) * G3.W, y: (1 - (o[1] / o[3] * .5 + .5)) * G3.H, w: o[3] }; };
function g3Labels() {                                       // شمارهٔ آیه روی گیاه‌ها و نام سوره‌ها
  const c = G3.ov, ctx = c.getContext('2d'), dpr = G3.dpr || 1, W = G3.W, H = G3.H; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const ff = getComputedStyle(document.body).fontFamily, pxu = (H / 2) / Math.tan(.425), sp = G3_SP * pxu;
  if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h, r) {   // مرورگرهای قدیمی
    r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };
  const pill = (txt, x, y, bg, fg, fs, bd) => { ctx.font = `800 ${fs}px ${ff}`; const w = ctx.measureText(txt).width + fs * .9, h = fs * 1.5; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); if (bd) { ctx.strokeStyle = bd; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 1); };
  G3.plots.forEach(q => {
    const pr = g3Proj(q.x, 3.2, q.z - q.hd - 1.4); if (!pr || pr.x < -120 || pr.x > W + 120 || pr.y < -30 || pr.y > H + 30) return;
    const scale = pxu / pr.w, fs = Math.max(10, Math.min(17, scale * 1.4)); pill(`${byId[q.sid].fa}${q.l ? ` · ${fa(q.l)}/${fa(q.n)}` : ''}`, pr.x, pr.y, q.l === q.n ? '#ffd23c' : 'rgba(255,255,255,.92)', '#2b2b2b', fs, 'rgba(0,0,0,.15)');
  });
  G3.pl.forEach(p => {
    const pr = g3Proj(p.x, .3, p.z + .95); if (!pr || pr.x < -20 || pr.x > W + 20 || pr.y < -20 || pr.y > H + 20) return;
    const spacing = sp / pr.w, lrn = stageOf(p.s, p.a) > 0, last = p.a === byId[p.s].v.length; if (spacing < (lrn ? 15 : 30)) return;
    const fs = Math.max(9, Math.min(15, spacing * .34)), txt = (p.a === 1 ? '★ ' : '') + fa(p.a) + (last ? ' 🏁' : '');
    pill(txt, pr.x, pr.y + fs * .5, p.a === 1 ? '#ffd23c' : lrn ? '#ffffff' : 'rgba(255,255,255,.55)', lrn ? '#1f6f4a' : '#7a7a7a', fs, lrn ? 'rgba(47,158,107,.5)' : null);
  });
}
function g3Draw(dt) {
  const g = G3.g, gl = g.gl, cv = G3.cv; if (!g || !G3.W) return;
  G3.t += dt; if (G3.fly) { const f = G3.fly, k = Math.min(1, dt * 4); G3.tx += (f.x - G3.tx) * k; G3.tz += (f.z - G3.tz) * k; G3.D += (f.D - G3.D) * k; if (Math.hypot(f.x - G3.tx, f.z - G3.tz) < .05 && Math.abs(f.D - G3.D) < .1) G3.fly = null; }
  const E = G3.ext; G3.tx = Math.max(-E, Math.min(E, G3.tx)); G3.tz = Math.max(-E, Math.min(E, G3.tz)); G3.D = Math.max(9, Math.min(E * 2.4, G3.D));
  const cp = Math.cos(G3.pit), r = G3.D, eye = [G3.tx + Math.sin(G3.yaw) * cp * r, 1.2 + Math.sin(G3.pit) * r, G3.tz + Math.cos(G3.yaw) * cp * r]; G3.eye = eye;
  gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const vp = m4.mul(m4.persp(.85, G3.W / G3.H, .5, 900), m4.look(eye, [G3.tx, 1.2, G3.tz])); G3.vp = vp;
  gl.uniformMatrix4fv(g.U.vp, false, new Float32Array(vp)); gl.uniform3fv(g.U.eye, eye); gl.uniform1f(g.U.fz, 2 + r / 18);
  const I = [1, 1, 1], Z0 = [0, 0, 0], BL = G3.tex.block, W = G3.tex.white;
  wdDrawV(g, G3.stat, BL, Z0, I, I); wdDrawV(g, G3.clouds, BL, [(G3.t * 1.5) % 400 - 200, 0, 0], I, I, .12);
  const a = [], b = [], up = arr => { if (!arr.length) return null; gl.bindBuffer(gl.ARRAY_BUFFER, G3.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); return { b: G3.dyn, n: arr.length / 8 }; };
  G3.mark.forEach(m => {                                                                      // قطره‌های آب، ستارهٔ امروز، فانوس آیهٔ اول
    if (Math.hypot(m.x - G3.tx, m.z - G3.tz) > 90 + r) return;
    if (m.kind === 'due') { const y = m.y + Math.sin(G3.t * 3 + m.ph) * .12; g3Box(b, m.x, y, m.z, .26, .26, .26, [.35, .7, 1]); g3Box(b, m.x, y + .26, m.z, .14, .16, .14, [.5, .8, 1]); }
    else if (m.kind === 'new') { const y = m.y + Math.sin(G3.t * 2.4 + m.ph) * .1, w = .24 + .1 * Math.abs(Math.sin(G3.t * 3)); g3Box(b, m.x, y, m.z, w, .24, w, [1, .85, .3]); }
    else { const w = .5 + .15 * Math.sin(G3.t * 3); g3Box(a, m.x, m.y + .7, m.z, w, w, w, [1, .95, .5]); }
  });
  for (let k = 0; k < 6; k++) { const q = G3.plots[(k * 7) % G3.plots.length], an = G3.t * (.5 + k * .13) + k * 1.7, bx = q.x + Math.cos(an) * q.hw * .8, bz = q.z + Math.sin(an * 1.1) * q.hd * .8, by = 1.8 + Math.sin(G3.t * 2 + k) * .4, fl = Math.abs(Math.sin(G3.t * 14 + k)) * .22 + .05, col = g3Hsl(hueOf(q.sid) + k * 40, .9, .6); g3Box(a, bx - fl / 2 - .04, by, bz, fl, .05, .22, col); g3Box(a, bx + fl / 2 + .04, by, bz, fl, .05, .22, col); g3Box(a, bx, by, bz, .06, .06, .3, [.2, .15, .1]); }
  let v = up(b); if (v) wdDrawV(g, v, W, Z0, I, I, .45); v = up(a); if (v) wdDrawV(g, v, W, Z0, I, I, .3);
  g3Labels();
}
function g3Pick(cx, cy) {
  const st = $('#g3Stage').getBoundingClientRect(), pxu = (G3.H / 2) / Math.tan(.425); let best = null, bd = 1e9;
  for (const p of G3.pl) { const pr = g3Proj(p.tx || p.x, p.top * .6 + .3, p.z); if (!pr) continue; const sc = pxu / pr.w, d = Math.hypot(st.left + pr.x - cx, st.top + pr.y - cy), lim = Math.max(14, Math.min(40, G3_SP * sc * .5)); if (d < lim && d < bd) { bd = d; best = p; } }
  return best;
}
function g3Fly(sid) { const q = G3.plots.find(p => p.sid === sid); if (q) G3.fly = { x: q.x, z: q.z, D: Math.max(22, Math.max(q.hw, q.hd) * 3.1 + 8) }; document.querySelectorAll('.g3-chips button').forEach(b => b.classList.toggle('on', +b.dataset.s === sid)); }
function g3Frame(now) {
  if (R().name !== 'g3') { G3.loop = false; return; }
  const cv = $('#g3cv'); if (!cv) { G3.loop = false; return; }
  const dt = Math.min(.05, (now - (G3.last || now)) / 1000); G3.last = now; if (G3.g && G3.cv === cv) g3Draw(dt); requestAnimationFrame(g3Frame);
}
VIEW.g3 = ([id]) => {
  const p = P(), t = totals(), ids = PATH, cur = p.cur;
  return `<div class="stack"><div class="row" style="gap:8px"><button class="btn ghost small" style="flex:none" data-act="go" data-to="garden" aria-label="بازگشت">→</button><h1 style="margin:0;flex:1">باغ سه‌بعدی</h1></div>
    <div class="g3-chips">${ids.map(s => `<button class="${s === (+id || cur) ? 'on' : ''}" data-act="g3Fly" data-s="${s}" data-learned="${surahStats(s).l ? 1 : 0}">${byId[s].fa}</button>`).join('')}</div>
    <div class="g3-stage" id="g3Stage"><canvas id="g3cv" aria-label="باغ سه‌بعدی همهٔ سوره‌ها"></canvas><canvas id="g3ov" class="g3-ov"></canvas>
      <div class="g3-btns"><button data-act="g3Cam" data-k="in" aria-label="نزدیک">＋</button><button data-act="g3Cam" data-k="out" aria-label="دور">－</button><button data-act="g3Cam" data-k="l" aria-label="چرخش">↺</button><button data-act="g3Cam" data-k="r" aria-label="چرخش">↻</button><button data-act="g3Cam" data-k="tilt" aria-label="زاویه">👁</button><button data-act="g3Cam" data-k="all" aria-label="همهٔ باغ">🗺️</button></div></div>
    <p class="muted" style="text-align:center;margin:0">بکش تا در باغ بگردی · دو انگشت: بزرگ‌نمایی و چرخش · گیاه را لمس کن تا آیه باز شود<br>★ ستون طلایی = آیهٔ اول · 🏁 پرچم = آخرین آیه · 💧 تشنه · ✨ امروز کاشته شد</p>
    <div class="card stat-grid"><div><b>${fa(t.l)}</b><span>آیهٔ کاشته‌شده</span></div><div><b>${fa(t.bloom)}</b><span>گل شکفته</span></div><div><b>${fa(t.due)}</b><span>تشنهٔ آب 💧</span></div></div></div>`;
};
VIEW.g3_after = ([id]) => {
  const st = $('#g3Stage'); if (!st) return; G3.ov = $('#g3ov');
  if (!g3Setup($('#g3cv'))) { st.innerHTML = '<p class="muted" style="padding:20px;text-align:center">دستگاهت از نمای سه‌بعدی پشتیبانی نمی‌کند؛ «باغ من» را ببین 🌳</p>'; return; }
  if (+id && byId[+id]) g3Fly(+id), G3.fly && (G3.tx = G3.fly.x, G3.tz = G3.fly.z, G3.D = G3.fly.D, G3.fly = null);
  G3.t = 0; G3.ptr.clear(); G3.last = 0; if (!G3.loop) { G3.loop = true; requestAnimationFrame(g3Frame); }
  const sc = () => 2 * Math.tan(.425) * G3.D / G3.H;
  st.onpointerdown = e => { st.setPointerCapture(e.pointerId); G3.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mv: 0 }); G3.fly = null; };
  st.onpointermove = e => {
    const q = G3.ptr.get(e.pointerId); if (!q) return;
    if (G3.ptr.size === 2) {
      const o = [...G3.ptr.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(q.x - o.x, q.y - o.y), a0 = Math.atan2(q.y - o.y, q.x - o.x); q.x = e.clientX; q.y = e.clientY;
      const d1 = Math.hypot(q.x - o.x, q.y - o.y), a1 = Math.atan2(q.y - o.y, q.x - o.x); G3.D *= d0 / Math.max(10, d1); G3.yaw += (a1 - a0); q.mv = 99; return;
    }
    const dx = e.clientX - q.x, dy = e.clientY - q.y, s = sc(), cy = Math.cos(G3.yaw), sy = Math.sin(G3.yaw); q.mv += Math.abs(dx) + Math.abs(dy);
    G3.tx += -(cy * dx) * s + (-sy) * dy * s; G3.tz += (sy * dx) * s + (-cy) * dy * s; q.x = e.clientX; q.y = e.clientY;
  };
  const end = e => { const q = G3.ptr.get(e.pointerId); G3.ptr.delete(e.pointerId); if (q && e.type === 'pointerup' && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 8 && q.mv < 12 && G3.ptr.size === 0) { const p = g3Pick(e.clientX, e.clientY); if (p) sheet(p.s, p.a); } };
  st.onpointerup = end; st.onpointercancel = end; st.onwheel = e => { e.preventDefault(); G3.D *= 1 + Math.sign(e.deltaY) * .1; };
};
window.addEventListener('resize', () => { if (R().name === 'g3') g3Resize(); });

