#!/usr/bin/env python3
import pathlib, json
B=pathlib.Path(__file__).parent; OUT=B.parent.parent      # ریشهٔ ریپو
rd=lambda n:(B/'src'/n).read_text(encoding='utf8')
css=rd('style.css')+rd('ale.css')+rd('vx.css'); js=''.join(q.read_text(encoding='utf8') for q in sorted((B/'src'/'app').glob('*.js')))   # تکه‌ها به ترتیب شمارهٔ نام
have=sorted(q.stem for q in (OUT/'audio'/'alef').glob('*.mp3'))
M='Object.assign(A, ALA);\n'
assert js.count(M)==1
js=js.replace('const same = (c)', rd('bub.js')+rd('vx.js')+'\nconst same = (c)',1)
js=js.replace(M, rd('ale-paths.js')+'\n'+rd('ale-data.js')+'\nconst ALE_HAVE = new Set('+json.dumps(have)+');\n'+rd('ale.js')+'\n'+M+'Object.assign(A, ALE_ACT);\n')
assert '</script' not in js.lower() and '</style' not in css.lower()
(OUT/'index.html').write_text(rd('shell.html').replace('@@CSS@@',css).replace('@@JS@@',js),encoding='utf8')
print('ok')

import subprocess, json, re
js_=rd('ale-data.js')+"\nconsole.log(JSON.stringify({s:aleSoundIds(),n:Object.fromEntries(Object.entries(ALE_ITEMS).map(([k,v])=>[k,v.ch])),sn:ALE_SND,v:ALE_VOW}))"
d=json.loads(subprocess.run(['node','-e',js_],capture_output=True,text=True,check=True).stdout)
def desc(k,why):
    if k in d['sn']: return d['sn'][k]
    if '-' in k and k.split('-')[0] in d['n']:
        l,v=k.split('-'); return 'هجا: '+d['n'][l]+d['v'][v]+(' — یک بار، کشیده و روشن' if v in('aa','uu','ii') else ' — یک بار، کوتاه و روشن')
    return 'نام '+d['n'][k]+' — یک بار، واضح و آرام (برنامه خودش سه بار پخش می‌کند)'
have={q.stem for q in (OUT/'audio'/'alef').glob('*.mp3')}
rows=''.join(f"| `{k}.mp3` | {'✅ موجود' if k in have else '❌ ضبط نشده'} | {desc(k,w)} | {w} |\n" for k,w in d['s'].items())
md="# فهرست صداهای لازم برای ضبط (الفبای قرآن)\n\nفایل‌ها را با همین نام و قالب mp3 در پوشهٔ `audio/alef/` بگذارید؛ برنامه خودکار پیدا می‌کند. تا وقتی فایلی نباشد، فقط یک زنگ ملایم پخش می‌شود.\nضبط باید توسط قاری یا مربی قرآن انجام و تأیید شود (تلفظ مخرج‌ها، به‌ویژه جفت‌های دشوار برای فارسی‌زبان).\nهمهٔ صداهای موجود ماشینی‌اند (audio/alef/SAMPLE.txt).\n\n| فایل | وضعیت | توضیح | کاربرد |\n|---|---|---|---|\n"+rows
(OUT/'tools').mkdir(exist_ok=True); (OUT/'tools'/'alef-audio-list.md').write_text(md,encoding='utf8')
(OUT/'audio'/'alef').mkdir(parents=True,exist_ok=True); (OUT/'audio'/'alef'/'README.txt').write_text("فایل‌های صوتی درس‌های الفبا اینجا قرار می‌گیرند. فهرست: tools/alef-audio-list.md\n",encoding='utf8')
print(len(d['s']),'sounds')

sw=(OUT/'sw.js').read_text(encoding='utf8')
al=sorted(q.name for q in (OUT/'audio'/'alef').glob('*.mp3'))
core=["./","index.html","manifest.json","icon-192.png","icon-512.png","fonts/scheherazade-new-regular.woff2"]
js_list=lambda v:"["+", ".join("'%s'"%n for n in v)+"]"
sw2,n1=re.subn(r"const FILES = \[.*?\];",lambda m:"const FILES = "+js_list(core)+";",sw,count=1,flags=re.S)
sw2,n2=re.subn(r"const SOUNDS = \[.*?\];",lambda m:"const SOUNDS = "+js_list(['audio/alef/%s'%n for n in al])+";",sw2,count=1,flags=re.S)
assert n1==n2==1
(OUT/'sw.js').write_text(sw2,encoding='utf8'); print('sw files',len(core)+len(al))
