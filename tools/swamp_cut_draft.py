import sys, numpy as np
sys.path.insert(0,'/home/user/engrave-tower/tools')
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
out=[]
for k in (1,):
    R=np.array(Image.open(f'/home/user/engrave-tower/art/source/sheet_swamp_giant.webp').convert('RGBA')).astype(float)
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
    import spider_cut as SC
    def specks(f):  # 몸 안의 외톨이 검은 칸 (둘레 6칸 이상이 몸색) → 둘레 색
        px=f.load(); ch={}
        for y in range(1,f.height-1):
            for x in range(1,f.width-1):
                c=px[x,y]
                if not c[3] or sum(c[:3])>=90: continue
                n=[px[x+dx,y+dy] for dx in(-1,0,1) for dy in(-1,0,1) if (dx or dy)]
                body=[q for q in n if q[3] and sum(q[:3])>=90]
                if len(body)>=6: ch[x,y]=max(set(body),key=body.count)
        for k,c in ch.items(): px[k]=c
    for f in fl:
        M.clean(f); M.unhalo(f); M.tidy(f, 4); specks(f); SC.despur(f); SC.despur(f); SC.edge_outline(f); M.tidy(f, 2)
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
sh=Image.new('RGBA',(W*4,H*3))
for k,fl in enumerate(out):
    for i,f in enumerate(fl):
        bb=f.getbbox();c=f.crop(bb);import numpy as np
        a=np.array(c)[...,3]>0; xs=np.nonzero(a[:a.shape[0]//2].any(0))[0]; cx=int(np.average(np.arange(c.width),weights=a[:a.shape[0]//2].sum(0)+1e-6))
        sh.alpha_composite(c,(max(0,min(W-c.width,(i%4)*0+W//2-cx))+(i%4)*W,(i//4)*H+H-c.height))
sh.save('/tmp/claude-0/s/471429781511/scratchpad/swamp_raw.png')
bg=Image.new('RGBA',sh.size,(60,60,72,255));bg.alpha_composite(sh);bg.resize((sh.width*8,sh.height*8),Image.NEAREST).save('/tmp/claude-0/s/471429781511/scratchpad/늪의거인_픽셀_검사.png');print(W,H)
