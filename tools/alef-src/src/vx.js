/* ============ دنیای بلوکی (سبک ماینکرفتی) ============
   بافت‌ها (خاک، چمن، سنگ، تخته، آب، ...) با کد ساخته می‌شوند: بدون فایل تصویر و بدون اینترنت. */
const VXT = { done: false };
function vxTex() {
  if (VXT.done) return; VXT.done = true;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = fn => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); fn(x); return 'url(' + c.toDataURL() + ')'; };
  const px = (x, i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  const noise = (x, cols) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) px(x, i, j, cols[(rnd() * cols.length) | 0]); };
  const line = (x, i, j, w, h, col) => { x.fillStyle = col; x.fillRect(i, j, w, h); };
  const T = {};
  T.dirt = mk(x => noise(x, ['#866043', '#7a563b', '#946b4c', '#6d4c33', '#80593c']));
  T.grass = mk(x => { noise(x, ['#866043', '#7a563b', '#946b4c', '#6d4c33']); for (let i = 0; i < 16; i++) { const h = 3 + ((rnd() * 3) | 0); for (let j = 0; j < h; j++) px(x, i, j, ['#5d9b3a', '#4f8a31', '#6aab43', '#5a9636'][(rnd() * 4) | 0]); } });
  T.stone = mk(x => noise(x, ['#8a8a8a', '#7f7f7f', '#969696', '#767676', '#8e8e8e']));
  T.cobble = mk(x => { noise(x, ['#7b7b7b', '#8c8c8c', '#6e6e6e', '#838383']); const d = '#464646'; line(x, 0, 5, 16, 1, d); line(x, 0, 10, 16, 1, d); line(x, 4, 0, 1, 5, d); line(x, 11, 5, 1, 5, d); line(x, 6, 10, 1, 6, d); line(x, 13, 10, 1, 6, d); [[1, 1], [6, 6], [1, 11], [8, 11], [13, 1]].forEach(([i, j]) => px(x, i, j, '#a9a9a9')); });
  T.planks = mk(x => { noise(x, ['#b48a52', '#a97f48', '#bf9760', '#b08550']); const d = '#6f4e28'; [3, 7, 11, 15].forEach(j => line(x, 0, j, 16, 1, d)); line(x, 5, 0, 1, 3, d); line(x, 11, 4, 1, 3, d); line(x, 3, 8, 1, 3, d); line(x, 9, 12, 1, 3, d); });
  T.note = mk(x => { noise(x, ['#7a5230', '#6e482a', '#85593a']); line(x, 0, 0, 16, 1, '#4a2f18'); line(x, 0, 15, 16, 1, '#4a2f18'); line(x, 0, 0, 1, 16, '#4a2f18'); line(x, 15, 0, 1, 16, '#4a2f18'); line(x, 5, 5, 6, 6, '#4f331c'); line(x, 6, 6, 4, 4, '#946446'); });
  T.chest = mk(x => { noise(x, ['#9a6a2a', '#8c5f25', '#a8742f']); const d = '#3b2410'; line(x, 0, 0, 16, 1, d); line(x, 0, 15, 16, 1, d); line(x, 0, 0, 1, 16, d); line(x, 15, 0, 1, 16, d); line(x, 0, 6, 16, 1, d); });
  T.water = mk(x => { noise(x, ['#2f55c9', '#2a4cbd', '#3560d6', '#2a50c2']); [[2, 3], [9, 8], [12, 2], [5, 12], [14, 13]].forEach(([i, j]) => px(x, i, j, '#6b92f0')); });
  T.sand = mk(x => noise(x, ['#dbd3a0', '#d2c996', '#e3dcae', '#cfc592']));
  T.obsidian = mk(x => noise(x, ['#16101f', '#1d1530', '#120c1a', '#241a3a']));
  T.diamond = mk(x => { noise(x, ['#8a8a8a', '#7f7f7f', '#969696', '#767676']); [[3, 3], [10, 2], [6, 8], [12, 11], [2, 12]].forEach(([i, j]) => { px(x, i, j, '#5de9e4'); px(x, i + 1, j, '#2cc4c0'); px(x, i, j + 1, '#2cc4c0'); px(x, i + 1, j + 1, '#b8fbf7'); }); });
  T.gold = mk(x => { noise(x, ['#f6d84a', '#e8c53a', '#fbe566']); line(x, 0, 0, 16, 1, '#b8921a'); line(x, 0, 15, 16, 1, '#b8921a'); line(x, 0, 0, 1, 16, '#b8921a'); line(x, 15, 0, 1, 16, '#b8921a'); });
  const crackCanvas = n => mk(x => { const r = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (let k = 0; k < n * 2; k++) { let i = 8 + ((r() * 4) | 0) - 2, j = 8 + ((r() * 4) | 0) - 2; const a = r() * 6.28; for (let t = 0; t < 4 + n * 2; t++) { px(x, i | 0, j | 0, 'rgba(0,0,0,.6)'); i += Math.cos(a + (r() - .5)) * 1.2; j += Math.sin(a + (r() - .5)) * 1.2; } } });
  T.crack1 = crackCanvas(1); T.crack2 = crackCanvas(2); T.crack3 = crackCanvas(4);
  const rs = document.documentElement.style; for (const k in T) rs.setProperty('--t-' + k, T[k]);
}
const HEART_F = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const HEART_CACHE = {};
function heartSvg(full) {
  if (HEART_CACHE[full]) return HEART_CACHE[full];
  const on = (y, x) => HEART_F[y - 1] && HEART_F[y - 1][x - 1] === 'x'; let r = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
    let c = null;
    if (on(y, x)) c = full ? ((y === 1 && x === 2) || (y === 2 && x === 2) || (y === 1 && x === 3) ? '#ff9aa0' : (y >= 4 || (x >= 6 && y >= 2)) ? '#a50f1a' : '#e32832') : ((y === 1 && x === 2) ? '#6a6a6a' : '#3d3d3d');
    else if (on(y - 1, x) || on(y + 1, x) || on(y, x - 1) || on(y, x + 1)) c = full ? '#2b0507' : '#161616';
    if (c) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
  }
  return HEART_CACHE[full] = `<svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function vxMine(el) {                                               // شکستن بلوک: ترک برمی‌دارد، می‌شکند و تکه‌ها می‌پاشند
  const box = document.querySelector('.vxp'); el.classList.add('mine'); popSnd();
  if (!box) return; const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
  for (let k = 0; k < 12; k++) {
    const p = document.createElement('i'); p.className = 'vx-px';
    p.style.cssText = `left:${(r.left - b.left + r.width * (.15 + Math.random() * .7)).toFixed(0)}px;top:${(r.top - b.top + r.height * (.25 + Math.random() * .5)).toFixed(0)}px;--dx:${((Math.random() - .5) * 110).toFixed(0)}px;--dy:${(-30 - Math.random() * 50).toFixed(0)}px;filter:brightness(${(.6 + Math.random() * .7).toFixed(2)});animation-delay:${(.28 + Math.random() * .12).toFixed(2)}s`;
    box.appendChild(p); setTimeout(() => p.remove(), 1300);
  }
}
