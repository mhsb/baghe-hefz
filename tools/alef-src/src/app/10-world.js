/* ============ شهر حروف — دنیای سه‌بعدی مکعبی با دید اول‌شخص ============
   موتور کوچکِ WebGL خودمان (بدون هیچ کتابخانه، پس آفلاین و روی file:// هم کار می‌کند).
   همه‌چیز از مکعب ساخته می‌شود: زمین، درخت، میز و برج. هر طبقهٔ برج یک جعبهٔ ۱۰×۱۰ است (بسم‌الله ارتفاع ۲، آیه‌ها ۳)
   که آیه با خط مصحف روی چهار دیوارش حک شده. بافت دیوار فقط برای طبقه‌های نزدیک ساخته می‌شود تا حافظه پر نشود.
   ذخیره: P().wd = { b: [{ s: سوره, x, y: مرکز روی زمین, n: شمار آیه‌های ساخته‌شده }] } — طبقهٔ صفر همان بسم‌الله است. */
const W_LIM = 150, W_BW = 10, W_GAP = 20, EYE = 1.6, PR = .35;
const W_PLAZA = { x: 0, y: 0 }, W_MINE = { x: 46, y: 0 };
const WD = { loop: false, cv: null, W: 0, H: 0, gl: null, pl: { x: 2, z: 5, h: 0, vy: 0, yaw: .38, pit: -.05, mv: 0 }, keys: {}, ptr: new Map(), mvec: { x: 0, y: 0 }, jump: false,
  t: 0, last: 0, parts: [], anim: null, cine: null, ret: 0, tb: null, near: null, tip: 0, floors: new Map(), ores: [], loose: [], bmap: new Map(), cols: new Map(), blkV: null, sel: 1, rm: new Set(), treeHp: {}, dug: new Set(), mtV: [], mtR: [], rockHp: {}, placeC: null, chain: [], blocks: [], swing: 0, bag: false, lex: null, aim: null, oreDirty: true, atlas: null, shake: 0, eye: null, look: null, trunks: new Set(), stat: null, fontOK: false, tex: {}, lodT: 0 };

const wdData = () => { const p = P(); if (!p.wd) p.wd = { b: [] }; return p.wd; };
const wdB = s => wdData().b.find(b => b.s === s);
const wdFH = i => i === 0 ? 2 : 3;
const wdBase = (b, i) => { let h = 0; for (let j = i + 1; j <= b.n; j++) h += wdFH(j); return h; };      // آیهٔ تازه همیشه پایین است؛ بسم‌الله بالای برج
const wdTotalH = b => wdBase(b, 0) + wdFH(0);
const wdTables = () => [{ k: 'plaza', x: W_PLAZA.x, y: W_PLAZA.y }, { k: 'work', x: -6, y: 2 }, ...wdData().b.map(b => ({ k: 'bt', s: b.s, x: b.x + 8, y: b.y + 8 }))];

function wdSpot(s) {                                   // نزدیک‌ترین جای خالی که از همهٔ برج‌ها دست‌کم ۲۰ واحد (مرکز تا مرکز) دور باشد
  const bs = wdData().b;
  for (let r = 22; r <= 200; r += 3) for (let k = 0, n = Math.max(18, Math.round(r / 2)); k < n; k++) {
    const an = s * 0.7 + k * 2 * Math.PI / n, x = Math.round(Math.cos(an) * r), y = Math.round(Math.sin(an) * r);
    if (Math.abs(x) > W_LIM - 10 || Math.abs(y) > W_LIM - 10) continue;
    if (Math.hypot(x - W_PLAZA.x, y - W_PLAZA.y) < 18 || Math.hypot(x - W_MINE.x, y - W_MINE.y) < 28 || wdMtAt(x, y, 10)) continue;
    if (bs.every(b => Math.hypot(b.x - x, b.y - y) >= W_GAP)) return { x, y };
  }
  return null;
}
const wdRocks = () => { const m = W_MINE; return [[m.x - 11, m.x + 11, m.y - 11, m.y - 8], [m.x - 11, m.x + 11, m.y + 8, m.y + 11], [m.x + 8, m.x + 11, m.y - 8, m.y + 8], [m.x - 11, m.x - 8, m.y - 8, m.y - 2], [m.x - 11, m.x - 8, m.y + 2, m.y + 8]]; };   // دیوارهای کوه؛ ورودی غار سمت غرب
const BT = { 1: { n: 'خاک', c: [.55, .38, .24] }, 2: { n: 'سنگ', c: [.62, .62, .68] }, 3: { n: 'چوب', c: [.82, .62, .36] }, 4: { n: 'برگ', c: [.36, .72, .3] } };
const wdM = () => { const d = wdData(); if (!d.M) d.M = {}; return d.M; };
function wdFloorH(x, z, h) {                             // بلندیِ زمینِ زیر پا: بالای بلوک‌هایی که می‌شود رویشان ایستاد
  let f = wdRockFloor(x, z, h); const cx = Math.round(x), cz = Math.round(z);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const ys = WD.cols.get((cx + i) + ',' + (cz + j)); if (!ys) continue; if (Math.abs(x - cx - i) < .5 + PR * .8 && Math.abs(z - cz - j) < .5 + PR * .8) for (const y of ys) if (y + 1 <= h + .35 && y + 1 > f) f = y + 1; }
  return f;
}
function wdBlocked(x, z, r = PR, ig) {                                   // ig = 'chain': حروف معلق از ورودی غار، سنگ‌های حرف و میز کلمه‌سازی رد می‌شوند
  if (Math.abs(x) > W_LIM || Math.abs(z) > W_LIM) return true;
  for (const b of wdData().b) if (Math.abs(x - b.x) < 5 + r && Math.abs(z - b.y) < 5 + r) return true;
  for (const t of wdTables()) if (!(ig && t.k === 'work') && Math.abs(x - t.x) < 1 + r && Math.abs(z - t.y) < 1 + r) return true;
  for (const q of wdRocks()) if (x > q[0] - r && x < q[1] + r && z > q[2] - r && z < q[3] + r) return true;
  if (!ig) for (const o of WD.ores) if (!o.gone && Math.abs(x - o.x) < .5 + r && Math.abs(z - o.z) < .5 + r) return true;
  const hy = ig ? .3 : WD.pl.h, cx = Math.round(x), cz = Math.round(z);
  if (wdRockHit(x, z, r, hy + .05, hy + 1.7)) return true;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const ys = WD.cols.get((cx + i) + ',' + (cz + j)); if (ys && Math.abs(x - cx - i) < .5 + r && Math.abs(z - cz - j) < .5 + r) for (const y of ys) if (y + 1 > hy + .05 && y < hy + 1.7) return true;
  }
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (WD.trunks.has((cx + i) + ',' + (cz + j)) && Math.abs(x - cx - i) < .5 + r && Math.abs(z - cz - j) < .5 + r) return true;
  return false;
}
const wdHash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function wdTreeAt(x, y) {
  if (wdHash(x, y) > .016 || WD.rm.has(x + ',' + y)) return false;
  if (Math.hypot(x - W_PLAZA.x, y - W_PLAZA.y) < 10 || (Math.abs(x - W_MINE.x) < 15 && Math.abs(y - W_MINE.y) < 15) || wdMtAt(x, y, 3) || W_MTS.some(m => { const q = wdMtMouth(m, 7); return Math.abs(x - q.x) < 8 && Math.abs(y - q.z) < 8; })) return false;   // جلوی دهانهٔ معدن باز است
  for (const b of wdData().b) if (Math.abs(x - b.x) < 9 && Math.abs(y - b.y) < 9) return false;
  for (const t of wdTables()) if (Math.abs(x - t.x) < 4 && Math.abs(y - t.y) < 4) return false;
  return true;
}

/* ---------- ریاضیات ماتریس ---------- */
const m4 = {
  persp(f, a, n, r) { const t = 1 / Math.tan(f / 2), nf = 1 / (n - r); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) * nf, -1, 0, 0, 2 * r * n * nf, 0]; },
  look(e, c) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l;                // x = up × z (up = y)
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
  },
  mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
};

