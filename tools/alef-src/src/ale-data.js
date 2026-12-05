/* ===== داده‌های مسیر الفبا (۴ دسته × ۱۰ درس). درس‌ها داده‌اند؛ موتور در ale.js ===== */
const ALE_PLAN = [   // شناسه، برچسب کاشی
  ['1-1', 'ا'], ['1-2', 'م'], ['1-3', 'مَ'], ['1-4', 'ن'], ['1-5', 'مِ'], ['1-6', 'ل'], ['1-7', 'مُ'], ['1-8', 'و'], ['1-9', 'ي'], ['1-10', 'ر'],
  ['2-1', 'ب'], ['2-2', 'ت'], ['2-3', 'مَا'], ['2-4', 'ك'], ['2-5', 'ه'], ['2-6', 'مُو'], ['2-7', 'ع'], ['2-8', 'مِي'], ['2-9', 'ف'], ['2-10', 'ق'],
  ['3-1', 'د'], ['3-2', 'ذ'], ['3-3', '🙆'], ['3-4', 'س'], ['3-5', 'ش'], ['3-6', '🔗'], ['3-7', 'ج'], ['3-8', 'ح'], ['3-9', 'خ'], ['3-10', '🔚'],
  ['4-1', 'ز'], ['4-2', 'ث'], ['4-3', 'مْ'], ['4-4', 'ص'], ['4-5', 'ض'], ['4-6', 'مّ'], ['4-7', 'ط'], ['4-8', 'ظ'], ['4-9', 'مٌ'], ['4-10', 'غ']];
const ALE_SHAPES = { circle: { ch: '●' }, tri: { ch: '▲' }, star: { ch: '⭐' }, bell: { ch: '🔔' } };
const ALE_VOW = { a: 'َ', i: 'ِ', u: 'ُ' };
const ALE_ITEMS = {   // t: letter|sign ؛ pic: تشبیه تصویری ؛ path: مسیر ردیابی (بوم ۱۰۰×۱۶۰) ؛ dots: نقطه‌ها ؛ dp: جای نقطه (up|down|none)
  alif: { t: 'letter', ch: 'ا', pic: '🪵', path: 'M50 16L50 144', dp: 'none' },
  mim: { t: 'letter', ch: 'م', pic: '🎈', path: 'M68 58C68 30 30 30 30 58C30 84 68 84 68 58L68 104Q68 138 26 138', dp: 'none' },
  nun: { t: 'letter', ch: 'ن', pic: '⛵', path: 'M84 74C84 112 70 128 50 128C28 128 16 112 16 88', dots: [[50, 52]], dp: 'up' },
  lam: { t: 'letter', ch: 'ل', pic: '🦯', path: 'M64 14L64 112Q64 146 24 146', dp: 'none' },
  waw: { t: 'letter', ch: 'و', pic: '⚽', path: 'M60 44C30 44 30 80 58 80C86 80 66 112 38 140', dp: 'none' },
  ya: { t: 'letter', ch: 'ي', pic: '🛶', path: 'M88 70L88 102C88 128 70 134 50 134C28 134 14 118 10 100', dots: [[36, 150], [56, 150]], dp: 'down' },
  ra: { t: 'letter', ch: 'ر', pic: '🌿', path: 'M74 44C74 96 62 124 28 132', dp: 'none' },
  fat: { t: 'sign', ch: '◌َ', pic: '😮' }, kas: { t: 'sign', ch: '◌ِ', pic: '😁' }, dam: { t: 'sign', ch: '◌ُ', pic: '😗' }
};
const ALE_SIGN = { fat: 'a', kas: 'i', dam: 'u' };
function aleItem(id) {
  if (ALE_ITEMS[id]) return ALE_ITEMS[id]; if (ALE_SHAPES[id]) return ALE_SHAPES[id];
  const m = /^(\w+)-([aiu])$/.exec(id); const b = m && ALE_ITEMS[m[1]];
  return b && b.t === 'letter' ? { t: 'syl', ch: b.ch + ALE_VOW[m[2]], base: m[1], v: m[2] } : null;
}
const S_ = (L, ...v) => v.map(x => L + '-' + x);
const ALE_SND = { welcome: 'سلام و خوشامد گرم راهنما (۲–۳ ثانیه)', again: '«دوباره گوش کن» ملایم و مهربان', good: 'تشویق شاد کوتاه (آفرین!)', bell: 'صدای زنگ (افکت)',
  'q-above': '«علامتِ بالای حرف کدام است؟»', 'q-below': '«علامتِ پایین حرف کدام است؟»', 'q-dot': '«نقطه دارد؟»', 'q-dotup': '«نقطه بالا دارد؟»', 'q-dotdown': '«نقطه پایین دارد؟»', 'q-pish': '«علامت پیش کدام است؟»', 'q-which': '«کدام است؟»',
  fat: 'نام علامت: «زبر»', kas: 'نام علامت: «زیر»', dam: 'نام علامت: «پیش»' };
