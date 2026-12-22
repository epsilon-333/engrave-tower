"""(만드는 중 · 아직 게임에 안 들어감) 55층 폭풍 새 동작 (stormHarpy · u_stormBird3): 새로 디자인한 천둥매 (2026-12-22 사용자가 시안 1번을 고름) — 깃 하나하나가 납작한 칼날 · 날개는 두 마디
날갯짓은 날개를 앞뒤 축으로 돌려 진짜로 위아래로 넘긴다 (바깥 마디가 조금 늦다)
  python3 tools/boss_bird.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
from boss_sky import loft, lm, feather, ang
setup(132, 112, 64, 88, {'fe':['#0b0e1e','#161c36','#26304f','#3c4a70','#5d6f98'],'st':['#141a30','#222c4a','#374668','#566a90','#8398b8'],'el':['#2a5f9c','#3f9be0','#8fe0ff','#eaffff'],'bk':['#5a3a1a','#a06a24','#e0a83c','#ffe08a'],'wh':['#5b6a88','#8fa2be','#c6d4e4','#f2f8ff']}, outline=(8, 9, 20), yaw=0, pitch=0, rim=(), z=.70)
BASE = 17.0
def wing2(sh, el, wr, sd, ln, dark, a0, a1, n1=7, n2=5):      # (안쪽 마디, 바깥 마디): 바깥은 팔꿈치 둘레 좌표
    sh, el, wr = [np.array((*p, 0), float) for p in (sh, el, wr)]; I, O = [], []; cv = lambda q, a, l, i: feather(q + V(0, 0, .5), ang(a), l, 1.7, 'st', (2 if i % 2 else 3) - dark)
    for i in range(n1): t = i / (n1 - 1); a = a0 + (a1 - a0) * t; O.append(feather(wr + (el - wr) * t * .45 + V(0, 0, -.9 + .22 * (i % 2)) - el, ang(a), ln * (1 - .38 * t * t) * (1 if i else .86), 1.75, 'fe', (1 if i % 2 else 2) - dark, 'el', bend=.10 * sd))
    for i in range(n2): t = (i + .6) / n2; a = a1 + .15 + .5 * t; I.append(feather(el + (sh - el) * t + V(0, 0, -.9 + .22 * (i % 2)) - sh, ang(a), ln * (.60 - .12 * t), 1.8, 'fe', (1 if i % 2 else 2) - dark, None, bend=.08 * sd))
    for i in range(9):
        t = i / 8; a = a0 + .35 + (a1 + .35 - a0) * t; l = ln * (.40 - .08 * t)
        if t < .5: O.append(cv(wr + (el - wr) * t * 2 - el, a, l, i))
        else: I.append(cv(el + (sh - el) * (t * 2 - 1) - sh, a, l, i))
    z0 = V(0, 0, 0); c = lambda x, y, z: x > -99
    I.append((cap(z0, el - sh, 2.4, 1.7), 'st', ink((c, 3 - dark, None)))); O.append((cap(z0, wr - el, 1.7, 1.0), 'st', ink((c, 3 - dark, None)))); return I, O
NI, NO = wing2((2, 3.5), (-6, 16), (-15, 25), 1, 25, 0, 2.05, 3.95); WI, WO = wing2((0, 4), (4, 17), (12, 27), -1, 20, 1, 1.35, .15, n2=4)
def shapes():
    v="A"; p=[]; G=None; up=V(0,0,0)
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
    return p
SH = shapes(); TS, BS, MS, HS, LF, LN = [q[0] for q in SH]
sub = lambda S_, c: [(lambda p, f=f: f(p + c), m, (lambda p, tn, mi, g=g: g(p + c, tn, mi))) for f, m, g in [(*x, None) if len(x) == 2 else x for x in S_]]
HC = V(9, 10.5, 0); 
TREE = dict(B=(None, V(0, 0, 0)), W=('B', V(0, 4, -5)), w=('W', V(4, 13, 0)), T=('B', V(-9, -5, 0)), H=('B', HC), C=('B', V(-1, -5, 0)), N=('B', V(2, 3.5, 6)), M=('N', V(-8, 12.5, 0)))
_z = (0,) * 6
def q(**k): return {**{n: tuple(k.get(n, ())) + (0,) * (6 - len(k.get(n, ()))) for n in TREE}, 'gd': 0, 'zap': 0, 'mo': 0, **{a: b for a, b in k.items() if a not in TREE}}
def joints(P):
    J = {}
    for n, (u, a) in TREE.items():
        x = P[n]; o0, Q0 = J[u] if u else (V(0, BASE, 0), np.eye(3)); J[n] = (o0 + Q0 @ (a + V(x[0], x[1], x[5])), Q0 @ rz(x[2]) @ ry(x[3]) @ rx(x[4]))
    return J
def build(P):
    J = joints(P); z = P['zap']; EL = L.MATS.index('el')
    def zp(S_): return [(f, m, (lambda p, tn, mi, g=g: (lambda t, i: (np.where(i == EL, np.clip(t + z, 0, 3), t), i))(*g(p, tn, mi)))) for f, m, g in S_] if z else S_
    at_ = lambda S_, n, r, Q=None, o=None: (S_, J[n][0] + (J[n][1] @ o if o is not None else 0), J[n][1] @ Q if Q is not None else J[n][1], r)
    mo = [(lock([(16.0 - HC[0], 13.0 - HC[1], 0), (18.6 - HC[0], 11.0 - HC[1], 0), (20.4 - HC[0], 9.4 - HC[1], 0)], 1.5, .4), 'bk', ink((lambda x, y, z: x > -99, 1, None)))] if P['mo'] else []
    p = [at_(zp(WI), 'W', 34, ry(-.25)), at_(zp(WO), 'w', 34, ry(-.25)), at_(zp(TS), 'T', 44), at_(BS, 'B', 24), at_(MS_, 'H', 24), at_(zp(HS_) + mo, 'H', 34), at_(LF, 'C', 16, None, V(3.4, .4, -2.4)), at_(LN, 'C', 16, None, V(0, 0, 2.4)), at_(zp(NI), 'N', 36, ry(.15)), at_(zp(NO), 'M', 42, ry(.15))]
    return ([(lambda f: f)(x) for x in ground2(p)] if P['gd'] else p), J
def ground2(parts):
    out = []
    for S_, o, Q, r in parts: out.append(([(lambda p, f=x[0], o=o, Q=Q: np.maximum(f(p), -(o[1] + p @ Q[1]) - .3), *x[1:]) for x in S_], o, Q, r))
    return out
MS_ = sub(MS, HC); HS_ = [(f, m, g if g else None) for f, m, g in sub(HS, HC)]
def tip(P): o, Q = joints(P)['H']; return o + Q @ (V(22, 12, 0) - HC)
def render(P):
    parts, J = build(P); im, part = L.down(*L.march(parts)); o, Q = J['H']
    if Q[2, 2] > .35: stamp(im, part, {5}, o + Q @ (V(15.2, 15.8, 3.4) - HC), [(0, 0, '#ffffff'), (-1, 0, '#8fe0ff'), (-1, -1, '#8fe0ff'), (1, 0, '#3f9be0')] if P['zap'] >= 0 else [(0, 0, '#141a30'), (-1, 0, '#141a30')], True)
    return im
A, beat = {}, {}
def go(n, wind, hit, back=1):
    A[n] = seq(q(**wing(.15)), *wind, *hit, (q(**wing(.1)), back))[1:]; beat[n] = sum(1 + (w[1] if isinstance(w, tuple) else 0) for w in wind)
# f: 날개 높이 (0 = 원래 그림처럼 활짝 위 · 1 = 아래로 끝까지) · sw: 뒤로 젖힌 몫 · bend: 바깥 마디가 늦는 몫
def wing(f, sw=0., bend=0., o=0.):
    a = f * 2.05; return dict(N=(0, 0, sw, 0, a, 0), M=(0, 0, sw * .15, 0, bend, 0), W=(0, 0, o, 0, -a * .92, 0), w=(0, 0, 0, 0, -bend, 0))
def frames():
    sn = lambda i, n, o=0: sin((i / n + o) * TAU)
    F = [0, .12, .42, .8, 1.0, .82, .5, .16]; BD = [.0, -.25, -.55, -.5, .1, .4, .5, .3]; UP = [0, .8, 2.2, 3.4, 3.4, 2.2, .8, 0]
    fl = lambda i, amp=1., **k: q(**wing(F[i % 8] * amp, 0, BD[i % 8]), **k)
    A['idle'] = [fl(i, .9, B=(0, UP[i], .02 * sn(i, 8)), H=(0, .4 * sn(i, 8, .3), -.04 * sn(i, 8)), T=(0, 0, .16 * sn(i, 8, .2)), C=(0, 0, .12 * sn(i, 8, .4))) for i in range(8)]
    A['run'] = [fl(i, 1., B=(0, UP[i] * .8, -.22 + .03 * sn(i, 8)), H=(.8, .4 * sn(i, 8, .3), .16), T=(0, 0, .2 + .16 * sn(i, 8, .2)), C=(-1, 1, .5)) for i in range(8)]
    gl = lambda i: q(B=(0, .5 * sn(i, 4), -.42), H=(2, -.5, .34), T=(0, 0, .3 + .1 * sn(i, 4)), C=(-2, 2, .9), **wing(.05 + .05 * (i % 2), .62, .1 * sn(i, 4), .5), zap=i % 2)
    coil = q(B=(-4, -2, .32), H=(-2, -1, -.2), T=(0, 0, -.3), C=(1, 1, .3), **wing(.0, -.12, -.2)); coil2 = q(B=(-6, -3, .40), H=(-3, -1.4, -.26), T=(0, 0, -.45), C=(2, 1, .4), **wing(0, -.2, -.3), zap=1)
    go('dash', [coil, (coil2, 1)], [gl(i) for i in range(4)], 0); A['dash'] = A['dash'][:beat['dash'] + 4]
    A['dash3'] = [coil2, *[gl(i) for i in range(4)]]; beat['dash3'] = 1; A['glide'] = [gl(i) for i in range(4)]
    go('fan', [coil, (q(B=(-3, 1, .46), H=(-2, 0, -.3), T=(0, 0, -.5), C=(1, 0, .2), **wing(-.06, -.3, .3)), 1)], [q(B=(3, 3, .1), H=(2, 0, .1), T=(0, 0, .3), **wing(.62, -.3, -.7), zap=1), q(B=(3, 2, -.04), H=(2, 0, .1), T=(0, 0, .3), **wing(1.0, -.35, .3)), q(B=(1, 1, 0), **wing(.7, -.15, .4))])
    go('rain', [q(B=(0, -1, .3), H=(-1, 0, .2), **wing(.7, 0, .3)), q(B=(0, 3, .5), H=(-1, 1, .3), T=(0, 0, -.4), **wing(.3, 0, .4))], [q(B=(0, 6, .62), H=(-1, 1, .4), T=(0, 0, -.6), C=(0, 0, -.3), **wing(-.05, -.35, .3), zap=1), q(B=(0, 5, .6), H=(-1, 1, .42), T=(0, 0, -.5), C=(0, 0, -.2), **wing(.05, -.35, .0), zap=1), q(B=(0, 3, .3), H=(0, 0, .2), **wing(.3, -.1, -.4))])
    go('twister', [q(B=(-1, 1, .2), **wing(.0, -.1, .2)), q(B=(1, 2, -.1), H=(1, 0, .1), **wing(.9, 0, -.4), T=(0, 0, .4)), q(B=(-1, 3, .24), **wing(.05, -.15, .4), T=(0, 0, -.4))], [q(B=(2, 3, -.18), H=(2, 0, .2), T=(0, 0, .6), **wing(1.0, -.1, -.4), zap=1), q(B=(2, 2, -.1), H=(1, 0, .1), T=(0, 0, .3), **wing(.9, 0, .3))])
    go('gust', [q(B=(-3, 1, .4), H=(-2, 0, -.2), T=(0, 0, -.4), C=(2, 0, .3), **wing(.0, -.2, .3)), (q(B=(-5, 2, .56), H=(-3, 0, -.34), T=(0, 0, -.6), C=(3, 0, .5), **wing(-.08, -.42, .35)), 1)], [q(B=(4, 3, .26), H=(1, 0, 0), T=(0, 0, .5), C=(3, 0, .5), **wing(.55, -.55, -.8), zap=1), q(B=(5, 2, .14), H=(1, 0, 0), T=(0, 0, .5), C=(2, 0, .3), **wing(.95, -.6, .2)), q(B=(2, 1, .3), H=(0, 0, -.1), **wing(.1, -.4, .5)), q(B=(4, 2, .12), T=(0, 0, .4), **wing(.9, -.5, -.3))])
    go('bolt', [q(B=(0, -1, .1), H=(0, -1, -.2), **wing(.5, 0, .3)), q(B=(0, 2, .5), H=(-2, 1, .5), T=(0, 0, -.3), **wing(.0, -.25, .3), zap=1)], [q(B=(0, 4, .58), H=(-2, 2, .62), T=(0, 0, -.4), C=(0, 0, -.2), **wing(-.05, -.35, .2), zap=1, mo=1), q(B=(0, 3, .54), H=(-2, 1.4, .54), T=(0, 0, -.4), **wing(.08, -.3, -.2), mo=1), q(B=(0, 4, .58), H=(-2, 2, .62), T=(0, 0, -.4), **wing(-.05, -.35, .2), zap=1), q(B=(0, 2, .3), H=(-1, .6, .3), **wing(.3, -.1, -.3))])
    dv = lambda k: q(B=(2, 0, -1.02), H=(1, 0, .1), T=(0, 0, .2 * k), C=(0, 2, .5), **wing(.03, .75, 0, .8), zap=1)
    A['dive'] = [q(B=(0, -4, .1), H=(0, -1, -.1), C=(0, 0, 0), **wing(.0, 0, .2)), q(B=(0, 4, .5), H=(0, 0, .2), T=(0, 0, -.3), **wing(.95, 0, -.4)), q(B=(0, 5, .4), H=(0, -1, -.4), T=(0, 0, -.2), **wing(.0, -.2, .3)), q(B=(0, 5, .3), H=(1, -1.6, -.6), **wing(.6, 0, -.5)), q(B=(1, 4, .1), H=(1, -2, -.6), **wing(.0, .2, .2)), dv(1), dv(-1), q(gd=1, B=(1, -5, -.1), H=(2, -2, -.2), T=(0, 2, .3), C=(-1, 3, .6), **wing(.52, -.1, -.3)), q(B=(0, -2, .1), H=(1, -1, -.1), **wing(.8, 0, .2)), q(B=(0, 0, .1), **wing(.2, 0, .4))]
    go('trap', [q(B=(-2, 0, .2), T=(0, 0, -.4), H=(-1, 0, .1), **wing(.1, 0, .3)), (q(B=(-3, 3, .3), T=(0, 0, -.8), H=(0, 0, -.3), C=(1, 0, .4), **wing(.0, -.1, .3)), 1)], [q(B=(2, 5, -.5), T=(0, 0, 1.0), H=(1, 0, .4), C=(0, 0, -.4), **wing(.7, 0, -.5), zap=1), q(B=(1, 3, -.3), T=(0, 0, .8), H=(1, 0, .2), **wing(.9, 0, .3))])
    go('ring', [q(B=(0, -2, .0), H=(-1, -1.4, -.4), T=(0, 0, -.2), **wing(.85, .2, .5)), (q(B=(0, -3, -.06), H=(-3, -2, -.6), T=(0, 0, -.3), C=(0, 2, .3), **wing(1.02, .3, .5), zap=1), 1)], [q(B=(0, 5, .3), H=(0, 1, .2), T=(0, 0, .4), C=(0, 0, -.3), **wing(.35, -.35, .6), zap=1), q(B=(0, 5, .34), H=(0, 1, .24), T=(0, 0, .2), **wing(-.05, -.4, .2), zap=1), q(B=(0, 2, .16), **wing(.25, -.1, -.4))])
    go('screech', [q(B=(-2, -1, .26), H=(-3, -.6, -.3), **wing(.3, 0, .3)), q(B=(-4, 0, .42), H=(-4, -.6, -.42), T=(0, 0, -.4), **wing(.08, -.2, .2)), (q(B=(-5, 1, .5), H=(-5, -.4, -.46), T=(0, 0, -.5), **wing(.0, -.3, .2), zap=1), 1)], [q(B=(3, 1, .0), H=(4, 0, .10), T=(0, 0, .3), **wing(.12, .1, -.2), zap=1, mo=1), q(B=(3, 1.4, .02), H=(3.4, .5, .16), T=(0, 0, .3), **wing(.05, .05, .1), mo=1), q(B=(3, 1, .0), H=(4, 0, .10), T=(0, 0, .3), **wing(.12, .1, -.2), zap=1, mo=1), q(B=(1, 0, .06), H=(1, 0, .05), **wing(.3, 0, -.3))])
    ch = lambda i: q(B=(0, 2 + .6 * (i % 2), .22), H=(0, 1, .2 - .1 * (i % 2)), T=(0, 0, .5 * (i % 2) - .25), C=(1, 0, .3), **wing(.2 + .16 * (i % 2), -.25, .25 - .5 * (i % 2)), zap=1)
    go('chain', [q(B=(-1, 0, .16), **wing(.5, 0, .2)), ch(0), ch(1), ch(0), ch(1)], [q(B=(2, 3, -.05), H=(2, -1, -.1), T=(0, 0, .4), C=(2, -1, .5), **wing(.95, -.2, -.3), zap=1), q(B=(1, 2, 0), H=(1, 0, 0), **wing(.7, 0, .3))])
    spn = lambda i: q(B=(0, 1.2 * i, .1, i * TAU / 6), **wing(.24, .1, .1), zap=i % 2)
    go('eye', [q(B=(0, -2, 0), H=(-1, -1, -.3), **wing(.9, .2, .4)), *[spn(i) for i in range(1, 7)]], [q(B=(0, 8, .4), H=(-1, 1, .4), T=(0, 0, -.4), **wing(-.05, -.35, .3), zap=1, mo=1), q(B=(0, 7, .4), H=(-1, 1, .36), T=(0, 0, -.3), **wing(.1, -.3, -.2), zap=1), q(B=(0, 4, .2), **wing(.5, 0, -.4))])
    A['hit'] = [q(B=(-3, 1, .5), H=(-3, 0, .5), T=(0, 0, -.5), C=(1, 0, .4), **wing(.35, -.2, .5), mo=1), *[q(B=(0, -3 + .6 * k, .1), H=(1, -2 + .4 * k, -.6 + .08 * k), C=(0, 1, 0), **wing(.45 + .08 * k, .1, .3)) for k in (0, 1, 2, 1)]]
    A['death'] = [q(B=(-3, 3, .7), H=(-3, 1, .6), T=(0, 0, -.6), **wing(.2, -.3, .5), mo=1), q(B=(-1, 0, .3), H=(0, -1, -.3), T=(0, 0, .3), **wing(.0, .3, -.4)), q(gd=1, B=(1, -8, -.4), H=(2, -1, -.2), T=(0, 1, .5), C=(-1, 4, .9), **wing(.12, .5, .2)), *[q(gd=1, B=(1, -10.5 - .5 * k, -.5), H=(3, -1.5 - .3 * k, .22), T=(0, 1, .5), C=(-1, 5, .9), **wing(.32 + .05 * k, .62, .25), zap=-k) for k in (0, 1, 2)]]
    return A
A = frames()
class M: pass
M.beat = beat
if __name__ == '__main__': main(render, A, 'stormBird3', 'u_stormBird3', tip=tip)
