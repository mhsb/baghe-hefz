#!/usr/bin/env python3
import pathlib
B=pathlib.Path(__file__).parent; OUT=B.parent/'baghe-hefz'
rd=lambda n:(B/'src'/n).read_text(encoding='utf8')
css=rd('style.css')+rd('ale.css'); js=rd('app.js')
M='Object.assign(A, ALA);\n'
assert js.count(M)==1
js=js.replace(M, rd('ale-data.js')+'\n'+rd('ale.js')+'\n'+M+'Object.assign(A, ALE_ACT);\n')
assert '</script' not in js.lower() and '</style' not in css.lower()
(OUT/'index.html').write_text(rd('shell.html').replace('@@CSS@@',css).replace('@@JS@@',js),encoding='utf8')
print('ok')

import subprocess, json
js_=rd('ale-data.js')+"\nconsole.log(JSON.stringify({L:ALE_LESSONS,I:ALE_ITEMS}))"
d=json.loads(subprocess.run(['node','-e',js_],capture_output=True,text=True,check=True).stdout)
ids={'welcome':'سلام و خوشامد گرم راهنما (۲–۳ ثانیه)','again':'«دوباره گوش کن» ملایم و مهربان','good':'تشویق شاد کوتاه (آفرین!)','bell':'صدای زنگ (افکت)'}
for L in d['L'].values():
    for r in L['review']+[L['new']]:
        it=d['I'].get(r); ids[r]=f"نام {it['ch']} — یک بار، واضح و آرام (برنامه خودش سه بار پخش می‌کند)" if it else r
rows=''.join(f"| `{k}.mp3` | {v} |\n" for k,v in ids.items())
md="# فهرست صداهای لازم برای ضبط (الفبای قرآن)\n\nفایل‌ها را با همین نام و قالب mp3 در پوشهٔ `audio/alef/` بگذارید؛ برنامه خودکار پیدا می‌کند. تا وقتی فایلی نباشد، فقط یک زنگ ملایم پخش می‌شود.\nضبط باید توسط قاری یا مربی قرآن انجام و تأیید شود (تلفظ مخرج‌ها، به‌ویژه جفت‌های دشوار برای فارسی‌زبان).\n\n| فایل | توضیح |\n|---|---|\n"+rows
(OUT/'tools').mkdir(exist_ok=True); (OUT/'tools'/'alef-audio-list.md').write_text(md,encoding='utf8')
(OUT/'audio'/'alef').mkdir(parents=True,exist_ok=True); (OUT/'audio'/'alef'/'README.txt').write_text("فایل‌های صوتی درس‌های الفبا اینجا قرار می‌گیرند. فهرست: tools/alef-audio-list.md\n",encoding='utf8')
