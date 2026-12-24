"""얼음 여왕이 부리는 것들 (render/queenfx.js · 2026-12-22): 거울 mir(솟기 → 비친 여왕 → 깨짐) · 얼음 장미 ros(봉오리 → 활짝) · 얼음 백조 swn · 샹들리에 chd · 커다란 고드름 ici(매달림 · 박힘) · 솟은 결정 spk · 던지는 얼음 덩어리 chk(여덟 쪽) · 밀려오는 얼음벽 wal · 꽃잎 pet(열여섯 쪽) · 서리 창 lan(열여섯 쪽)
python3 tools/fx_queen.py [보기.png 이름,이름]"""
from fx_sea import *
IC = ['#2c4a8c', '#5a88cc', '#94c4f0', '#d4ecff', '#ffffff']; DP = ['#141c48', '#24387c', '#3c60b0', '#6c9cdc', '#a8d4f8']; SV = ['#4c5078', '#8088b4', '#b4bce0', '#e0e6fa', '#ffffff']; RO = ['#28388c', '#5078d0', '#8cb4f4', '#c8e4ff', '#ffffff']; GW = ['#1a1e48', '#22285a', '#2e3468', '#3c4076', '#5a5c98']; HR = ['#6a6eac', '#a0a4dc', '#c8ccf4', '#e0e4fd', '#f4f5ff']; GL = ['#5cc8ff', '#a4ecff', '#e8fcff', '#ffffff', '#ffffff']
PAL = {'ic': IC, 'dp': DP, 'sv': SV, 'ro': RO, 'gw': GW, 'hr': HR, 'gl': GL}; OU = (16, 20, 48)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
def gem(c, r, h, h2=None):
    c = np.array(c, float); h2 = h if h2 is None else h2
    def f(p): q = p - c; hh = np.where(q[:, 1] > 0, h, h2); return (np.maximum(np.abs(q[:, 0]), np.abs(q[:, 0]) * .5 + np.abs(q[:, 2]) * .866) / r + np.abs(q[:, 1]) / hh - 1) * r * .75
    return f
FAC = lambda x0=0.0: ink((lambda x, y, z: x - x0 > .3, '-1', None), (lambda x, y, z: (x - x0 <= .3) & (x - x0 > -.7), 4, None))
def cry(x, y, z, r, h, a=0., m='ic'):      # 결정 하나 (밑이 땅속)
    Q = rz(a); g = gem((0, 0, 0), r, h, h * .5); c = V(x, y, z); return (lambda p: g((p - c) @ Q), m, ink((lambda X, Y, Z: (X - x) * cos(a) + (Y - y) * sin(a) > .3, '-1', None), (lambda X, Y, Z: near((X - x) * cos(a) + (Y - y) * sin(a), -.2, .5), 4, None)))
def mir(P):      # 거울: 결정 테 · 속은 짙은 거울 · 비친 여왕(v) · 깨진 금(b)
    v, b = P['v'], P['b']; S_(60, 84, 30, 76, pitch=.05); p = []; P_ = [(-10, 6), (-13, 24), (-11, 46), (0, 60), (11, 46), (13, 24), (10, 6)]
    fig = [(lambda x, y, z: near(x, 0, 2.6 + np.clip(24 - y, 0, 20) * .28) & (y > 9) & (y < 31), 2, 'gw'), (lambda x, y, z: np.hypot(x, y - 36) < 5.4, 3, 'hr'), (lambda x, y, z: near(x, -3.6, 1.6) & (y > 20) & (y < 36), 2, 'hr'), (lambda x, y, z: (np.abs(x) < 4.6) & (y > 40) & (y < 41 + 5 * (1 - np.abs(x) / 4.6)), 4, 'ic'), (lambda x, y, z: (np.abs(x - .4) < 2.4) & near(y, 35.4, 1.7), 4, 'hr'), (lambda x, y, z: near(np.abs(x - .4), 1.4, .6) & near(y, 35.6, .55), 1, 'gl')] if v else []
    cr = [(lambda x, y, z: near(np.sin(x * .7 + y * .28) * 6 + x - 2, 0, .8), 4, 'ic'), (lambda x, y, z: near(np.sin(y * .5) * 5 + x * .8 + y * .5 - 16, 0, .8), 4, 'ic'), (lambda x, y, z: near(y * .6 - x - 20 + np.sin(x) * 2, 0, .8), 4, 'ic')] if b else []
    p.append(([(puffy(P_, 2, 2), 'dp', ink((lambda x, y, z: near(x + y * .7, 26, 2.4) | near(x + y * .7, 32, .9), '+1', None), *fig, *cr))], O0, G0, 80))
    p.append(([cry(-12, 26, 1, 3.4, 17, .10), cry(12, 26, 1, 3.4, 18, -.10), cry(-8, 48, 1, 3, 11, -.6), cry(8, 48, 1, 3, 11, .6), cry(0, 60, 1, 3.6, 12), cry(-12, 8, 3, 4.2, 13, .4), cry(12, 8, 3, 4.2, 12, -.4), cry(-5, 4, 5, 3.4, 9, .15), cry(5, 4, 5, 3.4, 8, -.2)], O0, G0, 90)); return shot(p)
