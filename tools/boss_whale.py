"""60층 하늘 고래 동작 (skyWhale · u_skyWhale3 · 2026-12-22 · 2026-12-24 크게 · 기술에 맞춰 다시): 기본 모습은 tools/boss_sky.py wK(먹구름 고래 · 사용자 확정) 그대로
몸은 등줄기를 따라 휜다(tb 꼬리 · hb 머리) · 아래턱이 따로 벌어지고(mo) 속에 수염판 · 목주름이 부푼다(pf) · 번개 흉터가 켜진다(sc) · dn 구름 속으로 가라앉기.   python3 tools/boss_whale.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_sky import poly2, puffy, seg_, poly_line, BODY, LIP, FIN, FLK, L2_
from boss_sky import fl as lin
PAL = {'sk': ['#141a30', '#222e4c', '#34486c', '#4c668c', '#7088a8'], 'bl': ['#3e4058', '#686c84', '#989eb0', '#c6cad0', '#e6e6e0'], 'gd': ['#2a6a8c', '#4cb4d0', '#a4ecf4', '#f4ffff', '#ffffff'], 'cl': ['#2a2838', '#44425a', '#686682', '#9896b0', '#c0bccc'], 'mo': ['#0c0a18', '#241830', '#48304c', '#7c5468', '#b48c90']}
W_, H_, CX_, FT_ = 204, 188, 100, 150
Z_ = .98      # 60층 주인답게 (2026-12-24 · 예전 .72는 새보다 작아 보였다)
def SET(): setup(W_, H_, CX_, FT_, PAL, outline=(12, 12, 20), yaw=0, pitch=0, rim=(), z=Z_)
SET()
BASE = dict(t=0., x=0., y=0., ha=0., yw=0., rx=0., tb=0., hb=0., mo=0., pf=0., fa=0., fb=0., fk=0., sc=0, ey=1, dn=0., cw=1., sq=1.)
SCAR = [(9, 9.0), (4, 4.4), (1.4, 8.0), (-5, 2.8), (-7, 6.6), (-15, 4.2)]
def body(P):
    G = rz(P['ha']) @ ry(P['yw']) @ rx(P['rx']); up = V(P['x'], 30 + P['y'] - P['dn'], 0); tb, hb = P['tb'], P['hb']
    S = lambda x: tb * (np.minimum(x + 4, 0) / 27.) ** 2 * 13 + hb * (np.maximum(x - 6, 0) / 21.) ** 2 * 9
    at = lambda x, y, z=0: up + G @ V(x * P['sq'], y + float(S(x)), z)
    return G, up, S, at
def build(P):
    G, up, S, at = body(P); t = P['t']; mo, pf, tb = P['mo'], P['pf'], P['tb']; p = []; al = lambda x, y, z: x > -99; sq = P['sq']
    wrap = lambda f: (lambda q: f(np.stack([q[:, 0] / sq, q[:, 1] - S(q[:, 0] / sq), q[:, 2]], 1)))
    wi = lambda *R: ink(*[((lambda x, y, z, c=c: c(x / sq, y - S(x / sq), z)), a, b) for c, a, b in R])
    fin = lambda dk, k=1.: [(puffy([(x * k, y * k) for x, y in FIN], 1.8, 3), 'sk', ink((al, 2 - dk, None), (lambda x, y, z: x > lin([(-23, -13), (-12, -3.2), (-5, .2), (2, 1.0)], y), 3 - dk, None), (lambda x, y, z: x < lin([(-23, -14), (-12, -8.4), (-5, -5.2), (2, -2.6)], y), 1 - dk, None)))]
    p.append((fin(1, .66), at(18.4, -8.0, -8), G @ rz(.30 + P['fb']), 30))
    # 꼬리: 두 갈래가 꼬리짓을 따라 접힌다
    FL = [(puffy(FLK, 1.3, 3), 'sk', ink((al, 2, None), (lambda x, y, z: x > -.6 - .40 * (y - 4), 3, None), (lambda x, y, z: x < -4.6 - .18 * (y - 4), 1, None)))]
    ca, sa = cos(1.45 + P['fk'] * .5), sin(1.45 + P['fk'] * .5); fd = [(x * ca - y * sa * .9, x * sa + y * ca * .9) for x, y in FLK]; FD = [(puffy(fd, 1.3, 3), 'sk', ink((al, 1, None), (lambda x, y, z: y > 1.6 + .10 * (x + 6), 2, None), (lambda x, y, z: y < -3.4, 0, None)))]
    sl = -np.arctan(tb * 2 * 26.4 / 27. ** 2 * 13); p.append((FL, at(-30.4, 11.4), G @ rz(-.20 + sl * .8 + P['fk']), 30)); p.append((FD, at(-30.4, 11.4), G @ rz(-.20 + sl * .8 - P['fk'] * .4), 30))
    lip = lambda x: lin(LIP, x); BD = [(x, y - pf * 6.5 * max(0, 1 - ((x - 9) / 24.) ** 2) if y < lip(x) - 1 else y) for x, y in BODY]
    ed = lambda x, y, z: poly2(BD, np.stack([x, y, z], 1)); sc = P['sc']
    RL = [(al, 2, None), (lambda x, y, z: y > lip(x) + 7.4 - .10 * np.abs(x), 3, None), (lambda x, y, z: (ed(x, y, z) > -1.7) & (y > 7.4) & (np.sin(x * .7) > -.5), 4, None), (lambda x, y, z: y < lip(x) + 3.0, 1, None),
          (lambda x, y, z: (y > lip(x) + 3) & (np.sin(x * .62 + np.sin(y * .9) * 1.6) * np.sin(y * .8 + x * .21) > .58), 1, None), (lambda x, y, z: y < lip(x), 2 + (pf > .5), 'bl'), (lambda x, y, z: (y < lip(x)) & (ed(x, y, z) > -2.4) & (y < 2), 1, 'bl'),
          *[(lambda x, y, z, d=d: near(lip(np.minimum(x, 9.5)) + .06 * np.maximum(x - 9.5, 0) - y, d * (1 + pf * .55), .80) & (x > -15 + d) & (x < 25 - d * .5), 0, 'bl') for d in ((2.6, 5.8, 9.0) if pf > .4 else (2.6, 5.8))],
          (lambda x, y, z: near(y - lip(x), 0, 1.0) & (x > 8.6), 0, 'sk'), (lambda x, y, z: seg_(SCAR, x, y) < .78 + .30 * (sc > 0), 1 + (sc > 0), 'gd'), (lambda x, y, z: (seg_(SCAR, x, y) < .78) & ((np.sin(x * .8 + t) > .1) | (sc > 0)), 2 + (sc > 0), 'gd')]
    base = puffy(BD, 10, 9)
    if mo < .06: p.append(([(wrap(base), 'sk', wi(*RL))], up, G, 48))
    else:
        reg = lambda q: np.minimum(q[:, 0] - 5, lip(q[:, 0]) + .6 - q[:, 1])      # 아래턱 자리
        p.append(([(wrap(lambda q: np.maximum(base(q), reg(q) * .8)), 'sk', wi(*RL))], up, G, 48)); h = V(5, -4.2, 0); hw = at(5, -4.2)
        J = G @ rz(-mo); p.append(([(lambda q: np.maximum(base(q + h), -reg(q + h) * .8), 'sk', ink(*[((lambda x, y, z, c=c: c(x + 5, y - 4.2, z)), a, b) for c, a, b in RL]))], hw, J, 40))
        Q = [(4, -3.2), (12, -2.4), (25, .2), (24.6, -2 - 8 * mo), (15, -4.4 - 13 * mo), (7, -5 - 6 * mo)]
        p.append(([(wrap(puffy(Q, 6, 3)), 'mo', wi((al, 0, None), (lambda x, y, z: y < -5 - 7 * mo + (x - 10) * .3, 1, None)))], up, G @ rz(-mo * .12), 40))
        BL = [(8, -3.6), (17, -1.2), (26, .4), (25.4, -1.6 - 3.0 * mo), (17, -4.6 - 3.4 * mo), (9, -6.4 - 1.6 * mo)]      # 윗턱에 매달린 수염판
        p.append(([(wrap(puffy(BL, 8.6, 2)), 'bl', wi((al, 3, None), (lambda x, y, z: np.sin(x * 2.3 + .4 * y) > .1, 1, None)))], up, G, 40))
    # 등에 인 먹구름 · 꼬리로 흘러가는 자락
    cw = P['cw']; C = [((11, 12.8, 1), 2.6), ((6, 15.0, 1), 4.0), ((0, 16.4, 1), 3.4), ((-5.4, 13.6, 1), 3.8), ((-11.4, 13.2, 1), 3.2), ((-16.6, 10.6, 1), 2.4)]
    C = [((x * sq + sin(t * .7 + i) * .5, y + float(S(x)) + (cw - 1) * 3 + .8 * sin(t + i * 1.7), z), r * (.82 + .18 * cw + .30 * max(0, cw - 1)) + .3 * sin(t + i * 2.1)) for i, ((x, y, z), r) in enumerate(C)]
    if cw > 1.3: C += [((3 + 2 * sin(t), 19.5 + 2 * cw, 1), 3.4 * (cw - .7)), ((-8, 17.5 + 2 * cw, 1), 3.0 * (cw - .7))]
    def fc(q): return np.min(np.stack([L2_((q - V(*c)) / np.array([1.15, .85, .8])) - r for c, r in C], 1), 1) * .8
    def mk(q, tn, mi):
        d = np.stack([L2_(q - V(*c)) - r for c, r in C], 1); k = d.argmin(1); y = (q[:, 1] - np.array([c[1] for c, _ in C])[k]) / np.array([r for _, r in C])[k]; return np.where(y > .25, 3, np.where(y > -.35, 2, 1)), mi
    F = loft([(-10 * sq, 14.6 + float(S(-10)), 1, 2.0, .8), (-17 * sq, 14.4 + float(S(-17)) + .8 * sin(t), 1, 1.7, .6), (-24.5 * sq - 2 * (cw - 1), 17.0 + float(S(-24.5)) + 1.6 * sin(t - .8), 1, .4, .3)], 8)
    p.append(([(fc, 'cl', mk), (F, 'cl', lm(F, (lambda t_, v, x, y, z: v > -99, 1, None), (lambda t_, v, x, y, z: v > .1, 2, None)))], up, G, 50))
    p.append((fin(0), at(6.8, -4.0, 10), G @ rz(.06 + P['fa']), 30))
    if P['dn'] > 0: p = [([(lambda q, f=x[0], T=rot, o=pos: np.maximum(f(q), -(o + q @ T.T)[:, 1] + 1.4 * np.sin((o + q @ T.T)[:, 0] * .5)), *x[1:]) for x in s_], pos, rot, rad) for s_, pos, rot, rad in p]
    return p
def render(P):
    im, pt = L.down(*L.march(build(P))); G, up, S, at = body(P); e = at(17.6, 3.4, 8)
    if (G @ V(0, 0, 1))[2] > .2 and e[1] > 2:
        stamp(im, pt, {3}, e, [(0, 0, '#f4ffff'), (-1, 0, '#6cd4e8'), (1, 0, '#6cd4e8'), (-2, -1, '#0c0c16'), (-1, -1, '#0c0c16'), (0, -1, '#0c0c16'), (1, -1, '#0c0c16'), (2, 0, '#0c0c16'), (0, 1, '#141a30'), (1, 1, '#141a30')] if P['ey'] else [(-1, 0, '#0c0c16'), (0, 1, '#0c0c16'), (1, 0, '#0c0c16')], True)
    return im
def tip(P): G, up, S, at = body(P); return at(27, -3 - 5 * P['mo'], 0)      # 입 끝
def frames():
    A, beat = {}, {}; w = lambda i, o=0., n=6: sin((i / n + o) * TAU)
    def q(**k): return {**BASE, **k}
    def go(k, pre, act):
        L_ = []; [L_.extend([f[0]] * f[1]) if isinstance(f, tuple) else L_.append(f) for f in act]; A[k] = [{**f, 't': f['t'] or i * .9} for i, f in enumerate([*pre, *L_])]; beat[k] = len(pre)
    A['idle'] = [q(t=i / 8 * TAU, y=2.2 * w(i, 0, 8), tb=.35 * w(i, .3, 8), hb=.12 * w(i, .1, 8), fa=.22 * w(i, .55, 8), fb=.22 * w(i, .55, 8), fk=.12 * w(i, .1, 8)) for i in range(8)]
    A['run'] = [q(t=i / 8 * TAU, y=1.6 * w(i, 0, 8), ha=-.05 + .05 * w(i, .25, 8), tb=.95 * w(i, .3, 8), hb=.28 * w(i, .05, 8), fa=-.35 + .45 * w(i, .5, 8), fb=-.3 + .4 * w(i, .5, 8), fk=.30 * w(i, .05, 8)) for i in range(8)]
    # 밀고 가기: 뒤로 몸을 웅크려 물러났다 → 이마를 땅 가까이 숙이고 꼬리를 저으며 민다 (되풀이) → 머리로 쳐올린다
    go('push', [q(x=-4, ha=.10, tb=.8, hb=.4, fa=.4, fb=.3, sq=.96), q(x=-8, y=1, ha=.18, tb=1.4, hb=.7, fa=.75, fb=.5, fk=.4, sq=.90, ey=0), q(x=-10, y=1, ha=.20, tb=1.6, hb=.7, fa=.85, fb=.55, fk=.45, sq=.88, sc=1)],
       [q(x=4, y=-12 + .6 * (-1) ** (i // 2), ha=-.17, tb=1.0 * w(i, .25, 4), hb=-.35, fa=-1.0 + .15 * w(i, 0, 4), fb=-.85, fk=-.45 * w(i, .05, 4), sq=1.05, sc=1, cw=.8) for i in range(4)] + [q(x=5, y=-2, ha=.38, tb=-1.0, hb=.9, fa=.5, fb=.4, sc=1)])
    # 꼬리 내려치기: 꼬리를 하늘까지 치켜든다 → 허리를 접으며 꼬리로 땅을 친다 → 꼬리가 땅에 붙은 채 버틴다
    go('tail', [q(ha=-.18, tb=1.3, hb=.3, fa=.3), q(y=1, ha=-.42, tb=2.1, hb=.6, fa=.6, fb=.4, fk=.35), q(y=2, x=2, ha=-.48, tb=2.4, hb=.7, fa=.7, fb=.45, fk=.45, sc=1)],
       [q(y=4, ha=.10, tb=-.2, hb=.2, fa=-.4, fk=-.8, sc=1), q(y=1, ha=.34, tb=-2.0, hb=.5, fa=-.9, fb=-.7, fk=-.5, sc=1, mo=.2), q(y=0, ha=.34, tb=-2.15, hb=.45, fa=-.8, fb=-.6, fk=-.1, sc=1, mo=.15), q(y=1, ha=.2, tb=-1.2, hb=.3, fa=-.4, fb=-.3)])
    # 물줄기: 목을 부풀려 머금고 → 길게 뿜는다
    go('spout', [q(ha=.08, pf=.5, hb=.3, tb=.3), q(x=-3, ha=.14, pf=1.0, hb=.5, tb=.6, fa=.4, ey=0), q(x=-5, ha=.16, pf=1.2, hb=.6, tb=.8, fa=.5, sc=1)], [q(x=1 + i % 2, ha=-.04, pf=.8 - .06 * i, mo=.44 + .05 * (i % 2), hb=.1, tb=.35 * (-1) ** i, fa=-.25 + .12 * i, sc=1) for i in range(4)] + [q(pf=.1, mo=.12, hb=-.1)])
    # 숨구멍 분수: 몸을 잔뜩 웅크려 숨을 모았다 → 등을 튕겨 숨구멍으로 솟구친다
    go('fount', [q(y=-3, ha=-.08, tb=.7, hb=.5, pf=.5, cw=.8, ey=0), q(y=-6, ha=-.14, tb=1.2, hb=.9, pf=1.0, cw=.6, ey=0, sq=.94), q(y=-7, ha=-.15, tb=1.35, hb=1.0, pf=1.2, cw=.5, ey=0, sq=.92, sc=1)], [q(y=8, ha=.10, tb=-.9, hb=-.5, cw=1.5, sc=1, fa=-.7, fb=-.6, mo=.1, sq=1.05), q(y=6, ha=.08, tb=-.6, hb=-.3, cw=1.3, sc=1, fa=-.4), q(y=3, tb=.2, cw=1.1, sc=1), q(y=1)])
    # 노래: 고개를 하늘로 · 눈을 감고 목을 떨며 운다
    go('song', [q(ha=-.10, pf=.3, hb=-.2, ey=0), q(ha=.10, y=1, pf=.8, hb=.4, ey=0, fa=.3)], [q(ha=.26 + .03 * (-1) ** i, y=3, pf=.55 + .25 * (i % 2), mo=.26 + .10 * (i % 2), hb=.8, tb=.8, fa=.6, fb=.5, ey=0, sc=i % 2) for i in range(5)])
    # 섬 밖으로 몸을 던진다: 고개를 숙여 → 구름 속으로 사라지고 → 꼬리가 마지막
    A['sink'] = [q(y=4, ha=.12, tb=.6, hb=.4, fa=.4), q(y=2, ha=-.40, tb=.8, hb=-.4, fa=.6, fb=.5), q(ha=-.75, tb=.8, hb=-.4, fa=.8, fb=.6, dn=8), q(ha=-1.0, tb=.6, hb=-.2, fa=.9, fb=.8, dn=26), q(ha=-1.15, tb=.3, fk=.4, fa=1, fb=1, dn=44)]
    # 구름을 뚫고 솟는다 → 꼭대기에서 몸을 눕혀 → 지느러미를 펴고 배부터 떨어진다
    A['leap'] = [q(ha=1.05, tb=-.9, hb=.4, fa=-1.0, fb=-.9, sq=1.08, mo=.25, sc=1), q(ha=.75, tb=-.7, hb=.4, fa=-.7, fb=-.6, fk=-.4, sq=1.06, sc=1), q(ha=.35, tb=.3, hb=.2, fa=.2, fb=.1, sc=1), q(ha=.05, tb=1.0, hb=.6, fa=1.0, fb=.9, sc=1), q(ha=-.04, tb=1.6, hb=1.0, fa=1.3, fb=1.2, fk=.5, mo=.12, sc=1, ey=0)]
    # 배로 떨어졌다: 배를 땅에 붙인 채 꼬리만 파닥 (되풀이) → 지느러미로 밀고 떠오른다
    A['belly'] = [q(t=i * 1.05, y=-18.5 + .5 * w(i, 0, 6), ha=.02 + .02 * w(i, .2, 6), hb=-.35 + .12 * w(i, .1, 6), tb=.30 + .55 * max(0, w(i, 0, 6)), fa=-1.12 + .12 * w(i, .3, 6), fb=-1.0, fk=.5 * w(i, .1, 6), mo=.16 + .06 * w(i, 0, 6), pf=.25 + .25 * w(i, 0, 6), ey=0 if i % 6 < 4 else 1, sq=1.05, cw=.7) for i in range(6)] + [q(y=-14, ha=.12, hb=.3, tb=-.3, fa=-.2, fb=-.2, sq=1.0), q(y=-4, ha=.10, hb=.2, tb=-.6, fa=-.7, fb=-.6)]
    # 바닥 무너뜨리기: 꼬리와 지느러미를 다 들었다 → 온몸으로 땅을 누른다
    go('collapse', [q(y=4, ha=.10, fa=1.0, fb=.9, tb=.8, hb=.4), q(y=9, ha=.16, fa=1.35, fb=1.2, tb=1.4, hb=.6, sc=1), q(y=11, ha=.17, fa=1.4, fb=1.25, tb=1.5, hb=.6, sc=1, ey=0)], [q(y=-15, ha=-.05, fa=-.9, fb=-.8, tb=-.6, hb=-.4, mo=.2, sc=1, sq=1.05), q(y=-17, ha=-.03, fa=-1.0, fb=-.9, tb=-.4, hb=-.4, mo=.25, sc=1, sq=1.06), q(y=-13, ha=.04, fa=-.6, fb=-.5, tb=.2), q(y=-4, fa=-.3)])
    # 아기 고래: 낮은 소리로 부르며 꼬리를 살랑
    go('calves', [q(ha=-.10, hb=-.2, tb=.5), q(ha=-.04, hb=.1, tb=-.4, pf=.3)], [q(ha=.14, hb=.5, mo=.28, pf=.5, tb=.7, fk=.4), q(ha=.05, mo=.08, pf=.3, tb=-.5, fk=-.3), q(ha=.14, hb=.5, mo=.28, pf=.5, tb=.7, fk=.4), q()])
    # 구름 강: 두 지느러미를 들었다 크게 젓는다 (되풀이)
    go('band', [q(fa=.7, fb=.6, y=-1), q(fa=1.35, fb=1.2, y=-2, ha=.08, hb=.3, sc=1)], [q(fa=-1.0, fb=-.9, y=5, ha=-.10, tb=-.5, sc=1), q(fa=-.3, fb=-.2, y=3), q(fa=1.2, fb=1.1, y=-1, ha=.05), q(fa=-.9, fb=-.8, y=5, ha=-.10, tb=-.4, sc=1), q(fa=-.2)])
    # 큰 물결: 하늘 높이 고개를 들어 온 바다를 부른다
    go('tide', [q(ha=-.16, hb=-.3, cw=1.3, tb=.6, ey=0), q(ha=.05, hb=.3, cw=1.7, pf=.5, tb=.8, fa=.3), q(ha=.18, hb=.6, cw=2.0, pf=.7, tb=.9, fa=.6, sc=1)], [q(y=6 + .8 * w(i, 0, 4), ha=.42 + .03 * w(i, 0, 4), mo=.46 + .06 * w(i, .25, 4), hb=.8, tb=-.4 + .3 * w(i, .1, 4), fa=1.0, fb=.9, cw=2.0, pf=.5, sc=1) for i in range(4)] + [q(y=2, ha=.1, cw=1.3)])
    # 숨 고르기: 몸이 처져 배로 숨을 쉰다
    A['rest'] = [q(t=i / 6 * TAU, y=-11 + 1.4 * w(i), ha=-.15, hb=-.6 + .15 * w(i), tb=-1.05 + .2 * w(i, .2), fa=.15 + .15 * w(i, .1), fb=.2, pf=.45 + .45 * w(i), mo=.26 + .14 * w(i, .1), ey=int(i == 2), cw=.7) for i in range(6)]
    A['dazed'] = [q(t=i * 1.05, y=-9 + 1.2 * w(i), x=1.5 * w(i, .25), ha=-.12 + .05 * w(i, .1), hb=-.4, tb=-.8, fa=.35, fb=.35, mo=.24, ey=0, rx=.18 * w(i), cw=.7) for i in range(6)]
    A['hit'] = [q(x=-4, ha=.22, hb=.7, tb=.8, mo=.35, ey=0, fa=.6), q(x=-2, ha=.1, hb=.3)]
    # 쓰러짐: 번쩍 · 몸을 뒤틀어 울고 → 배를 보이며 기울어 → 구름 속으로 가라앉는다
    A['death'] = [q(x=-3, ha=.35, hb=.9, tb=1, mo=.7, sc=1, fa=.8), q(y=4, ha=.55, hb=.8, tb=-.6, mo=.8, sc=1, ey=0, fa=1.1, fb=1), q(y=5, ha=.45, rx=-.25, hb=.4, tb=-.9, mo=.6, sc=1, ey=0, fa=.9, fb=.8, cw=.8), q(y=2, ha=.2, rx=-.5, hb=-.2, tb=-.8, mo=.4, ey=0, cw=.6, fa=.6), q(y=-8, ha=-.12, rx=-.8, hb=-.5, tb=-1.0, mo=.25, ey=0, cw=.4, fa=.4), q(ha=-.18, rx=-.9, hb=-.5, tb=-.8, mo=.2, ey=0, cw=.3, dn=16, fa=.3), q(ha=-.2, rx=-.9, hb=-.5, tb=-.6, mo=.2, ey=0, cw=.2, dn=24, fa=.3)]
    return A, beat
A, beat = frames()
if __name__ == '__main__': print(beat); main(render, A, 'skyWhale3', 'u_skyWhale3', tip=tip)
