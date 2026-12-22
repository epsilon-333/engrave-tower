"""폭풍 새가 부리는 것들 (render/stormfx.js · 2026-12-22): 칼깃 fth(16방향) · 땅에 꽂힌 칼깃 stk · 천둥 알 egg · 깃이 감도는 먹구름 회오리 twi · 폭풍 띠의 먹구름 cld
보스와 같은 방법(모형 → 1:1 도트) · python3 tools/fx_bird.py [보기.png 이름]"""
from boss_bird import *
from boss_sky import L2_, puffy
from fx_sea import run
CL = ['#12141f', '#23283c', '#3a425e', '#5d6886', '#94a2bc']; OUT = (8, 9, 20); YE = ['#8c5820', '#e0a030', '#ffe46a', '#fffbd0', '#ffffff']
QP = [(-17, .3), (-11, .7), (-9, 3.4), (-4.6, 4.6), (-3.8, 3.2), (1.4, 5.2), (2.4, 3.8), (8, 4.6), (13, 2.8), (18, -.6), (11, -2.6), (4, -3.6), (3, -2.6), (-3, -3.8), (-4, -2.4), (-9, -2.8), (-11, -.5), (-17, -.5)]
def quill(c, d, ln, w=3.0, z_=.9):      # 칼깃: 갈라진 깃가지 · 흰 깃대 · 번개 어린 날
    k = ln / 35.; d = V(*d); d = d / np.linalg.norm(d); s_ = V(-d[1], d[0], 0); m = V(*c) + d * ln * .5; f0 = puffy([(x * k, y * k * w / 3.) for x, y in QP], .9, 2); uv = lambda q: np.stack([(q - m) @ d, (q - m) @ s_, q[:, 2] - m[2]], 1)
    def mk(q, tn, mi):
        a = uv(q) / k; x, y = a[:, 0], a[:, 1] * 3. / w; el, wh = L.MATS.index('el'), L.MATS.index('wh'); t = np.where(np.sin(x * 1.1 - np.abs(y) * 1.2) > .45, 1, 2) + (y > 1.4); mi = np.full(len(q), L.MATS.index('fe')); g = (x > 9 + np.abs(y)) | ((y > 2.6) & (x > -2)); t = np.where(g, np.where(x > 12, 2, 1), t); mi = np.where(g, el, mi); q_ = (np.abs(y) < .75) & (x < 11); return np.where(q_, 3, t), np.where(q_, wh, mi)
    return [((lambda q: f0(uv(q))), 'fe', mk)]
def fth(P): setup(44, 44, 22, 22, PAL, outline=OUT, yaw=0, pitch=0, rim=(), z=1.0); a = P['a']; d = (cos(a), sin(a), 0); return L.down(*L.march([(quill((-d[0] * 15, -d[1] * 15, 0), d, 31, 3.4), O0, G0, 22)]))[0]
def stk(P):      # 땅에 꽂혀 떠는 칼깃 (n = 불꽃이 튀는 장면)
    setup(36, 48, 18, 40, {**PAL, 'ye': YE}, outline=OUT, yaw=0, pitch=0, rim=(), z=1.0); a = pi / 2 + .22 + P['a']
    F = quill((cos(a) * 27, sin(a) * 27, 0), (-cos(a), -sin(a), 0), 34, 3.6); p = [([(lambda q, f=f[0]: np.maximum(f(q), -q[:, 1] - .2), *f[1:]) for f in F], O0, G0, 40)]
    p.append(([(cone((x, -1, 1), (x * 1.7, h, 1), 2.4, .3), 'st', ink((al, 1, None), (lambda q, y, z: y > 2, 2, None))) for x, h in ((-4, 5), (4, 4), (0, 3))], O0, G0, 14)); return L.down(*L.march(p))[0]
def egg(P):      # 천둥 알: 금이 가며 속이 빛난다 (c 금 · o 터진 껍질)
    setup(52, 52, 26, 44, {**PAL, 'ye': YE}, outline=OUT, yaw=.2, pitch=.12, rim=(), z=1.25); c = P['c']; ck = lambda x, y, z: np.sin(np.arctan2(x, z) * 3 + np.sin(y * .9) * 1.7) + .5 * np.sin(y * 1.3 + x)
    p = [([(lambda q: ell((0, 11, 0), (8.6, 10.6, 8.6))(q * np.array([1, 1, 1]) + np.array([0, 0, 0])) - .0, 'st', ink((al, 2, None), (lambda x, y, z: (np.sin(x * 1.3 + z * .8) * np.sin(y * 1.2 + 1) > .45), 1, None), (lambda x, y, z: y > 17, 3, None), (lambda x, y, z: near(ck(x, y, z), .55, .10 + .20 * c), 1 + (c > .5), 'ye'), (lambda x, y, z: near(ck(x, y, z), .55, .02 + .10 * c), 2 + (c > .5), 'ye')))], O0, G0, 26)]
    p.append(([feather((cos(a) * 9, 1.4, sin(a) * 6), (cos(a) * .8, .45, sin(a) * .3), 9, 1.8, 'fe', 1 + i % 2, None, z=.8) for i, a in enumerate(np.linspace(0, TAU, 9)[:-1])], O0, G0, 24)); return L.down(*L.march(p))[0]
