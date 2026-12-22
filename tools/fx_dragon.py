"""해룡이 부리는 것들 (render/dragonbossfx.js · 2026-12-22): 하늘을 나는 온몸 fly · 땅을 뚫고 도는 몸 고리 hump · 꼬리 tail · 물로 된 용머리 head · 여의주 orb
python3 tools/fx_dragon.py [보기.png 이름]"""
from fx_sea import *
from boss_dragon import PAL
OUTD = (8, 9, 20)
def bodyf(rows, side=1, n=30, sc=2.0, m='sk', b='bl'):
    F = loft(rows, n); return (F, m, lm(F, (lambda t_, v, x, y, z: (v * side > -.28) & (np.sin(t_ * n * sc) * np.cos(v * 7 + np.floor(t_ * n * sc / pi) * 1.6) > .55), '-1', None), (lambda t_, v, x, y, z: v * side > .74, '-1', None), (lambda t_, v, x, y, z: v * side < -.30, '+1', b), (lambda t_, v, x, y, z: (v * side < -.30) & (np.sin(t_ * n * 2.5) > .62), 0, b), (lambda t_, v, x, y, z: near(v * side + .30, 0, .07), 0, m)))
def finsf(Q, h, w=2.4, m='fn', t=0.):
    o = []
    for i in range(1, len(Q) - 1):
        a = V(*Q[i], 0); d = V(*Q[i + 1], 0) - V(*Q[i - 1], 0); d /= np.linalg.norm(d); nn = V(-d[1], d[0], 0) * (1 if d[0] < 0 else -1) * -1; nn = nn if nn[1] > 0 or abs(d[0]) < .3 else -nn; hh = h * (1.0 if i % 2 else .72)
        o.append((lock([a - nn * 1.5, a + nn * hh * .55 - d * 1.4, a + nn * hh - d * (4.6 + 1.5 * sin(t + i))], w, .3), m, ink((lambda x, y, z, i=i: np.sin(x * 1.1 + y * .9 + i) > .6, '-1', None))))
    return o
def dhead(p, H, HB, t, jo, m='sk', b='bl', fn='fn', co='co', K=1.0, glow=.6):      # 머리 하나 (boss_dragon과 같은 생김새)
    q = []; G = G0
    q.append(([(lock([(-1, 3.6 - i * 2.0, 0), (-6.6 - i % 2, 6 - i * 3.2, 0), (-11.4 + i * .6, 9.6 - i * 4.4 + sin(t + i * .8) * 1.4, 0), (-16.4 + i * 1.7 + (i % 2) * 2, 9.4 - i * 5.0 + sin(t + i * .8 - .7) * 2.6, 0)], 3.2, .3), fn, ink((lambda x, y, z, i=i: near(np.sin(x * .7 + y * 1.3 + i), 1, .25), '-1', None))) for i in range(6)], V(0, 0, 2), G, 34))
    for zz, dk in ((-4, 1), (2.6, 0)):
        gk = [(lambda x, y, z: z < 90, '-2' if dk else '+0', None)]; q.append(([(lock([(.4, 5.4, 0), (-3.8, 10.0, 0), (-5.0, 14.4, 0), (-11.0, 18, 0)], 1.9, .6), co, ink(*gk)), (lock([(-4.5, 10.6, 0), (-9.4, 11.6, 0), (-13, 10.0, 0)], 1.4, .5), co, ink(*gk)), (lock([(-4.6, 13.6, 0), (-1.4, 17.0, 0), (-3.0, 20.6, 0)], 1.4, .5), co, ink(*gk))], V(dk * 3.4, dk * .6, zz), G, 34))
    J = rz(.34 - jo * .62); q.append(([(puffy([(1, 1), (4, -5 * min(1, jo + .3)), (12 - jo * 2, -6 * jo), (16, 2 - jo), (8, 3)], 2.4, 3), 'mo', ink((lambda x, y, z: x < 8, 1, 'gl'), (lambda x, y, z: x < 5, 2, 'gl')))], O0, G, 32))
    q.append(([(puffy([(-2.4, -.6), (.6, -6.4), (6.4, -10.4), (13.8, -10.6), (17.4, -8.0), (16.2, -6.0), (9.4, -6.4), (4.4, -3.4)], 3.4, 3), b, ink((lambda x, y, z: near(np.sin(x * 1.1), 1, .12), '-1', None))), *[(cone((x, -6.6, 2.4), (x + .7, -6.6 + h, 2.6), 1.15, .25), co, ink((al, 4, None))) for x, h in ((15, 3.4), (11.2, 2.4))], *[(lock([(1.4 + i * 3.4, -5.4 - i * 1.7, 1), (.6 + i * 3.0, -9.6 - i * 1.7, 1), (-3.6 + i * 3.4, -12.4 - i * 1.0, 1)], 1.9, .3), fn) for i in range(3)]], O0, J, 36))
    hd = [(-4.6, -2.6), (-5.4, 3.4), (-1.6, 7.6), (4, 9.4), (7.6, 7.4), (12.4, 5.4), (15.6, 7.8), (19.6, 7.4), (21.4, 4.0), (20.4, .8), (15.4, .2), (9.4, 1.2), (4.4, -1.4), (0, -3.6)]
    q.append(([(puffy(hd, 5, 5), m, ink((lambda x, y, z: (y < 2.4) & (x > 6.6), 2, b), (lambda x, y, z: near(y - 2.6, 0, .5) & (x > 6.6), 0, None), (lambda x, y, z: np.hypot(x - 18.6, y - 5.0) < 1.1, 0, None), (lambda x, y, z: near(y + .55 * x - 7.4, 0, .6) & (x < 5) & (x > -1), '-2', None))), *[(cone((x, 1.4, 3.2), (x - .5, 1.4 - h, 3.4), 1.25, .25), co, ink((al, 4, None))) for x, h in ((18.6, 4.6), (14.4, 2.8), (11, 2.2))]], O0, G, 38))
    q.append(([(lock([(19.4, 4.4, 5), (22, 1.6, 5), (14, -4, 5), (2, -6 + sin(t) * 2, 5), (-10, -4 + sin(t - .8) * 3, 5)], 1.0, .5), co, ink((al, 3, None))), (lock([(17.6, 7.6, 3), (16, 12, 3), (6, 13 + sin(t + 1) * 2, 3), (-6, 12 + sin(t) * 3, 3)], .95, .5), co, ink((al, 2, None)))], O0, G, 54))
    p += [(S_, H + HB @ pos, HB @ rot, rad) for S_, pos, rot, rad in grow(q, K)]
