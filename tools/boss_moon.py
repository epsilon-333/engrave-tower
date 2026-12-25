"""95층 부서진 달의 기사 동작 (highPriest · u_moonKnight3 · 2026-12-24 다시): 기본 모습은 tools/boss_deep.py 953 (사용자 확정) 그대로
느리지만 엄청 강력하게 · 동작은 절도 있게 = 크게 들고 → 딱 멈췄다가 → 한 번에 내려치고 → 멈춰 선다.   python3 tools/boss_moon.py [보기.png [줄,줄]]
줄마다 [들어 올리는 장면 … 버티는 장면] + [휘두르는 사이 장면 둘 · 끝 자세 …] — 언제 넘기는지는 sim/moon.js 가 정한다 (pose · swing)"""
from boss_deep import *
from boss_puff import ground, Poser
from boss3d import lerp
def SET(): setup(190, 150, 92, 122, {'mo': ['#2c2c48', '#545878', '#8c94ac', '#c4ccd4', '#fbfbf0'], 'vo': ['#06050f', '#11102a', '#201c46', '#38306c', '#5c5098'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'gd': ['#3c2418', '#7c5428', '#bc8c3c', '#eccc70', '#fff6c8'], 'gl': ['#2c5cb0', '#64b4f4', '#c8f0ff', '#ffffff', '#ffffff']}, outline=(8, 7, 20), yaw=.62, pitch=.14, rim=('mo', 'vo', 'gd'), z=.80)
SET()
D = dict(hip=26, hw=5.6, sh=(12.4, 17.0), neck=18.0, arm=(10, 10), leg=(13, 12.6), ank=2.6)
HL, HR_, ST = (-15, 3.0, 9), (17, 8, 8), (.10, 1, .02)
M = Moves(D, {'st': ST, 'ax': 1, 'gp': 0, 'two': 0, 'cp': -9, 'bl': 1, 'lit': 0, 'fl_': 1.0, 'up_': 0., 'ey': 1, 'glo': 0, 'shd': 0, 'brk': 0, 'tp': 0}, lean=.20)
q = Poser(M, 7.6, {'hl': HL, 'hr': HR_, 'st': ST})
def hands(P):
    P = dict(P); d = V(*P['st']); d = d / np.linalg.norm(d); P['st'] = tuple(d)
    if P.get('two'): P['hl'] = tuple(V(*P['hr']) + (ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'])).T @ d * P['two'])
    return P
def pin(P, B=None):      # 땅에 박힌 도끼: 날은 B 자리에 꽂힌 채 몸만 움직인다 (자루가 손을 지난다)
    R = Rig(D, P); h = R.arm['r'][2] + V(0, 0, .8); v = V(*B) - h; L_ = np.linalg.norm(v); return {**P, 'st': tuple(R.G.T @ (v / L_)), 'gp': float(L_ - 25)}
def blade(P): P = hands(P); R = Rig(D, P); o, Q = shaft(P, R); return o + Q @ V(0, 25, 0)
def shaft(P, R):      # 날은 언제나 보는 쪽으로 눕는다 · bl -1이면 날을 뒤집는다 · axp: 손을 떠나 땅에 선 도끼
    if P.get('axp'): d = V(*P['st']); return V(*P['axp']), frame(O0, d, L.VIEW.T @ V(0, 0, 1)) @ (ry(pi) if P['bl'] < 0 else G0)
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
    for i, (x, y, z, r_, sd) in enumerate(((-21, 24, 0, 2.7, 1), (-24.5, 17, -2, 1.9, 2), (-19, 30, -2, 1.7, 3), (-22, 9, 2, 1.5, 4), (-27, 26, -4, 1.6, 5), (-15, 37, -3, 2.1, 6))):      # 떠 있는 달 조각: 힘을 모으면 몸에 붙고 · 치면 흩어진다 · 막을 때는 앞에 모여 깨진 달 방패가 된다
        f_ = P['fl_']; sh_ = P['shd']; a_ = i / 6 * TAU + .3; o = R.T((x * (.55 + .45 * f_), 14 + (y - 14) * (.6 + .4 * f_), z)) * (1 - sh_) + (R.G @ V(4 + cos(a_) * 11.5, 23 + sin(a_) * 14 + sin(ph + i) * .8, 33 - abs(cos(a_)) * 2) + R.g) * sh_ + V(0, (sin(ph + i * 1.7) * 1.2 + P['up_'] * (4 + i * 3)) * (1 - sh_), 0); o[1] = max(o[1], r_)
        if sh_ > .5: p.append(([(rock(O0, (6.9 - i % 2, 7.6 - (i % 3) * .7, 3.0), .62, 40 + sd), 'mo', ink((al, 3, None), (lambda x, y, z: np.sin(x * .9 + 1) * np.sin(y * .8 + sd) > .62, 2, None), (lambda x, y, z: near(x + y * .6 + np.sin(y) * .8, 0, .5), 1, 'gl')))], o, R.G @ ry(-.25 * cos(a_)) @ rz(i * .6), 11))
        else: p.append(([(rock(O0, (r_ * 1.2, r_, r_), .66, sd), 'mo')], o, G0, r_ * 2))
    if P['shd'] > .5: p.append(([(rock(O0, (6.6, 7.4, 3.2), .64, 49), 'mo', ink((al, 3, None), (lambda x, y, z: near(x - y * .5 + np.sin(y * .9), 0, .5), 1, 'gl')))], R.G @ V(4, 23, 34.5) + R.g, R.G, 11))
    HR = R.HR; N = R.neck; h0 = len(p)
    p.append(([(rock((0, 5.6, 0), (5.4, 6.2, 5.8), .80, 41), 'mo', ink((lambda x, y, z: (z > 1) & near(y - np.abs(x) * .22, 5.4, 1.35), 0, 'vo'), (lambda x, y, z: (z > 1) & near(x, 0, .8) & (y < 6) & (y > 0), 0, 'vo'))), (box((0, 8.6, 4.4), (5.0, 1.3, 1.8), .5), 'gd')], N, HR, 16))
    p.append(([(lock([(-8.6, 20.4, 0), (-7.4, 13.6, 1), (0, 9.8, 3), (7.4, 13.6, 1), (8.6, 20.4, 0)], 2.4, 2.4), 'mo'), (cone((-8.4, 19, 0), (-6.0, 26, 0), 2.4, .3), 'mo'), (cone((8.4, 19, 0), (6.0, 26, 0), 2.4, .3), 'mo')], N, HR, 32)); p[h0:] = grow(p[h0:], 1.12)
    h1 = len(p)
    if P['ax']:
        cres = lambda c, r1, r2, dx, dy, th: (lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 1] - c[1]) - r1, np.maximum(r2 - np.hypot(q[:, 0] - c[0] - dx, q[:, 1] - c[1] - dy), np.abs(q[:, 2]) - th)) * .9)
        o, Q = shaft(P, R); g_ = P['glo']
        p.append(([(cap((0, -30, 0), (0, 30, 0), 1.35, 1.35), 'gd', ink((lambda x, y, z: np.sin(y * .7) > .82, '-2', None))), (cres((3.0, 25, 0), 14.6, 13.6, -6.4, 2.4, 1.3), 'mo', ink((lambda x, y, z: np.abs(z) < 99, 2 + g_, None), (lambda x, y, z: np.hypot(x - 3, y - 25) > 13.0 - g_ * 2, 4 if not g_ else 2, None if not g_ else 'gl'), (lambda x, y, z: np.hypot(x + 3.4, y - 27.4) < 14.6 + g_, 1 + g_, 'gl'), (lambda x, y, z: crat(x, y, z) & (np.hypot(x - 3, y - 25) < 12) & (g_ == 0), 1, None))), (gem((0, 27, 1), 2.4, 3.8), 'gl', ink((lambda x, y, z: np.abs(z) < 99, 1 + g_, None), (lambda x, y, z: x < 0, 2 + g_, None))), (cone((0, 30, 0), (0, 37, 0), 1.6, .3), 'gd')], o, Q, 60))
    if P['brk'] > 0: p = crumble(p, P['brk'], h0, h1)
    return ground(p), R
