"""뇌철 군주가 부리는 것들 (render/lodefx.js · 2026-12-22): 고철 뭉치 jnk(구르는 넷) · 테슬라 코일 tes(꺼짐 · 켜짐) · 자기부상 열차 trn(머리 · 칸 둘) · 말굽자석 말뚝 pol(빨강 · 파랑) · 접지봉 gnd · 톱니 gea(넷)
python3 tools/fx_lode.py [보기.png 이름,이름]"""
from fx_sea import *
IR = ['#22262e', '#3e4652', '#626c78', '#8e98a0', '#c4ccd0']; RU = ['#2c1410', '#54281a', '#844028', '#b0623c', '#d89464']; CO = ['#3c1c0c', '#743814', '#b05c20', '#e08c3c', '#fcc880']; RE = ['#400c14', '#7c1820', '#b82c2c', '#e85444', '#ffa088']; BL = ['#0c1c48', '#183878', '#2c5cb0', '#4c8ce0', '#a0d0ff']; GL = ['#c89020', '#fcd850', '#fff09c', '#ffffff', '#ffffff']; DK = ['#0c0e14', '#161a22', '#242a34', '#363e4a', '#56606c']
PAL = {'ir': IR, 'ru': RU, 'co': CO, 're': RE, 'bl': BL, 'gl': GL, 'dk': DK}; OU = (10, 11, 18)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
def cyl(c, r, h): return lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]) - r, np.abs(q[:, 1] - c[1]) - h)
def bx(c, r, b=.6): return lambda q: np.linalg.norm(np.maximum(np.abs(q - np.array(c, float)) - np.array(r, float) + b, 0), axis=1) - b
def gear(r, th, n, k=.82):
    def f(q): a = np.arctan2(q[:, 1], q[:, 0]); R_ = r * np.where(np.sin(a * n) > 0, 1, k); d = np.hypot(q[:, 0], q[:, 1]); return np.maximum(np.maximum(d - R_, np.abs(q[:, 2]) - th), r * .28 - d) * .7
    return f
