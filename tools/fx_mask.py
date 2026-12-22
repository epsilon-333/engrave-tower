"""가면 족장이 부리는 것들 (render/maskfx.js · 2026-12-22): 허공의 거대한 해골 가면 msk(다묾 · 벌림 · 덥석) · 얼굴 새긴 토템 tot(잠듦 · 뿜음 · 부서짐) · 매달린 거대한 뼈도끼 axe(아홉 각) · 나무 말뚝 stk(넷) · 덤불 속 고블린 amb(숨음 · 대롱) · 모닥불 장작 log
python3 tools/fx_mask.py [보기.png 이름,이름]"""
from fx_sea import *
from fx_moss import nz3
BN = ['#6a4a48', '#b47870', '#dcbfae', '#efdecd', '#fff8ec']; RD = ['#5a2030', '#973e47', '#c14848', '#db6e5b', '#f09a78']; WD = ['#2c1c1c', '#4c3433', '#6e4c40', '#93684e', '#bc9068']; VO = ['#2a0e50', '#5a1ea0', '#8a3ce0', '#c070ff', '#f0d0ff']; GR = ['#1c3018', '#33541f', '#4f7a2a', '#76a03a', '#a8cc58']; DK = ['#0c0810', '#181018', '#291e26', '#3a2c34', '#4c3c44']
PAL = {'bn': BN, 'rd': RD, 'wd': WD, 'vo': VO, 'gr': GR, 'dk': DK}; OU = (20, 12, 18)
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
def tot(P):      # 토템: 통나무에 새긴 얼굴 둘 · 위는 새 부리 · 아래는 입 벌린 도깨비 · 깃털
    k = P['k']; S_(64, 104, 32, 94, yaw=.42, pitch=.12); hot = k == 1; dk = ink((lambda x, y, z: x > -99, 2 if hot else 0, 'vo' if hot else 'dk')); p = []; H = 24 if k == 2 else 70
    cy = lambda y0, y1, r: (lambda q: np.maximum(np.hypot(q[:, 0], q[:, 2]) - r - np.sin(q[:, 1] * .3) * .5, np.maximum(y0 - q[:, 1], q[:, 1] - y1)) * .9)
    p.append(([(cy(-3, H, 11), 'wd', wood(1)), *([] if k == 2 else [(cy(32, 36, 12.6), 'rd'), (cy(67, 72, 12.4), 'rd')]), (cy(0, 4, 13), 'wd', wood(2))], O0, G0, 120))
    if k < 2:
        for s in (1, -1): p.append(([(ell((s * 5.4, 25, 9.4), (3.6, 3.4, 3)), 'bn', allc(3)), (ell((s * 5.2, 24.6, 12), (1.9, 2, 1.4)), 'dk', dk), (rock((s * 5.6, 29.4, 9.6), (5.6, 1.9, 3), .74, 3, rz(s * .3)), 'wd')], O0, G0, 120)); p.append(([(ell((s * 5.6, 56, 9.4), (4.2, 4.2, 3)), 'bn', ink((lambda x, y, z, s=s: np.hypot(x - s * 5.6, y - 56) > 3, 2, 'rd'), (lambda x, y, z: x > -99, 3, None))), (ell((s * 5.4, 56, 12), (2, 2.2, 1.4)), 'dk', dk)], O0, G0, 120)); p.append(([(rock((s * 19, 50, -1), (10, 6.4, 2.6), .7, 5, rz(s * .5)), 'wd', ink((lambda x, y, z: near(np.sin(np.abs(x) * .8), .9, .2), 2, 'rd')))], O0, G0, 110))
        p.append(([(ell((0, 14, 9), (6.8, 5.4 + hot * 1.4, 4.6)), 'dk', dk), *[(cone((x, 18.6, 11), (x, 13.6, 12), 1.7, .4), 'bn') for x in (-4.4, 0, 4.4)], *[(cone((x, 9, 11), (x, 13, 12), 1.6, .4), 'bn') for x in (-2.4, 2.4)]], O0, G0, 120)); p.append(([(lock([(0, 51, 10), (0, 49, 20), (0, 42, 23)], 4.2, .8), 'rd')], O0, G0, 120))
        for i, a in enumerate((-.7, -.25, .25, .7)): p.append(([(lock([(a * 9, 70, 0), (a * 17, 82, -1), (a * 25, 90 - abs(a) * 9, -2)], 2.8, 1.2), 'rd' if i % 2 else 'gr')], O0, G0, 110))
    else:
        g = np.random.RandomState(3)
        for i in range(7): p.append(([(cone((g.uniform(-9, 9), 18, g.uniform(-9, 9)), (g.uniform(-12, 12), 30 + g.uniform(0, 9), g.uniform(-9, 9)), 3, .5), 'wd')], O0, G0, 60)); p.append(([(rock((g.uniform(-24, 24), 2, g.uniform(4, 14)), (5, 2.6, 3), .7, i), 'wd')], O0, G0, 60))
    return shot(ground(p))
