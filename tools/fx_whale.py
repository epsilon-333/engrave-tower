"""하늘 고래가 부리는 것들 (render/skywhalefx.js · 2026-12-22): 아기 고래 calf · 구름 위로 솟은 꼬리 flk · 비구름 rain · 옆에서 본 말린 물결 curl · 용오름 spw · 마주 오는 물벽 wall
보스와 같은 방법(모형 → 1:1 도트) · python3 tools/fx_whale.py [보기.png 이름]"""
import boss_whale as W
from boss_whale import *
from fx_sea import run
WA = ['#0e2038', '#1c4468', '#3478a0', '#74b8d0', '#d8f4f4']; CL = ['#2a2838', '#44425a', '#686682', '#9896b0', '#d0ccdc']; OUT = (12, 12, 20)
def calf(P):      # 어미를 닮은 새끼: 작은 몸 · 큰 머리
    setup(56, 50, 28, 40, PAL, outline=OUT, yaw=0, pitch=0, rim=(), z=.50); t = P['t']; Q = {**BASE, 't': t, 'tb': 1.1 * sin(t), 'hb': .3 * sin(t + .6), 'fa': -.3 + .5 * sin(t + 2), 'fb': -.3, 'fk': .4 * sin(t - .6), 'cw': .5, 'sq': .84, 'y': -3}
    im, pt = L.down(*L.march(build(Q))); G, up, S, at = body(Q); stamp(im, pt, {3}, at(15.5, 3.0, 8), [(0, 0, '#f4ffff'), (0, 1, '#f4ffff'), (1, 0, '#0c0c16'), (1, 1, '#0c0c16'), (0, -1, '#141a30'), (1, -1, '#141a30')], True); return im
def flk(P):      # 구름을 가르는 꼬리
    setup(64, 48, 30, 40, PAL, outline=OUT, yaw=0, pitch=0, rim=(), z=.86); a = P['a']
    F = lambda s_, dk: [(puffy([(x * s_, y) for x, y in ((-1, -10), (-1, 3), (3, 8), (10, 13.4), (18, 15), (26, 12), (22, 8.4), (20.4, 4), (15, 3), (10.6, -1), (5.6, -4), (4, -10))], 1.8, 3), 'sk', ink((lambda x, y, z: x > -99, 2 - dk, None), (lambda x, y, z: y > 1.6 + np.abs(x) * .52, 3 - dk, None), (lambda x, y, z: near(np.sin(x * .9 + y * .4), 1, .1), 1 - dk, None)))]
    p = [(F(-1, 1), V(0, 14, -2), rz(a * .7 - .15), 32), (F(1, 0), V(0, 14, 2), rz(a), 32), ([(loft([(0, -4, 0, 6.4, 5), (0, 5, 0, 4.6, 4), (0, 14, 0, 3.4, 2.8)], 12), 'sk', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: x < -1, 1, None)))], O0, G0, 22)]
    return L.down(*L.march([([(lambda q, f=x[0], T=rot, o=pos: np.maximum(f(q), -(o + q @ T.T)[:, 1]), *x[1:]) for x in s_], pos, rot, rad) for s_, pos, rot, rad in p]))[0]
def rain(P):      # 비구름: 겹겹이 부푼 먹구름 · 밑은 짙다
    setup(96, 56, 48, 40, {'cl': CL}, outline=OUT, yaw=0, pitch=0, rim=(), z=1.0); t = P['t']; g = np.random.RandomState(4); C = []
    for i in range(15): a = g.uniform(-1, 1); C.append(((a * 27 + 1.2 * sin(t + i), 10 + (1 - a * a) * g.uniform(-3, 13) + .8 * sin(t + i * 2), g.uniform(-5, 6)), g.uniform(5.4, 9) * (1.1 - .4 * abs(a))))
    f = lambda q: np.maximum(np.min(np.stack([L2_((q - V(*c)) / np.array([1.2, .85, .8])) - r for c, r in C], 1), 1), 4.4 + .8 * np.sin(q[:, 0] * .5 + t) - q[:, 1]) * .8
    def mk(q, tn, mi):
        d = np.stack([L2_((q - V(*c)) / np.array([1.2, .85, .8])) - r for c, r in C], 1); k = d.argmin(1); y = (q[:, 1] - np.array([c[1] for c, _ in C])[k]) / np.array([r for _, r in C])[k]; h = q[:, 1]; b = np.where(y > .45, 3, np.where(y > -.1, 2, 1)); return np.clip(b + (h > 17) - (h < 9), 0, 4), mi
    return L.down(*L.march([([(f, 'cl', mk)], O0, G0, 60)]))[0]