def twi(P):      # 먹구름 회오리: 비틀려 감기는 검은 바람 · 번개 줄 · 깃이 감아 돈다
    setup(100, 128, 50, 118, {**PAL, 'cl': CL, 'ye': YE}, outline=OUT, yaw=0, pitch=.12, rim=(), z=1.0); t = P['t']; rr = lambda y: 4.5 + 25 * (np.clip(y, 0, 104) / 100.) ** 1.5 + 4 * np.exp(-np.clip(y, 0, 99) / 5.); cx = lambda y: 6 * np.sin(y * .05 + t) * np.clip(y / 40., 0, 1)
    def f(q): y = q[:, 1]; a = np.arctan2(q[:, 2], q[:, 0] - cx(y)); d = np.hypot(q[:, 0] - cx(y), q[:, 2]); return np.maximum(d - rr(y) - 2.2 * np.sin(a * 3 + y * .16 - t), np.maximum(-y, y - 98 - 4 * np.sin(a * 2 + t))) * .5
    def mk(q, tn, mi):
        y = q[:, 1]; a = np.arctan2(q[:, 2], q[:, 0] - cx(y)); s = np.sin(a * 3 + y * .16 - t); s2 = np.sin(a * 7 + y * .5 - t * 2); k = np.where(s > .5, 3, np.where(s > -.3, 2, 1)); k = np.where(s2 > .8, np.minimum(k + 1, 4), k); b = np.abs(np.sin(a * 1.0 + y * .10 - t + .5 * np.sin(y * .6))) < .055; return np.where(b, 2, k), np.where(b, L.MATS.index('ye'), mi)
    p = [([(f, 'cl', mk)], O0, G0, 130)]
    for i in range(11): a = i * .571 + t; p.append(([(ell((0, 0, 0), (7.4, 5.0, 5)), 'cl', ink((al, 2, None), (lambda x, y, z: y > 1.2, 3, None), (lambda x, y, z: y < -1.6, 1, None)))], V(cx(np.array([98.]))[0] + 27 * cos(a), 98 + 2.4 * sin(a * 2), 9 * sin(a)), G0, 10))
    for i in range(6): a = i * 1.05 + t; y = 12 + 14 * i; r = float(rr(np.array([y]))[0]) + 4; p.append((quill((0, 0, 0), (-sin(a) + .2, .35, 0), 17, 3.4), V(float(cx(np.array([y]))[0]) + r * cos(a), y, r * sin(a)), G0, 20))
    return L.down(*L.march(p))[0]
def cld(P):      # 폭풍 띠: 옆으로 찢기는 먹구름 한 덩이
    setup(72, 40, 36, 28, {'cl': CL}, outline=OUT, yaw=0, pitch=0, rim=(), z=1.0); t = P['t']; g = np.random.RandomState(9); C = [((g.uniform(-17, 17) + 1.4 * sin(t + i), g.uniform(-1, 8), g.uniform(-3, 4)), g.uniform(3.6, 6.4)) for i in range(11)]
    f = lambda q: np.min(np.stack([L2_((q - V(*c)) / np.array([1.35, .8, .8])) - r for c, r in C], 1), 1) * .75
    def mk(q, tn, mi): d = np.stack([L2_((q - V(*c)) / np.array([1.35, .8, .8])) - r for c, r in C], 1); k = d.argmin(1); y = (q[:, 1] - np.array([c[1] for c, _ in C])[k]) / np.array([r for _, r in C])[k]; return np.where(y > .4, 3, np.where(y > -.1, 2, 1)), mi
    p = [([(f, 'cl', mk)], O0, G0, 40)]; p.append(([(lock([(s * 14, 3, 0), (s * 22, 5 + sin(t), 0), (s * 31, 2 + 2 * sin(t + 1), 0)], 3.4, .3), 'cl', ink((al, 2, None))) for s in (-1, 1)], O0, G0, 40)); return L.down(*L.march(p))[0]
T_ = lambda n: [dict(t=i / n * TAU) for i in range(n)]
SETS = {'fth': (fth, [dict(a=-i / 16 * TAU) for i in range(16)]), 'stk': (stk, [dict(a=a) for a in (0, .10, -.08, .04)]), 'egg': (egg, [dict(c=c) for c in (.12, .35, .6, 1.)]), 'twi': (twi, T_(6)), 'cld': (cld, T_(3))}
if __name__ == '__main__': run(SETS, 'fxbird', 'sb')
