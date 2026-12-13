# 원소 정령 적 시트(바람 · 물 · 잎 · 불) → elem_spirits.png  ·  python3 tools/elem_cut.py
import os
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
R=np.array(Image.open(os.path.join(ROOT,'art','source','sheet_elem_imps.webp')).convert('RGBA')).astype(float)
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
    res.append(fl)
W=max(f.getbbox()[2]-f.getbbox()[0] for r in res for f in r)+2;H=max(f.getbbox()[3]-f.getbbox()[1] for r in res for f in r)+2
sh=Image.new('RGBA',(W*4,H*4))
for k,fl in enumerate(res):
    for i,f in enumerate(fl):
        c=f.crop(f.getbbox()); sh.alpha_composite(c,(i*W+W-c.width-1,k*H+H-c.height))  # 머리(오른쪽) 맞춤
import json
from sprites import meta_path, build_manifest
IDS=['u_elemWind','u_elemWater','u_elemLeaf','u_elemFire']
out=Image.new('RGBA',(W*6,H*8)); meta={}
for k,sid in enumerate(IDS):
    row=sh.crop((0,k*H,W*4,k*H+H))
    ed=os.path.join(ROOT,'art','edit',sid+'.png')
    n=4
    if os.path.exists(ed) and Image.open(ed).size==(W*4,H*2):  # 사용자가 고친 그림: 서기 넉 장만 1234321 (2026-12-13)
        e=Image.open(ed).convert('RGBA'); n=6; print(sid,'고친 그림을 쓴다')
        for j,i in enumerate([0,1,2,3,2,1]):
            c=e.crop((i*W,0,i*W+W,H)); b=c.getbbox(); c=c.crop(b)  # 머리(오른쪽) · 아래 맞춤 — 장면마다 튀지 않게
            x,y=j*W+W-1-c.width,H-c.height; out.alpha_composite(c,(x,k*2*H+y)); out.alpha_composite(c,(x,k*2*H+H+y))
    else: out.paste(row,(0,k*2*H)); out.paste(row,(0,k*2*H+H))
    meta[sid]={'img':'elem_spirits.png','w':W,'h':H,'y0':k*2*H,'anims':{'idle':{'row':0,'n':n},'run':{'row':1,'n':n}}}
dst=os.path.join(ROOT,'public','assets','custom','elem_spirits.png'); out.save(dst)
json.dump(meta,open(meta_path('elem_spirits'),'w'),ensure_ascii=False,indent=1)
build_manifest(os.path.dirname(dst)); print('elem',W,H)
