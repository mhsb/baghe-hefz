/* ===== داده‌های مسیر الفبا (۴ دسته × ۱۰ درس). درس‌ها داده‌اند؛ موتور در ale.js ===== */
const ALE_PLAN = [   // شناسه، برچسب کاشی
  ['1-1', 'ا'], ['1-2', 'م'], ['1-3', 'مَ'], ['1-4', 'ن'], ['1-5', 'مِ'], ['1-6', 'ل'], ['1-7', 'مُ'], ['1-8', 'و'], ['1-9', 'ي'], ['1-10', 'ر'],
  ['2-1', 'ب'], ['2-2', 'ت'], ['2-3', 'مَا'], ['2-4', 'ك'], ['2-5', 'ه'], ['2-6', 'مُو'], ['2-7', 'ع'], ['2-8', 'مِي'], ['2-9', 'ف'], ['2-10', 'ق'],
  ['3-1', 'د'], ['3-2', 'ذ'], ['3-3', '🙆'], ['3-4', 'س'], ['3-5', 'ش'], ['3-6', '🔗'], ['3-7', 'ج'], ['3-8', 'ح'], ['3-9', 'خ'], ['3-10', '🔚'],
  ['4-1', 'ز'], ['4-2', 'ث'], ['4-3', 'مْ'], ['4-4', 'ص'], ['4-5', 'ض'], ['4-6', 'مّ'], ['4-7', 'ط'], ['4-8', 'ظ'], ['4-9', 'مٌ'], ['4-10', 'غ']];
