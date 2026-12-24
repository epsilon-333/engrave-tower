"""용암 거북이 부리는 것들 (render/magmafx.js · 2026-12-22): 용암 지렁이 머리 wyh(16방향 · 입 벌림) · 몸마디 wys(16방향) · 꼬리 끝 wyt(16방향) · 새끼 거북 bab(걷기 넷) · 흑요석 기둥 cov(멀쩡 · 금 감 · 부서짐) · 흑요석 칼 obs(16방향) · 솟은 돌 stn(멀쩡 · 달아오름 · 밑동) · 용암 가시 spk(작은 것 둘 · 큰 것 둘)
python3 tools/fx_turtle.py [보기.png 이름,이름]"""
from fx_sea import *
from fx_moss import nz3
RK = ['#0e0706', '#2a1a1c', '#4c2f31', '#6b413f', '#94605a']; LV = ['#6d241d', '#b83b26', '#e35629', '#f38736', '#fcb749', '#ffe9a0']; OB = ['#0c0a14', '#1e1a2e', '#3a3252', '#665c86', '#b4acd0']; SK = ['#4c2f31', '#8a4a40', '#a36b58', '#d19774', '#f0c8a0']; WH = ['#8a4a40', '#d8a878', '#f0d8b0', '#fff4dc', '#ffffff']
PAL = {'rk': RK, 'lv': LV, 'ob': OB, 'sk': SK, 'wh': WH}; OU = (20, 8, 8)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
vein = lambda k=0, s=.16, t=.06: (lambda x, y, z: np.abs(nz3(x * s + k, y * s, z * s, k) - .5) < t)
mag = lambda k=0, s=.16: ink((vein(k, s, .035), 4, 'lv'), (vein(k, s, .085), 2, 'lv'))
QD = lambda a, t=.5: rz(a) @ (rx(pi - t) if math.cos(a) < -.01 else rx(t))      # 어느 쪽을 보든 등은 위
def wyh(P):      # 지렁이 머리 (오른쪽을 본다): 갈라진 바위 껍데기 · 크게 벌린 입 속 용암 · 긴 이빨 · 이글대는 눈 · 흑요석 뿔
    S_(76, 76, 38, 38, z=.95); Q = QD(P['a'], .42); few = lambda k: ink((vein(k, .1, .022), 3, 'lv')); p = []; hot = lambda n: ink((lambda x, y, z: x > -99, n, None))
    p.append(([(rock((-9, 2, 0), (11, 12, 12), .74, 3), 'rk', few(1)), (ell((0, -1, 0), (13, 9, 9)), 'lv', ink((lambda x, y, z: x > 5, 5, None), (lambda x, y, z: x > -99, 3, None)))], O0, Q, 44))
    up = rz(.42); p.append(([(rock((4, 7, 0), (15, 6, 10), .70, 5, up), 'rk', few(2)), (rock((17, 13, 0), (8, 4.6, 7.4), .72, 6, up), 'rk'), (rock((3, 12.6, 0), (12, 2.6, 5), .7, 8, up), 'rk')], O0, Q, 44))
    lo = rz(-.55); p.append(([(rock((3, -10, 0), (14, 4.8, 9.4), .70, 7, lo), 'rk', few(3)), (rock((13, -16.4, 0), (6.6, 4, 7), .72, 9, lo), 'rk')], O0, Q, 44))
    for i, (x, y) in enumerate(((7, 3.4), (13, 6), (19, 8.6), (24, 11))):
        for s in (1, -1): p.append(([(cone((x, y, s * (8 - i * 1.1)), (x + .4, y - (6, 7.6, 6.4, 9)[i], s * (6.4 - i)), 2.1, .3), 'wh')], O0, Q, 44))
    for i, (x, y) in enumerate(((6, -8), (11, -11), (16, -14.4))):
        for s in (1, -1): p.append(([(cone((x, y, s * (7.4 - i)), (x + .6, y + (5, 6, 7.4)[i], s * (6 - i)), 1.9, .3), 'wh')], O0, Q, 44))
    for s in (1, -1): p.append(([(ell((3, 9, s * 9.4), (3.4, 2.4, 2)), 'lv', hot(5)), (rock((3, 12.4, s * 8.6), (6.4, 2, 3), .7, 9, up), 'rk')], O0, Q, 44)); p.append(([(lock([(-8, 11, s * 6), (-19, 16, s * 9), (-30, 13, s * 10)], 3.8, .5), 'ob')], O0, Q, 44))
    p.append(([(lock([(-6, 13, 0), (-14, 21, 0), (-25, 24, 0)], 3.6, .5), 'ob')], O0, Q, 44)); return shot(p)
def wys(P):      # 몸마디: 바위 고리 · 등가시 · 틈으로 용암
    S_(44, 44, 22, 22, z=.86); Q = QD(P['a']); return shot([([(rock((0, 0, 0), (9.4, 11, 11), .74, 4), 'rk', ink((vein(5, .12, .03), 3, 'lv'))), (ell((-8, 0, 0), (5, 9.4, 9.4)), 'lv', ink((lambda x, y, z: x > -99, 3, None))), (cone((1, 9, 0), (-6, 20, 0), 4, .4), 'ob')], O0, Q, 30)])
