"""60층 하늘 고래 동작 (skyWhale · u_skyWhale3 · 2026-12-22): 기본 모습은 tools/boss_sky.py wK(먹구름 고래 · 사용자 확정) 그대로
몸은 등줄기를 따라 휜다(tb 꼬리 · hb 머리) · 아래턱이 따로 벌어지고(mo) 속에 수염판 · 목주름이 부푼다(pf) · 번개 흉터가 켜진다(sc) · dn 구름 속으로 가라앉기.   python3 tools/boss_whale.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_sky import poly2, puffy, seg_, poly_line, BODY, LIP, FIN, FLK, L2_
from boss_sky import fl as lin
PAL = {'sk': ['#141a30', '#222e4c', '#34486c', '#4c668c', '#7088a8'], 'bl': ['#3e4058', '#686c84', '#989eb0', '#c6cad0', '#e6e6e0'], 'gd': ['#2a6a8c', '#4cb4d0', '#a4ecf4', '#f4ffff', '#ffffff'], 'cl': ['#2a2838', '#44425a', '#686682', '#9896b0', '#c0bccc'], 'mo': ['#0c0a18', '#241830', '#48304c', '#7c5468', '#b48c90']}
W_, H_, CX_, FT_ = 152, 140, 76, 112
def SET(): setup(W_, H_, CX_, FT_, PAL, outline=(12, 12, 20), yaw=0, pitch=0, rim=(), z=.72)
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
    A['idle'] = [q(t=i / 6 * TAU, y=2.2 * w(i), tb=.35 * w(i, .3), hb=.12 * w(i, .1), fa=.22 * w(i, .55), fb=.22 * w(i, .55), fk=.12 * w(i, .1)) for i in range(6)]
    A['run'] = [q(t=i / 6 * TAU, y=1.6 * w(i), ha=-.05 + .05 * w(i, .25), tb=.95 * w(i, .3), hb=.28 * w(i, .05), fa=-.35 + .45 * w(i, .5), fb=-.3 + .4 * w(i, .5), fk=.30 * w(i, .05)) for i in range(6)]
    # 몸통 박치기: 뒤로 물러 웅크렸다 → 몸을 창처럼 뻗어 간다 (헤엄치는 장면은 되풀이)
    go('ram', [q(x=-4, ha=.10, tb=.8, hb=.4, fa=.4, fb=.3, sq=.96), q(x=-8, ha=.16, tb=1.4, hb=.6, fa=.7, fb=.5, fk=.4, sq=.90), q(x=-9, ha=.16, tb=1.5, hb=.6, fa=.75, fb=.5, fk=.45, sq=.89, sc=1)], [q(x=4, ha=-.06, tb=.5 * (-1) ** i, hb=-.3, fa=-.95, fb=-.8, fk=-.25 * (-1) ** i, sq=1.07, sc=1, cw=.8) for i in range(4)])
    # 꼬리 후리기: 등을 활처럼 휘어 꼬리를 치켜들었다 → 온몸을 돌리며 내리친다
    go('tail', [q(ha=-.18, tb=1.3, hb=.3, fa=.3), q(y=2, ha=-.42, tb=2.0, hb=.6, fa=.6, fb=.4, fk=.35), q(y=2, ha=-.44, tb=2.1, hb=.6, fa=.65, fb=.4, fk=.4)], [q(y=1, ha=.16, yw=.5, tb=-1.2, hb=.2, fa=-.4, fk=-.6), q(y=-2, ha=.26, yw=.7, tb=-1.9, hb=.4, fa=-.7, fb=-.5, fk=-.5), q(ha=.12, yw=.3, tb=-.8, hb=.1, fa=-.2)])
    # 물줄기: 목을 부풀려 머금고 → 길게 뿜는다
    go('spout', [q(ha=.08, pf=.5, hb=.3, tb=.3), q(x=-3, ha=.14, pf=1.0, hb=.5, tb=.6, fa=.4), q(x=-4, ha=.14, pf=1.15, hb=.5, tb=.6, fa=.45)], [q(x=1 + i % 2, ha=-.04, pf=.8 - .1 * i, mo=.42, hb=.1, tb=.3 * (-1) ** i, fa=-.2 + .1 * i) for i in range(5)] + [q(pf=.1, mo=.1)])
    # 노래: 고개를 하늘로 · 눈을 감고 목을 떨며 운다
    go('song', [q(ha=-.10, pf=.3, hb=-.2, ey=0), q(ha=.10, y=1, pf=.8, hb=.4, ey=0, fa=.3)], [q(ha=.26 + .03 * (-1) ** i, y=3, pf=.55 + .25 * (i % 2), mo=.26 + .10 * (i % 2), hb=.8, tb=.8, fa=.6, fb=.5, ey=0, sc=i % 2) for i in range(5)])
    # 솟았다 내리꽂기: 위로 솟는 셋 → 넘어가며 → 머리부터
    A['breach'] = [q(ha=.55, tb=-.9, hb=.4, fa=-.8, fb=-.7, sq=1.05), q(ha=.95, tb=-.7, hb=.3, fa=-1.0, fb=-.9, fk=-.4, sq=1.08), q(ha=.35, tb=.6, hb=.1, fa=.2, sc=1), q(ha=-.35, tb=1.2, hb=-.3, fa=.6, fb=.5, sc=1), q(ha=-.95, tb=.9, hb=-.2, fa=.9, fb=.8, fk=.4, sc=1, sq=1.06), q(y=-6, ha=-.16, tb=1.6, hb=.8, fa=.9, fb=.8, mo=.15, sq=.95, ey=0), q(y=-4, ha=-.06, tb=.6, hb=.3, fa=.4)]
    # 삼키기: 턱을 쩍 벌리고 빨아들인다 (되풀이) → 꿀꺽
    go('swallow', [q(ha=-.06, hb=.2, pf=.2), q(x=-2, ha=.02, mo=.4, hb=.5)], [q(x=i % 2, ha=.06, mo=.86 + .06 * (i % 2), hb=.7, pf=.3 + .15 * (i % 2), tb=.5 * (-1) ** i, fa=.35 + .15 * (-1) ** i, fb=.3) for i in range(4)])
    A['gulp'] = [q(x=3, ha=-.05, pf=1.25, hb=-.2, fa=.2, ey=0), q(ha=.10, pf=1.0, hb=.3), q(ha=.16, pf=.5, mo=.4, hb=.4), q()]
    # 거품: 볼을 부풀려 하나씩 불어 낸다
    go('bubble', [q(ha=.02, pf=.5, ey=0), q(x=-2, ha=.08, pf=.9, hb=.3)], [f for i in range(2) for f in (q(x=2, ha=.02, mo=.18, pf=.4, tb=.4), q(ha=.05, mo=.06, pf=.6, tb=.1))])
    # 구름 비: 등의 먹구름이 부풀어 오른다
    go('cloud', [q(y=-1, ha=-.05, cw=1.4, tb=.3, ey=0), q(y=-2, ha=-.08, cw=1.8, tb=.5, hb=.3, ey=0, fa=.3)], [q(y=2, ha=.06, cw=2.1, tb=-.3, hb=.2, fa=-.3, sc=1), q(y=2, ha=.06, cw=1.7, tb=-.2, fa=-.2, sc=1), q(cw=1.3)])
    # 바닥 무너뜨리기: 꼬리를 세웠다 지느러미로 구름을 내리누른다
    go('collapse', [q(y=3, ha=.10, fa=1.0, fb=.9, tb=.8, hb=.4), q(y=5, ha=.14, fa=1.3, fb=1.2, tb=1.1, hb=.5)], [q(y=-6, ha=-.08, fa=-.5, fb=-.4, tb=-.6, hb=-.2, mo=.2, sc=1), q(y=-7, ha=-.08, fa=-.6, fb=-.5, tb=-.7, hb=-.2, mo=.25, sc=1), q(y=-3, fa=-.2)])
    # 그림자 돌진: 머리부터 구름 속으로 → (밑에서) 입을 벌리고 솟구친다
    A['shadow'] = [q(y=4, ha=.12, tb=.6, hb=.4, fa=.4), q(ha=-.55, tb=.9, hb=-.4, fa=.7, fb=.5, dn=8), q(ha=-.95, tb=.7, hb=-.2, fa=.9, fb=.8, dn=26), q(ha=-1.15, tb=.3, fk=.4, fa=1, fb=1, dn=44), q(ha=-1.25, tb=-.2, fk=-.4, fa=1, fb=1, dn=58)]
    A['erupt'] = [q(ha=1.15, mo=.5, dn=34, tb=-.4, fa=-1, fb=-1), q(ha=1.05, mo=.9, dn=12, tb=-.8, fa=-.8, fb=-.7, sc=1), q(ha=.75, mo=.7, y=4, tb=-1, fa=-.3, fb=-.2, sc=1), q(ha=.3, mo=.2, y=2, tb=.4, fa=.4), q()]
    # 아기 고래: 낮은 소리로 부르며 꼬리를 살랑
    go('calves', [q(ha=-.10, hb=-.2, tb=.5), q(ha=-.04, hb=.1, tb=-.4, pf=.3)], [q(ha=.12, hb=.4, mo=.22, pf=.5, tb=.7, fk=.4), q(ha=.05, mo=.08, pf=.3, tb=-.5, fk=-.3), q(ha=.12, hb=.4, mo=.22, pf=.5, tb=.7, fk=.4), q()])
    # 돌풍 띠: 두 지느러미를 들었다 크게 젓는다
    go('band', [q(fa=.7, fb=.6, y=-1), q(fa=1.35, fb=1.2, y=-2, ha=.08, hb=.3)], [q(fa=-1.0, fb=-.9, y=4, ha=-.10, tb=-.5), q(fa=.5, fb=.4, y=1), q(fa=-.9, fb=-.8, y=4, ha=-.08, tb=-.4), q(fa=-.2)])
    # 물방울 바람개비: 몸을 좌우로 흔들며 흩뿌린다
    A['drops'] = [q(pf=.7, ha=.06, hb=.2), q(pf=1, ha=.10, hb=.4, x=-2)] + [q(yw=.55 * (-1) ** i, ha=.05 * (-1) ** i, mo=.3, pf=.7 - .1 * i, tb=.9 * (-1) ** i, fa=.5 * (-1) ** i, fb=-.4 * (-1) ** i) for i in range(6)] + [q()]
    # 숨 들이쉬기: 몸이 풍선처럼 부푼다 → 확 내쉰다
    A['inhale'] = [q(mo=.2, hb=.2), q(mo=.5, pf=.4, hb=.5, ha=.06), q(mo=.55, pf=.7, hb=.6, ha=.08, sq=.97), q(mo=.5, pf=1.0, hb=.6, ha=.10, sq=.95, fa=.3), q(mo=.42, pf=1.3, hb=.6, ha=.12, sq=.93, fa=.5, fb=.4), q(mo=.02, pf=1.5, hb=.5, ha=.12, sq=.92, fa=.7, fb=.6, ey=0), q(x=4, mo=.7, pf=.1, ha=-.08, hb=.1, sq=1.06, fa=-.8, fb=-.7, tb=-.5, sc=1), q(x=2, mo=.4, ha=-.04, fa=-.5, tb=-.3, sc=1)]
    # 폭풍 파도: 하늘 높이 고개를 들어 온 폭풍을 부른다
    go('tide', [q(ha=-.16, hb=-.3, cw=1.5, tb=.6, ey=0), q(ha=.12, hb=.5, cw=2.0, pf=.6, tb=.8, fa=.6, sc=1)], [q(y=6, ha=.42 + .03 * (-1) ** i, mo=.5, hb=.8, tb=-.4, fa=1.0, fb=.9, cw=2.2, pf=.5, sc=1) for i in range(4)] + [q(y=2, ha=.1, cw=1.5)])
    # 번개 흉터: 등의 흉터에 번개를 모았다 → 등을 튕겨 쏟아 낸다
    go('thunder', [q(ha=-.06, tb=.5, hb=.3, cw=1.5, sc=1, ey=0), q(y=-3, ha=-.10, tb=.9, hb=.6, cw=2.0, sc=1, ey=0), q(y=-3, ha=-.10, tb=1.0, hb=.6, cw=2.2, sc=1)], [q(y=5, ha=.10, tb=-.8, hb=-.3, cw=1.6, sc=1, fa=-.6, fb=-.5, mo=.2), q(y=4, ha=.08, tb=-.6, hb=-.2, cw=1.3, sc=1, fa=-.4), q(y=1, cw=1.1, sc=1)])
    # 용오름: 제자리에서 꼬리로 하늘을 휘저어 회오리를 세운다
    A['twister'] = [q(ha=-.30, tb=1.6 * sin(a), fk=.6 * cos(a), yw=.5 * cos(a), hb=.4, fa=.4 * sin(a), fb=-.4 * sin(a), y=2, cw=1.2) for a in [i / 8 * TAU for i in range(8)]]
    A['dazed'] = [q(t=i * 1.5, y=-9 + .8 * w(i, 0, 4), ha=-.14, hb=-.4, tb=-.9, fa=.35, fb=.35, mo=.22, ey=0, rx=.15 * w(i, 0, 4)) for i in range(4)]
    A['hit'] = [q(x=-4, ha=.22, hb=.7, tb=.8, mo=.35, ey=0, fa=.6), q(x=-2, ha=.1, hb=.3)]
    # 쓰러짐: 번쩍 · 몸을 뒤틀어 울고 → 배를 보이며 기울어 → 구름 속으로 가라앉는다
    A['death'] = [q(x=-3, ha=.35, hb=.9, tb=1, mo=.7, sc=1, fa=.8), q(y=4, ha=.55, hb=.8, tb=-.6, mo=.8, sc=1, ey=0, fa=1.1, fb=1), q(y=2, ha=.2, rx=-.5, hb=-.2, tb=-.8, mo=.4, ey=0, cw=.6, fa=.6), q(y=-8, ha=-.12, rx=-.8, hb=-.5, tb=-1.0, mo=.25, ey=0, cw=.4, fa=.4), q(ha=-.18, rx=-.9, hb=-.5, tb=-.8, mo=.2, ey=0, cw=.3, dn=16, fa=.3), q(ha=-.2, rx=-.9, hb=-.5, tb=-.6, mo=.2, ey=0, cw=.2, dn=24, fa=.3)]
    return A, beat
A, beat = frames()
if __name__ == '__main__': print(beat); main(render, A, 'skyWhale3', 'u_skyWhale3', tip=tip)
