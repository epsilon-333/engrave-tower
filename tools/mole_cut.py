# 두더지(u_mole) 사용자 시트 → mole.png  ·  python3 tools/mole_cut.py (2026-12-13)
import sys, numpy as np
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
out=[]
for k in (1,):
    R=np.array(Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'art','source','sheet_mole.webp')).convert('RGBA')).astype(float)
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
                if a and r>120 and bb>120 and g<0.6*min(r,bb): px[x,y]=(0,0,0,0)
    M.quantize(fl,14)
    for f in fl:
        M.clean(f); M.unhalo(f); M.edge_outline(f)
    print(k,'dot',round(d,2),[f.getbbox() for f in fl][:2])
    out.append(fl)
W=max(f.getbbox()[2]-f.getbbox()[0] for fl in out for f in fl)+2;H=max(f.getbbox()[3]-f.getbbox()[1] for fl in out for f in fl)+2
fl=out[0]
rows=[('idle',[fl[0],fl[0],fl[3],fl[3]]),('run',fl[0:4]),('dig',fl[4:8]),('rise',fl[8:12])]
sh=Image.new('RGBA',(W*4,H*4))
for r,(an,fs) in enumerate(rows):
    for i,f in enumerate(fs):
        c=f.crop(f.getbbox()); a=np.array(c)[...,3]>0
        cx=c.width//2
        sh.alpha_composite(c,(i*W+max(0,min(W-c.width,W//2-cx)),r*H+H-c.height))
import os, json
from sprites import meta_path, build_manifest
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dst=os.path.join(ROOT,'public','assets','custom','mole.png')
ed=os.path.join(ROOT,'art','edit','u_mole.png')
if os.path.exists(ed) and Image.open(ed).size==sh.size: sh=Image.open(ed).convert('RGBA'); print('u_mole 고친 그림을 쓴다')
sh.save(dst)
json.dump({'u_mole':{'img':'mole.png','w':W,'h':H,'anims':{a:{'row':r,'n':4} for r,(a,_) in enumerate(rows)}}},open(meta_path('mole'),'w'),ensure_ascii=False,indent=1)
build_manifest(os.path.dirname(dst)); print('mole',W,H)