/* ---------- موتور WebGL ---------- */
const VS = `attribute vec3 p;attribute vec2 t;attribute vec3 c;uniform mat4 vp;uniform vec3 off,sc;varying vec2 vt;varying vec3 vc,vw;
void main(){vec3 w=p*sc+off;gl_Position=vp*vec4(w,1.);vt=t;vc=c;vw=w;}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tx;uniform vec3 tint,fogc,eye;uniform float glow,fz;varying vec2 vt;varying vec3 vc,vw;
void main(){vec3 s=texture2D(tx,vt).rgb*vc*tint+glow;float f=clamp((length(vw-eye)-50.*fz)/(90.*fz),0.,1.);gl_FragColor=vec4(mix(s,fogc,f),1.);}`;
const SKY = [.56, .83, 1];
function wdGLInit(cv) {
  const gl = cv.getContext('webgl', { antialias: true, alpha: false }) || cv.getContext('experimental-webgl'); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {}; ['vp', 'off', 'sc', 'eye', 'tx', 'tint', 'fogc', 'glow', 'fz'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  const A = { p: gl.getAttribLocation(pr, 'p'), t: gl.getAttribLocation(pr, 't'), c: gl.getAttribLocation(pr, 'c') };
  gl.enable(gl.DEPTH_TEST); gl.clearColor(SKY[0], SKY[1], SKY[2], 1); gl.uniform3fv(U.fogc, SKY); gl.uniform1i(U.tx, 0); gl.uniform1f(U.fz, 1);
  return { gl, U, A };
}
function wdTexCanvas(g, cv, rep) {
  const gl = g.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  if (rep) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
  else { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
  return t;
}
function wdBlockTex() {                                   // بافت مکعب: چهار خانهٔ کمی متفاوت با لبهٔ تیره (۲×۲ واحد)
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'); const sh = [240, 255, 228, 247];
  for (let i = 0; i < 4; i++) { const x = (i % 2) * 16, y = (i >> 1) * 16; c.fillStyle = `rgb(${sh[i]},${sh[i]},${sh[i]})`; c.fillRect(x, y, 16, 16);
    for (let k = 0; k < 14; k++) { const v = 215 + (wdHash(i * 9 + k, k * 3) * 40 | 0); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 1 + (wdHash(k, i) * 13 | 0), y + 1 + (wdHash(i, k + 5) * 13 | 0), 2, 2); }
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y, 16, 1); c.fillRect(x, y, 1, 16); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 15, y + 1, 1, 15); c.fillRect(x + 1, y + 15, 15, 1); }
  return cv;
}
const SHADE = { top: 1, bot: .5, px: .82, nx: .7, pz: .92, nz: .76 };
function wdBoxV(a, x0, y0, z0, x1, y1, z1, col, faces = 'top,px,nx,pz,nz') {      // مکعب‌های بافت‌دار؛ هر واحد یک خانه
  const F = faces.split(','), S = .5, q = (f, ps, uv) => { const s = SHADE[f]; ps.forEach((p, i) => a.push(p[0], p[1], p[2], uv[i][0], uv[i][1], col[0] * s, col[1] * s, col[2] * s)); }, w = (x1 - x0) * S, h = (y1 - y0) * S, d = (z1 - z0) * S;
  const quad = (f, p0, p1, p2, p3, u, v) => { const uv = [[0, 0], [u, 0], [u, v], [0, v]]; q(f, [p0, p1, p2], [uv[0], uv[1], uv[2]]); q(f, [p0, p2, p3], [uv[0], uv[2], uv[3]]); };
  if (F.includes('top')) quad('top', [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], w, d);
  if (F.includes('bot')) quad('bot', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], w, d);
  if (F.includes('px')) quad('px', [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], d, h);
  if (F.includes('nx')) quad('nx', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], d, h);
  if (F.includes('pz')) quad('pz', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], w, h);
  if (F.includes('nz')) quad('nz', [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], w, h);
}
function wdVBO(g, arr) { const gl = g.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 8 }; }
function wdDrawV(g, v, tex, off, sc, tint, glow = 0, dyn = false) {
  const gl = g.gl; gl.bindBuffer(gl.ARRAY_BUFFER, v.b); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.enableVertexAttribArray(g.A.p); gl.enableVertexAttribArray(g.A.t); gl.enableVertexAttribArray(g.A.c);
  gl.vertexAttribPointer(g.A.p, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(g.A.t, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(g.A.c, 3, gl.FLOAT, false, 32, 20);
  gl.uniform3fv(g.U.off, off); gl.uniform3fv(g.U.sc, sc); gl.uniform3fv(g.U.tint, tint); gl.uniform1f(g.U.glow, glow); gl.drawArrays(gl.TRIANGLES, 0, v.n);
}

/* ---------- صحنهٔ ایستا: زمین، میدان، درخت، میز، ابر ---------- */
function wdStatic() {
  const g = WD.gl, gl = g.gl, a = [], T = [], tr = new Set();
  if (WD.stat) gl.deleteBuffer(WD.stat.b);
  const L = W_LIM + 1;
  wdBoxV(a, -L, -.5, -L, L, 0, L, [.42, .78, .38], 'top');                      // زمین (هر خانه یک مکعب)
  wdBoxV(a, -6, 0, -6, 6, .02, 6, [.9, .86, .72], 'top');
  {                                                                              // کوه: دیوارهای ضخیم، سقف و پله‌های قله؛ داخلش غار معدن است
    const m = W_MINE, rock = [.56, .5, .44];
    wdBoxV(a, m.x - 8, 0, m.y - 8, m.x + 8, .03, m.y + 8, [.34, .34, .4], 'top');
    wdRocks().forEach(q => wdBoxV(a, q[0], 0, q[2], q[1], 4, q[3], rock, 'top,px,nx,pz,nz'));
    wdBoxV(a, m.x - 11, 4, m.y - 11, m.x + 11, 6, m.y + 11, [.5, .45, .4], 'top,bot,px,nx,pz,nz');
    for (let k = 0; k < 5; k++) { const h = 10 - 2 * k, c = k >= 4 ? [.95, .95, 1] : [.52 + k * .03, .47 + k * .03, .42 + k * .035]; wdBoxV(a, m.x - h, 6 + 2 * k, m.y - h, m.x + h, 8 + 2 * k, m.y + h, c, 'top,px,nx,pz,nz'); }
    [[-7.5, -7.5], [-7.5, 7.5], [7.5, -7.5], [7.5, 7.5]].forEach(([dx, dz]) => wdBoxV(a, m.x + dx - .25, 0, m.y + dz - .25, m.x + dx + .25, 3, m.y + dz + .25, [.45, .3, .15]));       // ستون‌ها و مشعل
    [[-7.5, -7.5], [-7.5, 7.5], [7.5, -7.5], [7.5, 7.5]].forEach(([dx, dz]) => wdBoxV(a, m.x + dx - .3, 3, m.y + dz - .3, m.x + dx + .3, 3.6, m.y + dz + .3, [1, .75, .2]));
  }                         // میدان سنگفرش
  for (const t of wdTables()) {
    const x = t.x, z = t.y, wood = [.75, .52, .28];
    if (t.k === 'work') {                                                          // کارگاه: پایهٔ سنگی، سندان و ابزار
      wdBoxV(a, x - 1, 0, z - 1, x + 1, .9, z + 1, [.55, .55, .62]); wdBoxV(a, x - 1, .9, z - 1, x + 1, 1.1, z + 1, [.8, .55, .3]);
      wdBoxV(a, x - .6, 1.1, z - .3, x + .6, 1.6, z + .3, [.3, .3, .36]); wdBoxV(a, x - .3, 1.6, z - .3, x + .3, 1.9, z + .3, [.38, .38, .45]); wdBoxV(a, x + .5, 1.1, z + .45, x + .85, 1.9, z + .8, [.6, .4, .2]); continue;
    }
    [[-.85, -.85], [.6, -.85], [-.85, .6], [.6, .6]].forEach(([dx, dz]) => wdBoxV(a, x + dx, 0, z + dz, x + dx + .25, .8, z + dz + .25, [.5, .33, .18]));
    wdBoxV(a, x - 1, .8, z - 1, x + 1, 1.1, z + 1, wood); wdBoxV(a, x - .5, 1.1, z - .4, x + .5, 1.2, z + .4, [1, .96, .86]);
  }
  for (let x = -W_LIM; x <= W_LIM; x++) for (let y = -W_LIM; y <= W_LIM; y++) if (wdTreeAt(x, y)) {
    const k = wdHash(y, x), lc = [.3 + k * .15, .66 + k * .12, .28];
    wdBoxV(a, x - .5, 0, y - .5, x + .5, 3, y + .5, [.52, .38, .22]); tr.add(x + ',' + y);
    wdBoxV(a, x - 1.5, 2, y - 1.5, x + 1.5, 4, y + 1.5, lc); wdBoxV(a, x - .5, 4, y - .5, x + .5, 5, y + .5, [lc[0] + .08, lc[1] + .06, lc[2] + .05]);
  }
  for (let i = 0; i < 32; i++) { const x = (wdHash(i, 1) - .5) * 420, z = (wdHash(i, 2) - .5) * 420, w = 6 + wdHash(i, 3) * 10; wdBoxV(T, x, 48 + wdHash(i, 4) * 10, z, x + w, 51 + wdHash(i, 4) * 10, z + 4 + w / 3, [1, 1, 1], 'top,px,nx,pz,nz,bot'); }
  WD.trunks = tr; WD.stat = wdVBO(g, a); WD.clouds = wdVBO(g, T);
}

/* ---------- بافت دیوار برج و هندسهٔ طبقه ---------- */
function wdWrap(c, text, maxW) {
  const ws = text.split(' '), out = []; let cur = '';
  for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
function wdWallCanvas(b, i) {
  const fh = wdFH(i), cw = 640, ch = fh * 64, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'), st = i === 0, hu = hueOf(b.s);
  c.fillStyle = st ? '#d9cb9b' : `hsl(${hu},45%,76%)`; c.fillRect(0, 0, cw, ch);
  c.strokeStyle = st ? 'rgba(90,70,30,.38)' : `hsla(${hu},45%,28%,.30)`; c.lineWidth = 2;
  for (let x = 0; x <= 10; x++) { c.beginPath(); c.moveTo(x * 64, 0); c.lineTo(x * 64, ch); c.stroke(); }
  for (let y = 0; y <= fh; y++) { c.beginPath(); c.moveTo(0, y * 64); c.lineTo(cw, y * 64); c.stroke(); }
  c.fillStyle = 'rgba(255,250,236,.78)'; c.fillRect(22, 12, cw - 44, ch - 24); c.strokeStyle = '#b9894a'; c.lineWidth = 3; c.strokeRect(22, 12, cw - 44, ch - 24);
  const tx = st ? BISM : byId[b.s].v[i - 1][0] + ' ﴿' + fa(i) + '﴾';
  c.fillStyle = '#3b2a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; let fs = 52, lines;
  for (; fs >= 16; fs -= 2) { c.font = `${fs}px "Scheherazade New",serif`; lines = wdWrap(c, tx, cw - 90); if (lines.length * fs * 1.5 <= ch - 36) break; }
  const lh = fs * 1.5, y0 = ch / 2 - (lines.length - 1) * lh / 2; lines.forEach((l, k) => c.fillText(l, cw / 2, y0 + k * lh, cw - 80));
  return cv;
}
function wdWallGeo(fh) {                                                 // چهار دیوار با uv کامل (متن از بیرون درست خوانده می‌شود)
  if (WD.tex['w' + fh]) return WD.tex['w' + fh];
  const a = [], s = [1, 1, 1], H = fh, h = W_BW / 2, q = (f, p, u) => { const sh = SHADE[f]; [0, 1, 2, 0, 2, 3].forEach(i => a.push(p[i][0], p[i][1], p[i][2], u[i][0], u[i][1], sh, sh, sh)); };
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  q('pz', [[-h, 0, h], [h, 0, h], [h, H, h], [-h, H, h]], uv); q('nz', [[h, 0, -h], [-h, 0, -h], [-h, H, -h], [h, H, -h]], uv);
  q('px', [[h, 0, h], [h, 0, -h], [h, H, -h], [h, H, h]], uv); q('nx', [[-h, 0, -h], [-h, 0, h], [-h, H, h], [-h, H, -h]], uv);
  return WD.tex['w' + fh] = wdVBO(WD.gl, a);
}
function wdTopGeo() { if (WD.tex.top) return WD.tex.top; const a = []; wdBoxV(a, -5, 0, -5, 5, 0, 5, [1, 1, 1], 'top'); return WD.tex.top = wdVBO(WD.gl, a); }
function wdFloor(b, i) { const k = b.s + ':' + i; let f = WD.floors.get(k); if (!f) { f = { b, i, tex: null, k }; WD.floors.set(k, f); } return f; }
function wdLod(all) {                                                       // بافت دیوار فقط برای طبقه‌های نزدیک
  const g = WD.gl, gl = g.gl, p = WD.map ? { x: WD.mc.x, z: WD.mc.z } : WD.pl; let made = 0;
  for (const b of wdData().b) {
    const near = Math.hypot(p.x - b.x, p.z - b.y) < 46 || (WD.anim && WD.anim.b === b);
    for (let i = 0; i <= b.n; i++) {
      const f = wdFloor(b, i);
      if (near && !f.tex && WD.fontOK && (made < 3 || all)) { f.tex = wdTexCanvas(g, wdWallCanvas(b, i), false); made++; }
      else if (!near && f.tex) { gl.deleteTexture(f.tex); f.tex = null; }
    }
  }
}

/* ---------- فریم ---------- */
const wdTint = b => { const h = hueOf(b.s) / 360, f = (n, k = (n + h * 12) % 12) => .76 - .26 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return [f(0), f(8), f(4)]; };
function wdPose() {
  if (WD.map) return { e: [WD.mc.x, 130, WD.mc.z + 22], l: [WD.mc.x, 0, WD.mc.z] };
  const p = WD.pl, cp = Math.cos(p.pit), eye = [p.x, p.h + EYE, p.z], look = [p.x - Math.sin(p.yaw) * cp, p.h + EYE + Math.sin(p.pit), p.z - Math.cos(p.yaw) * cp];
  if (WD.cine) { const b = WD.cine.b, H = wdTotalH(b), dx = p.x - b.x, dz = p.z - b.y, l = Math.hypot(dx, dz) || 1; return { e: [b.x + dx / l * 26, H * .45 + 9, b.y + dz / l * 26], l: [b.x, H * .6 + 1, b.y] }; }
  return { e: eye, l: look };
}
const wdEz = x => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };       // easeOutBack
function wdDraw(dt) {
  const g = WD.gl, gl = g.gl, p = WD.pl;
  const pose = wdPose();
  if (!WD.eye) { WD.eye = pose.e.slice(); WD.look = pose.l.slice(); }
  const k = WD.cine ? Math.min(1, dt * 2.6) : WD.ret > 0 ? Math.min(1, dt * 4) : 1;
  for (let i = 0; i < 3; i++) { WD.eye[i] += (pose.e[i] - WD.eye[i]) * k; WD.look[i] += (pose.l[i] - WD.look[i]) * k; }
  if (WD.shake > 0) { WD.shake -= dt; const s = WD.shake * .9; WD.eye[0] += (Math.random() - .5) * s; WD.eye[1] += (Math.random() - .5) * s; }
  gl.viewport(0, 0, WD.cv.width, WD.cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const vp = m4.mul(m4.persp(1.15, WD.W / WD.H, .1, 260), m4.look(WD.eye, WD.look));
  gl.uniformMatrix4fv(g.U.vp, false, new Float32Array(vp)); gl.uniform1f(g.U.fz, WD.map ? 3.2 : 1.4); gl.uniform3fv(g.U.eye, WD.eye);
  const I = [1, 1, 1], Z0 = [0, 0, 0], W = WD.tex.white, BL = WD.tex.block;
  if (!WD.map) wdDrawV(g, WD.clouds, BL, Z0, I, [1, 1, 1]);
  wdDrawV(g, WD.stat, BL, Z0, I, I);
  if (WD.oreV && WD.atlas) wdDrawV(g, WD.oreV, WD.atlas.tex, Z0, I, I);
  for (const v of WD.mtR) if (v) wdDrawV(g, v, BL, Z0, I, I);
  if (WD.atlas) for (const v of WD.mtV) if (v) wdDrawV(g, v, WD.atlas.tex, Z0, I, I);
  if (WD.blkV) wdDrawV(g, WD.blkV, BL, Z0, I, I);
  if (!WD.tb && !WD.bag && !WD.cine && (WD.aim || WD.placeC)) {
    const oa = [], pa = []; if (WD.aim && WD.aim.k !== 'tree') wdOutline(oa, WD.aim.x, WD.aim.y || 0, WD.aim.z); if (WD.placeC && (wdM()[WD.sel] || 0) > 0) wdOutline(pa, WD.placeC.x, WD.placeC.y, WD.placeC.z, .06);
    if (oa.length) { gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(oa), gl.DYNAMIC_DRAW); wdDrawV(g, { b: WD.dyn, n: oa.length / 8 }, W, Z0, I, [1, .9, .3], .35); }
    if (pa.length) { gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pa), gl.DYNAMIC_DRAW); wdDrawV(g, { b: WD.dyn, n: pa.length / 8 }, W, Z0, I, [.5, 1, 1], .45); }
  }
  for (const b of wdData().b) {
    const bt = wdTint(b), top = wdTopGeo(), an = WD.anim && WD.anim.b === b ? WD.anim : null, far = !WD.map && Math.hypot(WD.eye[0] - b.x, WD.eye[2] - b.y) > 120;
    if (far && !an) continue;
    const ez = wdEz;
    for (let i = 0; i <= b.n; i++) {
      const fh = wdFH(i), f = wdFloor(b, i); let dy = 0, sx = 1, sy = 1, gw = 0;
      if (an) {
        const u = WD.t - an.t0, nf = wdFH(an.i);
        if (i === an.i) {                                                        // طبقهٔ تازه از زمین منفجر می‌شود و بالا می‌آید
          if (u < 0) continue;
          if (u < .5) sy = Math.max(.02, ez(u / .5)); else { const q = u - .5; sy = 1 + .12 * Math.exp(-q * 5) * Math.cos(q * 24); sx = 1 - .05 * Math.exp(-q * 5) * Math.cos(q * 24); }
          gw = Math.max(0, .7 * (1 - u / 1.1)); sx *= 1 + (u < .5 ? .08 * (1 - u / .5) : 0);
        } else if (i < an.i) {                                                   // طبقه‌های قبلی به بالا هل داده می‌شوند
          const e = u < 0 ? 0 : u < .5 ? ez(u / .5) : 1; dy = -nf * (1 - e);
          if (u >= .5) dy += Math.sin((u - .5) * 26) * .12 * Math.exp(-(u - .5) * 6);
          gw = Math.max(0, .35 * (1 - Math.max(0, u) / 1.1));
        }
      }
      const base = wdBase(b, i) + dy;
      wdDrawV(g, wdWallGeo(fh), f.tex || W, [b.x, base, b.y], [sx, sy, sx], f.tex ? [1, 1, 1] : bt, gw);
      wdDrawV(g, top, BL, [b.x, base + fh * sy, b.y], [sx, 1, sx], bt, gw);
    }
  }
  {                                                                            // حروف معلق (زنجیره/پراکنده) و بلوک‌های کلمه
    const dA = [], ok = wdChainWords().length > 0;
    WD.chain.forEach((c, i) => { const y = c.y + Math.sin(WD.t * 3 + i) * .07; wdCellBox(dA, c.x, c.z, y - .27, y + .27, .27, wdCell(c.l, ok ? 'g' : 's')); });
    WD.loose.forEach(l => { const y = l.y + Math.sin(WD.t * 2.5 + l.ph) * .12; wdCellBox(dA, l.x, l.z, y - .3, y + .3, .3, wdCell(l.l, 's')); });
    if (dA.length) { wdAtlasSync(); gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dA), gl.DYNAMIC_DRAW); wdDrawV(g, { b: WD.dyn2, n: dA.length / 8 }, WD.atlas.tex, Z0, I, I, ok ? .12 : 0); }
    for (const k of WD.blocks) { const u = WD.t - k.t0, s = Math.max(.02, u < .5 ? wdEz(u / .5) : 1); wdDrawV(g, wdCubeGeo(), k.tex, [k.x, 0, k.z], [s, s, s], I, Math.max(0, .45 - u * .35)); }
  }
  // ذره‌ها و نشانهٔ میزها: مربع‌های رو به دوربین
  const f = [WD.look[0] - WD.eye[0], 0, WD.look[2] - WD.eye[2]], fl = Math.hypot(f[0], f[2]) || 1, r = [-f[2] / fl, 0, f[0] / fl], a = [], tq = (x, y, z, s, c) => { const u = [r[0] * s, s, r[2] * s]; [[0, -1], [1, 0], [0, 1], [0, -1], [0, 1], [-1, 0]].forEach(([i, j]) => a.push(x + r[0] * s * i, y + s * j, z + r[2] * s * i, 0, 0, c[0], c[1], c[2])); };
  for (const q of WD.parts) tq(q.x, q.y, q.z, .22, q.c);
  for (const t of wdTables()) tq(t.x, 3 + Math.sin(WD.t * 3 + t.x) * .3, t.y, .55, WD.near === t ? [1, 1, .4] : t.k === 'work' ? [.72, .5, 1] : [1, .72, .2]);
  tq(W_MINE.x - 13, 5 + Math.sin(WD.t * 3) * .3, W_MINE.y, .6, [1, .6, .15]);
  if (a.length) { gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); wdDrawV(g, { b: WD.dyn, n: a.length / 8 }, W, Z0, I, I, .15); }
  if (WD.map) wdMapDraw(g, W, Z0, I);
  if (!WD.cine && !WD.map) wdPickaxe(g, BL);
}
function wdPickaxe(g, BL) {                              // کلنگ در دست: به دوربین چسبیده و هنگام ضربه تاب می‌خورد
  const gl = g.gl, e = WD.eye, F = [WD.look[0] - e[0], WD.look[1] - e[1], WD.look[2] - e[2]], fl = Math.hypot(...F) || 1; F[0] /= fl; F[1] /= fl; F[2] /= fl;
  let R = [-F[2], 0, F[0]]; const rl = Math.hypot(R[0], R[2]) || 1; R = [R[0] / rl, 0, R[2] / rl];
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const a = [], wood = [.6, .42, .22], iron = [.72, .74, .8];
  wdBoxV(a, .36, -.5, .58, .43, .02, .66, wood, 'top,bot,px,nx,pz,nz'); wdBoxV(a, .16, -.01, .55, .63, .08, .7, iron, 'top,bot,px,nx,pz,nz');
  wdBoxV(a, .1, -.07, .57, .16, .02, .68, iron, 'top,bot,px,nx,pz,nz'); wdBoxV(a, .63, -.07, .57, .69, .02, .68, iron, 'top,bot,px,nx,pz,nz');
  const th = WD.swing > 0 ? Math.sin((1 - WD.swing / .38) * Math.PI) * 1.15 : 0, ct = Math.cos(th), st = Math.sin(th), py = -.2, pz = .62;
  for (let i = 0; i < a.length; i += 8) {
    const x = a[i], y = a[i + 1], z = a[i + 2], dy = y - py, dz = z - pz, y2 = py + dy * ct - dz * st, z2 = pz + dy * st + dz * ct;
    a[i] = e[0] + R[0] * x + U[0] * y2 + F[0] * z2; a[i + 1] = e[1] + R[1] * x + U[1] * y2 + F[1] * z2; a[i + 2] = e[2] + R[2] * x + U[2] * y2 + F[2] * z2;
  }
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW);
  wdDrawV(g, { b: WD.dyn, n: a.length / 8 }, BL, [0, 0, 0], [1, 1, 1], [1, 1, 1]);
}
function wdBurst(b, i) {                                  // انفجار رنگی زیر برج + موج ضربه روی زمین
  const cols = [[1, .7, .2], [1, .45, .55], [.4, .85, .6], [.45, .7, 1], [1, .95, .6], [1, 1, 1]];
  for (let k = 0; k < 90; k++) { const an = Math.random() * 6.3, sp = 4 + Math.random() * 9, r = Math.random() * 5; WD.parts.push({ x: b.x + Math.cos(an) * r, y: .3 + Math.random() * 1.5, z: b.y + Math.sin(an) * r, vx: Math.cos(an) * sp, vy: 5 + Math.random() * 12, vz: Math.sin(an) * sp, l: 1 + Math.random() * 1.2, c: cols[k % 6] }); }
  for (let k = 0; k < 48; k++) { const an = k / 48 * 6.283; WD.parts.push({ x: b.x + Math.cos(an) * 5, y: .25, z: b.y + Math.sin(an) * 5, vx: Math.cos(an) * 14, vy: .5, vz: Math.sin(an) * 14, l: .7, c: [1, .95, .75], flat: 1 }); }
  WD.shake = .7;
}
function wdUpdate(dt) {
  WD.t += dt; const p = WD.pl, K = WD.keys, busy = !!WD.tb || !!WD.cine || WD.bag || WD.map;
  let fw = 0, st = 0, tn = 0;
  if (K.w || K.ArrowUp) fw += 1; if (K.s || K.ArrowDown) fw -= 1; if (K.d) st += 1; if (K.a) st -= 1; if (K.ArrowLeft) tn += 1; if (K.ArrowRight) tn -= 1;
  fw += -WD.mvec.y; st += WD.mvec.x;
  if (!busy) {
    p.yaw += tn * 1.9 * dt;
    const l = Math.hypot(fw, st); if (l > 1) { fw /= l; st /= l; }
    const run = (K.Shift || Math.hypot(WD.mvec.x, WD.mvec.y) > .93) && l > 0;
    const ox = p.x, oz = p.z, sp = (run ? 8 : 5) * dt, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), dx = (-sn * fw + cs * st) * sp, dz = (-cs * fw - sn * st) * sp;
    if (dx && !wdBlocked(p.x + dx, p.z)) p.x += dx; if (dz && !wdBlocked(p.x, p.z + dz)) p.z += dz;
    p.mv = l;
    if (WD.chain.length && (p.x !== ox || p.z !== oz) && wdChainTargets().some(q => wdBlocked(q[0], q[1], .36, 'chain'))) { if (wdChainSturdy()) { p.x = ox; p.z = oz; } else wdScatter(); }   // زنجیرهٔ محکم فقط می‌ایستد؛ شکننده می‌پاشد
    if ((WD.jump || K[' ']) && p.h <= wdFloorH(p.x, p.z, p.h) + .001) p.vy = 7.6; WD.jump = false;
  }
  { const fl = wdFloorH(p.x, p.z, p.h); p.vy -= 22 * dt; p.h += p.vy * dt; if (p.h <= fl) { p.h = fl; if (p.vy < 0) p.vy = 0; }
    if (p.vy > 0 && wdRockHit(p.x, p.z, PR * .8, p.h + 1.7, p.h + 1.8)) { p.h = Math.max(fl, Math.floor(p.h + 1.8) - 1.8); p.vy = 0; } }   // سقف تونل
  if (wdBlocked(p.x, p.z)) for (let r = 1; r < 14; r++) { let ok = false; for (let q = 0; q < 8 && !ok; q++) { const nx = p.x + Math.cos(q * .785) * r, nz = p.z + Math.sin(q * .785) * r; if (!wdBlocked(nx, nz)) { p.x = nx; p.z = nz; ok = true; } } if (ok) break; }
  wdMineTick(dt); wdProx(dt); wdQTick(dt);
  if (WD.chain.length) { const T = wdChainTargets(), k = Math.min(1, dt * 14); WD.chain.forEach((c, i) => { c.x += (T[i][0] - c.x) * k; c.z += (T[i][1] - c.z) * k; c.y += (p.h + 1.1 - c.y) * k; }); }
  if (WD.cine && WD.t > WD.cine.until) { WD.cine = null; WD.ret = 1.2; p.vy = 7.6; }
  if (WD.ret > 0) WD.ret -= dt;
  let near = null, bd = 4; for (const t of wdTables()) { const d = Math.hypot(t.x - p.x, t.y - p.z); if (d < bd) { bd = d; near = t; } }
  if (near !== WD.near) { WD.near = near; wdActBtn(); }
  for (const q of WD.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.flat) q.vy -= 16 * dt; q.l -= dt; if (q.y < .1) { q.y = .1; q.vy = 0; q.vx *= .8; q.vz *= .8; } }
  WD.parts = WD.parts.filter(q => q.l > 0);
  if (WD.anim) { const a = WD.anim; if (!a.hit && WD.t - a.t0 >= 0) { a.hit = true; wdBurst(a.b, a.i); wdAnimAudio(a); } if (WD.t - a.t0 > 3.2) WD.anim = null; }
  if ((WD.lodT -= dt) <= 0) { WD.lodT = .4; wdLod(); }
}
function wdFrame(ts) {
  if (R().name !== 'world') { wdFree(); return; }
  const dt = Math.min(.05, WD.last ? (ts - WD.last) / 1000 : .016); WD.last = ts;
  wdUpdate(dt); wdDraw(dt); requestAnimationFrame(wdFrame);
}
function wdFree() {
  wdProxStop(); WD.map = false; WD.px = null;
  try { const L = wdL(), inv = wdInv(); [...WD.chain.map(c => c.l), ...WD.loose.map(l => l.l)].forEach(l => L[l] = Math.min(99, (L[l] || 0) + 1)); WD.blocks.forEach(k => { const q = wdK(k.w); inv[q] = Math.min(99, (inv[q] || 0) + 1); }); WD.chain = []; WD.loose = []; WD.blocks = []; save(); } catch (e) { }
  WD.loop = false; try { const gl = WD.gl && WD.gl.gl; if (gl) { const e = gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); } } catch (e) { }
  WD.gl = null; WD.floors.clear(); WD.tex = {}; WD.stat = null; WD.eye = null; WD.tb = null; WD.keys = {}; WD.ptr.clear(); WD.mvec = { x: 0, y: 0 };
}
function wdSize() {
  const st = $('#wdStage'); if (!st || !WD.cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1) * (st.clientWidth > 700 ? 1 : .85); WD.W = st.clientWidth; WD.H = st.clientHeight; WD.cv.width = Math.round(WD.W * dpr); WD.cv.height = Math.round(WD.H * dpr);
}
const wdActBtn = () => {
  const b = $('#wdAct'); if (!b) return; const t = WD.near; b.hidden = !t || !!WD.tb || !!WD.cine || !!WD.bag;
  if (!t) return;
  if (t.k === 'work') { const ok = wdChainWords().length > 0; b.hidden = b.hidden || !ok; b.textContent = '🧱 ساخت بلوک کلمه'; }
  else b.textContent = t.k === 'plaza' ? '🧱 میز آیه‌سازی: شروع سورهٔ تازه' : `🧱 میز سورهٔ ${byId[t.s].fa}`;
};
const wdInfo = () => { const e = $('#wdInfo'); if (e) { const n = wdData().b.length; e.textContent = `🏛️ ${fa(n)} برج`; e.hidden = !n; } };
const wdTip = t => { const e = $('#wdTip'); if (!e) return; e.textContent = t || ''; e.hidden = !t; };

