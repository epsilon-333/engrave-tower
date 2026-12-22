"""55층 새 · 60층 고래 새 디자인 시안 (아직 게임에 안 들어감 · 2026-12-22): python3 tools/boss_sky.py bA|bB|wA|wB 출력.png"""
import sys
from boss_moves import *
import boss3d
from PIL import Image
def spline(P,n):
    P=[np.array(p,float) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]; m=len(P)-3
    for i in range(n+1):
        u=i/n*m; k=min(m-1,int(u)); t=u-k; a,b,c,d=P[k:k+4]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)
def loft(rows,n=26):   # rows: (x,y,z, 위아래 반지름, 앞뒤 반지름) 등줄기를 따라 이은 몸
    Q=spline(rows,n); C,Rv,Rz=Q[:,:3],np.maximum(Q[:,3],.3),np.maximum(Q[:,4],.3); a,b=C[:-1],C[1:]-C[:-1]; bb=np.maximum((b*b).sum(1),1e-6); nv=np.stack([-b[:,1],b[:,0]],1)/np.sqrt(bb)[:,None]
    def near_(p):
        h=np.clip(((p[:,None]-a)*b).sum(2)/bb,0,1); d=p[:,None]-a-h[...,None]*b; rv=Rv[:-1]+(Rv[1:]-Rv[:-1])*h; rz_=Rz[:-1]+(Rz[1:]-Rz[:-1])*h
        k=np.sqrt((d[...,0]**2+d[...,1]**2)/rv**2+d[...,2]**2/rz_**2); f=(k-1)*np.minimum(rv,rz_); i=f.argmin(1); r=np.arange(len(p)); v=(d[r,i,0]*nv[i,0]+d[r,i,1]*nv[i,1])/rv[r,i]; return f[r,i],(i+h[r,i])/n,v
    cs=C[::3].astype(np.float32); gap=max(np.linalg.norm(C[i]-C[min(len(C)-1,i+3)]) for i in range(len(C)))*.6; mr=max(Rv.max(),Rz.max()); hz=float(np.abs(C[:,2]).max())+Rz.max()
    def f(p):      # 멀리 있는 점은 듬성듬성 잰 거리로 건너뛴다 (빠르게)
        o=np.maximum(np.abs(p[:,2])-hz,0)*.8; g=np.nonzero(o<2)[0]
        if len(g): q=p[g].astype(np.float32); d=np.sqrt(((q[:,None]-cs)**2).sum(2).min(1))-gap-mr; o[g]=np.maximum(o[g],d*.8); g=g[d<2.5]
        if len(g): o[g]=near_(p[g])[0]*.8
        return o
    f.at=lambda p: near_(p)[1:]
    return f
def lm(f,*rules):      # (조건(t 몸 길이 0~1, v 위아래 -1~1, x,y,z), 단, 재질)
    def m(p,tn,mi):
        t,v=f.at(p); tn,mi=np.array(tn),np.array(mi)
        for c,to,mt in rules:
            w=c(t,v,p[:,0],p[:,1],p[:,2]); w=np.broadcast_to(w,tn.shape); tn=np.where(w,np.clip(tn+int(to),0,4) if isinstance(to,str) else to,tn) if to is not None else tn; mi=np.where(w,L.MATS.index(mt),mi) if mt else mi
        return tn,mi
    return m
def feather(a,d,ln,w,m,tone,tip=None,bend=0.,z=.55,vane=True):   # 깃 하나: 뿌리 a에서 d 쪽으로 · 납작하고 끝이 뾰족하게 · 가운데 깃대
    a=np.array(a,float); d=np.array(d,float); d/=np.linalg.norm(d); s=np.array([-d[1],d[0],0.])
    def uv(p): q=p-a; u=q@d; v=q@s-bend*(np.clip(u,0,ln)/ln)**2*ln; return u,v,q[:,2]-d[2]*0
    def f(p):
        u,v,zz=uv(p); k=np.clip(u/ln,0,1); r=w*np.minimum(1,(k*5+.45))*np.clip((1-k)*2.6,0,1)**.8+.16; return np.maximum(np.maximum(np.abs(v)-r,np.abs(zz)-z),np.maximum(-u-.3,u-ln))*.75
    def mark(p,tn,mi):
        u,v,_=uv(p); k=u/ln; t=np.full(len(p),tone); t=np.where(v>w*.35,tone+1,t); t=np.where(v<-w*.5,max(0,tone-1),t); mi=np.full(len(p),L.MATS.index(m))
        if tip: c=(k>.80)|((k>.42)&(v>w*.30)); t=np.where(c,np.where(k>.86,2,1),t); mi=np.where(c,L.MATS.index(tip),mi)
        return t,mi
    return (f,m,mark)
def ang(a,z=0): return (cos(a),sin(a),z)
def wing(sh,el,wr,sd,ln,m,tip,dark=0,n1=7,n2=6,a0=1.9,a1=3.7,cov='st'):
    """어깨 → 팔꿈치 → 손목 (x,y) · 첫째 깃은 a0에서 a1까지 부챗살 · 둘째 깃은 팔을 따라 뒤로"""
    sh,el,wr=[np.array((*p,0),float) for p in (sh,el,wr)]; S_=[]
    for i in range(n1): t=i/(n1-1); a=a0+(a1-a0)*t; S_.append(feather(wr+(el-wr)*t*.45+V(0,0,-.9+.22*(i%2)),ang(a),ln*(1-.38*t*t)*(1 if i else .86),1.75,m,(1 if i%2 else 2)-dark,tip,bend=.10*sd))
    for i in range(n2): t=(i+.6)/n2; q=el+(sh-el)*t if t>0 else el; a=a1+.15+(.5*t); S_.append(feather(q+V(0,0,-.9+.22*(i%2)),ang(a),ln*(.60-.12*t),1.8,m,(1 if i%2 else 2)-dark,None,bend=.08*sd))
    for i in range(9): t=i/8; q=wr+(el-wr)*min(1,t*2) if t<.5 else el+(sh-el)*(t*2-1); a=a0+.35+(a1+.35-a0)*t; S_.append(feather(q+V(0,0,.5),ang(a),ln*(.40-.08*t),1.7,cov,(2 if i%2 else 3)-dark,None))
    S_+= [(cap(sh,el,2.4,1.7),cov,ink((lambda x,y,z:x>-99,3-dark,None))),(cap(el,wr,1.7,1.0),cov,ink((lambda x,y,z:x>-99,3-dark,None)))]
    return S_
