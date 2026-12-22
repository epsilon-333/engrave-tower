"""이끼 골렘이 부리는 것들 (render/mossfx.js · 2026-12-22): 거대한 돌손 hnd(펼침 · 솟는 중 · 맞부딪침) · 돌창 spr(16방향) · 솟는 바위 wav(넷) · 꽃 blm(봉오리 · 벌어짐 · 활짝 · 짓밟힘) · 돌얼굴 fac(다묾 · 벌림 · 크게 벌림)
python3 tools/fx_moss.py [보기.png 이름,이름]"""
from fx_sea import *
ST = ['#2f2c2e', '#4c4440', '#6c5e54', '#8e7c6c', '#b8a48e']; MO = ['#2c3826', '#46562e', '#637343', '#82994d', '#a8c064']; PK = ['#7c3c50', '#b8586c', '#df828c', '#f4b0b4', '#ffe0dc']; DK = ['#100e12', '#1c1a1e', '#2c282c', '#3c3638', '#504a48']; YE = ['#a07028', '#dca83c', '#fcd868', '#fff4b4', '#ffffff']
PAL = {'st': ST, 'mo': MO, 'pk': PK, 'dk': DK, 'ye': YE}; OU = (18, 14, 18)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
crk = lambda x, y, z: near(np.sin(x * .33 + np.sin(y * .4) * 1.3 + z * .2), 0, .07)
def sh_(*a, **k): f, m = shard(*a, **k); return f, 'st', m
def nz3(x, y, z, k=0):      # 이어지는 잡음 (이끼가 고르게 찍힌 점이 되지 않게)
    i, j, l = np.floor(x), np.floor(y), np.floor(z); f, g, h = [(t - np.floor(t)) ** 2 * (3 - 2 * (t - np.floor(t))) for t in (x, y, z)]; H_ = lambda a, b, c: (np.sin(a * 127.1 + b * 311.7 + c * 74.7 + k * 19.19) * 43758.5453) % 1; m = lambda c: (H_(i, j, c) * (1 - f) + H_(i + 1, j, c) * f) * (1 - g) + (H_(i, j + 1, c) * (1 - f) + H_(i + 1, j + 1, c) * f) * g
    return m(l) * (1 - h) + m(l + 1) * h
mos = lambda k=0, t=.66, s=.1: (lambda x, y, z: nz3(x * s, y * s, z * s, k) * .8 + nz3(x * .4, y * .4, z * .4, k) * .28 > t)
RK = lambda k=0: ink((crk, 0, None), (mos(k), 2, 'mo'))
def hnd(P):      # 땅에서 솟은 거대한 돌손 (손바닥이 오른쪽을 본다) · c 손가락 오므림 · y 솟은 높이
    y, c = P['y'], P['c']; S_(92, 128, 46, 116, yaw=.62, pitch=.16); o = V(0, y, 0); B = rz(P.get('t', 0)); w = lambda *q: V(*q); p = []
    p.append(([(rock((-1, 14, 0), (14, 20, 17), .72, 3), 'st', RK(1)), (rock((0, 42, 0), (11, 19, 20), .74, 5), 'st', ink((crk, 0, None), (lambda x, y, z: (x > 7) & (np.hypot(y - 42, z) < 9) & (np.hypot(y - 42, z) > 6.4), 0, None), (mos(2), 2, 'mo')))], o, B, 80))
    for i in range(4): z = -15 + i * 10; h = (24, 29, 27, 20)[i]; a, b, d = V(0, 58, z), V(4 + 9 * c, 58 + h * .55, z * 1.04), V(4 + 26 * c, 58 + h * (1.05 - .55 * c), z * 1.06); p.append(([(rock((a + b) / 2, (6, h * .34, 4.7), .74, i, None), 'st', RK(i)), (rock((b + d) / 2 + V(0, 2, 0), (5.4 + 3 * c, h * .32, 4.4), .74, i + 9), 'st', RK(i + 3))], o, B, 110))
    p.append(([(rock((8 + 4 * c, 44, 21), (6, 11, 5.4), .74, 14), 'st', RK(4)), (rock((14 + 5 * c, 53, 20), (5, 7.5, 4.8), .74, 15), 'st', RK(5))], o, B, 80)); g = np.random.RandomState(4)
    for i in range(7): x, z, yy = g.uniform(-9, 8), g.uniform(-15, 16), g.choice([60, 30, 36]); p.append(([(lock([(x, yy, z), (x - 2, yy - 8, z + 3), (x - 1, yy - 15 - g.uniform(0, 8), z + 3)], 1.6, .8), 'mo', ink((lambda x, y, z: np.sin(y * 1.2) > .3, 4, None)))], o, B, 110))
    return shot(ground(p))
