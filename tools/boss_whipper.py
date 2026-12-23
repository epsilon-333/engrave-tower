"""85층 전갈 채찍꾼 동작 (archivist · u_whipper3 · 2026-12-22): 기본 모습은 tools/boss_deep.py 85 (사용자 확정) 그대로
마디진 꼬리 채찍은 준비 동안만 그림에 있고 · 휘두르는 순간에는 빈손 줄(이름 끝 0)에 입체 채찍을 잇는다 (render/rope3.js).   python3 tools/boss_whipper.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_puff import ground, Poser
from math import atan2
def SET(): setup(190, 150, 88, 116, {'cl': ['#20141e', '#402630', '#683e3a', '#946048', '#c48e5e'], 'dk': ['#0e0a14', '#1c1622', '#302634', '#4c3e4a', '#705c60'], 'wr': ['#42302e', '#765c4c', '#a88a68', '#d4ba8c', '#f4e4bc'], 'ch': ['#240c1a', '#541a26', '#8c3028', '#c85c30', '#f4a04c'], 'wh': ['#2c0c1c', '#5c1628', '#982a30', '#cc4c3c', '#f08858'], 'gl': ['#c8581c', '#ff9a2c', '#ffdc74', '#fffbe0', '#ffffff']}, outline=(12, 7, 14), yaw=.62, pitch=.13, rim=('cl', 'ch', 'wh', 'wr'), z=.80)
SET()
D = dict(hip=24, hw=4.2, sh=(10.8, 16.4), neck=17.4, arm=(9.6, 10), leg=(12, 11.6), ank=2.4)
# 채찍 모양 (오른손에서 잰 화면 칸 · 열 점)
REST = ((1.4, 4), (8.6, 12), (19, 13), (26, 5), (24.4, -6), (16.4, -14), (15.6, -23), (24, -30), (33, -27.6), (36, -20.6))
BACK = ((-5, 5), (-13, 8), (-22, 7), (-30, 1), (-34, -8), (-31, -17), (-24, -22), (-26, -30), (-35, -32), (-41, -27))      # 등 뒤로 넘긴
HIGH = ((-3, 6), (-10, 11), (-19, 12), (-27, 8), (-32, 0), (-31, -10), (-25, -17), (-28, -25), (-36, -26), (-41, -20))
LOOP = tuple((4 + 17 * cos(-1.2 + i * .70), 13 + 8.5 * sin(-1.2 + i * .70)) for i in range(10))      # 머리 위 올가미
def loop(a): return tuple((2 + (15 + i * .9) * cos(a + i * .62), 13 + (6 + i * .4) * sin(a + i * .62)) for i in range(10))
HANG = ((2, -5), (5, -11), (10, -14), (15, -10), (15, -3), (9, -1), (5, -6), (8, -15), (16, -19), (22, -14))      # 손에 감아 쥔
DRAG = ((-4, -7), (-9, -15), (-17, -22), (-26, -25), (-35, -24), (-43, -26), (-50, -25), (-56, -22), (-62, -23), (-67, -18))      # 땅에 끌리는
HL, HR_ = (-14, 2, 8), (17, 15, 5)
M = Moves(D, {'w': REST, 'wh': 1, 'gr': 1, 'cu': 1, 'cp': 0, 'up_': 0, 'ey': 1, 'el': (-1.3, -.5, .2), 'er': (1.3, -.5, .2)}, lean=.22)
q = Poser(M, 7.3, {'hl': HL, 'hr': HR_, 'twist': -.18})
def build(P):
    R = Rig(D, P); p = []; ph = P['ph']
    for i, (Q, w) in enumerate((((( 2, 17, -5), (-9, 21, -9), (-20, 18, -13), (-31, 24, -16)), 4.4), (((1, 15, -5), (-8, 13.6, -9), (-17, 8.6, -12), (-27, 10.6, -14)), 3.8))):      # 목도리 두 자락
        g_ = lambda j: (Q[j][0] + P['cp'] * .35 * j / 3 - (0 if P['cp'] > -9 else 1.5 * j), Q[j][1] + 2.4 * sin(ph + j * 1.5 + i) * j / 3 + P['up_'] * j * 2.2, Q[j][2]); F = loft([(*g_(0), w * .8, 1.6), (*g_(1), w, 1.5), (*g_(2), w * .86, 1.2), (*g_(3), .7, .6)], 16); p.append(([(F, 'wh', lm(F, (lambda t, v, x, y, z: near(np.sin(v * 5 + t * 7), 1, .3), '+1', None), (lambda t, v, x, y, z: near(np.sin(v * 5 + t * 7), -1, .3), '-1', None), (lambda t, v, x, y, z: t > .93, 1, None)))], R.T(O0), R.G, 60))
    # 긴 옷 · 다리
    cape(p, R, P, 'cl', 9.5, 15, min(35, max(9, R.T((0, 14, 0))[1] - 2)), back=-3.4, ph=1.2 + ph, sway=-5 + P['cp'], top=14, n=9, rag=5, th=1.0, rules=((lambda x, y, z: near(np.sin(x * .8 + y * .15), 1, .35), '+1', None), (lambda x, y, z: near(np.sin(x * .8 + y * .15), -1, .35), '-1', None), (lambda x, y, z: y < -12, '-1', None)))
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(-.1) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.6, 3.6), 'dk'), (ell((0, l1 * .5, 1), (4.4, 5, 4.2)), 'dk')], a, frame(a, kn, kf), 18))
        p.append(([(cap((0, 0, 0), (0, l2, 0), 3.5, 2.7), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x * .8) > .45, '-2', None))), (ell((0, .4, 1.8), (3.5, 3.6, 2.6)), 'ch', ink((lambda x, y, z: near(y, .4, .5), 0, None)))], kn, frame(kn, f, kf), 16)); p.append(([(box((0, -.4, 2.0), (3.1, 2.0, 5.0), 1.2, .2), 'dk', ink((lambda x, y, z: z > 5, '+1', None))), (cone((-1.4, -.6, 6), (-1.6, -1.4, 9), 1.2, .3), 'ch'), (cone((1.4, -.6, 6), (1.6, -1.4, 9), 1.2, .3), 'ch')], f, FR, 11))
    p.append(([(skirt(15, 6.6, 10.5, (0, 0), 1, 5, 7, .8), 'cl', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .5, '-1', None), (lambda x, y, z: (z > 0) & (np.abs(x) < 2.8), 0, 'dk')))], R.T((0, 1.6, 0)), R.G @ ry(-.1), 24))
    # 몸통: 붕대 감은 배 · 껍질 가슴판 · 엇갈린 띠
    p.append(([(ell((0, 5.6, 0), (7.2, 7.0, 5.4)), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x * .5) > .4, '-2', None))), (ell((0, 13.0, 0), (10.4, 6.4, 6.8)), 'dk'), (box((0, 12.0, 4.6), (6.8, 5.0, 2.6), 1.6, .4), 'ch', ink((lambda x, y, z: near(y + np.abs(x) * .4, 14.4, .6) | near(y + np.abs(x) * .4, 11, .6) | (near(x, 0, .5)), 0, None))), (tor((0, .8, 0), 6.8, 1.7), 'dk', ink((lambda x, y, z: (z > 3) & (np.abs(x) < 2.4), 3, 'ch')))], R.T(O0), R.B, 26))
    # 팔: 붕대 · 쇠빛 장갑 / 어깨: 겹친 전갈 껍질과 가시
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.8, 3.2), 'dk')], s_, Fu, 16)); p.append(([(cap((0, 0, 0), (0, l2 * .7, 0), 3.4, 2.9), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x) > .4, '-2', None)))], e, Ff, 16)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -1.6, 0), Ff, sx, .72, P['cu'] if k == 'l' else 1.0, 'wr')), .6, wd=0, sm_=.3, seam='own')], h, G0, 12))
        up = max(0, (R.B.T @ (h - s_))[1]) / 20; big_ = 1.18 if sx > 0 else .92
        for n_ in (2, 1, 0): c = V(sx * (1.6 + n_ * 1.7), 1.6 - n_ * 3.0, 0) * big_; r_ = (7.0 - n_ * .9) * big_; p.append(([(ell(O0, (r_, 3.9 * big_, r_)), 'ch', ink((lambda x, y, z, q=3.9 * big_: y < -q * .30, 0, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x) * 5), 1, .10), '-1', None))), *([(cone((sx * 2.4, 2.6, d), (sx * 6.0, 8.4 - abs(d), d * 1.6), 1.7, .3), 'ch') for d in (-2.4, 2.4)] if n_ == 0 else [])], R.T((sx * 10.4, 17.4 + up * 1.4, .4)) + R.B @ c, R.B @ rz(-sx * (.2 + n_ * .28 - up * .5)), 14))
    # 두건 · 붕대 감은 얼굴 · 목도리 뭉치
    HR = R.HR; N = R.T((0, 17.4, 2.0)); K = 1.12; h0 = len(p); fc = lambda x, y, z: np.hypot(x / 4.6, (y - 5.4) / 4.8)
    p.append(([(ell((0, 6.4, -.6), (6.6, 6.8, 6.8)), 'cl', ink((lambda x, y, z: (z > 0) & near(fc(x, y, z), 1.18, .20), '+1', None), (lambda x, y, z: (z > 0) & (fc(x, y, z) < 1), 0, 'dk'), (lambda x, y, z: (z > 0) & (fc(x, y, z) < .94) & (y < 4.0), 2, 'wr'), (lambda x, y, z: (z > 0) & (fc(x, y, z) < .94) & (y < 4.0) & (np.sin(y * 2.2 + x * .7) > .5), 0, 'wr'), (lambda x, y, z: (z < 1) & near(np.sin(y * .8 - z * .6), 1, .15), '-1', None))), (lock([(0, 12.4, 2.6), (0, 13.4, -3.6), (0, 11.4, -10.4)], 3.4, .8), 'cl'), (lock([(0, 13.0, 1), (0, 13.6, 4.4), (0, 11.6, 7.6)], 2.4, .9), 'cl')], N, HR, 24))
    p.append(([(tor((0, 0, .6), 6.0, 3.1), 'wh', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + y * 1.3) > .5, '-1', None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + y * 1.3) < -.7, '+1', None)))], N, HR, 14)); p[h0:] = grow(p[h0:], K)
    # 채찍: 크게 휘었다가 땅을 쓸고 침이 고개를 든다 · 마디마다 껍질
    h = R.arm['r'][2]; fr = L.VIEW.T
    if P['wh']:
        W = [h + fr @ V(-1.6, -4.6, 0)] + [h + fr @ V(x, max(y, 2.2 - h[1]) if P['gr'] else y, 2 + .4 * n_) for n_, (x, y) in enumerate(P['w'])]
        F = loft([(*q, 1.7 + .10 * i, 1.7 + .1 * i) for i, q in enumerate(W)], 54); p.append(([(F, 'ch', lm(F, (lambda t, v, x, y, z: np.sin(t * 118) > .35, 0, None), (lambda t, v, x, y, z: t < .07, 1, 'dk')))], O0, G0, 130))
        e = W[-1]; d = fr.T @ (W[-1] - W[-2]); sa = atan2(d[1], d[0]) - pi / 2; p.append(([(ell((0, 1.4, 0), (3.4, 3.7, 3.0)), 'ch'), (lock([(-.4, 3.6, 0), (-3.0, 8.0, 0), (-8.0, 8.4, 0)], 2.0, .3), 'gl', ink((lambda x, y, z: z < 90, 1, None), (lambda x, y, z: x < -3.4, 2, None)))], e, fr @ rz(sa), 16))
    return ground(p), R
def tip(P): R = Rig(D, P); return R.arm['r'][2]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N = R.T((0, 17.4, 2.0)); HR = R.HR
    if (L.VIEW @ (HR @ V(0, 0, 1)))[2] > .1:
        for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ (V(sx * 2.5, 6.4, 7.4) * 1.12), [(0, 0, '#fffbe0' if P['ey'] else '#5c1628'), (sx, 0, '#ff9a2c' if P['ey'] else '#0e0a14')], True)
    return im
def frames():
    n = 6; w = lambda i, o=0: sin((i / n + o) * TAU); go = q.go; t = lambda a, **k: q(tw=a, **k) if 0 else {**q(**k), 'twist': a - .18}
    sh = lambda W, i, a=1.6: tuple((x + a * sin(i / n * TAU + j * .6) * j / 9, y + a * .7 * sin(i / n * TAU + j * .7 + 1) * j / 9) for j, (x, y) in enumerate(W))
    M.A['idle'] = [{**q(lean=.22 + .02 * w(i), y=-2.4 - .5 * w(i), F=(-.28, .37, .2), hr=(17, 15 + .6 * w(i), 5), hl=(-14, 2 + .5 * w(i, .3), 8)), 'ph': i / n * TAU, 'w': sh(REST, i)} for i in range(n)]
    b = q(lean=.42, y=-3.5, hr=(12, 4, -8), hl=(-10, 8, 12), cp=-9, w=DRAG); M.A['run'] = [{**f, 'ph': i / 8 * TAU, 'w': tuple((x, y + 1.6 * sin(i / 8 * TAU + j * .8)) for j, (x, y) in enumerate(DRAG))} for i, f in enumerate(walk(b, 8, 10, 6, 1.4, 4, sway=.06))]
    B = lambda a=.55, **k: t(a, **{**dict(F=(.3, -.4, .5), y=-5, z=-3, hr=(12, 22, -11), hl=(-9, 11, 12), lean=.04, w=BACK, cp=4, head=(0, -.3, 0)), **k})      # 뒤로 젖힌 준비
    C = lambda a=-.7, **k: t(a, **{**dict(F=(-.55, .5, .8), y=-7, z=5, hr=(12, 12, 17), hl=(-15, 6, -7), lean=.46, wh=0, cp=-14, head=(-.2, .3, 0)), **k})      # 내지른
    # 가로 후려치기
    go('lash', [B(.3), (B(.75), 1)], [C(-.8), C(-.9, hr=(4, 9, 17), cp=-8), t(-.5, hr=(2, 8, 14), w=HANG, y=-4)])
    # 내려치기: 채찍이 하늘로 섰다가 떨어진다
    go('crack', [B(.2, hr=(12, 26, -6), w=HIGH), (B(.2, hr=(9, 31, -6), lean=-.18, y=.5, w=HIGH, up_=1), 1)], [C(-.3, hr=(9, 3, 18), lean=.6, y=-9), C(-.3, hr=(9, 2, 18), lean=.6, y=-9.4, cp=-8), C(-.3, hr=(10, 5, 16), lean=.45, y=-6, cp=-5)])
    # 휘감아 끌어오기: 옆으로 당겨 두 손으로 확
    go('hook', [B(.5, hr=(16, 13, -9), w=HANG)], [C(-.5, hr=(10, 15, 19)), t(.6, F=(.4, -.45, .8), y=-7, z=-5, hr=(11, 11, -4), hl=(4, 10, 6), lean=-.2, wh=0, cp=8, head=(0, -.3, 0)), t(.7, F=(.4, -.45, .8), y=-8, z=-6, hr=(10, 10, -7), hl=(4, 9, 4), lean=-.24, wh=0, cp=5, head=(0, -.3, 0))])
    # 발차기 (끌어온 뒤)
    KF = lambda dx, y, **k: {**t(-.1, F=(-.15, .4, 0), y=-2, z=2, x=-4, w=HANG, **k), 'fr': (dx, y, 15), 'fl': (-5, 0, -3)}
    M.A['kick'] = [t(.3, F=(.1, .1, 0), up=(0, 7), y=-3, lean=.02, w=HANG, hr=(14, 8, -2)), KF(23, 20, lean=-.3, hr=(12, 9, -8), cp=-8, hl=(-14, 13, 4)), KF(22, 18, lean=-.24, hr=(12, 9, -8), cp=-5, hl=(-14, 12, 4)), q(w=HANG)]; M.beat['kick'] = 1
    # 채찍 회오리: 머리 위로 크게 돌린다 (넉 장이 되풀이)
    M.A['whirl'] = [t(.2, hr=(12, 26, 2), w=loop(0)), t(.3, hr=(10, 29, 3), w=loop(1.2), y=-1)] + [t(.25 * sin(i / 4 * TAU), hr=(8 + 4 * cos(i / 4 * TAU), 29, 3 + 3 * sin(i / 4 * TAU)), hl=(-15, 8, 4), wh=0, y=-1.5 - (i % 2), cp=6 * cos(i / 4 * TAU), up_=.8) for i in range(4)] + [q(w=HANG)]; M.beat['whirl'] = 2
    # 모래 속으로: 몸을 웅크렸다 머리부터 뛰어든다 / 솟기
    go('dive', [q(y=-9, lean=.6, hr=(13, 4, 9), hl=(-13, 3, 9), w=HANG, head=(-.3, 0, 0))], [q(y=9, up=(9, 11), F=(-.5, -.8, 0), lean=.9, hr=(7, 24, 12), hl=(-7, 24, 12), wh=0, cp=-6, up_=1), q(y=-2, up=(9, 13), F=(-.8, -1.1, 0), lean=1.45, hr=(6, 25, 9), hl=(-6, 25, 9), wh=0, up_=2)], back=0); M.A['dive'] = M.A['dive'][:-1]
    go('rise', [q(y=12, up=(12, 14), lean=-.1, F=(-.2, .3, 0), hr=(9, 31, 4), hl=(-16, 12, 6), w=loop(.6), up_=-1.4)], [q(y=8, up=(8, 11), lean=.1, F=(-.4, .4, .6), hr=(18, 18, 6), hl=(-18, 14, 4), wh=0, up_=1.2), q(y=-9, lean=.5, F=(-.4, .5, 1.4), hr=(17, 6, 10), hl=(-15, 0, 12), wh=0, up_=2, cp=5)])
    # 독침 부채: 채찍을 가슴 앞에서 튕긴다
    go('fan', [t(.7, hr=(-3, 14, 13), hl=(-12, 7, 10), w=HANG, y=-4, lean=.2)], [C(-.5, hr=(20, 15, 9), lean=.15), C(-.4, hr=(20, 13, 6), lean=.18, cp=-8)])
    # 전갈 부르기: 채찍 손잡이로 땅을 두드린다
    go('call', [q(y=-3, hr=(12, 18, 8), w=HANG, lean=.2), q(y=-1, hr=(12, 24, 6), w=HANG, lean=.02)], [q(y=-13, F=(-.55, .4, .6), lean=.55, hr=(9, -2, 15), hl=(-14, 6, 4), w=HANG, head=(-.45, 0, 0)), q(y=-12.4, F=(-.55, .4, .6), lean=.5, hr=(9, 1, 14), hl=(-14, 7, 4), w=HANG, head=(-.42, 0, 0))])
    # 땅을 가리켜 구덩이 / 올가미를 던진다
    go('point', [q(y=-3, hl=(-10, 16, 8), cu=.2, w=HANG, lean=.05)], [t(.2, hl=(-6, 5, 18), cu=.1, w=HANG, lean=.45, y=-5, cp=-5), t(.2, hl=(-6, 4, 18), cu=1, w=HANG, lean=.48, y=-5.5, cp=-3)])
    go('lasso', [t(.2, hr=(10, 28, 2), w=loop(0), y=-1), t(.3, hr=(12, 29, 0), w=loop(2), y=-1), t(.3, hr=(10, 29, 3), w=loop(4), y=-1)], [C(-.4, hr=(10, 22, 18), lean=.35, y=-4), t(.4, hr=(9, 12, -2), hl=(3, 11, 7), wh=0, lean=-.16, y=-6, F=(.35, -.4, .6), cp=5)])
    # 채찍 걸고 날아가기
    go('swing', [B(.5, hr=(12, 28, -4), w=HIGH, y=-6)], [q(y=9, up=(6, 10), F=(-.7, -.3, 0), lean=.35, hr=(8, 32, 10), hl=(-13, 12, -4), wh=0, cp=-14, up_=.4), q(y=9, up=(11, 5), F=(-.2, -.8, 0), lean=.5, hr=(8, 32, 8), hl=(-15, 10, -4), wh=0, cp=-15, up_=.6)])
    # 꼬리 찌르기: 채찍을 어깨 위로 전갈 꼬리처럼 세운다
    TAIL = ((-6, 2), (-13, 6), (-18, 14), (-16, 24), (-8, 31), (2, 33), (11, 30), (17, 24), (20, 18), (22, 12)); T = t(.15, F=(-.5, .55, 1.6), y=-10, lean=.55, hr=(12, 8, -2), hl=(-13, 1, 14), w=TAIL, head=(-.4, 0, 0))
    go('tail', [t(.1, y=-6, lean=.4, hr=(12, 9, 0), w=TAIL), (T, 1)], [{**T, 'wh': 0, 'lean': .66}, T, {**T, 'wh': 0, 'lean': .66}, T])
    # 모래 장막: 목도리로 얼굴을 가리고 사라진다
    go('veil', [t(.4, hl=(6, 14, 11), hr=(12, 4, -4), w=HANG, y=-5, lean=.3, head=(.3, .2, 0))], [t(-.5, hl=(-20, 15, 4), cu=0, hr=(10, 4, -6), w=HANG, y=-7, lean=.4, cp=-15, up_=1.4), t(-.6, hl=(-19, 12, -2), cu=0, hr=(8, 5, -4), w=HANG, y=-9, lean=.55, cp=-9, up_=2)])
    # X자
    go('cross', [B(.6, hr=(14, 27, -6), w=HIGH), B(.7, hr=(13, 28, -9), lean=-.05, w=HIGH)], [C(-.6, hr=(-4, 1, 17), lean=.5), t(-.8, hr=(-9, 24, 6), lean=0, wh=0, y=-3, hl=(-15, 5, -3)), C(-.1, hr=(17, 2, 15), lean=.5)])
    # 모래 뱀: 바닥을 긁어 물결을 보낸다
    go('snake', [B(.7, y=-9, hr=(17, 3, -10), w=DRAG, lean=.3)], [C(-.6, y=-11, hr=(8, 1, 19), lean=.62), C(-.6, y=-11, hr=(8, 3, 19), lean=.58, cp=-9)])
    # 독비: 머리 위로 돌리다 하늘로 튕긴다
    go('rain', [t(.2, hr=(10, 28, 2), w=loop(0)), t(.2, hr=(10, 29, 2), w=loop(2.4), y=-3)], [q(y=2, up=(2, 3), hr=(9, 33, 1), hl=(-18, 12, 0), lean=-.25, wh=0, head=(-.5, 0, 0), up_=-.8), q(y=-1, hr=(9, 32, 1), hl=(-18, 11, 0), lean=-.2, wh=0, head=(-.5, 0, 0))])
    # 거대 전갈: 두 팔을 집게처럼 벌렸다 부딪친다
    go('giant', [q(y=-6, lean=.35, hr=(17, 6, 9), hl=(-17, 6, 9), w=HANG), q(y=-3, lean=-.05, hr=(23, 20, 4), hl=(-23, 20, 4), cu=.2, w=HANG, up_=1, head=(-.35, 0, 0))], [q(y=-8, lean=.42, hr=(5, 14, 17), hl=(-5, 14, 17), w=HANG, cp=6), q(y=-8, lean=.45, hr=(4, 14, 17), hl=(-4, 14, 17), w=HANG)])
    # 쇠말뚝 그물: 침 넷을 던져 박고 당긴다
    go('wire', [t(.5, hr=(-4, 12, 12), hl=(4, 14, 12), w=HANG, y=-4)], [q(y=-2, hr=(22, 17, 6), hl=(-22, 17, 6), cu=.3, wh=0, lean=.05, cp=-5), q(y=-9, hr=(6, 9, 6), hl=(-6, 9, 6), wh=0, lean=-.1, F=(-.4, .4, 1.4)), q(y=-10, hr=(5, 8, 4), hl=(-5, 8, 4), wh=0, lean=-.16, F=(-.4, .4, 1.4))])
    # 채찍이 박혀 못 뺀다: 두 손으로 당기며 버둥
    T_ = lambda i: t(.35 + .08 * (i % 2), F=(-.6, .1, .8), y=-8 - (i % 2) * 1.2, z=-4 - (i % 2) * 1.5, lean=-.28 - .08 * (i % 2), hr=(6, 9, 14 - (i % 2) * 2), hl=(-1, 8, 13 - (i % 2) * 2), wh=0, head=(.25, 0, 0), cp=4 * (i % 2), ph=i * 1.5)
    M.A['stuck'] = [T_(i) for i in range(4)]
    M.A['dazed'] = [q(F=(-.6, .3, .4), y=-13 - .5 * (i % 2), lean=.5, hr=(12, -2, 12), hl=(-10, -1, 13), w=HANG, head=(.4 + .06 * sin(i / 4 * TAU), 0, 0), ey=0, ph=i / 4 * TAU) for i in range(4)]
    M.A['hit'] = [t(.4, lean=-.2, z=-3, y=-4, head=(-.3, .3, .15), w=HANG, hl=(-17, 12, 4), cu=0), q(w=HANG)]
    M.A['death'] = [t(.5, lean=-.3, z=-4, y=-3, head=(-.4, .3, .15), w=HANG, hl=(-18, 15, 2), cu=0, up_=1), q(F=(-.5, .1, .4), y=-11, lean=.3, hr=(13, 2, 9), hl=(-4, 9, 9), w=HANG, head=(.2, 0, 0)), q(F=(-.5, .1, .4), y=-14, lean=.7, hr=(14, -6, 14), hl=(-9, -4, 15), w=HANG, head=(.4, 0, 0), ey=0), q(F=(-.8, -.4, .3), y=-19, lean=1.15, hr=(13, 2, 13), hl=(-12, 3, 12), wh=0, head=(.3, 0, 0), ey=0, up_=1.4), q(F=(-1.2, -.9, .3), y=-21.4, lean=1.5, hr=(15, 9, 6), hl=(-13, 11, 5), wh=0, head=(0, .3, 0), ey=0, up_=1.6), q(F=(-1.2, -.9, .3), y=-21.6, lean=1.52, hr=(15, 9, 6), hl=(-13, 11, 5), wh=0, head=(0, .3, 0), ey=0, up_=.6)]
    return M.A
A = frames()
for k_ in ('idle', 'run', 'crack', 'hook', 'whirl', 'rise', 'fan', 'lasso', 'swing', 'tail', 'cross', 'snake', 'rain', 'wire', 'veil', 'kick'): A[k_ + '0'] = [{**f_, 'wh': 0} for f_ in A[k_]]      # 채찍이 손을 떠나 있는 동안의 빈손 (renderer.js _whipT)
if __name__ == '__main__': print(M.beat); main(render, A, 'whipper3', 'u_whipper3', tip=tip)