def bird(v):
    if v=='A': pal={'fe':['#0b0e1e','#161c36','#26304f','#3c4a70','#5d6f98'],'st':['#141a30','#222c4a','#374668','#566a90','#8398b8'],'el':['#2a5f9c','#3f9be0','#8fe0ff','#eaffff'],'bk':['#5a3a1a','#a06a24','#e0a83c','#ffe08a'],'wh':['#5b6a88','#8fa2be','#c6d4e4','#f2f8ff']}
    else: pal={'fe':['#0c0a14','#181423','#282236','#3d344e','#5a4d6c'],'st':['#120f1c','#201b2e','#332b46','#4b4062','#6e6088'],'el':['#a8641a','#eaa42a','#ffdc5c','#fffbd0'],'bk':['#3e3844','#8a8084','#c8bcb0','#f0e6d6'],'wh':['#4a4450','#968c90','#d2c8bc','#f6eee0']}
    setup(120,96,58,80,pal,outline=(8,9,20) if v=='A' else (9,7,14),yaw=0,pitch=0,rim=(),z=.70)
    p=[]; G=np.eye(3); up=V(0,30,0)
    # 먼 날개
    p.append((wing((0,4),(4,17),(12,27),-1,20,'fe','el',dark=1,a0=1.35,a1=.15,n2=4),up+V(0,0,-5),ry(-.25),52))
    # 꼬리깃: 길게 날리는 리본 셋 + 짧은 깃
    T=[feather((0,0,-.4*i),ang(3.5+.16*(i-2)),13-abs(i-2)*1.5,1.7,'fe',1+(i%2)) for i in range(5)]
    for a,l,b,z_ in ((3.36,30,.10,1),(3.62,34,-.08,1.4),(3.92,25,.09,.6)):
        e=[(cos(a)*l*t+sin(a)*b*l*sin(t*4.4),sin(a)*l*t-cos(a)*b*l*sin(t*4.4),z_,(.7+1.5*sin(min(1,t*1.25)*3.14)**.7*(t>.05))*(1-t**4)+.1,.6) for t in np.linspace(0,1,9)]; R9=loft(e); T.append((R9,'st',lm(R9,(lambda t,v_,x,y,z:v_>0,2,None),(lambda t,v_,x,y,z:v_<=0,1,None),(lambda t,v_,x,y,z:(np.abs(v_)<.38)&(t>.35),1,'el'),(lambda t,v_,x,y,z:t>.82,2,'el'))))
    p.append((T,up+V(-9,-5,0),G,44))
    # 몸
    body=loft([(-11,-6,0,1.6,1.5),(-6,-3.4,0,4.0,3.6),(0,0,0,5.6,4.6),(5,4.2,0,4.4,3.8),(8,8.6,0,3.0,2.8),(10.4,12,0,2.7,2.6)])
    p.append(([(body,'st',lm(body,(lambda t,v,x,y,z:v<-.30,2,'wh' if v=='A' else 'fe'),(lambda t,v,x,y,z:(v<-.2)&(np.sin(t*46+v*3)>.5),1 if v=='A' else None,None),(lambda t,v,x,y,z:(v>-.25)&(np.sin(t*40+np.abs(v)*5)>.55),1,None),*(() if v=='A' else ((lambda t,v,x,y,z:(np.abs(v+.32)<.5)&(np.abs(t-.47)<.18)&(np.sin(t*90)>-.1),2,'el'),(lambda t,v,x,y,z:(np.abs(v+.32)<.34)&(np.abs(t-.47)<.15)&(np.sin(t*90)>.6),3,'el')))))],up,G,24))
    # 목 갈기: 뾰족한 깃
    p.append(([feather((7.5-i*.9,9.5-i*1.3,1.6),ang(3.9+.10*i),7.2-.3*i,1.5,'st',2+(i%2)) for i in range(6)]+[feather((9.6,9.5-i*1.5,2.2),ang(4.55+.05*i),5.2,1.3,'st',3 if i%2 else 2) for i in range(4)],up,G,24))
    # 머리: 매서운 눈썹뼈 · 휜 부리 · 뒤로 뻗은 볏
    hc=(13.2,15.0,0)
    H=[(ell(hc,(4.8,3.9,3.4)),'st' if v=='A' else 'wh',ink((lambda x,y,z:y<13.6,1 if v=='A' else 1,'wh' if v=='A' else None),(lambda x,y,z:near(y-(15.6-.35*(x-12)),0,.6)&(x>11),0,None)))]
    if v=='A':
        H+=[(lock([(16.4,15.0,0),(20.2,15.0,0),(23.0,13.0,0),(23.2,10.0,0)],2.6,.4),'bk',ink((lambda x,y,z:x>-99,2,None),(lambda x,y,z:y>15.4,3,None),(lambda x,y,z:near(y,13.2,.4)&(x<20.4),0,None)))]
        H+=[feather((11,17.4-.9*i,.4*i+1),ang(2.62+.20*i),15-2.2*i,1.6,'st',3-(i%2),'el',bend=-.10) for i in range(3)]
    else:
        H+=[(lock([(16,14.8,0),(20.5,14.4,0),(25,12.6,0),(28,9.6,0)],2.7,.3),'wh',ink((lambda x,y,z:x>-99,2,None),(lambda x,y,z:near(y-(14.0-.10*(x-15)),0,.35)&(x<22),0,None),(lambda x,y,z:np.hypot(x-19.2,y-15.8)<.7,0,None)))]
        H+=[(lock([(10,16.6,s*1.5),(6.4,19.6,s*2),(5.6,23.6,s*2.2),(7.6,26.6,s*2.2)],1.3,.3),'wh',ink((lambda x,y,z:np.sin(y*2.2)>.4,1,None))) for s in (1,-1)]+[feather((9,15.4-i*.9,1),ang(2.9+.2*i),9-i,1.4,'fe',1+(i%2)) for i in range(4)]
    p.append((H,up,G,34))
    # 다리: 큰 갈고리 발톱
    for zz,o,dk in ((-2.4,(3.4,.4),1),(2.4,(0,0),0)):
        C=[(lock([(0,0,0),(1.2,-3.4,0),(3.0,-5.4,0)],2.2,1.0),'st',ink((lambda x,y,z:x>-99,2-dk,None)))]
        for i,a in enumerate((-.1,-.7,-1.4,-2.7)): c=V(3,-5.4,0); e=c+V(cos(a)*3.0,sin(a)*2.4,0); C+=[(lock([c,e,e+V(cos(a-.9)*3.2,sin(a-.9)*3.0,0)],.95,.3),'bk',ink((lambda x,y,z:x>-99,2-dk,None)))]
        p.append((C,up+V(-1+o[0],-5+o[1],zz),G,16))
    # 가까운 날개
    p.append((wing((2,3.5),(-6,16),(-15,25),1,25,'fe','el',a0=2.05,a1=3.95),up+V(0,0,6),ry(.15),58))
    im,part=L.down(*L.march(p)); hd=5 if v!='A' else 5
    if v=='A': stamp(im,part,{4},up+V(15.2,15.8,3.4),[(0,0,'#ffffff'),(-1,0,'#8fe0ff'),(-1,-1,'#8fe0ff'),(1,0,'#3f9be0')],True)
    else: stamp(im,part,{4},up+V(14.0,15.4,3.4),[(0,0,'#fffbd0'),(1,0,'#ffdc5c'),(0,1,'#ffdc5c'),(1,1,'#eaa42a'),(-1,0,'#1a1420'),(0,-1,'#1a1420'),(1,-1,'#1a1420'),(-1,1,'#1a1420')],True)
    return im
