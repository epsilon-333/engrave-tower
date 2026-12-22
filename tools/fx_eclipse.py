"""일식의 왕이 부리는 것들 (render/eclipsefx.js · 2026-12-22): 검은 해 bsun(불꽃 혀가 흔들리는 넷) · 작은 검은 해 dsun · 작은 흰 해 wsun · 왕관의 칼날 sw(열여섯 쪽) · 구르는 해 wheel(여덟)
python3 tools/fx_eclipse.py [보기.png 이름,이름]"""
from fx_sea import *
FL = ['#8c2414', '#e05c18', '#ffa830', '#ffe488', '#ffffff']; HD = ['#020206', '#06050c', '#0e0c18', '#1c1828', '#302a40']; GD = ['#321a0c', '#744818', '#c08830', '#f4cc64', '#fff8cc']; OU = (10, 4, 8); al = lambda x, y, z: z < 999
def tongues(r0, n, ph, lo, hi, w, seed, big={}):      # 해 둘레의 불꽃 혀
    g = np.random.RandomState(seed); p = []
    for i in range(n):
        a = i / n * TAU; l = (lo + g.uniform(0, hi - lo) + big.get(i, 0)) * (1 + .22 * sin(ph + i * 2.3)); b = a + g.uniform(-.06, .06) + .05 * sin(ph + i); c = a - .12 * (1 if i % 2 else -1); c0 = V(cos(a) * (r0 + l * .5), sin(a) * (r0 + l * .5), 0); hy = lambda x, y, c0=c0: np.hypot(x + c0[0], y + c0[1])
        p.append(([(lock([V(cos(a) * (r0 - 1), sin(a) * (r0 - 1), 0) - c0, V(cos(c) * (r0 + l * .5), sin(c) * (r0 + l * .5), 0) - c0, V(cos(b) * (r0 + 1 + l), sin(b) * (r0 + 1 + l), 0) - c0], w, .3), 'fl', ink((al, 0, None), (lambda x, y, z, h=hy: h(x, y) < r0 + hi * .9, 1, None), (lambda x, y, z, h=hy: h(x, y) < r0 + hi * .45, 2, None), (lambda x, y, z, h=hy: h(x, y) < r0 + 1.4, 3, None)))], c0 + V(0, 0, -3), G0, l * .6 + 8))
    return p
def bsun(P):
    setup(150, 150, 75, 75, {'fl': FL, 'hd': HD}, outline=OU, yaw=0, pitch=0, z=1.0); r = 38; p = tongues(r, 40, P['ph'], 6, 17, 4.6, 5, {0: 9, 10: 12, 20: 7, 30: 10})
    p.append(([(ell(O0, (r, r, 3)), 'hd', ink((al, 0, None), (lambda x, y, z: np.sin(x * .24 + np.sin(y * .2) * 1.4) * np.sin(y * .22) > .55, 1, None), (lambda x, y, z: np.sin(x * .24 + np.sin(y * .2) * 1.4) * np.sin(y * .22) > .82, 2, None), (lambda x, y, z: np.hypot(x + 1.6, y + 1.8) > r - 1.2, 3, 'fl')))], O0, G0, 44)); return shot(p)
def small(P):
    k = P['k']; setup(60, 60, 30, 30, {'fl': FL, 'hd': HD}, outline=OU, yaw=0, pitch=0, z=1.0); r = 11.5; p = tongues(r, 18, P['ph'], 3, 8, 2.6, 9, {0: 4, 6: 5, 12: 3})
    core = ink((al, 0, None), (lambda x, y, z: np.hypot(x + .8, y + .9) > r - .6, 3, 'fl')) if k else ink((al, 3, 'fl'), (lambda x, y, z: np.hypot(x + 1.6, y - 1.8) < 7.6, 4, 'fl'), (lambda x, y, z: np.sin(x * .8 + P['ph']) * np.sin(y * .7) > .7, 2, 'fl'))
    p.append(([(ell(O0, (r, r, 3)), 'hd', core)], O0, G0, 14)); return shot(p)