/* ---------- معدن حروف (داخل کوه) ----------
   ۴۹ سنگ حرف‌دار؛ با کلنگ (۳ ضربه) کنده می‌شوند و حرف به کوله می‌رود.
   حرف‌چینی بیرون از غار و در خود دنیاست: کوله را باز می‌کنی و حرف‌ها را به‌ترتیب برمی‌گزینی؛ مکعب‌های حرف جلوی تو در هوا
   به هم می‌چسبند (فقط اگر پیشوندِ کلمه‌ای از آیه‌های حفظ‌شده‌ات باشد). زنجیره را هل می‌دهی تا به میز کلمه‌سازی برسد؛
   اگر به درخت/مانع بخورد از هم می‌پاشد و حرف‌ها جدا جدا در هوا معلق می‌مانند تا دوباره جمعشان کنی
   (مگر زنجیره «محکم» باشد: پیشوند بسم‌الله یا اولین کلمهٔ آیهٔ اول یک سوره؛ آن فقط متوقف می‌شود). */
function wdNeedLetters() {                               // حرف‌های لازم برای ساختن‌های فعلی که هنوز در کوله نداری
  const need = {}, L = wdL(), inv = wdInv(), out = [];
  for (const tg of wdTargets().slice(0, 3)) { const want = wdWordsOf(tg.s, tg.a), n = wdNeed(want); for (const w in n) for (let i = inv[w] || 0; i < n[w]; i++) wdLet(w).forEach(l => need[l] = (need[l] || 0) + 1); }
  for (const l in need) for (let i = L[l] || 0; i < need[l]; i++) out.push(l);
  return out;
}
function wdRoll(o) {
  const need = wdNeedLetters(); let l;
  if (need.length && Math.random() < .7) l = pick(need);
  else { const ks = Object.keys(P().ay); if (ks.length) { const [s, a] = pick(ks).split(':').map(Number), ws = byId[s] && byId[s].v[a - 1] ? words(s, a) : ['ا']; l = pick(wdLet(pick(ws))); } else l = 'ا'; }
  o.l = l; o.hp = 3; o.gone = false;
}
function wdOresInit() {
  const need = shuffle(wdNeedLetters()), om = wdData().om || {}, now = Date.now(); let n = 0;
  WD.ores = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    const o = { i: n, x: W_MINE.x + i * 2.6, z: W_MINE.y + j * 2.6 }; wdRoll(o); if (need.length) o.l = need.pop();
    if (om[n] > now) { o.gone = true; o.at = om[n]; }
    WD.ores.push(o); n++;
  }
  WD.oreDirty = true;
}
function wdCell(txt, kind) {                             // خانهٔ حرف در اطلس بافت (۱۲×۱۲ خانهٔ ۶۴ پیکسلی)
  let A = WD.atlas;
  if (!A) { const cv = document.createElement('canvas'); cv.width = cv.height = 768; A = WD.atlas = { cv, c: cv.getContext('2d'), map: new Map(), tex: wdTexCanvas(WD.gl, cv, false), dirty: false }; }
  const key = txt + '|' + kind; let cell = A.map.get(key);
  if (!cell) {
    if (A.map.size >= 140) { A.map.clear(); A.c.clearRect(0, 0, 768, 768); }
    const i = A.map.size, x = (i % 12) * 64, y = (i / 12 | 0) * 64, c = A.c, gold = kind === 'g';
    c.fillStyle = gold ? '#f0c14d' : '#8b909b'; c.fillRect(x, y, 64, 64); c.strokeStyle = gold ? '#a67a14' : '#5d626d'; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, 60, 60);
    c.fillStyle = gold ? '#3b2a05' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.font = '46px "Scheherazade New",serif';
    c.fillText(txt, x + 32, y + 36); cell = { u0: (x + 2) / 768, u1: (x + 62) / 768, v0: 1 - (y + 62) / 768, v1: 1 - (y + 2) / 768 }; A.map.set(key, cell); A.dirty = true;
  }
  return cell;
}
function wdCellBox(a, cx, cz, y0, y1, hw, cell, faces) {
  const q = (f, ps) => { if (faces && !faces.includes(f)) return; const s = SHADE[f], uv = [[cell.u0, cell.v0], [cell.u1, cell.v0], [cell.u1, cell.v1], [cell.u0, cell.v1]]; [0, 1, 2, 0, 2, 3].forEach(i => a.push(ps[i][0], ps[i][1], ps[i][2], uv[i][0], uv[i][1], s, s, s)); };
  const x0 = cx - hw, x1 = cx + hw, z0 = cz - hw, z1 = cz + hw;
  q('top', [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); q('pz', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); q('nz', [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
  if (faces) q('bot', [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  q('px', [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); q('nx', [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
}
function wdAtlasSync() { const A = WD.atlas, gl = WD.gl.gl; if (A && A.dirty) { gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, A.cv); A.dirty = false; } }
function wdOreGeo() {
  const g = WD.gl, gl = g.gl, a = [];
  for (const o of WD.ores) if (!o.gone) wdCellBox(a, o.x, o.z, 0, 1, .5, wdCell(o.l, 's'));
  if (WD.oreV) gl.deleteBuffer(WD.oreV.b);
  WD.oreV = a.length ? wdVBO(g, a) : null; wdAtlasSync(); WD.oreDirty = false;
}
const wdKey = (x, y, z) => x + ',' + y + ',' + z;
function wdTreeHit(x, y, z) {
  const cx = Math.round(x), cz = Math.round(z);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const tx = cx + i, tz = cz + j; if (!WD.trunks.has(tx + ',' + tz)) continue; const dx = Math.abs(x - tx), dz = Math.abs(z - tz);
    if ((dx < .5 && dz < .5 && y < 3) || (dx < 1.5 && dz < 1.5 && y > 2 && y < 4) || (dx < .5 && dz < .5 && y >= 4 && y < 5)) return [tx, tz];
  }
  return null;
}
function wdStaticSolid(x, y, z) {                         // برج، میز و کوه قابل کندن/ساختن نیستند و پرتو را می‌گیرند
  for (const b of wdData().b) if (Math.abs(x - b.x) < 5 && Math.abs(z - b.y) < 5 && y < wdTotalH(b)) return true;
  for (const t of wdTables()) if (Math.abs(x - t.x) < 1 && Math.abs(z - t.y) < 1 && y < 1.2) return true;
  for (const q of wdRocks()) if (x > q[0] && x < q[1] && z > q[2] && z < q[3] && y < 20) return true;
  return false;
}
function wdCanPlace(c) {                                  // جای مجاز برای بلوک تازه
  if (!c || c.y < 0 || c.y > 40 || Math.abs(c.x) > W_LIM - 1 || Math.abs(c.z) > W_LIM - 1 || WD.bmap.has(wdKey(c.x, c.y, c.z))) return false;
  if (WD.bmap.size >= 3000) return false;
  const p = WD.pl; if (Math.abs(c.x - p.x) < .5 + PR && Math.abs(c.z - p.z) < .5 + PR && c.y + 1 > p.h && c.y < p.h + 1.8) return false;
  for (const b of wdData().b) if (Math.abs(c.x - b.x) < 6.5 && Math.abs(c.z - b.y) < 6.5) return false;                       // دور برج‌ها (متن قرآن) خالی می‌ماند
  for (const t of wdTables()) if (Math.abs(c.x - t.x) < 2.5 && Math.abs(c.z - t.y) < 2.5) return false;
  for (const q of wdRocks()) if (c.x > q[0] - .5 && c.x < q[1] + .5 && c.z > q[2] - .5 && c.z < q[3] + .5) return false;
  if (Math.abs(c.x - W_MINE.x) < 12 && Math.abs(c.z - W_MINE.y) < 12 && c.y < 8) return false;
  if (wdRockAt(c.x, c.y, c.z)) return false;
  for (const o of WD.ores) if (Math.abs(c.x - o.x) < 1 && Math.abs(c.z - o.z) < 1 && c.y < 1) return false;
  if (WD.trunks.has(c.x + ',' + c.z)) return false;
  return true;
}
function wdRay() {                                        // پرتو از چشم: هدفِ کندن و خانهٔ مجاز برای گذاشتن
  const p = WD.pl, cp = Math.cos(p.pit), dx = -Math.sin(p.yaw) * cp, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * cp, ey = p.h + EYE; let prev = null, t = null, place = null;
  for (let s = .25; s < 5; s += .06) {
    const x = p.x + dx * s, y = ey + dy * s, z = p.z + dz * s, cx = Math.round(x), cy = Math.floor(y), cz = Math.round(z);
    if (y < 0) { t = { k: 'gnd', x: cx, y: 0, z: cz }; place = prev || { x: cx, y: 0, z: cz }; break; }
    let hit = null; for (const o of WD.ores) if (!o.gone && y < 1 && Math.abs(x - o.x) < .5 && Math.abs(z - o.z) < .5) { hit = { k: 'ore', o, x: o.x, y: 0, z: o.z }; break; }
    if (hit) { t = hit; break; }
    if (wdRockAt(cx, cy, cz)) { t = { k: 'mt', x: cx, y: cy, z: cz }; place = prev; break; }
    const tr = wdTreeHit(x, y, z); if (tr) { t = { k: 'tree', x: tr[0], z: tr[1], y: 0 }; break; }
    if (WD.bmap.has(wdKey(cx, cy, cz))) { t = { k: 'blk', x: cx, y: cy, z: cz }; place = prev; break; }
    if (wdStaticSolid(x, y, z)) break;
    prev = { x: cx, y: cy, z: cz };
  }
  return { t, place: place && wdCanPlace(place) ? place : null };
}
function wdBlocksSave() { const a = []; WD.bmap.forEach((v, k) => { const [x, y, z] = k.split(',').map(Number); a.push([x, y, z, v]); }); wdData().bl = a; save(); }
function wdBlocksLoad() {
  WD.bmap = new Map(); WD.cols = new Map(); WD.rm = new Set((wdData().tr || []).map(String));
  for (const b of wdData().bl || []) wdSetBlock(b[0], b[1], b[2], b[3], true); WD.blkDirty = true;
}
function wdSetBlock(x, y, z, ty, quiet) {
  const k = wdKey(x, y, z), ck = x + ',' + z;
  if (ty) { WD.bmap.set(k, ty); const l = WD.cols.get(ck) || []; if (!l.includes(y)) l.push(y); WD.cols.set(ck, l); }
  else { WD.bmap.delete(k); const l = (WD.cols.get(ck) || []).filter(v => v !== y); if (l.length) WD.cols.set(ck, l); else WD.cols.delete(ck); }
  if (!quiet) WD.blkDirty = true;
}
function wdBlocksGeo() {
  const g = WD.gl, gl = g.gl, a = []; WD.blkDirty = false;
  WD.bmap.forEach((ty, k) => {
    const [x, y, z] = k.split(',').map(Number), has = (i, j, l) => WD.bmap.has(wdKey(x + i, y + j, z + l)), f = [];
    if (!has(0, 1, 0)) f.push('top'); if (y > 0 && !has(0, -1, 0)) f.push('bot'); if (!has(1, 0, 0)) f.push('px'); if (!has(-1, 0, 0)) f.push('nx'); if (!has(0, 0, 1)) f.push('pz'); if (!has(0, 0, -1)) f.push('nz');
    if (f.length) wdBoxV(a, x - .5, y, z - .5, x + .5, y + 1, z + .5, BT[ty].c, f.join(','));
  });
  if (WD.blkV) gl.deleteBuffer(WD.blkV.b); WD.blkV = a.length ? wdVBO(g, a) : null;
}
function wdOutline(a, x, y, z, w = .04) {                 // قاب نازک دور یک خانه
  const e = .5 + .01, X = [x - e, x + e], Y = [y - .01, y + 1.01], Z = [z - e, z + e], c = [1, 1, 1];
  for (const yy of Y) for (const zz of Z) wdBoxV(a, X[0], yy - w / 2, zz - w / 2, X[1], yy + w / 2, zz + w / 2, c);
  for (const yy of Y) for (const xx of X) wdBoxV(a, xx - w / 2, yy - w / 2, Z[0], xx + w / 2, yy + w / 2, Z[1], c);
  for (const xx of X) for (const zz of Z) wdBoxV(a, xx - w / 2, Y[0], zz - w / 2, xx + w / 2, Y[1], zz + w / 2, c);
}
function wdBurstAt(x, y, z, col, n = 12) { WD.duck = WD.t + .6; for (let k = 0; k < n; k++) WD.parts.push({ x: x + (Math.random() - .5) * .8, y: y + Math.random() * .8, z: z + (Math.random() - .5) * .8, vx: (Math.random() - .5) * 4, vy: 1 + Math.random() * 3, vz: (Math.random() - .5) * 4, l: .6, c: col }); }
function wdGive(ty, n) { const M = wdM(); M[ty] = Math.min(999, (M[ty] || 0) + n); wdBarRender(); }
function wdMineNow() {
  const tg = WD.aim; if (!tg || WD.tb || WD.cine || WD.bag || WD.swing > .12) return;
  if (tg.k === 'ore') {
    const o = tg.o; if (o.gone) return; WD.swing = .38; o.hp--; chime('tick'); wdBurstAt(o.x, .2, o.z, [[.6, .62, .68], [.9, .9, .95]][Math.random() * 2 | 0], 8);
    if (o.hp <= 0) {
      o.gone = true; o.at = Date.now() + 60000 + Math.random() * 30000; (wdData().om = wdData().om || {})[o.i] = o.at; WD.oreDirty = true; const L = wdL(); L[o.l] = Math.min(99, (L[o.l] || 0) + 1); chime('good'); wdBurstAt(o.x, .2, o.z, [.9, .9, .95], 18);
      if (Math.random() < .5) { wdGive(2, 1); toast(`حرف «${o.l}» و یک سنگ به کوله رفت 🎒`); } else toast(`حرف «${o.l}» به کوله اضافه شد 🎒`); save(); wdBagRender();
    }
  } else if (tg.k === 'mt') {
    const key = wdKey(tg.x, tg.y, tg.z); WD.swing = .3; chime('tick'); WD.rockHp[key] = (WD.rockHp[key] || 2) - 1; wdBurstAt(tg.x, tg.y, tg.z, wdVein(tg.x, tg.y, tg.z) ? [.62, .64, .7] : [.55, .4, .28], 8);
    if (WD.rockHp[key] <= 0) { delete WD.rockHp[key]; const l = wdDig(tg.x, tg.y, tg.z); wdBurstAt(tg.x, tg.y, tg.z, l ? [.9, .9, .95] : [.5, .36, .24], 16); if (l) { chime('good'); toast(`حرف «${l}» به کوله اضافه شد 🎒`); wdBagRender(); } }
  } else if (tg.k === 'tree') {
    const key = tg.x + ',' + tg.z; WD.swing = .38; chime('tick'); WD.treeHp[key] = (WD.treeHp[key] || 3) - 1; wdBurstAt(tg.x, 1.5, tg.z, [.5, .36, .2], 8);
    if (WD.treeHp[key] <= 0) { delete WD.treeHp[key]; const d = wdData(); (d.tr = d.tr || []).push(key); if (d.tr.length > 600) d.tr.shift(); WD.rm.add(key); wdStatic(); wdGive(3, 4); wdGive(4, 3); wdBurstAt(tg.x, 2, tg.z, [.4, .75, .3], 24); chime('good'); toast('۴ چوب و ۳ برگ به دست آمد 🪵'); save(); }
  } else if (tg.k === 'blk') {
    const ty = WD.bmap.get(wdKey(tg.x, tg.y, tg.z)); WD.swing = .3; wdSetBlock(tg.x, tg.y, tg.z, 0); wdGive(ty, 1); wdBurstAt(tg.x, tg.y, tg.z, BT[ty].c, 14); chime('tick'); wdBlocksSave();
  } else if (tg.k === 'gnd') {
    WD.swing = .3; wdGive(1, 1); wdBurstAt(tg.x, 0, tg.z, BT[1].c, 8); chime('tick'); save();
  }
}
function wdPlaceNow() {
  const c = WD.placeC, ty = WD.sel; if (!c || WD.tb || WD.cine || WD.bag) return; const M = wdM();
  if (!(M[ty] > 0)) { toast('از این ماده نداری'); return; }
  M[ty]--; if (!M[ty]) delete M[ty]; wdSetBlock(c.x, c.y, c.z, ty); wdBlocksSave(); chime('good'); wdBurstAt(c.x, c.y, c.z, BT[ty].c, 6); WD.swing = .2; wdBarRender();
}
function wdBarRender() {
  const e = $('#wdBar'); if (!e) return; const M = wdM(); e.hidden = !!(WD.tb || WD.bag || WD.cine);
  e.innerHTML = Object.keys(BT).map(k => `<button class="wd-slotb${+k === WD.sel ? ' on' : ''}" data-act="wdSel" data-t="${k}" aria-label="${BT[k].n}"><i style="background:rgb(${BT[k].c.map(v => v * 255 | 0)})"></i><small>${fa(M[k] || 0)}</small></button>`).join('');
}

/* ---- زنجیرهٔ حروف ---- */
function wdChainTargets() {                              // جای مکعب‌ها: جلوی بازیکن، حرف اول سمت راست (جهت خواندن)
  const p = WD.pl, n = WD.chain.length, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), f = [-sn, -cs], r = [cs, -sn], d = 3.2, sp = .8;
  return WD.chain.map((c, i) => { const off = ((n - 1) / 2 - i) * sp; return [p.x + f[0] * d + r[0] * off, p.z + f[1] * d + r[1] * off]; });
}
function wdPush(l) {
  const L = wdL(); if (!L[l] || WD.chain.length >= 12) return;
  if (!wdLex().pre.has(wdChainStr() + l)) { chime('bad'); toast(WD.chain.length ? 'این حرف به کلمهٔ در دستت نمی‌چسبد' : 'کلمه‌ای از حفظ‌هایت با این حرف شروع نمی‌شود'); return; }
  L[l]--; if (!L[l]) delete L[l]; const p = WD.pl, c = { l, x: p.x, y: p.h + 1.1, z: p.z }; WD.chain.push(c); save(); chime('good');
  if (wdChainWords().length) { toast('کلمه کامل شد! ✅ حالا هلش بده تا میز کلمه‌سازی 🔨'); chime('big'); }
  wdChainUI(); wdBagRender();
}
function wdUnpush(all) { const L = wdL(); do { const c = WD.chain.pop(); if (!c) break; L[c.l] = (L[c.l] || 0) + 1; } while (all && WD.chain.length); save(); wdChainUI(); wdBagRender(); }
function wdChainUI() {
  const e = $('#wdHand'); if (!e) return; const n = WD.chain.length; e.hidden = !n;
  if (n) { const ok = wdChainWords().length; e.textContent = `🔤 ${wdChainStr().split('').join(' ')}${ok ? ' ✅ کلمه کامل است؛ ببرش میز کلمه‌سازی' : ''}${wdChainSturdy() ? ' 🛡️' : ''}`; e.classList.toggle('ok', !!ok); }
  wdActBtn();
}
function wdScatter() {                                   // به مانع خورد: حروف جدا جدا در هوا معلق می‌مانند
  if (!WD.chain.length) return; const p = WD.pl;
  WD.chain.forEach(c => { for (let k = 0; k < 14; k++) { const an = Math.random() * 6.3, r = 1.5 + Math.random() * 3, x = c.x + Math.cos(an) * r, z = c.z + Math.sin(an) * r; if (!wdBlocked(x, z, .3, 'chain') && Math.hypot(x - p.x, z - p.z) > 2.2) { WD.loose.push({ l: c.l, x, z, y: 1.1 + Math.random() * .8, ph: Math.random() * 6, rd: WD.t + 1.3 }); return; } } WD.loose.push({ l: c.l, x: c.x, z: c.z, y: 1.3, ph: 0, rd: WD.t + 1.3 }); });
  for (let k = 0; k < 24; k++) WD.parts.push({ x: p.x - Math.sin(p.yaw) * 2.6, y: 1.2, z: p.z - Math.cos(p.yaw) * 2.6, vx: (Math.random() - .5) * 7, vy: 2 + Math.random() * 4, vz: (Math.random() - .5) * 7, l: .9, c: [1, .8, .3] });
  WD.chain = []; chime('bad'); toast('حروف از هم پاشید! جمعشان کن'); wdChainUI();
}
function wdMineTick(dt) {
  const p = WD.pl, L = wdL();
  for (const o of WD.ores) if (o.gone && Date.now() >= o.at && Math.hypot(o.x - p.x, o.z - p.z) > 1.5) { wdRoll(o); delete (wdData().om || {})[o.i]; WD.oreDirty = true; }
  if (WD.loose.length) { const keep = []; for (const l of WD.loose) { if (WD.t > (l.rd || 0) && Math.hypot(l.x - p.x, l.z - p.z) < 1.6 && Math.abs(l.y - (p.h + 1.2)) < 2) { L[l.l] = Math.min(99, (L[l.l] || 0) + 1); chime('good'); save(); wdBagRender(); } else keep.push(l); } WD.loose = keep; }
  { const r = WD.tb || WD.cine || WD.bag || WD.map ? { t: null, place: null } : wdRay(); WD.aim = r.t; WD.placeC = r.place; }
  const b = $('#wdMine'), cr = $('.wd-cross'); if (b) { b.hidden = !WD.aim; if (WD.aim) b.textContent = '⛏️ بکن'; } const pb = $('#wdPlace'); if (pb) { pb.hidden = !WD.placeC || !((wdM()[WD.sel] || 0) > 0); } if (cr) cr.classList.toggle('hit', !!WD.aim);
  if (WD.swing > 0) WD.swing -= dt;
  if (WD.oreDirty) wdOreGeo();
  if (WD.blkDirty) wdBlocksGeo();
  for (let i = WD.blocks.length - 1; i >= 0; i--) {                      // بلوک کلمه: رفتن به سمتش = رفتن به کوله
    const k = WD.blocks[i]; if (WD.t - k.t0 > .7 && Math.hypot(k.x - p.x, k.z - p.z) < 2.6) { wdTakeBlock(k); WD.blocks.splice(i, 1); }
  }
}
function wdTakeBlock(k) {
  const inv = wdInv(), q = wdK(k.w); inv[q] = Math.min(99, (inv[q] || 0) + 1); save(); chime('big'); toast(`بلوک «${k.w}» به کوله رفت 🎒`);
  try { WD.gl.gl.deleteTexture(k.tex); } catch (e) { } wdBagRender();
}

/* ---- میز کلمه‌سازی ---- */
function wdWordTexture(w) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#f4e7c3'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#b9894a'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 246); c.strokeStyle = 'rgba(120,80,20,.25)'; c.lineWidth = 3; c.strokeRect(22, 22, 212, 212);
  c.fillStyle = '#3b2a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; let fs = 92; c.font = `${fs}px "Scheherazade New",serif`;
  while (c.measureText(w).width > 200 && fs > 24) { fs -= 4; c.font = `${fs}px "Scheherazade New",serif`; }
  c.fillText(w, 128, 140); return wdTexCanvas(WD.gl, cv, false);
}
function wdCubeGeo() {
  if (WD.tex.cube2) return WD.tex.cube2; const a = [], h = 1, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], q = (f, p) => { const s = SHADE[f]; [0, 1, 2, 0, 2, 3].forEach(i => a.push(p[i][0], p[i][1], p[i][2], uv[i][0], uv[i][1], s, s, s)); };
  q('top', [[-h, 2, h], [h, 2, h], [h, 2, -h], [-h, 2, -h]]); q('pz', [[-h, 0, h], [h, 0, h], [h, 2, h], [-h, 2, h]]); q('nz', [[h, 0, -h], [-h, 0, -h], [-h, 2, -h], [h, 2, -h]]);
  q('px', [[h, 0, h], [h, 0, -h], [h, 2, -h], [h, 2, h]]); q('nx', [[-h, 0, -h], [-h, 0, h], [-h, 2, h], [-h, 2, -h]]);
  return WD.tex.cube2 = wdVBO(WD.gl, a);
}
function wdWordBuild() {                                 // دکمهٔ «ساخت بلوک کلمه» کنار میز کلمه‌سازی
  const cands = wdChainWords(); if (!cands.length || WD.tb) return;
  if (cands.length > 1) { WD.tb = { msg: '', cands }; wdOv(); return; }
  wdMakeBlock(cands[0]);
}
function wdMakeBlock(w) {
  const t = wdTables().find(x => x.k === 'work'), n = WD.chain.length; WD.chain = []; WD.tb = null; wdOv();
  const k = { w, x: t.x + 3.4, z: t.y, t0: WD.t, tex: wdWordTexture(w) }; WD.blocks.push(k);
  for (let i = 0; i < 40; i++) { const an = Math.random() * 6.3; WD.parts.push({ x: k.x, y: 1, z: k.z, vx: Math.cos(an) * (2 + Math.random() * 4), vy: 2 + Math.random() * 5, vz: Math.sin(an) * (2 + Math.random() * 4), l: 1, c: [[1, .8, .3], [1, 1, .8], [.6, .9, .7]][i % 3] }); }
  playWordText(w);   chime('big'); toast(`بلوک «${w}» ساخته شد! برو سمتش تا در کوله بیفتد`); wdChainUI(); wdBagRender();
}

/* ---- کوله ---- */
function wdBagOpen(v) { WD.bag = v; setTimeout(wdBarRender, 0); WD.keys = {}; WD.mvec = { x: 0, y: 0 }; const e = $('#wdBag'); if (e) e.hidden = !v; if (v) wdBagRender(); wdActBtn(); }
function wdBagRender() {
  const e = $('#wdBag'); if (!e || !WD.bag) return; const L = wdL(), inv = wdInv(), lex = wdLex(), s = wdChainStr();
  const ls = Object.keys(L).filter(k => L[k] > 0).sort(), bl = Object.keys(inv).filter(k => inv[k] > 0);
  const ok = wdChainWords().length;
  e.innerHTML = `<div class="wd-bagbox"><div class="wd-h"><b>🎒 کوله</b><span class="wd-chain" dir="rtl">${s ? s.split('').map(c => `<i>${esc(c)}</i>`).join('') : '<small>حرف اولِ کلمه‌ای که حفظ کرده‌ای را بزن</small>'}${ok ? ' ✅' : ''}</span>
    <button class="wd-b" data-act="wdUndo" aria-label="برگرداندن">↩︎</button><button class="x" data-act="wdBagClose" aria-label="بستن">✕</button></div>
    <div class="wd-letters" dir="rtl">${ls.length ? ls.map(k => `<button class="wd-lt${lex.pre.has(s + k) ? '' : ' dim'}" data-act="wdLetter" data-l="${esc(k)}">${esc(k)}<small>${fa(L[k])}</small></button>`).join('') : '<p class="wd-sub">کوله خالی است. به معدن ⛏️ یا کوه‌های دور برو و حرف بکن.</p>'}</div>
    ${bl.length ? `<p class="wd-sub">بلوک‌های کلمه:</p><div class="wd-words">${bl.map(k => `<div class="wd-wc ok"><span class="q">${esc(wdShow(k))}</span><small>× ${fa(inv[k])}</small></div>`).join('')}</div>` : ''}</div>`;
}
/* ---------- ساخت (پایان میز) ---------- */
function wdAnimAudio(a) { stopAudio(); (a.i === 0 ? playBism(a.b.s) : playAyah(a.b.s, a.i)).catch(() => { }); }
function wdBuild(tb) {
  let b = wdB(tb.s), i;
  if (tb.a === 0) { const sp = wdSpot(tb.s); if (!sp) { toast('جای خالی برای برج تازه نیست'); return false; } b = { s: tb.s, x: sp.x, y: sp.y, n: 0 }; wdData().b.push(b); i = 0; wdStatic(); }
  else { b.n++; i = b.n; }
  save(); wdLod(true);
  WD.anim = { b, i, t0: WD.t + 1.2, hit: false }; WD.cine = { b, until: WD.t + 5.5 }; wdActBtn();
  chime('big'); wdInfo();
  return true;
}

/* ---------- کلمه، حرف و انبار ----------
   حرف‌ها بدون حرکت‌اند (ل با فتحه و کسره یکی است) و ا/أ/إ/آ/ٱ و ی/ى یکی حساب می‌شوند.
   کوله: P().wd.L = { حرف: تعداد }، P().wd.inv = { کلمه (با حرکت): تعداد بلوک‌های کلمهٔ ۲×۲×۲ }. */
const wdWordsOf = (s, a) => a === 0 ? BISM.split(' ') : words(s, a);
const WMARKS = /[ً-ٰٟۖ-ۭـ]/g;
const wdLet = w => [...w.replace(WMARKS, '').replace(/\s/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')];
const wdK = w => wdLet(w).join('');                       // کلید کلمه: فقط حروف پایه (حرکات و شکل الف/ی بی‌اثر)
const wdInv = () => {
  const d = wdData(); if (!d.inv) d.inv = {};
  for (const k of Object.keys(d.inv)) { const n = wdK(k); if (n !== k) { if (n) d.inv[n] = Math.min(99, (d.inv[n] || 0) + d.inv[k]); delete d.inv[k]; } }
  return d.inv;
};
const wdShow = (k, pref) => { const w = (pref || []).find(x => wdK(x) === k); if (w) return w; try { const g = wdLex().map.get(k); if (g) return g.values().next().value; } catch (e) { } return k; };
const wdL = () => { const d = wdData(); if (!d.L) d.L = {}; return d.L; };
const wdLsum = () => Object.values(wdL()).reduce((a, b) => a + b, 0);
const wdNeed = want => { const n = {}; want.forEach(w => { const k = wdK(w); n[k] = (n[k] || 0) + 1; }); return n; };
const wdMissing = want => { const n = wdNeed(want), inv = wdInv(); let m = 0; for (const w in n) m += Math.max(0, n[w] - (inv[w] || 0)); return m; };
function wdTargets() {                                   // چه چیزی را می‌شود ساخت: بسم‌الله سورهٔ تازه، یا آیهٔ بعدی برج
  const out = [];
  for (const s of PATH) {
    if (!learned(s, 1)) continue; const b = wdB(s);
    if (!b) out.push({ s, a: 0 }); else if (b.n < byId[s].v.length && learned(s, b.n + 1)) out.push({ s, a: b.n + 1 });
  }
  return out;
}
function wdLex() {                                       // واژگان حفظ‌شده: رشتهٔ حرف‌ها ← کلمه‌ها، و پیشوندهای مجاز
  const ks = Object.keys(P().ay), sig = ks.length;
  if (WD.lex && WD.lex.sig === sig) return WD.lex;
  const map = new Map(), pre = new Set(), sp = new Set(), add = (w, strong) => {
    const k = wdLet(w).join(''); if (!k) return;
    if (!map.has(k)) map.set(k, new Set()); map.get(k).add(w);
    for (let i = 1; i <= k.length; i++) { pre.add(k.slice(0, i)); if (strong) sp.add(k.slice(0, i)); }
  };
  if (sig) BISM.split(' ').forEach(w => add(w, true));                                       // بسم‌الله بخشی از هر سوره است
  ks.forEach(key => { const [s, a] = key.split(':').map(Number); if (!byId[s] || !byId[s].v[a - 1]) return; const ws = words(s, a); ws.forEach((w, i) => add(w, a === 1 && i === 0)); });
  return WD.lex = { sig, map, pre, sp };
}
const wdChainStr = () => WD.chain.map(c => c.l).join('');
const wdChainWords = () => { const m = wdLex().map.get(wdChainStr()); return m ? [...m] : []; };
const wdChainSturdy = () => WD.chain.length > 0 && wdLex().sp.has(wdChainStr());
/* ---------- میز آیه‌سازی (رابط) ---------- */
function wdTableInit(t) {
  t.want = wdWordsOf(t.s, t.a); t.slots = t.want.map(() => -1); t.inv = []; t.bad = null;
  const inv = wdInv(); Object.keys(inv).forEach(w => { for (let i = 0; i < inv[w]; i++) t.inv.push({ id: t.inv.length, t: w, used: -1 }); });
  t.inv = shuffle(t.inv).map((x, id) => ({ ...x, id }));
}
function wdOpen(t) {
  if (t.k === 'work') { if (wdChainWords().length) wdWordBuild(); else toast('اول از کوله 🎒 حروف را بچین تا کلمه کامل شود، بعد هلش بده اینجا'); return; }
  stopAudio(); WD.keys = {}; WD.mvec = { x: 0, y: 0 };
  if (t.k === 'plaza') {
    const ok = PATH.filter(s => !wdB(s) && learned(s, 1));
    if (!ok.length) WD.tb = { msg: wdData().b.length ? 'همهٔ سوره‌هایی که آیهٔ اولشان را حفظ کرده‌ای برج دارند! آیهٔ اول سورهٔ بعدی را بکار تا برج تازه بسازی.' : 'برای ساختن اولین برج، باید آیهٔ اول یک سوره را حفظ کرده باشی. اول از سورهٔ ناس شروع کن.', learn: { s: PATH.find(s => !learned(s, 1)) || PATH[0], a: 1 } };
    else WD.tb = { k: 'plaza', pick: ok, s: ok[0], a: 0 };
  } else {
    const b = wdB(t.s), a = b.n + 1, len = byId[b.s].v.length;
    if (a > len) WD.tb = { msg: `🎉 برج سورهٔ ${byId[b.s].fa} کامل است!` };
    else if (!learned(b.s, a)) WD.tb = { msg: `آیهٔ ${fa(a)} سورهٔ ${byId[b.s].fa} را هنوز حفظ نکرده‌ای. اول آن را بکار، بعد برگرد و طبقه‌اش را بساز.`, learn: { s: b.s, a } };
    else WD.tb = { k: 'bt', s: b.s, a };
  }
  if (WD.tb.k) wdTableInit(WD.tb);
  wdOv(); wdActBtn();
}
function wdOv() {
  setTimeout(wdBarRender, 0); const o = $('#wdOv'); if (!o) return; const t = WD.tb; if (!t) { o.hidden = true; o.innerHTML = ''; return; }
  o.hidden = false;
  if (t.cands) { o.innerHTML = `<div class="wd-card-box"><div class="wd-h"><b>کدام کلمه؟</b><button class="x" data-act="wdClose" aria-label="بستن">✕</button></div><p class="wd-sub">این حرف‌ها چند کلمه می‌شوند؛ یکی را برای ساخت بلوک انتخاب کن:</p><div class="wd-words">${t.cands.map(w => `<button class="wd-wc" data-act="wdPickW" data-w="${esc(w)}"><span class="q">${esc(w)}</span></button>`).join('')}</div></div>`; return; }
  if (t.msg) { o.innerHTML = `<div class="wd-card-box"><p class="wd-msg">${esc(t.msg)}</p>${t.learn ? '<button class="btn" data-act="wdLearn">یاد بگیریم</button>' : ''}<button class="btn ghost" data-act="wdClose">باشه</button></div>`; return; }
  const title = t.a === 0 ? `بسم‌الله سورهٔ ${byId[t.s].fa}` : `آیهٔ ${fa(t.a)} سورهٔ ${byId[t.s].fa}`;
  const pick = t.pick && t.pick.length > 1 ? `<div class="wd-pick">${t.pick.map(s => `<button class="wd-chip" data-act="wdSur" data-s="${s}" ${s === t.s ? 'aria-pressed="true"' : ''}>${esc(byId[s].fa)}</button>`).join('')}</div>` : '';
  const slots = t.slots.map((id, i) => id < 0 ? `<span class="wd-slot" aria-label="جای خالی"></span>` : `<button class="wd-slot full${t.bad && t.bad.includes(i) ? ' bad' : ''}" data-act="wdSlot" data-i="${i}">${esc(wdShow(t.inv[id].t, t.want))}</button>`).join('');
  const inv = t.inv.map(w => w.used < 0 ? `<button class="wd-w" data-act="wdPick" data-id="${w.id}">${esc(wdShow(w.t, t.want))}</button>` : `<span class="wd-w gone" aria-hidden="true"></span>`).join('');
  const miss = wdMissing(t.want), note = miss ? `<p class="wd-msg warn">🔨 ${fa(miss)} بلوک کلمه کم داری؛ حروفش را از معدن ⛏️ بیاور و در میز کلمه‌سازی بساز.</p>` : '';
  o.innerHTML = `<div class="wd-card-box"><div class="wd-h"><b>${title}</b><button class="x" data-act="wdClose" aria-label="بستن">✕</button></div>${pick}
    <p class="wd-sub">مکعب‌های کلمه را به‌ترتیب روی میز بچین. متن آیه نمایش داده نمی‌شود: از حفظ بچین!</p>${note}
    <button class="btn ghost wd-hear" data-act="wdHear">🔊 بشنوم</button>
    <div class="wd-slots" dir="rtl">${slots}</div><div class="wd-inv" dir="rtl">${inv}</div></div>`;
}
function wdCheck() {
  const t = WD.tb; if (t.slots.some(i => i < 0)) return;
  const bad = []; t.slots.forEach((id, i) => { if (t.inv[id].t !== wdK(t.want[i])) bad.push(i); });
  if (bad.length) {
    t.bad = bad; wdOv(); chime('bad');
    setTimeout(() => { if (WD.tb !== t) return; bad.forEach(i => { t.inv[t.slots[i]].used = -1; t.slots[i] = -1; }); t.bad = null; wdOv(); }, 650);
    return;
  }
  const tb = WD.tb, inv = wdInv(); t.want.forEach(w => { const q = wdK(w); inv[q] = (inv[q] || 1) - 1; if (inv[q] <= 0) delete inv[q]; });       // مکعب‌ها در برج مصرف می‌شوند
  wdOv(); stopAudio();
  setTimeout(() => { if (WD.tb !== tb) return; WD.tb = null; wdOv(); wdBuild(tb); }, 450);
}
function wdTowers() {
  const o = $('#wdOv'), bs = wdData().b; WD.tb = { msg: '' }; o.hidden = false;
  o.innerHTML = `<div class="wd-card-box"><div class="wd-h"><b>برج‌ها</b><button class="x" data-act="wdClose" aria-label="بستن">✕</button></div><div class="wd-pick">
    <button class="wd-chip" data-act="wdGo" data-s="0">🧱 میدان</button><button class="wd-chip" data-act="wdGo" data-s="-1">⛏️ معدن</button>${(wdData().mt || []).map((k, n) => `<button class="wd-chip" data-act="wdGo" data-s="${-10 - k}">⛰️ کوه ${fa(n + 1)}</button>`).join('')}${bs.map(b => `<button class="wd-chip" data-act="wdGo" data-s="${b.s}">${esc(byId[b.s].fa)} — ${fa(b.n)} آیه</button>`).join('')}</div></div>`;
}
const wdGo = s => {
  const p = WD.pl; WD.tb = null; wdOv();
  if (s <= -10) { const m = W_MTS[-10 - s], q = wdMtMouth(m, 4); p.x = q.x; p.z = q.z; p.yaw = Math.atan2(m.dx, m.dz); p.pit = -.05; } else if (s < 0) { p.x = W_MINE.x - 16; p.z = W_MINE.y; p.yaw = -Math.PI / 2; } else if (!s) { p.x = 2; p.z = 5; p.yaw = .38; } else { const b = wdB(s); if (b) { p.x = b.x + 6.5; p.z = b.y + 9; p.yaw = Math.atan2(p.x - (b.x + 8), p.z - (b.y + 8)) + Math.PI; } }
  WD.eye = null; wdActBtn();
};

/* ---------- نما و ورودی ---------- */
VIEW.world = () => `<div class="wd" id="wd">
  <div class="rn-top"><button class="x" data-act="wdQuit" aria-label="خروج">✕</button><b class="rn-pill" id="wdInfo"></b><span></span><button class="wd-b" data-act="wdInv" aria-label="انبار">🎒</button><button class="wd-b" data-act="wdTowers" aria-label="برج‌ها">🧭</button><button class="wd-b" data-act="wdMap" aria-label="نقشه">🗺️</button><button class="wd-b" id="wdMute" data-act="wdMute" aria-label="صدا">🔊</button></div>
  <div class="rn-stage wd-stage" id="wdStage"><canvas id="wdcv" aria-label="شهر حروف"></canvas><i class="wd-cross" aria-hidden="true"></i><div id="wdTip" class="wd-tip" hidden></div><i id="wdJs" class="wd-js" hidden><u></u></i>
    <div id="wdHand" class="wd-hand" hidden></div><div id="wdQ" class="wd-q" hidden></div><div id="wdQD" class="wd-qd" hidden></div><div id="wdBag" class="wd-bag" hidden></div><div id="wdBar" class="wd-bar"></div><button id="wdMapOk" class="wd-mapok" data-act="wdMapOk" hidden>✔ انتقال به اینجا</button><button id="wdPlace" class="wd-place" data-act="wdPlace" hidden>🧱 بگذار</button><button id="wdMine" class="wd-mine" data-act="wdMine" hidden></button><button id="wdJump" class="wd-jump" data-act="wdJump" aria-label="پرش">⤒</button><button id="wdAct" class="wd-act" data-act="wdAct" hidden></button><div id="wdOv" class="wd-ov" hidden></div></div></div>`;
VIEW.world_after = () => {
  WD.cv = $('#wdcv'); wdSize(); wdInfo(); WD.tb = null; WD.near = null; WD.cine = null; WD.anim = null; WD.map = false; WD.msel = null; WD.mt = null; WD.mc = { x: 0, z: 0 }; WD.px = { s: 0, cool: {}, on: false, pos: {}, done: {}, wasIn: {} }; wdMuteUI();
  try { WD.gl = wdGLInit(WD.cv); } catch (e) { WD.gl = null; }
  if (!WD.gl) { wdTip('گوشی یا مرورگر شما WebGL را پشتیبانی نمی‌کند.'); return; }
  const g = WD.gl, gl = g.gl; WD.tex = { block: wdTexCanvas(g, wdBlockTex(), true) }; WD.dyn = gl.createBuffer();
  const wc = document.createElement('canvas'); wc.width = wc.height = 2; wc.getContext('2d').fillStyle = '#fff'; wc.getContext('2d').fillRect(0, 0, 2, 2); WD.tex.white = wdTexCanvas(g, wc, false);
  gl.bindTexture(gl.TEXTURE_2D, WD.tex.block); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  WD.ores = []; WD.loose = []; WD.atlas = null; WD.oreV = null; WD.treeHp = {}; WD.rockHp = {}; WD.dug = new Set(wdData().dug || []); WD.mtV = []; WD.mtR = []; wdBlocksLoad(); WD.blkV = null; WD.chain = []; WD.blocks = []; WD.swing = 0; WD.bag = false; WD.lex = null; WD.dyn2 = gl.createBuffer(); wdStatic(); WD.fontOK = false; wdOresInit(); W_MTS.forEach((_, k) => wdMtGeo(k)); wdBarRender(); WD.q = { t: 0, sig: '' }; const q0 = wdStage(wdQEval(true).q);
  (document.fonts && document.fonts.load ? document.fonts.load('30px "Scheherazade New"').catch(() => { }) : Promise.resolve()).then(() => { WD.fontOK = true; if (WD.atlas && R().name === 'world') { WD.atlas = null; wdOreGeo(); W_MTS.forEach((_, k) => wdMtGeo(k)); } });
  if (!WD.loop) { WD.loop = true; WD.last = 0; requestAnimationFrame(wdFrame); }
  if (!WD.tip && q0 >= 5) { WD.tip = 1; wdTip('چپ صفحه را بکش تا راه بروی، راست را بکش تا نگاه کنی. به معدن ⛏️ برو (🧭) و حرف بکن'); setTimeout(() => wdTip(''), 7000); }
  const st = $('#wdStage'), js = $('#wdJs');
  st.addEventListener('pointerdown', e => {
    if (e.target.closest('button,.wd-ov') || WD.tb) return; const r = st.getBoundingClientRect(), x = e.clientX - r.left;
    const role = WD.map ? 'pan' : e.pointerType === 'mouse' ? 'look' : (x < r.width / 2 ? 'move' : 'look'); WD.ptr.set(e.pointerId, { role, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY });
    try { st.setPointerCapture(e.pointerId); } catch (_) { }
    if (role === 'move') { js.hidden = false; js.style.left = (x - 40) + 'px'; js.style.top = (e.clientY - r.top - 40) + 'px'; }
  });
  st.addEventListener('pointermove', e => {
    const q = WD.ptr.get(e.pointerId); if (!q || WD.cine) return;
    if (q.role === 'pan') { const s = 165 / WD.H, c = W_LIM - 40; WD.mc.x = Math.max(-c, Math.min(c, WD.mc.x - (e.clientX - q.lx) * s)); WD.mc.z = Math.max(-c, Math.min(c, WD.mc.z - (e.clientY - q.ly) * s)); q.lx = e.clientX; q.ly = e.clientY; }
    else if (q.role === 'look') { WD.pl.yaw -= (e.clientX - q.lx) * .006; WD.pl.pit = Math.max(-1.3, Math.min(1.3, WD.pl.pit - (e.clientY - q.ly) * .006)); q.lx = e.clientX; q.ly = e.clientY; }
    else { let dx = e.clientX - q.x0, dy = e.clientY - q.y0; const l = Math.hypot(dx, dy), m = 46; if (l > m) { dx *= m / l; dy *= m / l; } WD.mvec = { x: Math.abs(dx) < 6 ? 0 : dx / m, y: Math.abs(dy) < 6 ? 0 : dy / m }; const k = js.firstChild; k.style.transform = `translate(${dx}px,${dy}px)`; }
  });
  const end = e => { const q = WD.ptr.get(e.pointerId); if (!q) return; if (q.role === 'pan' && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 8) wdMapTap(e.clientX, e.clientY); else if (q.role === 'look' && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 8 && WD.aim) wdMineNow(); WD.ptr.delete(e.pointerId); if (q.role === 'move') { WD.mvec = { x: 0, y: 0 }; js.hidden = true; js.firstChild.style.transform = ''; } };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
};
window.addEventListener('resize', () => { if (R().name === 'world') wdSize(); });
window.addEventListener('keydown', e => {
  if (R().name !== 'world') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(k)) e.preventDefault();
  if (k === 'm' && !WD.tb && !WD.cine) { wdMap(); return; }
  if (WD.map) { if (k === 'Escape') wdMap(); return; }
  WD.keys[k] = true; if (e.shiftKey) WD.keys.Shift = true;
  if (['1', '2', '3', '4'].includes(k)) { WD.sel = +k; wdBarRender(); }
  if ((k === 'g' || k === 'q') && WD.placeC && !WD.tb && !WD.cine) { wdPlaceNow(); e.preventDefault(); }
  if ((k === 'f' || k === 'e' || k === 'Enter') && WD.aim && !WD.tb && !WD.cine) { wdMineNow(); e.preventDefault(); }
  else if ((k === 'e' || k === 'Enter') && WD.near && !WD.tb && !WD.cine) { wdOpen(WD.near); e.preventDefault(); }
  if (k === 'Escape') { WD.tb = null; wdOv(); wdActBtn(); }
});
window.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; WD.keys[k] = false; if (k === 'Shift') WD.keys.Shift = false; });
window.addEventListener('blur', () => { WD.keys = {}; });

/* ============ فاز ۵: نقشه، جابه‌جایی برج سورهٔ کامل، صدای نزدیکی ============ */
const W_HEAR = 20;                                        // شنیده‌شدن: ۱۰۰٪ کنار برج، کاهش خطی تا صفر در ۲۰ واحد
const wdDone = b => b.n >= byId[b.s].v.length;
function wdMuteUI() { const e = $('#wdMute'); if (e) e.textContent = S.set.wdMute ? '🔇' : '🔊'; }
function wdMute() { S.set.wdMute = !S.set.wdMute; save(); wdMuteUI(); if (S.set.wdMute) wdProxStop(); wdTip(S.set.wdMute ? 'صدای نزدیکی برج‌ها خاموش شد' : 'صدای نزدیکی برج‌ها روشن شد'); setTimeout(() => wdTip(''), 2000); }
const W_FAR = 100;                                        // دورتر از این، پخش قطع می‌شود؛ تا آن‌جا بی‌صدا ادامه دارد
function wdProxStop() {
  const px = WD.px; try { AU.volume = 1; } catch (e) { } if (!px || !px.on) return;
  const t = AU.currentTime; if (t > 0) px.pos[px.s] = t; px.on = false; if (px.tok === playTok) stopAudio();
}
async function wdProxPlay(b) {                           // از ابتدای سوره تا پایان آخرین آیهٔ ساخته‌شده (یا از جای قبلی ادامه)
  const px = WD.px, tok = ++playTok; px.on = true; px.s = b.s; px.tok = tok; AU.pause();
  await loadTimings(); if (tok !== playTok) return;
  let st = 0, en = null;
  if (b.n === 0) { const q = bismSpan(b.s); if (!q) { px.on = false; px.cool[b.s] = WD.t + 120; return; } st = q[0]; en = q[1]; }
  else { const sp = wdDone(b) ? null : tSpan(b.s, b.n); st = timings && timings.v === 2 && timings[b.s] ? timings[b.s][0] : 0; en = sp ? sp[1] : null; }
  const pos = px.pos[b.s] || 0, from = pos > st + .2 && (en == null || pos < en - .4) ? pos : st;
  try { AU.volume = 0; } catch (e) { }
  const r = await playUrl(suUrl(b.s), from, en, tok);
  if (px.tok !== tok || r === 'cancel') return;
  px.on = false; px.pos[b.s] = 0; try { AU.volume = 1; } catch (e) { }
  if (r === 'ended') { px.done[b.s] = true; px.wasIn[b.s] = Math.hypot(WD.pl.x - b.x, WD.pl.z - b.y) <= W_HEAR; }
  else px.cool[b.s] = WD.t + (r === 'blocked' ? 5 : 60);
}
function wdProx() {
  const px = WD.px; if (!px) return; const p = WD.pl; let nb = null, nd = 1e9;
  for (const b of wdData().b) {
    const d = Math.hypot(p.x - b.x, p.z - b.y); if (d < nd) { nd = d; nb = b; }
    if (px.done[b.s]) { if (d <= W_HEAR) { if (!px.wasIn[b.s]) px.done[b.s] = false; } else px.wasIn[b.s] = false; }   // تمام‌شده: فقط پس از خروج از محدوده و ورود دوباره
  }
  if (WD.tb || WD.cine || WD.anim || S.set.wdMute || S.set.sound === false) { if (px.on) wdProxStop(); return; }
  if (!nb || nd > W_FAR) { if (px.on) wdProxStop(); return; }
  if (px.on && px.s !== nb.s) wdProxStop();
  if (px.on) {
    const v = Math.max(0, 1 - nd / W_HEAR) * (WD.t < (WD.duck || 0) ? .35 : 1); try { AU.volume = v; } catch (e) { } return;
  }
  if (px.done[nb.s] || WD.t < (px.cool[nb.s] || 0)) return;
  wdProxPlay(nb).catch(() => { });
}
function wdMap() {
  if (WD.tb || WD.cine || WD.bag) return; WD.map = !WD.map; WD.msel = null; WD.mt = null; WD.ret = .6; WD.ptr.clear(); WD.mvec = { x: 0, y: 0 }; const c = W_LIM - 40; WD.mc = { x: Math.max(-c, Math.min(c, WD.pl.x)), z: Math.max(-c, Math.min(c, WD.pl.z)) };
  const e = $('#wd'); if (e) e.classList.toggle('map', WD.map); wdMapUI();
  if (WD.map) { const n = wdData().b.filter(wdDone).length; wdTip(n ? 'نقشه: برجِ کامل‌شده را لمس کن تا جابه‌جایش کنی. با کشیدن، نقشه را بلغزان' : 'نقشه: هنوز سورهٔ کامل نداری. با کشیدن نقشه را بلغزان'); } else wdTip('');
  wdActBtn();
}
function wdMapUI() { const b = $('#wdMapOk'); if (b) b.hidden = !(WD.map && WD.msel && WD.mt && !WD.mbad); }
function wdMoveCheck(b, x, z) {
  if (Math.abs(x) > W_LIM - 10 || Math.abs(z) > W_LIM - 10) return 'خیلی نزدیک لبهٔ دنیاست';
  if (Math.hypot(x - W_PLAZA.x, z - W_PLAZA.y) < 18) return 'خیلی نزدیک میدان است';
  if (Math.hypot(x - W_MINE.x, z - W_MINE.y) < 28 || wdMtAt(x, z, 10)) return 'خیلی نزدیک معدن است';
  for (const o of wdData().b) if (o !== b && Math.hypot(x - o.x, z - o.y) < W_GAP) return `باید دست‌کم ${fa(W_GAP)} واحد از برج «${byId[o.s].fa}» دور باشد`;
  for (const k of WD.bmap.keys()) { const q = k.split(',').map(Number); if ((Math.abs(q[0] - x) < 7.5 && Math.abs(q[2] - z) < 7.5) || (Math.abs(q[0] - x - 8) < 3 && Math.abs(q[2] - z - 8) < 3)) return 'بلوک‌هایی که ساخته‌ای آنجا هست'; }
  return '';
}
function wdGround(cx, cy) {
  const st = $('#wdStage'), r = st.getBoundingClientRect(), e = WD.eye, l = WD.look; let f = [l[0] - e[0], l[1] - e[1], l[2] - e[2]]; const fl = Math.hypot(...f); f = f.map(v => v / fl);
  let rt = [-f[2], 0, f[0]]; const rl = Math.hypot(rt[0], rt[2]); rt = rt.map(v => v / rl);
  const u = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], th = Math.tan(.575), nx = ((cx - r.left) / r.width) * 2 - 1, ny = 1 - ((cy - r.top) / r.height) * 2;
  const d = [f[0] + rt[0] * nx * th * (r.width / r.height) + u[0] * ny * th, f[1] + rt[1] * nx * th * (r.width / r.height) + u[1] * ny * th, f[2] + rt[2] * nx * th * (r.width / r.height) + u[2] * ny * th];
  if (d[1] >= -.01) return null; const k = -e[1] / d[1]; return { x: e[0] + d[0] * k, z: e[2] + d[2] * k };
}
function wdMapTap(cx, cy) {
  const g = wdGround(cx, cy); if (!g) return; const bs = wdData().b, hit = bs.find(b => Math.abs(g.x - b.x) < 6 && Math.abs(g.z - b.y) < 6);
  if (hit) {
    if (!wdDone(hit)) { wdTip(`سورهٔ ${byId[hit.s].fa} هنوز کامل نیست (${fa(hit.n)} از ${fa(byId[hit.s].v.length)} آیه)`); return; }
    if (WD.msel === hit) { WD.msel = null; WD.mt = null; wdTip(''); } else { WD.msel = hit; WD.mt = null; wdTip(`برج «${byId[hit.s].fa}» انتخاب شد. جای تازه را روی نقشه لمس کن`); }
    wdMapUI(); return;
  }
  if (!WD.msel) { wdTip('اول یک برجِ کامل‌شده را لمس کن'); return; }
  WD.mt = { x: Math.round(g.x), z: Math.round(g.z) }; const bad = wdMoveCheck(WD.msel, WD.mt.x, WD.mt.z); WD.mbad = bad; wdTip(bad || 'اینجا خوب است؛ «انتقال» را بزن'); wdMapUI();
}
function wdMapOk() {
  const b = WD.msel, t = WD.mt; if (!b || !t || wdMoveCheck(b, t.x, t.z)) return;
  b.x = t.x; b.y = t.z; const d = wdData(); d.tr = d.tr || [];
  for (const k of [...WD.trunks]) { const q = k.split(',').map(Number); if ((Math.abs(q[0] - b.x) < 8 && Math.abs(q[1] - b.y) < 8) || (Math.abs(q[0] - b.x - 8) < 3.5 && Math.abs(q[1] - b.y - 8) < 3.5)) { WD.rm.add(k); if (d.tr.length < 600) d.tr.push(k); } }
  save(); wdStatic(); wdBurst(b, 0); WD.msel = null; WD.mt = null; WD.mbad = ''; wdMapUI(); wdTip(`برج «${byId[b.s].fa}» جابه‌جا شد ✨`); setTimeout(() => wdTip(''), 2500);
}
function wdMapHero(x, z) {                                // آدمک دونده، بزرگ و رو به دوربینِ نقشه خوابانده
  const a = [], t = RN.t; RN.t = WD.t; rn3Runner(a, [], 0, { dead: false, run: true, lean: 0 }); RN.t = t;
  const v = a.slice(48), S = 4.6, c = Math.cos(1.2), s = Math.sin(1.2);                              // ۴۸ عدد اول: سایه
  for (let i = 0; i < v.length; i += 8) { const y = v[i + 1] * S, d = v[i + 2] * S; v[i] = x + v[i] * S; v[i + 1] = 7 + y * c + d * s; v[i + 2] = z + 3 - y * s + d * c; }
  return v;
}
function wdMapDraw(g, W, Z0, I) {                         // نشانه‌ها: جای پیشنهادی، برج انتخاب‌شده، بازیکن
  const gl = g.gl, put = (a, tint, gw) => { if (!a.length) return; gl.bindBuffer(gl.ARRAY_BUFFER, WD.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); wdDrawV(g, { b: WD.dyn, n: a.length / 8 }, W, Z0, I, tint, gw); };
  const ring = (a, x, z, h, w, y) => { wdBoxV(a, x - h, y, z - h, x + h, y + .25, z - h + w, [1, 1, 1]); wdBoxV(a, x - h, y, z + h - w, x + h, y + .25, z + h, [1, 1, 1]); wdBoxV(a, x - h, y, z - h, x - h + w, y + .25, z + h, [1, 1, 1]); wdBoxV(a, x + h - w, y, z - h, x + h, y + .25, z + h, [1, 1, 1]); };
  const tw = Math.sin(WD.t * 6) * .5 + .5, p = WD.pl;
  { const a = []; ring(a, p.x, p.z, 3 + tw * .6, .5, .08); put(a, [1, .85, .15], .35); }           // حلقهٔ زیر پا
  { const a = []; for (let i = 0; i < 3; i++) { const d = 4.6 + i * .8, w = 1.1 - i * .4, x = p.x - Math.sin(p.yaw) * d, z = p.z - Math.cos(p.yaw) * d; wdBoxV(a, x - w / 2, .1, z - w / 2, x + w / 2, .5, z + w / 2, [1, 1, 1]); } put(a, [1, .5, .1], .35); }   // سمت نگاه
  put(wdMapHero(p.x, p.z), I, .06);
  for (const b of wdData().b) if (wdDone(b)) { const a = []; ring(a, b.x, b.y, 6.5, .5, .05); put(a, WD.msel === b ? [1, .9, .2] : [.4, .9, .5], WD.msel === b ? .4 + tw * .4 : .1); }
  if (WD.msel && WD.mt) { const a = []; wdBoxV(a, WD.mt.x - 5, .05, WD.mt.z - 5, WD.mt.x + 5, .3, WD.mt.z + 5, [1, 1, 1]); put(a, WD.mbad ? [1, .3, .3] : [.3, 1, .45], .25 + tw * .25); }
}

/* ============ مأموریت‌های آموزشی ============ */
const wdQT = [
  { t: 'معدن را پیدا کن', h: 'چپ صفحه را بکش تا راه بروی و راست را بکش تا نگاه کنی. فلش ⬆ را دنبال کن تا به غارِ کوه برسی' },
  { t: '۱۹ حرف «بسم‌الله» را از معدن بکن', h: 'در غار با ⛏️ به سنگ‌های حرف‌دار بزن. حرف‌های بسم‌الله: ب س م ا ل ل ه ا ل ر ح م ن ا ل ر ح ی م' },
  { t: '۴ بلوک کلمهٔ «بسم‌الله» بساز', h: '۱) 🎒 را باز کن و حرف‌های هر کلمه را پشت‌سرهم بزن ۲) حروفِ چسبیده را هل بده تا میز کلمه‌سازی ۳) دکمهٔ «ساخت بلوک کلمه» را بزن و به بلوک نزدیک شو' },
  { t: 'بسم‌الله و طبقهٔ اول را بساز', h: '' },
  { t: 'سورهٔ ناس را کامل کن', h: 'برای هر آیه: حرف‌ها ← بلوک کلمه ← چیدن روی میز کنار برج' }
];
function wdStage(q) {                                     // دکمه‌ها کم‌کم پیدا می‌شوند
  const w = $('#wd'); if (w) { w.classList.toggle('s-new', q < 1); w.classList.toggle('s-mid', q < 3); }
  return q;
}
const wdQBism = () => BISM.split(' ');
function wdQState() {
  const L = wdL(), h = {}; Object.keys(L).forEach(k => h[k] = L[k]); const add = l => h[l] = (h[l] || 0) + 1, inv = wdInv();
  WD.chain.forEach(c => add(c.l)); WD.loose.forEach(c => add(c.l)); for (const w in inv) for (let i = 0; i < inv[w]; i++) wdLet(w).forEach(add); WD.blocks.forEach(k => wdLet(k.w).forEach(add));
  const need = {}; wdLet(BISM).forEach(l => need[l] = (need[l] || 0) + 1); let lh = 0, ln = 0; for (const l in need) { ln += need[l]; lh += Math.min(need[l], h[l] || 0); }
  const bw = wdNeed(wdQBism()); let bh = 0, bn = 0; for (const k in bw) { bn += bw[k]; bh += Math.min(bw[k], (inv[k] || 0) + WD.blocks.filter(x => wdK(x.w) === k).length); }
  const tw = wdB(114), p = WD.pl;
  return { lh, ln, bh, bn, tw, hasT: !!tw, n: tw ? tw.n : -1, inMine: Math.abs(p.x - W_MINE.x) < 9 && Math.abs(p.z - W_MINE.y) < 9, any: Object.values(L).some(v => v > 0) };
}
function wdQEval(quiet) {
  const d = wdData(); let q = Math.max(0, Math.min(5, d.q | 0)); const q0 = q, st = wdQState(), tot = byId[114].v.length;
  const c = [() => st.hasT || st.inMine || st.any, () => st.hasT || st.lh >= st.ln || st.bh >= st.bn, () => st.hasT || st.bh >= st.bn, () => st.n >= 1, () => st.n >= tot];
  while (q < 5 && c[q]()) q++;
  if (q !== q0) { d.q = q; save(); if (!quiet) { chime('big'); if (q < 5) toast(`✅ مأموریت ${fa(q)} انجام شد! مأموریت بعدی: ${wdQT[q].t}`); else wdQDone(); } }
  d.q = q; return { q, st };
}
function wdQDone() {
  const e = $('#wdQD'); if (!e) return; e.hidden = false;
  e.innerHTML = `<div class="wd-qcard"><div class="wd-qemoji">🎉🏆🎉</div><h2>آفرین! سورهٔ ناس را کامل ساختی</h2><p>همهٔ مأموریت‌ها تمام شد و اولین برج شهر حروفت ساخته شد.</p><p>حالا برو دنبال تکمیل سوره‌های دیگر و شهر خودت را بساز! 🏙️</p><button class="btn" data-act="wdQClose">ادامه می‌دهم</button></div>`;
  for (let i = 0; i < 4; i++) setTimeout(() => { const b = wdData().b.find(x => x.s === 114); if (b && WD.gl) wdBurst(b, 0); }, i * 500);
}
function wdQTarget(q, st) {
  if (q === 0) return { x: W_MINE.x - 12, z: W_MINE.y };
  if (q === 2) return { x: -6, z: 2 };
  if (q === 3 || q === 4) return st.tw ? { x: st.tw.x + 8, z: st.tw.y + 8 } : { x: W_PLAZA.x, z: W_PLAZA.y };
  return null;
}
function wdQTick(dt) {
  WD.qt = (WD.qt || 0) - dt; if (WD.qt > 0) return; WD.qt = .25;
  const e = $('#wdQ'); if (!e) return; wdMtCheck(); const { q, st } = wdQEval(false), w = $('#wd'); wdStage(q);
  const d = wdData(), hunt = q >= 4 && !d.mtSkip && !(d.mt || []).length;   // مأموریت کوهستان
  if ((q >= 5 && !hunt) || WD.map || WD.tb || WD.cine) { e.hidden = true; if (w) w.classList.remove('hasq'); return; }
  const tot = byId[114].v.length, tg = wdQTarget(q, st), p = WD.pl; let prog = '', hint = (wdQT[q] || {}).h || '';
  if (hunt) {
    const m = wdMtNearest(), dx = m.x - p.x, dz = m.z - p.z, rel = (Math.atan2(dx, -dz) + p.yaw) * 180 / Math.PI;
    const h = `<div class="wd-qh"><b>⛰️ مأموریت کوهستان: معدن تازه را پیدا کن</b><button class="wd-qs" data-act="wdQSkipMt" aria-label="رد کردن مأموریت کوهستان">✕</button></div><p>معدن‌ها در دلِ کوه‌های دورند. فلش ⬆ را دنبال کن تا سنگ‌های حرف‌دارِ دامنه را ببینی.</p><span class="wd-qar"></span>`;
    e.hidden = false; if (w) w.classList.add('hasq'); if (WD.q.html !== h) { WD.q.html = h; e.innerHTML = h; }
    e.querySelector('.wd-qar').innerHTML = `<i style="transform:rotate(${rel.toFixed(0)}deg)">⬆</i><small>${fa(Math.round(Math.hypot(dx, dz)))}</small>`;
    return;
  }
  if (!learned(114, 1)) {                                  // تا آیه‌ای نداریم فقط یک پیام و یک دکمه
    const h = `<div class="wd-qh"><b>🌱 اول یک آیه یاد بگیر</b><button class="wd-qs" data-act="wdQSkip" aria-label="رد کردن آموزش">✕</button></div><p>با آیهٔ اول سورهٔ ناس می‌توانی برج بسازی. بعدش برمی‌گردی همین‌جا.</p><button class="btn wd-qlearn" data-act="wdQLearn">برو آیه یاد بگیر</button>`;
    e.hidden = false; if (w) w.classList.add('hasq'); if (WD.q.html !== h) { WD.q.html = h; e.innerHTML = h; }
    return;
  }
  if (q === 1) prog = `${fa(st.lh)} از ${fa(st.ln)} حرف`;
  else if (q === 2) prog = `${fa(st.bh)} از ${fa(st.bn)} بلوک`;
  else if (q === 3) { prog = st.hasT ? 'بسم‌الله ✅ — آیهٔ ۱ ⬜' : 'بسم‌الله ⬜ — آیهٔ ۱ ⬜'; hint = st.hasT ? 'حالا همین‌طور آیهٔ اول سورهٔ ناس را بساز (حرف‌ها ← بلوک کلمه ← میز کنار برج)' : 'برو سر میزِ وسطِ میدان و بلوک‌های «بسم‌الله» را به ترتیب بچین'; }
  else if (q === 4) prog = `${fa(Math.max(0, st.n))} از ${fa(tot)} آیه`;
  let ar = '';
  if (tg) { const dx = tg.x - p.x, dz = tg.z - p.z, dist = Math.hypot(dx, dz); if (dist > 4) { const rel = (Math.atan2(dx, -dz) + p.yaw) * 180 / Math.PI; ar = `<span class="wd-qar"><i style="transform:rotate(${rel.toFixed(0)}deg)">⬆</i><small>${fa(Math.round(dist))}</small></span>`; } }
  const sig = q + '|' + prog + '|' + ar.length + hint; const html = `<div class="wd-qh"><b>🎯 مأموریت ${fa(q + 1)} از ${fa(5)}: ${wdQT[q].t}</b>${prog ? `<em>${prog}</em>` : ''}<button class="wd-qs" data-act="wdQSkip" aria-label="رد کردن آموزش">✕</button></div>${hint ? `<p>${hint}</p>` : ''}`;
  e.hidden = false; if (w) w.classList.add('hasq');
  if (WD.q.html !== html) { WD.q.html = html; e.innerHTML = html; } let a = e.querySelector('.wd-qar'); if (ar) { if (!a) e.insertAdjacentHTML('beforeend', ar); else a.outerHTML = ar; } else if (a) a.remove();
}

