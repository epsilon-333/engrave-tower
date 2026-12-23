"""가면 족장이 부리는 것들 (render/maskfx.js · 2026-12-22): 허공의 거대한 해골 가면 msk(다묾 · 벌림 · 덥석) · 얼굴 새긴 토템 tot(잠듦 · 뿜음 · 부서짐) · 매달린 거대한 뼈도끼 axe(열일곱 각) · 나무 말뚝 stk(넷) · 덤불 속 고블린 amb(숨음 · 대롱) · 모닥불 장작 log
python3 tools/fx_mask.py [보기.png 이름,이름]"""
from fx_sea import *
from fx_moss import nz3
BN = ['#6a4a48', '#b47870', '#dcbfae', '#efdecd', '#fff8ec']; RD = ['#5a2030', '#973e47', '#c14848', '#db6e5b', '#f09a78']; WD = ['#2c1c1c', '#4c3433', '#6e4c40', '#93684e', '#bc9068']; VO = ['#2a0e50', '#5a1ea0', '#8a3ce0', '#c070ff', '#f0d0ff']; GR = ['#1c3018', '#33541f', '#4f7a2a', '#76a03a', '#a8cc58']; DK = ['#0c0810', '#181018', '#291e26', '#3a2c34', '#4c3c44']
PAL = {'gs': ['#2c3c14', '#56701f', '#86a030', '#b4cc4c', '#dcec88'], 'lf': ['#12261a', '#1f4424', '#34682c', '#5a9238', '#98c454'], 'l2': ['#1c2c18', '#3c5020', '#647828', '#94a03c', '#ccc868'], 'bb': ['#4c3818', '#8a6a2c', '#c49c48', '#e4c878', '#fcecb0'], 'ey': ['#8c5408', '#d89818', '#ffd83c', '#fff29c', '#ffffff'], 'ps': ['#2c5410', '#5c9c1c', '#98dc34', '#d4ff70', '#fbffd8'], 'bn': BN, 'rd': RD, 'wd': WD, 'vo': VO, 'gr': GR, 'dk': DK}; OU = (20, 12, 18)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
allc = lambda n, m=None: ink((lambda x, y, z: x > -99, n, m))
wood = lambda k=0: ink((lambda x, y, z: near(np.sin(x * .9 + z * .7 + np.sin(y * .16 + k) * 1.4), .2, .11), 1, None), (lambda x, y, z: nz3(x * .2 + k, y * .07, z * .2) > .72, 3, None))
bcrk = lambda k=0: ink((lambda x, y, z: (np.abs(nz3(x * .13 + k, y * .13, z * .13) - .5) < .025) & (y > 4), 0, None))
def msk(P):      # 허공의 해골 가면: 휜 뿔 · 깊은 눈구멍 속 보라 불 · 길게 찢어진 입
    op = P['op']; S_(116, 116, 58, 62, yaw=-.24, pitch=.06); p = []; j = -13 * op; dk = allc(0)
    p.append(([(lambda q: np.maximum(ell((0, 13, -2), (27, 24, 20))(q), rock((0, 14, 0), (25.5, 22, 17.6), .70, 3)(q)), 'bn', ink((lambda x, y, z: (z > 8) & (y > 2) & (y < 30), '+1', None), (lambda x, y, z: near(np.abs(x), 5 + (y - 14) * .16, 1.3) & (y > 16), 2, 'rd'), (lambda x, y, z: near(y, 30 - np.abs(x) * .3, 1.2), 2, 'rd'), (lambda x, y, z: np.abs(nz3(x * .13, y * .13, z * .13) - .5) < .022, 0, None))), (rock((0, 1, 5), (14, 9, 13), .80, 5), 'bn'), (rock((-16, 4, 9), (8, 5.4, 7), .78, 6, rz(.2)), 'bn', ink((lambda x, y, z: near(y + x * .3, -2, 1), 2, 'rd'))), (rock((16, 4, 9), (8, 5.4, 7), .78, 7, rz(-.2)), 'bn', ink((lambda x, y, z: near(y - x * .3, -2, 1), 2, 'rd')))], O0, G0, 120))
    for s in (1, -1):
        p.append(([(ell((s * 10.5, 12, 14.5), (7.4, 6.4, 5)), 'dk', dk), (ell((s * 10, 11.4, 19), (3, 2.8, 1.8)), 'vo', allc(4)), (rock((s * 11, 19.6, 15), (10, 2.8, 5), .74, 8, rz(s * .30)), 'bn')], O0, G0, 120))
        p.append(([(lock([(s * 20, 24, -2), (s * 40, 27, -2), (s * 47, 46, 2)], 6.4, 1), 'wd', ink((lambda x, y, z: np.sin(np.hypot(x, y - 10) * .9) > .75, 0, None)))], O0, G0, 120))
        for i in range(3): p.append(([(lock([(s * (8 - i * 5), 32, -3), (s * (13 - i * 6), 45, -6), (s * (17 - i * 7), 53 + i * 2, -10)], 3.4, 1), 'rd', ink((lambda x, y, z: y > 48, 0, None)))], O0, G0, 100))
    p.append(([(ell((s * 2.6, 3, 17), (1.8, 3.2, 3)), 'dk', dk) for s in (1, -1)], O0, G0, 120)); p.append(([(ell((0, -8 + j * .4, 5), (12.5, 7 - j * .45, 9.5)), 'dk', ink((lambda x, y, z: (z < 9) & (np.abs(x) < 9), 1, 'vo'), (lambda x, y, z: x > -99, 0, None)))], O0, G0, 100))
    for i in range(6): x = -10 + i * 4; p.append(([(cone((x, -5.4, 14 - abs(x) * .4), (x * .96, -12.4 - (i in (1, 4)) * 4, 13.4 - abs(x) * .4), 2.3, .6), 'bn')], O0, G0, 120))
    p.append(([(rock((0, -16, 4), (14, 5.4, 12), .78, 9), 'bn', ink((lambda x, y, z: near(np.abs(x), 6, 1.1), 2, 'rd')))] + [(cone((-9 + i * 4.5, -13, 13.6 - abs(-9 + i * 4.5) * .4), (-8.6 + i * 4.3, -6.4 + (i in (0, 4)) * 2.6, 13), 2.1, .5), 'bn') for i in range(5)], V(0, j, op), rx(.1 * op), 100)); return shot(p)