const ALE_SHAPES = { circle: { ch: '●' }, tri: { ch: '▲' }, star: { ch: '⭐' }, bell: { ch: '🔔' } };
const ALE_VOW = { a: '\u064E', i: '\u0650', u: '\u064F', aa: '\u064E\u0627', uu: '\u064F\u0648', ii: '\u0650\u064A', an: '\u064B', un: '\u064C', in: '\u064D' };
/* dk: نوع نقطه (n بی‌نقطه، d1/d2 پایین، u1/u2/u3 بالا، in داخل) ؛ cn: y به حرف بعد وصل می‌شود، n «دست‌به‌کمر» است */
const AL_ = (ch, pic, dk, cn) => ({ t: 'letter', ch, pic, dk, cn, dp: dk === 'n' ? 'none' : dk[0] === 'd' || dk === 'in' ? 'down' : 'up' });
const ALE_ITEMS = {   // t: letter|sign|concept ؛ pic: تشبیه تصویری ؛ path/bg/body/dots از ale-paths.js
  alif: AL_('ا', '🪵', 'n', 'n'), mim: AL_('م', '🎈', 'n', 'y'), nun: AL_('ن', '⛵', 'u1', 'y'), lam: AL_('ل', '🦯', 'n', 'y'),
  waw: AL_('و', '⚽', 'n', 'n'), ya: AL_('ي', '🛶', 'd2', 'y'), ra: AL_('ر', '🌿', 'n', 'n'),
  ba: AL_('ب', '⛵', 'd1', 'y'), ta: AL_('ت', '⛵', 'u2', 'y'), tha: AL_('ث', '⛵', 'u3', 'y'),
  kaf: AL_('ك', '🎩', 'n', 'y'), ha_soft: AL_('ه', '🧶', 'n', 'y'), ayn: AL_('ع', '👁️', 'n', 'y'), fa: AL_('ف', '🪁', 'u1', 'y'), qaf: AL_('ق', '🌙', 'u2', 'y'),
  dal: AL_('د', '🏹', 'n', 'n'), dhal: AL_('ذ', '🏹', 'u1', 'n'), sin: AL_('س', '🪚', 'n', 'y'), shin: AL_('ش', '🪚', 'u3', 'y'),
  jim: AL_('ج', '🎣', 'in', 'y'), ha: AL_('ح', '🎣', 'n', 'y'), kha: AL_('خ', '🎣', 'u1', 'y'),
  zay: AL_('ز', '🌿', 'u1', 'n'), sad: AL_('ص', '🍃', 'n', 'y'), dad: AL_('ض', '🍃', 'u1', 'y'), ta_heavy: AL_('ط', '🥁', 'n', 'y'), za: AL_('ظ', '🥁', 'u1', 'y'), ghayn: AL_('غ', '👁️', 'u1', 'y'),
  fat: { t: 'sign', ch: '◌َ', pic: '😮' }, kas: { t: 'sign', ch: '◌ِ', pic: '😁' }, dam: { t: 'sign', ch: '◌ُ', pic: '😗' },
  maa: { t: 'sign', ch: '◌َا', pic: '↔️', ns: 1 }, muu: { t: 'sign', ch: '◌ُو', pic: '↔️', ns: 1 }, mii: { t: 'sign', ch: '◌ِي', pic: '↔️', ns: 1 },
  suk: { t: 'sign', ch: '◌ْ', pic: '✋', mk: 'ْ' }, shd: { t: 'sign', ch: '◌ّ', pic: '🦘', mk: 'ّ' },
  tnu: { t: 'sign', ch: '◌ٌ', pic: '🤫' }, tni: { t: 'sign', ch: '◌ٍ', pic: '🤫' }, tna: { t: 'sign', ch: '◌ً', pic: '🤫' },
  tnw: { t: 'sign', ch: '◌ً ◌ٍ ◌ٌ', pic: '🤫', mk: '[ً-ٍ]' },
  k_hand: { t: 'concept', ch: '🙆', pic: '✋' }, k_two: { t: 'concept', ch: '🤝', pic: '🤝' }, k_mid: { t: 'concept', ch: '🔗', pic: '🧩' }, k_end: { t: 'concept', ch: '🔚', pic: '🏁' }
};
if (typeof ALE_GLYPH !== 'undefined') for (const k in ALE_GLYPH) if (ALE_ITEMS[k]) Object.assign(ALE_ITEMS[k], ALE_GLYPH[k]);
const ALE_SIGN = { fat: 'a', kas: 'i', dam: 'u', maa: 'aa', muu: 'uu', mii: 'ii', tnu: 'un', tni: 'in', tna: 'an' };
const ALE_ALIAS = { maa: 'mim-aa', muu: 'mim-uu', mii: 'mim-ii', laa: 'lam-aa' };   // صدایی جدا ندارند؛ همان هجا
const ALE_ZWJ = '‍';
const ALE_WORDS = {   // ch: واژه ؛ bare: بدون علامت درس ؛ alt: صدای جایگزین تا ضبط شود ؛ g: گروه (برای گزینه‌های غلط)
  'w-min': { ch: 'مِنْ', bare: 'مِن', alt: 'mim-i', g: 's' }, 'w-lam': { ch: 'لَمْ', bare: 'لَم', alt: 'lam-a', g: 's' }, 'w-hal': { ch: 'هَلْ', bare: 'هَل', alt: 'ha_soft-a', g: 's' },
  'w-bal': { ch: 'بَلْ', bare: 'بَل', alt: 'ba-a', g: 's' }, 'w-qad': { ch: 'قَدْ', bare: 'قَد', alt: 'qaf-a', g: 's' }, 'w-an': { ch: 'عَنْ', bare: 'عَن', alt: 'ayn-a', g: 's' },
  'w-lan': { ch: 'لَنْ', bare: 'لَن', alt: 'lam-a', g: 's' }, 'w-lama': { ch: 'لَمَ', alt: 'lam-a', g: 's' }, 'w-hala': { ch: 'هَلَ', alt: 'ha_soft-a', g: 's' },
  'w-fii': { ch: 'فِي', alt: 'fa-ii', same: 1, g: 'f' }, laa: { ch: 'لا', alt: 'lam-aa', same: 1, g: 'f' },
  'w-inn': { ch: 'إِنْ', alt: 'alif-i', g: 'd' }, 'w-inna': { ch: 'إِنَّ', bare: 'إِنَ', alt: 'alif-i', g: 'd' }, 'w-rabi': { ch: 'رَبِ', alt: 'ra-a', g: 'd' },
  'w-rabbi': { ch: 'رَبِّ', bare: 'رَبِ', alt: 'ra-a', g: 'd' }, 'w-thuma': { ch: 'ثُمَ', alt: 'tha-u', g: 'd' }, 'w-thumma': { ch: 'ثُمَّ', bare: 'ثُمَ', alt: 'tha-u', g: 'd' },
  'w-lamma': { ch: 'لَمَّا', bare: 'لَمَا', alt: 'lam-a', g: 'd' },
  'w-ahad': { ch: 'أَحَدٌ', bare: 'أَحَد', alt: 'alif-a', g: 't' }, 'w-ahadu': { ch: 'أَحَدُ', alt: 'alif-a', g: 't' }, 'w-kitab': { ch: 'كِتَابٌ', bare: 'كِتَاب', alt: 'kaf-i', g: 't' },
  'w-rajul': { ch: 'رَجُلٍ', bare: 'رَجُل', alt: 'ra-a', g: 't' }, 'w-rajuli': { ch: 'رَجُلِ', alt: 'ra-a', g: 't' }, 'w-nara': { ch: 'نَارًا', bare: 'نَارا', alt: 'nun-aa', g: 't' }, 'w-nar': { ch: 'نَارَ', alt: 'nun-aa', g: 't' }
};
function aleItem(id) {
  if (ALE_ITEMS[id]) return ALE_ITEMS[id]; if (ALE_SHAPES[id]) return ALE_SHAPES[id];
  if (ALE_WORDS[id]) return Object.assign({ t: 'word' }, ALE_WORDS[id]);
  let m = /^(\w+)~([imf])$/.exec(id); let b = m && ALE_ITEMS[m[1]];
  if (b && b.t === 'letter') return { t: 'form', ch: m[2] === 'i' ? b.ch + ALE_ZWJ : m[2] === 'm' ? ALE_ZWJ + b.ch + ALE_ZWJ : ALE_ZWJ + b.ch, base: m[1], f: m[2] };
  m = /^(\w+)-(aa|uu|ii|an|un|in|a|i|u)$/.exec(id); b = m && ALE_ITEMS[m[1]];
  return b && b.t === 'letter' ? { t: 'syl', ch: b.ch + ALE_VOW[m[2]], base: m[1], v: m[2] } : null;
}
const S_ = (L, ...v) => v.map(x => L + '-' + x);
const ALE_SND = { welcome: 'سلام و خوشامد گرم راهنما (۲–۳ ثانیه)', again: '«دوباره گوش کن» ملایم و مهربان', good: 'تشویق شاد کوتاه (آفرین!)', bell: 'صدای زنگ (افکت)',
  'q-above': '«علامتِ بالای حرف کدام است؟»', 'q-below': '«علامتِ پایین حرف کدام است؟»', 'q-dot': '«نقطه دارد؟»', 'q-dotup': '«نقطه بالا دارد؟»', 'q-dotdown': '«نقطه پایین دارد؟»', 'q-dam': '«علامتِ ضمه کدام است؟»', 'q-which': '«کدام است؟»',
  'q-dot2up': '«دو نقطهٔ بالا دارد؟»', 'q-dot3up': '«سه نقطهٔ بالا دارد؟»', 'q-nodot': '«نقطه ندارد؟»', 'q-hand': '«کدام حرف دست‌به‌کمر است؟»', 'q-twohands': '«کدام حرف دودستی است؟»',
  'q-sukun': '«علامتِ ایستادن کدام است؟»', 'q-shadda': '«تشدید کدام است؟»', 'q-tnu': '«کدام علامت دو ضمه دارد؟»', 'q-tni': '«کدام علامت دو کسره دارد؟»', 'q-tna': '«کدام علامت دو فتحه دارد؟»',
  fat: 'نام علامت: «فتحه»', kas: 'نام علامت: «کسره»', dam: 'نام علامت: «ضمه»', suk: 'نام علامت: «سکون»', shd: 'نام علامت: «تشدید»', tnw: 'نام علامت: «تنوین»', tnu: 'نام علامت: «دو ضمه»', tni: 'نام علامت: «دو کسره»', tna: 'نام علامت: «دو فتحه»',
  k_hand: 'نام مطلب: «دست‌به‌کمر» (حرف‌هایی که به حرف بعدی دست نمی‌دهند)', k_two: 'نام مطلب: «دودستی»', k_mid: 'نام مطلب: «اول و وسط کلمه»', k_end: 'نام مطلب: «آخر کلمه»' };
