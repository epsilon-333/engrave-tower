import sys, numpy as np
sys.path.insert(0,'/home/user/engrave-tower/tools')
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
out=[]
for k in (1,2,3):
    R=np.array(Image.open(f'/home/user/engrave-tower/art/source/sheet_spirit_{k}.webp').convert('RGBA')).astype(float)
    A=R[...,:3]*(R[...,3:]/255)+255*(1-R[...,3:]/255)
    light=(A.min(2)>200)&(A.max(2)-A.min(2)<25)
    b=np.zeros_like(light); b[0],b[-1],b[:,0],b[:,-1]=light[0],light[-1],light[:,0],light[:,-1]
    while True:
        g=b.copy(); g[1:]|=b[:-1]; g[:-1]|=b[1:]; g[:,1:]|=b[:,:-1]; g[:,:-1]|=b[:,1:]; g&=light
        if (g==b).all(): break
        b=g
    A[b]=(255,0,255); M.is_bg=lambda c: c[0]>200 and c[1]<60 and c[2]>200; fg=~b
    rows=M.runs(fg.any(1),20)
    rows=sorted(sorted(rows,key=lambda r:r[0]-r[1])[:4])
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
                if a and r>110 and bb>90 and g<0.62*min(r,bb): px[x,y]=(0,0,0,0)
    M.quantize(fl,24)
    for f in fl: M.clean(f); M.unhalo(f)
    print(k,'dot',round(d,2),[f.getbbox() for f in fl][:2])
    out.append(fl)
W=max(f.getbbox()[2]-f.getbbox()[0] for fl in out for f in fl)+2;H=max(f.getbbox()[3]-f.getbbox()[1] for fl in out for f in fl)+2
sh=Image.new('RGBA',(W*12,H*4))
for k,fl in enumerate(out):
    for i,f in enumerate(fl):
        bb=f.getbbox();c=f.crop(bb);sh.alpha_composite(c,(k*4*W+(i%4)*W+(W-c.width)//2,(i//4)*H+(H-c.height)//2))
sh.save('/tmp/claude-0/s/471429781511/scratchpad/spirits_raw.png')
bg=Image.new('RGBA',sh.size,(60,60,72,255));bg.alpha_composite(sh);bg.resize((sh.width*6,sh.height*6),Image.NEAREST).save('/tmp/claude-0/s/471429781511/scratchpad/정령_픽셀_검사.png');print(W,H)