def tot(P):      # 토템: 각지게 깎은 통나무 · 위는 날개를 편 매(굽은 부리) · 아래는 이를 드러낸 도깨비(엄니 · 뺨의 물감) · 매단 뼈와 깃
    k = P['k']; S_(64, 104, 32, 94, yaw=.20, pitch=.08); hot = k == 1; p = []; H = 22 if k == 2 else 74; ax = np.abs; eye = (4 if hot else 3, 'vo' if hot else 'rd'); hole = (1, 'vo') if hot else (0, 'dk')
    cy = lambda y0, y1, r: (lambda q: np.maximum(np.maximum(np.maximum(ax(q[:, 0]), ax(q[:, 2])), (ax(q[:, 0]) + ax(q[:, 2])) * .74) - r - np.sin(q[:, 1] * .27) * .4, np.maximum(y0 - q[:, 1], q[:, 1] - y1)) * .8)
    fc = lambda c: (lambda x, y, z: c(x, y) & (z > 7))
    low = [fc(lambda x, y: (y > 6) & (y < 33)), 2, 'wd'], [fc(lambda x, y: near(ax(x), 8.2 + (y - 16) * .06, 1.0) & (y > 7) & (y < 21)), 2, 'rd'], [fc(lambda x, y: (y > 21.6 + ax(x) * .34) & (y < 26.4 + ax(x) * .40) & (ax(x) > 1.8) & (ax(x) < 9)), *hole], [fc(lambda x, y: (np.hypot(ax(x) - 5.2, (y - 25.2)) < 1.7)), *eye], [fc(lambda x, y: (ax(x) < 7.4) & (y > 8) & (y < 16.4 + ax(x) * .16)), *hole], [fc(lambda x, y: (ax(x) < 7.4) & (y > 12.6 + 3.4 * ax(np.sin(x * .72 + .8))) & (y < 16.4 + ax(x) * .16)), 3, 'bn'], [fc(lambda x, y: (ax(x) < 6.6) & (y > 8) & (y < 11.4 - 2.6 * ax(np.sin(x * .72)))), 3, 'bn']
    top = [fc(lambda x, y: (y > 40) & (y < 68)), 1, 'wd'], [fc(lambda x, y: (y > 55 + ax(x) * .30) & (y < 60.4 + ax(x) * .42) & (ax(x) > 2.4) & (ax(x) < 10)), 3, 'bn'], [fc(lambda x, y: (np.hypot(ax(x) - 5.8, y - 59.2) < 2.0)), *((4, 'vo') if hot else (0, 'dk'))], [fc(lambda x, y: near(np.sin(y * .85 + ax(x) * .5), 1, .3) & (y > 40) & (y < 51)), 2, 'rd']
    log_ = lambda *ls: ink((lambda x, y, z: near(np.sin(x * .9 + z * .7 + np.sin(y * .16) * 1.4), .2, .11), 1, None), *[(c, a, b) for c, a, b in ls])
    p.append(([(cy(-3, H, 10.6), 'wd', log_() if k == 2 else log_(*low, *top)), *([] if k == 2 else [(cy(34, 38, 12.2), 'rd', ink((lambda x, y, z: near(np.sin(x * .9 + z * .9), 1, .3), 3, 'bn'))), (cy(69, 74, 12), 'rd', ink((lambda x, y, z: near(y, 71.5, .7), 3, 'bn')))]), (cy(0, 4, 12.6), 'wd', wood(2))], O0, G0, 120))
    if k < 2:
        for s in (1, -1):
            p.append(([(rock((s * 5.4, 31.4, 10.2), (6.6, 1.8, 3.2), .74, 3, rz(s * .36)), 'wd', ink((lambda x, y, z: y > 30.4, 3, None))), (cone((s * 5.6, 9.6, 11.6), (s * 7.2, 19.4, 13), 1.8, .4), 'bn'), (rock((s * 5.8, 65.2, 10.0), (6.6, 1.7, 3.0), .74, 5, rz(s * .40)), 'wd', ink((lambda x, y, z: y > 64, 3, None)))], O0, G0, 120))
            WG = [(s * 8, 62), (s * 18, 67), (s * 29, 66), (s * 27, 60), (s * 29.5, 56), (s * 25, 53), (s * 26, 48), (s * 20, 47), (s * 19, 42), (s * 8, 44)]
            p.append(([(lambda q, WG=WG: np.maximum(poly2(WG, q), ax(q[:, 2] + 1) - 1.8) * .85, 'wd', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (ax(x) > 15) & (np.sin(y * 1.05 - ax(x) * .25) > .1), 2, 'rd'), (lambda x, y, z: near(np.sin(y * 1.05 - ax(x) * .25), .1, .16) & (ax(x) > 11), 0, None), (lambda x, y, z: near(ax(x), 14, 1), 3, 'bn')))], O0, ry(-s * .22), 120))
            p.append(([(cap((s * 12, 35, 6), (s * 13, 27, 7), .6, .6), 'wd'), (ell((s * 13, 24.4, 7), (2.6, 2.6, 2.4)), 'bn', ink((lambda x, y, z, s=s: near(ax(x - s * 13), 1.1, .6) & near(y, 24.4, .8), 0, 'dk'))), (cap((s * 13, 22, 7), (s * 13, 20.4, 7), 1.4, 1.2), 'bn')], O0, G0, 120))
        p.append(([(rock((0, 22, 12.2), (3.0, 3.6, 3.4), .76, 7), 'wd', ink((lambda x, y, z: x > -99, 3, None)))], O0, G0, 120)); p.append(([(lock([(0, 60, 9), (0, 58.4, 18), (0, 52, 21.6), (0, 47, 19.4)], 4.2, .7), 'bb', ink((lambda x, y, z: y < 53, 0, None)))], O0, G0, 120))
        for i, a in enumerate((-.62, -.24, .24, .62)): p.append(([(lock([(a * 9, 73, -2), (a * 16, 82, -2), (a * 26, 91 - abs(a) * 8, -3)], 2.9, .8), 'rd' if i in (0, 3) else 'bn', ink((lambda x, y, z: y > 86 - 3 * (i in (0, 3)), 0, 'dk')))], O0, G0, 110))
    else:
        g = np.random.RandomState(3)
        for i in range(9): x, z = g.uniform(-9, 9), g.uniform(-9, 9); p.append(([(cone((x, 16, z), (x * 1.2, 27 + g.uniform(0, 11), z), 3, .4), 'wd', ink((lambda x_, y, z_: y > 25, 4, None)))], O0, G0, 60)); p.append(([(rock((g.uniform(-24, 24), 2, g.uniform(4, 14)), (5, 2.6, 3), .7, i), 'wd' if i % 3 else 'rd')], O0, G0, 60))
        p.append(([(rock((-17, 5, 12), (8, 5, 5), .74, 4, rz(.5)), 'wd', ink((lambda x, y, z: near(np.sin(x * .9), 1, .3) & (y > 4), 3, 'bn')))], O0, G0, 60))
    return shot(ground(p))