def wyt(P):      # 꼬리 끝
    S_(52, 52, 26, 26, z=.86); Q = QD(P['a']); return shot([([(cone((8, 0, 0), (-22, 0, 0), 9, 1.4), 'rk', ink((vein(6, .12, .03), 3, 'lv'))), (cone((-10, 3, 0), (-20, 13, 0), 3, .3), 'ob'), (cone((-18, 0, 0), (-28, 4, 0), 2.6, .3), 'ob')], O0, Q, 34)])
def bab(P):      # 새끼 거북 (오른쪽을 본다): 등딱지에 불씨
    u = P['u']; S_(44, 36, 21, 30, yaw=.35, pitch=.2, z=.78); w = math.sin(u * TAU); b = abs(math.cos(u * TAU)) * 1.4; p = []
    p.append(([(lambda q: np.maximum(ell((0, 9 + b, 0), (12.5, 10.5, 11))(q), 7.4 + b - q[:, 1]), 'rk', ink((lambda x, y, z: near(y, 9 + b, 1.2), 3, None), (lambda x, y, z: (np.abs(np.sin(x * .36 + .4)) < .16) | (np.abs(np.sin(z * .36)) < .14), 3, 'lv'))), (cone((-1, 17 + b, 0), (-4, 24 + b, 0), 3.4, .4), 'ob'), (cone((-7, 14 + b, 0), (-12, 19 + b, 0), 2.6, .4), 'ob'), (ell((0, 7 + b, 0), (11, 2.6, 9.6)), 'sk')], O0, G0, 60))
    for i, (x, z) in enumerate(((7, 7), (7, -7), (-7, 7), (-7, -7))): s = w if i in (0, 3) else -w; p.append(([(cap((x, 7 + b, z), (x + s * 3.6, 1.6 + max(0, s) * 1.6, z * 1.1), 2.9, 2.6), 'sk')], O0, G0, 60))
    p.append(([(ell((15, 11 + b * .6, 0), (6.6, 6, 5.8)), 'sk'), (ell((19.6, 9 + b * .6, 0), (2.8, 2.6, 4)), 'sk'), *[(ell((17.6, 13 + b * .6, s * 4.6), (1.7, 2.3, 1.6)), 'rk', ink((lambda x, y, z: x > -99, 0, None))) for s in (1, -1)], (cone((-11, 6 + b, 0), (-18, 7 + b + w * 2, 0), 2.4, .6), 'sk')], O0, G0, 60)); return shot(p)
def cov(P):      # 흑요석 기둥: 날 선 검보라 조각 다발 · k 1 이면 달아올라 금이 간다 · 2 부서진 밑동
    k = P['k']; S_(64, 88, 32, 76, yaw=.4, pitch=.16, z=.74); g = np.random.RandomState(5); p = []
    m = ink((lambda x, y, z: near(np.sin(x * .5 + y * .12), .1, .07), 1, None), *([(vein(3, .13, .05), 3, 'lv')] if k == 1 else []))
    fz = [(t * TAU / 6 + (t * 37 % 5) * .08, .8 + (t * 53 % 7) * .04) for t in range(6)]
    def pr(h, r, cut, o): return lambda q: np.maximum(np.max([q[:, 0] * cos(t + o) + q[:, 2] * sin(t + o) - r * u * np.clip(1.05 - .2 * q[:, 1] / h, .5, 1.1) for t, u in fz], 0), (q[:, 1] - h + (q[:, 0] * cut + q[:, 2] * .5)) * .72)
    for i, (x, z, h, r, tl) in enumerate(((0, 0, 58, 10, .05), (-11, 3, 42, 8, -.10), (11, 2, 48, 8, .13), (-5, 9, 27, 7.4, -.05), (6, 10, 21, 7, .10), (-18, 6, 19, 6, -.24), (18, 7, 24, 6, .24))): h = h * (.28 if k == 2 else 1); p.append(([(pr(h, r, (-1) ** i * .8, i), 'ob', m)], V(x, -2, z), euler((.05 * (z > 5), 0, -tl)), 100))
    for i in range(8): x, z = g.uniform(-24, 24), g.uniform(6, 16); p.append(([(rock((0, 1, 0), (g.uniform(3, 5), 3, 3.4), .7, i), 'ob' if i & 1 else 'rk')], V(x, 0, z), ry(i), 8))
    return shot(ground(p))