def spr_(P):     # 돌창: 길게 깨진 돌 조각 셋을 덩굴로 묶었다
    S_(84, 84, 42, 42, z=.72); Q = rz(P['a']); p = []; fz = [(t * TAU / 7 + (t * 37 % 5) * .07, .78 + (t * 53 % 7) * .045) for t in range(7)]
    tp = lambda x0, x1, r, oy=0, oz=0: (lambda q: np.maximum(np.max([(q[:, 1] - oy) * cos(t) + (q[:, 2] - oz) * sin(t) - r * u * np.clip(np.minimum((x1 - q[:, 0]) / (x1 - x0), (q[:, 0] - x0 + 5) / 12), 0, 1) for t, u in fz], 0) - .4, np.maximum(x0 - q[:, 0], q[:, 0] - x1)) * .8)
    mk = ink((lambda x, y, z: near(y + np.sin(x * .3) * 2, 1, .5) & (x < 24), 0, None), (lambda x, y, z: x > 26, '+1', None), (lambda x, y, z: near(np.sin(x * .5 + y), 1, .05), 1, None)); rk = [(tp(-22, 40, 10), 'st', mk), (tp(-27, 12, 6.5, 6, 3), 'st', mk), (tp(-25, 6, 6, -6, 3), 'st', mk)]; vine = [(lock([(-12, 9, 4), (-9, 0, 9), (-13, -9, 4)], 1.8, 1.8), 'mo'), (lock([(-2, 7, 4), (1, 0, 8), (-1, -8, 4)], 1.8, 1.6), 'mo'), (lock([(-13, -8, 4), (-18, -13, 4), (-24, -12, 4)], 1.4, .8), 'mo')]
    return shot([([*rk, *vine], O0, Q, 44)])
def wav(P):      # 땅을 밀고 솟은 날 선 바위 무더기
    k = P['k']; S_(64, 72, 32, 58, pitch=.2, yaw=.4, z=.62); g = np.random.RandomState(k * 7 + 2); p = []
    for i in range(8): x, z = -15 + i * 4.3 + g.uniform(-2, 2), g.uniform(-9, 9); h = (46 - abs(x) * 1.5) * g.uniform(.7, 1.1); p.append(([sh_((x * .7, -5, z), (x * 1.25, h, z * 1.1), g.uniform(7, 10), i + k * 9, tip=.22)], O0, G0, 60))
    for i in range(7): x, z = g.uniform(-22, 22), g.uniform(5, 14); p.append(([(rock((0, 1, 0), (g.uniform(3, 5.5), 3.4, 3.6), .7, i), 'st', RK(i))], V(x, 0, z), ry(i), 8))
    return shot(ground(p))
def blm(P):      # 꽃: 봉오리 → 벌어짐 → 활짝 · 짓밟힘
    k = P['k']; S_(52, 50, 26, 40, pitch=.5); p = []; op = (.12, .6, 1.12, 1.35)[k]; h = (15, 17, 18, 3)[k]
    if k < 3: p.append(([(lock([(0, 0, 0), (1.6, h * .5, 0), (0, h, 0)], 2.2, 1.8), 'mo')], O0, G0, 30))
    for i in range(5): a = i / 5 * TAU + .3; p.append(([(ell((8, 1.2, 0), (9, 1.6, 4)), 'mo', ink((lambda x, y, z: near(z, 0, .6), 1, None)))], O0, ry(a) @ rz(.25), 20))
    for r, n, l in ((0, 6, 13), (.5, 6, 9)):
        for i in range(n): a = i / n * TAU + r; p.append(([(ell((0, l * .52, 0), (l * .36, l * .56, 1.8)), 'pk', ink((lambda x, y, z: near(x, 0, .5) & (y < 7), 1, None), (lambda x, y, z, l=l: y > l * .86, 4, None), (lambda x, y, z: y < 2.4, 0, None))) ], V(0, h, 0), ry(a) @ rx(op * (1 if r == 0 else .7)), 20))
    if k in (1, 2): p.append(([(ell((0, h + 2, 0), (3.4, 2.8, 3.4)), 'ye', ink((lambda x, y, z: np.sin(x * 2.6) * np.sin(z * 2.6) > .3, 0, None)))], O0, G0, 30))
    return shot(p)
