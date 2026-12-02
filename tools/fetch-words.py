#!/usr/bin/env python3
"""
دانلود صدای تک‌تک کلمه‌ها (جزء ۳۰ + بسم‌الله) از «صدای کلمه‌به‌کلمهٔ قرآن» و ساخت audio/words/*.mp3

اجرا از پوشهٔ پروژه:   python3 tools/fetch-words.py
خروجی:
    audio/words/114_1_1.mp3  (سوره_آیه_شمارهٔ کلمه، شمارهٔ کلمه از ۱)
    audio/words.json  و  audio/words.js   ← تعداد کلمهٔ هر آیه («114:1": 3)؛ برنامه فقط وقتی از صدا استفاده می‌کند که
                                           تعداد با متن خودش بخواند (وگرنه آن آیه بی‌صدا می‌ماند)
اگر ffmpeg نصب باشد، فایل‌ها کوچک‌تر (تک‌کاناله) می‌شوند.
فایل‌های دانلودشده دوباره دانلود نمی‌شوند.
"""
import argparse, json, pathlib, shutil, subprocess, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

AYAHS = {78: 40, 79: 46, 80: 42, 81: 29, 82: 19, 83: 36, 84: 25, 85: 22, 86: 17, 87: 19, 88: 26, 89: 30, 90: 20,
         91: 15, 92: 21, 93: 11, 94: 8, 95: 8, 96: 19, 97: 5, 98: 8, 99: 8, 100: 11, 101: 11, 102: 8, 103: 3,
         104: 9, 105: 5, 106: 4, 107: 7, 108: 3, 109: 6, 110: 3, 111: 5, 112: 4, 113: 5, 114: 6, 1: 1}   # ۱:۱ = بسم‌الله
BASES = ['https://audio.qurancdn.com/wbw/', 'https://verses.quran.com/wbw/']
ROOT = pathlib.Path(__file__).resolve().parent.parent


def fetch(name):
    """بایت‌ها، یا None اگر فایل وجود ندارد (۴۰۴ در همهٔ آدرس‌ها)؛ خطای شبکه چند بار تکرار می‌شود."""
    notfound = 0
    for base in BASES:
        for i in range(4):
            try:
                req = urllib.request.Request(base + name, headers={'User-Agent': 'baghe-hifz-fetch/1.0'})
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = r.read()
                if len(data) > 200:
                    return data
                break
            except urllib.error.HTTPError as e:
                if e.code in (403, 404):
                    notfound += 1
                    break
                time.sleep(1.5 * (i + 1))
            except (urllib.error.URLError, OSError):
                time.sleep(1.5 * (i + 1))
    return None


def do_ayah(job, dest, ff):
    s, a = job
    n = 0
    for i in range(1, 80):
        out = dest / f'{s}_{a}_{i}.mp3'
        if not (out.exists() and out.stat().st_size > 200):
            data = fetch(f'{s:03d}_{a:03d}_{i:03d}.mp3')
            if data is None:
                break
            tmp = out.with_suffix('.src'); tmp.write_bytes(data)
            if ff:
                r = subprocess.run([ff, '-y', '-loglevel', 'error', '-i', str(tmp), '-ac', '1', '-ar', '24000', '-b:a', '32k', str(out)])
                if r.returncode != 0 or not out.exists():
                    tmp.replace(out)
                else:
                    tmp.unlink()
            else:
                tmp.replace(out)
        n = i
    return s, a, n


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--threads', type=int, default=8)
    a = ap.parse_args()
    adir = ROOT / 'audio'; dest = adir / 'words'; dest.mkdir(parents=True, exist_ok=True)
    ff = shutil.which('ffmpeg')
    jobs = [(s, v) for s, n in AYAHS.items() for v in range(1, n + 1)]
    man = {}
    with ThreadPoolExecutor(a.threads) as ex:
        for k, (s, v, n) in enumerate(ex.map(lambda j: do_ayah(j, dest, ff), jobs), 1):
            if n:
                man[f'{s}:{v}'] = n
            if k % 50 == 0:
                print(f'{k}/{len(jobs)}', flush=True)
    (adir / 'words.json').write_text(json.dumps(man, ensure_ascii=False, sort_keys=True), encoding='utf8')
    (adir / 'words.js').write_text('window.HIFZ_WORDS=' + json.dumps(man, ensure_ascii=False, sort_keys=True) + ';', encoding='utf8')
    miss = [f'{s}:{v}' for s, v in jobs if f'{s}:{v}' not in man]
    print(f'آیه‌های دارای صدای کلمه: {len(man)} از {len(jobs)}؛ کلمه‌ها: {sum(man.values())}')
    if miss:
        print('بدون صدا:', ' '.join(miss[:40]))


if __name__ == '__main__':
    main()