def axe(P):      # 매달린 거대한 뼈도끼 (아래로 늘어진 자루 끝 · a 만큼 기운다): 기준점 = 날의 가운데
    S_(104, 112, 52, 68, yaw=.12, pitch=.05); Q = rz(P['a']); bl = lambda s: (lambda q: np.maximum(np.maximum(np.hypot(q[:, 0] - s * 6, q[:, 1] + 2) - 29, 13 - np.hypot(q[:, 0] - s * 13, q[:, 1] - 25)), np.maximum(np.maximum(13 - np.hypot(q[:, 0] - s * 13, q[:, 1] + 29), 3 - s * q[:, 0]), np.abs(q[:, 2]) - 3.4 + np.clip(s * q[:, 0] - 14, 0, 40) * .16)))
    return shot([([(cap((0, 60, 0), (0, -22, 0), 3.6, 3.4), 'wd', wood(3)), *[(bl(s), 'bn', ink((lambda x, y, z, s=s: np.hypot(x - s * 6, y + 2) > 25.5, 4, None), (lambda x, y, z, s=s: near(np.hypot(x - s * 6, y + 2), 21, .9), 0, None), (lambda x, y, z: np.abs(nz3(x * .12 + 4, y * .12, z * .1) - .5) < .02, 0, None))) for s in (1, -1)], (rock((0, -2, 0), (8, 9, 6.4), .76, 4), 'bn'), *[(ell((s * 3.4, -1, 6), (2, 2.3, 1.5)), 'vo', allc(3)) for s in (1, -1)], *[(tor_((0, y, 0), 4.2, 1.5), 'rd') for y in (12, 16, 40)], (tor_((0, 57, 0), 4.0, 2.2), 'dk')], O0, Q, 90)])