def ros(P):      # 얼음 장미: o 0 봉오리 → 1 활짝 · 겹겹의 꽃잎
    o = P['o']; S_(116, 92, 58, 70, pitch=.55, yaw=.2); p = []
    for ly, (n, r, h, sz, a0) in enumerate(((7, 30, 5, 17, .2), (6, 21, 10, 14, .6), (5, 13, 15, 11, .1), (4, 6, 19, 8, .5))):
        for i in range(n):
            a = a0 + i * TAU / n; k = o * (1 - ly * .16); rr = 5 + (r - 5) * k; tilt = (1 - k) * 1.25 + ly * .10; Q = ry(-a) @ rz(tilt)      # 꽃잎은 x 바깥으로 뻗고 닫히면 선다
            f = ell((sz * .55, 0, 0), (sz * .72, 1.7, sz * .62)); cut = ell((sz * .5, 4.2, 0), (sz * .8, 3.6, sz * .7))
            p.append(([(lambda q, f=f, c=cut: np.maximum(f(q), -c(q)), 'ro', ink((lambda x, y, z, s=sz: x > s * 1.02, '+1', None), (lambda x, y, z, s=sz: near(z, 0, .55) & (x < s * .9), '-1', None), (lambda x, y, z, s=sz: (x < s * .28), '-1', None)))], V(cos(a) * rr * .38, h * (.55 + .45 * (1 - k)) + (1 - o) * 4, sin(a) * rr * .38), Q, sz * 1.7))
    p.append(([(ell((0, 17 + (1 - o) * 6, 0), (4.4, 5, 4.4)), 'gl', ink((al, 1, None)))], O0, G0, 30))
    return shot(p)
def swn(P):      # 얼음 백조: 겹겹 깃을 부챗살로 세운 두 날개 · 활처럼 휜 목 · 짙은 부리와 가면 무늬
    t = P['t'] * TAU; f = .5 + .5 * sin(t); S_(92, 76, 44, 62, yaw=.22, pitch=.1); p = []
    p.append(([(loft([(-27, 17, 0, .6, 1), (-20, 13, 0, 4, 4), (-6, 8.6, 0, 8.2, 8.6), (8, 8.6, 0, 7.8, 7.6), (17, 13, 0, 4, 4)], 24), 'ic', ink((lambda x, y, z: y < 5, 1, None), (lambda x, y, z: near(np.sin(x * .55 + np.abs(y - 9) * .5), 1, .12) & (x < 8), 1, None)))], O0, G0, 50))
    for i in range(4): p.append(([(lock([(-18, 13 + i, (i - 1.5) * 1.6), (-28, 18 + i * 2.4, (i - 1.5) * 3)], 2.6, .5), 'ic' if i % 2 else 'dp')], O0, G0, 50))
    p.append(([(lock([(13, 13, 0), (20, 18, 0), (21, 26, 0), (17, 33, 0), (18, 41, 0), (24, 44.6, 0)], 4.6, 2.5), 'ic', ink((lambda x, y, z: (x < 18.6 - (y - 30) * .02) & (y < 38), 1, None))), (ell((26.4, 44.4, 0), (4.8, 3.3, 3)), 'ic', ink((lambda x, y, z: (x > 28) & (y < 45.6), 0, 'dp'))), (lock([(29.6, 43.8, 0), (36.4, 41.0, 0)], 1.9, .5), 'dp', ink((lambda x, y, z: x > 33.6, 4, None))), *[(gem((24.6 - i * 2.6, 48.8 - i * 1.0, 0), 1.3, 4.6 - i * .8), 'gl') for i in range(3)]], O0, G0, 60))
    W = [(8, 10), (9, 20), (4, 33), (-5, 44), (-13, 51), (-14, 45), (-20, 49), (-20, 42), (-26, 45), (-25, 37), (-31, 38), (-28, 30), (-33, 30), (-28, 23), (-31, 21), (-22, 15), (-10, 9)]
    for s in (-1, 1):
        g = lambda q, s=s: np.maximum(poly2(W, q), np.abs(q[:, 2]) - 1.5) * .85; an = lambda x, y: np.arctan2(y - 12, 9 - x); rd_ = lambda x, y: np.hypot(x - 8, y - 12)
        p.append(([(g, 'ic' if s > 0 else 'dp', ink((lambda x, y, z: rd_(x, y) > 0, 3 if s > 0 else 2, None), (lambda x, y, z: (rd_(x, y) > 17 + 1.6 * np.sin(an(x, y) * 21)) , 2 if s > 0 else 1, None), (lambda x, y, z: (rd_(x, y) > 28 + 1.6 * np.sin(an(x, y) * 21)), 3 if s > 0 else 2, None), (lambda x, y, z: near(np.sin(an(x, y) * 10.5 + .5), 1, .035) & (rd_(x, y) > 17), 1 if s > 0 else 0, None), (lambda x, y, z: near(rd_(x, y), 17 + 1.6 * np.sin(an(x, y) * 21), .7), 0, None), (lambda x, y, z: near(rd_(x, y), 28 + 1.6 * np.sin(an(x, y) * 21), .6), 1, None), (lambda x, y, z: (x > 9 - (y - 14) * .42 + (y > 33) * 0 - 3) & (y > 18), 4 if s > 0 else 3, None)))], V(-1 + (s < 0) * 6, 1, s * 6.4), rx(s * .34) @ rz(-.30 + f * .42 - (s < 0) * .12), 66))
    return shot(p, [(V(27.4, 45.4, 3), [(0, 0, '#ffffff'), (1, 0, '#5ad0ff')])])