def gea(P): S_(34, 34, 17, 17, pitch=.0, yaw=.35); return shot([([(gear(13, 2.2, 9), 'ir', ink((lambda x, y, z: near(np.hypot(x, y), 8.4, 1), 0, None), (lambda x, y, z: x + y > 8, 3, None), (lambda x, y, z: near(np.sin(np.arctan2(y, x) * 2.5), .9, .1) & (np.hypot(x, y) < 8), 1, 'ru')))], O0, rz(P['a']), 24)])
def jnk(P):      # 고철 뭉치: 톱니 · 판 · 관 · 못 · 코일이 엉긴 덩어리 (속은 어둡고 겉이 울퉁불퉁)
    S_(92, 92, 46, 46, pitch=.2); g = np.random.RandomState(5); B = rx(P['a'] * .5) @ rz(P['a']); p = [([(ell((0, 0, 0), (19, 19, 19) if 'n' not in P else (6 + P['n'] * .4,) * 3), 'dk', ink((lambda x, y, z: x > -99, 0, None)))], O0, B, 24)]; N = 44
    for i in range(P.get('n', N)):
        y = 1 - 2 * (i + .5) / N; t = i * 2.39996; r = math.sqrt(1 - y * y); d = V(r * math.cos(t), y, r * math.sin(t)); Q = frame((0, 0, 0), d); o = d * g.uniform(19, 25); k = (i * 3 + i // 7) % 5; m = ('ir', 'ru', 'ir', 'ru', 'co')[k]
        if k == 0: M = Q @ rx(pi / 2 + g.uniform(-.5, .5)); s = [(gear(g.uniform(9, 13), 2, 8), m, ink((lambda x, y, z: near(np.hypot(x, y), 6, .8), 0, None)))]
        elif k == 1: M = Q @ ry(g.uniform(0, 3)) @ rx(g.uniform(-.5, .5)); s = [(bx((0, 0, 0), (g.uniform(8, 13), 1.6, g.uniform(5, 9))), m, ink((lambda x, y, z: near(np.abs(x), 6, .8) & near(np.abs(z), 4, .8), 4, 'ir'), (lambda x, y, z: near(x, 1, .7), 0, None)))]
        elif k == 2: M = Q @ rx(g.uniform(.5, 1.2)); s = [(cap((0, -9, 0), (0, 13, 0), 3), m, ink((lambda x, y, z: y > 12, 0, 'dk'), (lambda x, y, z: near(y, 7, 1), 4, None)))]
        elif k == 3: M = Q @ rz(.4); s = [(bx((0, 0, 0), (5, 5, 5)), m, ink((lambda x, y, z: near(np.abs(x) + np.abs(z), 5, .7), 0, None)))]
        else: M = Q @ rx(pi / 2); s = [(lambda q: np.hypot(np.hypot(q[:, 0], q[:, 1]) - 8, q[:, 2]) - 2.4, m)]
        p.append((s, B @ o, B @ M, 20))
    return shot(p)
def tes(P):      # 테슬라 코일: 구리 감은 기둥 · 도넛 머리
    on = P['on']; S_(120, 76, 60, 66, pitch=.24); F_ = rz(-P.get('f', 0)); p = [([(cyl((0, 3, 0), 11, 3), 'dk', ink((lambda x, y, z: y > 5, 3, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x) * 6), 1, .1), 4, 'ir'))), (cyl((0, 8, 0), 7.4, 3), 'ir'), (cyl((0, 25, 0), 5.2, 16), 'co', ink((lambda x, y, z: np.sin(y * 1.9) > .1, '-1', None), (lambda x, y, z: x > 2, '-1', None))), (tor((0, 46, 0), 8.6, 4.4), 'ir' if not on else 'gl', ink((lambda x, y, z: y > 48, 4 if not on else 3, None), (lambda x, y, z: y < 43.6, 1 if not on else 0, None))), (ell((0, 48, 0), (6, 4, 6)), 'ir' if not on else 'gl'), (cap((0, 50, 0), (0, 57, 0), 1.3, .6), 'co' if not on else 'gl')], V(P.get('f', 0) * 4, P.get('f', 0) * 6, 0), F_, 70)]
    for s in (1, -1): p.append(([(lock([(s * 7, 6, 2), (s * 12, 14, 3), (s * 6, 12, 4)], 1.2, 1.2), 're' if s > 0 else 'bl')], V(P.get('f', 0) * 4, P.get('f', 0) * 6, 0), F_, 30))
    return shot(p)