def tor_(c, R_, r): return lambda q: np.hypot(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]) - R_, q[:, 1] - c[1]) - r
def stk(P):      # 깎은 나무 말뚝
    k = P['k']; S_(32, 64, 16, 55, yaw=.4 + k, pitch=.14); t = (-.12, .1, -.04, .16)[k]; h = (44, 40, 47, 38)[k]; p = [([(cap((0, -4, 0), (0, h - 13, 0), 4.6, 4.2), 'wd', wood(k)), (cone((0, h - 15, 0), (0, h, 0), 4.4, .3), 'bn'), (tor_((0, h - 19, 0), 4.4, 1.3), 'rd')], O0, rz(t), 60)]
    for i in range(5): a = i / 5 * TAU; p.append(([(rock((0, 1, 0), (3.6, 3, 3), .7, i), 'dk' if i & 1 else 'wd')], V(math.cos(a) * 6.4, 0, math.sin(a) * 6), G0, 9))
    return shot(ground(p))
def leaf(b, az, el, L_, wd, m='lf', curl=.5):      # 잎 한 장: 뿌리 b에서 뻗어 끝이 처진다 · 가운데 잎맥
    Q = ry(-az) @ rz(el); f = lambda q: np.maximum(ell((L_ * .52, 0, 0), (L_ * .52, 1.15, wd))(np.stack([q[:, 0], q[:, 1] + curl * (np.clip(q[:, 0], 0, 99) / L_) ** 2 * L_ * .5, q[:, 2]], 1)), -q[:, 0] - .5) * .8
    return ([(f, m, ink((lambda x, y, z: near(z, 0, .62) & (x > 1), '+1', None), (lambda x, y, z: (z < -.6), '-1', None), (lambda x, y, z: near(np.sin(x * 1.5 + np.abs(z) * 1.3), 1, .06), '-1', None)))], b, Q, L_ + 6)