def prism(h, r, cut, o, fz): return lambda q: np.maximum(np.max([q[:, 0] * cos(t + o) + q[:, 2] * sin(t + o) - r * u * np.clip(1.05 - .2 * q[:, 1] / h, .5, 1.1) for t, u in fz], 0), (q[:, 1] - h + (q[:, 0] * cut + q[:, 2] * .5)) * .72)
FZ = [(t * TAU / 6 + (t * 37 % 5) * .08, .8 + (t * 53 % 7) * .04) for t in range(6)]
def stn(P):      # 솟은 돌 (2×2칸을 막는다): 기둥과 같은 검보라 조각이 넓게 뭉친 바위 · k 1 달아올라 금이 감 · 2 부서진 밑동
    k = P['k']; S_(64, 76, 32, 62, yaw=.4, pitch=.2, z=.7); g = np.random.RandomState(8); p = []
    m = ink((lambda x, y, z: near(np.sin(x * .42 + y * .1), .1, .06), 1, None), *([(vein(4, .12, .05), 3, 'lv')] if k == 1 else []))
    for i, (x, z, h, r, tl) in enumerate(((-3, -3, 52, 12, .03), (10, -1, 44, 11, .12), (-15, 1, 36, 10, -.12), (3, 8, 35, 10, .02), (-9, 11, 23, 8.6, -.10), (15, 9, 27, 8.6, .16), (21, 3, 19, 7, .28), (-23, 6, 16, 7, -.26))): h = h * (.24 if k == 2 else 1); p.append(([(prism(h, r, (-1) ** i * .55, i, FZ), 'ob', m)], V(x, -2, z), euler((.05 * (z > 5), 0, -tl)), 100))
    for i in range(9): a = i / 9 * TAU + .3; x, z = 27 * cos(a) * g.uniform(.86, 1.05), 15 * sin(a) + 4; p.append(([(rock((0, 1, 0), (g.uniform(3.4, 6), g.uniform(2.6, 4), 3.8), .7, i), 'ob' if i & 1 else 'rk')], V(x, 0, z), ry(i), 8))
    return shot(ground(p))
def spk(P):      # 용암 가시: 식은 껍질이 갈라진 뾰족한 용암 다발 · k 1 이면 속이 하얗게 끓는다 (터지기 직전)
    k, b = P['k'], P['b']; S_(76, 96, 38, 82, yaw=.4, pitch=.12, z=1.02 if b else .72); g = np.random.RandomState(3); p = []
    th = lambda h, r, o: (lambda q: np.maximum(np.max([(q[:, 0] * cos(t + o) + q[:, 2] * sin(t + o)) - r * u * np.clip(1.06 - (np.maximum(q[:, 1], 0) / h) ** 1.25, .02, 1.2) for t, u in FZ], 0) * .86, (q[:, 1] - h) * .8))
    for i, (x, z, h, r, tl) in enumerate(((0, 0, 60, 9, .03), (-12, 2, 39, 7, -.20), (13, 1, 43, 7.4, .22), (-6, 10, 27, 6, -.10), (8, 10, 30, 6, .13), (-21, 6, 22, 5, -.42), (22, 6, 25, 5.4, .44))):
        m = ink((lambda x, y, z, h=h: y > h * (.78 if k == 0 else .45), 2 + k, 'lv'), (vein(i, .11, .07 if k == 0 else .16), 3 + k, 'lv'), (vein(i, .11, .03 if k == 0 else .08), 4 + k, 'lv'), (lambda x, y, z, h=h: y > h * (.9 if k == 0 else .74), 4 + k, 'lv'), (lambda x, y, z: y < 4 + 3 * k, 3 + k, 'lv')); p.append(([(th(h, r, i), 'rk', m)], V(x, -2, z), euler((.06 * (z > 5), 0, -tl)), 100))
    for i in range(8): a = i / 8 * TAU; p.append(([(rock((0, 1, 0), (g.uniform(3, 5), 2.8, 3.4), .7, i), 'rk')], V(25 * cos(a), 0, 12 * sin(a) + 5), ry(i), 8))
    return shot(ground(p))
def obs(P):      # 흑요석 칼날: 납작하고 길게 쪼개진 조각
    S_(48, 48, 24, 24); Q = rz(P['a']); return shot([([(gem((0, 0, 0), 5.4, 18), 'ob', ink((lambda x, y, z: near(x, 0, .6), 4, None), (lambda x, y, z: x > 2.4, 2, None), (lambda x, y, z: y > 14, 4, None), (lambda x, y, z: y < -6, 3, 'lv')))], O0, Q @ rz(-pi / 2) @ ry(.5), 30)])
D16 = [dict(a=-i / 16 * TAU) for i in range(16)]
SETS = {'wyh': (wyh, D16), 'wys': (wys, D16), 'wyt': (wyt, D16), 'bab': (bab, [dict(u=i / 4) for i in range(4)]), 'cov': (cov, [dict(k=i) for i in range(3)]), 'obs': (obs, D16), 'stn': (stn, [dict(k=i) for i in range(3)]), 'spk': (spk, [dict(k=k, b=b) for b in (0, 1) for k in (0, 1)])}
if __name__ == '__main__': run(SETS, 'fxmagma', 'mt')
