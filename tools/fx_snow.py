"""서리 눈사람이 부리는 것들 (render/snowfx.js · 2026-12-22): 눈토끼 rab(뛰기 다섯) · 뒤집힌 중절모 hat · 선물 상자 gft(닫힘 · 들썩 · 열림 / 금 상자 셋) · 톱날 눈송이 flk(돌기 넷) · 눈사람 도미노 pil(서기 → 쓰러짐 넷) · 눈벽돌 요새 frt(두 쪽) · 스노우볼 받침 bas
python3 tools/fx_snow.py [보기.png 이름,이름]"""
from fx_sea import *
SN = ['#5c6c98', '#94a4cc', '#c4d0ec', '#eaf0fc', '#ffffff']; IC = ['#2c4a8c', '#5a88cc', '#94c4f0', '#d4ecff', '#ffffff']; DK = ['#0c0e18', '#1a1e2e', '#2c3248', '#48506c', '#707894']; NV = ['#141c48', '#22306c', '#34489c', '#5470c8', '#94b0f0']; RE = ['#4c0c1c', '#84182c', '#c02c3c', '#e8585c', '#ffa498']; GO = ['#5c3410', '#a06418', '#e0a42c', '#fcd860', '#fff8c0']; WO = ['#2c1810', '#543020', '#804c2c', '#ac7444', '#d8a870']; GR = ['#0c3028', '#1a5840', '#2c8858', '#5cbc7c', '#acecb4']; EY = ['#1f66b8', '#6ad6ff', '#c8f4ff', '#ffffff', '#ffffff']
PAL = {'sn': SN, 'ic': IC, 'dk': DK, 'nv': NV, 're': RE, 'go': GO, 'wo': WO, 'gr': GR, 'ey': EY}; OU = (14, 16, 34)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
def sh(r, k=0.): return ink((lambda x, y, z: x > -999, 3, None), (lambda x, y, z: x * .5 - y * .8 > r * (.25 + k), 2, None), (lambda x, y, z: x * .5 - y * .8 > r * (.7 + k), 1, None))
def rab(P):      # 눈토끼: 오른쪽으로 깡충 · 나뭇잎 귀 대신 얼음 귀 · 붉은 열매 눈
    t = P['t']; h = P['h']; S_(44, 44, 22, 38, yaw=.5, pitch=.15); B = rz(P['r']); o = V(0, h, 0); p = []
    p.append(([(ell((0, 6.4, 0), (9, 6.4, 6.6)), 'sn', sh(8)), (ell((8, 9.4, 0), (5.4, 5, 5)), 'sn', sh(5)), (ell((-9, 7.4, 0), (2.8, 2.8, 2.8)), 'sn', sh(3))], o, B, 30))
    p.append(([(lock([(6, 13, s * 2.6), (2 - t * 3, 20, s * 3.4), (-2 - t * 6, 24 - t * 3, s * 3.8)], 2.2, .7), 'ic', ink((lambda x, y, z: y > 21, 4, None))) for s in (1, -1)], o, B, 40))
    p.append(([(lock([(5, 3, s * 3.4), (8 + t * 5, .6 + t * 1.5, s * 3.6)], 2, 1.4), 'sn') for s in (1, -1)] + [(lock([(-5, 4, s * 4), (-6 - t * 7, 1.2 - t * 1, s * 4.2)], 2.8, 1.6), 'sn') for s in (1, -1)], o, B, 30))
    return shot(p, [(o + B @ V(10, 11, 4.6), [(0, 0, '#c02c3c'), (0, 1, '#c02c3c')])])
def hat(P):      # 뒤집힌 중절모: 속에서 푸른 빛이 샌다
    S_(50, 38, 25, 31, pitch=.42); u = P['u']; p = [([(lambda q: np.maximum(np.hypot(q[:, 0], q[:, 2]) - (9.6 + q[:, 1] * .12), np.abs(q[:, 1] - 7) - 7), 'dk', ink((lambda x, y, z: x < -4, 3, None), (lambda x, y, z: x > 4, 1, None), (lambda x, y, z: (y > 9.4) & (y < 13), 2, 'nv'))), (lambda q: np.maximum(np.hypot(q[:, 0], q[:, 2]) - 17, np.abs(q[:, 1] - 14.4) - 1), 'dk', ink((lambda x, y, z: (y > 14.6) & (np.hypot(x, z) < 9.4), 0 if not u else 1, 'dk' if not u else 'ey'), (lambda x, y, z: (y > 14.6) & (np.hypot(x, z) < 6), 0 if not u else 2, 'dk' if not u else 'ey'), (lambda x, y, z: (y > 14.6) & (np.hypot(x, z) > 15), 3, None)))], O0, rz(P['r']), 40)]; return shot(p)