def sw(P):      # 왕관의 칼날: 넓은 금빛 날 · 가운데 불씨 (오른쪽을 겨눈 것부터 시계 쪽으로)
    setup(64, 64, 32, 32, {'gd': GD, 'fl': FL}, outline=OU, yaw=0, pitch=0, z=1.0)
    bl = lambda q: np.maximum(np.abs(q[:, 1]) - np.interp(q[:, 0], [-8, 4, 14, 26], [3.6, 4.6, 3.0, .2]), np.maximum(np.abs(q[:, 2]) - 1.4, np.maximum(-8 - q[:, 0], q[:, 0] - 26))) * .8
    return shot([([(bl, 'gd', ink((lambda x, y, z: y > .3, 3, None), (lambda x, y, z: y <= .3, 1, None), (lambda x, y, z: np.abs(y) < .8 - x * .02, 4, None), (lambda x, y, z: x > 20, 4, None))), (lock([(-8, 0, 0), (-10, 6, 0), (-6, 10, 0)], 2.0, .4), 'gd'), (lock([(-8, 0, 0), (-10, -6, 0), (-6, -10, 0)], 2.0, .4), 'gd'), (cap((-8, 0, 0), (-18, 0, 0), 1.4, 1.1), 'gd', ink((al, 1, None))), (gem((-9, 0, 2), 2.6, 2.6), 'fl', ink((al, 2, None)))], O0, rz(-P['a']), 30)])
def wheel(P):      # 구르는 해: 톱니 같은 불꽃 바퀴 · 얼굴처럼 어두운 속
    a = P['a']; setup(76, 76, 38, 38, {'fl': FL, 'hd': HD, 'gd': GD}, outline=OU, yaw=0, pitch=0, z=1.0); r = 19; p = []
    for i in range(12):
        t = i / 12 * TAU + a; c0 = V(cos(t) * (r + 4), sin(t) * (r + 4), 0); f = V(cos(t), sin(t), 0); s_ = V(-sin(t), cos(t), 0); p.append(([(lock([f * -5, f * 1 + s_ * 1.5, f * 6 + s_ * 6], 4.2, .3), 'fl', ink((al, 1, None), (lambda x, y, z, c0=c0: np.hypot(x + c0[0], y + c0[1]) < r + 4.5, 2, None)))], c0 + V(0, 0, -3), G0, 13))
    A = lambda x, y: np.arctan2(y, x) - a
    p.append(([(ell(O0, (r, r, 3)), 'fl', ink((al, 3, None), (lambda x, y, z: np.hypot(x, y) < r - 3.4, 2, None), (lambda x, y, z: np.hypot(x, y) < r - 5, 0, 'hd'), (lambda x, y, z: (np.hypot(x, y) < r - 5) & (np.sin(A(x, y) * 4 + np.hypot(x, y) * .32) > .5), 1, 'fl'), (lambda x, y, z: (np.hypot(x, y) < r - 5) & (np.sin(A(x, y) * 4 + np.hypot(x, y) * .32) > .86), 3, 'fl'), (lambda x, y, z: np.hypot(x, y) < 4.4, 3, None), (lambda x, y, z: np.hypot(x, y) < 2.6, 4, None)))], O0, G0, 23)); return shot(p)
SETS = {'bsun': (bsun, [dict(ph=i * TAU / 4) for i in range(4)]), 'dsun': (small, [dict(k=1, ph=i * TAU / 4) for i in range(4)]), 'wsun': (small, [dict(k=0, ph=i * TAU / 4) for i in range(4)]), 'sw': (sw, [dict(a=i / 16 * TAU) for i in range(16)]), 'wheel': (wheel, [dict(a=-i / 6 * TAU / 12 * 2) for i in range(6)])}
if __name__ == '__main__': run(SETS, 'fxecl', 'fe')