def trn(P):      # 자기부상 열차: 말굽자석 코를 단 고철 기관차 · 칸 둘 (오른쪽으로 달린다)
    k = P['k']; v = P.get('v'); S_(88, 66, 44, 56 if not v else 44, yaw=.42 if not v else -v * (pi / 2 - .12), pitch=.24 if not v else .72); rv = lambda x, y, z: near(np.sin(x * .85), 1, .1) & near(y, 12, .9)
    if k == 0:
        p = [([(bx((-6, 18, 0), (24, 11, 12), 2.5), 'ir', ink((lambda x, y, z: near(x, -16, .8) | near(x, 2, .8), 0, None), (lambda x, y, z: near(y, 24.6, 1.4), 2, 're'), (rv, 4, None), (lambda x, y, z: (y > 17) & (y < 23) & (np.abs(x + 21) < 4), 1, 'gl'))), (bx((-14, 32, 0), (12, 4, 9), 1.5), 'dk'), (cyl((8, 33, 0), 3.4, 5), 'co', ink((lambda x, y, z: y > 36, 4, None)))], O0, G0, 60)]
        for s in (1, -1): p.append(([(lock([(16, 18, s * 5), (24, 18, s * 10), (34, 18, s * 9.4)], 4.8, 4.4), 're' if s > 0 else 'bl', ink((lambda x, y, z: x > 31, 3, 'ir')))], O0, G0, 60))
        p.append(([(ell((21, 18, 0), (5, 5, 5)), 'gl', ink((lambda x, y, z: np.hypot(y - 18, z) > 3, 0, None)))], O0, G0, 40))
    else:
        p = [([(bx((0, 14, 0), (25, 7, 12), 1.5), 'ru' if k == 1 else 'dk', ink((lambda x, y, z: near(np.abs(x), 16, .8), 0, None), (rv, 4, 'ir'), (lambda x, y, z: y > 20, '+1', None))), (cap((-30, 11, 0), (30, 11, 0), 1.8), 'ir')], O0, G0, 60)]; g = np.random.RandomState(k)
        for i in range(9): c = V(g.uniform(-19, 19), 22 + g.uniform(0, 6), g.uniform(-7, 7)); Q = euler((g.uniform(-1, 1), g.uniform(0, 3), g.uniform(-1, 1))); p.append(([(gear(g.uniform(5, 8), 1.6, 7), ('ir', 'co', 'ru')[i % 3]) if i % 2 else (bx((0, 0, 0), (7, 1.4, 4)), ('ir', 'ru')[i % 4 // 2])], c, Q, 14))
    p.append(([(bx((-2, 4.6, 0), (22, 1.2, 9), .5), 'bl', ink((al, 3, None)))], O0, G0, 50)); return shot(p)
def pol(P):      # 말굽자석 말뚝
    m = 're' if P['n'] else 'bl'; S_(44, 60, 22, 51, pitch=.2, yaw=.25); U = lock([(-9, 44, 0), (-9, 24, 0), (-5, 16, 0), (0, 13.6, 0), (5, 16, 0), (9, 24, 0), (9, 44, 0)], 5, 5); return shot([([(U, m, ink((lambda x, y, z: y > 38, 3, 'ir'), (lambda x, y, z: near(y, 37.6, .8), 0, None), (lambda x, y, z: near(y, 26, 1), 4, None))), (cap((0, 12, 0), (0, 0, 0), 2.6, 1.2), 'dk')], O0, G0, 60), ([(cyl((0, 1.6, 0), 9, 1.6), 'dk', ink((lambda x, y, z: y > 2, 3, None)))], O0, G0, 20)])
def gnd(P):      # 접지봉: 구리 못 · 땅에 깔린 구리판(이 위만 안전 · 넉넉하게)
    S_(60, 72, 30, 52, pitch=.75); q = np.hypot; return shot([([(cyl((0, 1.2, 0), 23, 1.2), 'co', ink((lambda x, y, z: q(x, z) > 20.6, 3, None), (lambda x, y, z: near(q(x, z), 19.4, .8), 0, None), (lambda x, y, z: near(q(x, z), 11, .8), 1, None), (lambda x, y, z: (q(x, z) > 11) & (q(x, z) < 19) & near(np.sin(np.arctan2(z, x) * 5), 0, .16), 1, None), (lambda x, y, z: (q(x, z) < 21) & (np.sin(x * .7 + z * .5) > .82), 3, None))), (cyl((0, 3, 0), 6, 2), 'ir', ink((lambda x, y, z: near(np.sin(np.arctan2(z, x) * 3), 1, .1), 0, None))), (cap((0, 0, 0), (0, 40, 0), 2.6, 2.2), 'co', ink((lambda x, y, z: near(y % 7, 3, 1), 1, None))), (ell((0, 43, 0), (4.8, 4.8, 4.8)), 'gl' if P['on'] else 'ir')], O0, G0, 60)])
SETS = {'jnk': (jnk, [dict(a=i / 4 * TAU) for i in range(4)] + [dict(a=.3, n=k) for k in (9, 20, 32)]), 'tes': (tes, [dict(on=0), dict(on=1), dict(on=0, f=.55), dict(on=0, f=1.45)]), 'trn': (trn, [dict(k=0), dict(k=1), dict(k=2)] + [dict(k=k, v=v) for v in (1, -1) for k in (0, 1, 2)]), 'pol': (pol, [dict(n=1), dict(n=0)]), 'gnd': (gnd, [dict(on=0), dict(on=1)]), 'gea': (gea, [dict(a=i / 4 * TAU / 9) for i in range(4)])}
if __name__ == '__main__': run(SETS, 'fxlode', 'ld')