def eye(H, HB, K=1.): return (H + HB @ V(5.6 * K, 4.9 * K, 6), [(0, 0, '#ffffff'), (1, 0, '#3cd0d0'), (-1, 0, '#a4fff0'), (0, -1, '#08101c'), (1, -1, '#08101c'), (-1, -1, '#08101c')])
# ── 온몸으로 난다: 물결치는 긴 몸 (오른쪽으로)
def fly(P):
    setup(250, 96, 125, 48, PAL, outline=OUTD, yaw=0, pitch=0, rim=('sk', 'fn'), z=.86); t = P['t']; p = []; wy = lambda x: 13 * sin(x * .045 + t) * (1 - .45 * max(0, x) / 110)
    X = np.linspace(-128, 92, 15); rows = []
    for i, x in enumerate(X): u = i / 14; r = 1.6 + 6.0 * sin(min(1, u * 1.5) * pi / 2); rows.append((float(x), float(wy(x)), 0, r, r * .9))
    dy = lambda x: (wy(x + 1) - wy(x - 1)) / 2
    p.append((finsf([(r[0] - 0 + 0, r[1] + r[3] * .8) for r in rows[1:]], 9.5, 2.8, t=t), V(0, 0, -1.5), G0, 150)); p.append(([bodyf(rows, 1, 40, 2.4)], O0, G0, 150))
    tx, ty = rows[0][:2]; a = np.arctan(dy(tx)); p.append(([(lock([(0, 0, 0), (-5, 2 + (i - 1) * 4, 0), (-14 + 3 * abs(i - 1), (i - 1) * 9 + 1, 0)], 2.6, .3), 'fn', ink((lambda x, y, z: np.sin(x * 1.3 - y) > .5, '-1', None))) for i in range(3)], V(tx, ty, 1), rz(a), 26))
    for u, k in ((.45, 0), (.74, 1)):      # 앞발 · 뒷발: 뒤로 젖힌 발톱
        x = -128 + 220 * u; y = wy(x) - 5; p.append(([(lock([(0, 0, 0), (-3, -7, 1), (-9, -9 + sin(t + k) * 1.5, 1)], 2.8, 1.8), 'sk'), *[(cone((-9, -9 + sin(t + k) * 1.5, 1), (-14 + j * 1.4, -12 - j * 1.6 + sin(t + k) * 1.5, 1 + j), 1.2, .3), 'co', ink((al, 4, None))) for j in range(3)]], V(x, y, 5), G0, 24))
    H = V(98, wy(96) + 1, 2); HB = rz(np.arctan(dy(94)) * .8); dhead(p, H, HB, t, P['jo'], K=1.1); return shot(p, [eye(H, HB, 1.1)])
