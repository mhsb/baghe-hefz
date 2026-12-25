/* ============ قفل بازی‌ها: کارت‌ها، راهنمای بازشدن و جشن ============ */
const gameOpen = id => id === 'world' || (id === 'run' ? runPlan().length > 0 : learnedList().length > 0 && buildGame(id).length > 0);
const lockedGames = () => [...Object.keys(GAMES), 'run'].filter(id => !gameOpen(id));
const gameInfo = id => id === 'run' ? { emoji: '🏃', name: 'دونده', desc: 'بدو و آیهٔ درستِ بعدی را بگیر!' }
  : id === 'world' ? { emoji: '🧱', name: 'شهر حروف', desc: 'با کلمه‌های آیه برج بساز!' } : GAMES[id];
function unlockNeed(id) {          // چند آیه حفظ شده و چند تا لازم است
  if (id === 'seq') {
    let best = 0;
    for (const sid of PATH) { let r = 0; for (let a = 1; a <= byId[sid].v.length; a++) { r = learned(sid, a) ? r + 1 : 0; if (r > best) best = r; } }
    return { have: Math.min(best, 2), need: 3, text: 'سه آیهٔ پشت‌سرهم از یک سوره بکار' };
  }
  if (id === 'run') return { have: 0, need: 1, text: 'آیهٔ اول سورهٔ ناس را بکار' };
  const any = learnedList().length > 0;
  return { have: 0, need: 1, text: any ? 'یک آیهٔ دیگر بکار' : 'اولین آیه‌ات را بکار' };
}
const lockBar = u => `<span class="lbar" aria-hidden="true"><i style="width:${Math.round(u.have / u.need * 100)}%"></i></span>`;
function bigCard(id) {
  const g = gameInfo(id), ok = gameOpen(id), u = ok ? null : unlockNeed(id), rec = id === 'run' ? P().rb || 0 : 0;
  return `<button class="big-game g-${id}${ok ? '' : ' locked'}" data-act="${!ok ? 'lockedGame' : id === 'run' ? 'runOpen' : 'wdOpen'}" data-g="${id}">
    <span class="art" aria-hidden="true">${ok ? '' : '<i>🔒</i>'}</span><b>${g.name}</b>
    <small>${ok ? (rec ? '🏆 ' + fa(rec) : g.desc) : u.text}</small>${ok ? '<span class="play">بازی کن ▶</span>' : lockBar(u) + '<span class="play">چطور باز شود؟</span>'}</button>`;
}
const bigGames = () => `<div class="big-games">${bigCard('world')}${bigCard('run')}</div>${seaCard()}`;

/* دریای معنا برنامه‌ای جداست که در پوشهٔ darya-mana همین ریپو ساخته می‌شود */
const SEA_URL = 'darya-mana/';
const seaCard = () => `<button class="sea-card" data-act="seaOpen"><span aria-hidden="true">🌊</span><span><b>دریای معنا</b><small>معنی کلمه‌ها را از ته دریا بیاور</small></span><span class="go" aria-hidden="true">‹</span></button>`;
async function openSea() {
  const page = SEA_URL + 'index.html';
  if (location.protocol === 'file:') { location.href = page; return; }
  try { if ((await fetch(SEA_URL + 'manifest.json')).ok) { location.href = SEA_URL; return; } }
  catch (e) { if (window.caches && await caches.match(page)) { location.href = SEA_URL; return; } }
  toast('برای بارِ اولِ دریای معنا اینترنت لازم است');
}
function smallCard(id) {
  const g = GAMES[id], ok = gameOpen(id), u = ok ? null : unlockNeed(id);
  return `<button class="mini-game${ok ? '' : ' locked'}" style="--gh:${g.hue}" data-act="${ok ? 'gameStart' : 'lockedGame'}" data-g="${id}">
    <span class="gem blk" style="--bt:var(--t-${g.bt})" aria-hidden="true">${g.emoji}</span><b>${g.name}</b>
    <small>${ok ? (recOf(id) ? '🏆 ' + fa(recOf(id)) : 'بازی کن') : `🔒 ${fa(u.have)} از ${fa(u.need)} آیه`}</small></button>`;
}
function openLocked(id) {
  const g = gameInfo(id), u = unlockNeed(id);
  openModal(`<div class="stack" style="text-align:center"><div class="big-emoji">${g.emoji}🔒</div><b style="font-size:1.25rem">${g.name} هنوز قفل است</b>
    <p style="margin:0">${u.text} تا باز شود 🌱</p>${lockBar(u)}<p class="muted" style="margin:0">${fa(u.have)} از ${fa(u.need)} آیه</p>
    <button class="btn gold" data-act="unlockGo" data-g="${id}">برویم بکاریم</button><button class="btn ghost" data-act="close">بعداً</button></div>`);
}
function unlockedCard() {          // پایان درس: بازی‌هایی که همین حالا باز شدند
  const fresh = (sess.locked || []).filter(gameOpen);
  if (!fresh.length) return '';
  const first = fresh.includes('run') ? 'run' : fresh[0];
  return `<div class="card unlocked"><b>🎉 ${fresh.length > 1 ? fa(fresh.length) + ' بازی تازه باز شد!' : gameInfo(first).name + ' باز شد!'}</b>
    <p>${fresh.map(id => gameInfo(id).emoji + ' ' + gameInfo(id).name).join('، ')}</p>
    <button class="btn gold" data-act="playNow" data-g="${first}">همین حالا ${gameInfo(first).name} بازی کن</button></div>`;
}
