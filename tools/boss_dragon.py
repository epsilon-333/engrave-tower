"""75층 해룡 (foreman · 2026-12-22 사용자: 「동양 용처럼 생겼는데 바닥으로 들어가서 딴 데서 나오는」) — 기본 모습은 boss_deep.b75 · 바닥에서 솟은 긴 몸이 기술마다 제 동작
python3 tools/boss_dragon.py [보기.png]   (줄마다 한 장: 스크래치 rows.py)"""
import json, os, sys
from boss_deep import *
from boss_puff import main
W_, H_, CX_, FT_ = 176, 132, 84, 112
PAL = {'sk': ['#0c1a2c', '#14394a', '#1f6068', '#3c8c84', '#86c4a0'], 'bl': ['#4a3c40', '#7c6458', '#b09470', '#dcc496', '#f8ecc4'], 'fn': ['#380f2c', '#6c1c38', '#a83444', '#dc6450', '#f8a870'], 'co': ['#54382c', '#8c6240', '#c49858', '#ecd08c', '#fff4cc'], 'gl': ['#1c7c94', '#3cd0d0', '#a4fff0', '#ffffff', '#ffffff'], 'mo': ['#1c0816', '#4c1024', '#8c2434', '#c84c4c', '#f08c78']}
def tag(R_, **k): return k
def render(P):
    setup(W_, H_, CX_, FT_, PAL, outline=(8, 9, 20), yaw=0, pitch=0, rim=('sk', 'fn'), z=.80)
    t, dn, ex = P['t'], P['dn'], P['x']; p = []; cut = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -(q[:, 1] - 0)), *x[1:]) for x in S_]
    def body(rows, side=1, n=30, sc=2.0):
        rows = [(a, b - dn, *c) for a, b, *c in rows]; F = loft(rows, n); g = lambda q: F(q)
        return (F, 'sk', lm(F, (lambda t_, v, x, y, z: (v * side > -.28) & (np.sin(t_ * n * sc) * np.cos(v * 7 + np.floor(t_ * n * sc / pi) * 1.6) > .55), '-1', None), (lambda t_, v, x, y, z: v * side > .74, '-1', None), (lambda t_, v, x, y, z: v * side < -.30, '+1', 'bl'), (lambda t_, v, x, y, z: (v * side < -.30) & (np.sin(t_ * n * 2.5) > .62), 0, 'bl'), (lambda t_, v, x, y, z: near(v * side + .30, 0, .07), 0, 'sk')))
    er = P['er']      # 비늘 · 지느러미 세우기
    def fins(Q, h, w=2.4, m='fn', side=1):
        o = []; h = h * (1 + .5 * er)
        for i in range(1, len(Q) - 1):
            a = V(Q[i][0], Q[i][1] - dn, 0); d = V(*Q[i + 1][:2], 0) - V(*Q[i - 1][:2], 0); d /= np.linalg.norm(d) + 1e-6; nn = V(-d[1], d[0], 0) * side; hh = h * (1.0 if i % 2 else .72); fl = 1.6 * sin(t + i * .9)
            o.append((lock([a - nn * 1.5, a + nn * hh * .55 - d * (1.4 - er), a + nn * hh - d * (4.6 + fl - er * 4)], w, .3), m, ink((lambda x, y, z, i=i: np.sin(x * 1.1 + y * .9 + i) > .6, '-1', None))))
        return o
    a1, a2 = P['l1'] + 1.0 * sin(t + 2), P['l2'] + 1.2 * sin(t + 1); tx = P['tx']
    # 꼬리 · 가운데 고리
    if P['tail']:
        ty = 1.5 * sin(t + 3); p.append((cut([body([(-33 + tx, -6, 0, 3.8, 3.4), (-36 + tx, 4 + a1 * .3, 0, 3.3, 3), (-35 + tx, 12 + a1 + ty * .5, 0, 2.6, 2.4), (-30.6 + tx, 17 + a1 + ty, 0, 1.6, 1.4)], -1, 16)]), O0, G0, 80)); b = V(tx, a1 + ty - dn, 0)
        p.append((cut([(lock([V(-32, 15.6, 1) + b, V(-28 + .4 * i, 18.4 + (i - 1) * 3.0, 1) + b, V(-20.6 - 2.4 * abs(i - 1), 21 + (i - 1) * 6.6 + ty * .6, 1) + b], 2.3, .3), 'fn', ink((lambda x, y, z: np.sin(x * 1.5 - y) > .5, '-1', None))) for i in range(3)]), O0, G0, 80))
    p.append((cut(fins([(-27.5, 5 + a2 * .3), (-26, 11.6 + a2 * .7), (-21.4, 17 + a2), (-14.6, 18.8 + a2), (-7.8, 16.6 + a2), (-3.6, 10.6 + a2 * .7), (-1.6, 3 + a2 * .3)], 6.6)), V(0, 0, -1), G0, 80))
    p.append((cut([body([(-22, -8, 0, 6.2, 5.6), (-21.4, 4 + a2 * .4, 0, 6.4, 5.8), (-14.6, 11.6 + a2, 0, 6.6, 6.0), (-7.4, 4.6 + a2 * .4, 0, 6.2, 5.6), (-6.4, -7, 0, 5.8, 5.2)], 1, 24)]), O0, G0, 80))
    # 목: 밑동(15,-8)에서 머리까지 S자
    hx, hy = P['h'][0] + ex, P['h'][1] + 1.3 * sin(t); ha = P['ha']; s1, s2 = P['s']; HB = rz(ha); bk = V(hx, hy, 0) + HB @ V(-1.6, -.6, 0); q0 = V(15, 4, 0); L_ = bk - q0; nv = V(-L_[1], L_[0], 0) / (np.linalg.norm(L_) + 1e-6)
    N = [(15, -8, 0), (16, 3.6, 0)] + [tuple(q0 + L_ * u + nv * o) for u, o in ((.30, s1), (.58, s1 * .3 + s2), (.82, s2 * .9), (1.0, 0))]
    rr = [(8.2, 7.4), (8.0, 7.2), (7.4, 6.6), (6.6, 6.0), (6.0, 5.6), (5.4, 5.2)]
    sp = [(x, y) for x, y, _ in N]; F_ = [sp[1]] + [((sp[i][0] + sp[i + 1][0]) / 2, (sp[i][1] + sp[i + 1][1]) / 2) if j else sp[i] for i in range(1, 5) for j in (0, 1)] + [sp[5]]
    RB = max(110, hy + 24)
    F_ = [(x + (nrm_(F_, i)[0]) * 5.2, y + (nrm_(F_, i)[1]) * 5.2) for i, (x, y) in enumerate(F_)]
    p.append((cut(fins(F_, 8.6, 3.0)), V(0, 0, -1.5), G0, RB)); p.append((cut([body([(x, y, z, *r) for (x, y, z), r in zip(N, rr)], 1, 34, 2.0)]), O0, G0, RB))
    # 머리
    K = 1.14; H = V(hx, hy - dn, 0); h0 = len(p); hg = P['hg']; mw = 1.6 * sin(t * 1); C2 = lambda S_: S_
    p.append(([(lock([(-1, 3.6 - i * 2.0, 0), (-6.6 - i % 2, 6 - i * 3.2 + mw * .3 + er * 2, 0), (-11.4 + i * .6, 9.6 - i * 4.4 + sin(t + i * .8) * 1.2 + er * 4, 0), (-15.4 + i * 1.7 + (i % 2) * 2, 9.4 - i * 5.0 + sin(t + i * .8 - .7) * 2.2 + er * 6, 0)], 3.2, .3), 'fn', ink((lambda x, y, z, i=i: near(np.sin(x * .7 + y * 1.3 + i), 1, .25), '-1', None), (lambda x, y, z: x > -2.4, '-1', None))) for i in range(6)], H + HB @ V(0, 0, 2), HB, 34))
    for zz, dk in ((-4, 1), (2.6, 0)):
        gk = [(lambda x, y, z: y > 9, 1 + (dk == 0), 'gl')] if hg else [(lambda x, y, z: z < 90, '-2' if dk else '+0', None)]
        p.append(([(lock([(.4, 5.4, 0), (-2.8, 10.6, 0), (-2.0, 15.4, 0), (-6.0, 21, 0)], 1.9, .6), 'co', ink(*gk)), (lock([(-2.5, 11, 0), (-7.4, 13, 0), (-11, 11.8, 0)], 1.4, .5), 'co', ink(*gk)), (lock([(-2.2, 14.6, 0), (2.4, 18.0, 0), (2.6, 21.6, 0)], 1.4, .5), 'co', ink(*gk))], H + HB @ V(dk * 3.4, dk * .6, zz), HB, 34))
    jo = P['jo']; J = HB @ rz(.34 - jo * .62)      # 턱: 0 다묾 · .55 보통 · 1.3 쩍
    p.append(([(puffy([(1, 1), (4, -5 * min(1, jo + .3)), (12 - jo * 2, -6 * jo), (16, 2 - jo), (8, 3)], 2.4, 3), 'mo', ink((lambda x, y, z: (x < 8 + 3 * P['gl']), 1, 'gl'), (lambda x, y, z: (x < 5.4 + 4 * P['gl']), 2, 'gl')))], H, HB, 32))
    if jo > .3: p.append(([(lock([(6, -4.0, 1), (11, -3.6, 1.6), (15.4, -5.2, 1.6), (18, -3.4, 1.6)], 1.5, .7), 'mo', ink((lambda x, y, z: z > -9, 3, None)))], H, J, 32))
    p.append(([(puffy([(-2.4, -.6), (.6, -6.4), (6.4, -10.4), (13.8, -10.6), (17.4, -8.0), (16.2, -6.0), (9.4, -6.4), (4.4, -3.4)], 3.4, 3), 'bl', ink((lambda x, y, z: near(np.sin(x * 1.1), 1, .12), '-1', None))), *[(cone((x, -6.6, 2.4), (x + .7, -6.6 + h, 2.6), 1.15, .25), 'co', ink((lambda x, y, z: z > -9, 4, None))) for x, h in ((15, 3.4), (11.2, 2.4))], *[(lock([(1.4 + i * 3.4, -5.4 - i * 1.7, 1), (.6 + i * 3.0 + mw * .3, -9.6 - i * 1.7, 1), (-1.6 + i * 3.4 - mw, -13.4 - i * 1.0, 1)], 1.9, .3), 'fn') for i in range(3)]], H, J, 36))
    hd = [(-4.6, -2.6), (-5.4, 3.4), (-1.6, 7.6), (4, 9.4), (7.6, 7.4), (12.4, 5.4), (15.6, 7.8), (19.6, 7.4), (21.4, 4.0), (20.4, .8), (15.4, .2), (9.4, 1.2), (4.4, -1.4), (0, -3.6)]
    p.append(([(puffy(hd, 5, 5), 'sk', ink((lambda x, y, z: (y < 2.4) & (x > 6.6), 2, 'bl'), (lambda x, y, z: near(y - 2.6, 0, .5) & (x > 6.6), 0, None), (lambda x, y, z: np.hypot(x - 18.6, y - 5.0) < 1.1, 0, None), (lambda x, y, z: near(y + .55 * x - 7.4, 0, .6) & (x < 5) & (x > -1), '-2', None), (lambda x, y, z: np.hypot((x - 5.6) * .7, y - 4.6) < 1.9, 0, None))), (lock([(9.6, 6.6, 3), (5.4, 8.4, 4), (-.6, 9.2, 3), (-5.4, 12.0, 2)], 1.9, .3), 'fn', ink((lambda x, y, z: x > 6, '+1', None))),
               *[(cone((x, 1.4, 3.2), (x - .5, 1.4 - h, 3.4), 1.25, .25), 'co', ink((lambda x, y, z: z > -9, 4, None))) for x, h in ((18.6, 4.6), (14.4, 2.8), (11, 2.2))]], H, HB, 38))
    w1, w2 = 2.6 * sin(t + .5), 2.6 * sin(t - .6); bl_ = P['bl']      # 수염: 움직임 반대로 끌린다
    p.append(([(lock([(19.4, 4.4, 5), (24.4 - bl_ * 3, 3.6, 5), (26.4 - bl_ * 10, -2.4 + bl_ * 3, 5), (22.6 - bl_ * 14, -8.6 + w1 * .5 + bl_ * 8, 5), (24.6 - bl_ * 24, -14.6 + w1 + bl_ * 14, 5), (29 - bl_ * 36, -17.4 + w2 + bl_ * 18, 5)], 1.0, .5), 'co', ink((lambda x, y, z: z > -9, 3, None))), (lock([(17.6, 7.6, 3), (21.4 - bl_ * 8, 11.6, 3), (26.4 - bl_ * 18, 11.4 + w2 * .5, 3), (29.6 - bl_ * 28, 14.4 + w1, 3)], .95, .5), 'co', ink((lambda x, y, z: z > -9, 2, None)))], H, HB, 54))
    g_ = grow(p[h0:], K); fl = lambda P_: [([(lambda q, f=x[0], T=rot, o=pos: np.maximum(f(q), -(o + q @ T.T)[:, 1]), *x[1:]) for x in S_], pos, rot, rad) for S_, pos, rot, rad in P_]; p[h0:] = fl(g_)
    im, pt = L.down(*L.march(p)); e = H + HB @ V(5.6 * K, 4.9 * K, 6); R_ = lambda dx, dy: (dx, dy)
    if e[1] > 1:
        D_ = [(0, 0, '#ffffff'), (1, 0, '#3cd0d0'), (-1, 0, '#a4fff0'), (0, -1, '#08101c'), (1, -1, '#08101c'), (-1, -1, '#08101c')] if P['eye'] else [(-1, 0, '#08101c'), (0, 1, '#08101c'), (1, 0, '#08101c')]
        stamp(im, pt, {0}, e, D_, True)
    return im
