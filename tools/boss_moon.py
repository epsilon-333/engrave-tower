"""95층 부서진 달의 기사 동작 (highPriest · u_moonKnight3 · 2026-12-22): 기본 모습은 tools/boss_deep.py 953 (사용자 확정) 그대로
느리지만 엄청 강력하게 · 동작은 절도 있게 = 크게 들고 → 딱 멈췄다가 → 한 번에 내려치고 → 멈춰 선다.   python3 tools/boss_moon.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_puff import ground, Poser
def SET(): setup(190, 150, 92, 122, {'mo': ['#2c2c48', '#545878', '#8c94ac', '#c4ccd4', '#fbfbf0'], 'vo': ['#06050f', '#11102a', '#201c46', '#38306c', '#5c5098'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'gd': ['#3c2418', '#7c5428', '#bc8c3c', '#eccc70', '#fff6c8'], 'gl': ['#2c5cb0', '#64b4f4', '#c8f0ff', '#ffffff', '#ffffff']}, outline=(8, 7, 20), yaw=.62, pitch=.14, rim=('mo', 'vo', 'gd'), z=.80)
SET()
D = dict(hip=26, hw=5.6, sh=(12.4, 17.0), neck=18.0, arm=(10, 10), leg=(13, 12.6), ank=2.6)
HL, HR_, ST = (-15, 3.0, 9), (17, 8, 8), (.10, 1, .02)
M = Moves(D, {'st': ST, 'ax': 1, 'gp': 0, 'two': 0, 'cp': -9, 'bl': 1, 'lit': 0, 'fl_': 1.0, 'up_': 0., 'ey': 1, 'glo': 0}, lean=.20)
q = Poser(M, 7.6, {'hl': HL, 'hr': HR_, 'st': ST})
def hands(P):
    P = dict(P); d = V(*P['st']); d = d / np.linalg.norm(d); P['st'] = tuple(d)
    if P.get('two'): P['hl'] = tuple(V(*P['hr']) + (ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'])).T @ d * P['two'])
    return P
def shaft(P, R):      # 날은 언제나 보는 쪽으로 눕는다 · bl -1이면 날을 뒤집는다
    d = R.G @ V(*P['st']); return R.arm['r'][2] + V(0, 0, .8) + d * P['gp'], frame(O0, d, L.VIEW.T @ V(0, 0, 1)) @ (ry(pi) if P['bl'] < 0 else G0)
def build(P):
    P = hands(P); R = Rig(D, P); p = []; ph = P['ph']; lit = P['lit']
    crat = lambda x, y, z: (np.sin(x * 1.1 + 2) * np.sin(y * 1.0 + z * .7) > .72); CR = (crat, '-1', None); st = (lambda x, y, z: star(x, y, .965), 2, 'gl')
    cape(p, R, P, 'vo', 10, 19, min(38, max(12, R.T((0, 17, 0))[1] - 1)), back=-5.4, ph=1.0 + ph, sway=P['cp'], top=17, n=11, rag=8, th=.9, rules=((lambda x, y, z: near(np.sin(x * .6 + y * .12), 1, .3), '+1', None), (lambda x, y, z: np.sin(x * .3 + y * .2) * np.sin(y * .26 + 1) > .45, 1, 'ne'), (lambda x, y, z: np.sin(x * .3 + y * .2) * np.sin(y * .26 + 1) > .75, 2, 'ne'), st))
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(-.1) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.4, 3.6), 'vo'), (rock((0, l1 * .42, 1.6), (4.2, 5.0, 3.8), .74, 3 + sx), 'mo', ink(CR))], a, frame(a, kn, kf), 18))
        p.append(([(rock((0, l2 * .54, .6), (4.4, 6.0, 4.4), .72, 7 + sx), 'mo', ink(CR, (lambda x, y, z: near(x + np.sin(y * 1.3) * .7, .6, .4) & (z > 0), 1 if lit else 0, 'gl' if lit else None))), (rock((0, .2, 2.6), (3.8, 3.6, 2.8), .70, 5), 'mo'), (tor((0, l2 * .9, 0), 3.6, 1.2), 'gd')], kn, frame(kn, f, kf), 17)); p.append(([(box((0, -.4, 2.2), (3.9, 2.4, 6.0), 1.0, .3), 'mo', ink((lambda x, y, z: near(z, 4, .5), 0, None)))], f, FR, 13))
    w_ = -1.4 + (1.6 if lit else 0)      # 옆구리의 밤하늘: 힘을 모으면 틈이 벌어져 빛난다
    hole = lambda x, y, z: x * .8 + y * .55 + np.sin(y * 1.9) * 1.0 < w_
    p.append(([(box((0, 11.4, 0), (10.4, 7.6, 7.0), 1.6, .4), 'mo', ink(CR, (lambda x, y, z: near(x, 0, .5) & (z > 0) & (y > 5), 0, None), (lambda x, y, z: near(y - np.abs(x) * .4, 7.4, .5) & (z > 0), 0, None), (lambda x, y, z: hole(x, y - 9, z), 1, 'vo'), (lambda x, y, z: hole(x, y - 9, z) & (np.sin(x * .9) * np.sin(y * .8) > .3), 1 + lit, 'ne'), (lambda x, y, z: hole(x, y - 9, z) & star(x, y, .9), 2, 'gl'), (lambda x, y, z: near((x * .8 + (y - 9) * .55 + np.sin((y - 9) * 1.9) * 1.0), w_ + .4, .55), 1 + lit, 'gl'))), (ell((0, 3.2, 0), (6.2, 5.4, 5.0)), 'vo', ink(st)), (tor((0, .6, 0), 6.8, 1.8), 'gd'), (box((0, -5.4, 5.6), (3.2, 7.4, .9), .4, -.2), 'vo', ink((lambda x, y, z: np.abs(x) > 2.3, 2, 'gd'), (lambda x, y, z: np.hypot(x, y + 5) < 1.6, 2, 'gl')))], R.T(O0), R.B, 28))
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.6, 3.0), 'vo', ink(st))], s_, Fu, 16)); p.append(([(rock((0, l2 * .5, 0), (4.4, 5.4, 4.4), .74, 21 + sx), 'mo', ink(CR, (lambda x, y, z: near(x - np.sin(y) * .7, 0, .4) & (z > 0), 1 + lit, 'gl'))), (tor((0, l2 * .95, 0), 3.0, 1.1), 'gd')], e, Ff, 16)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -.8, 0), Ff, sx, .72, 1.0 if k == 'r' or P['two'] else P.get('cu', 1.0), 'vo')), .6, wd=0, sm_=.3, seam='own')], h, G0, 13))
        up = max(0, (R.B.T @ (h - s_))[1]) / 20
        p.append(([(rock((0, 0, 0), (7.4, 5.6, 7.0), .72, 31 + sx), 'mo', ink((lambda x, y, z: np.hypot(x * sx - 1.5, z - 3) < 2.0, '-1', None), (lambda x, y, z: y < -3.0, 0, None))), *([(lock([(1, 3, 0), (6, 8, 0), (6.6, 14.4, 0), (3.4, 18.4, 0)], 3.0, .4), 'mo')] if sx > 0 else [])], R.T((sx * 12.6, 18.2 + up * 1.4, 0)), R.B @ rz(-sx * (.2 - up * .45)), 20))
    for i, (x, y, z, r_, sd) in enumerate(((-21, 24, 0, 2.7, 1), (-24.5, 17, -2, 1.9, 2), (-19, 30, -2, 1.7, 3), (-22, 9, 2, 1.5, 4))):      # 떠 있는 달 조각: 힘을 모으면 몸에 붙고 · 치면 흩어진다
        f_ = P['fl_']; o = R.T((x * (.55 + .45 * f_), 14 + (y - 14) * (.6 + .4 * f_), z)) + V(0, sin(ph + i * 1.7) * 1.2 + P['up_'] * (4 + i * 3), 0); o[1] = max(o[1], r_)
        p.append(([(rock(O0, (r_ * 1.2, r_, r_), .66, sd), 'mo')], o, G0, r_ * 2))
    HR = R.HR; N = R.neck; h0 = len(p)
    p.append(([(rock((0, 5.6, 0), (5.4, 6.2, 5.8), .80, 41), 'mo', ink((lambda x, y, z: (z > 1) & near(y - np.abs(x) * .22, 5.4, 1.35), 0, 'vo'), (lambda x, y, z: (z > 1) & near(x, 0, .8) & (y < 6) & (y > 0), 0, 'vo'))), (box((0, 8.6, 4.4), (5.0, 1.3, 1.8), .5), 'gd')], N, HR, 16))
    p.append(([(lock([(-8.6, 20.4, 0), (-7.4, 13.6, 1), (0, 9.8, 3), (7.4, 13.6, 1), (8.6, 20.4, 0)], 2.4, 2.4), 'mo'), (cone((-8.4, 19, 0), (-6.0, 26, 0), 2.4, .3), 'mo'), (cone((8.4, 19, 0), (6.0, 26, 0), 2.4, .3), 'mo')], N, HR, 32)); p[h0:] = grow(p[h0:], 1.12)
    if P['ax']:
        cres = lambda c, r1, r2, dx, dy, th: (lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 1] - c[1]) - r1, np.maximum(r2 - np.hypot(q[:, 0] - c[0] - dx, q[:, 1] - c[1] - dy), np.abs(q[:, 2]) - th)) * .9)
        o, Q = shaft(P, R); g_ = P['glo']
        p.append(([(cap((0, -30, 0), (0, 30, 0), 1.35, 1.35), 'gd', ink((lambda x, y, z: np.sin(y * .7) > .82, '-2', None))), (cres((3.0, 25, 0), 14.6, 13.6, -6.4, 2.4, 1.3), 'mo', ink((lambda x, y, z: np.abs(z) < 99, 2 + g_, None), (lambda x, y, z: np.hypot(x - 3, y - 25) > 13.0 - g_ * 2, 4 if not g_ else 2, None if not g_ else 'gl'), (lambda x, y, z: np.hypot(x + 3.4, y - 27.4) < 14.6 + g_, 1 + g_, 'gl'), (lambda x, y, z: crat(x, y, z) & (np.hypot(x - 3, y - 25) < 12) & (g_ == 0), 1, None))), (gem((0, 27, 1), 2.4, 3.8), 'gl', ink((lambda x, y, z: np.abs(z) < 99, 1 + g_, None), (lambda x, y, z: x < 0, 2 + g_, None))), (cone((0, 30, 0), (0, 37, 0), 1.6, .3), 'gd')], o, Q, 60))
    return ground(p), R
def tip(P): P = hands(P); R = Rig(D, P); o, Q = shaft(P, R); return o + Q @ V(9, 27, 0) if P['ax'] else R.arm['r'][2]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N = R.neck + R.HR @ (V(0, 6.0, 7) * 1.12)
    if N[1] > 2 and (R.HR @ V(0, 0, 1) @ L.VIEW[2]) > -.2:
        c = ('#ffffff', '#64b4f4') if P['ey'] else ('#38306c', '#201c46')
        for sx in (-1, 1): stamp(im, pt, {0}, R.neck + R.HR @ (V(sx * 2.4, 6.0, 7) * 1.12), [(0, 0, c[0]), (sx, 0, c[1])], True)
    return im
def frames():
    n = 6; w = lambda i, o=0: sin((i / n + o) * TAU); go = q.go
    M.A['idle'] = [q(lean=.20 + .02 * w(i), y=-2 - .6 * w(i), tw=-.12, hl=(HL[0], 3 + .5 * w(i, .15), 9), hr=(17, 8 + .4 * w(i), 8), ph=i / n * TAU, cp=-9 + w(i, .2)) for i in range(n)]
    # 걷기: 한 걸음씩 땅을 울린다
    b = q(lean=.26, y=-2, tw=-.08, hr=(17, 9, 9), st=(.25, 1, .16), cp=-14); M.A['run'] = [{**f, 'ph': i / 8 * TAU} for i, f in enumerate(walk(b, 8, 9.5, 5.5, 1.5, 0, sway=.05))]
    # 초승달 베기: 뒤로 크게 감아 들고 → 멈춤 → 한 번에
    H = q(F=(.35, -.45, 1), tw=1.05, y=-4, z=-3, hr=(15, 20, -8), st=(-.75, .75, -.2), two=-10, lean=.02, cp=-4, head=(-.02, -.95, 0), lit=1, fl_=.4)
    E_ = q(F=(-.6, .55, 1), tw=-.55, y=-6, z=6, hr=(8, 6, 18), st=(1, -.22, .5), two=-10, lean=.42, cp=-22, bl=1, glo=1, head=(-.3, .45, 0), fl_=1.7)
    go('cleave', [q(tw=.5, hr=(16, 14, -2), st=(-.35, 1, -.1), two=-9), (H, 1), {**H, 'glo': 1}], [E_, {**E_, 'glo': 0, 'cp': -16}, {**E_, 'glo': 0, 'cp': -11, 'fl_': 1.3}])
    # 되베기: 아래에서 반대로 올려 벤다
    H2 = q(F=(.4, -.4, 1), tw=-.85, y=-7, z=0, hr=(-2, 2, 15), st=(-.8, -.35, .6), two=-9, lean=.45, head=(-.3, .8, 0), lit=1, fl_=.4, bl=-1)
    E2 = q(F=(-.5, .55, 1), tw=.6, y=0, z=4, hr=(17, 27, 6), st=(.75, .75, .2), two=-10, lean=.0, cp=-24, glo=1, head=(-.1, -.5, 0), fl_=1.7, up_=.6)
    go('back', [(H2, 1), {**H2, 'glo': 1}], [E2, {**E2, 'glo': 0, 'cp': -15}, {**E2, 'glo': 0, 'cp': -10}])
    # 내려찍기: 머리 위로 곧게 세워 딱 멈췄다가 땅에 박는다
    H = q(F=(-.35, .35, 1), y=1.5, z=-2, hr=(5, 31, -1), st=(-.45, .95, -.25), two=-10, lean=-.22, cp=-3, lit=1, head=(-.05, 0, 0), fl_=.4, up_=.5)
    E_ = q(F=(-.7, .6, 1), y=-10, z=6, hr=(5, 9, 19), st=(.98, -.20, .5), two=-9, lean=.62, cp=-26, glo=1, head=(-.45, 0, 0), fl_=1.8)
    go('chop', [q(F=(-.1, .1, 0), hr=(9, 16, 10), st=(.1, 1, 0), two=-9, lean=.3, y=-5), (H, 1), {**H, 'glo': 1}, {**H, 'glo': 1, 'ph': 2}], [E_, {**E_, 'glo': 0, 'cp': -14}, {**E_, 'glo': 0, 'cp': -11, 'fl_': 1.2}])
    # 뛰어오르기 · 내리꽂기
    go('leap', [q(F=(-.35, .35, 2), y=-12, lean=.62, hr=(16, 4, 4), st=(-.4, .8, -.5), hl=(-14, 2, 14), head=(-.4, 0, 0), lit=1, fl_=.4), q(F=(-.35, .35, 2), y=-13, lean=.66, hr=(16, 3, 3), st=(-.4, .8, -.5), hl=(-14, 0, 15), head=(-.4, 0, 0), lit=1, fl_=.3, glo=1)], [q(F=(-.5, .2, 0), up=(5, 9), y=12, lean=-.2, hr=(12, 30, 4), st=(-.4, 1, -.2), hl=(-17, 12, 4), cp=4, glo=1, head=(-.4, 0, 0)), q(F=(-.4, .2, 0), up=(14, 18), y=22, lean=-.1, hr=(10, 31, 2), st=(-.6, .8, -.2), hl=(-17, 14, 2), cp=8, glo=1, head=(-.3, 0, 0))])
    LD = q(F=(-.7, .5, 3), y=-15, z=2, hr=(12, 10, 17), st=(.95, -.12, .5), hl=(-13, 2, 15), lean=.75, cp=-30, glo=1, head=(-.5, 0, 0), fl_=2, up_=1)
    M.A['land'] = [LD, {**LD, 'glo': 0, 'cp': -18, 'up_': .5}, {**LD, 'glo': 0, 'cp': -13, 'up_': .1, 'fl_': 1.2}, q(F=(-.5, .4, 2), y=-8, lean=.45, hr=(15, 9, 12), st=(.5, .7, .3)), q()]
    # 초승달 검기: 옆으로 길게 눕혔다 크게 던지듯 훑는다
    H = q(F=(.4, -.5, 1), tw=.95, y=-5, hr=(17, 9, -8), st=(-.95, .1, -.4), hl=(-6, 14, 15), lean=.12, cp=-3, lit=1, head=(-.05, -.9, 0), fl_=.4)
    E_ = q(F=(-.6, .5, 1), tw=-.7, y=-4, z=4, hr=(13, 18, 15), st=(.95, .5, .3), hl=(-17, 6, -6), lean=.28, cp=-24, glo=1, head=(-.2, .6, 0), fl_=1.6, bl=-1)
    go('wave', [(H, 1), {**H, 'glo': 1}, {**H, 'glo': 1, 'ph': 2}], [E_, {**E_, 'glo': 0, 'cp': -14}, {**E_, 'glo': 0, 'cp': -11}])
    # 달 조각 부르기: 자루로 땅을 찧고 왼손을 들어 올린다
    H = q(hl=(-10, -1, 14), cu=.3, lean=.4, y=-4, head=(.05, .2, 0), lit=1)
    go('call', [(H, 1), H], [q(hl=(-17, 31, 3), cu=0, lean=-.12, y=0, lit=1, head=(-.35, .1, 0), up_=2.2, fl_=1.4, cp=-4), q(hl=(-17, 32, 2), cu=0, lean=-.14, y=.4, lit=1, head=(-.38, .1, 0), up_=2.8, fl_=1.5, cp=-3), q(hl=(-15, 25, 11), cu=1, lean=.0, y=-1, lit=1, head=(-.3, .1, 0), up_=1.4, fl_=1.2)])
    # 반달 심판: 도끼를 곧게 하늘로 (날이 반달처럼 빛난다)
    H = q(hr=(12, 31, 3), st=(.02, 1, 0), hl=(-14, -2, 6), lean=-.06, y=0, lit=1, glo=1, head=(-.45, -.1, 0), up_=1, cp=-5)
    go('judge', [q(hr=(15, 14, 8), st=(0, 1, 0), lean=.24, y=-4), (H, 1), H], [{**H, 'ph': i * 1.5, 'up_': 1.4 + .4 * (i % 2), 'hr': (12, 32, 3)} for i in range(3)] + [q(hr=(15, 4, 11), st=(.05, 1, .06), lean=.4, y=-7, glo=0, cp=-18, head=(-.25, 0, 0)), q(hr=(15, 4, 11), st=(.05, 1, .06), lean=.38, y=-6.5, cp=-12, head=(-.22, 0, 0))])
    # 끌어당기기: 왼손을 뻗어 움켜쥐고 → 당긴다
    H = q(F=(-.5, .5, 1), tw=-.6, hl=(-3, 17, 19), cu=0, lean=.22, y=-3, lit=1, head=(-.2, .5, 0))
    go('pull', [(H, 1), H], [{**H, 'cu': 1, 'hl': (-6, 16, 15), 'ph': 1}, {**H, 'cu': 1, 'hl': (-7, 15, 14), 'ph': 2}, {**H, 'cu': 1, 'hl': (-6, 16, 15), 'ph': 3}, q(F=(-.4, .5, 1), tw=.4, hl=(-15, 11, -2), cu=1, lean=.05, y=-4, lit=1, head=(-.05, -.3, 0))])
    # 받아치기 자세: 도끼 자루를 눕혀 몸 앞을 막고 꿈쩍하지 않는다
    G_ = q(F=(-.45, .45, 2), y=-6, tw=-.15, hr=(13, 15, 14), st=(1, .42, .1), two=-23, lean=.28, lit=1, head=(-.2, .1, 0), fl_=.2)
    go('guard', [G_, {**G_, 'glo': 1}], [{**G_, 'glo': (i % 2), 'ph': i * 1.4} for i in range(4)])
    # 보름달 회전: 두 손으로 뻗어 온몸으로 돈다 (여덟 쪽)
    go('spin', [q(F=(.4, -.4, 1), tw=1.0, y=-6, hr=(14, 12, -9), st=(-1, .1, -.3), lean=.15, lit=1, head=(0, -.9, 0)), q(F=(.4, -.4, 1), tw=1.2, y=-7, hr=(13, 11, -11), st=(-1, 0, -.4), lean=.15, lit=1, glo=1, head=(0, -.9, 0), fl_=.3)], [q(F=(.15, -.15, 2), y=-5, hr=(15, 13, 12), st=(cos(a), .06, -sin(a)), lean=.12, fall=(0, -a + .3, 0, 0, 0, 0), glo=1, cp=-20, fl_=1.8, hl=(-17, 12, 5), head=(-.1, 0, 0)) for a in [i * TAU / 6 for i in range(6)]] + [q(F=(-.6, .5, 2), tw=-.4, y=-7, hr=(12, 8, 17), st=(1, -.1, .4), lean=.35, cp=-20, head=(-.2, .4, 0))])
    # 도끼 던지기 · 빈손 · 받기
    H = q(F=(.4, -.45, 1), tw=1.1, y=-4, hr=(16, 24, -9), st=(-.8, .6, -.3), lean=-.08, lit=1, glo=1, hl=(-5, 16, 16), head=(-.02, -.95, 0))
    E_ = q(F=(-.6, .5, 1), ax=0, tw=-.7, y=-5, z=5, hr=(6, 10, 19), hl=(-16, 5, -7), lean=.45, cp=-24, head=(-.35, .55, 0), fl_=1.5)
    go('throw', [(H, 1), H], [E_, {**E_, 'cp': -13}, q(F=(-.3, .3, 1), ax=0, hr=(17, 13, 14), hl=(-14, 4, 10), y=-3, lean=.2, head=(-.15, 0, 0))])
    C_ = q(F=(-.4, .5, 1), hr=(18, 26, 4), st=(.4, 1, -.1), y=-2, lean=-.12, cp=-16, glo=1, head=(-.2, -.3, 0)); M.A['catch'] = [q(F=(-.2, .3, 1), ax=0, hr=(16, 27, 9), lean=.05, cu=0, y=-1), C_, {**C_, 'glo': 0}, q()]
    # 땅 엎기: 도끼를 세운 채 왼주먹으로 땅을 친다
    H = q(F=(.35, -.35, 1), hl=(-14, 30, -2), lean=-.2, y=0, tw=-.4, lit=1, head=(-.05, .3, 0)); E_ = q(F=(.5, -.6, 2), hr=(17, 14, -2), st=(.3, 1, -.3), hl=(-7, -4, 18), lean=.85, y=-12, z=4, tw=.3, cp=-24, head=(-.6, -.1, 0), fl_=1.8)
    go('punch', [(H, 1), H], [E_, {**E_, 'cp': -13}, {**E_, 'cp': -11}])
    # 맞물리는 초승달: 왼손을 벌렸다 콱 쥔다
    H = q(F=(-.4, .4, 1), hl=(-20, 20, 10), cu=0, tw=.25, lean=.05, y=-2, lit=1, head=(-.15, -.1, 0)); E_ = q(F=(-.5, .5, 1), hl=(-2, 12, 19), cu=1, tw=-.45, lean=.36, y=-4, z=3, head=(-.3, .3, 0), cp=-15)
    go('sigil', [(H, 1), H], [E_, {**E_, 'cp': -11}])
    # 떠도는 조각: 도끼를 두 손으로 몸 앞에 세우고 힘을 푼다
    H = q(hr=(3, 12, 17), st=(0, 1, 0), two=-9, lean=.5, y=-6, lit=1, head=(.2, 0, 0), fl_=.1); E_ = q(hr=(3, 18, 17), st=(0, 1, 0), two=-9, lean=.0, y=0, lit=1, glo=1, head=(-.3, 0, 0), fl_=2.4, cp=-18, up_=.8)
    go('orbit', [(H, 1)], [E_, {**E_, 'glo': 0, 'cp': -12, 'fl_': 2.0}])
    # 달 부르기: 도끼를 머리 위로 눕혀 받쳐 들고 → 끌어내린다
    H = q(F=(-.3, .3, 3), y=0, hr=(11, 32, 3), st=(1, .02, 0), two=-22, lean=-.15, lit=1, glo=1, head=(-.6, 0, 0), up_=2, cp=-4); E_ = q(F=(-.5, .5, 3), y=-13, hr=(11, 5, 17), st=(1, 0, .05), two=-22, lean=.6, lit=1, glo=1, head=(-.4, 0, 0), cp=-24)
    go('sky', [q(F=(-.4, .4, 3), y=-10, hr=(11, 4, 16), st=(1, 0, 0), two=-22, lean=.55, lit=1, head=(-.2, 0, 0)), (H, 2), {**H, 'ph': 2}], [{**H, 'ph': 3, 'up_': 3}, {**H, 'ph': 4, 'up_': 4}, E_, {**E_, 'glo': 0, 'cp': -13}])
    # 성큼: 무릎을 높이 들었다 땅을 부수며 딛는다
    U = lambda s_: q(F=(.1, .75, 0) if s_ > 0 else (.75, .1, 0), up=(0, 13) if s_ > 0 else (13, 0), y=1, lean=.02, tw=.2 * s_, hr=(17, 13, 6), st=(.2, 1, -.1), cp=-5, head=(-.1, 0, 0), lit=1)
    W_ = lambda s_: q(F=(-.6, .6, 1) if s_ > 0 else (.6, -.6, 1), y=-8, lean=.45, tw=-.1 * s_, hr=(17, 6, 10), st=(.3, 1, .2), cp=-20, head=(-.3, 0, 0), fl_=1.6)
    go('stomp', [U(1), U(1)], [W_(1), U(-1), U(-1), W_(-1), U(1), U(1), W_(1), {**W_(1), 'cp': -12}])
    # 그믐: 무릎을 꿇고 망토로 몸을 덮어 밤에 녹는다
    K_ = lambda **k: q(**{**dict(F=(-.6, .25, 1), y=-13, lean=.5, hr=(14, 6, 13), st=(.1, 1, 0), hl=(-8, 4, 14), head=(.3, 0, 0), kl=(-.2, -.6, 1)), **k})
    go('night', [K_(y=-8), K_(y=-13, ey=1, lit=1)], [K_(y=-18, ey=0, lean=.7, hl=(-4, 6, 13)), K_(y=-27, ey=0, lean=.75, hl=(-4, 6, 13)), K_(y=-37, ey=0, lean=.8, hl=(-4, 6, 13)), K_(y=-48, ey=0, lean=.8, hl=(-4, 6, 13))], back=0)
    # 빈틈: 한쪽 무릎을 꿇고 도끼에 기댄다
    M.A['dazed'] = [K_(y=-13 - .7 * sin(i / 4 * TAU), ph=i / 4 * TAU, ey=0 if i < 3 else 1, head=(.42 + .05 * sin(i / 4 * TAU), 0, 0), cp=-7) for i in range(4)]
    M.A['hit'] = [q(lean=-.3, z=-4, ro=.12, hr=(17, 14, 3), st=(.4, 1, -.2), hl=(-17, 13, 4), ey=0, head=(-.25, .3, .15), fl_=1.6), q(lean=.1, z=-1, head=(0, .1, 0))]
    # 쓰러짐: 도끼를 짚고 버티다 무릎이 꺾이고 앞으로 무너진다 · 달 조각이 떨어진다
    M.A['death'] = [q(lean=-.4, z=-4, ro=.14, hr=(18, 15, 2), st=(.4, 1, -.2), hl=(-17, 15, 4), ey=0, head=(-.4, .3, .2), fl_=1.8, up_=1), K_(y=-10, ey=1, cp=-14), K_(y=-13, ey=1, lit=1, head=(-.2, 0, 0)), K_(y=-14, ey=0, head=(.5, 0, 0), up_=-1), q(F=(-.8, -.4, 2), y=-16, z=4, lean=1.05, hr=(15, 4, 14), st=(.9, .35, .3), hl=(-13, 1, 16), ey=0, head=(.3, 0, 0), up_=-3, cp=-6), q(F=(-1.0, -.8, 2), y=-20, z=8, lean=1.45, hr=(15, 10, 9), st=(1, .16, .3), hl=(-14, 10, 9), ey=0, head=(.1, 0, 0), up_=-5, cp=-3), q(F=(-1.0, -.85, 2), y=-21, z=8, lean=1.5, hr=(15, 11, 8), st=(1, .14, .3), hl=(-14, 11, 8), ey=0, head=(.1, 0, 0), up_=-8, cp=-3)]
    for k in ('throw', 'leap', 'night'): M.A[k] = M.A[k][:-2 if k != 'night' else -1]
    return M.A
A = frames()
if __name__ == '__main__': print(M.beat); main(render, A, 'moonKnight3', 'u_moonKnight3', tip=tip)
