import numpy as np, json, sys
from PIL import Image
from skimage.morphology import skeletonize
from skimage.measure import label, regionprops, find_contours, approximate_polygon
from collections import deque
names='ba ta tha jim ha kha dal dhal zay sin shin sad dad ta_heavy za ayn ghayn fa qaf kaf ha_soft'.split()
out={}
def bfs(adj,s):
    d={s:0};q=deque([s]);par={s:None}
    while q:
        u=q.popleft()
        for v in adj[u]:
            if v not in d: d[v]=d[u]+1;par[v]=u;q.append(v)
    far=max(d,key=d.get);return far,par
for n in (sys.argv[1:] or names):
    im=np.array(Image.open(n+'.png').convert('L'))<128
    lab=label(im,connectivity=2);props=sorted(regionprops(lab),key=lambda r:-r.area)
    body=props[0];dots=[p for p in props[1:] if p.area>200]
    allm=np.isin(lab,[p.label for p in [body]+dots])
    ys,xs=np.nonzero(allm);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    s=min(76/(x1-x0+1),120/(y1-y0+1))  # fit in 76x120 of the 100x160 box
    ox=50-(x0+x1)/2*s;oy=80-(y0+y1)/2*s
    T=lambda x,y:(round(x*s+ox,1),round(y*s+oy,1))
    bm=lab==body.label
    sk=skeletonize(bm)
    pts=set(zip(*np.nonzero(sk)))
    adj={p:[(p[0]+dy,p[1]+dx) for dy in(-1,0,1) for dx in(-1,0,1) if (dy or dx) and (p[0]+dy,p[1]+dx) in pts] for p in pts}
    a,_=bfs(adj,next(iter(pts)));b,par=bfs(adj,a)
    path=[];u=b
    while u is not None: path.append(u);u=par[u]
    path=path[::-1]   # a -> b
    # orient: start at endpoint with larger (x - 0.3*y)
    sc=lambda p:p[1]-0.3*p[0]
    if sc(path[-1])>sc(path[0]): path=path[::-1]
    if n=='ha_soft':
        P=np.array(sorted(pts),float);cy,cx=P.mean(0)
        ang=np.arctan2(-(P[:,0]-cy),P[:,1]-cx);ang=(ang-np.pi/4)%(2*np.pi)
        o=np.argsort(ang);path=[tuple(P[i]) for i in o];path.append(path[0])
    arr=np.array(path,float)
    simp=approximate_polygon(arr,tolerance=2.5)
    d='M'+'L'.join('%s %s'%T(p[1],p[0]) for p in simp)
    # silhouette (all components) via contours
    bg=''
    for c in find_contours(allm.astype(float),0.5):
        c=approximate_polygon(c,tolerance=1.8)
        bg+='M'+'L'.join('%s %s'%T(p[1],p[0]) for p in c)+'Z'
    body_d=''
    for c in find_contours(bm.astype(float),0.5):
        c=approximate_polygon(c,tolerance=1.8)
        body_d+='M'+'L'.join('%s %s'%T(p[1],p[0]) for p in c)+'Z'
    dd=[]
    if n=='kaf': dots=[]
    for p in dots:
        y0_,x0_,y1_,x1_=p.bbox; w=x1_-x0_; h=y1_-y0_; k=2 if w/h>1.5 else 1
        for j in range(k): dd.append(list(T(x0_+(j+.5)*w/k,(y0_+y1_)/2)))
    out[n]={'path':d,'dots':dd,'bg':bg,'body':body_d}
    print(n,len(path),'pts ->',len(simp),'dots',dd)
import os
old=json.load(open('glyph2.json')) if os.path.exists('glyph2.json') else {}
old.update(out);json.dump(old,open('glyph2.json','w'),ensure_ascii=False)
