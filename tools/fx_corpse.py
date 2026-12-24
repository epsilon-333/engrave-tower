"""시체골렘이 부리는 것들 (render/corpsefx.js · 2026-12-24): 늘어난 왼팔의 손 hnd(16방향 × 편 손 · 쥔 손) · 던지는 시체 bod(빙글 여덟) · 터져 나온 살덩이 chk(셋 × 넷) · 기어 돌아오는 살덩이 crw(넷)
  · 뒤집혀 솟는 무덤 흙과 뼈 erp(넷) · 떨어져 나온 머리 hed(기울기 다섯 × 벌린 입 · 다문 입) — 몸(tools/boss_corpse.py)과 같은 살 · 같은 실밥
python3 tools/fx_corpse.py [보기.png 이름,이름]"""
from fx_sea import *
from boss_moves import flesh, loc
PAL = {'fl': ['#38283f', '#66496a', '#957690', '#bf9fae', '#e0c8ca'], 'ol': ['#2c2f34', '#50565a', '#7c8478', '#a8ab96', '#cfccb4'], 'rw': ['#3c1420', '#6c2430', '#9c3f42', '#c46a5c', '#e29a80'],
       'bn': ['#40343c', '#85746e', '#c2b09c', '#e8dcc2', '#fffaea'], 'cl': ['#1a1620', '#2c2530', '#443844', '#60505a', '#80706e'], 'ir': ['#1a1a22', '#34343f', '#585a68', '#8a8c98', '#c0c4cc'], 'th': ['#1c1018', '#1c1018', '#cdb894', '#cdb894', '#ffffff'],
       'dr': ['#1a1518', '#30282a', '#4a3e3c', '#6a5a50', '#90806c'], 'hr': ['#141018', '#241c26', '#3a2e38', '#54444c', '#766468']}
def S_(*a, **k): setup(*a, PAL, outline=(18, 11, 20), **{'yaw': 0, 'pitch': 0, 'z': 1.0, 'rim': ('fl', 'ol', 'bn', 'dr'), **k})
def hnd(P):      # 오른쪽으로 뻗은 손 → a 만큼 돌린다 · cu 0 편 손 1 쥔 손 (왼손 색: 푸르죽죽한 살)
    a, cu = P['a'], P['cu']; S_(52, 52, 26, 26); s = 1.35; Q = rz(-a) @ rz(-pi / 2); F = [(cap((0, -9, 0), (0, 1.4, 0), 5.0, 4.9), 'fl', 2), (ell((0, 2.6 * s, 0), (4.8 * s, 3.9 * s, 3.0 * s)), 'ol', 9)]
    for i in range(4):
        x = (i - 1.5) * 2.9 * s; sp = (1 - cu) * .22 * (i - 1.5); a1 = V(x, 4.8 * s, 1.2 * s); a2 = a1 + V(x * .16 * (1 - cu) + sp * 3, (4.1 - 1.7 * cu) * s, (.4 + 1.9 * cu) * s); a3 = a2 + V(x * .1 * (1 - cu) + sp * 3, (3.5 - 5.8 * cu) * s, (1.4 + 1.2 * cu) * s); F.append((lock([a1, a2, a3], 1.75 * s, (1.1 + .5 * cu) * s), 'ol', 9))
        if cu < .5: F.append((lock([a3, a3 + V(sp * 2, 1.9 * s, .7 * s)], 1.0 * s, .35 * s), 'bn', 8))   # 손톱
    F.append((lock([V(-3.8 * s, 1.4 * s, 1.6), V(-(5.8 - 1.4 * cu) * s, 4.2 * s, 2.8 * s), V(-(5.6 - 4.4 * cu) * s, 6.8 * s, (3.4 + 1.4 * cu) * s)], 1.85 * s, 1.2 * s), 'ol', 9))
    return shot([([flesh(F, .9, wd=2.0, sm_=.5, nost=('bn',))], Q @ V(0, -5.5, 0), Q, 40)])