def whale(v):
    if v=='A': pal={'sk':['#0c1230','#16204a','#233066','#374a88','#5a72b0'],'bl':['#5a6a96','#8a9cc0','#bccbe2','#e8f2fc'],'gd':['#a8702a','#e6b04a','#ffe28a','#fffbe0'],'ve':['#1e2c60','#34509a','#5c86cc','#9cc8f0']}
    else: pal={'sk':['#0a1118','#14202a','#20323e','#345058','#507078'],'bl':['#4c4a4a','#8c857c','#c4baa8','#efe6d2'],'gd':['#0f5a5c','#22a090','#66ecc8','#e2fff2'],'ve':['#10181f','#1c2a34','#2e444e','#48666e']}
    setup(120,84,56,66,pal,outline=(8,10,28) if v=='A' else (6,9,13),yaw=0,pitch=0,rim=(),z=.74)
    p=[]; G=np.eye(3); up=V(0,26,0)
    # 먼 지느러미
    def fin(l,d,dk): 
        F=loft([(0,0,0,3.2,1.2),(-3,-6,0,3.8,1.0),(-9,-13,0,3.2,.8),(-17,-19,0,2.0,.6),(-24*l,-21,0,.5,.4)]); return [(F,'sk',lm(F,(lambda t,v_,x,y,z:v_<-.45,3-dk,None),(lambda t,v_,x,y,z:v_>.5,2-dk if v=='A' else 1-dk,'gd' if v=='A' and not dk else None),(lambda t,v_,x,y,z:(np.sin(t*40)>.7)&(v_<.3),1-dk,None)))]
    p.append((fin(.85,0,1),up+V(17,-4,-7),rz(-.5),40))
    # 꼬리 지느러미
    tl=[]
    for s in (1,-1):
        F=loft([(0,0,0,2.4,1.0),(-4,4*s+1,0,2.9,.8),(-7,9*s+1.5,0,2.2,.7),(-12,13*s+1,0,.6,.4)]); tl.append((F,'sk',lm(F,(lambda t,v_,x,y,z:np.abs(v_)<.18,3,None),(lambda t,v_,x,y,z:t>.8,2,'gd' if v=='A' else 've'))))
    p.append((tl,up+V(-33,12.4,0),rz(.55),24))
    # 몸
    B=loft([(-34,12.6,0,1.3,1.2),(-29,9.0,0,2.0,1.9),(-21,4.4,0,3.8,3.4),(-10,1.4,0,6.6,5.8),(3,0,0,8.4,7.2),(15,-.4,0,8.2,7.0),(25,-.8,0,6.6,5.8),(33,-1.4,0,4.0,4.0),(36.5,-1.9,0,1.8,2.2)],34)
    star=lambda x,y: (np.sin(np.floor(x*1.0)*12.9898+np.floor(y)*78.233)*43758.5453)%1
    if v=='A': R_=[(lambda t,v_,x,y,z:v_<-.34,2,'bl'),(lambda t,v_,x,y,z:(v_<-.34)&(t>.36)&(np.sin((v_)*26)>.35),0,None),(lambda t,v_,x,y,z:(v_<-.34)&(t<.34),1,None),(lambda t,v_,x,y,z:near(v_+.32+.20*np.clip((t-.72)*3.6,0,1),0,.055),0,'sk'),(lambda t,v_,x,y,z:(v_>.55),3,None),(lambda t,v_,x,y,z:(v_>-.2)&(star(x,y)>.968),2,'gd'),(lambda t,v_,x,y,z:(v_>-.2)&near(v_-.18-.22*np.sin(t*9),0,.05)&(t<.74)&(np.sin(t*70)>-.3),1,'gd')]
    else: R_=[(lambda t,v_,x,y,z:v_>.5,3,None),(lambda t,v_,x,y,z:np.sin(t*60+v_*4)>.75,1,None),(lambda t,v_,x,y,z:(np.abs(t-.50)<.17)&(np.abs(v_+.22)<.52+.12*np.sin(t*50)),0,'gd'),(lambda t,v_,x,y,z:(np.hypot((t-.52)*9,v_+.2)<.62),2,'gd'),(lambda t,v_,x,y,z:(np.hypot((t-.52)*9,v_+.2)<.32),3,'gd'),(lambda t,v_,x,y,z:(np.abs(t-.50)<.18)&(np.abs(v_+.2)<.66)&(np.sin(t*92+v_*1.6)>.15),2,'bl'),(lambda t,v_,x,y,z:(np.abs(t-.50)<.18)&(np.abs(v_+.2)<.66)&near(np.sin(t*92+v_*1.6),.28,.13),1,'bl'),
        (lambda t,v_,x,y,z:x>18.5+2*np.sin(y*1.1),2,'bl'),(lambda t,v_,x,y,z:(x>19)&(v_>.45),3,'bl'),(lambda t,v_,x,y,z:(x>19)&near(v_+.28,0,.08),0,'sk'),(lambda t,v_,x,y,z:(x>22)&(v_<-.15)&(v_>-.44)&(np.sin(x*2.4)>.2),1,'bl'),(lambda t,v_,x,y,z:np.hypot(x-22.2,(y-.9)*1.1)<2.1,0,'sk'),(lambda t,v_,x,y,z:(x>19)&near(np.sin(x*.8+y*.9),.95,.06)&(v_>.0),1,'bl')]
    p.append(([(B,'sk',lm(B,*R_))],up,G,46))
    # 등: A 등지느러미와 뒤로 흐르는 얇은 막 · B 등뼈 가시와 찢긴 살가죽
    K=[]
    if v=='A':
        F=loft([(-4,7,0,3,.9),(-9,11,0,2.6,.7),(-15,13.5,0,1.4,.5),(-19,13.8,0,.4,.3)]); K.append((F,'sk',lm(F,(lambda t,v_,x,y,z:v_>.3,3,None))))
        for i,(x0,l,a) in enumerate(((8,26,.5),(3,24,.3),(-14,20,.42))):
            F=loft([(x0,7.2-(.10*max(0,-x0-4))*2,0,1.0,.5),(x0-l*.35,10.5+i,0,1.5,.45),(x0-l*.7,9.5+a*8,0,1.3,.4),(x0-l,13+a*6,0,.4,.3)]); K.append((F,'ve',lm(F,(lambda t,v_,x,y,z:v_>.2,2,None),(lambda t,v_,x,y,z:t>.75,3,None))))
    else:
        for i in range(8): x=14-i*5.6; y=np.interp(x,[-30,-21,-10,3,15],[10,7.6,7.6,8,7.4]); h=5.4-abs(i-2.5)*.6; K.append((lock([(x,y-1.5,0),(x-1.2,y+h*.5,0),(x-3.6,y+h,0)],1.3,.25),'bl',ink((lambda x,y,z:np.sin(y*1.8)>.5,1,None))))
    p.append((K,up,G,46))
    # 아래로 날리는 헤진 천/막 (B)
    if v!='A':
        K=[]
        for n_,(x0,l) in enumerate(((-15,12),(-9,17),(-3,21),(3,18),(8,12))):
            F=loft([(x0+1,-4.4,3,2.6,.5),(x0-l*.18,-7.6-l*.12,3,2.0,.4),(x0-l*.55,-8.4-l*.30,3,1.1,.35),(x0-l*.95,-8-l*.34+1.5*(n_%2),3,.35,.3)]); K.append((F,'ve',lm(F,(lambda t,v_,x,y,z:v_>.1,2,None),(lambda t,v_,x,y,z:v_<-.3,1,None))))
        p.append((K,up,G,40))
    else: p.append(([(lambda q:np.full(len(q),9.),'ve')],up,G,1))
    p.append((fin(1,0,0),up+V(13,-5,6.4),rz(.05),44))
    im,part=L.down(*L.march(p))
    if v=='A': stamp(im,part,{2},up+V(24.6,-.2,6),[(0,0,'#fffbe0'),(1,0,'#ffe28a'),(-1,0,'#e6b04a'),(0,-1,'#0c1230'),(1,-1,'#0c1230'),(-1,-1,'#0c1230'),(2,0,'#0c1230'),(0,1,'#0c1230')],True)
    else: stamp(im,part,{2},up+V(22.4,.9,6),[(0,0,'#e2fff2'),(1,0,'#66ecc8'),(0,1,'#66ecc8'),(0,-1,'#22a090')],True)
    return im
