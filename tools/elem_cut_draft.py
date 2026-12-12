import sys,os,numpy as np
sys.path.insert(0,'/home/user/engrave-tower/tools')
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
R=np.array(Image.open('/home/user/engrave-tower/art/source/sheet_elem_imps.webp').convert('RGBA')).astype(float)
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
sh.save('elem_raw.png')
bg=Image.new('RGBA',sh.size,(60,60,72,255));bg.alpha_composite(sh);bg.resize((sh.width*8,sh.height*8),Image.NEAREST).save('원소정령_픽셀_검사.png');print(W,H)
fr=[]
for i in range(4):
    g=bg.crop((i*W,0,W,0)) if False else None
for i in range(8):
    j=i%4; im=Image.new('RGBA',(W*4,H),(60,60,72,255))
    for k in range(4): im.alpha_composite(sh.crop((j*W,k*H,j*W+W,k*H+H)),(k*W,0))
    fr.append(im.resize((im.width*6,im.height*6),Image.NEAREST).convert('P'))
fr[0].save('원소정령_움직임.gif',save_all=True,append_images=fr[1:],duration=130,loop=0)