def bod(P):      # 축 늘어진 시체: 머리 · 몸통 · 팔다리가 늦게 따라 돈다
    a = P['a']; S_(56, 56, 28, 28); Q = rz(-a); d = P['i'] * 1.3; k = lambda q: .35 * sin(d + q)
    F = [(ell((0, 1.5, 0), (5.2, 7.2, 4.0)), 'cl', 0), (ell((0, -4.6, 0), (4.6, 4.0, 3.8)), 'cl', 0), (ell((.6, 10.8, .6), (3.7, 4.0, 3.7)), 'ol', 1), (cap((0, 6, 0), (.4, 9, .2), 2.2, 2.0), 'ol', 1)]
    for sx in (-1, 1):
        s0 = V(sx * 4.6, 5.6, 0); e = s0 + rz(-sx * (1.75 + k(sx))) @ V(0, 6.0, 1.2); h = e + rz(-sx * (1.15 + k(sx + 1)) - k(2)) @ V(0, 6.4, 1.0); F += [(cap(tuple(s0), tuple(e), 2.1, 1.7), 'cl' if sx > 0 else 'ol', 2), (cap(tuple(e), tuple(h), 1.7, 1.4), 'ol', 1), (ell(tuple(h), (1.9, 1.9, 1.7)), 'ol', 1)]
        p0 = V(sx * 2.5, -7, 0); n = p0 + rz(sx * (.42 + .6 * k(sx + 3))) @ V(0, -7.0, 1.4); f = n + rz(sx * .1 - .35 + k(sx + 4)) @ V(0, -6.6, -1.4); F += [(cap(tuple(p0), tuple(n), 2.7, 2.1), 'cl', 0), (cap(tuple(n), tuple(f), 2.0, 1.6), 'ol' if sx > 0 else 'cl', 1), (ell(tuple(f + V(.8, -.4, .8)), (2.2, 1.5, 1.9)), 'ol', 1)]
    ex = ((lambda x, y, z: (z > 1.5) & (np.hypot(np.abs(x - .8) - 1.5, y - 10.8) < 1.0), 0, 'th'), (lambda x, y, z: (z > 1) & near(y, 8.7, .5) & (np.abs(x - .6) < 1.9), 0, 'th'), (lambda x, y, z: (y > 12.4) | ((y > 10) & (z < -.6)), 1, 'hr'), (lambda x, y, z: (z > 1) & (np.hypot((x + 1.6) * .9, y - 1.2) < 2.3), 1, 'rw'), (lambda x, y, z: (z > 1) & (np.hypot((x + 1.6) * .9, y - 1.2) < 2.3) & (np.sin(y * 2.7) > .2), 3, 'bn'))
    return shot([([flesh(F, 1.2, ex, wd=1.4, sm_=.4)], V(0, -.5, 0), Q, 40)])
def lumpF(k, s=1.0):   # 살덩이 하나: 살 · 붉은 단면 · 박힌 뼈
    return [([(ell((0, 0, 0), (6.2 * s, 4.8 * s, 5 * s)), 'fl', 0), (ell((3.2 * s, -1.2 * s, 1), (3.8 * s, 3.4 * s, 4 * s)), 'rw', 1), (cap((-3 * s, 2 * s, 1), (-7.6 * s, 5.4 * s, 1.6), 1.3 * s, 1.0 * s), 'bn', 8)]), ([(ell((0, 0, 0), (4.6 * s, 6.0 * s, 4.4 * s)), 'ol', 0), (ell((0, 3.8 * s, 1), (3.4 * s, 2.6 * s, 3.4 * s)), 'rw', 1), (ell((1.6 * s, -4.4 * s, 0), (3.4 * s, 2.4 * s, 3 * s)), 'fl', 2)]), ([(ell((-2 * s, 0, 0), (4.6 * s, 4.2 * s, 4.2 * s)), 'rw', 1), (ell((2.6 * s, 1.2 * s, 0), (4.4 * s, 4.8 * s, 4.2 * s)), 'fl', 0), (cap((4 * s, -2 * s, 1), (8 * s, -4.6 * s, 1.4), 1.2 * s, .9 * s), 'bn', 8), (cap((2 * s, -3 * s, 1), (4.4 * s, -7 * s, 1.4), 1.2 * s, .9 * s), 'bn', 8)])][k]