const hearQ = (a, b) => ({ k: 'hear', say: a, opts: [a, b] });
const seeQ = (a, b) => ({ k: 'see', show: a, opts: [a, b] });
const findQ = (a, ...p) => ({ k: 'find', target: a, pool: [a, ...p] });
const ALE_LESSONS = {
  '1-1': {
    id: '1-1', tier: 1, order: 1, review: [], intro: true, new: 'alif',
    checks: [hearQ('alif', 'star'), seeQ('alif', 'bell'), findQ('alif', 'circle', 'tri')],
    activities: [{ k: 'trace', item: 'alif', times: 3 }, { k: 'hunt', target: 'alif', n: 6, decoys: ['circle', 'tri', 'star'] }, { k: 'drag', item: 'alif' }, { k: 'gem', item: 'alif', ayah: '112:2', demo: true }]
  },
  '1-2': {
    id: '1-2', tier: 1, order: 2, review: ['alif'], new: 'mim',
    checks: [hearQ('mim', 'alif'), seeQ('mim', 'alif'), findQ('mim', 'alif', 'star')],
    activities: [{ k: 'trace', item: 'mim', times: 3 }, { k: 'pick', items: ['alif', 'mim'], rounds: 6 }, { k: 'teacher', item: 'mim', said: 'alif' }, { k: 'memory', items: ['alif', 'mim'] }]
  },
  '1-3': {
    id: '1-3', tier: 1, order: 3, review: ['alif', 'mim'], new: 'fat',
    checks: [{ k: 'q', snd: 'q-above', icon: '⬆️', opts: ['mim-a', 'mim'], right: 'mim-a' }, hearQ('mim-a', 'alif'), seeQ('alif-a', 'mim-a')],
    activities: [{ k: 'mark', letters: ['alif', 'mim'], signs: ['fat'], pool: ['fat'] }, { k: 'say', ids: ['alif-a', 'mim-a'] }, { k: 'rhythm', seq: ['alif-a', 'mim-a', 'alif-a'] }, { k: 'say', ids: ['mim-a', 'alif-a'] }]
  },
  '1-4': {
    id: '1-4', tier: 1, order: 4, review: ['mim', 'mim-a', 'alif'], new: 'nun',
    checks: [hearQ('nun', 'mim'), seeQ('nun-a', 'mim-a'), findQ('nun', 'alif', 'mim')],
    activities: [{ k: 'trace', item: 'nun', times: 3 }, { k: 'sort', baskets: [{ id: 'up', ic: '⬆️●' }, { id: 'none', ic: '∅' }], items: ['alif', 'mim', 'nun', 'alif', 'nun', 'mim'] }, { k: 'rhythm', seq: ['alif-a', 'mim-a', 'nun-a'] }]
  },
  '1-5': {
    id: '1-5', tier: 1, order: 5, review: ['nun', 'fat', 'alif'], new: 'kas',
    checks: [{ k: 'q', snd: 'q-below', icon: '⬇️', opts: ['mim-i', 'mim-a'], right: 'mim-i' }, hearQ('mim-i', 'mim-a'), seeQ('nun-i', 'nun-a')],
    activities: [{ k: 'mark', letters: ['alif', 'mim', 'nun'], signs: ['fat', 'kas'], pool: ['fat', 'kas'] }, { k: 'listen', pairs: [['mim-a', 'mim-a'], ['mim-a', 'mim-i'], ['nun-i', 'nun-i'], ['nun-a', 'nun-i']] }, { k: 'sort', baskets: [{ id: 'a', ic: '😮' }, { id: 'i', ic: '😁' }], items: ['mim-a', 'nun-i', 'alif-a', 'mim-i', 'nun-a', 'alif-i'] }, { k: 'say', ids: ['alif-i', 'mim-i', 'nun-i'] }]
  },
  '1-6': {
    id: '1-6', tier: 1, order: 6, review: ['nun', 'kas', 'alif'], new: 'lam',
    checks: [hearQ('lam', 'alif'), seeQ('lam', 'nun'), findQ('lam', 'alif', 'mim')],
    activities: [{ k: 'trace', item: 'lam', times: 3 }, { k: 'drag', item: 'lam' }, { k: 'pick', items: ['alif', 'lam', 'mim'], rounds: 6 }, { k: 'mark', letters: ['lam'], signs: ['fat', 'kas'], pool: ['fat', 'kas'] }]
  },
  '1-7': {
    id: '1-7', tier: 1, order: 7, review: ['lam', 'mim-a', 'mim-i'], new: 'dam',
    checks: [{ k: 'q', snd: 'q-pish', icon: '❓', opts: ['nun-u', 'nun-a', 'nun-i'], right: 'nun-u' }, hearQ('lam-u', 'lam-i'), seeQ('mim-u', 'mim-a')],
    activities: [{ k: 'mark', letters: ['alif', 'mim', 'nun', 'lam'], signs: ['fat', 'kas', 'dam'], pool: ['fat', 'kas', 'dam'] }, { k: 'say', ids: ['mim-a', 'mim-i', 'mim-u'] }, { k: 'rhythm', seq: ['mim-a', 'mim-i', 'mim-u', 'nun-a', 'nun-i', 'nun-u'] }, { k: 'listen', pairs: [['mim-a', 'mim-u'], ['nun-i', 'nun-i'], ['lam-u', 'lam-i'], ['mim-u', 'mim-u'], ['nun-a', 'nun-u'], ['lam-i', 'lam-i']] }]
  },
  '1-8': {
    id: '1-8', tier: 1, order: 8, review: ['dam', 'lam', 'nun'], new: 'waw',
    checks: [hearQ('waw', 'mim'), seeQ('waw', 'lam'), seeQ('waw-u', 'waw-a')],
    activities: [{ k: 'trace', item: 'waw', times: 3 }, { k: 'listen', pairs: [['waw-a', 'waw-u'], ['waw-i', 'waw-i'], ['waw-u', 'waw-u'], ['waw-a', 'waw-i']] }, { k: 'mark', letters: ['waw'], signs: ['fat', 'kas', 'dam'], pool: ['fat', 'kas', 'dam'] }, { k: 'say', ids: S_('waw', 'a', 'i', 'u') }]
  },
  '1-9': {
    id: '1-9', tier: 1, order: 9, review: ['waw', 'kas', 'alif'], new: 'ya',
    checks: [hearQ('ya', 'waw'), { k: 'q', snd: 'q-dotdown', icon: '⬇️●', opts: ['ya', 'nun'], right: 'ya' }, seeQ('ya-i', 'ya-a')],
    activities: [{ k: 'trace', item: 'ya', times: 3 }, { k: 'sort', baskets: [{ id: 'up', ic: '⬆️●' }, { id: 'down', ic: '⬇️●' }, { id: 'none', ic: '∅' }], items: ['nun', 'ya', 'alif', 'mim', 'ya', 'lam', 'nun'] }, { k: 'rhythm', seq: [...S_('ya', 'a', 'i', 'u'), ...S_('waw', 'a', 'i', 'u')] }]
  },
  '1-10': {
    id: '1-10', tier: 1, order: 10, review: ['ya', 'waw-u', 'lam-i', 'nun-a'], new: 'ra',
    checks: [hearQ('ra', 'waw'), seeQ('ra', 'lam'), seeQ('ra-u', 'ra-i')],
    activities: [{ k: 'trace', item: 'ra', times: 3 }, { k: 'hunt', target: 'ra', n: 5, decoys: ['waw', 'nun', 'ya'] }, { k: 'rhythm', seq: ['alif-a', 'mim-i', 'nun-u', 'lam-a', 'waw-i', 'ya-u', 'ra-a'] }, { k: 'gem', item: 'alif', ayah: '112:2', demo: true }],
    assess: ['alif', 'mim', 'nun', 'lam', 'waw', 'ya', 'ra', 'fat', 'kas', 'dam']
  }
};
function aleSoundIds() {   // همهٔ شناسه‌های صدای لازم (برای فهرست ضبط)
  const out = {}; const add = (id, why) => { if (id && !out[id]) out[id] = why; };
  const walk = (v, why) => { if (typeof v === 'string') { if (aleItem(v) && !ALE_SHAPES[v] || v === 'bell' || ALE_SND[v]) add(v, why); } else if (Array.isArray(v)) v.forEach(x => walk(x, why)); else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(x, why)); };
  ['welcome', 'again', 'good', 'bell'].forEach(k => add(k, ALE_SND[k]));
  for (const L of Object.values(ALE_LESSONS)) { walk(L.review, 'درس ' + L.id); walk(L.new, 'درس ' + L.id); walk(L.checks, 'درس ' + L.id); walk(L.activities, 'درس ' + L.id); walk(L.assess, 'درس ' + L.id); }
  return out;
}