def amb(P):      # 덤불 매복꾼: 잎 두건 · 얼굴에 붉은 물감 · 마디진 대롱을 두 손으로 (k 0 눈만 · 1 고개 · 2 겨눔 · 3 볼 가득 · 4 훅 · up 겨눈 높이)
    k = P['k']; up = P.get('up', 0) * .42; S_(64, 48, 26, 41, yaw=-.50, pitch=.14, z=.74); g = np.random.RandomState(11); p = []; eyes = []
    if k:
        h = {1: 15, 2: 21, 3: 21.6, 4: 20.4}[k]; back = {4: -2.2, 3: -1.0}.get(k, 0); C = V(back, h, 0); HB = rz(up * .7); puff_ = {2: .35, 3: 1.0, 4: -.2}.get(k, 0); e_ = 1
        p.append(([(ell((-1.4, -9.4, 0), (6.4, 8.4, 5.6)), 'gs', ink((lambda x, y, z: (y < -8) , 2, 'wd'), (lambda x, y, z: near(np.sin(x * .8 + y * 1.1), 1, .12) & (y < -8), 0, 'wd'), (lambda x, y, z: near(y, -7.4, .8), 3, 'bn')))], C, rz(up * .3), 22))
        p.append(([(ell((0, 0, 0), (8.6, 7.4, 7.8)), 'gs', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z: (y < -3.4) | (x < -3), 2, None), (lambda x, y, z: near(y + x * .1, -2.0, .9) & (x > 0) & (np.abs(z) > 2.4), 2, 'rd')))], C, HB, 14))
        for s in (1, -1):
            p.append(([(lambda q, s=s: np.maximum(ell((-12.4, 2.6, s * 9.2), (10.4, 3.6, 1.8))((q - V(-1, 1, s * 4.6)) @ rz(-.32) @ ry(s * .75) + V(-1, 1, s * 4.6) + V(0, 0, s * 1.4)), -99 - q[:, 0]) * .8, 'gs', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z: near(y, 2.0 - x * .28, 1.2) & (x < -5), 1, None)))], C, HB, 26))
            if puff_ > 0: p.append(([(ell((4.8, -3.2, s * 4.8), (2.6 + 1.5 * puff_, 2.4 + 1.6 * puff_, 2.2 + 1.7 * puff_)), 'gs', ink((lambda x, y, z: y > -1.4, '+1', None), (lambda x, y, z: near(y + x * .1, -2.0, .7), 2, 'rd')))], C, HB, 14))
            eyes.append((C + HB @ V(7.4, 1.6, s * 4.6), [(-1, 0, '#ffd83c'), (0, 0, '#fff29c'), (1, 0, '#14100c'), (-1, -1, '#ffd83c'), (0, -1, '#fff29c'), (1, -1, '#14100c'), (-1, -2, '#2c3c14'), (0, -2, '#2c3c14'), (1, -2, '#2c3c14')][:9 if k != 4 else 3])); p.append(([(ell((5.4, 1.4, s * 4.2), (3.2, 2.6, 2.8)), 'gs', ink((lambda x, y, z: x > -99, 2, None)))], C, HB, 14)); p.append(([(rock((5.0, 5.4, s * 4.0), (3.4, .9, 3.0), .74, 4, rz(-.22)), 'gs', ink((lambda x, y, z: x > -99, 1, None)))], C, HB, 14))
        p.append(([(lock([(6.2, .2, 0), (9.6, -.4, 0), (10.4, -1.8, 0)], 1.9, 1.0), 'gs')], C, HB, 14))
        for i in range(7): a = 1.7 + i * .48; p.append(leaf(C + HB @ V(-2.6, 5.4, 0), a, .55 + .40 * (i % 2), 11 - (i % 2) * 1.6, 3.0, 'lf' if i % 3 else 'l2', .5))      # 잎 두건
        p.append(([(tor_((0, 5.2, 0), 6.6, 1.3), 'rd')], C, HB, 14)); M = C + HB @ V(8.0, -4.0, 0)      # 입
        if k >= 2:
            D = rz(up); L_ = 30; bk = -1.6 if k == 4 else 0; bam = ink((lambda x, y, z: near(np.abs(np.mod(x + 1, 7.4) - 3.7), 3.7, .55), 0, None), (lambda x, y, z: near(np.abs(np.mod(x + 1, 7.4) - 3.7), 3.0, .4), 4, None), (lambda x, y, z: y > .7, 3, None))
            p.append(([(cap((bk, 0, 0), (bk + L_, 0, 0), 1.9, 1.7), 'bb', bam), (cap((bk + L_ - .6, 0, 0), (bk + L_ + 1.0, 0, 0), 2.5, 2.5), 'bn', ink((lambda x, y, z, e=bk + L_ + 2.2: (x > e) & (np.hypot(y, z) < 1.5), 0, 'dk'))), (cap((bk + 21, 0, 0), (bk + 23, 0, 0), 2.4, 2.4), 'rd'), (cap((bk - .4, 0, 0), (bk + 1.6, 0, 0), 2.5, 2.3), 'bn')], M, D, 40))
            for i, l in enumerate((7, 9, 6)): p.append(([(lock([(bk + 21.4 + i * .9, -1.6, .8), (bk + 20.4 + i * 1.2, -4.6, 1.4), (bk + 19.4 + i * 1.6 - (k == 4) * 2, -1.6 - l, 1.2)], 1.3, .7), 'rd' if i != 1 else 'bn')], M, D, 40))      # 깃 술
            for x, s, dn in ((bk + 8, 1, -9), (bk + 15, -1, -10)): hnd = M + D @ V(x, -1.2, s * 1.4); sh = C + V(-1, -7.4, s * 5.4); el = (hnd + sh) / 2 + V(0, -3.6, s * 2.4); p.append(([(cap(sh, el, 2.1, 1.8), 'gs'), (cap(el, hnd, 1.8, 1.7), 'gs'), (sph(hnd + V(0, .4, s * .6), 2.4), 'gs', ink((lambda x, y, z: near(np.sin(x * 2.0), 1, .2), 0, None))), (cap((el * .3 + hnd * .7), (el * .15 + hnd * .85), 2.4, 2.3), 'wd')], O0, G0, 60))
    # 덤불: 넓은 잎 세 겹 (뒤 · 옆 · 앞)
    for n, r0, h0, e0, L0 in ((9, 4, 5, .95, 17), (11, 7, 2.4, .62, 17), (10, 9, .8, .26, 15)):
        for i in range(n):
            a = i / n * TAU + g.uniform(-.2, .2) + n; q = g.uniform(.82, 1.12); front = math.sin(a) > -.1
            if k and e0 > .9 and front: q *= .74
            p.append(leaf(V(math.cos(a) * r0, h0, math.sin(a) * r0 * .8), a, e0 + g.uniform(-.12, .12), L0 * q, 3.5, 'lf' if (i + n) % 4 else 'l2', .75))
    p.append(([(ell((0, 5, 0), (11, 8, 8)), 'lf', allc(0))], O0, G0, 30))
    for x, y, z in ((-9, 13, 6), (11, 8, 7), (-2, 7, 12)): p.append(([(sph((x, y, z), 1.5), 'rd', ink((lambda x_, y_, z_, y=y: y_ > y + .5, 4, None)))], O0, G0, 30))
    if not k: p.append(([(ell((5, 14.4, 9 + s * 4.4), (2.2, 2.0, 2.4)), 'ey', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z, s=s: np.hypot(z - 9.4 - s * 4.4, y - 14.2) < 1.1, 0, 'dk'))) for s in (1, -1)], V(1.5, 1, 4), G0, 60))
    return shot(ground(p), eyes[:1])