def puffs(C,seed=0):      # 구름 덩이: 동글동글한 덩이를 녹여 붙이고 위는 희게 · 밑은 하늘빛 그늘
    C=[(np.array(c,float),r) for c,r in C]
    def f(p): return np.min(np.stack([L2_((p-c)/np.array([1.15,.85,.8]))-r for c,r in C],1),1)*.8
    def mark(p,tn,mi):
        d=np.stack([L2_(p-c)-r for c,r in C],1); k=d.argmin(1); y=np.array([(p[j,1]-C[q][0][1])/C[q][1] for j,q in enumerate(k)]); return np.where(y>.25,3,np.where(y>-.35,2,1)),mi
    return (f,'cl',mark)
def L2_(q): return np.sqrt((q*q).sum(1))
def skywhale(v):
    pal={'C':{'sk':['#1c3f7c','#2f66ae','#4a92d6','#7cbcee','#b4e0fa'],'bl':['#7ea6cc','#b4d2ea','#e2f1fb','#ffffff'],'gd':['#5a9ad0','#a8dcf6','#e6f8ff','#ffffff']},
         'D':{'sk':['#2a2a6a','#4a4c9c','#6f7cc8','#9cb0e6','#d0dcfa'],'bl':['#c0708a','#f09a94','#ffc8a4','#fff0d0'],'gd':['#d0784a','#ffb25a','#ffe08a','#fff8d8']},
         'E':{'sk':['#20567a','#3488a8','#5cbcc8','#9ce4de','#d8faf0'],'bl':['#8ab0c4','#c0dce4','#ecf8f6','#ffffff'],'gd':['#4a6a3a','#6e9c48','#a4cc62','#dcf0a0']}}[v]
    pal['cl']=['#7ca4cc','#a8c8e6','#dcecf8','#ffffff'] if v!='D' else ['#a878a4','#e0a0a8','#ffd8c0','#fff6e8']
    pal['st']=['#4a5060','#747c8c','#a4acb8','#d4dae0']
    setup(120,96,58,76,pal,outline={'C':(18,36,78),'D':(30,24,70),'E':(16,48,66)}[v],yaw=0,pitch=0,rim=(),z=.76)
    p=[]; G=np.eye(3); up=V(0,30,0)
    def fin(P,mt,dk,rows=5):   # 날개 지느러미: 앞날은 매끈 · 뒷날은 깃처럼 갈라진다
        F=loft(P); out=[(F,'sk',lm(F,(lambda t,v_,x,y,z:v_>-99,2-dk,None),(lambda t,v_,x,y,z:v_>.35,3-dk,None),(lambda t,v_,x,y,z:v_<-.4,1-dk if dk<2 else 0,None),(lambda t,v_,x,y,z:t>.86,2-dk,'gd')))]
        return out
    # 먼 날개 지느러미 (위로)
    p.append((fin([(0,0,0,3.0,1.1),(-2,7,0,3.6,.9),(-7,14,0,3.2,.7),(-14,19.5,0,2.0,.5),(-22,22,0,.4,.3)],'sk',1),up+(V(12,3,-6) if v!='E' else V(19,3,-6)),G if v!='E' else rz(-.35),40))
    # 꼬리: 크게 휘어 오른 두 갈래
    tl=[]
    for s_,k in ((1,1.0),(-1,.92)):
        F=loft([(0,0,0,2.2,1.0),(-3.5,3.8*s_+.5,0,3.0,.8),(-8,8*s_+.6,0,2.4,.6),(-14*k,11*s_-.4,0,.4,.3)]); tl.append((F,'sk',lm(F,(lambda t,v_,x,y,z:v_*s_>.2,3,None),(lambda t,v_,x,y,z:v_*s_<-.45,1,None),(lambda t,v_,x,y,z:t>.80,2,'gd'))))
    p.append((tl,up+V(-31,15.5,0),rz(.35 if v!='D' else .5),26))
    B=loft([(-32,15.8,0,1.2,1.1),(-28,11.6,0,2.0,1.9),(-21,6.0,0,3.4,3.1),(-11,1.6,0,5.6,5.0),(1,0,0,7.4,6.4),(13,1.0,0,7.6,6.6),(23,3.2,0,6.0,5.4),(30,5.0,0,3.9,3.8),(33.6,6.0,0,1.8,2.0)],34)
    R_=[(lambda t,v_,x,y,z:v_>-99,2,None),(lambda t,v_,x,y,z:v_>.42,3,None),(lambda t,v_,x,y,z:(v_>.78),4,None),(lambda t,v_,x,y,z:v_<-.05,1,None),(lambda t,v_,x,y,z:v_<-.30,2,'bl'),(lambda t,v_,x,y,z:v_<-.74,1,'bl'),(lambda t,v_,x,y,z:(v_<-.36)&(t>.42)&(np.sin(v_*24)>.5),1 if v!='D' else 1,None),(lambda t,v_,x,y,z:near(v_+.27+.10*np.clip((t-.78)*5,0,1),0,.06)&(t>.76),0,'sk')]
    swirl=lambda t,v_: near(v_-.22-.16*np.sin(t*15),0,.085)&(t>.18)&(t<.74)
    R_+= [(lambda t,v_,x,y,z:swirl(t,v_)&(np.sin(t*44)>-.55),3 if v=='C' else 2,'bl' if v=='C' else 'gd')]
    p.append(([(B,'sk',lm(B,*R_))],up,G,46))
    K=[]
    if v=='C':      # 구름을 두른 고래: 등에 얹힌 구름 · 꼬리로 흘러가는 구름 줄기
        K=[puffs([((8.5,8.8,1),2.8),((3,11.4,1),4.6),((-3.6,9.4,1),3.4),((-9.4,12.4,1),4.2),((-15.6,10.4,1),2.8),((-20.6,13.2,1),2.7),((-25.6,13.6,1),1.6),((-28.6,17.4,1),1.2)])]
    elif v=='D':    # 노을 고래: 등지느러미와 뒤로 흐르는 노을빛 비단
        for i,(x0,y0,l,h) in enumerate(((7,7,27,6),(0,7,30,10),(-8,7,24,7))):
            F=loft([(x0,y0,0,1.4,.5),(x0-l*.3,y0+h*.75,0,1.9,.45),(x0-l*.62,y0+h*.75,0,1.6,.4),(x0-l,y0+h*1.5,0,.3,.3)]); K.append((F,'bl',lm(F,(lambda t,v_,x,y,z:v_>-99,1+(i%2),None),(lambda t,v_,x,y,z:v_>.3,3,None),(lambda t,v_,x,y,z:v_<-.5,0,None))))
    else:           # 섬을 진 고래: 등에 풀밭 · 무너진 돌기둥 · 나무 한 그루
        F=loft([(15,6.6,0,1.6,4),(9,8.0,0,2.6,5),(1,7.8,0,3.0,5.2),(-7,6.8,0,2.6,4.6),(-13,6.8,0,1.2,3)]); K.append((F,'gd',lm(F,(lambda t,v_,x,y,z:v_>-99,1,None),(lambda t,v_,x,y,z:v_>.35,2,None),(lambda t,v_,x,y,z:(v_>.35)&(np.sin(x*2.1)>.6),3,None),(lambda t,v_,x,y,z:v_<-.2+.3*np.sin(x*1.7),0,None))))
        for x,h in ((11,8),(6,8),(-11,3.6)): K.append((box((x,9+h/2,1),(1.15,h/2,1.1),.2),'st',ink((lambda x_,y,z,x=x:x_>-99,2,None),(lambda x_,y,z,x=x:x_-x>.4,1,None),(lambda x_,y,z,x=x:np.sin(y*2.4)>.86,0,None),(lambda x_,y,z,x=x,h=h:y>9+h-1.4,3,None))))
        K.append((box((8.5,17.8,1),(4.2,.9,1.3),.2,),'st',ink((lambda x_,y,z:x_>-99,3,None),(lambda x_,y,z:y<17.6,1,None))))
        K.append((lock([(-3.4,9,0),(-3,13,0),(-3.8,16,0)],1.0,.7),'st',ink((lambda x_,y,z:x_>-99,0,None)))); T=puffs([((-4.4,20,0),4.4),((-9,17.6,.4),3.0),((0,17.6,.6),2.9)]); K.append((T[0],'gd',T[2]))
    p.append((K,up,G,46))
    if v in 'CE':   # 배 밑으로 흐르는 구름
        p.append(([puffs([((-14,-3.4,3),2.0),((-19.4,-3.2,3),3.0),((-25.4,-4.2,3),2.2),((-30.4,-3.6,3),1.3)]),puffs([((20,-5.6,3),1.2),((16.4,-6.6,3),1.7),((12.6,-6.9,3),1.1)])] if v=='C' else [puffs([((-20,-1,3),1.2),((-24,-1.8,3),1.7),((-28,-1.4,3),1.0)])],up,G,44))
    p.append((fin([(0,0,0,3.0,1.2),(-3,-6,0,4.0,1.0),(-9,-12.5,0,3.8,.8),(-17,-17.5,0,2.4,.6),(-26,-19.5,0,.4,.3)],'sk',0),up+V(12,-2.6,6),G,44))
    im,part=L.down(*L.march(p)); e=up+V(23.2,4.6,6)
    stamp(im,part,{2},e,[(0,0,'#ffffff'),(1,0,'#ffffff' if v!='D' else '#ffe08a'),(0,1,'#10204a'),(1,1,'#10204a'),(-1,0,'#10204a'),(-1,-1,'#10204a'),(0,-1,'#10204a'),(1,-1,'#10204a'),(2,-1,'#10204a')],True)
    return im