def chk(P): S_(28, 28, 14, 14); return shot([([flesh(lumpF(P['k']), 1.4, wd=1.3, sm_=.4, nost=('bn',))], O0, rz(-P['a']), 24)])
def crw(P):      # 기어가는 살덩이: 힘줄 두 가닥으로 땅을 짚고 몸을 끌어당긴다 (오른쪽을 본다)
    t = P['t']; S_(40, 28, 20, 23, pitch=.2); q = sin(t); F = [(ell((-1.5 - q, 4.2 + .5 * q, 0), (6.6 + .9 * q, 4.2 - .5 * q, 4.8)), 'fl', 0), (ell((-5.4 - q, 3.4, .6), (3.6, 3.0, 3.8)), 'rw', 1), (ell((2.8 - q * .4, 5.0, 1), (3.4, 3.0, 3.2)), 'ol', 2)]
    for sz, ph in ((2.4, 0), (-2.4, pi)):
        r = sin(t + ph); F.append((lock([(3, 4.4, sz), (8 + 2 * r, 5.6 + 1.6 * r, sz * 1.3), (12 + 3 * r, .8, sz * 1.5)], 1.5, .8), 'rw', 3))
    return shot([([flesh(F, 1.3, ((lambda x, y, z: (z > 1.5) & (np.hypot(x - 3.4, y - 6.0) < .9), 4, 'th'),), wd=1.3, sm_=.4)], O0, G0, 30)])
def erp(P):      # 뒤집혀 솟는 무덤 흙: 기울어 선 흙판 · 박힌 갈비뼈 · 해골 손
    k = P['k']; S_(52, 52, 26, 46, pitch=.2); g = np.random.RandomState(k * 7 + 3); p = []
    for i, (x, h, w) in enumerate((((-9, 17, 7), (1, 27, 8), (10, 14, 6)), ((-10, 13, 6), (-1, 22, 8), (8, 25, 7)), ((-8, 24, 7), (3, 18, 8), (12, 12, 5)), ((-11, 19, 6), (0, 15, 8), (9, 21, 7)))[k]):
        t = -x * .035 + g.uniform(-.12, .12); f = rock((0, h * .42, 0), (w, h * .56, 5.4), .66, k * 5 + i); p.append(([(f, 'dr', ink((lambda x, y, z, h=h: y > h * .72, '+1', None), (lambda x, y, z: np.sin(x * 1.1 + np.sin(y * .7) * 1.6) > .72, '-1', None), (lambda x, y, z, h=h: near(np.sin(y * .62 + x * .2), .95, .08), '-1', None)))], V(x, -3, -abs(x) * .16 + (2 if i != 1 else -1)), rz(t), 24))
    rib = lambda x, y, r, s: lock([(x, y, 5), (x + s * r * .7, y + r * .7, 6), (x + s * r * .5, y + r * 1.7, 5.4)], 1.7, .7)
    B = [[rib(-3, 12, 6, -1), rib(4, 15, 7, 1)], [rib(3, 14, 7, 1), rib(-6, 6, 5, -1), rib(8, 10, 5, 1)], [rib(-6, 13, 7, -1), rib(1, 9, 6, 1)], [rib(8, 11, 6, 1), rib(-9, 10, 6, -1)]][k]; p.append(([(f, 'bn', ink((lambda x, y, z: x < -99, 0, None))) for f in B], O0, G0, 34))
    if k in (1, 3):    # 흙 속에서 뻗은 해골 손
        o = V(-3 if k == 1 else 1, 14 if k == 1 else 12, 6); H = [(cap((0, -8, 0), (0, 2, 0), 1.5, 1.3), 'bn')] + [(lock([(0, 2, 0), ((i - 1.5) * 1.7, 5, .6), ((i - 1.5) * 2.4, 8.4, 1.4)], 1.0, .7), 'bn') for i in range(4)]; p.append((H, o, rz(.18 if k == 1 else -.2), 14))
    return shot(p)