def gft(P):      # 선물 상자: go 금 상자 · s 0 닫힘 1 부풂 2 열림
    go, s = P['go'], P['s']; S_(56, 52, 30, 42, yaw=.55, pitch=.38); w = 9.4 + (s == 1) * .9; m, rb = ('go', 're') if go else ('nv', 'ic'); bx = lambda a, b, c, y: (lambda q: np.max(np.abs(q - V(0, y, 0)) - V(a, b, c), 1)); p = []
    band = ink((lambda x, y, z: np.abs(x) < 2.1, 2, rb), (lambda x, y, z: np.abs(z) < 2.1, 3, rb), (lambda x, y, z: (np.abs(x) >= 2.1) & (np.abs(z) >= 2.1) & (np.sin(x * 1.15) * np.sin(z * 1.15 + y * 1.15) > .72), '+1', None))
    p.append(([(bx(w, 7, w, 7), m, band)], O0, G0, 26)); L = rz(.95) if s == 2 else rz(.07 * (s == 1)); lo = V(-13, 17, 0) if s == 2 else V(0, 14 + (s == 1) * 1.6, 0)
    p.append(([(bx(w + 1.6, 2.2, w + 1.6, 2), m, band), *[(tor((sx * 4.4, 7.4, 0), 3.4, 1.4), rb, ink((al, 3, None))) for sx in (1, -1)], (ell((0, 5.6, 0), (2.4, 2, 2.4)), rb)], lo, L, 26))
    if s == 2: p.append(([(bx(w - 1.6, .6, w - 1.6, 14), 'ey', ink((al, 2, None)))], O0, G0, 26))
    return shot(p)
def flk(P):      # 톱날 눈송이: 여섯 갈래 · 가장자리는 톱니
    a = P['a']; S_(74, 60, 37, 30, pitch=.62); p = []; F = []
    for i in range(6):
        b = i * TAU / 6 + a; d = V(cos(b), 0, sin(b)); n = V(-sin(b), 0, cos(b)); F.append((lock([d * 3, d * 29], 2.1, 1.3), 'ic', ink((al, 3, None))))
        for r, l in ((11, 7), (19, 8.5)): F += [(lock([d * r, d * (r + l * .75) + n * l * s], 1.7, .9), 'ic', ink((al, 4, None))) for s in (1, -1)]
        F.append((lock([d * 27 - n * 5, d * 33 + n * 1.5, d * 27 + n * 5], 1.7, 1.2), 'dk', ink((al, 4, 'ic'))))
    p.append((F, O0, G0, 60)); p.append(([(ell((0, 0, 0), (6, 2.6, 6)), 'ic', ink((al, 4, None), (lambda x, y, z: np.hypot(x, z) < 3, 1, None)))], O0, G0, 20)); return shot(p)
def pil(P):      # 눈기둥: 층층이 다진 눈 · 넘어지며 부서진다
    a, h = P['a'], P.get('h', 0); S_(*((120, 84, 30, 72) if not h else (60, 112, 30, 72)), pitch=.18 + (.46 * min(1, a / 1.5) if h else 0), yaw=h * 1.5708, z=.76); g = np.random.RandomState(4); Q = rz(-a); p = []; rk = [(0, 6, 8.6), (0, 17, 8), (0, 28, 7.6), (0, 39, 7), (0, 49, 6)]
    if a < 1.5: p.append(([(ell((x + g.uniform(-1.2, 1.2), y, 0), (r + 1.2, 6.9, r + 1), ), 'sn', ink((al, 3, None), (lambda X, Y, Z, y=y: Y < y - 1.6, 2, None), (lambda X, Y, Z, y=y: Y < y - 4.2, 1, None), (lambda X, Y, Z, y=y, i=i: (X > 2.6 + np.sin(Y * 1.3 + i)) & (Y < y + 3.6), 2, None), (lambda X, Y, Z, y=y, i=i: near(X, -4 + i % 3, 1.1) & near(Y, y + 1.4, .7), 4, None))) for i, (x, y, r) in enumerate(rk)] + [(cap((-7, 33, 3), (-15, 40, 5), 1.1, .6), 'wo'), (cap((7, 33, 3), (14, 28, 6), 1.1, .6), 'wo'), (lambda q: np.hypot(q[:, 0] + 2.4, q[:, 1] - 50) * .9 + np.abs(q[:, 2] - 6) - 1.5, 'dk'), (lambda q: np.hypot(q[:, 0] - 2.4, q[:, 1] - 50) * .9 + np.abs(q[:, 2] - 6) - 1.5, 'dk')] + [(gem_((0, 57, 0), 3.4, 9, 5), 'ic', ink((lambda x, y, z: x > .4, 1, None)))], O0, Q, 70))
    else: p += [([(ell((5 + i * 12.6 + (i % 2) * 1.4, 4.2 - i * .25, (i % 3 - 1) * 4.4), (6.6 - i * .55, 5.2 - i * .4, 6 - i * .5)), 'sn', ink((al, 3, None), (lambda X, Y, Z: Y < 4.6, 2, None), (lambda X, Y, Z: Y < 2, 1, None)))] + [(ell((11.4 + i * 12.4, 1.6, 7 - (i % 2) * 13), (2.3, 1.9, 2.1)), 'sn', ink((al, 3, None), (lambda X, Y, Z: Y < 1.4, 1, None)))], O0, G0, 80) for i in range(5)] + [([(ell((66, 2.6, 2), (3, 2.4, 2.4)), 'ic', ink((al, 2, None)))], O0, G0, 80)]
    return shot(p)