FLY = [dict(t=-i * TAU / 6, jo=.5 + .35 * (i % 2)) for i in range(6)]
# ── 땅을 뚫고 도는 몸 고리: 솟고(0~2) · 꿈틀(3~4) · 가라앉는다(5)
def hump(P):
    setup(72, 64, 36, 54, {**PAL, 'fo': FO}, outline=OUTD, yaw=0, pitch=0, rim=('sk', 'fn'), z=.9); h, t = P['h'], P['t']; p = []; c = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -q[:, 1]), *x[1:]) for x in S_]
    r = 7.6; R1 = [(-17, -10, 0, r, r * .9), (-17 + .4 * sin(t), h * .32, 0, r, r * .9), (-10, h * .78, 0, r, r * .9), (0, h, 0, r + .4, r * .9), (10, h * .78, 0, r, r * .9), (17 + .4 * sin(t), h * .32, 0, r, r * .9), (17, -10, 0, r, r * .9)]
    p.append((c(finsf([(-24, h * .2), (-22, h * .55), (-14, h * .98), (-6, h * 1.05 + 7), (4, h * 1.05 + 7), (13, h * .98 + 3), (21, h * .6), (24, h * .2)], 9, 2.8, t=t)), V(0, 0, -1), G0, 60)); p.append((c([bodyf(R1, 1, 28, 2.6 + 0 * t)]), O0, G0, 60))
    g = np.random.RandomState(int(t * 7) + 3); p.append((c([(ell((sx * 17 + g.uniform(-9, 9), 0, g.uniform(4, 9)), (3.4, 2.4, 2.6)), 'fo', ink((al, 2, None))) for sx in (-1, 1) for _ in range(4)]), O0, G0, 60)); return shot(p)
HUMP = [dict(h=4, t=0), dict(h=16, t=1), dict(h=27, t=2), dict(h=24, t=3.4), dict(h=25.5, t=5), dict(h=11, t=6)]
# ── 꼬리: 솟구쳐 휘었다 → 옆으로 후려친다 (오른쪽)
def tail(P):
    setup(164, 124, 52, 104, {**PAL, 'fo': FO}, outline=OUTD, yaw=0, pitch=0, rim=('sk', 'fn'), z=.95); p = []; c = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -q[:, 1]), *x[1:]) for x in S_]; Q = P['q']
    rr = [7.6, 7.4, 6.6, 5.4, 4.0, 2.4]; rows = [(0, -10, 0, 7.8, 7)] + [(x, y, 0, r, r * .9) for (x, y), r in zip(Q, rr)]; F_ = []
    for i in range(1, len(rows) - 1): x, y = rows[i][:2]; F_.append((x - 4, y + 4))
    p.append((c(finsf(F_ + [rows[-1][:2]], 8, 2.6)), V(0, 0, -1), G0, 130)); p.append((c([bodyf(rows, 1, 30, 2.6)]), O0, G0, 130))
    x, y = Q[-1]; dx, dy = x - Q[-2][0], y - Q[-2][1]; a = np.arctan2(dy, dx); p.append((c([]) or [(lock([(0, 0, 0), (6, (i - 1.5) * 4.6, 0), (17 - 2 * abs(i - 1.5), (i - 1.5) * 8, 0)], 3.4, .4), 'fn', ink((lambda x_, y_, z: np.sin(x_ * 1.2 - y_) > .45, '-1', None), (lambda x_, y_, z: x_ > 13, '+1', None))) for i in range(4)], V(x, y, 1), rz(a), 34))
    g = np.random.RandomState(P['s']); p.append((c([(ell((g.uniform(-13, 13), 0, g.uniform(3, 9)), (3.8, 3, 3)), 'fo', ink((al, 2, None))) for _ in range(8)]), O0, G0, 40)); return shot(p)