def curl(P):      # 오른쪽으로 덮쳐 오는 물결의 옆모습
    setup(64, 60, 28, 52, {'wa': WA}, outline=(10, 18, 34), yaw=.34, pitch=.12, rim=(), z=.94); t = P['t']; w = 1.4 * sin(t)
    B_ = [(-22, 0), (-15, 8), (-9, 20), (0, 33 + w), (11, 38 + w), (21, 34 + w), (25, 26 + w), (22, 21), (18.6, 27), (12, 29), (6, 24), (4, 14), (9, 5), (17, 0)]
    R_ = ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: np.sin(np.hypot(x - 16, y - 16) * .95 - t * 2) > .35, 2, None), (lambda x, y, z: np.sin(np.hypot(x - 16, y - 16) * .95 - t * 2 + z * .2) > .92, 3, None), (lambda x, y, z: (y > 30 + w + 1.6 * np.sin(x * .9 + z * .8 + t)) | (np.hypot(x - 23, y - 26) < 6 + 1.4 * np.sin(z + t)), 4, None), (lambda x, y, z: y < 3 + 1.6 * np.sin(x * .8 + t), 4, None))
    p = [([(puffy(B_, 8, 5), 'wa', R_)], O0, G0, 60)]; g = np.random.RandomState(2)
    for i in range(7): a = g.uniform(0, 1); p.append(([(ell((0, 0, 0), (g.uniform(1.6, 3.2),) * 3), 'wa', ink((lambda x, y, z: z > -9, 4, None)))], V(18 + 9 * a, 32 + w - 10 * a + 3 * sin(t + i * 2), g.uniform(-5, 7)), G0, 6))
    return L.down(*L.march(p))[0]
def spw(P):      # 용오름: 비틀리며 감아 오르는 물기둥 · 위는 구름에 닿아 벌어진다
    setup(92, 132, 46, 122, {'wa': WA, 'cl': CL}, outline=(10, 18, 34), yaw=0, pitch=.10, rim=(), z=1.0); t = P['t']; rr = lambda y: 5.5 + 9 * (np.clip(y, 0, 110) / 100.) ** 1.7 * 2.1 + 5 * np.exp(-np.clip(y, 0, 99) / 6.); cx = lambda y: 5 * np.sin(y * .045 + t) * np.clip(y / 40., 0, 1)
    def f(q): y = q[:, 1]; a = np.arctan2(q[:, 2], q[:, 0] - cx(y)); d = np.hypot(q[:, 0] - cx(y), q[:, 2]); return np.maximum(d - rr(y) - 1.5 * np.sin(a * 2 + y * .22 - t * 1), np.maximum(-y, y - 104 - 3 * np.sin(a * 3 + t))) * .55
    def mk(q, tn, mi): y = q[:, 1]; a = np.arctan2(q[:, 2], q[:, 0] - cx(y)); s = np.sin(a * 2 + y * .22 - t); s2 = np.sin(a * 5 + y * .40 - t * 2); k = np.where(s > .55, 3, np.where(s > -.2, 2, 1)); k = np.where((s2 > .86), 4, k); return np.where(y < 4 + 2 * np.sin(a * 4 + t), 4, k), mi
    p = [([(f, 'wa', mk)], O0, G0, 130)]
    for i in range(10): a = i * .628 + t; p.append(([(ell((0, 0, 0), (6.4, 4.6, 5)), 'cl', ink((lambda x, y, z: z > -9, 2, None), (lambda x, y, z: y > 1, 3, None), (lambda x, y, z: y < -1.6, 1, None)))], V(cx(np.array([102.]))[0] + 25 * cos(a), 103 + 2 * sin(a * 2), 10 * sin(a)), G0, 9))
    return L.down(*L.march(p))[0]
def wall(P):      # 마주 오는 물벽 한 칸 (옆으로 이어 붙인다 · 너비 48)
    im = np.zeros((52, 48, 4), np.uint8); t = P['t']; c = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in WA]
    for x in range(48):
        u = x / 48 * TAU; top = 12 + 4 * sin(u + t) + 2.4 * sin(u * 3 - t) + 1.4 * sin(u * 7 + t * 2); b = 47 + 1.6 * sin(u * 4 + t)
        for y in range(52):
            if y < top or y > b: continue
            v = (y - top) / (b - top); f = top + 5 + 2.6 * sin(u * 5 + t) + 1.8 * sin(u * 9 - t * 2); s = sin(u * 4 + 1.4 * sin(v * 5 + t) + v * 2); k = 2 if s > .15 else 1
            if sin(u * 11 + 2 * sin(v * 7 - t * 2)) > .80 and v < .8: k = 3
            if y < f: k = 4 if y < f - 1.5 else 3
            if y > b - 3 - 1.5 * sin(u * 6 - t): k = 4
            if y - top < 1 or b - y < 1: im[y, x] = (10, 18, 34, 255); continue
            im[y, x] = (*c[k], 255)
    return im
T_ = lambda n: [dict(t=i / n * TAU) for i in range(n)]
SETS = {'calf': (calf, T_(6)), 'flk': (flk, [dict(a=a) for a in (-.25, .1, .4, .1)]), 'rain': (rain, T_(4)), 'curl': (curl, T_(4)), 'spw': (spw, T_(6)), 'wall': (wall, T_(4))}
if __name__ == '__main__': run(SETS, 'fxwhale', 'sw')
