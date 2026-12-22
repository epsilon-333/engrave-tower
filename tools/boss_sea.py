"""80층 바다의 왕 동작 (clockKeeper · u_seaKing3 · 2026-12-22): 기본 모습은 tools/boss_deep.py 80 (사용자 확정) 그대로 · 기술 열일곱마다 제 동작 줄
다리 대신 파도 옷자락이 몸을 싣고 다닌다 · 삼지창 끝(tip)에서 이펙트가 나온다.   python3 tools/boss_sea.py [보기.png [줄,줄 [배]]]"""
from boss_deep import *
from boss_puff import ground, Poser
setup(176, 132, 84, 112, {'sk': ['#13242f', '#245060', '#3a7480', '#5f9c9c', '#98c8b4'], 'br': ['#33201c', '#64402a', '#9c6c36', '#d0a04c', '#f6dc8c'], 'wa': ['#0a1830', '#12345a', '#1e5c84', '#3c94b0', '#a4e4e0'], 'hr': ['#4c6c78', '#86a8a8', '#b8d4c8', '#e4f4e4', '#ffffff'], 'co': ['#4c1830', '#8c2c3c', '#c8504c', '#f08c68', '#ffc898'], 'gl': ['#1c8cb0', '#4cd4e8', '#b4fcff', '#ffffff', '#ffffff']}, outline=(8, 11, 22), yaw=.62, pitch=.12, rim=('sk', 'br', 'wa'), z=.80)
D = dict(hip=20, hw=4, sh=(13.4, 18.4), neck=19.4, arm=(10.5, 10.5), leg=(9, 9), ank=2)
HL, HR_, ST = (-16.5, 4, 8), (18, 11, 9), (.06, 1, .02)
M = Moves(D, {'st': ST, 'tr': 1, 'gp': 0, 'wv': 0., 'two': 0, 'cu': 1.0, 'lit': 0, 'cl': 1, 'eye': 1}, lean=.14)
q = Poser(M, 4, {'hl': HL, 'hr': HR_, 'st': ST})
def hands(P):      # st는 세상 쪽(몸이 기울어도 창은 그대로) · two: 왼손이 창대를 잡는다 (오른손에서 그만큼 떨어진 자리)
    P = dict(P); d = V(*P['st']); d = d / np.linalg.norm(d); P['st'] = tuple(d)
    if P.get('two'): P['hl'] = tuple(V(*P['hr']) + (ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'])).T @ d * P['two'])
    return P
def shaft(P, R): d = R.G @ V(*P['st']); return R.arm['r'][2] + R.B @ V(0, 0, .5) + d * P['gp'], frame(O0, d, R.front)
def build(P):
    P = hands(P); R = Rig(D, P); p = []; ph_ = P['wv']; cl = P['cl']      # cl: 파도로 녹아 내린 정도 (1 = 온전)
    T = [(ell((-5.6, 14.6, 3.0), (6.8, 5.4, 5.0)), 'sk', 0), (ell((5.6, 14.6, 3.0), (6.8, 5.4, 5.0)), 'sk', 1), (ell((0, 19.0, -2.6), (10.4, 5.2, 5.8)), 'sk', 2), (ell((-7.4, 9.4, -.6), (4.6, 7.8, 5.0)), 'sk', 2), (ell((7.4, 9.4, -.6), (4.6, 7.8, 5.0)), 'sk', 2)] + [(ell((sx * 2.5, 8.2 - i * 3.6, 3.6), (2.9, 2.2, 3.0)), 'sk', 3 + i * 2 + (sx > 0)) for i in range(3) for sx in (-1, 1)] + [(ell((0, 4, 0), (6.6, 8, 5.2)), 'sk', 2)]
    p.append(([flesh(T, 1.6, wd=0, sm_=.5, seam='own')], R.T(O0), R.B, 30))
    wv = lambda x, y, z: np.sin(np.arctan2(x, z) * 3 - y * .42 + .4 + ph_); base = R.T((0, 1, 0)); h = max(9., base[1] + 1.5); sw = P['pel']
    p.append(([(skirt(h, 7.4, 15.0 + max(0, 22 - h) * .4, (-2 - sw[0] * .8, -sw[2] * .8), 1.4 + ph_, 3, 1.6, .82), 'wa', ink((lambda x, y, z: wv(x, y, z) < -.35, '-1', None), (lambda x, y, z: wv(x, y, z) > .72, '+1', None), (lambda x, y, z: wv(x, y, z) > .93, 3, 'hr'), (lambda x, y, z: (y < -h + 3.4 + 1.4 * np.sin(np.arctan2(x, z) * 6 + ph_)), 2, 'hr')))], base, R.G, h + 14))
    for i, (x, z, s_, d) in enumerate(((-14.5, 4, 1.15, -1), (13.5, 7, 1.0, 1), (-6, 12, .8, -1), (5.5, 12.5, .72, 1))):      # 밑에서 말려 오르는 물마루: 번갈아 솟는다
        s_ *= (1 + .16 * sin(ph_ + i * 1.7)) * P.get('ws', 1); q_ = [(0, 0, 0), (d * 3.4 * s_, 4.6 * s_, 0), (d * 2.8 * s_, 9.4 * s_, 0), (-d * 1.6 * s_, 11.2 * s_, 0), (-d * 4.0 * s_, 8.4 * s_, 0)]
        p.append(([(lock(q_, 3.6 * s_, .7), 'wa', ink((lambda x, y, z, s_=s_: y > 9.6 * s_, 3, 'hr'), (lambda x, y, z, s_=s_, d=d: (np.sin((x * d + y) * 1.0) > .75), '+1', None), (lambda x, y, z: y < 1.4, 2, 'hr')))], V(x, 0, z), G0, 18 * max(1, s_)))
    p.append(([(tor((0, .4, 0), 7.2, 2.0), 'br', ink((lambda x, y, z: near(np.sin(np.arctan2(x, z) * 9), 1, .3), '-2', None))), (ell((0, .4, 7.4), (3.4, 3.2, 1.6)), 'br', ink((lambda x, y, z: np.hypot(x, y - .4) < 1.7, 1 + P['lit'], 'gl')))], R.T(O0), R.B, 16))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, hh = R.arm[k]; Fu, Ff = frame(s, e, R.front), frame(e, hh, R.front); l1, l2 = np.linalg.norm(e - s), np.linalg.norm(hh - e); cu = 1.0 if (k == 'r' and P['tr']) or P['two'] else P['cu']
        A_ = [(loc(cap((0, 0, 0), (0, l1, 0), 4.4, 3.6), s, Fu), 'sk', 0), (loc(ell((0, l1 * .55, 1.6), (3.8, 4.6, 3.8)), s, Fu), 'sk', 1), (loc(ell((0, 2.6, 0), (4.2, 5.2, 4.0)), e, Ff), 'sk', 2)] + fist(hh + Ff @ V(0, -1.0, 0), Ff, sx, .66, cu, 'sk')
        p.append(([flesh(at(e, A_), 1.0, wd=0, sm_=.5, seam='own')], e, G0, 26)); p.append(([(cap((0, 4.6, 0), (0, 8.4, 0), 4.0, 3.5), 'br', ink((lambda x, y, z: near(y, 5.6, .5) | near(y, 8.6, .5), '-1', None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 5), 1, .14), '-2', None)))], e, Ff, 14))
        up = max(0, (hh - s)[1]) / 21; sp = R.T((sx * 13.0, 19.4 + up * 1.6, .4)); Q = R.B @ rz(-sx * (.34 - up * .5))
        p.append(([(ell((0, 0, 0), (7.4, 5.4, 7.2)), 'br', ink((lambda x, y, z, sx=sx: np.sin(np.arctan2(z + .1, x * sx + 7.4) * 13) > .35, '-1', None), (lambda x, y, z: y < -2.6, 0, None), (lambda x, y, z: near(y, -1.8, .7), '+1', None)))], sp, Q, 12))
        for a, b, c in ((2.0, 9.6, 1), (5.4, 6.4, 0), (-1.6, 7.0, -1)): p.append(([(lock([(sx * a * .4, 3, c), (sx * a, b * .72, c), (sx * (a + 1.4), b, c)], 1.9, .5), 'co'), (lock([(sx * a, b * .7, c), (sx * (a - 2.2), b * .98, c)], 1.2, .5), 'co')], sp, Q, 14))
    k = 1.22; HR = R.HR; N = R.neck; h0 = len(p); E = lambda c, r: ell(tuple(v * k for v in c), tuple(v * k for v in r)); sway = lambda i: sin(ph_ + i) * .9
    for sx in (-1, 1): p.append(([(lock([(sx * 3.6, 10, -2), (sx * 8.0, 5.6, -3), (sx * 8.4 + sway(1) * .6, -1, -2), (sx * 11.4 + sway(2) * 1.4, -6.4, -1)], 4.0, .7), 'hr', ink((lambda x, y, z: np.sin(np.abs(x) * 1.5 + y * .5) > .4, '-1', None), (lambda x, y, z: z < 90, '-1', None)))], N, HR, 24))
    mo = P['mouth']; p.append(([(E((0, 5.8, 0), (4.9, 5.8, 5.0)), 'sk', ink((lambda x, y, z: (z > 2) & near(y, 6.2, 1.5) & (np.abs(x) > .9), 0, None))), (E((0, 5.0, 4.9), (1.1, 2.0, 1.3)), 'sk', ink((lambda x, y, z: z > -9, 3, None))), (E((0, 10.6, -.5), (4.5, 2.6, 4.5)), 'hr', ink((lambda x, y, z: np.sin(x * 1.6 + z * .6) > .4, '-1', None))), (cap((-4.2, 9.6, 4.2), (0, 8.8, 5.2), 1.1, 1.1), 'hr'), (cap((0, 8.8, 5.2), (4.2, 9.6, 4.2), 1.1, 1.1), 'hr')], N, HR, 16))
    for i, (x0, L_, w, zz) in enumerate(((-4.2, 9.0, 2.5, 4.4), (4.2, 9.6, 2.5, 4.4), (-1.5, 14.6, 3.0, 5.6), (1.9, 12.4, 2.9, 5.8))):      # 수염 네 가닥이 물결친다
        sg = -1 if i % 2 == 0 else 1; b = sway(i * 1.3); d = mo * 1.6; p.append(([(lock([(x0 * .8, .6 - d, zz), (x0 * 1.3 + sg * .4, -L_ * .3 - d, zz + 1.8), (x0 * 1.1 - sg * .8 + b * .5, -L_ * .6 - d, zz + 2.2), (x0 * .9 + sg * 1.2 + b, -L_ * .9 - d, zz + 2.2), (x0 * .8 + sg * 4.0 + b * 1.6, -L_ - d, zz + 2.2)], w, .8), 'hr', ink((lambda x, y, z, x0=x0: near(np.sin((x - x0) * 1.6 + y * .28), -1, .5), '-1', None), (lambda x, y, z, x0=x0: near(np.sin((x - x0) * 1.6 + y * .28), 1, .3), '+1', None)))], N, HR, 24))
    p.append(([(lock([(-4.2, .8, 5.0), (0, 2.6, 6.6), (4.2, .8, 5.0)], 1.3, 1.3), 'hr', ink((lambda x, y, z: z > -9, 3, None)))], N, HR, 12))
    cr = [(tor((0, 12.6, -.8), 5.4, 1.5), 'br', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 8) > .6, 3, 'co')))]
    for i, a in enumerate((-1.75, -.9, 0, .9, 1.75)): h_ = (7.0, 4.6, 9.4, 4.6, 7.0)[i]; d = V(sin(a), 0, cos(a)); cr.append((lock([d * 5.4 + V(0, 12.6, -.8), d * 6.6 + V(0, 12.6 + h_ * .55, 0), d * 6.2 + V(0, 12.6 + h_, 0)], 1.9, .4), 'br'))
    cr.append((gem((0, 13.2, 4.8), 1.7, 2.4), 'gl', ink((lambda x, y, z: z > -9, 1 + P['lit'], None)))); p.append((cr, N, HR, 28)); p[h0:] = grow(p[h0:], 1.16)
    if P['tr']:
        g1 = 2 + P['lit']; tr = [(cap((-5.8, 27, 0), (5.8, 27, 0), 1.6, 1.6), 'br'), (gem((0, 23.4, 0), 3.0, 3.6), 'br', ink((lambda x, y, z: np.hypot(x, y - 23.4) < 1.5, g1 - 1, 'gl')))]; cut = 35 - 5 * P['lit']
        for x in (-6.2, 0, 6.2): tr += [(lock([(x, 27, 0), (x * 1.18, 33, 0), (x * 1.0, 40 + (4 if not x else 0), 0)], 1.9, .4), 'br', ink((lambda x_, y, z, x=x: y > cut - (0 if x else -0), 2, 'gl'), (lambda x_, y, z: y > cut + 3, 3, 'gl')))]
        for x in (-1, 1): tr.append((lock([(x * 6.8, 34, 0), (x * 9.6, 31.4, 0)], 1.3, .4), 'br'))
        o, Q = shaft(P, R); p.append(([(cap((0, -31, 0), (0, 26, 0), 1.15, 1.15), 'br', ink((lambda x, y, z: np.sin(y * .8) > .8, '-2', None), (lambda x, y, z: x < -.3, '+1', None))), *tr], o, Q, 52))
    return ground(p), R