def chub(v):      # 통통한 하늘 고래: 둥글고 큰 머리 · 불룩한 배 · 짧은 꼬리 · 넓적한 지느러미 (F 구름 · G 깃날개 · H 하늘 섬)
    pal={'F':{'sk':['#1c3f7c','#2f66ae','#4a92d6','#7cbcee','#b4e0fa'],'bl':['#8fb4d6','#bcd8ee','#e6f3fc','#ffffff'],'gd':['#5a9ad0','#a8dcf6','#e6f8ff','#ffffff']},
         'G':{'sk':['#26387c','#3c58ac','#5a80d4','#86aaf0','#bcd6fc'],'bl':['#7088c0','#a8bce4','#dce8fa','#ffffff'],'gd':['#c89a4a','#f0c868','#ffe89c','#fffbe0']},
         'I':{'sk':['#141a30','#222e4c','#34486c','#4c668c','#7088a8'],'bl':['#4c5068','#787c94','#a4a8b8','#ccd0d4'],'gd':['#2a6a8c','#4cb4d0','#a4ecf4','#f4ffff']},
         'J':{'sk':['#161e2a','#24343e','#385058','#527074','#7a9890'],'bl':['#565448','#888270','#b4ac92','#d8d0b4'],'gd':['#3a4428','#586a34','#7e9244','#b0bc64']},
         'H':{'sk':['#20567a','#3488a8','#5cbcc8','#9ce4de','#d8faf0'],'bl':['#94b8c8','#c4dfe6','#ecf8f6','#ffffff'],'gd':['#4a6a3a','#6e9c48','#a4cc62','#dcf0a0']}}[v]
    pal['cl']=['#7ca4cc','#a8c8e6','#dcecf8','#ffffff']; dk_=v in 'IJ'; pal['cl']=['#2a2838','#44425a','#686682','#9896b0'] if dk_ else pal['cl']; pal['st']=['#2c2e34','#4c5054','#74766e','#a09e8c'] if dk_ else ['#4a5060','#747c8c','#a4acb8','#d4dae0']
    setup(120,96,58,76,pal,outline=(12,12,20) if dk_ else {'F':(18,36,78),'G':(26,30,78),'H':(16,48,66)}.get(v),yaw=0,pitch=0,rim=(),z=.64 if dk_ else .76)
    p=[]; G=np.eye(3); up=V(0,30,0)
    def paddle(dk,k=1.):     # 노처럼 넓적한 지느러미: 뿌리는 잘록 · 가운데가 가장 넓고 · 끝은 둥글다
        F=loft([(0,0,0,3.4*k,1.8),(-1.6,-4*k,0,4.6*k,1.6),(-3.6,-8.4*k,0,5.0*k,1.4),(-6.2,-12.4*k,0,4.2*k,1.1),(-8.4,-15.4*k,0,2.4*k,.8)]); return [(F,'sk',lm(F,(lambda t,v_,x,y,z:v_>-99,2-dk,None),(lambda t,v_,x,y,z:v_>.45,3-dk,None),(lambda t,v_,x,y,z:v_<-.5,1-dk,None),(lambda t,v_,x,y,z:near(v_,-.12,.09)&(t>.35)&(t<.86),1-dk,None),(lambda t,v_,x,y,z:near(v_,.34,.09)&(t>.45)&(t<.8),1-dk,None)))]
    def fluff(dk,s_=1):       # 깃날개: 위로 펼친 둥근 깃 두 겹 (깃마다 밑동은 희고 끝은 하늘빛)
        o=[]
        for i in range(6): a=1.75+.30*i; o.append(feather2((-1.0*i,2.0-.5*i,-1.2-.25*i),a,19-1.5*i,2.5,'bl',3-dk))
        for i in range(4): a=1.95+.36*i; o.append(feather2((.6-1.0*i,1.4-.4*i,.6-.2*i),a,10-.7*i,2.4,'gd' if 0 else 'bl',3-dk))
        return o
    def feather2(a,an,ln,w,m,tone):
        F=loft([(a[0],a[1],a[2],w*.7,.6),(a[0]+cos(an)*ln*.4,a[1]+sin(an)*ln*.4,a[2],w,.6),(a[0]+cos(an)*ln*.8,a[1]+sin(an)*ln*.8,a[2],w*.95,.6),(a[0]+cos(an+.06)*ln,a[1]+sin(an+.06)*ln,a[2],w*.45,.5)],8); return (F,m,lm(F,(lambda t,v_,x,y,z:v_>-99,tone,None),(lambda t,v_,x,y,z:t>.62,max(0,tone-1),None),(lambda t,v_,x,y,z:np.abs(v_)>.62,max(0,tone-2),None)))
    p.append((paddle(1,.8) if v!='G' else fluff(1),up+(V(11,-6,-8) if v!='G' else V(5,9.6,-7)),rz(.62) if v!='G' else rz(-.62),40))
    tl=[]     # 꼬리: 하트처럼 넓은 두 갈래
    for s_ in (1,-1):
        F=loft([(1,0,0,2.4,1.2),(-2.4,3.4*s_,0,3.8,1.1),(-4.8,7.2*s_,0,3.6,.9),(-7.4,10.6*s_,0,1.8,.7)]); tl.append((F,'sk',lm(F,(lambda t,v_,x,y,z:v_>-99,2,None),(lambda t,v_,x,y,z:v_*s_>.25,3,None),(lambda t,v_,x,y,z:v_*s_<-.45,1,None))))
    p.append((tl,up+V(-26.5,13.5,0),rz(-.42),24))
    B=loft([(-27,13.6,0,1.8,1.7),(-23.4,9.6,0,3.0,2.8),(-17.5,5.0,0,5.6,5.0),(-9,1.6,0,9.4,8.2),(1,.2,0,11.8,10.4),(11,.4,0,12.0,10.6),(18.5,1.4,0,9.6,8.8),(22.6,2.2,0,6.2,6.0)],30)
    mouth=lambda x,y: near(y-(-3.4+.030*(x-6)**2*.55),0,.62)&(x>8.5)&(x<27)
    R_=[(lambda t,v_,x,y,z:v_>-99,2,None),(lambda t,v_,x,y,z:v_>.42,3,None),(lambda t,v_,x,y,z:v_>.80,4,None),(lambda t,v_,x,y,z:v_<-.02,1,None),(lambda t,v_,x,y,z:v_<-.24+.0*x,2,'bl'),(lambda t,v_,x,y,z:(x>8)&(y<-3.4+.0165*(x-6)**2),2,'bl'),(lambda t,v_,x,y,z:v_<-.80,1,'bl'),(lambda t,v_,x,y,z:(v_<-.40)&(x>-8)&(x<17)&(np.sin(v_*25+x*.06)>.62),1,'bl'),(lambda t,v_,x,y,z:mouth(x,y),0,'sk'),(lambda t,v_,x,y,z:np.hypot((x-15.4)/1.8,y+.4)<1.0,2,'bl' if v in 'GH' else None)]
    if dk_:     # 거친 살갗: 얼룩 · 흉터 · 몸을 따라 빛나는 무늬 (I) / 이끼 (J)
        R_+=[(lambda t,v_,x,y,z:(v_>.0)&(np.sin(x*.62+np.sin(y*.9)*1.6)*np.sin(y*.8+x*.21)>.52),1,None),(lambda t,v_,x,y,z:(v_<-.3)&(np.sin(x*.8)*np.sin(y*1.1+x*.3)>.6)&(x<8),1,'bl')]
        R_+=[(lambda t,v_,x,y,z:near(y-4.6-2.0*np.sin(x*.42),0,.62)&(x<9)&(x>-21)&(np.sin(x*1.15)>-.45)&(v_>-.2),1,'gd'),(lambda t,v_,x,y,z:near(y-4.6-2.0*np.sin(x*.42),0,.62)&(x<9)&(x>-21)&(np.sin(x*1.15)>.55)&(v_>-.2),2,'gd')] if v=='I' else [(lambda t,v_,x,y,z:(v_>.35+.3*np.sin(x*.9)+.15*np.sin(x*2.3))&(x<16),1,'gd'),(lambda t,v_,x,y,z:(v_>.62+.2*np.sin(x*1.3))&(x<15),2,'gd')]
        R_+=[(lambda t,v_,x,y,z:mouth(x,y),0,'sk')]
    for x0,y0,r0 in () if dk_ else ((-6,7.6,1.3),(-1,9.4,.9),(-11,6.0,.9),(2.6,7.2,.8),(-15,7.6,.7)): R_.append((lambda t,v_,x,y,z,x0=x0,y0=y0,r0=r0:np.hypot(x-x0,y-y0)<r0,4 if v!='G' else 2,None if v!='G' else 'gd'))
    p.append(([(B,'sk',lm(B,*R_))],up,G,42))
    K=[]
    if v in 'FI': K=[puffs([((10,13,1),3.0),((4.4,16,1),4.8),((-2.6,14.2,1),3.8),((-8.6,16,1),4.4),((-15,12.6,1),3.2),((-19.4,13.4,1),1.8)])]
    elif v in 'HJ':
        F=loft([(15,10.6,0,1.8,4),(9,12.4,0,2.6,5),(1,12.6,0,3.0,5.2),(-7,11.0,0,2.6,4.6),(-13,8.8,0,1.4,3)]); K.append((F,'gd',lm(F,(lambda t,v_,x,y,z:v_>-99,1,None),(lambda t,v_,x,y,z:v_>.3,2,None),(lambda t,v_,x,y,z:(v_>.3)&(np.sin(x*2.1)>.6),3,None),(lambda t,v_,x,y,z:v_<-.2+.3*np.sin(x*1.7),0,None))))
        for x,h in ((11,7),(6,7)): K.append((box((x,14+h/2,1),(1.2,h/2,1.1),.2),'st',ink((lambda x_,y,z:x_>-99,2,None),(lambda x_,y,z,x=x:x_-x>.4,1,None))))
        K.append((box((8.5,21.8,1),(4.2,1.0,1.3),.2),'st',ink((lambda x_,y,z:x_>-99,3,None),(lambda x_,y,z:y<21.6,1,None)))); K.append((lock([(-4.4,13,0),(-4,18,0),(-4.8,21,0)],1.2,.8),'st',ink((lambda x_,y,z:x_>-99,0,None)))); T=puffs([((-5,24.4,0),4.4),((-9.4,22,.4),3.0),((-.6,22,.6),3.0)]); K.append((T[0],'gd',T[2]))
    else: K=[puffs([((8,11.6,1),1.6)])]
    p.append((K,up,G,46))
    if v not in 'GIJ': p.append(([puffs([((-15,-6.6,4),2.4),((-20,-5.6,4),3.2),((-25.6,-6.4,4),2.0)])],up,G,44))
    p.append((paddle(0) if v!='G' else fluff(0),up+(V(5,-5.4,9.5) if v!='G' else V(1,7.6,9)),rz(-.10) if v!='G' else rz(.10),40))
    im,part=L.down(*L.march(p)); e=up+V(15.2,1.6,8)
    if dk_:     # 내리깐 눈두덩 아래 빛나는 눈
        c=('#f4ffff','#6cd4e8','#0c0c16') if v=='I' else ('#fff2b0','#e0a83c','#0c0e10'); stamp(im,part,{2},e,[(0,0,c[0]),(1,0,c[1]),(-1,0,c[1]),(-2,-1,c[2]),(-1,-1,c[2]),(0,-1,c[2]),(1,-1,c[2]),(2,0,c[2]),(0,1,c[2]),(1,1,c[2])],True); return im
    D='#14224e'; stamp(im,part,{2},e,[(0,0,D),(1,0,D),(0,1,D),(1,1,D),(0,-1,D),(1,-1,D),(0,-1,'#ffffff')],True)
    return im