def drt(P):      # 독침: 뼈 가시 촉(독이 흐른다) · 붉은 실로 감은 대 · 솜 꼬리와 깃 둘
    S_(40, 40, 20, 20, z=.80); Q = rz(P['a']); p = [([(cone((-2, 0, 0), (15.6, 0, 0), 1.9, .3), 'bn', ink((lambda x, y, z: x > 7.4 + 1.2 * np.sin(z * 2 + y * 3), 3, 'ps'), (lambda x, y, z: (x > 7.4) & (y < -.2), 1, 'ps'), (lambda x, y, z: (x < 7) & (y < -.3), 1, None))), (cap((-9.5, 0, 0), (-1, 0, 0), 1.35, 1.6), 'wd'), (cap((-3.4, 0, 0), (-.4, 0, 0), 2.1, 2.1), 'rd', ink((lambda x, y, z: near(np.sin(x * 2.6), 1, .3), 0, None))), (ell((8.4, 0, 0), (3.0, 2.2, 2.2)), 'ps', ink((lambda x, y, z: y > .4, 3, None), (lambda x, y, z: y < -.8, 1, None)))], O0, Q, 30)]
    for s in (1, -1):      # 깃 둘: 뒤로 벌어진 깃가지
        for n, (x, l) in enumerate(((-4.6, 6.6), (-6.6, 6.2), (-8.6, 5.2))): p.append(([(cone((x, s * .8, 0), (x - l, s * (l * .72 + .8), 0), 1.7, .5), 'rd' if n != 1 else 'bn', ink((lambda x_, y, z: np.abs(y) > 4.4, 0 if n != 1 else 1, None)))], O0, Q, 30))
    return shot(p)
