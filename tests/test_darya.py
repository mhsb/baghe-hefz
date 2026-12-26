#!/usr/bin/env python3
"""تست‌های دریای معنا.  اجرا:  python3 tests/test_darya.py"""
import json, subprocess, sys
from test_app import ROOT, check, serve
from playwright.sync_api import sync_playwright

HIFZ = json.dumps({'v': 1, 'active': 'k1', 'set': {'sound': False}, 'profiles': {'k1': {'id': 'k1', 'name': 'سارا', 'ay': {'114:1': {'b': 1, 'd': '2026-01-01'}}}}})


def collect(pg, wrong_first=False):
    """شنا تا صدف درست (با جابه‌جایی مستقیم) و بالا آوردن مروارید"""
    if wrong_first:
        pg.evaluate("(() => { const o = G.shells.find(o => !o.ok); G.d.x = o.x; G.d.y = o.y; })()")
        pg.wait_for_function("G.miss === 1 && !G.carry")
    pg.evaluate("(() => { const o = G.shells.find(o => o.ok); G.d.x = o.x; G.d.y = o.y; })()")
    pg.wait_for_function('!!G.carry')
    pg.evaluate('G.d.y = -.5')
    pg.wait_for_selector('[data-act=next]')


def run(pg, url):
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(url)
    pg.evaluate('h => { localStorage.clear(); localStorage.setItem("baghe-hifz-v1", h) }', HIFZ)
    pg.reload()
    check('نام کودک فعال خوانده می‌شود', 'سارا' in pg.inner_text('#screen'))
    pg.click('[data-go="114"]')
    check('سه صدف، فقط یکی درست', pg.evaluate('G.shells.length === 3 && G.shells.filter(o => o.ok).length === 1'))
    pg.evaluate('G.air = .01; G.d.y = -10')
    pg.wait_for_function('G.auto')
    pg.wait_for_function('!G.auto && G.d.y > -1.6', timeout=20000)
    check('با تمام‌شدن نفس، غواص خودش بالا می‌آید', True)
    collect(pg, wrong_first=True)
    check('متن کامل آیه روی برگه است', pg.locator('.ay .wd').count() == 4)
    pg.click('[data-act=next]')
    while pg.evaluate('!!G'):
        collect(pg)
        pg.click('[data-act=next]')
    st = pg.evaluate("JSON.parse(localStorage.getItem('darya-mana-v1')).p.k1")
    check('پیشرفت جدا ذخیره می‌شود', len(st['w']) == 4 and st['pearls'] == 4)
    pg.click('[data-go="114"]'); 
    while pg.evaluate('!!G'):
        collect(pg)
        pg.click('[data-act=next]')
    check('بعد از یادگرفتن کلمه‌ها معنی آیه باز می‌شود', pg.evaluate("Object.keys(ME.a).length > 0"))
    check('کلید باغ حفظ دست نمی‌خورد', pg.evaluate("localStorage.getItem('baghe-hifz-v1')") == HIFZ)
    check('بدون خطا ' + str(errors[:3]), not errors)


def main():
    files = ['darya-mana/index.html', 'darya-mana/sw.js']
    before = [(ROOT / f).read_bytes() for f in files]
    subprocess.run([sys.executable, str(ROOT / 'tools/darya-src/build.py')], check=True, capture_output=True)
    check('خروجی با سورس هم‌خوان است', before == [(ROOT / f).read_bytes() for f in files])
    with sync_playwright() as p:
        b = p.chromium.launch()
        view = {'viewport': {'width': 390, 'height': 844}}
        with serve(ROOT) as url:
            ctx = b.new_context(**view); pg = ctx.new_page()
            run(pg, url + 'darya-mana/')
            pg.wait_for_function('navigator.serviceWorker.controller !== null', timeout=30000)
            ctx.set_offline(True); pg.reload()
            check('آفلاین باز می‌شود', pg.locator('[data-go]').count() == 2)
            ctx.close()
        ctx = b.new_context(**view); run(ctx.new_page(), (ROOT / 'darya-mana/index.html').as_uri()); ctx.close()
        b.close()
    sys.exit(1 if check.failed else 0)


if __name__ == '__main__':
    main()
