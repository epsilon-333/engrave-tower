"""100층 일식의 왕 동작 (lastKing · u_eclipseKing3 · 2026-12-22): 기본 모습은 tools/boss_deep.py 101 (사용자 확정) 그대로 · 마지막이라 가장 크고 위엄 있게
등 뒤 검은 해 · 두 손으로 짚은 대검 · 은하 망토. 해는 몸이 기울어도 늘 등 뒤에 곧게 떠 있다.   python3 tools/boss_eclipse.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_puff import ground, Poser
def SET(): setup(196, 168, 98, 138, {'ar': ['#07060f', '#15122a', '#292248', '#483c70', '#8074a8'], 'gd': ['#321a0c', '#744818', '#c08830', '#f4cc64', '#fff8cc'], 'ca': ['#0a0616', '#1a0e30', '#301850', '#542a78', '#8848a0'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'fl': ['#8c2414', '#e05c18', '#ffa830', '#ffe488', '#ffffff'], 'hd': ['#020206', '#06050c', '#0e0c18', '#1c1828', '#302a40'], 'gl': ['#3c68c0', '#7cc0f8', '#d0f0ff', '#ffffff', '#ffffff']}, outline=(4, 3, 10), yaw=.16, pitch=.08, rim=('ar', 'gd', 'ca'), z=.80)
SET()
D = dict(hip=27, hw=6.4, sh=(14.6, 21.0), neck=23.0, arm=(11.4, 11), leg=(13.6, 13), ank=2.8)
HL, HR_ = (-2.6, 8.2, 13.6), (2.6, 10.8, 13.8)
M = Moves(D, {'st': (0, -1, 0), 'sw': 1, 'gp': 0, 'two': 1, 'cp': 0, 'cu': 1, 'lit': 0, 'fl_': 0., 'su': 0, 'sx': 0, 'sk': 1., 'ey': 1, 'el': (-1.6, -.55, .2), 'er': (1.6, -.55, .2)}, lean=.05)
q = Poser(M, 10.0, {'hl': HL, 'hr': HR_, 'st': (0, -1, 0)})
def sc(f, k): return lambda v: f(v / k) * k
def hands(P):      # st = 칼끝 쪽 (세상 자리) · two: 왼손이 손잡이를 함께 잡는다
    P = dict(P); d = V(*P['st']); d = V(.85, .3, .3) if np.linalg.norm(d) < .3 else d; d = d / np.linalg.norm(d); P['st'] = tuple(d)
    if P['two'] and d[1] > -.98: P['hl'] = tuple(V(*P['hr']) - (ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'])).T @ d * 5.0)
    return P
def sword(P, R):
    d = R.G @ V(*P['st']); h = (R.arm['l'][2] + R.arm['r'][2]) / 2 + V(0, 0, .6) if P['two'] and P['st'][1] <= -.98 else R.arm['r'][2] - d * 1.5 + V(0, 0, .6)
    return h + d * P['gp'], (R.G if P['st'][1] <= -.98 else frame(O0, -d, L.VIEW.T @ V(0, 0, 1)))
def build(P):
    P = hands(P); R = Rig(D, P); p = []; ph = P['ph']; V_ = L.VIEW.T
    low = lambda x, y, z: z < 999; neb = lambda x, y: np.sin(x * .23 + np.sin(y * .19) * 1.9) * np.sin(y * .20 + np.abs(x) * .10 + 1)
    # 등 뒤 검은 해: 고르지 않은 불꽃 혀 · 한쪽만 다이아처럼 터지는 빛
    HC = R.g + R.G @ (V(0, D['hip'] + 32.6 + P['su'], 0) + V(P['pel'][0] * .5, P['pel'][1] * .6, 0)) - V_ @ V(0, 0, 14) + V(P['sx'], 0, 0); SK_ = P['sk']; g = np.random.RandomState(5); fl = []; r0 = 16.5; flk = lambda i: 1 + .16 * sin(ph * 1.0 + i * 2.3) + .5 * P['fl_'] * (.6 + .4 * sin(i * 1.7))
    for i in range(34):
        a = i / 34 * TAU + pi / 2; l = 3.0 + g.uniform(0, 3.4) + {0: 13, 3: 8, 31: 8, 6: 5.5, 28: 5.5, 9: 7, 25: 7}.get(i, 0); l *= flk(i); b = a + g.uniform(-.07, .07) + .05 * sin(ph + i); c = a - .10 * (1 if i % 2 else -1)
        c0 = V(cos(a) * (r0 + l * .5), sin(a) * (r0 + l * .5), 0); hy = lambda x, y, c0=c0: np.hypot(x + c0[0], y + c0[1])      # 혀마다 따로 재서 빠르게
        fl.append(([(lock([V(cos(a) * (r0 - 1), sin(a) * (r0 - 1), 0) - c0, V(cos(c) * (r0 + l * .5), sin(c) * (r0 + l * .5), 0) - c0, V(cos(b) * (r0 + 1 + l), sin(b) * (r0 + 1 + l), 0) - c0], 2.8, .3), 'fl', ink((low, 0, None), (lambda x, y, z, h=hy: h(x, y) < r0 + 8.5, 1, None), (lambda x, y, z, h=hy: h(x, y) < r0 + 3.0, 2, None), (lambda x, y, z, h=hy: h(x, y) < r0 + 1.2, 3, None)))], HC + V_ @ (c0 + V(0, 0, -2)), V_, l * .6 + 6))
    sun = len(p); p += fl
    p.append(([(ell(O0, (r0, r0, 2)), 'hd', ink((low, 0, None), (lambda x, y, z: np.sin(x * .5 + np.sin(y * .4) * 1.4) * np.sin(y * .45) > .62, 1, None), (lambda x, y, z: np.hypot(x + 1.2, y + 1.4) > r0 - .4, 3, 'fl')))], HC, V_, 22)); p[sun:] = [([(s[0], *s[1:]) for s in sh], o, Q, r) for sh, o, Q, r in p[sun:]]
    if SK_ <= .05: del p[sun:]
    elif SK_ != 1: p[sun:] = [([(sc(s[0], SK_), s[1], *[(lambda v, tn, mi, f=m: f(v / SK_, tn, mi)) for m in s[2:]]) for s in sh], HC + (o - HC) * SK_, Q, r * SK_ + 1) for sh, o, Q, r in p[sun:]]
    # 망토
    sky = ((lambda x, y, z: near(np.sin(x * .55), 1, .35), '+1', None), (lambda x, y, z: near(np.sin(x * .55), -1, .35), '-1', None), (lambda x, y, z: (neb(x, y) > .34) & (y < 6), 0, 'ne'), (lambda x, y, z: (neb(x, y) > .56) & (y < 6), 1, 'ne'), (lambda x, y, z: (neb(x, y) > .80) & (y < 6), 2, 'ne'), (lambda x, y, z: (y < 8) & star(x, y, .972), 2, 'gl'))
    cape(p, R, P, 'ca', 13, 31 + abs(P['cp']) * .2, min(48.5, max(14, R.T((0, 21.5, 0))[1])), back=-6, ph=.5 + ph, sway=P['cp'], top=21.5, n=15, rag=6.5, th=1.0, rules=sky)
    # 다리: 겹판 갑옷 · 뾰족한 무릎
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(sx * .12) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 5.4, 4.6), 'ar', ink((lambda x, y, z: near(np.sin(y * .9), 1, .10), '-2', None)))], a, frame(a, kn, kf), 20))
        p.append(([(box((0, l2 * .52, 0), (4.7, 6.8, 4.6), 1.4, -.10), 'ar', ink((lambda x, y, z: near(x, 0, .6) & (z > 0), 3, 'gd'), (lambda x, y, z: near(y, l2 * .52 + 5.4, .7), 2, 'gd'))), (box((0, .4, 3.2), (3.8, 3.8, 2.4), 1.2, .5), 'gd'), (lock([(0, 1.4, 4.6), (0, -3.6, 6.0), (0, -7.4, 5.4)], 2.2, .3), 'gd')], kn, frame(kn, f, kf), 20))
        p.append(([(ell((0, -.6, 2.0), (4.8, 3.6, 6.4)), 'ar', ink((lambda x, y, z: near(z + np.abs(x) * .4, 5.2, .6), 0, None))), (lock([(0, .4, 4.6), (0, -.2, 8.0), (0, -1.6, 11.0)], 2.7, .5), 'gd'), (tor((0, 1.6, 0), 4.2, 1.1), 'gd')], f, FR, 15))
    # 허리: 금 띠 · 좌우 겹판 · 앞자락
    p.append(([(box((0, -7.0, 5.4), (4.2, 10.4, .9), .4, -.25), 'ca', ink((lambda x, y, z: np.abs(x) > 3.2 + (-y - 7) * .08, 2, 'gd'), (lambda x, y, z: near(y + 12, 0, 1) & (np.abs(x) < 2), 2, 'gd')))], R.T(O0), R.G, 22))
    for sx in (-1, 1):
        for i in (1, 0): p.append(([(box((0, -3.6, 0), (4.4, 5.0, 1.6), .8, -.25), 'ar', ink((lambda x, y, z: y < -7.0, 2, 'gd'), (lambda x, y, z: near(x, 0, .5), '-2', None)))], R.T((sx * (6.6 + i * 3.0), .6 - i * .6, 4.4 - i * 3.4)), R.G @ ry(sx * (.4 + i * .5)) @ rz(sx * .16), 12))
    # 흉갑: V자로 넓은 가슴 · 가운데 갇힌 별
    p.append(([(box((0, 14.6, 0), (13.0, 7.8, 7.4), 2.0, .5), 'ar', ink((lambda x, y, z: near(y - np.abs(x) * .52, 9.0, .75) & (z > 0), 2, 'gd'), (lambda x, y, z: near(y - np.abs(x) * .52, 11.0, .45) & (z > 0), 0, None), (lambda x, y, z: near(y + np.abs(x) * .28, 21.4, .8) & (z > 0), 2, 'gd'))), (ell((0, 5.6, 0), (7.8, 7.0, 5.8)), 'ar', ink((lambda x, y, z: near(np.sin(y * 1.25), 1, .16), 0, None), (lambda x, y, z: near(x, 0, .5) & (z > 0), 0, None))), (box((0, .6, 0), (8.0, 1.9, 6.4), .8), 'gd', ink((lambda x, y, z: near(np.sin(x * 1.5), 1, .15), '-2', None)))], R.T(O0), R.B, 28))
    p.append(([(gem((0, 16.0, 7.6), 3.0, 4.6, 6.0), 'fl', ink((low, 1, None), (lambda x, y, z: np.abs(x) + np.abs(y - 15.6) * .5 < 2.4, 2, None), (lambda x, y, z: np.abs(x) + np.abs(y - 15.6) * .5 < 1.2, 4, None)))], R.T(O0), R.B, 26))
    # 팔 · 어깨 갑옷 (세 겹 판이 위로 치솟는다)
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.4, 3.8), 'ar', ink((lambda x, y, z: near(np.sin(y * 1.1), 1, .15), '-2', None)))], s_, Fu, 18)); p.append(([(box((0, l2 * .44, 0), (4.0, 5.2, 4.0), 1.3, -.15), 'ar', ink((lambda x, y, z: near(y, l2 * .44 + 3.8, .8), 2, 'gd'), (lambda x, y, z: near(x, 0, .6), 2, 'gd'))), (cone((0, 1.4, -1.6), (sx * 1.0, -5.6, -4.0), 2.8, .3), 'gd')], e, Ff, 18)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -1.6, 0), Ff, sx, .78, P['cu'] if (k == 'l' and not P['two']) else 1.0, 'gd')), .6, ((lambda x, y, z: z < 999, '+1', None),), wd=0, sm_=.3, seam='own')], h, G0, 13))
        up = max(0, (R.B.T @ (h - s_))[1]) / 22; sp = R.T((sx * 15.2, 21.4 + up * 1.6, .6))
        for i in (2, 1, 0):
            c = V(sx * (1.0 + i * 1.8), 2.4 - i * 4.0, 0); r_ = 8.8 - i * 1.1
            p.append(([(ell(O0, (r_, 4.9, r_ * .94)), 'ar', ink((lambda x, y, z: near(y, -2.0, .9), 2, 'gd'), (lambda x, y, z: y < -2.9, 0, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x * sx) * 3), 1, .05), '-1', None)))], sp + R.B @ c, R.B @ rz(-sx * (.10 + i * .26 - up * .4)), 16))
        p.append(([(lock([(sx * 1, 3, 1), (sx * 7.0, 8.0, .6), (sx * 10.8, 15.4, 0), (sx * 10.2, 23.0, -.6)], 3.6, .3), 'gd', ink((lambda x, y, z: near(np.sin(y * .9 - np.abs(x) * .5), 1, .12), '-2', None))), (lock([(sx * 5, 1.6, 2), (sx * 12.2, 4.4, 1.4), (sx * 16.8, 10.4, .8)], 2.9, .3), 'gd')], sp, R.B, 32))
    # 대검: 두 손 아래 초승달 날밑 · 넓은 검은 날 한가운데로 해가 새어 나온다
    BL = 31.0; hp, SQ = sword(P, R); lt = P['lit']
    wd = lambda y: np.interp(-y, [6, 10, BL - 8, BL + 6], [6.4, 5.0, 4.4, .2])
    blade = lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - wd(q[:, 1]), np.abs(q[:, 2]) - 1.5 * np.clip(1 - np.abs(q[:, 0]) / 7.5, .2, 1)), np.maximum(q[:, 1] + 5.4, -q[:, 1] - BL - 6)) * .8
    ck = lambda x, y: x + .9 * np.sin(y * .62) + .4 * np.sin(y * 1.5)
    p.append(([(cap((0, 8.0, 0), (0, -5, 0), 1.5, 1.5), 'ar', ink((lambda x, y, z: np.sin(y * 1.6) > .3, '-1', None))), (gem((0, 9.6, 0), 2.7, 3.0), 'fl', ink((low, 1, None), (lambda x, y, z: x < 0, 2, None))), (blade, 'ar', ink((low, 1, None), (lambda x, y, z: x < -1.6, 2, None), (lambda x, y, z: wd(y) - np.abs(x) < 1.1, 4, None), (lambda x, y, z: near(ck(x, y), 0, 1.25 + lt * 1.3) & (y > -BL + 1), 1, 'fl'), (lambda x, y, z: near(ck(x, y), 0, .62 + lt * 1.1) & (y > -BL + 4), 3, 'fl'))),
        (lock([(0, -4.4, 0), (-6.6, -3.6, 0), (-11.4, -6.4, 0), (-13.0, -11.0, 0)], 2.4, .4), 'gd'), (lock([(0, -4.4, 0), (6.6, -3.6, 0), (11.4, -6.4, 0), (13.0, -11.0, 0)], 2.4, .4), 'gd'), (gem((0, -4.8, 1.6), 2.6, 3.0), 'fl', ink((low, 2, None)))], hp, SQ, 52)) if P['sw'] else None
    # 투구: 각진 얼굴 가리개 · 불타는 눈 · 칼날 다섯 왕관
    HR = R.HR; N = R.neck; h0 = len(p)
    p.append(([(box((0, 5.4, 0), (5.2, 6.4, 5.6), 1.4, .45), 'ar', ink((lambda x, y, z: (z > 1) & near(y - np.abs(x) * .42, 4.6, 1.3) & (np.abs(x) > .8), 0, 'hd'), (lambda x, y, z: (z > 1) & near(np.abs(x), 1.7, .4) & (y < 2.4), 0, None))), (box((0, 3.0, 5.6), (1.2, 5.4, 1.4), .5, .4), 'gd'), (tor((0, .0, 0), 5.0, 1.8), 'gd')], N, HR, 16))
    cr = [(box((0, 10.4, .2), (5.8, 1.6, 6.0), .6, .1), 'gd', ink((lambda x, y, z: near(np.abs(x), 0, .9), 1, 'fl')))]
    for x, h_, lean_ in ((-6.2, 9, -4.0), (-3.6, 9.5, -1.4), (0, 16, 0), (3.6, 9.5, 1.4), (6.2, 9, 4.0)): cr.append((lock([(x, 10.4, 3.4 if abs(x) < 6 else 0), (x + lean_ * .7, 10.4 + h_ * .5, 3), (x + lean_ * .8, 10.4 + h_, 1.6)], 2.0, .3), 'gd'))
    p.append((cr, N, HR, 32)); p[h0:] = grow(p[h0:], 1.14)
    return ground([q_ for q_ in p if q_]), R
def tip(P): P = hands(P); R = Rig(D, P); h, Q = sword(P, R); return h + Q @ V(0, -36, 0) if P['sw'] else R.arm['r'][2]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N = R.neck
    if N[1] > 2 and (L.VIEW @ (R.HR @ V(0, 0, 1)))[2] > .25:
        c = ('#ffffff', '#ffe488', '#e05c18') if P['ey'] else ('#6e3a20', '#3a1c14', '#0e0c18')
        for sx in (-1, 1): stamp(im, pt, {0}, N + R.HR @ (V(sx * 2.5, 5.7, 7) * 1.14), [(0, 0, c[0]), (sx, 0, c[1]), (sx, -1, c[2]), (sx * 2, -1, c[2])], True)
    return im
def frames():
    n = 6; w = lambda i, o=0: sin((i / n + o) * TAU); go = q.go; Y = lambda a, **k: q(fall=(0, a, 0, 0, 0, 0), **k)      # Y(몸을 튼 각): 칠 때만 옆으로 튼다
    M.A['idle'] = [q(lean=.05 + .012 * w(i), y=-.5 * w(i), hl=(HL[0], HL[1] + .5 * w(i), HL[2]), hr=(HR_[0], HR_[1] + .5 * w(i), HR_[2]), ph=i / n * TAU, su=.8 * w(i, .2), head=(.06, 0, 0)) for i in range(n)]
    b = Y(.45, lean=.10, hr=(18, 5, 6), st=(.35, -.55, -.75), hl=(-15, 3, 7), two=0, cp=-5); M.A['run'] = [{**f, 'ph': i / 8 * TAU} for i, f in enumerate(walk(b, 8, 8.5, 4.5, 1.1, 0, sway=.04))]
    HI = dict(two=0, hl=(-16, 5, 8))
    # 해 가르기: 한 손으로 대검을 어깨 뒤까지 넘겼다 땅을 쓸며 휘두른다
    H = Y(.35, F=(.3, -.35, 1), tw=.45, y=-1, hr=(20, 27, 3), st=(.28, .95, .1), lean=-.12, lit=1, fl_=1, cp=4, head=(0, -.4, 0), **HI)
    E_ = Y(.5, F=(-.5, .5, 1), tw=-.6, y=-6, z=5, hr=(12, 9, 18), st=(.95, -.12, .4), lean=.38, lit=1, cp=-14, hl=(-17, 9, -6), two=0, head=(-.25, .5, 0))
    go('slash', [Y(.3, hr=(15, 14, 6), st=(.2, .9, .1), **HI), (H, 1), H], [E_, {**E_, 'lit': 0, 'cp': -8}, {**E_, 'lit': 0, 'cp': -5}])
    # 땅에 꽂기: 두 손으로 거꾸로 치켜들었다 내리꽂는다
    H = q(y=1, hr=(2.6, 31, 8), hl=(-2.6, 29, 8), st=(0, -1, 0), el=(-1.6, .2, .2), er=(1.6, .2, .2), lean=-.14, lit=1, fl_=1.2, head=(-.05, 0, 0), su=2)
    E_ = q(F=(-.1, .1, 2), y=-9, hr=(2.6, 9, 15), hl=(-2.6, 6.5, 15), lean=.42, lit=1, fl_=1.6, cp=-3, head=(-.3, 0, 0), su=1)
    go('plunge', [q(y=-3, lean=.2, hr=(2.6, 15, 13), hl=(-2.6, 12.5, 13)), (H, 1), H], [E_, {**E_, 'fl_': .6}, {**E_, 'fl_': .2, 'lit': 0}])
    # 홍염 고리: 왼손을 치켜들어 등 뒤 해를 부풀린다
    H = q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-17, 13, 9), cu=.2, lean=.12, sk=.82, head=(.1, 0, 0)); E_ = q(two=0, st=(0, -1, .02), hr=(8, 10, 13), hl=(-17, 34, 2), cu=0, lean=-.1, sk=1.22, fl_=2.2, lit=1, y=.6, head=(-.25, 0, 0))
    go('corona', [(H, 1)], [E_, {**E_, 'fl_': 1.4, 'sk': 1.16, 'ph': 2}, {**E_, 'fl_': 1.9, 'sk': 1.2, 'ph': 4}])
    # 홍염 다리: 손바닥으로 땅에서 끌어 올린다
    H = q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-15, -3, 13), cu=.4, lean=.32, y=-3, lit=1, head=(-.05, .1, 0)); E_ = q(two=0, st=(0, -1, .02), hr=(8, 10, 13), hl=(-19, 23, 13), cu=1, lean=-.02, fl_=1.2, head=(-.15, .15, 0))
    go('arch', [(H, 1), H], [E_, {**E_, 'fl_': .8}])
    # 왕관의 칼날: 대검을 가슴 앞에 곧게 세우고 고개를 든다 → 앞을 가리킨다
    H = q(hr=(1.5, 11, 15), st=(0, 1, 0), lean=-.04, lit=1, fl_=1, head=(-.25, 0, 0), su=2); E_ = Y(.4, two=0, hr=(12, 17, 18), st=(.6, .12, .85), hl=(-15, 5, 6), lean=.18, z=2, lit=1, head=(-.12, .1, 0), cp=-6)
    go('crown', [(H, 1), H], [E_, {**E_, 'lit': 0, 'cp': -3}, {**E_, 'lit': 0}])
    # 개기일식: 두 팔을 벌린다 · 해가 커지며 앞으로 넘어온다
    H = q(two=0, sw=1, st=(.25, -1, .1), hr=(17, 8, 9), hl=(-17, 8, 9), cu=.2, lean=.25, y=-3, head=(.25, 0, 0), sk=.9); E_ = q(two=0, st=(.55, -.8, .1), hr=(23, 20, 4), hl=(-23, 20, 4), cu=0, lean=-.16, y=1.5, head=(-.4, 0, 0), sk=1.35, fl_=1.6, lit=1, su=5)
    go('eclipse', [(H, 1), H], [E_, {**E_, 'ph': 2, 'fl_': 1.1}, {**E_, 'ph': 4, 'fl_': 1.7}])
    # 검은 해 강하: 두 손으로 하늘의 해를 붙잡아 끌어내린다
    H = q(sw=1, two=0, gp=0, st=(0, -1, .02), hr=(6, 9, 13), hl=(-14, 33, 2), cu=0, lean=-.18, y=1, head=(-.45, 0, 0), sk=1.3, su=10, fl_=2, lit=1); E_ = q(two=0, st=(0, -1, .02), hr=(6, 8, 14), hl=(-11, -2, 16), cu=1, lean=.5, y=-7, head=(-.35, 0, 0), sk=0, lit=1, cp=-4)
    go('fall', [(H, 2), H], [{**H, 'cu': 1, 'ph': 2}, E_, {**E_, 'ph': 2}, {**E_, 'ph': 3, 'lit': 0}])
    # 그림자 근위: 칼을 세 번 바닥에 찧어 부른다
    up_ = q(hr=(2.6, 18, 13), hl=(-2.6, 15.5, 13), y=.8, lean=0, lit=1); dn = q(hr=(2.6, 9, 14), hl=(-2.6, 6.5, 14), y=-2.5, lean=.16, lit=1, fl_=1)
    go('shades', [(up_, 1), up_], [dn, up_, dn, up_, dn, {**dn, 'lit': 0}])
    # 일식 걸음: 해가 앞으로 넘어와 몸을 삼킨다 → 다른 데서 뱉는다
    go('step', [q(y=-1, lean=.12, sk=1.1), q(y=-2, lean=.2, sk=1.25, head=(.3, 0, 0))], [q(y=-3, lean=.25, head=(.35, 0, 0), ey=0), q(y=-4, lean=.3, head=(.4, 0, 0), ey=0)], back=0); M.A['step'] = M.A['step'][:-1]
    # 꿰뚫기: 칼을 옆구리로 당겨 겨누고 → 온몸으로 내지른다
    H = Y(.4, F=(.45, -.55, 1), tw=.25, y=-6, z=-4, hr=(15, 16, 2), st=(.9, .10, .4), lean=.10, lit=1, fl_=1, head=(-.05, -.2, 0), cp=3); E_ = Y(.7, F=(-.8, .75, 1), tw=-.45, y=-9, z=9, hr=(6, 13, 22), st=(.62, 0, .85), two=0, hl=(-17, 9, -8), lean=.45, lit=1, head=(-.35, .35, 0), cp=-18)
    go('thrust', [Y(.4, tw=.3, hr=(12, 14, 4), st=(.5, .3, .8)), (H, 1), H], [E_, {**E_, 'cp': -10}, {**E_, 'lit': 0, 'cp': -6}])
    # 별 떨구기: 칼끝을 하늘로
    H = q(two=0, hr=(15, 31, 2), st=(.05, 1, 0), hl=(-14, 3, 9), lean=-.08, y=.8, lit=1, fl_=1.4, head=(-.4, 0, 0)); E_ = Y(.3, two=0, hr=(15, 9, 15), st=(.8, -.35, .5), hl=(-15, 5, 5), lean=.3, y=-4, lit=1, cp=-8, head=(-.2, 0, 0))
    go('stars', [(H, 2), H], [E_, {**E_, 'lit': 0, 'cp': -4}])
    # 해시계: 칼을 꽂은 채 두 손을 떼고 버틴다 (바늘이 도는 동안)
    H = q(hr=(2.6, 24, 11), hl=(-2.6, 21.5, 11), y=1, lit=1, fl_=1); E_ = q(hr=(2.6, 9, 14.5), hl=(-2.6, 6.5, 14.5), y=-4, lean=.24, lit=1, fl_=1.3, head=(-.1, 0, 0))
    go('dial', [(H, 1), H], [{**E_, 'ph': i * 1.6, 'fl_': 1.0 + .5 * (i % 2)} for i in range(4)])
    # 금환: 칼로 머리 위에 큰 원을 그린다
    H = [q(two=0, hr=(12 * cos(a) * .5 + 9, 27 + 4 * sin(a), 5), st=(cos(a), sin(a) + .25, .1), hl=(-15, 6, 8), lean=-.04, lit=1, fl_=.8, head=(-.25, 0, 0)) for a in (.1, 1.4, 2.7)]
    go('annular', H, [Y(.2, two=0, hr=(14, 7, 15), st=(.75, -.6, .3), hl=(-17, 12, 9), cu=0, lean=.3, y=-5, lit=1, fl_=1.8, head=(-.2, 0, 0)), Y(.2, two=0, hr=(14, 7, 15), st=(.75, -.6, .3), hl=(-17, 12, 9), cu=0, lean=.28, y=-4.6, fl_=1, head=(-.18, 0, 0))])
    # 해의 눈: 고개를 숙이고 움직이지 않는다 · 등 뒤 해만 커진다
    H = q(lean=.2, y=-2, head=(.45, 0, 0), ey=0, sk=1.05, su=3); E_ = q(lean=.22, y=-2.4, head=(.5, 0, 0), ey=0, sk=1.42, su=9, fl_=.9)
    go('eye', [(H, 1), H], [E_, {**E_, 'ph': 2, 'fl_': .5}, {**E_, 'ph': 4, 'fl_': 1.1}])
    # 쌍둥이 해: 두 손을 모았다 양옆으로 벌린다
    H = q(two=0, sw=1, st=(0, -1, .02), hr=(5, 10, 14), hl=(-4, 16, 16), cu=.4, lean=.14, lit=1, sk=.8, head=(.15, 0, 0)); E_ = q(two=0, st=(.5, -.85, .1), hr=(22, 14, 7), hl=(-23, 16, 7), cu=0, lean=-.08, fl_=1.8, lit=1, head=(-.2, 0, 0))
    go('twins', [(H, 1), H], [E_, {**E_, 'ph': 2, 'fl_': 1}])
    # 새벽의 벽: 칼등으로 옆으로 밀어낸다
    H = Y(.2, tw=.3, F=(.3, -.3, 1), hr=(8, 27, 7), st=(-.95, .22, .1), lean=.0, y=-1, lit=1, fl_=1, head=(0, -.3, 0)); E_ = Y(.35, tw=-.5, F=(-.45, .45, 1), hr=(8, 13, 18), st=(.5, .85, .2), lean=.28, y=-4, z=4, lit=1, cp=-12, head=(-.2, .4, 0), fl_=1.4)
    go('dawn', [(H, 1), H], [E_, {**E_, 'cp': -7, 'fl_': .7}, {**E_, 'lit': 0, 'cp': -4}])
    # 구르는 해: 땅을 긁어 아래에서 위로 퍼올린다
    H = Y(.3, tw=.3, F=(.4, -.4, 1), y=-8, hr=(18, 3, 6), st=(.75, -.5, .1), lean=.4, lit=1, two=0, hl=(-12, 8, 13), head=(-.2, -.2, 0)); E_ = Y(.55, tw=-.35, F=(-.5, .5, 1), y=1, z=4, hr=(14, 31, 9), st=(.35, .95, .1), two=0, hl=(-17, 5, -3), lean=-.1, lit=1, cp=-15, head=(-.15, .3, 0), fl_=1.6)
    go('roll', [(H, 1), H], [E_, {**E_, 'cp': -8, 'fl_': .8}, {**E_, 'lit': 0, 'cp': -5}])
    # 물러서라: 왼손바닥을 밀어낸다
    H = q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-13, 15, -3), cu=1, tw=-.35, lean=0, lit=1, head=(0, .3, 0)); E_ = q(two=0, st=(0, -1, .02), hr=(8, 10, 12), hl=(-11, 17, 21), cu=0, tw=.2, lean=.2, z=2, lit=1, fl_=2.0, cp=-3, head=(-.1, -.1, 0))
    go('pulse', [(H, 1)], [E_, {**E_, 'fl_': 1}, {**E_, 'fl_': .4, 'lit': 0}])
    # 빈틈: 칼을 짚고 한쪽 무릎 · 해는 꺼져 간다
    K_ = lambda **k: q(**{**dict(F=(-.55, .25, 0), y=-13, lean=.34, hr=(2.6, 16, 13), hl=(-2.6, 13.5, 13), head=(.35, 0, 0), kl=(-.3, -.5, 1), ey=0, sk=.7, su=-6), **k})
    M.A['dazed'] = [K_(y=-13 - .6 * sin(i / 4 * TAU), ph=i / 4 * TAU, head=(.38 + .05 * sin(i / 4 * TAU), 0, 0), sk=.7 + .04 * (i % 2)) for i in range(4)]
    M.A['hit'] = [q(lean=-.14, z=-2, head=(-.2, .2, .1), fl_=1.4, two=0, st=(0, -1, .02), hl=(-16, 12, 8), cu=0), q(lean=0)]
    # 쓰러짐: 무릎 → 다시 일어서려다 → 해가 부서져 꺼지고 → 칼을 짚은 채 굳는다 (왕은 눕지 않는다)
    M.A['death'] = [q(lean=-.2, z=-3, head=(-.35, .2, .1), fl_=2, two=0, st=(.1, -1, .02), hl=(-18, 15, 6), cu=0), K_(sk=1.0, su=0, fl_=1.5, ey=1), K_(y=-7, lean=.2, head=(-.1, 0, 0), ey=1, lit=1, sk=1.15, su=2, fl_=2.4), K_(y=-12, ey=1, sk=.8, su=-3), K_(y=-14, sk=.45, su=-10, head=(.5, 0, 0)), K_(y=-14.6, sk=.2, su=-16, head=(.62, 0, 0)), K_(y=-15, sk=0, head=(.7, 0, 0), lean=.42)]
    return M.A
A = frames()
if __name__ == '__main__': print(M.beat); main(render, A, 'eclipseKing3', 'u_eclipseKing3', tip=tip)
