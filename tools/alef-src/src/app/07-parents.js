/* ============ والدین ============ */
const normDigits = t => String(t).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
const mathQ = hard => { const a = hard ? 17 + (Math.random() * 12 | 0) : 12 + (Math.random() * 8 | 0), b = hard ? 13 + (Math.random() * 9 | 0) : 3 + (Math.random() * 7 | 0); return { a, b, r: a * b, hard: !!hard }; };
VIEW.parents = () => {
  if (Date.now() < unlockUntil) return parentsMain();
  if (S.set.pin && !gateQ) return `<div class="stack" style="padding-top:20px"><div style="text-align:center"><div class="big-emoji">🔒</div><h1>بخش والدین</h1><p class="muted">رمز چهار رقمی را وارد کن.</p></div>
    <input type="password" id="pin" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="رمز" style="text-align:center;font-size:1.6rem;letter-spacing:.5em">
    <button class="btn" data-act="pinGo">ورود</button><button class="btn ghost small" style="margin:auto" data-act="pinForgot">رمز را فراموش کرده‌ام</button></div>`;
  gateQ = gateQ || mathQ(false);
  return `<div class="stack" style="padding-top:20px"><div style="text-align:center"><div class="big-emoji">🔒</div><h1>بخش والدین</h1><p class="muted">برای ورود، این مسئله را حل کن:</p>
    <p style="font-size:1.6rem;font-weight:800;direction:ltr">${fa(gateQ.a)} × ${fa(gateQ.b)} = ؟</p></div>
    <input type="text" id="ans" inputmode="numeric" autocomplete="off" aria-label="پاسخ" style="text-align:center;font-size:1.4rem">
    <button class="btn" data-act="mathGo">ورود</button></div>`;
};
function parentsMain() {
  const profs = Object.values(S.profiles);
  const kids = profs.map(p => { const l = Object.keys(p.ay).length, bl = Object.values(p.ay).filter(x => x.b >= 5).length;
    return `<button class="li" data-act="pEdit" data-id="${p.id}"><span class="av">${p.av}</span><span class="grow"><b>${esc(p.name)}</b>${p.id === S.active ? ' <span class="tag">فعال</span>' : ''}<div class="meta muted" style="font-size:.9rem">${fa(l)} از ${fa(TOTAL)} آیه · ${fa(bl)} گل شکفته · ${fa(p.stars)} ستاره</div></span><span class="muted">‹</span></button>`; }).join('');
  return `<div class="stack"><h1>بخش والدین</h1>
    <div class="card"><b>کودکان</b><div class="list" style="margin-top:6px">${kids}</div><div class="stack" style="margin-top:10px"><button class="btn ghost small" data-act="addKid">+ کودک تازه</button></div></div>
    <div class="card stack"><b>صدا و نمایش</b>
      <div><label class="f">تعداد شنیدن هر آیه: <b id="rpv">${fa(S.set.repeats)}</b></label><input type="range" min="1" max="7" step="1" value="${S.set.repeats}" data-inp="repeats"></div>
      <div><label class="f">سرعت پخش: <b id="rtv">${fa(S.set.rate.toFixed(2))}</b></label><input type="range" min="0.7" max="1.2" step="0.05" value="${S.set.rate}" data-inp="rate"></div>
      <div><label class="f">اندازهٔ متن آیه</label><input type="range" min="0.9" max="1.4" step="0.05" value="${S.set.fs}" data-inp="fs"><div class="ayah" style="padding:0">قُلْ هُوَ ٱللَّهُ أَحَدٌ</div></div>
      <div class="seg"><button data-act="snd" aria-pressed="${S.set.sound}">صدای افکت: ${S.set.sound ? 'روشن' : 'خاموش'}</button><button data-act="img" aria-pressed="${S.set.img}">تصویر آیه (آنلاین): ${S.set.img ? 'روشن' : 'خاموش'}</button></div>
      <p class="muted" style="margin:0;font-size:.9rem">وقتی اینترنت هست، در گوش‌دادن و برگهٔ آیه، تصویر آیه از EveryAyah نمایش داده می‌شود. بدون اینترنت یا اگر بارگیری نشد، همان متن با فونت می‌آید. در مرحله‌های جای خالی، چیدن و از حفظ‌خواندن همیشه متن است.</p></div>
    <div class="card stack"><b>دانلودها (برای کار بدون اینترنت)</b>
      <p class="muted" style="margin:0">صدای قاری و تصویر آیه‌ها را روی همین دستگاه ذخیره یا پاک کنید.</p>
      <button class="btn water" data-act="go" data-to="downloads">مدیریت دانلودها</button></div>
    <div class="card stack"><b>🧪 حالت آزمایشی</b>
      <p class="muted" style="margin:0">همهٔ مرحله‌ها و حالت‌ها را بدون دست‌زدن به پیشرفت کودکان امتحان کنید: هر نوع درس، هر مرحلهٔ رشد گیاه و گذشتن چند روز. چیزی ذخیره نمی‌شود و با خروج یا قفل‌کردن این بخش، همه‌چیز به حالت عادی برمی‌گردد.</p>
      ${demo ? '<button class="btn" data-act="demoTools">ابزارهای آزمایش</button><button class="btn ghost" data-act="demoExit">خروج از حالت آزمایشی</button>' : '<button class="btn gold" data-act="demoStart">شروع حالت آزمایشی</button>'}</div>
    <div class="card stack"><b>پشتیبان‌گیری</b><p class="muted" style="margin:0">پیشرفت همهٔ کودکان فقط روی همین دستگاه ذخیره می‌شود. یک نسخهٔ پشتیبان نگه دارید.</p>
      <div class="row"><button class="btn ghost small" data-act="export">ذخیرهٔ فایل</button><button class="btn ghost small" data-act="import">بازیابی از فایل</button></div><input type="file" id="impf" accept=".json,application/json" hidden></div>
    <div class="card stack"><b>رمز ورود به این بخش</b><p class="muted" style="margin:0">${S.set.pin ? 'رمز فعال است.' : 'اکنون با یک مسئلهٔ ریاضی وارد می‌شوید. می‌توانید رمز چهار رقمی بگذارید.'}</p>
      <div class="row"><button class="btn ghost small" data-act="setPin">${S.set.pin ? 'تغییر رمز' : 'گذاشتن رمز'}</button>${S.set.pin ? '<button class="btn ghost small" data-act="clearPin">برداشتن رمز</button>' : ''}</div></div>
    <div class="card"><b>دربارهٔ برنامه</b>
      <p class="muted" style="font-size:.95rem">متن آیات: ${esc(D.sources.text)}</p><p class="muted" style="font-size:.95rem">معنی آیات: ${esc(D.sources.meaning)}</p>
      <p class="muted" style="font-size:.95rem">تصویر آیه (در حالت آنلاین): everyayah.com. فونت متن قرآن: شهرزاد نو (SIL OFL). متن و ترجمه را یک بار با معلم یا مصحف چاپی تطبیق دهید.</p>
      <p style="font-size:.95rem">ساخته‌شده توسط حسین شیبه · <a href="https://sheibah.ir" target="_blank" rel="noopener">sheibah.ir</a></p>
      ${deferredPrompt ? '<button class="btn ghost small" data-act="install">نصب برنامه روی دستگاه</button>' : '<p class="muted" style="font-size:.9rem">برای نصب: در Chrome گزینهٔ «نصب برنامه»، در Safari دکمهٔ «اشتراک‌گذاری» و سپس «افزودن به صفحهٔ اصلی».</p>'}</div>
    <button class="btn ghost" data-act="lockNow">قفل‌کردن این بخش</button></div>`;
}
function editKid(id) {
  const p = S.profiles[id];
  openModal(`<div class="stack"><b style="font-size:1.2rem">${p.av} ${esc(p.name)}</b>
    <div><label class="f" for="ename">اسم</label><input type="text" id="ename" value="${esc(p.name)}" maxlength="20"></div>
    <div><label class="f" for="enew">آیهٔ جدید در هر روز</label><select id="enew">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${p.goal.newPerDay === n ? 'selected' : ''}>${fa(n)}</option>`).join('')}</select></div>
    <div><label class="f" for="erev">بیشترین مرور در هر درس</label><select id="erev">${[5, 10, 15, 20].map(n => `<option value="${n}" ${p.goal.revMax === n ? 'selected' : ''}>${fa(n)}</option>`).join('')}</select></div>
    <button class="btn" data-act="saveKid" data-id="${id}">ذخیره</button>
    <button class="btn ghost" data-act="useKid" data-id="${id}">فعال‌کردن این کودک</button>
    <button class="btn ghost" data-act="resetKid" data-id="${id}">پاک‌کردن پیشرفت</button>
    <button class="btn danger" data-act="delKid" data-id="${id}">حذف این کودک</button>
    <button class="btn ghost small" data-act="close" style="margin:auto">بستن</button></div>`);
}
async function runPool(jobs, n, fn, onTick) { let i = 0, done = 0; await Promise.all([...Array(n)].map(async () => { while (i < jobs.length) { const j = jobs[i++]; await fn(j); onTick && onTick(++done, jobs.length); } })); }
function exportBackup() { const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `baghe-hifz-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