def log(P):      # 모닥불 장작 · 돌 테두리
    S_(64, 44, 32, 30, yaw=.3, pitch=.42); p = []
    for i in range(6): a = i / 6 * TAU + .2; p.append(([(cap((math.cos(a) * 17, 2, math.sin(a) * 17), (math.cos(a) * -2, 13, math.sin(a) * -2), 3.6, 3), 'wd', ink((lambda x, y, z: y > 8, 2, 'vo'), (lambda x, y, z: near(np.sin(x + z), .2, .15), 1, None)))], O0, G0, 60))
    for i in range(12): a = i / 12 * TAU; p.append(([(rock((0, 2, 0), (5.4, 4, 4.6), .72, i), 'dk' if i % 3 else 'bn')], V(math.cos(a) * 23, 0, math.sin(a) * 23), ry(i), 20))
    return shot(p)
SETS = {'msk': (msk, [dict(op=.05), dict(op=1), dict(op=.35)]), 'tot': (tot, [dict(k=i) for i in range(3)]), 'axe': (axe, [dict(a=(i - 8) * .065) for i in range(17)]), 'stk': (stk, [dict(k=i) for i in range(4)]), 'amb': (amb, [dict(k=0), dict(k=1)] + [dict(k=k, up=u) for u in (1, 0, -1) for k in (2, 3, 4)]), 'drt': (drt, [dict(a=-i / 16 * TAU) for i in range(16)]), 'log': (log, [dict()])}
if __name__ == '__main__': run(SETS, 'fxmask', 'cm')