TAIL = [dict(q=[(0, 3), (0, 6), (-1, 9), (-1, 12), (0, 15)], s=0), dict(q=[(0, 12), (-2, 26), (-4, 40), (-3, 52), (0, 62)], s=1), dict(q=[(-1, 14), (-6, 30), (-13, 45), (-17, 58), (-15, 70)], s=2), dict(q=[(-2, 14), (-9, 29), (-19, 41), (-28, 51), (-29, 62)], s=3), dict(q=[(3, 16), (13, 30), (31, 38), (52, 36), (72, 24)], s=4), dict(q=[(7, 14), (24, 19), (46, 13), (66, 7), (88, 5)], s=5), dict(q=[(8, 11), (26, 13), (47, 8), (67, 9), (87, 5)], s=6), dict(q=[(2, 6), (10, 8), (24, 4), (38, 3), (50, 0)], s=7)]
# ── 물로 된 용머리: 땅에서 솟아 → 오른쪽으로 달려들어 문다 → 무너진다
def head(P):
    setup(110, 84, 40, 72, {'sk': WA, 'bl': ['#1e5c84', '#3c94b0', '#7cc8d4', '#c8ecec', '#ffffff'], 'fn': FO, 'co': FO, 'gl': ['#4cd4e8', '#b4fcff', '#ffffff', '#ffffff', '#ffffff'], 'mo': ['#040c1c', '#0a1830', '#12345a', '#1e5c84', '#3c94b0'], 'fo': FO}, outline=OUTD, yaw=0, pitch=0, rim=('sk',), z=.95); hx, hy, ha, jo = P['h']; p = []; c = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -q[:, 1]), *x[1:]) for x in S_]; t = P['t']
    p.append((c([bodyf([(0, -10, 0, 9, 8), (1, 3, 0, 8.6, 8), ((hx) * .3 - 2, hy * .5, 0, 7.6, 7), (hx * .62 - 2, hy * .86, 0, 6.6, 6), (hx - 1.6, hy - .6, 0, 5.6, 5.4)], 1, 26, 1.4)]), O0, G0, 90)); H = V(hx, hy, 0); HB = rz(ha); q = []; dhead(q, H, HB, t, jo, K=1.0); p += [(c([(lambda v, f=x[0], T=rot, o=pos: f(v), *x[1:]) for x in S_]) if 0 else [(lambda v, f=x[0], T=rot, o=pos: np.maximum(f(v), -(o + v @ T.T)[:, 1]), *x[1:]) for x in S_], pos, rot, rad) for S_, pos, rot, rad in q]
    g = np.random.RandomState(int(t * 9)); p.append((c([(ell((g.uniform(-15, 15), 0, g.uniform(3, 9)), (4, 3, 3)), 'fo', ink((al, 2, None))) for _ in range(9)] + [(ell((g.uniform(-6, hx + 14), g.uniform(2, hy + 6), 6), (1.4, 1.7, 1.4)), 'fo', ink((al, 3, None))) for _ in range(6)]), O0, G0, 90)); return shot(p, [(H + HB @ V(5.6, 4.9, 6), [(0, 0, '#ffffff'), (1, 0, '#ffffff'), (0, -1, '#040c1c'), (1, -1, '#040c1c')])] if hy > 8 else [])
HEAD = [dict(h=(2, 8, 1.1, .3), t=0), dict(h=(0, 30, .7, .8), t=1), dict(h=(-3, 34, .5, 1.3), t=2), dict(h=(26, 24, -.2, 1.2), t=3), dict(h=(34, 14, -.4, .05), t=4), dict(h=(28, 4, -.5, .3), t=5)]
def orb(P):
    setup(44, 44, 22, 38, {'gl': ['#1c6cb0', '#3cb0e8', '#9cecff', '#e8ffff', '#ffffff'], 'fn': PAL['fn'], 'co': PAL['co']}, outline=OUTD, yaw=0, pitch=0, rim=('gl',), z=1.0); t = P['t']; p = [([(ell((0, 15, 0), (8, 8, 8)), 'gl', ink((lambda x, y, z: np.sin(np.arctan2(y - 15, x) * 2 + np.hypot(x, y - 15) * .9 - t) > .5, '+1', None), (lambda x, y, z: np.hypot(x + 3, y - 18) < 2, 4, None)))], O0, G0, 20)]
    p.append(([(lock([(cos(a) * 9, 15 + sin(a) * 9, 0), (cos(a + .5) * 13, 15 + sin(a + .5) * 13, 0), (cos(a + 1.1) * 15.5, 15 + sin(a + 1.1) * 15.5, 0)], 2.4, .3), 'fn', ink((lambda x, y, z: np.hypot(x, y - 15) > 12.4, '+1', None))) for a in [t + i * TAU / 4 for i in range(4)]], V(0, 0, -3), G0, 30)); return shot(p)
ORB = [dict(t=i * TAU / 16) for i in range(4)]
SETD = dict(fly=(fly, FLY), hump=(hump, HUMP), tail=(tail, TAIL), head=(head, HEAD), orb=(orb, ORB))
if __name__ == '__main__': run(SETD, 'fxdrg', 'fd')
