#!/usr/bin/env python3
"""ساخت darya-mana/ از سورس. متن آیه‌ها همیشه از index.html باغ حفظ خوانده می‌شود."""
import hashlib, json, pathlib
SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent.parent
OUT = ROOT / 'darya-mana'


def data():
    h = (ROOT / 'index.html').read_text(encoding='utf8')
    hifz, _ = json.JSONDecoder().raw_decode(h[h.index('{', h.index('window.HIFZ_DATA')):])
    names = {s['id']: s for s in hifz['surahs']}
    out = []
    for sid, ayat in json.loads((SRC / 'meanings.json').read_text(encoding='utf8'))['surahs'].items():
        s = names[int(sid)]
        assert len(ayat) == len(s['v']), f'تعداد آیه‌های {sid}'
        rows = []
        for i, (m, v) in enumerate(zip(ayat, s['v'])):
            words = v[0].split()
            assert len(words) == len(m['w']), f'تعداد کلمه‌های {sid}:{i + 1}'
            rows.append({'w': [list(x) for x in zip(words, m['w'])], 't': m['t']})
        out.append({'id': int(sid), 'fa': s['fa'], 'ay': rows})
    return out


def main():
    js = 'window.DARYA_DATA=' + json.dumps(data(), ensure_ascii=False, separators=(',', ':')) + ';\n'
    js += (SRC / 'gl.js').read_text(encoding='utf8') + (SRC / 'app.js').read_text(encoding='utf8')
    html = (SRC / 'shell.html').read_text(encoding='utf8')
    html = html.replace('/*CSS*/', (SRC / 'style.css').read_text(encoding='utf8')).replace('/*JS*/', js)
    OUT.mkdir(exist_ok=True)
    (OUT / 'index.html').write_text(html, encoding='utf8')
    audio = [f'../audio/words/{s["id"]}_{a + 1}_{w + 1}.mp3' for s in data() for a, r in enumerate(s['ay']) for w in range(len(r['w']))]
    files = ['./', 'index.html', 'manifest.json', '../fonts/scheherazade-new-regular.woff2']
    ver = hashlib.sha1(html.encode()).hexdigest()[:10]
    sw = (SRC / 'sw.js').read_text(encoding='utf8')
    sw = sw.replace('__VER__', ver).replace('__FILES__', json.dumps(files)).replace('__AUDIO__', json.dumps(audio))
    (OUT / 'sw.js').write_text(sw, encoding='utf8')
    print('darya-mana ساخته شد', ver)


if __name__ == '__main__':
    main()
