"""100층 일식의 왕 동작 (lastKing · u_eclipseKing3 · 2026-12-25 다시): 생김새는 tools/boss_deep.py 101 (사용자 확정) 그대로 · 동작만 기술마다 새로
등 뒤의 검은 해는 여기서 그리지 않는다 — 떠났다가 돌아오는 것이라 따로 그린 그림(tools/fx_eclipse.py sun)을 게임이 pts[0] 자리에 놓는다 (render/eclipsefx.js)
pl = 땅에 꽂아 두고 손을 뗀 대검 · cr = 왕관의 칼날(0이면 날아가고 없다)      python3 tools/boss_eclipse.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_puff import ground, Poser
def SET(): setup(196, 168, 98, 138, {'ar': ['#07060f', '#15122a', '#292248', '#483c70', '#8074a8'], 'gd': ['#321a0c', '#744818', '#c08830', '#f4cc64', '#fff8cc'], 'ca': ['#0a0616', '#1a0e30', '#301850', '#542a78', '#8848a0'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'fl': ['#8c2414', '#e05c18', '#ffa830', '#ffe488', '#ffffff'], 'hd': ['#020206', '#06050c', '#0e0c18', '#1c1828', '#302a40'], 'gl': ['#3c68c0', '#7cc0f8', '#d0f0ff', '#ffffff', '#ffffff']}, outline=(4, 3, 10), yaw=.16, pitch=.08, rim=('ar', 'gd', 'ca'), z=.80)
SET()
D = dict(hip=27, hw=6.4, sh=(14.6, 21.0), neck=23.0, arm=(11.4, 11), leg=(13.6, 13), ank=2.8)
HL, HR_ = (-2.6, 8.2, 13.6), (2.6, 10.8, 13.8)
M = Moves(D, {'st': (0, -1, 0), 'sw': 1, 'gp': 0, 'two': 1, 'cp': 0, 'cu': 1, 'lit': 0, 'fl_': 0., 'ey': 1, 'cr': 1, 'pl': None, 'el': (-1.6, -.55, .2), 'er': (1.6, -.55, .2)}, lean=.05)
q = Poser(M, 10.0, {'hl': HL, 'hr': HR_, 'st': (0, -1, 0)})
def sc(f, k): return lambda v: f(v / k) * k
def hands(P):      # st = 칼끝 쪽 (세상 자리) · two: 왼손이 손잡이를 함께 잡는다
    P = dict(P); d = V(*P['st']); d = V(.85, .3, .3) if np.linalg.norm(d) < .3 else d; d = d / np.linalg.norm(d); P['st'] = tuple(d)
    if P['two'] and d[1] > -.98: P['hl'] = tuple(V(*P['hr']) - (ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'])).T @ d * 5.0)
    return P
def sword(P, R):
    if P['pl']: return R.g + R.G @ V(*P['pl']), R.G      # 꽂아 둔 칼은 몸이 움직여도 그 자리
    d = R.G @ V(*P['st']); h = (R.arm['l'][2] + R.arm['r'][2]) / 2 + V(0, 0, .6) if P['two'] and P['st'][1] <= -.98 else R.arm['r'][2] - d * 1.5 + V(0, 0, .6)
    return h + d * P['gp'], (R.G if P['st'][1] <= -.98 else frame(O0, -d, L.VIEW.T @ V(0, 0, 1)))
def build(P):
    P = hands(P); R = Rig(D, P); p = []; ph = P['ph']; V_ = L.VIEW.T
    low = lambda x, y, z: z < 999; neb = lambda x, y: np.sin(x * .23 + np.sin(y * .19) * 1.9) * np.sin(y * .20 + np.abs(x) * .10 + 1)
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
    for x, h_, lean_ in () if P['cr'] < .5 else ((-6.2, 9, -4.0), (-3.6, 9.5, -1.4), (0, 16, 0), (3.6, 9.5, 1.4), (6.2, 9, 4.0)): cr.append((lock([(x, 10.4, 3.4 if abs(x) < 6 else 0), (x + lean_ * .7, 10.4 + h_ * .5, 3), (x + lean_ * .8, 10.4 + h_, 1.6)], 2.0, .3), 'gd'))
    p.append((cr, N, HR, 32)); p[h0:] = grow(p[h0:], 1.14)
    return ground([q_ for q_ in p if q_]), R
def tip(P): P = hands(P); R = Rig(D, P); h, Q = sword(P, R); return h + Q @ V(0, -36, 0) if P['sw'] else R.arm['r'][2]
def pts(P):      # 해가 뜨는 자리(등 뒤) · 투구 · 왼손 · 가슴의 불씨
    P = hands(P); R = Rig(D, P); return [R.g + R.G @ V(P['pel'][0] * .5, D['hip'] + 32.6 + P['pel'][1] * .6, 0), R.neck + R.HR @ V(0, 6, 7), R.arm['l'][2], R.T((0, 16, 8))]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N = R.neck
    if N[1] > 2 and (L.VIEW @ (R.HR @ V(0, 0, 1)))[2] > .25:
        c = ('#ffffff', '#ffe488', '#e05c18') if P['ey'] else ('#6e3a20', '#3a1c14', '#0e0c18')
        for sx in (-1, 1): stamp(im, pt, {0}, N + R.HR @ (V(sx * 2.5, 5.7, 7) * 1.14), [(0, 0, c[0]), (sx, 0, c[1]), (sx, -1, c[2]), (sx * 2, -1, c[2])], True)
    return im
def frames():
    n = 6; w = lambda i, o=0: sin((i / n + o) * TAU); go = q.go; Y = lambda a, **k: q(fall=(0, a, 0, 0, 0, 0), **k)      # Y(몸을 튼 각): 칠 때만 옆으로 튼다
    PL = dict(two=0, pl=(15.5, 37.4, 10), sw=1)      # 대검은 오른쪽 곁에 꽂아 두고 두 손을 쓴다
    HI = dict(two=0, hl=(-16, 5, 8))
    M.A['idle'] = [q(lean=.05 + .012 * w(i), y=-.5 * w(i), hl=(HL[0], HL[1] + .5 * w(i), HL[2]), hr=(HR_[0], HR_[1] + .5 * w(i), HR_[2]), ph=i / n * TAU, head=(.06, 0, 0)) for i in range(n)]
    b = Y(.45, lean=.10, hr=(18, 5, 6), st=(.35, -.55, -.75), hl=(-15, 3, 7), two=0, cp=-5); M.A['run'] = [{**f, 'ph': i / 8 * TAU} for i, f in enumerate(walk(b, 8, 8.5, 4.5, 1.1, 0, sway=.04))]
    # 해 가르기: 한 손으로 대검을 어깨 뒤까지 넘겼다가 → 땅을 쓸며 휘두른다
    H = Y(.35, F=(.3, -.35, 1), tw=.5, y=-1, z=-2, hr=(20, 28, 2), st=(.24, .97, .05), lean=-.14, lit=1, cp=4, head=(0, -.45, 0), **HI)
    E_ = Y(.5, F=(-.5, .5, 1), tw=-.6, y=-6, z=5, hr=(12, 9, 18), st=(.95, -.12, .4), lean=.38, lit=1, cp=-15, hl=(-17, 9, -6), two=0, head=(-.25, .5, 0)); SE = {**E_, 'lit': 0, 'cp': -6}
    go('slash', [Y(.3, hr=(15, 14, 6), st=(.2, .9, .1), **HI), (H, 1), H], [(E_, 2), {**E_, 'cp': -9}, SE])
    # 되가르기: 칼끝을 땅에 끌며 반대로 감았다가 → 아래에서 위로 올려 벤다
    H = Y(.35, F=(.4, -.35, 1), tw=-.9, y=-6, hr=(-4, 4, 16), st=(-.88, -.34, .32), two=0, hl=(-15, 12, -4), lean=.40, lit=1, cp=-3, head=(-.12, .75, 0))
    E_ = Y(.45, F=(-.45, .5, 1), tw=.55, y=.5, z=4, hr=(19, 26, 5), st=(.62, .78, .10), two=0, hl=(-16, 4, 9), lean=-.02, lit=1, cp=-17, head=(-.1, -.45, 0))
    go('back', [{**lerp(SE, H, .5), 'st': (.1, -.5, .85)}, (H, 1), H], [(E_, 2), {**E_, 'cp': -10}, {**E_, 'lit': 0, 'cp': -5}])
    # 꽂기: 두 손으로 거꾸로 치켜들었다가 → 온몸으로 내리꽂는다 → 꽂은 채 버틴다
    H = q(y=1.5, hr=(2.6, 32, 7), hl=(-2.6, 30, 7), st=(0, -1, 0), el=(-1.6, .2, .2), er=(1.6, .2, .2), lean=-.18, lit=1, head=(-.1, 0, 0), cp=3)
    E_ = q(F=(-.1, .1, 2.4), y=-10, hr=(2.6, 9, 15), hl=(-2.6, 6.5, 15), lean=.46, lit=1, cp=-6, head=(-.34, 0, 0))
    go('plunge', [q(y=-3, lean=.2, hr=(2.6, 15, 13), hl=(-2.6, 12.5, 13)), (H, 1), H], [(E_, 1), {**E_, 'cp': -3}, {**E_, 'lit': 0}, {**E_, 'lit': 0, 'y': -9.4}])
    # 물러서라: 왼손바닥을 뒤로 뺐다가 → 밀어낸다
    H = q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-13, 15, -5), cu=1, tw=-.45, lean=-.04, lit=1, head=(0, .4, 0)); E_ = q(F=(-.35, .3, 1), two=0, st=(0, -1, .02), hr=(8, 10, 12), hl=(-9, 18, 22), cu=0, tw=.3, lean=.24, z=3, lit=1, cp=-7, head=(-.12, -.15, 0))
    go('pulse', [(H, 1)], [E_, {**E_, 'cp': -4}, {**E_, 'lit': 0, 'cp': -2}])
    # 홍염 다리: 무릎을 굽혀 손바닥을 땅에 댔다가 → 불의 다리를 끌어 올린다
    H = q(F=(.25, -.3, 2), two=0, st=(0, -1, .02), hr=(8, 7, 13), hl=(-15, -9, 14), cu=.1, lean=.46, y=-8, lit=1, head=(-.05, .2, 0)); E_ = q(two=0, st=(0, -1, .02), hr=(8, 10, 13), hl=(-27, 34, 9), cu=0, lean=-.05, y=.5, lit=1, head=(-.2, .2, 0), cp=-6)
    go('arch', [(H, 1), H], [(E_, 1), {**E_, 'cp': -3}, {**E_, 'cu': .8}], back=0)
    # 왕관의 칼날: 고개를 숙이고 왕관에 손을 얹었다가 → 손을 뻗으면 칼날 다섯이 날아간다 (그동안 맨왕관) → 되돌아온다
    H = q(**PL, hl=(-6.5, 35, 9), hr=(15, 8, 9), cu=.4, el=(-1.6, .2, .3), lean=.14, y=-1.5, head=(.34, .1, 0), lit=1); E_ = Y(.3, **PL, hl=(-22, 22, 20), hr=(16, 6, 8), cu=0, cr=0, tw=.2, lean=.10, z=2, head=(-.16, 0, 0), cp=-8)
    go('crown', [q(**PL, hl=(-13, 14, 12), hr=(15.5, 9, 9), head=(.1, 0, 0)), (H, 1), H], [E_, {**E_, 'cp': -4, 'ph': 2}, {**E_, 'cp': -5, 'cu': .6, 'hl': (-22, 20, 19), 'ph': 4}, {**E_, 'cr': 1, 'hl': (-13, 14, 12), 'cp': -3}])
    # 타오르는 해: 몸을 웅크려 두 팔을 가슴에 모았다가 → 두 팔을 활짝 벌려 하늘을 연다 (그림자가 길게 눕는다)
    H = q(F=(.1, -.1, 1), **PL, hl=(5, 13, 13), hr=(-5, 15, 13), cu=1, lean=.40, y=-6, head=(.42, 0, 0), cp=4, lit=1); E_ = q(F=(-.1, .1, 3), **PL, hl=(-32, 34, 1), hr=(32, 34, 1), cu=0, lean=-.20, y=1.5, head=(-.5, 0, 0), cp=-7, lit=1)
    go('flare', [q(**PL, hl=(-12, 6, 10), hr=(12, 6, 10), lean=.16, y=-2), (H, 1), H], [(E_, 1), {**E_, 'ph': 2, 'cp': -11}, {**E_, 'ph': 4, 'cp': -6}, {**E_, 'ph': 6, 'cp': -10}], back=0)
    # 개기일식: 왼손을 곧게 뻗어 손바닥으로 해를 가리고 → 움켜쥔다
    H = q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-19, 43, 2), cu=0, el=(-1.6, .6, 0), lean=-.16, y=1, head=(-.5, .12, 0), lit=1); E_ = q(two=0, st=(0, -1, .02), hr=(8, 8, 13), hl=(-7, 17, 16), cu=1, lean=.16, y=-2.5, head=(.2, 0, 0), lit=0, cp=-5)
    go('eclipse', [q(two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-15, 18, 12), cu=0, head=(-.15, 0, 0)), (H, 1), H], [(E_, 1), {**E_, 'ph': 2}, {**E_, 'ph': 4, 'cp': -8}], back=0)
    # 검은 해 강하: 두 팔을 하늘 끝까지 뻗어 붙잡고 → 온몸으로 끌어내린다 → 해를 잃고 무릎이 꺾인다
    H = q(F=(-.15, .15, 2), **PL, hl=(-16, 43, 2), hr=(16, 43, 2), cu=.2, el=(-1.6, .5, 0), er=(1.6, .5, 0), lean=-.2, y=2.5, head=(-.55, 0, 0), lit=1, cp=3); G_ = {**H, 'cu': 1, 'y': 0, 'lean': -.08, 'hl': (-14, 38, 6), 'hr': (14, 38, 6)}; E_ = q(F=(-.35, .35, 3), **PL, hl=(-10, -3, 18), hr=(10, -3, 18), cu=1, lean=.62, y=-10, head=(-.2, 0, 0), lit=1, cp=-9)
    go('fall', [q(**PL, hl=(-14, 20, 10), hr=(14, 20, 10), cu=0, head=(-.3, 0, 0)), (H, 1), {**H, 'ph': 2}], [G_, {**G_, 'y': -1.2, 'ph': 2}, (E_, 1), {**E_, 'cp': -5}], back=0)
    # 왕의 그림자: 칼끝을 발치에 대고 제 그림자를 둥글게 도려낸다 → 칼끝에 걸어 일으킨다
    H = Y(.15, F=(.2, -.2, 2), tw=-.7, y=-7, hr=(-3, 5, 15), st=(-.78, -.55, .32), two=0, hl=(-15, 13, 0), lean=.44, lit=1, head=(.25, .5, 0), cp=2); E_ = Y(.3, F=(-.3, .35, 2), tw=.25, y=-6, hr=(17, 5, 11), st=(.80, -.52, .30), two=0, hl=(-16, 8, 6), lean=.34, lit=1, head=(.2, -.35, 0), cp=-12); U_ = Y(.3, tw=.3, y=0, hr=(17, 20, 9), st=(.72, .62, .25), two=0, hl=(-15, 4, 8), lean=-.02, lit=1, head=(-.05, -.4, 0), cp=-7)
    go('shades', [Y(.1, hr=(4, 9, 15), st=(-.35, -.9, .25), lean=.25, y=-3, **HI), (H, 1), H], [(E_, 2), {**E_, 'cp': -8}, (U_, 1), U_])
    # 일식 걸음: 망토를 끌어 얼굴을 가리면 해가 앞으로 넘어와 삼킨다
    go('step', [q(y=-1, lean=.12, two=0, st=(0, -1, .02), hr=(8, 9, 13), hl=(-13, 13, 13), cu=1), q(y=-3, lean=.24, two=0, st=(0, -1, .02), hr=(8, 7, 13), hl=(3, 21, 14), cu=1, head=(.3, .2, 0), cp=8)], [q(y=-5, lean=.32, two=0, st=(0, -1, .02), hr=(8, 6, 13), hl=(5, 22, 13), cu=1, head=(.42, .2, 0), cp=10, ey=0)], back=0)
    # 꿰뚫기: 칼을 옆구리로 당겨 겨누고 → 온몸으로 내지른다
    H = Y(.4, F=(.45, -.55, 1), tw=.3, y=-7, z=-5, hr=(15, 15, 0), st=(.92, .06, .38), two=0, hl=(3, 15, 17), cu=0, lean=.12, lit=1, head=(-.05, -.25, 0), cp=4); E_ = Y(.7, F=(-.8, .75, 1), tw=-.45, y=-9, z=9, hr=(6, 13, 22), st=(.62, 0, .85), two=0, hl=(-17, 9, -8), lean=.45, lit=1, head=(-.35, .35, 0), cp=-20)
    go('thrust', [Y(.4, tw=.3, hr=(12, 14, 4), st=(.5, .3, .8)), (H, 1), H], [(E_, 1), {**E_, 'cp': -12}, {**E_, 'lit': 0, 'cp': -7}])
    # 해와 달: 두 손을 가슴 앞에 모아 해를 쥐었다가 → 양옆으로 갈라 던진다
    H = q(F=(-.05, .05, 1), **PL, hl=(-3.5, 15, 17), hr=(3.5, 15, 17), cu=.5, lean=.18, y=-2, head=(.25, 0, 0), lit=1); E_ = q(F=(-.3, .3, 5), **PL, hl=(-36, 20, 4), hr=(36, 20, 4), cu=0, lean=.10, y=-6, head=(-.12, 0, 0), lit=1, cp=-4)
    go('twins', [q(**PL, hl=(-11, 12, 14), hr=(11, 12, 14), cu=0), (H, 1), H], [(E_, 1), {**E_, 'ph': 2, 'cp': -7}, {**E_, 'ph': 4, 'cp': -5}], back=0)
    # 새벽: 꿇었던 무릎을 펴고 일어나 → 칼로 지평선을 가리킨다 → 빛이 지나가면 해가 다시 뜬다
    K_ = lambda **k: q(**{**dict(F=(-.55, .25, 0), y=-13, lean=.34, hr=(2.6, 16, 13), hl=(-2.6, 13.5, 13), head=(.35, 0, 0), kl=(-.3, -.5, 1), ey=0, lit=0), **k})
    H = Y(.25, tw=.45, F=(-.1, .2, 2), two=0, hr=(25, 20, 6), st=(1, .06, .08), hl=(-14, 6, 8), lean=-.03, y=0, head=(-.05, -.6, 0), lit=1, cp=-8); E_ = q(two=0, st=(0, -1, .02), hr=(8, 10, 13), hl=(-20, 24, 7), cu=0, lean=-.14, y=1, head=(-.42, 0, 0), lit=1, cp=-15)
    go('dawn', [K_(y=-8, lean=.24, head=(.1, 0, 0), ey=1), (H, 1), H], [{**H, 'cp': -12, 'ph': 2}, {**H, 'cp': -9, 'ph': 4}, (E_, 1), {**E_, 'cp': -9}])
    # 숨 고르기: 두 손으로 칼에 기대 어깨로 숨을 쉰다
    M.A['rest'] = [q(F=(-.12, .14, 1), y=-5.5 - .9 * w(i), lean=.40 + .04 * w(i), hr=(2.6, 14 + .6 * w(i), 14), hl=(-2.6, 11.5 + .6 * w(i), 14), ph=i / n * TAU, head=(.32 + .05 * w(i, .1), 0, 0), cp=-3) for i in range(n)]
    # 빈틈: 해를 잃고 칼을 짚은 채 한쪽 무릎을 꿇는다
    M.A['dazed'] = [K_(y=-13 - .7 * sin(i / 4 * TAU), ph=i / 4 * TAU, head=(.42 + .06 * sin(i / 4 * TAU), 0, 0)) for i in range(4)]
    # 포효 (단계 전환): 칼을 낮게 끌어당겨 웅크렸다가 → 하늘로 치켜든다
    R0 = q(F=(-.35, .35, 2), y=-9, lean=.5, two=0, hr=(14, 3, 8), st=(-.35, .9, -.2), hl=(-13, 3, 13), head=(.2, 0, 0), lit=1, cp=5); R1 = q(F=(-.3, .3, 2), y=1, lean=-.2, two=0, hr=(11, 33, 2), st=(.06, 1, 0), hl=(-21, 12, 5), cu=1, head=(-.5, 0, 0), lit=1, cp=-15)
    M.A['roar'] = [q(y=-4, lean=.28, two=0, hr=(12, 9, 9), st=(-.1, 1, 0), hl=(-14, 5, 10)), R0, {**R0, 'y': -10}, *seq(R0, (R1, 1))[1:], {**R1, 'cp': -21, 'ph': 2}, {**R1, 'cp': -17, 'ph': 4}, {**R1, 'cp': -21, 'ph': 6}, {**R1, 'cp': -14, 'ph': 8}, q(y=.5, two=0, hr=(9, 20, 9), st=(0, 1, 0), hl=(-10, 14, 10)), q(y=-2, lean=.14)]
    # 등장: 거대한 해를 바라보고 등진 채 서 있다가 → 천천히 돌아서서 → 칼을 땅에 짚는다
    B = lambda a, **k: q(**{**dict(fall=(0, a, 0, 0, 0, 0), two=0, hr=(17, 4, 4), st=(.12, -1, .1), hl=(-15, 3, 4), ey=0, lit=0, lean=.02), **k})
    M.A['intro'] = [B(pi, cp=2), B(pi, cp=-2, ph=2, head=(-.12, 0, 0)), B(pi, cp=1, ph=4, head=(-.2, 0, 0)), B(pi, cp=-3, ph=6, head=(-.1, 0, 0)), B(pi * .8, cp=-9, ph=7), B(pi * .55, cp=-14, ph=8), B(pi * .28, cp=-13, ph=9), B(.05, cp=-8, ph=10, ey=0), q(hr=(2.6, 19, 13), hl=(-2.6, 16.5, 13), y=.8, lean=0, ey=0, cp=-4), q(hr=(2.6, 9.5, 14), hl=(-2.6, 7, 14), y=-2, lean=.12, ey=1, lit=1), q(hr=(2.6, 10, 14), hl=(-2.6, 7.5, 14), y=-1, lean=.08, ey=1, lit=1, ph=2)]
    M.A['hit'] = [q(lean=-.16, z=-2, head=(-.2, .2, .1), two=0, st=(0, -1, .02), hl=(-16, 12, 8), cu=0), q(lean=0)]
    # 쓰러짐: 무릎 → 다시 일어서려다 → 해가 부서져 꺼지고 → 칼을 짚은 채 굳는다 (왕은 눕지 않는다)
    M.A['death'] = [q(lean=-.22, z=-3, head=(-.35, .2, .1), two=0, st=(.1, -1, .02), hl=(-18, 15, 6), cu=0), K_(ey=1, lit=1), K_(y=-7, lean=.2, head=(-.1, 0, 0), ey=1, lit=1), K_(y=-5, lean=.12, head=(-.3, 0, 0), ey=1, lit=1, cp=-6), K_(y=-12, ey=1), K_(y=-14, head=(.5, 0, 0)), K_(y=-14.6, head=(.62, 0, 0)), K_(y=-15, head=(.7, 0, 0), lean=.42)]
    return M.A
A = frames()
if __name__ == '__main__': print(M.beat); main(render, A, 'eclipseKing3', 'u_eclipseKing3', tip=tip, pts=pts)