def nrm_(F, i): a, b = F[max(0, i - 1)], F[min(len(F) - 1, i + 1)]; d = (b[0] - a[0], b[1] - a[1]); n = (d[0] ** 2 + d[1] ** 2) ** .5 + 1e-6; return (-d[1] / n, d[0] / n)
def tip(P): return V(P['h'][0] + P['x'], P['h'][1] - P['dn'], 0) + rz(P['ha']) @ V(17, -3, 0)      # 입 끝
BASE = dict(t=0., dn=0., x=0., er=0., l1=0., l2=0., tx=0., tail=1, h=(12, 40), ha=0., s=(-2.5, 5.0), jo=.55, gl=0., hg=0, eye=1, bl=0.)
def frames():
    A, beat = {}, {}
    def q(**k): return {**BASE, **k}
    def go(k, pre, act):
        L_ = []; [L_.extend([f[0]] * f[1]) if isinstance(f, tuple) else L_.append(f) for f in act]; A[k] = [*pre, *L_]; beat[k] = len(pre)
        for i, f in enumerate(A[k]): f = dict(f); f['t'] = i * .8; A[k][i] = f
    A['idle'] = [q(t=i * TAU / 6, h=(12 + .8 * sin(i * TAU / 6), 40), jo=.3 + .12 * sin(i * TAU / 6)) for i in range(6)]
    A['run'] = [q(t=i * TAU / 6, x=2.5 * sin(i * TAU / 6 + 1), h=(17 + 1.5 * sin(i * TAU / 6), 36 + 1.5 * cos(i * TAU / 6)), ha=-.12 + .06 * sin(i * TAU / 6), l1=4 * sin(i * TAU / 6), l2=5 * sin(i * TAU / 6 + 1.8), tx=3 * sin(i * TAU / 6 + 3), jo=.35, bl=.35) for i in range(6)]
    # 물어뜯기: 목을 S로 바짝 움츠렸다 → 온몸으로 미끄러지며 뻗어 문다 → 물고 흔든다
    go('bite', [q(h=(6, 42), ha=.18, s=(-5, 8), jo=.5), q(h=(-6, 38), ha=.34, s=(-9, 13), jo=1.1, er=.5), q(h=(-9, 36), ha=.38, s=(-10, 14), jo=1.4, er=.8)], [q(h=(44, 17), ha=-.32, s=(1, 3), jo=1.4, bl=1, l2=-4, er=.3), q(h=(52, 12), ha=-.34, s=(1, 2), jo=0, bl=.8, l2=-5), q(h=(50, 14), ha=-.15, s=(2, 4), jo=0, bl=.2, l2=-5), q(h=(34, 26), ha=-.1, s=(-1, 4), jo=.3, l2=-2)])
    # 파고들기: 머리를 치켜들고 → 내리꽂으며 몸이 차례로 빨려 들어간다
    go('dive', [q(h=(12, 50), ha=.35, s=(-3, 3), jo=.7), q(h=(24, 44), ha=-.4, s=(-1, 9), jo=.2, bl=.5)], [q(h=(37, 20), ha=-1.25, s=(4, 12), jo=0, bl=1), q(h=(38, 6), ha=-1.5, s=(6, 13), jo=0, bl=1, dn=4), q(h=(36, 4), ha=-1.5, s=(6, 12), jo=0, dn=16, bl=1), q(h=(35, 4), ha=-1.5, s=(6, 12), jo=0, dn=27, bl=1), q(h=(34, 4), ha=-1.5, s=(4, 9), jo=0, dn=40), q(h=(34, 4), ha=-1.5, s=(4, 9), jo=0, dn=70)])
    A['rise'] = [q(h=(15, 34), ha=1.35, s=(0, 0), jo=1.4, dn=16, l1=-20, l2=-20, tail=0, er=.8, gl=1), q(h=(14, 54), ha=1.3, s=(0, 0), jo=1.4, dn=0, l1=-16, l2=-14, tail=0, er=1, gl=1, t=.8), q(h=(14, 58), ha=1.1, s=(-1, 2), jo=0, l1=-10, l2=-6, tail=0, er=.8, t=1.6), q(h=(14, 52), ha=.5, s=(-2, 4), jo=.3, l1=-5, l2=2, er=.4, t=2.4), q(h=(13, 43), ha=.1, s=(-2.5, 5), jo=.4, t=3.2)]
    # 물살 돌진: 몸을 뒤로 뺐다가 머리를 물에 바짝 붙인다 → 미끄러져 나간다 (그다음은 헤엄치는 몸)
    go('surge', [q(h=(2, 44), ha=.3, s=(-5, 8), jo=.2, l2=3), q(h=(-10, 32), ha=.1, s=(-10, 12), jo=0, l2=5, l1=3, er=-.4), q(h=(-12, 26), ha=-.1, s=(-12, 11), jo=0, l2=6, l1=4, er=-.6)], [q(h=(30, 8), ha=-.15, s=(2, 10), jo=.3, bl=1, l2=-6, dn=2), q(h=(40, 4), ha=-.1, s=(5, 9), jo=.3, bl=1, l2=-9, dn=14), q(h=(44, 2), ha=-.1, s=(5, 9), jo=.2, bl=1, l2=-9, dn=34)])
    # 물줄기 휘두르기: 목을 부풀려 머금고 → 고개를 위에서 아래로 휘저으며 뿜는다 (겨눈 쪽마다 한 장)
    go('breath', [q(h=(10, 43), ha=.25, s=(-4, 7), jo=.1, gl=.4), q(h=(4, 41), ha=.3, s=(-6, 10), jo=.05, gl=1, er=.5), q(h=(2, 41), ha=.35, s=(-6, 10), jo=.3, gl=1, er=.7)], [q(h=(20 + 6 * sin(v * 1.5), 34 - 8 * (v - .5)), ha=.62 - 1.35 * v, s=(-1, 6), jo=1.2, gl=1, er=.9, bl=.9 - .5 * v) for v in (i / 6 for i in range(7))])
    # 꼬리: 가운데 고리를 웅크리며 꼬리를 물속으로 찔러 넣는다
    go('tail', [q(l1=8, tx=-3, h=(16, 42), ha=-.1), q(l1=13, tx=2, l2=5, h=(18, 40), ha=-.2, s=(-3, 6), jo=.2)], [q(l1=-24, tail=0, l2=-4, h=(8, 38), ha=.1, s=(-4, 8), jo=.7, er=.5), q(l1=-24, tail=0, l2=-5, h=(9, 39), ha=.05, s=(-4, 7), jo=.6, er=.4), q(l1=-24, tail=0, l2=-3, h=(11, 40), jo=.4)])
    # 여의주: 입안에서 빛이 차오른다 → 고개를 젖혔다 휙 던진다
    go('pearl', [q(h=(12, 38), ha=-.3, s=(-4, 7), jo=0, gl=.5), q(h=(4, 46), ha=.6, s=(-4, 6), jo=.2, gl=1), q(h=(0, 48), ha=.95, s=(-4, 5), jo=.5, gl=1)], [q(h=(24, 42), ha=.05, s=(-1, 5), jo=1.3, gl=1, er=.7, bl=.9), q(h=(27, 36), ha=-.25, s=(0, 6), jo=.8, gl=.5, er=.5, bl=.6), q(h=(20, 38), ha=-.1, s=(-1, 5), jo=.3, bl=.2)])
    # 소용돌이: 몸을 비틀어 크게 한 번 돌리고 → 돌면서 잠긴다
    go('whirl', [q(h=(2, 46), ha=.4, s=(-3, 6), jo=.3, l1=4), q(h=(-10, 36), ha=.7, s=(-7, 12), jo=.2, l1=-6, l2=-4, er=.5)], [q(h=(18, 46), ha=-.1, s=(-3, 6), jo=.4, bl=.8, l1=-10, l2=-8, dn=4), q(h=(36, 26), ha=-.9, s=(3, 11), jo=.1, bl=1, l1=-14, l2=-10, dn=10), q(h=(36, 6), ha=-1.4, s=(6, 12), jo=0, dn=24, bl=1), q(h=(34, 4), ha=-1.5, s=(4, 9), jo=0, dn=44), q(h=(34, 4), ha=-1.5, s=(4, 9), jo=0, dn=70)])
    # 포효: 몸을 한껏 세워 하늘에 대고 운다
    go('roar', [q(h=(6, 36), ha=-.4, s=(-7, 9), jo=0), q(h=(3, 38), ha=-.5, s=(-8, 10), jo=.1, er=.3)], [q(h=(13, 53), ha=.55, s=(-1, 2), jo=1.4, er=1.2, gl=.6, bl=.2), q(h=(14, 54), ha=.6, s=(-1, 2), jo=1.45, er=1.3, gl=.6, bl=.3), q(h=(13, 53), ha=.52, s=(-1, 2), jo=1.4, er=1.2, gl=.6, bl=.2), q(h=(14, 48), ha=.3, jo=.8, er=.6)])
    # 승천: 온몸을 웅크렸다 → 꿈틀 솟구친다 (그다음은 솟는 몸)
    up = lambda y, **k: q(h=(14, 40 + y), ha=1.35, s=(0, 0), tail=0, jo=.2, er=.8, **k)
    go('sky', [q(h=(12, 32), ha=-.2, s=(-8, 9), jo=0, l2=3), q(h=(10, 22), ha=.2, s=(-13, 6), jo=0, l2=8, l1=4, er=-.4), q(h=(10, 20), ha=.3, s=(-14, 5), jo=0, l2=9, l1=5, er=-.5)], [up(12, l1=-6, l2=0), up(24, l1=-20, l2=-10, bl=.8)])
    # 숨 고르기: 고개를 물 가까이 늘어뜨리고 헐떡인다 · 비틀거림: 눈을 감고 목이 휘청인다
    A['rest'] = [q(t=i * TAU / 6, h=(25 + 1.2 * sin(i * TAU / 6), 21 + 2.4 * sin(i * TAU / 6 + .6)), ha=-.28 - .06 * sin(i * TAU / 6), s=(-2, 11), jo=.75 + .4 * sin(i * TAU / 6 + 1), l1=-3 + 1.5 * sin(i * TAU / 6), l2=-4 + 2 * sin(i * TAU / 6 + 1), er=-.3) for i in range(6)]
    A['dazed'] = [q(t=i * TAU / 6, h=(18 + 9 * sin(i * TAU / 6), 26 + 3 * cos(i * TAU / 3)), ha=-.45 + .3 * cos(i * TAU / 6), s=(-3 + 4 * sin(i * TAU / 6 - .7), 9), jo=.9, eye=0, l1=-4, l2=-5 + 2 * sin(i * TAU / 6), er=-.5, bl=.3 * cos(i * TAU / 6)) for i in range(6)]
    A['hit'] = [q(h=(-4, 42), ha=.7, s=(-4, 8), jo=1.1, eye=0, er=.5, bl=-.2), *[q(t=i * 2.1, h=(24, 14), ha=-.35 + .06 * i, s=(0, 11), jo=.6, eye=0, l1=-4, l2=-4) for i in range(3)]]
    A['death'] = [q(h=(2, 50), ha=1.0, s=(-3, 4), jo=1.4, eye=0, er=1), q(t=1, h=(20, 42), ha=.2, s=(-1, 7), jo=1.2, eye=0), q(t=2, h=(38, 18), ha=-.6, s=(3, 9), jo=.8, eye=0, bl=.8, l2=-3), q(t=3, h=(42, 5), ha=-.1, s=(6, 9), jo=.7, eye=0, l1=-2, l2=-4), q(t=3.4, h=(42, 4), ha=0, s=(6, 8), jo=.5, eye=0, l1=-4, l2=-6), q(t=3.6, h=(42, 4), ha=0, s=(6, 8), jo=.5, eye=0, l1=-7, l2=-9), q(t=3.8, h=(42, 4), ha=0, s=(6, 7), jo=.4, eye=0, l1=-14, l2=-14)]
    return A, beat
A, beat = frames()
setup(W_, H_, CX_, FT_, PAL, yaw=0, pitch=0, z=.80)
if __name__ == '__main__': print(beat); main(render, A, 'seaDragon3', 'u_seaDragon3', tip=tip)
