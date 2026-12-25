#!/usr/bin/env python3
"""تست‌های باغ حفظ.  اجرا:  pip install playwright && playwright install chromium && python3 tests/test_app.py"""
import contextlib, functools, http.server, pathlib, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ['index.html', 'sw.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'fonts']


def check(name, ok):
    print(('✔ ' if ok else '✘ ') + name)
    if not ok:
        check.failed += 1
check.failed = 0


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@contextlib.contextmanager
def serve(folder):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        yield f'http://127.0.0.1:{srv.server_port}/'
    finally:
        srv.shutdown()


def built_is_current():
    before = [(ROOT / f).read_bytes() for f in ('index.html', 'sw.js')]
    subprocess.run([sys.executable, str(ROOT / 'tools/alef-src/build.py')], check=True, capture_output=True)
    check('index.html و sw.js با سورس هم‌خوان‌اند', before == [(ROOT / f).read_bytes() for f in ('index.html', 'sw.js')])


def app_tests(b, url):
    ctx = b.new_context(service_workers='block'); pg = ctx.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(url); pg.fill('#nm', 'آزمایش'); pg.click('[data-act=create]')
    check('ساخت کودک', pg.evaluate('Object.keys(S.profiles).length') == 1)

    bad = pg.evaluate('''() => { const bad = [];
      for (const [id] of ALE_PLAN) {
        aleBegin(id); let guard = 0;
        while (ALE && ALE.steps[ALE.si] !== 'end' && guard++ < 30) {
          const ph = ALE.steps[ALE.si];
          if (ALE.list && (ph !== 'act' || ['pick', 'teacher'].includes(ALE.act.k)))
            ALE.list.forEach(q => { if (!aleAskable(q)) bad.push(id + ' ' + JSON.stringify(q)); });
          aleNext();
        }
        if (!ALE || ALE.steps[ALE.si] !== 'end') bad.push(id + ' به پایان نرسید');
      }
      ALE = null; go('alf'); return bad; }''')
    check('هر ۴۰ درس الفبا بدون سؤالِ بی‌صدا به پایان می‌رسد ' + str(bad[:3]), not bad)
    check('واژه‌ای که ضبط نشده، صدای هجا نمی‌گیرد', pg.evaluate("ALE_HAVE.has('w-lam') || aleAlt('w-lam') === null"))
    check('حرف ضعیف در درس بعد مرور می‌شود', pg.evaluate(
        "(() => { aleD().items.alif = {n:1,w:1}; aleBegin('1-4'); const r = ALE.list.some(q => (q.say || q.show) === 'alif'); ALE = null; go(''); return r; })()"))

    pg.evaluate("go('')")
    check('دو بازی اصلی در صفحهٔ امروز دیده می‌شوند', pg.locator('.big-game').count() == 2)
    pg.click('.big-game.g-run')
    check('کارت قفل راه بازشدن را نشان می‌دهد', pg.locator('[data-act=unlockGo]').count() == 1)
    pg.click('[data-act=unlockGo]')
    check('دکمهٔ «برویم بکاریم» درس ناس را شروع می‌کند', pg.evaluate("sess.q[0].s === 114 && sess.q[0].a === 1 && sess.locked.includes('run')"))
    pg.evaluate("P().ay['114:1'] = {b:1, due:today()}")
    check('پس از اولین آیه، جشن بازشدن نشان داده می‌شود', pg.evaluate("unlockedCard().includes('data-g=\"run\"')"))
    pg.evaluate("delete P().ay['114:1']; sess = null; go('')")

    check('والدین بالای صفحه است نه در نوار پایین', pg.locator('#nav [data-to=parents]').count() == 0 and pg.locator('#top [data-to=parents]').count() == 1)
    pg.click('#top [data-k=stars]')
    check('لمس ستاره توضیح می‌دهد', 'ستاره' in pg.locator('.toast').last.inner_text())
    pg.evaluate("go('world')")
    pg.wait_for_selector('[data-act=wdQLearn]')
    check('بار اول شهر حروف خلوت است', not pg.locator('[data-act=wdInv]').is_visible() and not pg.locator('[data-act=wdMap]').is_visible() and not pg.locator('#wdTip').is_visible())
    pg.click('[data-act=wdQLearn]')
    pg.wait_for_function("sess && sess.back === 'world'")
    check('دکمهٔ مأموریت درس ناس را شروع می‌کند', pg.evaluate("sess.q[0].s === 114"))
    pg.evaluate("sess.i = sess.q.length; draw()")
    pg.click('[data-act=endSess][data-to=world]')
    pg.wait_for_selector('#wdcv')
    check('پس از درس به شهر حروف برمی‌گردد', pg.evaluate("R().name") == 'world')
    pg.evaluate("sess = null; go('')")
    pg.wait_for_selector('.big-game')

    check('کوه‌ها بیرون از دنیای قدیم و داخل مرز تازه‌اند', pg.evaluate("W_MTS.every(m => Math.max(Math.abs(m.x), Math.abs(m.z)) - m.r > 76 && Math.max(Math.abs(m.x), Math.abs(m.z)) + m.r < W_LIM)"))
    check('همهٔ سوره‌ها برای برج جا دارند', pg.evaluate("(()=>{const d=wdData(), old=d.b; d.b=[]; const ok=PATH.every(s=>{const q=wdSpot(s); if(q) d.b.push({s,x:q.x,y:q.y,n:0}); return !!q}); d.b=old; return ok})()"))
    pg.evaluate("wdData().q = 5; go('world')")
    pg.wait_for_function("WD.mtV.length === W_MTS.length")
    r = pg.evaluate("""(()=>{const m=W_MTS[0], x=m.x+m.r-1, z=m.z; wdData().dug=[]; wdDig(x+1,0,z); wdData().dug=[]; WD.dug=new Set([(x+1)+',0,'+z]); const before=wdRockAt(x,0,z)&&wdRockAt(x,1,z); const n=wdLsum();
      WD.pl.h=0; const wall=wdBlocked(x,z); wdDig(x,0,z); wdDig(x,1,z);
      return {before, got:wdLsum()-n, wall, open:!wdBlocked(x,z), behind:wdRockAt(x-1,0,z)&&wdRockAt(x-1,1,z), saved:wdData().dug.length,
        kept:cleanWd(wdData()).dug.length, far:cleanWd({b:[{s:114,x:120,y:-90,n:1}]}).b.length}})()""")
    check('کندن کوه: حرف می‌دهد، جایش خالی می‌ماند و پشتش سنگ است', r['before'] and r['got'] == 2 and r['wall'] and r['open'] and r['behind'] and r['saved'] == 2)
    check('تونل و برج دور در پشتیبان می‌مانند', r['kept'] == 2 and r['far'] == 1)
    v = pg.evaluate("""(()=>{const m=W_MTS[0]; let surf=0, letters=0; for(let x=m.x-m.r;x<=m.x+m.r;x++) for(let z=m.z-m.r;z<=m.z+m.r;z++) for(let y=0;y<wdMtH(m,x,z);y++) if(!wdRockAt(x,y+1,z)||!wdRockAt(x+1,y,z)||!wdRockAt(x-1,y,z)||!wdRockAt(x,y,z+1)||!wdRockAt(x,y,z-1)) { surf++; if(wdVein(x,y,z)) letters++ }
      const z=m.z+7, x=m.x+m.r-7, n=wdLsum(), s=wdM()[2]||0; const l=wdDig(x,0,z);
      return {part: letters>0 && letters/surf<.15, inner: wdVein(m.x+2,1,m.z) && wdVein(m.x,4,m.z), plain: l==='' && wdLsum()===n && wdM()[2]===s+1}})()""")
    check('بیشتر کوه سنگ ساده است و رگهٔ حرف‌دار تا دلش می‌رود', v['part'] and v['inner'] and v['plain'])
    pg.evaluate('wdData().mt = []')  # کندنِ حرف معدن را کشف‌شده می‌کند
    pg.wait_for_selector('[data-act=wdQSkipMt]')
    pg.evaluate("WD.pl.x = W_MTS[1].x; WD.pl.z = W_MTS[1].z + W_MTS[1].r + 2")
    pg.wait_for_function("(wdData().mt || []).includes(1)")
    check('نزدیک‌شدن به کوه مأموریت را تمام می‌کند', True)
    pg.evaluate("go('')")
    pg.wait_for_selector('.big-game')

    pg.evaluate("go('')")
    pg.click('.sea-card')
    pg.wait_for_url('**/darya-mana/')
    check('دکمهٔ دریای معنا پوشهٔ خودش را باز می‌کند', pg.title() == 'دریای معنا')
    pg.goto(url)

    pg.evaluate("go('parents')"); pg.evaluate("S.set.pin = '1234'; gateQ = null; draw()")
    pg.click('[data-act=pinForgot]'); pg.fill('#ans', '1'); pg.click('[data-act=mathGo]')
    check('جواب غلط سؤال سخت را آسان نمی‌کند', pg.evaluate('gateQ.hard && gateQ.a >= 17 && gateQ.b >= 13'))

    pg.evaluate("(() => { const p = P(); p.wd = {b:[]}; p.ale = {done:{},items:{}}; p.rb = 9; A.resetKid({dataset:{id:p.id}}); })()")
    pg.click('[data-act=doConfirm]')
    check('پاک‌کردن پیشرفت همه‌چیز را پاک می‌کند', pg.evaluate("!['wd','al','ale','rec','rn','rb'].some(k => P()[k])"))

    pg.evaluate("localStorage.setItem(LS, '{خراب')"); pg.reload()
    check('دادهٔ خراب پیش از بازنویسی کنار گذاشته می‌شود', pg.evaluate(
        "Object.keys(localStorage).some(k => k.startsWith(LS + '-broken-') && localStorage.getItem(k) === '{خراب')"))
    check('بدون خطای جاوااسکریپت ' + str(errors[:3]), not errors)
    ctx.close()


def offline_test(b, folder, name):
    with serve(folder) as url:
        ctx = b.new_context(); pg = ctx.new_page(); pg.goto(url)
        try:
            pg.wait_for_function('navigator.serviceWorker.controller !== null', timeout=30000)
            ctx.set_offline(True); pg.reload(); ok = pg.locator('#nm').count() == 1
        except Exception:
            ok = False
        check(name, ok); ctx.close()


def sea_test(b):
    with serve(ROOT) as url:
        ctx = b.new_context(); pg = ctx.new_page(); pg.goto(url)
        pg.wait_for_function('navigator.serviceWorker.controller !== null', timeout=30000)
        pg.goto(url + 'darya-mana/')
        check('سرویس‌ورکر باغ صفحهٔ دریای معنا را نمی‌پوشاند', pg.title() == 'دریای معنا')
        pg.goto(url)
        check('بعد از دریا، باغ سالم برمی‌گردد', pg.locator('#nm').count() == 1)
        ctx.close()
    ctx = b.new_context(); pg = ctx.new_page(); pg.goto((ROOT / 'index.html').as_uri())
    pg.evaluate('openSea()'); pg.wait_for_url('**/darya-mana/index.html')
    check('از پوشه هم دریای معنا باز می‌شود', pg.title() == 'دریای معنا')
    ctx.close()


def main():
    built_is_current()
    with sync_playwright() as p:
        b = p.chromium.launch()
        with serve(ROOT) as url:
            app_tests(b, url)
        with tempfile.TemporaryDirectory() as d:
            for f in APP:
                src = ROOT / f
                (shutil.copytree if src.is_dir() else shutil.copy)(src, pathlib.Path(d) / f)
            offline_test(b, d, 'نصب آفلاین حتی بدون پوشهٔ صدا')
        offline_test(b, ROOT, 'نصب آفلاین نسخهٔ کامل')
        sea_test(b)
        b.close()
    sys.exit(1 if check.failed else 0)


if __name__ == '__main__':
    main()