def crumble(p, k, h0, h1):      # 쓰러짐: 달돌 갑옷이 낱낱이 무너져 돌무더기가 된다 · 투구는 그 위에 얹히고 · 망토는 주저앉는다 (도끼는 땅에 선 채 남는다)
    out = []; hr = lambda i, s_: (sin(i * 12.9898 + s_ * 78.233) * 43758.5453) % 1; big = max(range(1, h0), key=lambda i: p[i][3])
    for i, (sh, o, Q, r) in enumerate(p):
        o = np.array(o, float)
        if i >= h1: out.append((sh, o, Q, r)); continue
        if i == 0: out.append((sh, o - V(-3 * k, 31 * min(1, k * 1.15) ** 2, 0), Q, r)); continue
        hd = h0 <= i < h1; j = 99 if hd else i; u = max(0, min(1, (k - (.24 if hd else .16 * hr(j, 1))) / .76)) ** 1.7; a = hr(j, 2) * TAU; rd = 6 + hr(j, 3) * 12; T = V(3, 6.2, 12) if hd else V(-6, -3.5, -2) if i == big else V(cos(a) * rd * 1.45 - 3, 1.6 + hr(j, 4) * 2.6, sin(a) * rd * .7 + 3)
        W_ = rz(-.55 * u) @ rx(.25 * u) @ ry(.2 * u) if hd else rz(.35 * u) @ rx(-.35 * u) if i == big else rz((hr(j, 5) - .5) * 2.6 * u) @ rx((hr(j, 6) - .3) * 1.6 * u)
        out.append((sh, o + (T - o) * u, W_ @ Q, r))
    for i in range(int(12 * k)): a = hr(i, 11) * TAU; rd = (9 + hr(i, 12) * 16) * min(1, .4 + k * .7); r = 1.3 + hr(i, 13) * 2.2; out.append(([(rock(O0, (r * 1.2, r, r), .66, i), 'mo')], V(cos(a) * rd * 1.2 - 2, r * .7, sin(a) * rd * .75 + 3), G0, r * 2))
    return out