def poly2(P,p):      # 다각형까지 거리 (안쪽 음수)
    P=np.array(P,float); a=P; b=np.roll(P,-1,0)-P; q=p[:,None,:2]-a; h=np.clip((q*b).sum(2)/(b*b).sum(1),0,1); d=np.sqrt(((q-h[...,None]*b)**2).sum(2)).min(1); x,y=p[:,0,None],p[:,1,None]; A,B=a,np.roll(P,-1,0)
    c=((A[:,1]>y)!=(B[:,1]>y))&(x<(B[:,0]-A[:,0])*(y-A[:,1])/np.where(B[:,1]==A[:,1],1e-9,B[:,1]-A[:,1])+A[:,0]); return np.where(c.sum(1)%2==1,-d,d)
def puffy(P,Z,R):    # 윤곽 그대로 가운데만 두툼하게 부풀린 몸
    def f(p): d=poly2(P,p); k=np.clip(1+d/R,0,1); return np.maximum(d,(np.abs(p[:,2])-Z*np.sqrt(np.maximum(.02,1-k*k)))*.6)*.8
    return f
def fl(P,x): P=np.array(P,float); return np.interp(x,P[:,0],P[:,1])
def seg_(Q,x,y): return np.abs(poly_line(Q,x,y))
def poly_line(Q,x,y):
    m=np.full(len(x),1e9)
    for (ax,ay),(bx,by) in zip(Q[:-1],Q[1:]): h=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1); m=np.minimum(m,np.hypot(x-ax-h*(bx-ax),y-ay-h*(by-ay)))
    return m
