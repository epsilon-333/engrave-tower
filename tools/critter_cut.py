# 박쥐 · 개구리 · 두꺼비 시트 → critters.png  ·  python3 tools/critter_cut.py
import os
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
R=np.array(Image.open(os.path.join(ROOT,'art','source','sheet_bat_frogs.webp')).convert('RGBA')).astype(float)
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
rows=sorted(sorted(M.runs(fg.any(1),20),key=lambda r:r[0]-r[1])[:3])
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
sh=Image.new('RGBA',(W*4,H*3))
for k,fl in enumerate(res):
    for i,f in enumerate(fl):
        c=f.crop(f.getbbox()); sh.alpha_composite(c,(i*W+W-c.width-1,k*H+H-c.height))  # 머리(오른쪽) 맞춤
import json
from sprites import meta_path, build_manifest
IDS=[('u_bat2',{'idle':[3,1,2,1],'run':[3,1,2,1]}),('u_frog',{'idle':[0,0,3,3],'run':[0,1,2,3]}),('u_toad',{'idle':[0,1,2,3],'run':[0,1,2,3]})]  # 박쥐는 1234321로 되돌아 날갯짓
out=Image.new('RGBA',(W*6,H*6)); meta={}
for k,(sid,an) in enumerate(IDS):
    ed=os.path.join(ROOT,'art','edit',sid+'.png')
    if os.path.exists(ed) and Image.open(ed).size==(W*6,H*2): out.paste(Image.open(ed).convert('RGBA'),(0,k*2*H)); print(sid,'고친 그림을 쓴다')
    else:
        for r,(a,pk) in enumerate(an.items()):
            for i,j in enumerate(pk): out.paste(sh.crop((j*W,k*H,j*W+W,k*H+H)),(i*W,k*2*H+r*H))
    meta[sid]={'img':'critters.png','w':W,'h':H,'y0':k*2*H,'anims':{a:{'row':r,'n':len(pk)} for r,(a,pk) in enumerate(an.items())}}
dst=os.path.join(ROOT,'public','assets','custom','critters.png'); out.save(dst)
# 미니 박쥐(크기 0.5): 게임이 반으로 줄이면 눈이 「ㄴ」처럼 깨져서 미리 반으로 줄이고 눈은 가로 1 · 세로 2로 찍는다 (2026-12-13 사용자)
bw,bh=(W+1)//2,(H+1)//2; sm=Image.new('RGBA',(bw*6,bh*2)); EYE=(240,110,108,255)
for r in range(2):
    for i in range(6):
        f=out.crop((i*W,r*H,i*W+W,r*H+H)); q=f.load(); g=Image.new('RGBA',(bw,bh)); gq=g.load(); ey=[]
        for y in range(H):
            for x in range(W):
                c=q[x,y]
                if c[3] and c[0]>200 and c[1]<150 and c[2]<150: ey.append((x,y))
        for y in range(bh):
            for x in range(bw):
                c=q[min(W-1,x*2),min(H-1,y*2)]
                if c[0]>200 and c[1]<150 and c[2]<150: c=(57,46,70,255)  # 원래 눈 칸은 몸 색으로 지우고 아래에서 새로 찍는다
                gq[x,y]=c
        if ey:
            ex=round(sum(a for a,_ in ey)/len(ey)/2-0.5); eyy=round(sum(b for _,b in ey)/len(ey)/2-0.5)
            for dy in (0,1):
                for dx in (0,):
                    if 0<=ex+dx<bw and 0<=eyy+dy<bh: gq[ex+dx,eyy+dy]=EYE
        sm.paste(g,(i*bw,r*bh))
eds=os.path.join(ROOT,'art','edit','u_bat2s.png')  # 사용자가 고친 미니 박쥐 (2026-12-13)
if os.path.exists(eds):
    ei=Image.open(eds).convert('RGBA')
    if ei.size[1]==bh*2 and ei.size[0]%bw==0: sm=Image.new('RGBA',sm.size); sm.paste(ei,(0,0)); print('u_bat2s 고친 그림을 쓴다')
sm.save(os.path.join(ROOT,'public','assets','custom','bat2s.png'))
meta['u_bat2s']={'img':'bat2s.png','w':bw,'h':bh,'y0':0,'anims':meta['u_bat2']['anims']}
json.dump(meta,open(meta_path('critters'),'w'),ensure_ascii=False,indent=1)
build_manifest(os.path.dirname(dst)); print('critters',W,H)
