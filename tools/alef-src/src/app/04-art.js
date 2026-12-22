/* ============ تصویر آیه از EveryAyah (فقط وقتی آنلاین باشیم؛ در غیر این‌صورت همان متن با فونت می‌ماند) ============ */
const imgUrl = (s, a) => `https://everyayah.com/data/images_png/${s}_${a}.png`;
const localImg = (s, a) => `images/${s}_${a}.png`;       // اگر پوشهٔ images کنار برنامه باشد، اول از آن می‌خواند
const ayImg = new Map();            // آدرس → {w,h,bg} یا null (شکست خورده)
let corsOK = true, localOK = true;
function sampleBg(img) {
  try {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const pts = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]].map(([px, py]) => x.getImageData(px, py, 1, 1).data);
    if (pts.every(p => p[3] < 24)) return 'transparent';
    const p = pts[0]; if (pts.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]) > 36 || q[3] < 200)) return null;
    return `rgb(${p[0]},${p[1]},${p[2]})`;
  } catch (e) { return null; }       // تصویر از دامنهٔ دیگر بدون اجازهٔ CORS: رنگ قابل‌خواندن نیست
}
function tryLoad(url, cors) {
  return new Promise(res => { const im = new Image(); if (cors) im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
}
async function loadAyImg(s, a) {
  const k = s + ':' + a; if (ayImg.has(k)) return ayImg.get(k);
  let im = null, bg = null, url = '';
  if (localOK) { url = localImg(s, a); im = await tryLoad(url, false); if (im) bg = sampleBg(im); else localOK = false; }
  if (!im) {
    url = imgUrl(s, a); im = corsOK ? await tryLoad(url, true) : null;
    if (im) bg = sampleBg(im); else { corsOK = false; im = await tryLoad(url, false); bg = null; }
  }
  const info = im && im.naturalWidth > 20 ? { url, w: im.naturalWidth, h: im.naturalHeight, bg } : null;
  ayImg.set(k, info); return info;
}
function putAyImg(box, info) {
  if (!box.isConnected) return;
  const maxW = box.clientWidth - 24;
  if (info.h * Math.min(1, maxW / info.w) < 34) return;          // روی صفحهٔ کوچک ریز می‌شود؛ متن با فونت خواناتر است
  const [s, a] = box.dataset.ayimg.split(':').map(Number), im = document.createElement('img');
  im.src = info.url; im.alt = byId[s].v[a - 1][0]; im.lang = 'ar'; im.decoding = 'async';
  if (S.set.fs > 1) im.style.width = Math.min(maxW, info.w * Math.min(1, maxW / info.w) * S.set.fs) + 'px';
  box.classList.add('has-img'); box.classList.toggle('blend', !info.bg || info.bg === 'transparent');
  box.style.setProperty('--paper', info.bg && info.bg !== 'transparent' ? info.bg : '#fff');
  box.replaceChildren(im);
}
function hydrateAyImgs(root = document) {
  if (!S.set.img) return;
  root.querySelectorAll('[data-ayimg]:not(.has-img)').forEach(box => {
    const [s, a] = box.dataset.ayimg.split(':').map(Number), k = s + ':' + a;
    if (ayImg.has(k)) { const i = ayImg.get(k); if (i) putAyImg(box, i); return; }
    loadAyImg(s, a).then(i => { if (i) putAyImg(box, i); });
  });
}
window.addEventListener('online', () => { corsOK = true; for (const [k, v] of [...ayImg]) if (!v) ayImg.delete(k); });

/* ============ افکت‌ها ============ */
let actx = null;
function chime(kind) {
  if (!S.set.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'bad' ? [330, 262] : kind === 'big' ? [523, 659, 784, 1047] : [659, 880];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(actx.destination); const t0 = actx.currentTime + i * .11; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .35); o.start(t0); o.stop(t0 + .4); });
  } catch (e) { }
}
function celebrate(n = 26) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const em = ['🌸', '🌷', '🌼', '⭐', '🌿', '🦋'];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div'); e.className = 'petal'; e.textContent = pick(em);
    e.style.left = Math.random() * 100 + 'vw'; e.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); e.style.setProperty('--rot', (Math.random() * 540 - 270) + 'deg');
    e.style.animationDelay = Math.random() * .6 + 's'; e.style.fontSize = 18 + Math.random() * 16 + 'px';
    document.body.appendChild(e); setTimeout(() => e.remove(), 3400);
  }
}
let toastT;
function toast(msg) { document.querySelectorAll('.toast').forEach(e => e.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200); }