def tip(P): P = hands(P); R = Rig(D, P); o, Q = shaft(P, R); return o + Q @ V(0, 42, 0) if P['tr'] else R.arm['r'][2]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N = R.neck
    if P['eye'] is not None and N[1] > 2:
        for sx in (-1, 1): stamp(im, pt, {0}, N + R.HR @ V(sx * 2.9, 7.4, 8), [(0, 0, '#ffffff' if P['eye'] else '#0a1420'), (sx, 0, '#4cd4e8' if P['eye'] else '#13242f'), (-sx, 0, '#0a1420')], True)
    return im
def frames():
    M.idle(); n = 6; w = lambda i, o=0: sin((i / n + o) * TAU)
    M.A['idle'] = [q(lean=.14 + .02 * w(i), y=-.7 * w(i), hl=(HL[0], HL[1] + .6 * w(i, .15), HL[2]), hr=(18, 11 + .7 * w(i), 9), wv=i / n * TAU, head=(.02 + .02 * w(i, .3), -.18, 0), eye=1) for i in range(n)]
    n = 8; M.A['run'] = [q(lean=.34 + .03 * sin(i / 8 * TAU * 2), y=1.2 * sin(i / 8 * TAU * 2), z=5, x=1.2 * sin(i / 8 * TAU), hl=(-17, 5 + 1.4 * sin(i / 8 * TAU), 0), hr=(18, 9 + sin(i / 8 * TAU), 11), st=(.05, 1, .42), wv=i / 8 * TAU * 2, ws=1.18, head=(-.22, -.12, 0), eye=1) for i in range(8)]
    go = q.go
    # 찌르기: 옆구리로 당겼다 온몸으로 내지른다
    go('thrust', [q(tw=.35, hr=(14, 8, 3), st=(.5, .3, .9), two=-13, lean=.1), (q(tw=.85, hr=(12, 9, -8), st=(.8, .04, .8), two=12, lean=-.02, z=-4, y=-1, gp=-6, head=(-.05, -.7, 0)), 1)], [q(tw=.35, hr=(10, 13, 17), st=(.85, -.04, .8), two=-13, lean=.45, z=7, y=-2.5, gp=2, lit=1, mouth=1, ws=1.3, head=(-.3, -.1, 0)), q(tw=.32, hr=(10, 13, 16), st=(.85, -.05, .8), two=-13, lean=.42, z=6.5, y=-2.4, gp=2, lit=1, head=(-.28, -.1, 0))])
    # 휘두르기: 뒤로 크게 감았다 물결째 쓸어 넘긴다
    go('sweep', [q(tw=.5, hr=(17, 13, 0), st=(-.3, .9, -.5), lean=.05), (q(tw=1.15, hr=(16, 13, -6), st=(-.95, .35, -.7), lean=0, z=-3, hl=(-10, 10, 12), head=(-.05, -.9, 0)), 1)], [q(tw=.2, hr=(15, 9, 13), st=(.35, -.12, 1), lean=.35, z=3, y=-2, hl=(-16, 8, -4), ws=1.35, lit=1, head=(-.2, -.1, 0)), q(tw=.1, hr=(15, 10, 14), st=(.95, 0, .5), lean=.36, z=4, y=-2.2, hl=(-18, 9, -6), ws=1.4, lit=1, head=(-.2, -.1, 0)), q(tw=.5, hr=(17, 12, 6), st=(.95, .25, -.3), lean=.3, z=3.6, y=-2, hl=(-17, 8, -7), ws=1.2, head=(-.2, -.4, 0))])
    # 내려찍기: 물기둥을 타고 솟았다 창끝을 거꾸로 꽂는다
    go('slam', [q(y=-4, lean=.35, hr=(12, 13, 10), st=(0, 1, .2), two=-9), (q(y=9, lean=-.18, hr=(5, 31, 5), st=(0, -1, .25), two=9, gp=0, ws=1.7, head=(.1, 0, 0), lit=1), 2)], [q(y=-7, lean=.5, hr=(4, 22, 15), st=(0, -1, .12), two=8, gp=-6, ws=2.0, lit=1, mouth=1, head=(-.4, 0, 0)), q(y=-6.4, lean=.46, hr=(4, 21, 15), st=(0, -1, .12), two=8, gp=-6, ws=1.7, lit=1, head=(-.36, 0, 0))])
    # 던지기 → 빈손 → 되돌아온 창을 받는다
    go('javelin', [q(tw=.4, hr=(17, 20, 0), st=(.6, .3, .8), hl=(-10, 14, 14)), (q(tw=.95, hr=(17, 27, -9), st=(.85, .08, .8), hl=(-6, 17, 17), lean=-.16, z=-4, gp=-8, lit=1, head=(-.05, -.8, 0)), 1)], [q(tw=-.1, tr=0, cu=0, hr=(8, 20, 18), hl=(-17, 6, -6), lean=.5, z=6, y=-2, mouth=1, head=(-.35, .1, 0)), q(tw=-.1, tr=0, cu=0, hr=(9, 14, 18), hl=(-17, 5, -5), lean=.36, z=4, y=-1.4, head=(-.3, .1, 0)), q(tw=-.3, tr=0, cu=0, hr=(14, 18, 15), hl=(-16.5, 4, 2), lean=.12, head=(-.2, .25, 0))])
    # 삼키기: 왼손 바닥을 아래로 내리눌러 바다를 부르고 → 위로 확 끌어올린다
    go('maw', [q(hl=(-12, 10, 14), cu=0, lean=.2), (q(hl=(-10, -2, 15), cu=0, lean=.5, y=-3, tw=-.2, head=(-.1, .2, 0), lit=1), 1), q(hl=(-11, 0, 15), cu=.4, lean=.46, y=-2.6, tw=-.15, head=(-.1, .2, 0), lit=1)], [q(hl=(-23, 33, 0), cu=1, lean=-.18, y=3.4, tw=.1, ws=1.7, lit=1, mouth=1, head=(-.3, .1, 0)), q(hl=(-23, 32, -1), cu=1, lean=-.14, y=2.6, tw=.1, ws=1.5, lit=1, head=(-.25, .1, 0))])
    # 날치 떼: 손등으로 옆으로 쓸어 보낸다
    go('school', [q(hl=(4, 14, 16), tw=.3, cu=0), (q(hl=(8, 15, 14), tw=.7, cu=0, lean=.05, head=(0, -.4, 0)), 1)], [q(hl=(-20, 16, 8), tw=-.55, cu=0, lean=.26, z=2, ws=1.4, mouth=1, head=(-.2, .4, 0)), q(hl=(-21, 15, 4), tw=-.7, cu=0, lean=.22, z=2, ws=1.3, head=(-.15, .5, 0))])
    # 해일: 두 팔을 벌려 들어 올렸다 앞으로 무너뜨린다
    go('tide', [q(hl=(-14, 6, 12), hr=(16, 6, 12), cu=0, lean=.4, y=-3), (q(hl=(-20, 32, -2), hr=(20, 30, -1), cu=0, st=(.25, 1, -.1), lean=-.24, y=5, ws=1.6, lit=1, mouth=1, head=(-.35, 0, 0)), 2)], [q(hl=(-11, 12, 20), hr=(13, 13, 18), cu=0, st=(.6, .4, .9), lean=.55, y=-3, z=5, ws=2.0, lit=1, mouth=1, head=(-.45, 0, 0)), q(hl=(-12, 9, 19), hr=(14, 11, 17), cu=0, st=(.6, .5, .9), lean=.5, y=-3, z=5, ws=1.7, lit=1, head=(-.4, 0, 0))])
    # 소용돌이: 창을 머리 위에서 빙빙 돌린다 (되풀이)
    go('whirl', [q(hr=(10, 26, 8), st=(.8, .5, .2), two=-9, lean=.05), (q(hr=(9, 36, 1), st=(1, .15, .1), two=-8, lean=-.08, y=1, lit=1, gp=-3, head=(-.2, 0, 0)), 1)], [q(hr=(9, 37 + (i % 2) * .6, 0), st=(cos(i * TAU / 6), .12, sin(i * TAU / 6)), lean=-.05, y=1.4 + .6 * (i % 2), lit=1, gp=-3, hl=(-15, 14, 9), cu=0, ws=1.5, head=(-.22, .08 * (-1) ** i, 0), wv=i * TAU / 3) for i in range(6)])
    # 상어: 창끝으로 바닥 셋을 짚는다 · 손짓으로 물어라
    go('sharks', [q(st=(.4, -.1, 1), hr=(15, 16, 6), lean=.12, tw=.2), (q(st=(.2, -.8, 1), hr=(14, 17, 9), lean=.32, tw=.3, y=-1, lit=1, gp=-8), 1)], [q(st=(.6, -.7, .8), hr=(14, 15, 14), lean=.42, tw=-.1, y=-1.6, z=2, lit=1, gp=-8, hl=(-14, 10, 14), cu=0, mouth=1, head=(-.3, 0, 0)), q(st=(1, -.65, .4), hr=(15, 15, 14), lean=.4, tw=-.35, y=-1.6, z=2, lit=1, gp=-8, hl=(-15, 9, 14), cu=0, head=(-.3, .2, 0))])
    # 크라켄: 주먹을 땅에 박고 → 촉수를 끌어 올린다
    go('kraken', [q(hl=(-14, 22, 4), lean=-.05, tw=-.2), (q(hl=(-12, -6, 15), lean=.85, y=-6, tw=.1, head=(-.45, 0, 0)), 1), q(hl=(-12, -7, 15), lean=.9, y=-6.6, tw=.1, head=(-.45, 0, 0), ws=1.4)], [q(hl=(-16, 24, 10), cu=.3, lean=.1, y=1, tw=-.2, ws=1.6, mouth=1, lit=1, head=(-.35, .1, 0)), q(hl=(-17, 26, 6), cu=.1, lean=-.02, y=1.6, tw=-.2, ws=1.5, lit=1, head=(-.3, .1, 0))])
    # 진주조개: 손바닥에 올린 것을 뿌린다
    go('clams', [q(hl=(-8, 8, 14), cu=.5, lean=.2, tw=-.1, head=(.1, .1, 0)), (q(hl=(-9, 9, 13), cu=.6, lean=.12, tw=.4, head=(.1, -.2, 0)), 1)], [q(hl=(-16, 17, 16), cu=0, lean=.3, tw=-.5, z=2, head=(-.2, .4, 0)), q(hl=(-21, 14, 10), cu=0, lean=.26, tw=-.6, z=2, head=(-.18, .45, 0))])
    # 창비: 창을 곧게 하늘로 치켜든다
    go('rain', [q(hr=(14, 6, 10), st=(0, 1, 0), lean=.3, y=-2), (q(hr=(13, 33, 5), st=(0, 1, -.05), lean=-.2, y=2.4, lit=1, mouth=1, hl=(-18, 2, 4), head=(-.5, -.2, 0), gp=-4), 2)], [q(hr=(13, 35, 4), st=(0, 1, -.12), lean=-.24, y=3.4, lit=1, mouth=1, hl=(-19, 5, 2), head=(-.52, -.2, 0), gp=-2, ws=1.5), q(hr=(13, 34, 4), st=(0, 1, -.1), lean=-.22, y=3, lit=1, hl=(-19, 4, 2), head=(-.5, -.2, 0), gp=-2, ws=1.3)])
    # 솟구치는 물줄기: 창 자루 끝으로 땅을 쿵 찧는다
    go('geyser', [q(hr=(15, 16, 9), st=(0, 1, 0), y=.6), (q(hr=(14, 24, 9), st=(.02, 1, 0), y=2.2, lean=0, hl=(-16, 8, 8), gp=2, head=(-.1, -.1, 0)), 1)], [q(hr=(15, 4, 12), st=(.02, 1, .08), y=-4, lean=.36, hl=(-17, 3, 4), lit=1, ws=1.7, mouth=1, head=(-.25, -.1, 0)), q(hr=(15, 5, 12), st=(.02, 1, .08), y=-3.4, lean=.32, hl=(-17, 3, 4), lit=1, ws=1.4, head=(-.22, -.1, 0))])
    # 물의 말: 고삐를 채듯 두 손을 당겼다 놓는다
    go('horses', [q(hl=(-9, 12, 17), lean=.3, z=1), (q(hl=(-13, 15, -4), lean=-.16, z=-3, tw=-.3, head=(0, .2, 0)), 1)], [q(hl=(-9, 17, 19), st=(.7, .2, .9), hr=(15, 13, 14), lean=.44, z=5, tw=.1, ws=1.7, lit=1, mouth=1, head=(-.35, 0, 0)), q(hl=(-10, 15, 19), st=(.7, .3, .9), hr=(15, 12, 14), lean=.4, z=5, ws=1.5, lit=1, head=(-.32, 0, 0))])
    # 가라앉히기: 두 손으로 창을 땅에 박고 천천히 돌려 바다를 연다
    go('flood', [q(hr=(6, 26, 10), st=(0, 1, 0), two=-8, y=2), (q(hr=(5, 9, 14), st=(0, 1, .05), two=7, y=-3, lean=.4, lit=1, head=(.05, 0, 0)), 2)], [q(hr=(5, 11, 14), st=(.12 * sin(i * TAU / 4), 1, .1), two=7, y=-2 + .6 * (i % 2), lean=.3, lit=1, ws=1.8 + .2 * (i % 2), mouth=1, head=(-.4, .1 * (i % 2), 0), wv=i * TAU / 2) for i in range(4)])
    # 전기뱀장어: 창끝을 앞으로 내밀어 흔든다
    go('eel', [q(hr=(13, 14, 4), st=(.6, .4, .8), two=-9), (q(hr=(12, 13, 0), st=(.7, .15, .8), two=-9, lean=.02, lit=1, z=-2), 1)], [q(hr=(11, 14, 12), st=(.5, -.05, 1), two=-11, lean=.35, z=3, lit=1, head=(-.25, .1, 0)), q(hr=(11, 15, 13), st=(1, .2, .6), two=-11, lean=.36, z=3, lit=1, head=(-.25, -.05, 0)), q(hr=(11, 14, 13), st=(.7, 0, .9), two=-11, lean=.37, z=3, lit=1, head=(-.25, .1, 0))])
    # 유령선: 두 팔을 하늘로 · 가라앉은 배를 부른다
    go('ship', [q(hl=(-15, 0, 10), hr=(17, 2, 11), cu=0, lean=.6, y=-5, head=(.2, 0, 0)), (q(hl=(-17, 33, 3), hr=(18, 32, 3), st=(.1, 1, -.1), cu=0, lean=-.3, y=6, ws=1.9, lit=1, mouth=1, head=(-.5, 0, 0)), 3)], [q(hl=(-15, 24, 14), hr=(12, 24, 14), st=(.6, .5, .9), cu=1, lean=.2, y=3, ws=2.0, lit=1, mouth=1, head=(-.3, 0, 0)), q(hl=(-14, 13, 18), hr=(12, 13, 17), st=(.7, .2, .9), cu=1, lean=.46, y=0, z=4, ws=1.9, lit=1, mouth=1, head=(-.4, 0, 0))])
    M.A['hit'] = [q(lean=-.36, z=-4, ro=.14, hl=(-17, 16, 4), hr=(18, 16, 3), st=(.4, 1, -.3), cu=0, eye=0, mouth=1, head=(-.3, .3, .2), ws=.8), *[q(lean=.5, y=-4 + .3 * i, hl=(-13, 0, 11), hr=(15, 9, 11), st=(.1, 1, .25 + .05 * i), ro=(-.08, .06, 0)[i], eye=0, head=(.4, .1 * (-1) ** i, 0), ws=.75, wv=i * 2.1) for i in range(3)]]
    dn = lambda y, **k: q(y=y, tr=1, eye=0, **k)      # 쓰러짐: 무릎이 풀리듯 파도째 가라앉는다 · 왕관이 마지막으로 잠긴다
    M.A['death'] = [dn(0, lean=-.4, ro=.12, hl=(-17, 18, 2), hr=(18, 18, 2), st=(.5, 1, -.4), cu=0, mouth=1, head=(-.4, .2, .2), ws=1.3), dn(-5, lean=.35, hl=(-12, 2, 12), hr=(16, 8, 10), st=(.1, 1, .2), head=(.35, 0, 0), ws=1.6, wv=1), dn(-12, lean=.5, hl=(-14, 6, 10), hr=(17, 16, 8), st=(.2, 1, .1), head=(.4, 0, .1), ws=1.9, wv=2), dn(-21, lean=.4, hl=(-15, 14, 8), hr=(16, 24, 6), st=(.3, 1, 0), head=(.35, 0, .1), ws=1.7, wv=3), dn(-31, lean=.2, hl=(-14, 25, 6), hr=(15, 33, 5), st=(.35, 1, 0), cu=.2, head=(.1, 0, .1), ws=1.4, wv=4), dn(-41, lean=.1, hl=(-13, 30, 6), hr=(14, 37, 4), st=(.4, 1, 0), cu=0, head=(-.1, 0, .1), ws=1.1, wv=5), dn(-52, lean=.1, hl=(-13, 30, 6), hr=(14, 38, 4), st=(.45, 1, 0), cu=0, ws=.8, wv=6), dn(-64, hr=(14, 38, 4), st=(.5, 1, 0), ws=.55, wv=7)]
    for k, l in M.A.items():
        if k not in ('idle', 'run', 'whirl', 'flood', 'hit', 'death'):
            for i, f in enumerate(l): f['wv'] = i * .9
    return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'seaKing3', 'u_seaKing3', tip=tip)