def tip(P): P = hands(P); R = Rig(D, P); o, Q = shaft(P, R); return (o + Q @ V(0, -29, 0) if P['tp'] else o + Q @ V(9, 27, 0)) if P['ax'] else R.arm['r'][2]
def pts(P): P = hands(P); R = Rig(D, P); return [R.neck + R.HR @ (V(0, 6.0, 7) * 1.12), R.arm['l'][2]]      # 눈 · 왼손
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
    H = q(F=(.35, -.45, 1), tw=1.05, y=-4, z=-3, hr=(15, 20, -8), st=(-.75, .75, -.2), two=-10, lean=.02, cp=-4, head=(-.02, -.95, 0), lit=1, fl_=.3)
    E_ = q(F=(-.6, .55, 1), tw=-.55, y=-6, z=6, hr=(8, 6, 18), st=(1, -.22, .5), two=-10, lean=.42, cp=-22, bl=1, glo=1, head=(-.3, .45, 0), fl_=1.7); CE = {**E_, 'glo': 0, 'cp': -16}
    go('cleave', [q(tw=.5, hr=(16, 14, -2), st=(-.35, 1, -.1), two=-9), (H, 1), {**H, 'glo': 1}], [(E_, 2), CE, {**E_, 'glo': 0, 'cp': -11, 'fl_': 1.3}])
    # 되베기: 끝 자세에서 그대로 감아 → 아래에서 반대로 올려 벤다
    H2 = q(F=(.4, -.4, 1), tw=-.85, y=-7, z=0, hr=(-2, 2, 15), st=(-.8, -.35, .6), two=-9, lean=.45, head=(-.3, .8, 0), lit=1, fl_=.3, bl=-1)
    E2 = q(F=(-.5, .55, 1), tw=.6, y=0, z=4, hr=(17, 27, 6), st=(.75, .75, .2), two=-10, lean=.0, cp=-24, glo=1, head=(-.1, -.5, 0), fl_=1.7, up_=.6)
    go('back', [{**lerp(CE, H2, .45), 'st': (.1, -.4, .9), 'bl': 1}, H2, {**H2, 'glo': 1}], [(E2, 2), {**E2, 'glo': 0, 'cp': -15}, {**E2, 'glo': 0, 'cp': -10}])
    # 내려찍기: 머리 위로 곧게 세워 딱 멈췄다가 땅에 박는다 → 박힌 채로 버틴다
    H = q(F=(-.35, .35, 1), y=1.5, z=-2, hr=(5, 31, -1), st=(-.45, .95, -.25), two=-10, lean=-.22, cp=-3, lit=1, head=(-.05, 0, 0), fl_=.3, up_=.5)
    E_ = q(F=(-.7, .6, 1), y=-10, z=6, hr=(5, 9, 19), st=(.98, -.30, .5), two=-9, lean=.62, cp=-26, glo=1, head=(-.45, 0, 0), fl_=1.8); ST_ = {**E_, 'glo': 0, 'cp': -12, 'fl_': 1.2}; B = blade(E_); B = V(B[0], 1.5, B[2])
    go('chop', [q(F=(-.1, .1, 0), hr=(9, 16, 10), st=(.1, 1, 0), two=-9, lean=.3, y=-5), (H, 1), {**H, 'glo': 1}], [(E_, 2), {**ST_, 'cp': -16}, ST_], back=0)
    # 박힌 도끼 뽑기: 몸을 젖혀 당겼다 놓았다 → 뽑혀 나오며 비틀 → 어깨에
    T1 = lambda k: pin(q(F=(-.55, .75, 2), y=-11 - k * 3, z=-3 - k * 6, hr=(7, 9 + k * 1.5, 19 - k * 1.5), hl=(1, 9 + k, 17 - k), lean=.28 - .52 * k, head=(-.12 + .28 * k, 0, 0), cp=-8 + 4 * k, fl_=.8, lit=0), B)
    M.A['pluck'] = [{**pin(ST_, B), 'cp': -9}, T1(.35), T1(.95), {**T1(1.0), 'ph': 2}, T1(.45), T1(.15), T1(.9), {**T1(1.05), 'ph': 5}, q(F=(-.3, .5, 1), y=-4, z=-6, hr=(15, 17, 8), st=(.45, .9, -.1), lean=-.14, cp=2, head=(-.1, 0, 0), fl_=1.5), q(y=-3, hr=(17, 10, 8), st=(.2, 1, 0), lean=.26)]
    # 자루 치기: 도끼날을 뒤로 돌리고 → 자루 끝으로 가슴팍을 찌른다
    H = q(F=(.3, -.4, 1), tw=.75, y=-4, z=-2, hr=(12, 14, -4), st=(-.96, .22, -.25), two=-11, lean=.12, cp=-6, head=(-.04, -.65, 0), lit=1, fl_=.4, tp=1, bl=-1)
    E_ = q(F=(-.55, .65, 1), tw=-.35, y=-5, z=8, hr=(9, 13, 15), st=(-.95, .16, -.22), two=-11, lean=.40, cp=-22, head=(-.25, .3, 0), fl_=1.4, tp=1, bl=-1)
    go('haft', [H, {**H, 'z': -3}], [(E_, 1), {**E_, 'cp': -13}])
    # 뛰어오르기 → 하늘에서 멈춘다 (망토만 펄럭인다) → 내리꽂기
    C0 = q(F=(-.35, .35, 2), y=-12, lean=.62, hr=(16, 4, 4), st=(-.4, .8, -.5), hl=(-14, 2, 14), head=(-.4, 0, 0), lit=1, fl_=.4)
    HG = lambda i: q(F=(-.55, .35, 0), up=(12, 6), y=14, z=-2, lean=-.26, hr=(6, 32, -3), st=(-.62, .8, -.3), two=-10, cp=-17 - 7 * (i % 2), ph=i * 2.1, glo=1, lit=1, head=(-.5, 0, 0), fl_=2.0, up_=.8)
    M.A['leap'] = [q(F=(-.3, .3, 1), y=-7, lean=.42, hr=(16, 6, 6), st=(-.15, .95, -.2), hl=(-14, 2, 12), lit=1), C0, {**C0, 'y': -13, 'glo': 1, 'fl_': .3}, q(F=(-.6, .2, 0), up=(4, 7), y=9, lean=-.1, hr=(12, 28, 5), st=(-.35, 1, -.2), hl=(-17, 10, 5), cp=-26, glo=1, head=(-.45, 0, 0)), HG(0), HG(1), HG(2)]; M.beat['leap'] = 3
    LD = q(F=(-.7, .5, 3), y=-14, z=4, hr=(6, 7, 19), st=(.96, -.30, .5), two=-9, lean=.74, cp=-30, glo=1, head=(-.5, 0, 0), fl_=2, up_=1)
    M.A['land'] = [LD, {**LD, 'glo': 0, 'cp': -18, 'up_': .5}, {**LD, 'glo': 0, 'cp': -13, 'up_': .1, 'fl_': 1.2}]
    # 달금: 도끼를 허리 뒤에 눕혀 낮게 도사렸다 → 한 번 긋고 굳는다 → 자루로 땅을 짚는 순간 세상이 갈라진다
    H = q(F=(.45, -.6, 2), tw=1.0, y=-9, hr=(16, 6, -8), st=(-.97, -.02, -.4), hl=(-3, 9, 17), lean=.34, cp=-3, lit=1, head=(-.12, -.9, 0), fl_=.25)
    E_ = q(F=(-.7, .6, 2), tw=-.75, y=-8, z=6, hr=(15, 17, 15), st=(.95, .42, .32), hl=(-17, 6, -6), lean=.34, cp=-26, glo=1, head=(-.24, .65, 0), fl_=1.6, bl=-1)
    U_ = q(F=(-.2, .25, 0), y=0, hr=(16, 13, 9), st=(.03, 1, 0), hl=(-14, 3, 8), lean=.06, cp=-7, head=(-.02, 0, 0), lit=1, fl_=.8)
    go('cut', [q(F=(.2, -.3, 1), tw=.5, y=-5, hr=(17, 10, -2), st=(-.6, .75, -.2), hl=(-10, 6, 13), lean=.25), (H, 1), {**H, 'glo': 1}], [(E_, 2), {**E_, 'glo': 0, 'cp': -14}, {**E_, 'glo': 0, 'cp': -11}, U_, {**U_, 'y': -2.4, 'hr': (16, 9, 9), 'glo': 1}, {**U_, 'y': -2.4, 'hr': (16, 9, 9)}], back=0)
    # 반달 심판: 도끼를 곧게 하늘로 → 갈라 버릴 쪽을 한 손으로 가리킨다
    H = q(hr=(12, 31, 3), st=(.02, 1, 0), hl=(-14, -2, 6), lean=-.06, y=0, lit=1, glo=1, head=(-.45, -.1, 0), up_=1, cp=-5)
    P_ = q(F=(-.4, .5, 1), tw=-.35, hr=(16, 17, 17), st=(.96, .22, .3), hl=(-15, 1, 2), lean=.16, y=-2, lit=1, glo=1, head=(-.2, .3, 0), cp=-20, fl_=1.8)
    go('judge', [q(hr=(15, 14, 8), st=(0, 1, 0), lean=.24, y=-4), (H, 1), H], [(P_, 2), {**P_, 'glo': 0, 'cp': -12}, {**P_, 'glo': 0, 'cp': -9}])
    # 받아치기 자세: 도끼 자루를 눕혀 몸 앞을 막고 꿈쩍하지 않는다 · 달 조각이 앞에 늘어선다
    G_ = q(F=(-.45, .45, 2), y=-6, tw=-.15, hr=(13, 15, 14), st=(1, .42, .1), two=-23, lean=.28, lit=1, head=(-.2, .1, 0), fl_=.2, shd=1)
    go('guard', [{**G_, 'shd': .5}, G_], [{**G_, 'ph': i * 1.4} for i in range(4)])
    # 도끼 던지기 → 맨손으로 부른다 → 받는다
    H = q(F=(.4, -.45, 1), tw=1.1, y=-4, hr=(16, 24, -9), st=(-.8, .6, -.3), lean=-.08, lit=1, glo=1, hl=(-5, 16, 16), head=(-.02, -.95, 0), fl_=.3)
    E_ = q(F=(-.6, .5, 1), ax=0, tw=-.7, y=-5, z=5, hr=(6, 10, 19), hl=(-16, 5, -7), lean=.45, cp=-24, head=(-.35, .55, 0), fl_=1.5)
    go('throw', [q(tw=.6, hr=(17, 17, -3), st=(-.4, .95, -.1), lean=.05), (H, 1), H], [E_, {**E_, 'cp': -13}], back=0)
    W0 = q(F=(-.35, .4, 1), ax=0, tw=-.15, hr=(28, 20, 11), cu=0, hl=(-15, 3, 4), lean=.08, y=-2, lit=1, head=(-.16, .25, 0), cp=-9)
    M.A['call'] = [{**W0, 'ph': 0}, {**W0, 'ph': 1.6, 'hr': (28, 20.8, 11)}, {**W0, 'ph': 3.1}, {**W0, 'ph': 4.7, 'hr': (28, 20.8, 11)}]
    C_ = q(F=(-.4, .5, 1), hr=(18, 26, 4), st=(.4, 1, -.1), y=-2, lean=-.12, cp=-16, glo=1, head=(-.2, -.3, 0)); M.A['catch'] = [q(F=(-.2, .3, 1), ax=0, hr=(16, 27, 9), lean=.05, cu=0, y=-1), C_, {**C_, 'glo': 0}, q()]
    # 달 부르기: 도끼를 머리 위로 눕혀 받쳐 들고 → 끌어내린다
    H = q(F=(-.3, .3, 3), y=0, hr=(11, 32, 3), st=(1, .02, 0), two=-22, lean=-.15, lit=1, glo=1, head=(-.6, 0, 0), up_=2, cp=-4); E_ = q(F=(-.5, .5, 3), y=-10, hr=(11, 9, 17), st=(1, .10, .05), two=-22, lean=.5, lit=1, glo=1, head=(-.4, 0, 0), cp=-24)
    go('sky', [q(F=(-.4, .4, 3), y=-9, hr=(11, 9, 16), st=(1, .08, 0), two=-22, lean=.48, lit=1, head=(-.2, 0, 0)), (H, 2), {**H, 'ph': 2}], [{**H, 'ph': 3, 'up_': 3}, {**H, 'ph': 4, 'up_': 4}, E_, {**E_, 'glo': 0, 'cp': -13}])
    # 그믐: 도끼를 짚고 고개를 숙이면 몸의 빛이 꺼진다
    K_ = lambda **k: q(**{**dict(F=(-.6, .25, 1), y=-13, lean=.5, hr=(14, 6, 13), st=(.1, 1, 0), hl=(-8, 4, 14), head=(.3, 0, 0), kl=(-.2, -.6, 1)), **k})
    N_ = lambda k: q(y=-3 - 1.5 * k, lean=.24 + .12 * k, hr=(10, 12 - k, 14), hl=(2, 11 - k, 15), st=(.05, 1, .02), head=(.1 + .42 * k, 0, 0), cp=-6, lit=1 - (k > .5), ey=0 if k > .8 else 1)
    M.A['night'] = [N_(0), N_(.4), N_(.8), N_(1)]
    # 어둠 속에서 한 번에 베고 지나간다
    DS = q(F=(-.8, .75, 1), tw=-.6, y=-9, z=8, hr=(9, 9, 18), st=(1, .05, .35), two=-10, lean=.66, cp=-34, glo=1, head=(-.5, .5, 0), fl_=2.4, lit=1); M.A['dash'] = [DS, {**DS, 'cp': -28, 'ph': 2}]
    # 숨 고르기: 도끼를 세워 짚고 어깨로 숨을 쉰다
    M.A['rest'] = [q(y=-5 - .9 * w(i), lean=.40 + .04 * w(i), hr=(8, 13 + .5 * w(i), 16), hl=(1, 12 + .5 * w(i), 17), st=(.04, 1, .02), ph=i / n * TAU, cp=-7, head=(.16 + .05 * w(i, .1), 0, 0), fl_=.7) for i in range(n)]
    # 포효 (등장 · 단계 전환): 웅크렸다 → 도끼를 치켜들면 달 조각이 솟아 흩어진다
    R0 = q(F=(-.4, .4, 2), y=-10, lean=.55, hr=(15, 5, 9), st=(.2, 1, 0), hl=(-14, 2, 12), head=(.15, 0, 0), lit=1, fl_=.2); R1 = q(F=(-.45, .45, 2), y=0, lean=-.22, hr=(15, 31, 3), st=(.25, 1, 0), hl=(-19, 13, 6), head=(-.55, 0, 0), lit=1, glo=1, cp=-14, fl_=1.8, up_=1.2)
    M.A['roar'] = [R0, {**R0, 'y': -11, 'fl_': .05}, *seq(R0, (R1, 1))[1:], {**R1, 'fl_': 2.3, 'cp': -20, 'ph': 2}, {**R1, 'fl_': 2.5, 'cp': -17, 'ph': 4}, {**R1, 'fl_': 2.4, 'cp': -20, 'ph': 6}, {**R1, 'fl_': 2.2, 'cp': -13, 'ph': 8}, q(tw=-.1, hr=(17, 15, 7), st=(.15, 1, 0), lean=.1), q()]
    # 빈틈: 한쪽 무릎을 꿇고 도끼에 기댄다
    M.A['dazed'] = [K_(y=-13 - .7 * sin(i / 4 * TAU), ph=i / 4 * TAU, ey=0 if i < 3 else 1, head=(.42 + .05 * sin(i / 4 * TAU), 0, 0), cp=-7) for i in range(4)]
    M.A['hit'] = [q(lean=-.3, z=-4, ro=.12, hr=(17, 14, 3), st=(.4, 1, -.2), hl=(-17, 13, 4), ey=0, head=(-.25, .3, .15), fl_=1.6), q(lean=.1, z=-1, head=(0, .1, 0))]
    # 쓰러짐: 도끼를 짚고 무릎 꿇어 버티다 → 몸의 빛이 꺼지고 → 달돌 갑옷이 낱낱이 무너져 내린다 (도끼만 선 채 남는다)
    X_ = dict(axp=(17, 26, 6), st=(.10, 1, .03)); M.A['death'] = [q(lean=-.4, z=-4, ro=.14, hr=(18, 15, 2), st=(.4, 1, -.2), hl=(-17, 15, 4), ey=0, head=(-.4, .3, .2), fl_=1.8, up_=1), K_(y=-11, ey=1, cp=-12, lit=1), K_(y=-13, ey=1, lit=1, head=(-.1, 0, 0)), K_(y=-14, ey=0, head=(.5, 0, 0), up_=-1), *[K_(y=-14, ey=0, head=(.5, 0, 0), up_=-1 - 7 * k, brk=k, **X_) for k in (.16, .42, .70, 1.0)]]
    return M.A
A = frames()
if __name__ == '__main__': print(M.beat); main(render, A, 'moonKnight3', 'u_moonKnight3', tip=tip, pts=pts)