def hed(P):      # 등뼈를 끌고 날아오는 머리 (오른쪽을 본다): 벗겨진 두개골 · 덜렁이는 턱 · 노란 눈
    a, jaw = P['a'], 2.8 * P['o']; k = 1.12; S_(60, 54, 34, 26, yaw=0); Q = rz(-a) @ ry(1.05); p = []
    Hd = [(ell((0, 1.0 * k, -.6), (5.6 * k, 5.2 * k, 5.8 * k)), 'fl', 0), (ell((-2.9 * k, -.9 * k, 3.5 * k), (2.9 * k, 1.7 * k, 2.2 * k)), 'fl', 0), (ell((2.9 * k, -.9 * k, 3.5 * k), (2.9 * k, 1.7 * k, 2.2 * k)), 'ol', 1), (ell((0, -4.0 * k, 3.0 * k), (3.7 * k, 2.4 * k, 3.0 * k)), 'fl', 0), (ell((3.4 * k, -3.4 * k, 1.4), (2.4 * k, 2.6 * k, 3 * k)), 'ol', 1)]
    sk = lambda x, y, z: (np.hypot(x + 2.2, y - 4.3) < 3.4 + np.sin(np.arctan2(y - 4.3, x + 2.2) * 5) * .6) & (y > .9)
    p.append(([flesh(Hd, 1.4, ((sk, 3, 'bn'), (lambda x, y, z: (z > 2) & (np.hypot(np.abs(x) - 2.7, (y + 2.8) * 1.05) < 2.0), 0, 'th'), (lambda x, y, z: (z > 3) & (y < -6.0) & (np.abs(x) < 3.4), 3, 'bn'), (lambda x, y, z: (z > 3) & (y < -6.0) & (np.abs(x) < 3.4) & (np.sin(x * 2.9) > .5), 0, 'th')), wd=1.4, sm_=.4)], O0, Q, 18))
    if jaw: p.append(([(ell((0, -6.5, 2.6), (3.2, 2.4 + jaw * .4, 3.0)), 'rw', ink((lambda x, y, z: x > -99, 0, None)))], O0, Q, 14))
    p.append(([(box((0, -8.3 - jaw, 3.4), (4.3, 1.9, 3.5), 1.1, .2), 'fl', ink((lambda x, y, z: (y > -7.8 - jaw) & (z > 4.4), 3, 'bn'), (lambda x, y, z: (y > -7.8 - jaw) & (z > 4.4) & (np.sin(x * 2.9 + 1) > .5), 0, 'th')))], O0, Q, 18))
    B = rz(-a)
    for i in range(6): r = 2.5 - i * .27; p.append(([(ell((0, 0, 0), (r * .8, r, r)), 'bn', ink((lambda x, y, z: x < -.3, 1, None)))], B @ V(-7.5 - i * 3.3, -2.6 - 1.6 * sin(i * .9 + jaw), -1), B, 5))
    im = shot(p, [(Q @ V(-2.9, -2.6, 6.4), [(0, 0, '#fff2a0'), (1, 0, '#ffb030'), (0, 1, '#ffb030')]), (Q @ V(3.0, -2.6, 6.4), [(0, 0, '#fff2a0'), (0, 1, '#ffb030')])]); return im
D16 = [i / 16 * TAU for i in range(16)]
SETS = {'hnd': (hnd, [dict(a=a, cu=c) for c in (0, 1) for a in D16]), 'bod': (bod, [dict(a=i / 8 * TAU, i=i) for i in range(8)]), 'chk': (chk, [dict(k=k, a=i / 4 * TAU) for k in range(3) for i in range(4)]), 'crw': (crw, [dict(t=i / 4 * TAU) for i in range(4)]), 'erp': (erp, [dict(k=k) for k in range(4)]), 'hed': (hed, [dict(a=a, o=o) for o in (1, 0) for a in (-1.1, -.55, 0, .55, 1.1)])}
if __name__ == '__main__': run(SETS, 'fxcorpse', 'cg')
