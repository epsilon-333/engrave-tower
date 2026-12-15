# 하피 전사 시트(검은 새 · 4줄) → harpy_warrior.png  ·  python3 tools/harpy_cut.py (2026-12-15 사용자 그림)
import os
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
R=np.array(Image.open(os.path.join(ROOT,'art','source','sheet_harpy_warrior.webp')).convert('RGBA')).astype(float)
A=R[...,:3]*(R[...,3:]/255)+255*(1-R[...,3:]/255)
light=(A.min(2)>200)&(A.max(2)-A.min(2)<25)
b=np.zeros_like(light); b[0],b[-1],b[:,0],b[:,-1]=light[0],light[-1],light[:,0],light[:,-1]
while True:
    g=b.copy(); g[1:]|=b[:-1]; g[:-1]|=b[1:]; g[:,1:]|=b[:,:-1]; g[:,:-1]|=b[:,1:]; g&=light
    if (g==b).all(): break
    b=g
from collections import deque
rest=light&~b; seen=np.zeros_like(rest)
for y,x in zip(*np.nonzero(rest)):
    if seen[y,x]: continue
    q=deque([(y,x)]); seen[y,x]=1; comp=[]
    while q:
        cy,cx=q.popleft(); comp.append((cy,cx))
        for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
            if 0<=ny<rest.shape[0] and 0<=nx<rest.shape[1] and rest[ny,nx] and not seen[ny,nx]: seen[ny,nx]=1; q.append((ny,nx))
    cxm=np.mean([c[1] for c in comp])%(rest.shape[1]/4)/(rest.shape[1]/4)
    if len(comp)>900 or (len(comp)>30 and cxm<0.55 and comp[0][0]>rest.shape[0]/4):
        for cy,cx in comp: b[cy,cx]=True
A[b]=(255,0,255); M.is_bg=lambda c: c[0]>200 and c[1]<60 and c[2]>200; fg=~b
rows=sorted(sorted(M.runs(fg.any(1),20),key=lambda r:r[0]-r[1])[:4])
out=[]
for y0,y1 in rows:
    Wd=A.shape[1]/4; cells=[]
    for i in range(4):
        xa,xb=int(i*Wd),int((i+1)*Wd); xs=np.nonzero(fg[y0:y1,xa:xb].any(0))[0]
        cells.append(A[max(0,y0-4):y1+4,max(0,xa+xs[0]-4):xa+xs[-1]+4])
    out.append(cells)
d=float(np.median([dot_size(c) for r in out for c in r])); print('dot',d)
res=[]
for cells in out:
    fl=[M.cut_cell(c,d)[0] for c in cells]
    for f in fl:
        px=f.load()
        for y in range(f.height):
            for x in range(f.width):
                r,g,bb,a=px[x,y]
                if a and r>150 and bb>150 and g<130: px[x,y]=(0,0,0,0)
    M.quantize(fl,8)
    for f in fl: M.clean(f); M.unhalo(f); M.despur(f); M.edge_outline(f); M.tidy(f,2)
    for f in fl:  # 떨어진 조각(할퀸 자국 · 흙먼지)은 빼고 새 몸만 남긴다
        a=np.array(f)[...,3]>0; lab=np.zeros(a.shape,int); n=0; sizes={}
        for y,x in zip(*np.nonzero(a)):
            if lab[y,x]: continue
            n+=1; q=deque([(y,x)]); lab[y,x]=n; c=0
            while q:
                cy,cx=q.popleft(); c+=1
                for ny in (cy-1,cy,cy+1):
                    for nx in (cx-1,cx,cx+1):
                        if 0<=ny<a.shape[0] and 0<=nx<a.shape[1] and a[ny,nx] and not lab[ny,nx]: lab[ny,nx]=n; q.append((ny,nx))
            sizes[n]=c
        if sizes:
            big=max(sizes,key=sizes.get); px=f.load()
            for y,x in zip(*np.nonzero(a&(lab!=big))): px[int(x),int(y)]=(0,0,0,0)
    res.append(fl)
W=max(f.getbbox()[2]-f.getbbox()[0] for r in res for f in r)+2;H=max(f.getbbox()[3]-f.getbbox()[1] for r in res for f in r)+2
sh=Image.new('RGBA',(W*4,H*4))
for k,fl in enumerate(res):
    for i,f in enumerate(fl):
        c=f.crop(f.getbbox()); sh.alpha_composite(c,(i*W+W-c.width-1,k*H+H-c.height))  # 머리(오른쪽) 맞춤
import json
from sprites import meta_path, build_manifest
# 줄: 0 서기 · 1 날기 · 2 공격(할퀴기) · 3 웅크림 · 박차기 · 날아오름 · 내리꽂기
AN={'idle':[(1,i) for i in range(4)],'run':[(1,i) for i in range(4)],'attack':[(2,i) for i in range(4)],'cast':[(3,i) for i in range(4)],'hit':[(3,0)],'death':[(3,0)]}
sid='u_harpyWarrior'; out=Image.new('RGBA',(W*4,H*len(AN)))
ed=os.path.join(ROOT,'art','edit',sid+'.png')
if os.path.exists(ed) and Image.open(ed).size==out.size: out=Image.open(ed).convert('RGBA'); print(sid,'고친 그림을 쓴다')
else:
    for r,(a,pk) in enumerate(AN.items()):
        for i,(k,j) in enumerate(pk): out.paste(sh.crop((j*W,k*H,j*W+W,k*H+H)),(i*W,r*H))
meta={sid:{'img':'harpy_warrior.png','w':W,'h':H,'anims':{a:{'row':r,'n':len(pk)} for r,(a,pk) in enumerate(AN.items())}}}
dst=os.path.join(ROOT,'public','assets','custom','harpy_warrior.png'); out.save(dst)
json.dump(meta,open(meta_path('harpy_warrior'),'w'),ensure_ascii=False,indent=1)
build_manifest(os.path.dirname(dst)); print('harpy',W,H)