def fac(P):      # 돌얼굴: 땅에서 솟은 옛 석상 — 튀어나온 이마 · 긴 코 · 무거운 턱 · 눈구멍 속 빛
    op = P['op']; S_(96, 120, 46, 108, yaw=.42, pitch=.12, z=.74); j = -10 * op; dk = ink((lambda x, y, z: x > -99, 0, None)); st = lambda k=0, t=.66: ink((crk, 0, None), (mos(k, t), 2, 'mo'))
    p = [([(rock((0, 78, -4), (20, 20, 18), .72, 11), 'st', ink((lambda x, y, z: y + nz3(x * .3, y * .1, z * .3) * 16 > 97, 2, 'mo'), (crk, 0, None), (mos(1), 2, 'mo'))), (rock((0, 54, -6), (20, 24, 15), .74, 12), 'st', st(2)), (rock((-10.5, 71, 13), (11, 5, 9), .72, 13, rz(-.16)), 'st', st(3, .74)), (rock((10.5, 71, 13), (11, 5, 9), .72, 21, rz(.16)), 'st', st(3, .74)),
          (rock((0, 58, 18), (4.6, 13, 6.4), .74, 14), 'st', st(4, .85)), (rock((0, 48.5, 20), (7, 4.4, 6.4), .76, 15), 'st'), (rock((-14, 48, 8), (7, 9, 9), .74, 16), 'st', st(5)), (rock((14, 48, 8), (7, 9, 9), .74, 17), 'st', st(6)), (rock((0, 41, 14), (13, 3.2, 6), .76, 18), 'st'), (ell((0, 32, 7), (14, 13, 11)), 'dk', dk)], O0, G0, 130),
         ([(rock((0, 25, 5), (19, 11, 15), .74, 19), 'st', st(7)), (rock((0, 34, 15), (12, 2.8, 5), .76, 20), 'st')], V(0, j, 2 * op), rx(.12 * op), 60)]
    for s in (1, -1):
        p.append(([(ell((s * 10.5, 61.5, 12), (7, 5.6, 5.4)), 'dk', dk), (ell((s * 10, 61, 16.4), (3.8, 2.8, 2)), 'ye' if op > .3 else 'mo', ink((lambda x, y, z, s=s: np.hypot(x - s * 10, y - 61) > 2.4, 1, None), (lambda x, y, z: x > -99, 4, None)))], O0, G0, 100)); p.append(([(rock((s * 23, 58, -4), (4, 14, 7), .72, 8 + s), 'st', st(8))], O0, G0, 90))
        for i in range(3): x = s * (6 + i * 0); p.append(([(rock((s * (3.5 + i * 3.4), 37.5, 16.5), (1.7, 3, 2), .8, i), 'st', ink((lambda x, y, z: x > -99, 4, None)))], O0, G0, 60))
    for x, y0, l in ((-17, 86, 26), (-3, 94, 12), (16, 88, 34)): p.append(([(lock([(x, y0, 13), (x * 1.08, y0 - l * .5, 19), (x * 1.05, y0 - l, 17)], 2, .9), 'mo', ink((lambda x, y, z: np.sin(y * .9 + x) > .4, 3, None)))], O0, G0, 120))
    p.append(([(ell((8, 98, 5), (4.6, 2.6, 4.6)), 'pk', ink((lambda x, y, z: np.hypot(x - 8, z - 5) < 1.7, 2, 'ye')))], O0, G0, 120)); return shot(ground(p))
def bx(c, r, b=.6): return lambda q: np.linalg.norm(np.maximum(np.abs(q - np.array(c, float)) - np.array(r, float) + b, 0), axis=1) - b
SETS = {'hnd': (hnd, [dict(y=-58, c=.25), dict(y=-6, c=.05), dict(y=0, c=0, t=.06), dict(y=0, c=.5, t=-.1)]), 'spr': (spr_, [dict(a=-i / 16 * TAU) for i in range(16)]), 'wav': (wav, [dict(k=i) for i in range(4)]), 'blm': (blm, [dict(k=i) for i in range(4)]), 'fac': (fac, [dict(op=.05), dict(op=.6), dict(op=1)])}
if __name__ == '__main__': run(SETS, 'fxmoss', 'mg')