for (const k in ALE_WORDS) ALE_SND[k] = 'واژه: «' + ALE_WORDS[k].ch + '» — یک بار، واضح و شمرده';
const hearQ = (a, b) => ({ k: 'hear', say: a, opts: [a, b] });
const hearN = (a, ...o) => ({ k: 'hear', say: a, opts: [a, ...o] });
const seeQ = (a, b) => ({ k: 'see', show: a, opts: [a, b] });
const findQ = (a, ...p) => ({ k: 'find', target: a, pool: [a, ...p] });
const qQ = (snd, icon, right, ...o) => ({ k: 'q', snd, icon, opts: [right, ...o], right });
const BK = { n: { id: 'n', ic: '○' }, d1: { id: 'd1', ic: '⬇️●' }, u1: { id: 'u1', ic: '⬆️●' }, u2: { id: 'u2', ic: '⬆️●●' }, u3: { id: 'u3', ic: '⬆️●●●' }, in: { id: 'in', ic: '(●)' },
  hand: { id: 'n', ic: '🙆' }, two: { id: 'y', ic: '🤝' } };
const SIG3 = ['fat', 'kas', 'dam'];
const mk3 = l => ({ k: 'mark', letters: [l], signs: SIG3, pool: SIG3 });
const rh3 = l => ({ k: 'rhythm', seq: S_(l, 'aa', 'uu', 'ii') });
const say3 = l => ({ k: 'say', ids: S_(l, 'a', 'i', 'u') });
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
    activities: [{ k: 'trace', item: 'nun', times: 3 }, { k: 'dots', items: ['nun', 'nun'] }, { k: 'rhythm', seq: ['alif-a', 'mim-a', 'nun-a'] }]
  },
  '1-5': {
    id: '1-5', tier: 1, order: 5, review: ['nun', 'fat', 'alif'], new: 'kas',
    checks: [{ k: 'q', snd: 'q-below', icon: '⬇️', opts: ['mim-i', 'mim-a'], right: 'mim-i' }, hearQ('mim-i', 'mim-a'), seeQ('nun-i', 'nun-a')],
    activities: [{ k: 'mark', letters: ['alif', 'mim', 'nun'], signs: ['fat', 'kas'], pool: ['fat', 'kas'] }, { k: 'listen', pairs: [['mim-a', 'mim-a'], ['mim-a', 'mim-i'], ['nun-i', 'nun-i'], ['nun-a', 'nun-i']] }, { k: 'sort', baskets: [{ id: 'a', ic: '◌َ 😮' }, { id: 'i', ic: '◌ِ 😁' }], items: ['mim-a', 'nun-i', 'alif-a', 'mim-i', 'nun-a', 'alif-i'] }, { k: 'say', ids: ['alif-i', 'mim-i', 'nun-i'] }]
  },
  '1-6': {
    id: '1-6', tier: 1, order: 6, review: ['nun', 'kas', 'alif'], new: 'lam',
    checks: [hearQ('lam', 'alif'), seeQ('lam', 'nun'), findQ('lam', 'alif', 'mim')],
    activities: [{ k: 'trace', item: 'lam', times: 3 }, { k: 'drag', item: 'lam' }, { k: 'pick', items: ['alif', 'lam', 'mim'], rounds: 6 }, { k: 'mark', letters: ['lam'], signs: ['fat', 'kas'], pool: ['fat', 'kas'] }]
  },
  '1-7': {
    id: '1-7', tier: 1, order: 7, review: ['lam', 'mim-a', 'mim-i'], new: 'dam',
    checks: [{ k: 'q', snd: 'q-dam', icon: '❓', opts: ['nun-u', 'nun-a', 'nun-i'], right: 'nun-u' }, hearQ('lam-u', 'lam-i'), seeQ('mim-u', 'mim-a')],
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
    activities: [{ k: 'trace', item: 'ya', times: 3 }, { k: 'dots', items: ['ya', 'nun', 'ya'] }, { k: 'rhythm', seq: [...S_('ya', 'a', 'i', 'u'), ...S_('waw', 'a', 'i', 'u')] }]
  },
  '1-10': {
    id: '1-10', tier: 1, order: 10, review: ['ya', 'waw-u', 'lam-i', 'nun-a'], new: 'ra',
    checks: [hearQ('ra', 'waw'), seeQ('ra', 'lam'), seeQ('ra-u', 'ra-i')],
    activities: [{ k: 'trace', item: 'ra', times: 3 }, { k: 'hunt', target: 'ra', n: 5, decoys: ['waw', 'nun', 'ya'] }, { k: 'rhythm', seq: ['alif-a', 'mim-i', 'nun-u', 'lam-a', 'waw-i', 'ya-u', 'ra-a'] }, { k: 'gem', item: 'alif', ayah: '112:2', demo: true }],
    assess: ['alif', 'mim', 'nun', 'lam', 'waw', 'ya', 'ra', 'fat', 'kas', 'dam']
  },
  /* ===== دستهٔ ۲: ب ت ك ه ع ف ق + مد ===== */
  '2-1': {
    id: '2-1', tier: 2, order: 1, review: ['nun', 'ya', 'alif'], new: 'ba',
    checks: [hearQ('ba', 'alif'), qQ('q-dotdown', '⬇️●', 'ba', 'nun'), findQ('ba', 'mim', 'nun')],
    activities: [{ k: 'trace', item: 'ba', times: 3 }, { k: 'dots', items: ['ba', 'nun'] }, { k: 'listen', pairs: [['ba-a', 'nun-a'], ['ba-a', 'ba-a'], ['nun-a', 'nun-a'], ['nun-a', 'ba-a']] }, mk3('ba')]
  },
  '2-2': {
    id: '2-2', tier: 2, order: 2, review: ['ba', 'nun', 'fat'], new: 'ta',
    checks: [hearQ('ta', 'lam'), seeQ('ta', 'ba'), qQ('q-dot2up', '⬆️●●', 'ta', 'ba', 'nun')],
    activities: [{ k: 'dots', items: ['ba', 'ta', 'nun'] }, { k: 'sort', by: 'dk', baskets: [BK.d1, BK.u1, BK.u2], items: ['ba', 'ta', 'nun', 'ta', 'ba', 'nun'] }, { k: 'rhythm', seq: ['ba-a', 'ta-a', 'nun-a'] }, { k: 'memory', items: ['ba', 'ta', 'nun'] }]
  },
  '2-3': {
    id: '2-3', tier: 2, order: 3, review: ['ta', 'ba', 'fat', 'alif'], new: 'maa',
    checks: [hearQ('ba-aa', 'ba-a'), hearQ('ta-aa', 'ta-a'), seeQ('nun-aa', 'nun-a')],
    activities: [{ k: 'mark', letters: ['ba', 'ta', 'mim', 'nun'], signs: ['maa'], pool: ['fat', 'maa'] }, { k: 'rhythm', seq: ['ba-a', 'ba-aa', 'ta-a', 'ta-aa', 'mim-aa'] }, { k: 'listen', pairs: [['ba-a', 'ba-aa'], ['ta-aa', 'ta-aa'], ['nun-a', 'nun-aa'], ['mim-aa', 'mim-a']] }, { k: 'say', ids: ['ba-aa', 'ta-aa', 'mim-aa', 'nun-aa'] }]
  },
  '2-4': {
    id: '2-4', tier: 2, order: 4, review: ['maa', 'ta', 'lam'], new: 'kaf',
    checks: [hearQ('kaf', 'alif'), seeQ('kaf', 'lam'), findQ('kaf', 'lam', 'alif')],
    activities: [{ k: 'trace', item: 'kaf', times: 3 }, { k: 'hunt', target: 'kaf', n: 5, decoys: ['lam', 'alif', 'mim'] }, mk3('kaf'), { k: 'rhythm', seq: ['kaf-aa', 'ta-aa', 'ba-aa'] }]
  },
  '2-5': {
    id: '2-5', tier: 2, order: 5, review: ['kaf', 'ba', 'ta', 'mim'], new: 'ha_soft',
    checks: [hearQ('ha_soft', 'mim'), seeQ('ha_soft', 'kaf'), seeQ('ha_soft-a', 'kaf-a')],
    activities: [{ k: 'trace', item: 'ha_soft', times: 3 }, { k: 'steam', item: 'ha_soft' }, { k: 'pick', items: ['ha_soft', 'kaf', 'mim'], rounds: 6 }, { k: 'rhythm', seq: ['ha_soft-a', 'kaf-a', 'mim-a'] }]
  },
  '2-6': {
    id: '2-6', tier: 2, order: 6, review: ['ha_soft', 'maa', 'waw'], new: 'muu',
    checks: [hearQ('ta-uu', 'ta-u'), hearQ('ha_soft-uu', 'ha_soft-u'), seeQ('ba-uu', 'ba-aa')],
    activities: [{ k: 'mark', letters: ['ba', 'ta', 'kaf', 'ha_soft'], signs: ['muu'], pool: ['dam', 'muu'] }, { k: 'listen', pairs: [['ba-aa', 'ba-uu'], ['ta-uu', 'ta-uu'], ['kaf-aa', 'kaf-uu'], ['ha_soft-uu', 'ha_soft-uu']] }, { k: 'sort', baskets: [{ id: 'aa', ic: '◌َا' }, { id: 'uu', ic: '◌ُو' }], items: ['ba-aa', 'ta-uu', 'kaf-aa', 'ha_soft-uu', 'ba-uu', 'ta-aa'] }, { k: 'say', ids: ['ha_soft-uu', 'kaf-uu', 'ba-uu'] }]
  },
  '2-7': {
    id: '2-7', tier: 2, order: 7, review: ['muu', 'alif', 'ha_soft'], new: 'ayn',
    checks: [hearQ('ayn', 'ha_soft'), seeQ('ayn', 'alif'), seeQ('ayn-a', 'alif-a')],
    activities: [{ k: 'trace', item: 'ayn', times: 3 }, { k: 'listen', pairs: [['alif-a', 'ayn-a'], ['alif-a', 'alif-a'], ['ayn-i', 'alif-i'], ['ayn-u', 'ayn-u'], ['alif-u', 'ayn-u'], ['ayn-a', 'ayn-a']] }, { k: 'say', ids: ['ayn-a', 'ayn-i', 'ayn-u'] }, { k: 'hunt', target: 'ayn', n: 5, decoys: ['ha_soft', 'mim', 'alif'] }]
  },
  '2-8': {
    id: '2-8', tier: 2, order: 8, review: ['ayn', 'maa', 'muu'], new: 'mii',
    checks: [hearQ('mim-ii', 'mim-i'), hearQ('ta-ii', 'ta-uu'), seeQ('nun-ii', 'nun-uu')],
    activities: [{ k: 'mark', letters: ['ba', 'ta', 'kaf', 'nun'], signs: ['mii'], pool: ['kas', 'mii'] }, { k: 'rhythm', seq: ['mim-aa', 'mim-uu', 'mim-ii'] }, { k: 'sort', baskets: [{ id: 'aa', ic: '◌َا' }, { id: 'uu', ic: '◌ُو' }, { id: 'ii', ic: '◌ِي' }], items: ['ba-aa', 'ta-ii', 'kaf-uu', 'nun-ii', 'ha_soft-aa', 'mim-uu'] }, { k: 'listen', pairs: [['ba-aa', 'ba-ii'], ['ta-ii', 'ta-ii'], ['kaf-uu', 'kaf-ii'], ['nun-aa', 'nun-aa']] }]
  },
  '2-9': {
    id: '2-9', tier: 2, order: 9, review: ['mii', 'mim', 'maa'], new: 'fa',
    checks: [hearQ('fa', 'alif'), seeQ('fa', 'mim'), findQ('fa', 'mim', 'ha_soft')],
    activities: [{ k: 'trace', item: 'fa', times: 3 }, { k: 'memory', items: ['mim', 'fa', 'ayn', 'ha_soft'] }, { k: 'rhythm', seq: ['fa-a', 'fa-i', 'fa-u', 'fa-aa', 'fa-ii', 'fa-uu'] }, { k: 'say', ids: ['fa-ii', 'w-fii'] }]
  },
  '2-10': {
    id: '2-10', tier: 2, order: 10, review: ['fa', 'kaf', 'ayn'], new: 'qaf',
    checks: [hearQ('qaf', 'alif'), qQ('q-dot2up', '⬆️●●', 'qaf', 'fa'), seeQ('qaf-a', 'kaf-a')],
    activities: [{ k: 'trace', item: 'qaf', times: 3 }, { k: 'listen', pairs: [['kaf-a', 'qaf-a'], ['qaf-a', 'qaf-a'], ['kaf-u', 'kaf-u'], ['qaf-i', 'kaf-i'], ['kaf-a', 'kaf-a'], ['qaf-u', 'kaf-u']] }, { k: 'dots', items: ['fa', 'qaf'] }, { k: 'say', ids: ['qaf-a', 'qaf-i', 'qaf-u'] }],
    assess: ['ba', 'ta', 'kaf', 'ha_soft', 'ayn', 'fa', 'qaf', 'maa', 'muu', 'mii']
  },
  /* ===== دستهٔ ۳: د ذ س ش ج ح خ + شکل حروف ===== */
  '3-1': {
    id: '3-1', tier: 3, order: 1, review: ['qaf', 'mii', 'ya'], new: 'dal',
    checks: [hearQ('dal', 'alif'), seeQ('dal', 'ra'), seeQ('dal-u', 'dal-a')],
    activities: [{ k: 'trace', item: 'dal', times: 3 }, { k: 'hunt', target: 'dal', n: 5, decoys: ['ra', 'alif', 'waw'] }, mk3('dal'), rh3('dal')]
  },
  '3-2': {
    id: '3-2', tier: 3, order: 2, review: ['dal', 'ra', 'kaf'], new: 'dhal',
    checks: [hearQ('dhal', 'alif'), qQ('q-dot', '●', 'dhal', 'dal'), seeQ('dhal-a', 'dal-a')],
    activities: [{ k: 'trace', item: 'dhal', times: 3 }, { k: 'dots', items: ['dhal', 'dhal'] }, { k: 'listen', pairs: [['dhal-a', 'dal-a'], ['dal-a', 'dal-a'], ['dhal-i', 'dhal-i'], ['dal-u', 'dhal-u'], ['dhal-a', 'dhal-a'], ['dal-i', 'dhal-i']] }, say3('dhal')]
  },
  '3-3': {
    id: '3-3', tier: 3, order: 3, review: ['dhal', 'dal', 'alif', 'ra'], new: 'k_hand',
    checks: [qQ('q-hand', '🙆', 'dal', 'ba'), qQ('q-twohands', '🤝', 'mim', 'alif'), qQ('q-hand', '🙆', 'ra', 'ba', 'ta')],
    activities: [{ k: 'sort', by: 'cn', baskets: [BK.hand, BK.two], items: ['dal', 'ba', 'alif', 'mim', 'ra', 'ta', 'waw', 'nun'] }, { k: 'sort', by: 'cn', baskets: [BK.hand, BK.two], items: ['dhal', 'kaf', 'waw', 'lam', 'alif', 'fa', 'ra', 'ayn'] }, { k: 'memory', items: ['alif', 'dal', 'ra', 'waw'] }]
  },
  '3-4': {
    id: '3-4', tier: 3, order: 4, review: ['k_hand', 'dhal', 'ta'], new: 'sin',
    checks: [hearQ('sin', 'alif'), seeQ('sin', 'nun'), seeQ('sin-a', 'dal-a')],
    activities: [{ k: 'trace', item: 'sin', times: 3 }, { k: 'hunt', target: 'sin', n: 5, decoys: ['ba', 'nun', 'mim'] }, mk3('sin'), rh3('sin')]
  },
  '3-5': {
    id: '3-5', tier: 3, order: 5, review: ['sin', 'dhal', 'ba'], new: 'shin',
    checks: [hearQ('shin', 'alif'), qQ('q-dot', '●', 'shin', 'sin'), seeQ('shin-a', 'sin-a')],
    activities: [{ k: 'trace', item: 'shin', times: 3 }, { k: 'listen', pairs: [['sin-a', 'shin-a'], ['shin-a', 'shin-a'], ['sin-i', 'sin-i'], ['sin-u', 'shin-u'], ['shin-i', 'shin-i'], ['shin-a', 'sin-a']] }, { k: 'sort', by: 'dk', baskets: [BK.n, BK.u1, BK.u3], items: ['sin', 'shin', 'dal', 'dhal', 'kaf', 'ha_soft'] }, say3('shin')]
  },
  '3-6': {
    id: '3-6', tier: 3, order: 6, review: ['sin', 'shin', 'ba', 'mim'], new: 'k_mid',
    checks: [hearN('ta~m', 'ba~m', 'nun~m'), hearQ('sin~m', 'shin~m'), hearQ('mim~m', 'kaf~m')],
    activities: [{ k: 'show', frames: ['ba', 'ba~i', 'ba~m'] }, { k: 'show', frames: ['sin', 'sin~i', 'sin~m'] }, { k: 'pick', items: ['ba~m', 'sin~m', 'mim~m'], rounds: 6 }, { k: 'memory', items: ['ba~m', 'sin~m', 'mim~m', 'kaf~m'] }]
  },
  '3-7': {
    id: '3-7', tier: 3, order: 7, review: ['k_mid', 'shin', 'fa'], new: 'jim',
    checks: [hearQ('jim', 'alif'), findQ('jim', 'mim', 'ha_soft'), seeQ('jim-a', 'dal-a'), hearQ('jim~m', 'ba~m')],
    activities: [{ k: 'trace', item: 'jim', times: 3 }, { k: 'show', frames: ['jim', 'jim~i', 'jim~m'] }, { k: 'dots', items: ['jim', 'jim'] }, mk3('jim')]
  },
  '3-8': {
    id: '3-8', tier: 3, order: 8, review: ['jim', 'ha_soft', 'kaf'], new: 'ha',
    checks: [hearQ('ha', 'alif'), qQ('q-nodot', '○', 'ha', 'jim'), seeQ('ha-a', 'ha_soft-a'), hearQ('ha~m', 'jim~m')],
    activities: [{ k: 'trace', item: 'ha', times: 3 }, { k: 'listen', pairs: [['ha_soft-a', 'ha-a'], ['ha-a', 'ha-a'], ['ha_soft-i', 'ha_soft-i'], ['ha-u', 'ha_soft-u'], ['ha-i', 'ha-i'], ['ha_soft-a', 'ha_soft-a']] }, { k: 'dots', items: ['jim', 'jim'] }, say3('ha')]
  },
  '3-9': {
    id: '3-9', tier: 3, order: 9, review: ['ha', 'jim', 'kaf'], new: 'kha',
    checks: [hearQ('kha', 'alif'), qQ('q-dotup', '⬆️●', 'kha', 'jim', 'ha'), seeQ('kha-a', 'ha-a'), hearQ('kha~m', 'ha~m')],
    activities: [{ k: 'dots', items: ['jim', 'kha', 'jim', 'kha'] }, { k: 'sort', by: 'dk', baskets: [BK.in, BK.n, BK.u1], items: ['jim', 'ha', 'kha', 'kha', 'jim', 'ha'] }, { k: 'listen', pairs: [['ha-a', 'kha-a'], ['kha-a', 'kha-a'], ['ha-i', 'ha-i'], ['kha-u', 'ha-u']] }, { k: 'memory', items: ['jim', 'ha', 'kha'] }]
  },
  '3-10': {
    id: '3-10', tier: 3, order: 10, review: ['k_hand', 'k_mid', 'kha'], new: 'k_end',
    checks: [hearQ('ba~f', 'ta~f'), hearQ('sin~f', 'shin~f'), hearQ('jim~f', 'mim~f'), hearQ('laa', 'lam')],
    activities: [{ k: 'show', frames: ['ba', 'ba~f'] }, { k: 'show', frames: ['jim', 'jim~f', 'laa'] }, { k: 'hunt', target: 'ba~f', n: 5, decoys: ['ta~f', 'jim~f', 'sin~f'] }, { k: 'memory', items: ['ba~f', 'jim~f', 'mim~f', 'laa'] }, { k: 'gem', item: 'fa', ayah: '105:1', game: true }],
    assess: ['dal', 'dhal', 'sin', 'shin', 'jim', 'ha', 'kha', 'k_hand', 'k_mid', 'k_end']
  },
  /* ===== دستهٔ ۴: ز ث ص ض ط ظ غ + سکون، تشدید، تنوین ===== */
  '4-1': {
    id: '4-1', tier: 4, order: 1, review: ['ra', 'dhal', 'kha'], new: 'zay',
    checks: [hearQ('zay', 'alif'), qQ('q-dot', '●', 'zay', 'ra'), seeQ('zay-a', 'ra-a'), qQ('q-hand', '🙆', 'zay', 'ba')],
    activities: [{ k: 'trace', item: 'zay', times: 3 }, { k: 'dots', items: ['zay', 'zay'] }, { k: 'sort', by: 'cn', baskets: [BK.hand, BK.two], items: ['alif', 'dal', 'dhal', 'ra', 'zay', 'waw', 'ba', 'ta', 'nun', 'kaf'] }, { k: 'listen', pairs: [['ra-a', 'zay-a'], ['zay-a', 'zay-a'], ['ra-i', 'ra-i'], ['zay-u', 'ra-u'], ['zay-i', 'zay-i'], ['ra-a', 'ra-a']] }]
  },
  '4-2': {
    id: '4-2', tier: 4, order: 2, review: ['ba', 'ta', 'dhal', 'sin'], new: 'tha',
    checks: [hearQ('tha', 'ta'), qQ('q-dot3up', '⬆️●●●', 'tha', 'ba', 'ta'), seeQ('tha-a', 'sin-a'), hearQ('tha~m', 'ta~m')],
    activities: [{ k: 'dots', items: ['ba', 'ta', 'tha', 'nun'] }, { k: 'sort', by: 'dk', baskets: [BK.d1, BK.u1, BK.u2, BK.u3], items: ['ba', 'ta', 'tha', 'nun', 'tha', 'ba'] }, { k: 'listen', pairs: [['tha-a', 'sin-a'], ['tha-a', 'dhal-a'], ['tha-a', 'tha-a'], ['sin-u', 'tha-u'], ['dhal-i', 'tha-i'], ['tha-i', 'tha-i']] }, say3('tha')]
  },
  '4-3': {
    id: '4-3', tier: 4, order: 3, review: ['tha', 'zay', 'nun-a', 'lam-i'], new: 'suk',
    checks: [qQ('q-sukun', '✋', 'suk', 'fat', 'kas'), hearQ('w-lam', 'w-lama'), seeQ('w-hal', 'w-hala')],
    activities: [{ k: 'mark', words: ['w-min', 'w-lam', 'w-hal', 'w-bal'], signs: ['suk'], pool: ['suk', 'fat', 'kas'] }, { k: 'rhythm', seq: ['w-min', 'w-lam', 'w-hal', 'w-bal', 'w-qad', 'w-an', 'w-lan'] }, { k: 'memory', items: ['w-min', 'w-lam', 'w-hal', 'w-bal'] }, { k: 'gem', item: 'suk', ayah: '105:2', game: true }]
  },
  '4-4': {
    id: '4-4', tier: 4, order: 4, review: ['sin', 'tha', 'suk'], new: 'sad',
    checks: [hearQ('sad', 'alif'), seeQ('sad', 'sin'), findQ('sad', 'mim', 'fa'), hearQ('sad~m', 'sin~m')],
    activities: [{ k: 'trace', item: 'sad', times: 3 }, { k: 'listen', pairs: [['sin-a', 'sad-a'], ['sad-a', 'sad-a'], ['sin-u', 'sin-u'], ['sad-i', 'sin-i'], ['sad-u', 'sad-u'], ['sin-a', 'sad-a']] }, say3('sad'), { k: 'hunt', target: 'sad', n: 5, decoys: ['sin', 'mim', 'fa'] }]
  },
  '4-5': {
    id: '4-5', tier: 4, order: 5, review: ['sad', 'dhal', 'dal'], new: 'dad',
    checks: [hearQ('dad', 'alif'), qQ('q-dot', '●', 'dad', 'sad'), seeQ('dad-a', 'sad-a'), hearQ('dad~m', 'sad~m')],
    activities: [{ k: 'trace', item: 'dad', times: 3 }, { k: 'listen', pairs: [['dad-a', 'sad-a'], ['dad-a', 'dal-a'], ['dad-i', 'dad-i'], ['sad-u', 'dad-u'], ['dal-a', 'dad-a'], ['dad-u', 'dad-u']] }, { k: 'sort', by: 'dk', baskets: [BK.n, BK.u1], items: ['sad', 'dad', 'dal', 'dhal', 'ra', 'zay'] }, say3('dad')]
  },
  '4-6': {
    id: '4-6', tier: 4, order: 6, review: ['suk', 'dad', 'tha', 'nun-a'], new: 'shd',
    checks: [qQ('q-shadda', '🦘', 'shd', 'suk', 'fat'), hearQ('w-inna', 'w-inn'), seeQ('w-thumma', 'w-thuma')],
    activities: [{ k: 'show', frames: ['w-inn', 'w-inna'] }, { k: 'mark', words: ['w-inna', 'w-rabbi', 'w-thumma', 'w-lamma'], signs: ['shd'], pool: ['shd', 'suk', 'fat'] }, { k: 'listen', pairs: [['w-rabi', 'w-rabbi'], ['w-inna', 'w-inna'], ['w-inn', 'w-inna'], ['w-thumma', 'w-thuma']] }, { k: 'gem', item: 'shd', ayah: '107:1', game: true }]
  },
  '4-7': {
    id: '4-7', tier: 4, order: 7, review: ['ta', 'sad', 'dad'], new: 'ta_heavy',
    checks: [hearQ('ta_heavy', 'alif'), seeQ('ta_heavy', 'ta'), findQ('ta_heavy', 'sad', 'kaf'), hearQ('ta_heavy~m', 'ta~m')],
    activities: [{ k: 'trace', item: 'ta_heavy', times: 3 }, { k: 'drag', item: 'ta_heavy' }, { k: 'listen', pairs: [['ta-a', 'ta_heavy-a'], ['ta_heavy-a', 'ta_heavy-a'], ['ta-u', 'ta-u'], ['ta_heavy-i', 'ta-i'], ['ta_heavy-u', 'ta_heavy-u'], ['ta-a', 'ta_heavy-a']] }, say3('ta_heavy')]
  },
  '4-8': {
    id: '4-8', tier: 4, order: 8, review: ['ta_heavy', 'dhal', 'dad'], new: 'za',
    checks: [hearQ('za', 'alif'), qQ('q-dot', '●', 'za', 'ta_heavy'), seeQ('za-a', 'ta_heavy-a'), hearQ('za~m', 'ta_heavy~m')],
    activities: [{ k: 'dots', items: ['za', 'za'] }, { k: 'listen', pairs: [['za-a', 'dhal-a'], ['za-a', 'ta_heavy-a'], ['za-i', 'za-i'], ['dhal-u', 'za-u'], ['ta_heavy-a', 'za-a'], ['za-u', 'za-u']] }, { k: 'sort', by: 'dk', baskets: [BK.n, BK.u1], items: ['ta_heavy', 'za', 'sad', 'dad', 'dal', 'dhal'] }, say3('za')]
  },
  '4-9': {
    id: '4-9', tier: 4, order: 9, review: ['shd', 'suk', 'fat', 'kas'], new: 'tnw',
    checks: [qQ('q-tnu', '❓', 'tnu', 'tni', 'tna'), hearQ('w-ahad', 'w-ahadu'), qQ('q-tni', '❓', 'tni', 'tnu', 'tna'), hearQ('w-rajul', 'w-rajuli'), qQ('q-tna', '❓', 'tna', 'tnu', 'tni'), hearQ('w-nara', 'w-nar')],
    activities: [{ k: 'mark', letters: ['ba'], signs: ['tnu', 'tni', 'tna'], pool: ['tnu', 'tni', 'tna'] }, { k: 'show', frames: ['ba-u', 'nun', 'ba-un'] }, { k: 'rhythm', seq: ['ba-un', 'ba-in', 'ba-an', 'ta-un', 'ta-in', 'ta-an'] }, { k: 'gem', item: 'tnw', ayah: '104:1', game: true }]
  },
  '4-10': {
    id: '4-10', tier: 4, order: 10, review: ['ayn', 'qaf', 'tnw'], new: 'ghayn',
    checks: [hearQ('ghayn', 'alif'), qQ('q-dot', '●', 'ghayn', 'ayn'), seeQ('ghayn-a', 'ayn-a'), hearQ('ghayn~m', 'ayn~m')],
    activities: [{ k: 'dots', items: ['ghayn', 'ghayn'] }, { k: 'listen', pairs: [['qaf-a', 'ghayn-a'], ['ayn-a', 'ghayn-a'], ['ghayn-i', 'ghayn-i'], ['ayn-u', 'ghayn-u'], ['ghayn-a', 'qaf-a'], ['ghayn-u', 'ghayn-u']] }, say3('ghayn'), { k: 'hunt', target: 'ghayn', n: 5, decoys: ['ayn', 'fa', 'qaf'] }],
    assess: ['zay', 'tha', 'sad', 'dad', 'ta_heavy', 'za', 'ghayn', 'suk', 'shd', 'tnw']
  }
};
function aleSoundIds() {   // همهٔ شناسه‌های صدای لازم (برای فهرست ضبط)
  const out = {}; const add = (id, why) => { if (id && !out[id]) out[id] = why; };
  const walk = (v, why) => {
    if (typeof v === 'string') {
      if (v.includes('~')) v = v.split('~')[0]; if (ALE_ALIAS[v]) v = ALE_ALIAS[v];
      if (aleItem(v) && !ALE_SHAPES[v] || v === 'bell' || ALE_SND[v]) add(v, why);
    } else if (Array.isArray(v)) v.forEach(x => walk(x, why)); else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(x, why));
  };
  ['welcome', 'again', 'good', 'bell'].forEach(k => add(k, ALE_SND[k]));
  for (const L of Object.values(ALE_LESSONS)) { const w = 'درس ' + L.id; walk(L.review, w); walk(L.new, w); walk(L.checks, w); walk(L.activities, w); walk(L.assess, w); }
  return out;
}