def axe(P):      # 매달린 거대한 뼈도끼 (아래로 늘어진 자루 끝 · a 만큼 기운다): 기준점 = 날의 가운데
    S_(128, 112, 64, 48, yaw=.12, pitch=.05); Q = rz(P['a']); bl = lambda s: (lambda q: np.maximum(np.maximum(np.hypot(q[:, 0] - s * 6, q[:, 1] + 2) - 29, 13 - np.hypot(q[:, 0] - s * 13, q[:, 1] - 25)), np.maximum(np.maximum(13 - np.hypot(q[:, 0] - s * 13, q[:, 1] + 29), 3 - s * q[:, 0]), np.abs(q[:, 2]) - 3.4 + np.clip(s * q[:, 0] - 14, 0, 40) * .16)))
    return shot([([(cap((0, 60, 0), (0, -22, 0), 3.6, 3.4), 'wd', wood(3)), *[(bl(s), 'bn', ink((lambda x, y, z, s=s: np.hypot(x - s * 6, y + 2) > 25.5, 4, None), (lambda x, y, z, s=s: near(np.hypot(x - s * 6, y + 2), 21, .9), 0, None), (lambda x, y, z: np.abs(nz3(x * .12 + 4, y * .12, z * .1) - .5) < .02, 0, None))) for s in (1, -1)], (rock((0, -2, 0), (8, 9, 6.4), .76, 4), 'bn'), *[(ell((s * 3.4, -1, 6), (2, 2.3, 1.5)), 'vo', allc(3)) for s in (1, -1)], *[(tor_((0, y, 0), 4.2, 1.5), 'rd') for y in (12, 16, 40)]], O0, Q, 90)])
def tor_(c, R_, r): return lambda q: np.hypot(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]) - R_, q[:, 1] - c[1]) - r
def stk(P):      # 깎은 나무 말뚝
    k = P['k']; S_(32, 64, 16, 55, yaw=.4 + k, pitch=.14); t = (-.12, .1, -.04, .16)[k]; h = (44, 40, 47, 38)[k]; p = [([(cap((0, -4, 0), (0, h - 13, 0), 4.6, 4.2), 'wd', wood(k)), (cone((0, h - 15, 0), (0, h, 0), 4.4, .3), 'bn'), (tor_((0, h - 19, 0), 4.4, 1.3), 'rd')], O0, rz(t), 60)]
    for i in range(5): a = i / 5 * TAU; p.append(([(rock((0, 1, 0), (3.6, 3, 3), .7, i), 'dk' if i & 1 else 'wd')], V(math.cos(a) * 6.4, 0, math.sin(a) * 6), G0, 9))
    return shot(ground(p))
def amb(P):      # 덤불에 숨은 고블린: 잎 뭉치 · 눈 · 대롱 (오른쪽을 본다)
    k = P['k']; S_(64, 48, 26, 40, yaw=.5, pitch=.15); g = np.random.RandomState(6); p = []
    if k: p.append(([(ell((3, 19, 2), (8, 7.4, 7)), 'gr', allc(3)), *[(lock([(3, 20, s * 6), (-1, 23, s * 12), (-4, 24, s * 17)], 3, .6), 'gr') for s in (1, -1)], *[(ell((9.6, 20.6, 2 + s * 3.4), (2, 2.6, 2)), 'rd', allc(4)) for s in (1, -1)], (cap((9, 15.4, 2), (31, 17, 2), 1.8, 1.8), 'wd', wood(1)), (tor_((3, 25, 2), 6, 1.4), 'rd')], O0, G0, 60))
    for i in range(46): a = g.uniform(0, TAU); d = g.uniform(3, 15); h = g.uniform(5, 15 if k else 23) - d * .3; b = g.uniform(0, TAU); p.append(([(lock([(math.cos(a) * d, max(0, h - 4), math.sin(a) * d * .7), (math.cos(a) * d + math.cos(b) * 3, h + 4, math.sin(a) * d * .7 + math.sin(b) * 3), (math.cos(a) * d + math.cos(b) * 7, h + 2, math.sin(a) * d * .7 + math.sin(b) * 6)], 2.8, .6), 'gr')], O0, G0, 60))
    if not k: p.append(([(ell((9, 12, 11 + s * 3), (1.6, 1.7, 1.4)), 'rd', allc(4)) for s in (1, -1)], O0, G0, 60))
    return shot(ground(p))
def log(P):      # 모닥불 장작 · 돌 테두리
    S_(64, 44, 32, 30, yaw=.3, pitch=.42); p = []
    for i in range(6): a = i / 6 * TAU + .2; p.append(([(cap((math.cos(a) * 17, 2, math.sin(a) * 17), (math.cos(a) * -2, 13, math.sin(a) * -2), 3.6, 3), 'wd', ink((lambda x, y, z: y > 8, 2, 'vo'), (lambda x, y, z: near(np.sin(x + z), .2, .15), 1, None)))], O0, G0, 60))
    for i in range(12): a = i / 12 * TAU; p.append(([(rock((0, 2, 0), (5.4, 4, 4.6), .72, i), 'dk' if i % 3 else 'bn')], V(math.cos(a) * 23, 0, math.sin(a) * 23), ry(i), 20))
    return shot(p)
SETS = {'msk': (msk, [dict(op=.05), dict(op=1), dict(op=.35)]), 'tot': (tot, [dict(k=i) for i in range(3)]), 'axe': (axe, [dict(a=(i - 4) * .25) for i in range(9)]), 'stk': (stk, [dict(k=i) for i in range(4)]), 'amb': (amb, [dict(k=i) for i in range(2)]), 'log': (log, [dict()])}
if __name__ == '__main__': run(SETS, 'fxmask', 'cm')