/* ============ گیاه‌ها (SVG) ============ */
const DROP = '<svg class="drop" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1C6 1 1 7 1 10.5a5 5 0 0010 0C11 7 6 1 6 1z" fill="#3fa7e0"/><path d="M4 11a2.4 2.4 0 002 2.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
function plantSVG(st, hue, compact) {
  const L = '#3fae72', LD = '#2a8f58', petal = `hsl(${hue} 80% 63%)`, petalD = `hsl(${hue} 70% 50%)`;
  const soil = c => `<ellipse cx="20" cy="52" rx="15" ry="4.2" fill="${c[0]}"/><ellipse cx="20" cy="51" rx="11" ry="2.6" fill="${c[1]}"/>`;
  if (st === 0) return `<svg viewBox="${compact ? '0 40 40 16' : '0 0 40 56'}" aria-hidden="true">${soil(['#c9b9a3', '#d8cab8'])}</svg>`;
  const leaf = (x, y, r, sz) => `<ellipse cx="${x}" cy="${y}" rx="${sz}" ry="${sz * .5}" fill="${L}" transform="rotate(${r} ${x} ${y})"/>`;
  let g = soil(['#8a5a3b', '#a2704c']);
  const stem = top => `<path d="M20 51V${top}" stroke="${LD}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (st === 1) g += stem(43) + leaf(16, 43, -30, 4.5) + leaf(24, 42, 30, 4.5);
  if (st === 2) g += stem(34) + leaf(14, 40, -30, 6) + leaf(26, 37, 30, 6) + leaf(15, 33, -35, 4.5);
  if (st === 3) g += stem(27) + leaf(13, 42, -30, 7) + leaf(27, 38, 30, 7) + leaf(14, 32, -35, 6) + leaf(26, 29, 35, 6);
  if (st === 4) g += stem(23) + leaf(13, 42, -30, 7) + leaf(27, 38, 30, 7) + leaf(14, 31, -35, 5.5) + `<ellipse cx="20" cy="17" rx="6.4" ry="8.4" fill="${petalD}"/><path d="M13.6 19c2 5 10.8 5 12.8 0" fill="${L}"/><ellipse cx="20" cy="15" rx="3" ry="5" fill="${petal}"/>`;
  if (st >= 5) {
    g += stem(24) + leaf(13, 42, -30, 7) + leaf(27, 38, 30, 7) + leaf(14, 31, -35, 5.5);
    for (let k = 0; k < 7; k++) { const an = k * 2 * Math.PI / 7; g += `<circle cx="${(20 + Math.cos(an) * 7.4).toFixed(1)}" cy="${(16 + Math.sin(an) * 7.4).toFixed(1)}" r="5.6" fill="${k % 2 ? petal : petalD}"/>`; }
    g += `<circle cx="20" cy="16" r="4.4" fill="#ffd45e"/><circle cx="18.6" cy="14.8" r="1.2" fill="#fff6c9"/>`;
  }
  return `<svg viewBox="0 0 40 56" aria-hidden="true">${g}</svg>`;
}
function plantEl(s, a, w, pop, compact) {
  const st = stageOf(s, a), flat = compact && st === 0;
  return `<span class="plant${pop ? ' pop' : ''}${flat ? ' flat' : ''}" style="--pw:${w}px" title="${esc(byId[s].fa)} ${fa(a)}">${plantSVG(st, hueOf(s), flat)}${isDue(s, a) ? DROP : ''}</span>`;
}