def chd(P):      # 샹들리에: 은 고리 두 겹 · 매달린 고드름 · 촛불처럼 푸른 빛
    S_(112, 100, 56, 48, pitch=.42); p = [([(cap((0, 42, 0), (0, 6, 0), 1.3, 1.3), 'sv', ink((lambda x, y, z: near(y % 5, 0, 1), 0, None))), (ell((0, 14, 0), (5, 5, 5)), 'sv'), (gem((0, -22, 0), 6, 22, 24), 'ic', FAC())], O0, G0, 60)]
    for r, y, n, h in ((38, 0, 14, 16), (22, 9, 9, 13)):
        p.append(([(tor((0, y, 0), r, 1.9), 'sv')], O0, G0, r + 6))
        for i in range(n):
            a = i * TAU / n + r; x, z = cos(a) * r, sin(a) * r; p.append(([(gem((x, y - h * .55, z), 2.7, h * .5, h * (1.1 + .3 * (i % 2))), 'ic', FAC(x)), (cap((x, y, z), (x, y + 5, z), 1.5, 1.3), 'sv'), (gem((x, y + 8.6, z), 1.8, 5, 2.6), 'gl', ink((al, 2, None)))], O0, G0, r + 26))
        for i in range(4): a = i * TAU / 4 + .5; p.append(([(lock([(0, 24, 0), (cos(a) * r * .6, y + 12, sin(a) * r * .6), (cos(a) * r, y, sin(a) * r)], 1.2, 1.2), 'sv')], O0, G0, r + 20))
    return shot(p)
def ici(P):      # 커다란 고드름: s 박힌 뒤 (밑에 깨진 얼음) · c 금
    s, c = P['s'], P['c']; S_(48, 100, 24, 90); p = [([(lambda q: gem((0, 58, 0), 9.6, 14, 62)(q), 'ic', ink((lambda x, y, z: x > 1, '-1', None), (lambda x, y, z: near(x, .4, .8), 4, None), (lambda x, y, z: (near(np.sin(y * .33) * 4 + x, 1, .8) | near(np.sin(y * .5 + 2) * 5 - x, 1, .8)) & (c > 0), 0, None), (lambda x, y, z: near(np.sin(y * .22 + x * .3), .9, .07), '-1', None))), (gem((-6, 62, 2), 4, 9, 26), 'ic', FAC(-6)), (gem((6.6, 60, 1), 3.6, 8, 20), 'dp', FAC(6.6))], V(0, 0, 0), G0, 130)]
    if s: p.append(([cry(-11, 2, 5, 4, 14, .65), cry(11, 2, 4, 4, 15, -.6), cry(-5, 1, 8, 3.4, 9, .3), cry(6, 1, 8, 3.2, 8, -.3), cry(-15, 0, 2, 3, 8, .9), cry(15, 0, 2, 3, 8, -.9)], O0, G0, 40))
    return shot(p)
def wal(P):      # 밀려오는 얼음벽 한 칸: 옆에서 본 두꺼운 결정 벽 (위로 이어 쌓는다) · 앞(오른쪽)으로 가시
    k = P['k']; S_(64, 74, 26, 64, pitch=.2); g = np.random.RandomState(k + 3); p = []
    for i in range(6): p.append(([cry(-6 + (i % 3) * 5, 9, -7 + i * 3, 6.4, 30 + g.uniform(-4, 9) - (i % 3) * 3, g.uniform(-.1, .1) - (i % 3) * .10, 'ic' if i % 2 else 'dp')], O0, G0, 80))
    for i in range(5): p.append(([cry(9, 7 + i * 7, -5 + (i * 7) % 12, 3.1, 14 + g.uniform(-2, 4), -1.3 + g.uniform(-.2, .2))], O0, G0, 60))
    return shot(p)