BODY=[(27.4,1.6),(26.6,7.4),(23.4,10.0),(15,11.6),(6,13.0),(-3,11.8),(-9,10.2),(-14,8.8),(-20,7.6),(-26,9.8),(-31,13.6),(-32.6,10.4),(-27,5.4),(-20,0),(-12,-5.4),(-3,-9.8),(8,-11.6),(18,-10.8),(24.6,-7.4),(27.4,-2.6)]
LIP=[(-32,10.4),(-25,5.6),(-16,1.4),(-8,-1.2),(2,-3.2),(9,-4.2),(12.4,-2.4),(18,-.6),(28,.6)]
FIN=[(-4.6,1.4),(3.6,1.4),(3.0,-5),(-.6,-12),(-6.4,-18.6),(-13.4,-22.4),(-12.2,-17.6),(-15.4,-16.4),(-12.4,-12.2),(-14.0,-10),(-9.0,-5.4)]
FLK=[(2,-2),(2.4,1.6),(1.4,7.6),(-1.6,13.6),(-6.4,18.6),(-6.6,13.4),(-9.6,11.4),(-7.0,7.0),(-7.4,3.2),(-4,0)]
def storm(z=.61):      # 먹구름 고래 (시안 1번 다듬음): 각진 이마 · 무거운 턱 · 목주름 · 갈라진 지느러미 · 번개 흉터
    setup(120,96,58,76,{'sk':['#141a30','#222e4c','#34486c','#4c668c','#7088a8'],'bl':['#3e4058','#686c84','#989eb0','#c6cad0'],'gd':['#2a6a8c','#4cb4d0','#a4ecf4','#f4ffff'],'cl':['#2a2838','#44425a','#686682','#9896b0']},outline=(12,12,20),yaw=0,pitch=0,rim=(),z=z)
    p=[]; G=np.eye(3); up=V(0,30,0)
    al=lambda x,y,z:x>-99
    def fin(dk,k=1.): return [(puffy([(x*k,y*k) for x,y in FIN],1.8,3),'sk',ink((al,2-dk,None),(lambda x,y,z:x>fl([(-23,-13),(-12,-3.2),(-5,.2),(2,1.0)],y),3-dk,None),(lambda x,y,z:x<fl([(-23,-14),(-12,-8.4),(-5,-5.2),(2,-2.6)],y),1-dk,None)))]
    p.append((fin(1,.62),up+V(18.4,-8.0,-8),rz(.30),30))
    FL=[(puffy(FLK,1.3,3),'sk',ink((al,2,None),(lambda x,y,z:x>-.6-.40*(y-4),3,None),(lambda x,y,z:x<-4.6-.18*(y-4),1,None)))]
    ca,sa=cos(1.45),sin(1.45); fd=[(x*ca-y*sa*.9,x*sa+y*ca*.9) for x,y in FLK]; FD=[(puffy(fd,1.3,3),'sk',ink((al,1,None),(lambda x,y,z:y>1.6+.10*(x+6),2,None),(lambda x,y,z:y<-3.4,0,None)))]
    p.append((FL+FD,up+V(-30.4,11.4,0),rz(-.20),30))
    lip=lambda x: fl(LIP,x)
    R_=[(al,2,None),(lambda x,y,z:y>lip(x)+7.4-.10*np.abs(x),3,None),(lambda x,y,z:(poly2(BODY,np.stack([x,y,z],1))>-1.7)&(y>7.4)&(np.sin(x*.7)>-.5),4,None),(lambda x,y,z:y<lip(x)+3.0,1,None),
        (lambda x,y,z:(y>lip(x)+3)&(np.sin(x*.62+np.sin(y*.9)*1.6)*np.sin(y*.8+x*.21)>.58),1,None),
        (lambda x,y,z:y<lip(x),2,'bl'),(lambda x,y,z:(y<lip(x))&(poly2(BODY,np.stack([x,y,z],1))>-2.4)&(y<2),1,'bl'),
        *[(lambda x,y,z,d=d:near(lip(np.minimum(x,9.5))+.06*np.maximum(x-9.5,0)-y,d,.80)&(x>-15+d)&(x<25-d*.5),0,'bl') for d in (2.6,5.8)],
        (lambda x,y,z:near(y-lip(x),0,1.0)&(x>8.6),0,'sk'),
        (lambda x,y,z:seg_([(9,9.0),(4,4.4),(1.4,8.0),(-5,2.8),(-7,6.6),(-15,4.2)],x,y)<.78,1,'gd'),(lambda x,y,z:(seg_([(9,9.0),(4,4.4),(1.4,8.0),(-5,2.8),(-7,6.6),(-15,4.2)],x,y)<.78)&(np.sin(x*.8)>.1),2,'gd')]
    p.append(([(puffy(BODY,10,9),'sk',ink(*R_))],up,G,44))
    C=[puffs([((11,12.8,1),2.6),((6,15.0,1),4.0),((0,16.4,1),3.4),((-5.4,13.6,1),3.8),((-11.4,13.2,1),3.2),((-16.6,10.6,1),2.4)])]      # 등에 인 먹구름 · 꼬리로 흘러가는 자락
    F=loft([(-10,14.6,1,2.0,.8),(-17,14.4,1,1.7,.6),(-24.5,17.0,1,.4,.3)],8); C.append((F,'cl',lm(F,(lambda t,v_,x,y,z:v_>-99,1,None),(lambda t,v_,x,y,z:v_>.1,2,None))))
    p.append((C,up,G,44)); p.append((fin(0),up+V(6.8,-4.0,10),rz(.06),30))
    im,part=L.down(*L.march(p)); e=up+V(17.6,3.4,8)
    stamp(im,part,{2},e,[(0,0,'#f4ffff'),(1,0,'#6cd4e8'),(-1,0,'#6cd4e8'),(-2,-1,'#0c0c16'),(-1,-1,'#0c0c16'),(0,-1,'#0c0c16'),(1,0,'#6cd4e8'),(2,0,'#0c0c16'),(1,-1,'#0c0c16'),(0,1,'#141a30'),(1,1,'#141a30')],True)
    return im
if __name__=='__main__':
    which=sys.argv[1]; im=Image.fromarray(((lambda k:storm()) if which=='wK' else bird if which[0]=='b' else chub if which[1] in 'FGHIJ' else skywhale if which[1] in 'CDE' else whale)(which[1])); print(which,im.size,im.getbbox()); im.save(sys.argv[2])
