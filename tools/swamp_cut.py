# 늪의 거인(swampQueen) 사용자 시트 → swamp_giant.png  ·  python3 tools/swamp_cut.py
import sys, numpy as np
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
out=[]
for k in (1,):
    R=np.array(Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'art','source','sheet_swamp_giant.webp')).convert('RGBA')).astype(float)
    A=R[...,:3]*(R[...,3:]/255)+255*(1-R[...,3:]/255)
    light=(A.min(2)>200)&(A.max(2)-A.min(2)<25)
    b=np.zeros_like(light); b[0],b[-1],b[:,0],b[:,-1]=light[0],light[-1],light[:,0],light[:,-1]
    while True:
        g=b.copy(); g[1:]|=b[:-1]; g[:-1]|=b[1:]; g[:,1:]|=b[:,:-1]; g[:,:-1]|=b[:,1:]; g&=light
        if (g==b).all(): break
        b=g
    b|=(A.min(2)>232)&(A.max(2)-A.min(2)<20)  # 팔다리 사이 흰 틈도 바탕
    A[b]=(255,0,255); M.is_bg=lambda c: c[0]>200 and c[1]<60 and c[2]>200; fg=~b
    rows=M.runs(fg.any(1),20)
    rows=sorted(sorted(rows,key=lambda r:r[0]-r[1])[:3])
    cells=[]
    for y0,y1 in rows:
        cols=sorted(sorted(M.runs(fg[y0:y1].any(0),4),key=lambda c:c[0]-c[1])[:4])
        for x0,x1 in cols: cells.append(A[max(0,y0-4):y1+4,max(0,x0-4):x1+4])
    d=float(np.median([dot_size(c) for c in cells]))
    fl=[M.cut_cell(c,d)[0] for c in cells]
    for f in fl:  # 바탕(자홍)이 섞인 가장자리 칸은 지운다
        px=f.load()
        for y in range(f.height):
            for x in range(f.width):
                r,g,bb,a=px[x,y]
                if a and bb>g+12 and r>g+8: px[x,y]=(0,0,0,0)
    M.quantize(fl,8)
    for f in fl:
        M.clean(f); M.unhalo(f); M.polish(f)
    print(k,'dot',round(d,2),[f.getbbox() for f in fl][:2])
    out.append(fl)
# 눈 맞추기 (사용자: 몇 칸 덧칠은 된다): 가장 밝은 노란 칸 = 눈 · 첫 장면 눈 모양을 모든 장면 눈 자리에 · 그 밖의 노란 칸은 둘레 몸색으로
for fl in out:
    def eyes(f):
        px=f.load(); P=[(x,y) for y in range(f.height//2+4) for x in range(f.width) if px[x,y][3] and min(px[x,y][:2])>200 and px[x,y][2]>120]
        return P
    e0=eyes(fl[0]); ex0=min(x for x,y in e0); ey0=min(y for x,y in e0)
    pat=[(x-ex0,y-ey0) for x,y in e0]; col=fl[0].getpixel(e0[0])
    for f in fl:
        px=f.load()
        allY=[(x,y) for y in range(f.height) for x in range(f.width) if px[x,y][3] and min(px[x,y][:2])>200 and px[x,y][2]>120]
        E=eyes(f)
        if not E: continue
        # 눈 덩어리: 가장 위쪽 노란 칸 둘레
        ty=min(y for x,y in E); ex=min(x for x,y in E if y<=ty+2); 
        for x,y in allY:
            n=[px[x+dx,y+dy] for dx in(-1,0,1) for dy in(-1,0,1) if (dx or dy) and 0<=x+dx<f.width and 0<=y+dy<f.height and px[x+dx,y+dy][3] and not min(px[x+dx,y+dy][:2])>200]
            px[x,y]=min(n,key=lambda c:sum(c[:3])) if n else (0,0,0,0)
        for dx,dy in pat:
            if 0<=ex+dx<f.width and 0<=ty+dy<f.height: px[ex+dx,ty+dy]=col
W=max(f.getbbox()[2]-f.getbbox()[0] for fl in out for f in fl)+2;H=max(f.getbbox()[3]-f.getbbox()[1] for fl in out for f in fl)+2
fl=out[0]
rows=[('idle',fl[0:4]),('run',fl[0:4]),('attack',fl[4:8]),('cast',fl[8:12])]
sh=Image.new('RGBA',(W*4,H*4))
for r,(an,fs) in enumerate(rows):
    for i,f in enumerate(fs):
        c=f.crop(f.getbbox()); a=np.array(c)[...,3]>0
        cx=int(np.average(np.arange(c.width),weights=a[:a.shape[0]//2].sum(0)+1e-6))
        sh.alpha_composite(c,(i*W+max(0,min(W-c.width,W//2-cx)),r*H+H-c.height))
import os, json
from sprites import meta_path, build_manifest
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dst=os.path.join(ROOT,'public','assets','custom','swamp_giant.png')
ed=os.path.join(ROOT,'art','edit','u_swampQueen.png')
if os.path.exists(ed) and Image.open(ed).size==sh.size: sh=Image.open(ed).convert('RGBA'); print('u_swampQueen 고친 그림을 쓴다')
sh.save(dst)
json.dump({'u_swampQueen':{'img':'swamp_giant.png','w':W,'h':H,'anims':{a:{'row':r,'n':4} for r,(a,_) in enumerate(rows)}}},open(meta_path('swamp_giant'),'w'),ensure_ascii=False,indent=1)
build_manifest(os.path.dirname(dst)); print('swampQueen',W,H)