def pet(P): S_(26, 26, 13, 13); return shot([([(puffy([(-9, 1.6), (-3, 3.6), (3, 3.0), (10, -1.6), (3, -2.2), (-3, -1.6)], 1.5, 1), 'ro', ink((lambda x, y, z: y < .3 - x * .10, '-1', None), (lambda x, y, z: near(y, .9 - x * .16, .5), 4, None)))], O0, rz(-P['a']), 20)])   # 날 선 꽃잎 조각
def lan(P): S_(64, 64, 32, 32); return shot([([(lock([(-27, 0, 0), (4, 0, 0)], 1.4, 1.8), 'sv'), (puffy([(2, 0), (6, 5.4), (28, 0), (6, -5.4)], 2.4, 2), 'ic', ink((lambda x, y, z: y < -.4, '-1', None), (lambda x, y, z: near(y, 0, .6), 4, None))), (puffy([(3, 3), (-4, 9), (8, 4)], 1.4, 1), 'ic'), (puffy([(3, -3), (-4, -9), (8, -4)], 1.4, 1), 'dp'), (gem((-27, 0, 0), 2.2, 3), 'gl')], O0, rz(-P['a']), 50)])
def cryd(d, r, h, m='ic', o=0):      # d 쪽으로 뻗은 결정
    d = np.array(d, float); d = d / np.linalg.norm(d); u = np.cross(d, [0.3, 0.2, 1.0]); u = u / np.linalg.norm(u); w = np.cross(u, d); Q = np.stack([u, d, w], 1); g = gem((0, 0, 0), r, h, h * .35)
    return (lambda p: g((p - d * o) @ Q), m, ink((lambda X, Y, Z: X * Q[0, 0] + Y * Q[1, 0] + Z * Q[2, 0] > .3, '-1', None), (lambda X, Y, Z: near(X * Q[0, 0] + Y * Q[1, 0] + Z * Q[2, 0], -.2, .5), 4, None)))
SPK = [[(-1, 0, 7.6, 43, -.07, 'ic'), (10.4, 3, 5.4, 24, -.40, 'ic'), (-10.6, 4, 5.0, 19, .44, 'ic')],
       [(1.5, 0, 7.0, 35, .12, 'ic'), (-9.6, 2, 5.6, 26, .34, 'ic'), (9.4, 5, 4.6, 14, -.46, 'ic')],
       [(0, 0, 8.0, 48, -.02, 'ic'), (10.0, 4, 5.0, 17, -.48, 'ic'), (-9.4, 3, 5.4, 22, .36, 'ic')]]
def spk(P):      # 땅에서 솟은 결정 한 무더기
    S_(56, 66, 28, 55, pitch=.24); return shot([([cry(x, 0, z, r, h, a, m)], O0, G0, 80) for x, z, r, h, a, m in SPK[P['k']]])
DIR = [((1, .15, .1), 4.4, 15), ((-1, -.1, .2), 4.2, 14), ((.1, 1, 0), 4.4, 16), ((-.15, -1, .1), 4.2, 14), ((.62, .7, .5), 3.6, 13), ((-.7, .62, .4), 3.6, 12), ((.66, -.66, .45), 3.6, 12), ((-.6, -.7, .5), 3.4, 12), ((0, .1, 1), 4.2, 12)]
def chk(P):      # 던지는 얼음 덩어리: 결정이 사방으로 뻗친 덩이 · 구르며 난다
    S_(48, 48, 24, 24); Q = rz(-P['t'] * TAU) @ rx(.35); return shot([([(ell((0, 0, 0), (6.4, 6.4, 6.4)), 'dp'), *[cryd(d, r, h, 'ic' if i % 3 else 'dp', 3) for i, (d, r, h) in enumerate(DIR)]], O0, Q, 40)])
A16 = [dict(a=i / 16 * TAU) for i in range(16)]
SETS = {'mir': (mir, [dict(v=0, b=0), dict(v=1, b=0), dict(v=0, b=1)]), 'ros': (ros, [dict(o=o) for o in (0, .3, .65, 1)]), 'swn': (swn, [dict(t=i / 5) for i in range(5)]), 'chd': (chd, [dict()]), 'ici': (ici, [dict(s=0, c=0), dict(s=1, c=0), dict(s=1, c=1)]), 'wal': (wal, [dict(k=0), dict(k=1), dict(k=2)]), 'pet': (pet, A16), 'lan': (lan, A16), 'spk': (spk, [dict(k=i) for i in range(3)]), 'chk': (chk, [dict(t=i / 8) for i in range(8)])}
if __name__ == '__main__': run(SETS, 'fxqueen', 'qn')