def gem_(c, r, h, h2):
    c = np.array(c, float)
    def f(p): q = p - c; hh = np.where(q[:, 1] > 0, h, h2); return (np.maximum(np.abs(q[:, 0]), np.abs(q[:, 0]) * .5 + np.abs(q[:, 2]) * .866) / r + np.abs(q[:, 1]) / hh - 1) * r * .75
    return f
def frt(P):      # 눈벽돌 요새 한 칸 (총안이 있는 성벽)
    k = P['k']; S_(40, 46, 20, 38, pitch=.32); g = np.random.RandomState(k + 9); bx = lambda c, r: (lambda q: np.linalg.norm(np.maximum(np.abs(q - np.array(c, float)) - np.array(r, float) + 1.3, 0), axis=1) - 1.3); R_ = []
    for y in range(3): R_ += [(bx((-10.4 + x * 10.4 + (y % 2) * 2.6 - 1, 4.4 + y * 8.2, g.uniform(-.7, .7)), (4.9, 3.8, 5.4)), 'sn', ink((al, 3 if (x + y + k) % 3 else 2, None), (lambda X, Y, Z, y=y: Y < 2.4 + y * 8.2, 1, None), (lambda X, Y, Z, y=y, x=x: np.abs(X - (-10.4 + x * 10.4 + (y % 2) * 2.6 - 1)) > 4.2, 0, None), (lambda X, Y, Z, y=y: Y > 7.4 + y * 8.2, 4, None))) for x in range(3)]
    R_ += [(bx((x, 28.6, 0), (4.4, 3.4, 5)), 'sn', ink((al, 3, None), (lambda X, Y, Z: X > x + 2, 2, None))) for x in ((-9, 7) if k else (-2, 11))]; return shot([(R_, O0, G0, 44)])
def bas(P):      # 스노우볼 받침: 나무 테 앞쪽 반 (놋쇠 이름판)
    S_(236, 184, 118, 88, pitch=.85); f = P['f']; T = lambda q: np.where((q[:, 2] > 0) == (f > 0), 0, 99.); p = [([(lambda q: np.maximum(np.abs(np.hypot(q[:, 0], q[:, 2]) - 104) - 5, np.abs(q[:, 1] + 2) - 5 + np.abs(np.hypot(q[:, 0], q[:, 2]) - 104) * .3), 'wo', ink((lambda x, y, z: z < -4, 1, None), (lambda x, y, z: np.sin(np.arctan2(z, x) * 40 + y) > .8, '-1', None), (lambda x, y, z: near(y, 1.6, .7), 2, 'go'), (lambda x, y, z: (np.abs(x) < 19) & (z > 0) & near(y, -2.4, 2.6), 3, 'go'), (lambda x, y, z: (np.abs(x) < 13) & (z > 0) & near(y, -2.4, .7), 1, 'go')))], O0, G0, 130)]; im = shot(p); return im
FALL = (0, .10, .24, .42, .64, .88, 1.12, 1.34, 1.49, 1.57)      # 넘어지는 기울기 (마지막은 부서진 눈덩이)
SETS = {'rab': (rab, [dict(t=0, h=0, r=.05), dict(t=.6, h=5, r=.28), dict(t=1, h=11, r=.05), dict(t=.7, h=7, r=-.25), dict(t=0, h=0, r=-.1)]), 'hat': (hat, [dict(u=0, r=0), dict(u=1, r=.07), dict(u=1, r=-.07)]), 'gft': (gft, [dict(go=g, s=s) for g in (0, 1) for s in (0, 1, 2)]), 'flk': (flk, [dict(a=i / 4 * TAU / 6) for i in range(4)]), 'pil': (pil, [dict(a=a) for a in FALL]), 'pid': (pil, [dict(a=a, h=-1) for a in FALL]), 'piu': (pil, [dict(a=a, h=1) for a in FALL]), 'frt': (frt, [dict(k=0), dict(k=1)]), 'bas': (bas, [dict(f=1)])}
if __name__ == '__main__': run(SETS, 'fxsnow', 'sm')
