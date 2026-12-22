"""75~100층 새 보스 기본 모습 시안 (2026-12-22 사용자 · 아직 게임에 안 들어감): python3 tools/boss_deep.py 75|80|85|90|95|100 출력.png
75 해룡 · 80 바다의 왕 (70층대 바다 신전) / 85 채찍꾼 · 90 파라오 (80층대 사막) / 95 별자리 궁수 · 100 일식의 군주 (90층대 우주)"""
import sys
from boss_moves import *
from boss_sky import loft, lm, feather, ang, seg_, poly2, puffy
al = lambda x, y, z: x > -999
al5 = lambda t, v, x, y, z: x > -999
G0 = np.eye(3); O0 = V(0, 0, 0)
def many(S): return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)
def mv(c, f): c = np.array(c, float); return lambda p: f(p - c)
def star(x, y, th=.972): return ((np.sin(np.floor(x * .8) * 12.9898 + np.floor(y * .8) * 78.233) * 43758.5453) % 1) > th
def cape(p, R, P, m, w0, w1, h, back=-4, ph=0., rules=(), sway=0., n=8, rag=3.4, th=.7, top=13.5):
    rows = []
    for j in range(6):
        t = j / 5; row = []
        for i in range(n): u = i / (n - 1) * 2 - 1; row.append(V(u * (w0 + (w1 - w0) * t) + sway * t * t, top - h * t + ((rag if i % 2 else -rag * .5) if j == 5 else 0), back - 3 * t - abs(sway) * .2 * t + sin(ph + t * 4 + u * 2.6) * 1.8 * t))
        rows.append(row)
    p.append(([(cloth(rows, th), m, ink(*rules, ))], R.T(O0), R.G @ ry(P['twist'] * .8), 60))
def limbs(p, R, m, r=(2.6, 2.1), leg=(3.0, 2.3), lm_=None, arm=True, hand='sk', rules=(), foot=2.4):
    for k, sx in (('l', -1), ('r', 1)):
        if arm:
            s, e, h = R.arm[k]; p.append(([(cap(O0, (0, np.linalg.norm(e - s), 0), r[0], r[1]), m, ink(*rules))], s, frame(s, e, R.front), 14)); p.append(([(cap(O0, (0, np.linalg.norm(h - e), 0), r[1], r[1] * .85), m, ink(*rules))], e, frame(e, h, R.front), 14)); p.append(([(ell((0, 1.2, 0), (1.9, 2.2, 1.9)), hand)], h, frame(e, h, R.front), 6))
        if leg:
            a, kn, f, FR = R.leg[k]; M_ = lm_ or m; kf = R.G @ V(0, 0, 1); p.append(([(cap(O0, (0, np.linalg.norm(kn - a), 0), leg[0], leg[1]), M_)], a, frame(a, kn, kf), 14)); p.append(([(cap(O0, (0, np.linalg.norm(f - kn), 0), leg[1], leg[1] * .8), M_)], kn, frame(kn, f, kf), 14)); p.append(([(box((0, -.6, 1.4), (foot * .8, 1.3, foot * 1.5), .5), M_, ink((al, 1, None)))], f, FR, 7))
def rod(p, h, d, a, b, r, m, extra=(), front=(0, 0, 1), rules=(), rad=44): p.append(([(cap((0, a, 0), (0, b, 0), r, r), m, ink(*rules)), *extra], h, frame(O0, V(*d), front), rad))

def b75():
    setup(120, 96, 62, 84, {'sk': ['#0e2230', '#173b4a', '#235a66', '#357e84', '#5faea4'], 'bl': ['#6a5c50', '#a08a6c', '#ccb88e', '#ece0ba'], 'fn': ['#4a1e3a', '#7c2f4c', '#b44c58', '#e08468'], 'co': ['#8a6a4a', '#c49c62', '#ecd092', '#fff4cc'], 'gl': ['#2a9c94', '#54e0c4', '#bafff0', '#ffffff']}, outline=(8, 14, 22), yaw=0, pitch=0, rim=(), z=.72)
    p = []; g = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -q[:, 1] + .0), *x[1:]) for x in S_]
    def body(rows, side=1, n=28):
        F = loft(rows, n); return (F, 'sk', lm(F, (al5, 2, None), (lambda t, v, x, y, z: v * side > .35, 3, None), (lambda t, v, x, y, z: v * side > .72, 1, None), (lambda t, v, x, y, z: (v * side > -.3) & (np.sin(t * n * 2.1 + np.abs(v) * 2.5) > .55), 1, None), (lambda t, v, x, y, z: v * side < -.36, 2, 'bl'), (lambda t, v, x, y, z: (v * side < -.36) & (np.sin(t * n * 2.6) > .5), 1, 'bl'), (lambda t, v, x, y, z: near(v * side + .36, 0, .09), 0, None)))
    def crest(Q, h, side=1):
        o = []
        for i in range(1, len(Q) - 1):
            a = V(*Q[i], 0); d = V(*Q[i + 1], 0) - V(*Q[i - 1], 0); d /= np.linalg.norm(d); nn = V(-d[1], d[0], 0) * side; o.append((lock([(*a[:2], 0), a * V(1, 1, 0) + nn * h[0] - d * 1.2, a * V(1, 1, 0) + nn * h[1] - d * 4], 1.5, .25), 'fn', ink((al, 1 + i % 2, None), )))
        return o
    # 꼬리 · 가운데 고리 (땅에서 솟았다 다시 들어간다)
    p.append((g([body([(-34, -5, 0, 2.6, 2.4), (-36.5, 4, 0, 2.2, 2), (-34.5, 10, 0, 1.6, 1.4), (-30, 13.6, 0, .9, .8)], -1, 14), *[(lock([(-31.5, 12.6, 0), (-28 + 1.2 * i, 15 + i * 2.2 - 2.4, 0), (-23.5 + .4 * i - 1.4 * abs(i - 1), 15.5 + i * 4 - 5, 0)], 1.6, .3), 'fn', ink((al, 1 + i, None))) for i in range(3)]]), O0, G0, 60))
    mid = [(-25, -6), (-24, 3), (-18.5, 10.6), (-11, 11.6), (-4.6, 5), (-3, -5)]
    p.append((g(crest([(-24.8, 6.4), (-23, 10.8), (-19.4, 14.4), (-14.6, 16), (-9.6, 15), (-5.4, 11.4), (-2, 6)], (1.6, 5.4)) + [body([(x, y, 0, 4.6, 4.2) for x, y in mid], 1, 24)]), O0, G0, 60))
    # 목: 뒤로 젖혔다 앞으로 내민 S
    nk = [(10, -6, 0, 6.0, 5.4), (13, 4, 0, 5.8, 5.2), (10, 14, 0, 5.4, 4.8), (3.6, 22, 0, 4.8, 4.3), (2.6, 30, 0, 4.2, 3.8), (8, 36, 0, 3.8, 3.5), (13, 37.4, 0, 3.6, 3.4)]
    p.append((g(crest([(8.4, 0), (7.8, 5), (5.4, 11), (.8, 16.4), (-1.8, 22.8), (-1.8, 30), (1.4, 36.6), (6, 40)], (1.8, 6.4)) + [body(nk, 1, 30)]), O0, G0, 66))
    # 갈기 · 머리 · 산호 뿔 · 긴 수염
    H = V(12.5, 36.4, 0); K = 1.26; big = lambda S_: [(lambda q, f=t[0]: f(q / K) * K, t[1], lambda q, tn, mi, g=t[2]: g(q / K, tn, mi)) for t in S_]; M = [(lock([(-1, 1 - i * 1.6, 1.5), (-6 - (i % 2), 1.6 - i * 2.4, 1.5), (-10.5 + i * .9, 5 - i * 3.4, 1.2)], 1.9, .3), 'fn', ink((al, 1 + (i + 1) % 2 + (i == 0), None))) for i in range(5)]
    p.append((big(M), H, G0, 30))
    for zz, dk in ((-2, 1), (2.2, 0)): p.append((big([(lock([(-.6, 3, 0), (-3.4, 7.4, 0), (-3.0, 11, 0), (-6.6, 14.6, 0)], 1.35, .5), 'co', ink((al, 2 - dk, None))), (lock([(-3.2, 8, 0), (-7.4, 9.4, 0), (-9.6, 8.6, 0)], 1.0, .4), 'co', ink((al, 1, None))), (lock([(-3.1, 10.4, 0), (.2, 13.0, 0), (.6, 15.6, 0)], 1.0, .4), 'co', ink((al, 2 - dk, None)))]), H + V(dk * 2.6, dk * .4, zz), G0, 30))
    p.append((big([(puffy([(1, -1), (3, -4.4), (9, -6.6), (15.4, -6.4), (16.4, -4.4), (9, -2.2)], 3, 3), 'bl', ink((al, 2, None), (lambda x, y, z: y < -5, 1, None))), (puffy([(3, -2.6), (8, -3.6), (13, -5.0), (12, -2.6), (6, -.6)], 2.4, 2), 'fn', ink((al, 1, None)))]), H, G0, 30))
    hd = [(-3.6, -2.6), (-4, 2), (-.6, 4.6), (3.6, 6.0), (6.8, 4.0), (10.4, 2.8), (13.4, 4.8), (16.6, 4.4), (17.6, 1.4), (16.4, -1.8), (9.6, -1.4), (4, -1.6)]
    p.append((big([(puffy(hd, 4, 4), 'sk', ink((al, 2, None), (lambda x, y, z: y > 2.6 - .0 * x, 3, None), (lambda x, y, z: (y < .6) & (x > 5), 2, 'bl'), (lambda x, y, z: (y < -.9) & (x > 6) & (np.sin(x * 2.3) > .0), 3, 'bl'), (lambda x, y, z: np.hypot(x - 15.4, y - 2.8) < .8, 0, None)))]), H, G0, 32))
    p.append((big([(lock([(15.6, .6, 3), (19.6, -2, 3), (20, -8, 3), (16.4, -13, 3), (18.4, -18, 3)], .75, .4), 'co', ink((al, 2, None))), (lock([(8, -5.6, 3), (6.4, -10, 3), (9, -14, 3)], 1.5, .3), 'fn', ink((al, 2, None)))]), H, G0, 40))
    im, pt = L.down(*L.march(p)); stamp(im, pt, {0}, H + V(6.6, 3.2, 6), [(0, 0, '#ffffff'), (1, 0, '#54e0c4'), (-1, 0, '#54e0c4'), (-1, -1, '#081018'), (0, -1, '#081018'), (1, -1, '#081018'), (2, 0, '#081018')], True); return im

def b80():
    setup(110, 104, 54, 90, {'sk': ['#1c3444', '#2f5464', '#4c7c88', '#76a8a8', '#a8d0c4'], 'br': ['#4a3420', '#7c5a2c', '#b48a40', '#e4c06a', '#fff0b0'], 'cp': ['#0c2038', '#14385a', '#1f5a80', '#3f8cac', '#9cd8dc'], 'hr': ['#5c7c84', '#94b4b4', '#c8e0d8', '#f4fff8'], 'co': ['#6c2438', '#a84050', '#dc7464', '#f8b48c'], 'gl': ['#1c8cb0', '#4cd4e8', '#b4fcff', '#ffffff']}, outline=(8, 12, 24), yaw=.62, pitch=.14, rim=(), z=.80)
    D = dict(hip=20, hw=4.4, sh=(10.8, 14.6), neck=16.4, arm=(9, 9), leg=(9.6, 9.4), ank=2); P = {**STAND, 'pel': (0, -1, 0), 'lean': .10, 'hl': (-14, 2, 7), 'hr': (15, 9, 9), 'fl': (-6.4, 0, -3), 'fr': (6.4, 0, 5), 'head': (.02, -.16, 0)}; R = Rig(D, P); p = []
    cape(p, R, P, 'cp', 9, 16, 34, back=-5.4, ph=1, sway=-7, top=16, rules=((al, 1, None), (lambda x, y, z: np.sin(x * .8 + y * .22) > .35, 2, None), (lambda x, y, z: y < -11 + 2 * np.sin(x * .7), 3, None), (lambda x, y, z: y < -14.4 + 2 * np.sin(x * .7), 4, None)))
    limbs(p, R, 'sk', (3.7, 3.0), (4.2, 3.4), lm_='br', foot=3)
    p.append(([(ell((0, 11.4, 0), (10.4, 6.8, 6.2)), 'sk', ink((al, 2, None), (lambda x, y, z: (z > 0) & near(x, 0, .5), 1, None), (lambda x, y, z: (z > 0) & near(y - 8.6 + .06 * x * x * .5, 0, .5), 1, None), (lambda x, y, z: y > 14, 3, None))), (ell((0, 4.4, 0), (7.4, 6.4, 5.2)), 'sk', ink((al, 2, None), (lambda x, y, z: (z > 0) & (near(x, 0, .45) | near(y, 5.4, .45) | near(y, 2.4, .45)) & (np.abs(x) < 3.6), 1, None))), (lock([(-9, 15.4, 2), (-2, 11.4, 6), (5, 5.6, 6), (8, 1.4, 3)], 1.7, 1.7), 'br', ink((al, 2, None), (lambda x, y, z: np.sin(x * 1.5 - y) > .4, 1, None)))], R.T(O0), R.B, 24))
    p.append(([(skirt(11, 6.6, 9.4, (0, 0), 0, 6, 2.2), 'cp', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .3, 1, None), (lambda x, y, z: y < -8.4, 3, None))), (tor((0, .2, 0), 6.6, 1.6), 'br', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 8) > .5, 3, None))), (ell((0, .2, 6.2), (2.2, 2.2, 1.4)), 'gl', ink((al, 1, None), (lambda x, y, z: np.hypot(x, y - .6) < 1, 2, None)))], R.T((0, 0, 0)), R.G, 22))
    for sx in (-1, 1): p.append(([(ell((0, 0, 0), (5.0, 3.8, 5.0)), 'br', ink((al, 2, None), (lambda x, y, z: near(np.sin(np.hypot(x, z) * 1.5), .9, .25), 1, None), (lambda x, y, z: y > 2, 3, None))), *[(lock([(sx * (1.5 + i), 1.6, -1 + i), (sx * (4 + i * 1.6), 4.8 - i, -1.4 + i), (sx * (4.4 + i * 2.2), 8.4 - i * 2.2, -2 + i)], 1.2, .4), 'co', ink((al, 1 + i % 2, None))) for i in range(3)]], R.T((sx * 10.8, 15.8, 0)), R.B, 14))
    Hd = [(ell((0, 5.2, 0), (4.9, 5.4, 5.0)), 'sk', ink((al, 2, None), (lambda x, y, z: (z > 1) & near(y - 5.0, 0, 1.3) & (np.abs(x) > .7), 0, None), (lambda x, y, z: (z > 1) & near(x, 0, .8) & (y < 6), 3, None)))]
    Hd += [(lock([(q * 1.9, 3.2, 3.4), (q * 2.6, -1.8, 5.2), (q * 2.2 + (.8 if q % 2 else -.6), -7.4 + abs(q) * 2.4, 5.0), (q * 1.6 + 1.2, -11.5 + abs(q) * 3.4, 5.6)], 2.0, .4), 'hr', ink((al, 2 - abs(q) % 2, None), (lambda x, y, z, q=q: np.sin(x * 2 + y * .5) > .8, 1, None))) for q in (-2, -1, 0, 1, 2)]
    Hd += [(lock([(sx * 3.8, 8, -1), (sx * 6.2, 3, -2), (sx * 6.4, -3, -2.4), (sx * 8, -7, -3)], 2.4, .5), 'hr', ink((al, 1, None), (lambda x, y, z: np.sin(x * 1.8) > .3, 2, None))) for sx in (-1, 1)] + [(lock([(-2.8, 2.9, 4.6), (0, 3.4, 5.4), (2.8, 2.9, 4.6)], 1.2, 1.2), 'hr', ink((al, 3, None)))]
    Hd += [(tor((0, 9.0, 0), 4.8, 1.3), 'br', ink((al, 3, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 7) > .5, 2, None)))] + [(lock([(sin(a) * 4.6, 9.4, cos(a) * 4.6), (sin(a) * 5.4, 12.6, cos(a) * 5), (sin(a) * 5.0 + (.8 if i % 2 else -.8), 15.6 + (2.2 if i % 2 == 0 else 0), cos(a) * 4.8)], 1.25, .4), 'br' if i % 2 == 0 else 'co', ink((al, 3 if i % 2 == 0 else 2, None))) for i, a in enumerate(np.linspace(-2.2, 2.2, 7))]
    p.append((Hd, R.neck, R.HR, 24))
    T_ = [(box((0, 25, 0), (5.6, 1.1, 1.1), .3), 'br', ink((al, 3, None)))] + [(lock([(x, 25, 0), (x * 1.12, 31, 0), (x * .96, 36 + (2.6 if not x else 0), 0)], 1.35, .25), 'br' if x else 'gl', ink((al, 3 if x else 2, None))) for x in (-5, 0, 5)] + [(lock([(x, 32.4, 0), (x * 1.0 + 1.8 * (1 if x >= 0 else -1), 30.4, 0)], .9, .3), 'br', ink((al, 2, None))) for x in (-5, 5)] + [(gem((0, 22.4, 0), 2.2, 2.6), 'gl', ink((al, 1, None)))]
    rod(p, R.arm['r'][2], (.05, 1, .04), -27.5, 25, .8, 'br', T_, rules=((al, 2, None), (lambda x, y, z: np.sin(y * 1.1) > .86, 1, None)))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, R.H((sx * 1.9, 5.0, 5)), [(0, 0, '#ffffff'), (sx, 0, '#4cd4e8')], True)
    return im

def b85():
    setup(120, 96, 56, 82, {'cl': ['#2a1a20', '#46282a', '#6c3e34', '#96603f', '#c08a56'], 'dk': ['#120e16', '#201a24', '#322a36', '#4a4048'], 'wr': ['#6a5444', '#9c8264', '#ccb48a', '#eedcb0'], 'br': ['#5c3a1c', '#94642a', '#d0983c', '#f8d470'], 'wh': ['#38141c', '#661e26', '#9c3230', '#d05c3c'], 'gl': ['#c8581c', '#ff9a2c', '#ffdc74', '#fffbe0']}, outline=(12, 8, 14), yaw=.72, pitch=.14, rim=(), z=.84)
    D = dict(hip=18, hw=3.2, sh=(6.8, 12.4), neck=14.0, arm=(8, 8), leg=(9, 9), ank=1.8); P = {**STAND, 'pel': (0, -2.6, 0), 'lean': .22, 'twist': -.25, 'hl': (-9.5, 4, 5), 'hr': (13, 13, 3), 'fl': (-6.4, 0, -6), 'fr': (5.4, 0, 6.4), 'head': (-.12, .05, 0)}; R = Rig(D, P); p = []
    # 뒤로 길게 날리는 해진 목도리 두 자락
    for i, (a, b, c, d) in enumerate((((-1, 14, -3), (-9, 17, -8), (-18, 14, -13), (-27, 18, -17)), ((-1, 12.6, -3), (-8, 11, -8), (-15, 7, -12), (-23, 8.6, -15)))): F = loft([(*a, 2.4, 1.2), (*b, 3.0, 1), (*c, 2.6, .8), (*d, .6, .5)], 14); p.append(([(F, 'wh', lm(F, (al5, 2 - i, None), (lambda t, v, x, y, z: v > .3, 3 - i, None), (lambda t, v, x, y, z: np.sin(t * 22) > .8, 1 - i, None)))], R.T(O0), R.G, 44))
    limbs(p, R, 'wr', (2.2, 1.9), (2.9, 2.1), lm_='dk', hand='dk', rules=((al, 2, None), (lambda x, y, z: np.sin(y * 2.2 + x) > .45, 1, None)), foot=2.2)
    for k in 'lr': a, kn, f, _ = R.leg[k]; p.append(([(cap((0, 1.6, 0), (0, 8, 0), 2.6, 2.3), 'wr', ink((al, 2, None), (lambda x, y, z: np.sin(y * 2.2 + x) > .4, 1, None)))], kn, frame(kn, f), 12))
    p.append(([(ell((0, 8.8, 0), (6.4, 6.0, 4.6)), 'dk', ink((al, 2, None), (lambda x, y, z: near(x + y * .7 - 6, 0, 1.0) & (z > 0), 2, 'br'), (lambda x, y, z: near(x + y * .7 - 6, 0, 1.0) & (z > 0) & (np.sin(y * 2.6) > .2), 1, 'br'))), (ell((0, 2.6, 0), (4.8, 4.4, 3.9)), 'wr', ink((al, 1, None), (lambda x, y, z: np.sin(y * 2.3 + x * .5) > .3, 2, None))), (tor((0, .2, 0), 4.6, 1.3), 'br', ink((al, 1, None), (lambda x, y, z: near(x, 0, 1.6) & (z > 0), 3, None)))], R.T(O0), R.B, 18))
    p.append(([(skirt(12.5, 5, 9.4, (-1, -2), 1, 5, 6, .8), 'cl', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 8) > .4, 1, None), (lambda x, y, z: (np.sin(np.arctan2(x, z) * 8) < -.75), 3, None)))], R.T((0, .4, 0)), R.G @ ry(-.12), 22))
    # 두건: 앞으로 뾰족 · 얼굴은 천으로 감고 눈만 빛난다
    p.append(([(ell((0, 4.6, -.4), (5.3, 5.9, 5.8)), 'cl', ink((al, 2, None), (lambda x, y, z: (z > 1.4) & (np.hypot(x / 3.7, (y - 3.6) / 3.9) < 1), 0, 'dk'), (lambda x, y, z: (z > 1.4) & (np.hypot(x / 3.7, (y - 3.6) / 3.9) < 1) & (y < 2.4), 1, 'wr'), (lambda x, y, z: (z > 1.4) & near(np.hypot(x / 3.7, (y - 3.6) / 3.9), 1.12, .13), 4, None), (lambda x, y, z: (y > 7) | (z < -3), 3, None))), (lock([(0, 9.4, 1), (0, 9.8, -3.6), (0, 7, -8.4)], 2.7, .5), 'cl', ink((al, 3, None))), (tor((0, .2, 0), 4.4, 2.2), 'wh', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + y) > .4, 1, None)))], R.neck, R.HR, 18))
    for sx in (-1, 1): p.append(([(ell(O0, (3.4, 2.6, 3.4)), 'br', ink((al, 2, None), (lambda x, y, z: y < 0, 1, None), (lambda x, y, z: y > 1.4, 3, None)))], R.T((sx * 6.9, 13, 0)), R.B, 8))
    # 채찍: 머리 위에서 크게 휘어 내려와 끝은 전갈 침
    h = R.arm['r'][2]; W = [(0, 0, 0), (2, 7, -1), (-4, 13.6, -3), (-13, 13.6, -4), (-19, 7, -3), (-16, 1, 0)]; fr = L.VIEW.T
    W = [h + fr @ V(*q) for q in ((-1, -3.4, 0), (1.6, 3, 0), (7, 10, 0), (15.6, 11, 0), (21, 4, 0), (19.4, -6, 0), (12.4, -12, 2), (12, -20, 3), (19, -24.6, 3), (25, -21, 3))]
    F = loft([(*q, 1.45 - .06 * i, 1.4 - .06 * i) for i, q in enumerate(W)], 40); p.append(([(F, 'wh', lm(F, (al5, 2, None), (lambda t, v, x, y, z: np.sin(t * 95) > .2, 1, None)))], O0, G0, 130))
    e = W[-1]; p.append(([(ell((0, 1.6, 0), (2.1, 2.5, 2.1)), 'br', ink((al, 2, None))), (lock([(0, 3, 0), (-1.2, 6, 0), (-4.4, 7.4, 0)], 1.2, .25), 'gl', ink((al, 1, None), (lambda x, y, z: x < -2, 2, None)))], e, L.VIEW.T, 12))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, R.H((sx * 1.6, 4.4, 5.4)), [(0, 0, '#fffbe0'), (sx, 0, '#ff9a2c')], True)
    return im

def b90():
    setup(110, 104, 54, 90, {'gd': ['#5a3614', '#94601e', '#d0962e', '#f6cc58', '#fff2b0'], 'bu': ['#101c44', '#1c3474', '#2c58a8', '#5490d4'], 'bn': ['#4c4238', '#847460', '#b8a688', '#e2d4b2'], 'dk': ['#0e0a14', '#1a1420', '#2c2230', '#443644'], 'rd': ['#5a1a20', '#8c2a28', '#c44c38', '#e88454'], 'gl': ['#10806c', '#2cd4a4', '#a4ffdc', '#ffffff']}, outline=(12, 9, 16), yaw=.46, pitch=.12, rim=(), z=.80)
    D = dict(hip=25, hw=3.4, sh=(8.6, 15.4), neck=17.4, arm=(9, 9), leg=(11.4, 11), ank=1.8); P = {**STAND, 'pel': (0, 0, 0), 'lean': .04, 'hl': (-10, 6.4, 8), 'hr': (13, 8, 7), 'fl': (-4.4, 0, -2), 'fr': (4.4, 0, 4), 'head': (.0, -.14, 0)}; R = Rig(D, P); p = []
    cape(p, R, P, 'dk', 8.5, 14, 36, back=-4.6, ph=2, sway=-6, top=15, n=10, rag=6, rules=((al, 1, None), (lambda x, y, z: np.sin(x * .9 + y * .1) > .3, 2, None), (lambda x, y, z: y < -16 + 1.6 * np.sin(x), 2, 'bn')))
    limbs(p, R, 'bn', (2.4, 2.0), (2.8, 2.2), hand='dk', rules=((al, 2, None), (lambda x, y, z: np.sin(y * 2.1 + x * .8) > .4, 1, None), (lambda x, y, z: near(y, 6.6, 1.0), 3, 'gd')), foot=2.2)
    p.append(([(ell((0, 9.6, 0), (7.6, 6.6, 4.8)), 'dk', ink((al, 2, None), (lambda x, y, z: (z > 0) & (np.abs(np.sin(y * 1.3 + np.abs(x) * .5)) > .82) & (y < 9), 2, 'bn'))), (ell((0, 3.4, 0), (4.8, 5.0, 3.7)), 'bn', ink((al, 1, None), (lambda x, y, z: np.sin(y * 2.2 + x * .7) > .2, 2, None)))], R.T(O0), R.B, 18))
    p.append(([(lambda q: np.maximum((np.hypot(q[:, 0] / 1.15, q[:, 2]) - (4.2 + (15.8 - q[:, 1]) * 1.15)) * .6, np.maximum(q[:, 1] - 15.8, 11.4 - q[:, 1] + .12 * np.abs(q[:, 0]))), 'gd', ink((al, 3, None), (lambda x, y, z: near(y + .1 * np.abs(x), 14.4, .55), 2, 'bu'), (lambda x, y, z: near(y + .1 * np.abs(x), 12.8, .5), 2, 'rd'), (lambda x, y, z: y < 12.1, 2, None)))], R.T(O0), R.B, 22))
    p.append(([(skirt(12, 4.8, 8.6, (0, 0), 0, 4, .6, .85), 'gd', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 14) > .3, 1, None), (lambda x, y, z: (np.abs(x) < 2.6) & (z > 0), 1, 'bu'), (lambda x, y, z: (np.abs(x) < 2.6) & (z > 0) & (np.sin(y * 1.5) > .5), 3, 'gd'), (lambda x, y, z: y < -10.4, 3, None))), (tor((0, .3, 0), 4.7, 1.4), 'gd', ink((al, 3, None))), (ell((0, .2, 4.8), (2.4, 2.0, 1.3)), 'gl', ink((al, 1, None), (lambda x, y, z: near(x, 0, .5), 0, None)))], R.T(O0), R.G, 20))
    # 네메스 두건 + 금 가면 (오른쪽이 깨져 어둠과 눈빛이 보인다)
    band = lambda x, y, z: np.sin((y - np.abs(x) * .7) * 1.15 + .6) > .35
    nem = puffy([(0, 12.6), (4.6, 11.6), (6.6, 8.4), (8.8, 2), (10.4, -4.6), (5.6, -5.4), (3.6, -1), (-3.6, -1), (-5.6, -5.4), (-10.4, -4.6), (-8.8, 2), (-6.6, 8.4), (-4.6, 11.6)], 4.6, 5)
    Hd = [(nem, 'gd', ink((al, 3, None), (lambda x, y, z: np.sin((y + np.abs(x) * .35) * 1.55) > .25, 1, 'bu'), (lambda x, y, z: near(y + x * x * .05, 8.4, .8) & (np.abs(x) < 5), 4, 'gd'), (lambda x, y, z: z < -1.6, 0, 'bu')))]
    Hd += [(ell((0, 3.6, 3.0), (4.3, 4.7, 4.0)), 'gd', ink((al, 3, None), (lambda x, y, z: y < 1.4, 2, None), (lambda x, y, z: (z > 2) & near(y, 4.4, .9) & (np.abs(x) > .7) & (np.abs(x) < 3.4), 0, 'dk'), (lambda x, y, z: (z > 2) & near(y, 1.7, .4) & (np.abs(x) < 1.4), 1, None), (lambda x, y, z: (x + .5 * np.sin(y * 2.2) > 1.0) & (y < 6.6) & (y > .2 - .3 * x), 0, 'dk'), (lambda x, y, z: near(x + .5 * np.sin(y * 2.2), .7, .4) & (y < 6.6), 4, 'gd')))]
    Hd += [(lock([(0, .2, 4.6), (0, -3, 5.4), (0, -5.6, 6.2)], 1.1, .8), 'bu', ink((al, 2, None))), (lock([(0, 9.4, 4.4), (0, 12.6, 5.8), (0, 15.0, 4.6), (0, 14.4, 6.8)], 1.2, .7), 'gd', ink((al, 4, None)))]
    p.append((Hd, R.neck, R.HR, 22))
    # 갈고리 지팡이 (오른손) · 도리깨 (왼손)
    rod(p, R.arm['r'][2], (.10, 1, .02), -25, 20, 1.0, 'gd', [(lock([(0, 20, 0), (0, 25, 0), (3, 28.4, 0), (7, 27, 0), (7.6, 22.8, 0)], 1.3, .8), 'gd', ink((al, 3, None), (lambda x, y, z: np.sin(y * 1.1 + x) > .7, 1, 'bu')))], rules=((al, 3, None), (lambda x, y, z: np.sin(y * .9) > .62, 1, 'bu')))
    h = R.arm['l'][2]; up = L.VIEW.T; p.append(([(cap((-1, -4, 0), (1.6, 7, 0), .95, .95), 'gd', ink((al, 3, None), (lambda x, y, z: np.sin(y * 1.7) > .2, 1, 'bu')))] + [(lock([(1.6, 7, 0), (-3 - i * 2.0, 8 - i * .6, 0), (-5 - i * 2.6, 2 - i * .4, 0), (-4.6 - i * 2.6, -3 + i, 0)], .7, 1.1), 'gd', ink((al, 2 + i % 2, None), (lambda x, y, z: y < -1.2, 2, 'rd'))) for i in range(3)], h, up, 20))
    im, pt = L.down(*L.march(p)); stamp(im, pt, {0}, R.H((2.2, 4.4, 7)), [(0, 0, '#ffffff'), (1, 0, '#2cd4a4'), (0, 1, '#2cd4a4')], True); stamp(im, pt, {0}, R.H((-1.8, 4.4, 7)), [(0, 0, '#a4ffdc'), (-1, 0, '#0e0a14')], True); return im

def b95():
    setup(120, 104, 56, 90, {'nt': ['#0c0c24', '#171a40', '#242c62', '#384688', '#5a70b4'], 'ne': ['#4a1e5c', '#863a88', '#c864a8', '#f4a4c4'], 'gd': ['#6c5028', '#ac8440', '#e4c470', '#fff2c0'], 'gl': ['#4c8cd8', '#94d4ff', '#e0f8ff', '#ffffff']}, outline=(8, 7, 20), yaw=0, pitch=0, rim=(), z=.76)
    p = []; ST = (lambda t, v, x, y, z: star(x, y, .965), 2, 'gl')
    def leg(pts, r, dk, hoof=True):
        F = loft([(*q, r * k, r * k) for q, k in zip(pts, (1, .72, .5, .44, .5))], 14); o = [(F, 'nt', lm(F, (al5, 2 - dk, None), (lambda t, v, x, y, z: v < -.3, 3 - dk, None), (lambda t, v, x, y, z: t > .86, 2 - dk, 'gd')))]; return o
    p.append((leg([(9, 22, 0), (15, 15, 0), (14, 8, 0), (18.4, 5.6, 0), (20, 3.4, 0)], 4.2, 1), V(3, 0, -4), G0, 40)); p.append((leg([(-15, 22, 0), (-14, 13.6, 0), (-19, 8, 0), (-16.8, 3, 0), (-14.6, .6, 0)], 4.8, 1), V(4, 0, -4), G0, 40))
    # 꼬리 · 등허리 뒤로 흐르는 성운
    T = []
    for i, (l, h, b) in enumerate(((20, -3, 5), (17, -11, 3), (13, -16, 1))): F = loft([(-20, 27, 0, 1.6, 1), (-20 - l * .4, 28 + b, 0, 2.7, 1), (-20 - l * .75, 27 + h * .5 + b * .5, 0, 2.2, .8), (-20 - l, 27 + h, 0, .4, .4)], 12); T.append((F, 'ne', lm(F, (al5, 2 - i % 2, None), (lambda t, v, x, y, z: v > .35, 3 - i % 2, None), (lambda t, v, x, y, z: star(x, y, .95), 3, 'gl'))))
    p.append((T, O0, G0, 60))
    B = loft([(-21, 25, 0, 4.6, 4.4), (-15, 25.4, 0, 6.6, 5.6), (-6, 24.4, 0, 5.8, 5.2), (3, 25, 0, 6.6, 5.6), (9, 28, 0, 6.0, 5.2), (11.4, 33, 0, 4.4, 4.2)], 24); cons = [(-19, 27), (-13, 23.6), (-7, 27.2), (0, 23), (6, 27.6)]
    p.append(([(B, 'nt', lm(B, (al5, 2, None), (lambda t, v, x, y, z: v > .38, 3, None), (lambda t, v, x, y, z: v < -.45, 1, None), ST, (lambda t, v, x, y, z: seg_(cons, x, y) < .55, 0, 'gl'), *[(lambda t, v, x, y, z, a=a, b=b: np.hypot(x - a, y - b) < 1.15, 3, 'gl') for a, b in cons]))], O0, G0, 46))
    p.append((leg([(8, 22, 0), (16, 18, 0), (18.4, 11.4, 0), (14.4, 8.4, 0), (12, 7.6, 0)], 4.6, 0), V(0, 0, 5), G0, 40)); p.append((leg([(-16, 22, 0), (-12.4, 14, 0), (-17.4, 8, 0), (-15.4, 3, 0), (-13, .6, 0)], 5.4, 0), V(-3, 0, 5), G0, 40))
    # 상체 · 금 갑옷 · 활 당긴 두 팔
    U = V(11, 34, 0); tw = loft([(0, 0, 0, 4.0, 3.8), (.6, 6, 0, 4.6, 4.4), (1, 11, 0, 5.4, 4.8), (1.2, 14.4, 0, 3.2, 3)], 10)
    p.append(([(cap((1.4, 12, -4), (9, 13.4, -4), 2.2, 1.7), 'nt', ink((al, 1, None))), (cap((9, 13.4, -4), (17.4, 14.0, -3), 1.7, 1.5), 'nt', ink((al, 1, None), (lambda x, y, z: x > 11, 2, 'gd')))], U, G0, 26))
    p.append(([(tw, 'nt', lm(tw, (al5, 2, None), (lambda t, v, x, y, z: x > 3, 3, None), (lambda t, v, x, y, z: (y > 7) & (x > -1), 2, 'gd'), (lambda t, v, x, y, z: (y > 7) & (x > -1) & near(y - .4 * x, 9, .5), 1, 'gd'), (lambda t, v, x, y, z: near(y, .8, 1.0), 2, 'gd'), ST))], U, G0, 22))
    H = U + V(2.6, 17.6, 0)
    M = [(lock([(-1 - .3 * i, 3 - i * 1.7, 0), (-6 - i * .4, 5.4 - i * 2.6, 0), (-12 + i * 1.0, 7 - i * 4, 0), (-15.5 + i * 1.7, 5 - i * 4.4, 0)], 2.2, .3), 'ne', ink((al, 2 - i % 2, None), (lambda x, y, z: np.sin(y * 1.6 + x * .5) > .55, 3, None))) for i in range(5)]
    p.append((M, H, G0, 26)); p.append(([(puffy([(-3.6, -2.4), (-4, 2), (-1.6, 5), (2.4, 5.0), (4.6, 2.4), (4.4, -1), (2.6, -3.8), (-1, -4)], 3.6, 3), 'gd', ink((al, 2, None), (lambda x, y, z: (x > .6) & near(y - .8 + .12 * x, 0, 1.0), 0, 'nt'), (lambda x, y, z: y > 3, 3, None), (lambda x, y, z: x < -1.6, 1, None))), (lock([(-1, 4.4, 0), (-3.6, 9.0, 0), (-8.4, 12.0, 0)], 1.4, .3), 'gd', ink((al, 3, None))), (lock([(1.6, 4.8, 0), (1.6, 9, 0), (-1.4, 13.4, 0)], 1.2, .3), 'gd', ink((al, 2, None)))], H, G0, 20))
    # 빛으로 된 활: 울퉁불퉁한 뿔 활대 · 시위 · 화살
    bx = lambda a: V(16.4 + 6.6 * cos(a), 14 + 21 * sin(a), 0); bw = loft([(*bx(a)[:2], 0, 1.5 - .75 * abs(a) / 1.15 + (.5 if abs(a) < .25 else 0), 1) for a in np.linspace(-1.15, 1.15, 13)], 26)
    p.append(([(bw, 'gd', lm(bw, (al5, 2, None), (lambda t, v, x, y, z: v < -.1, 3, None), (lambda t, v, x, y, z: (np.abs(t - .5) > .30), 1, 'gl'), (lambda t, v, x, y, z: (np.abs(t - .5) > .42), 2, 'gl')))], U + V(0, 0, 0), G0, 44))
    tp, bt, hd = bx(1.15), bx(-1.15), V(-4.4, 14.4, 5); p.append(([(cap(tp, hd * V(1, 1, 0), .36, .36), 'gl', ink((al, 1, None))), (cap(bt, hd * V(1, 1, 0), .36, .36), 'gl', ink((al, 1, None)))], U + V(0, 0, 3), G0, 46))
    p.append(([(cap((-5, 14.4, 0), (25, 14.0, 0), .62, .62), 'gl', ink((al, 2, None))), (puffy([(24, 11.6), (31, 14.0), (24, 16.6), (25.6, 14)], 1, 1), 'gl', ink((al, 3, None)))], U + V(0, 0, 5), G0, 40))
    p.append(([(cap((0, 12.4, 5), (-8, 15.6, 6), 2.6, 1.9), 'nt', ink((al, 2, None), (lambda x, y, z: y > 14, 3, None))), (cap((-8, 15.6, 6), (-3.6, 14.4, 7), 1.9, 1.6), 'gd', ink((al, 2, None))), (ell((.6, 12.6, 5), (3.6, 3.2, 3)), 'gd', ink((al, 2, None), (lambda x, y, z: y > 13.4, 3, None)))], U, G0, 24))
    im, pt = L.down(*L.march(p)); stamp(im, pt, {0}, H + V(2.4, .5, 5), [(0, 0, '#ffffff'), (1, 0, '#94d4ff'), (-1, 0, '#4c8cd8')], True); return im

def b100():
    setup(120, 112, 58, 100, {'vo': ['#07060f', '#100e20', '#1c1836', '#2e2852', '#4a4078'], 'ne': ['#2c1c60', '#5a2f8c', '#a04cac', '#e88cc0'], 'gd': ['#5c4220', '#a07a38', '#dcb860', '#fff0b4'], 'fl': ['#b04a20', '#f08c30', '#ffd070', '#fffce8'], 'gl': ['#3a78c8', '#7cc8f8', '#dcf4ff', '#ffffff'], 'hd': ['#04040a', '#0a0912', '#14121e', '#221e30']}, outline=(5, 4, 12), yaw=.40, pitch=.10, rim=(), z=.80)
    D = dict(hip=27, hw=3, sh=(9.0, 16.4), neck=18.6, arm=(9.6, 10), leg=(12, 12), ank=2); P = {**STAND, 'pel': (0, 2, 0), 'lean': .02, 'hl': (-19, 14, 5), 'hr': (19, 16, 5), 'fl': (-4, 0, 0), 'fr': (4, 0, 0)}; R = Rig(D, P); p = []
    neb = lambda x, y: np.sin(x * .33 + np.sin(y * .24) * 1.8) * np.sin(y * .27 + x * .12 + 1)
    sky = ((al, 1, None), (lambda x, y, z: neb(x, y) > .12, 0, 'ne'), (lambda x, y, z: neb(x, y) > .42, 1, 'ne'), (lambda x, y, z: neb(x, y) > .74, 2, 'ne'), (lambda x, y, z: star(x, y, .962), 2, 'gl'))
    cape(p, R, P, 'vo', 9, 21, 45, back=-5, ph=.6, sway=0, top=18, n=12, rag=8, rules=sky)
    # 바닥에 닿지 않는 긴 옷: 안이 은하
    p.append(([(skirt(30, 4.6, 10.6, (0, 0), 0, 5, 9, .8), 'vo', ink((al, 2, None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .4, 1, None), (lambda x, y, z: (np.abs(x) < 3.0 + np.abs(y) * .10) & (z > 0), 0, None), *[(lambda x, y, z, c=c[0]: (np.abs(x) < 2.8 + np.abs(y) * .10) & (z > 0) & c(x * 1.6, y * 1.6, z), c[1], c[2]) for c in sky[1:]], (lambda x, y, z: near(np.abs(x), 3.4 + np.abs(y) * .10, .5) & (z > 0), 2, 'gd'))), (ell((0, 9, 0), (6.6, 8.6, 4.6)), 'vo', ink((al, 2, None), (lambda x, y, z: (z > 0) & near(np.abs(x) - (y - 2) * .34, 0, .6) & (y > 2), 2, 'gd'), (lambda x, y, z: (z > 0) & (np.abs(x) < (y - 2) * .34 - .4), 0, None))), (tor((0, .8, 0), 4.8, 1.2), 'gd', ink((al, 2, None)))], R.T(O0), R.B, 40))
    p.append(([(gem((0, 10.4, 5), 2.0, 3.4, 4.6), 'fl', ink((al, 2, None), (lambda x, y, z: near(x, 0, .6), 3, None)))], R.T(O0), R.B, 16))
    def arm(s, e, h, dk, fan):
        F = R.front; p.append(([(cap(O0, (0, np.linalg.norm(e - s), 0), 2.0, 1.5), 'vo', ink((al, 2 - dk, None)))], s, frame(s, e, F), 13)); q = np.linalg.norm(h - e)
        p.append(([(cap(O0, (0, q, 0), 1.7, 1.2), 'gd', ink((al, 2 - dk, None), (lambda x, y, z: np.sin(y * 1.6) > .5, 1 - dk, None))), (lambda u: np.maximum((np.hypot(u[:, 0], u[:, 2]) - (1.6 + np.clip(q - u[:, 1], 0, q) * .16)) * .8, np.maximum(-u[:, 1], u[:, 1] - q * .45)), 'vo', ink((al, 3 - dk, None)))], e, frame(e, h, F), 14))
        p.append(([(lock([(0, 0, 0), (d * 1.6, 2.6, .4), (d * 2.4, 5.6, 1.4 + fan), (d * 2.0, 7.6, 3 + fan)], .95, .35), 'vo', ink((al, 3 - dk, None), (lambda x, y, z: y > 5.2, 2, 'gd'))) for d in (-1.3, -.45, .45, 1.3)], h, frame(e, h, F), 11))
    for sx in (-1, 1): a = R.T((sx * 6.6, 10.6, 1)); e = R.T((sx * 11.6, 3.4, 3)); h = R.T((sx * 5.6, .8, 10)); arm(a, e, h, 1, 0)
    for k in 'lr': arm(*R.arm[k], 0, .6)
    for sx in (-1, 1): p.append(([(lock([(sx * -1, 0, 0), (sx * 4.4, 2.4, 0), (sx * 8.6, 7.6, -1)], 3.2, .3), 'gd', ink((al, 2, None), (lambda x, y, z: np.sin(np.abs(x) * 1.5 - y) > .5, 1, None), (lambda x, y, z: np.abs(x) > 5, 3, None))), (lock([(sx * 1, -1.6, 1), (sx * 5.6, -.4, 1), (sx * 9.4, 2.6, 0)], 2.4, .3), 'gd', ink((al, 1, None)))], R.T((sx * 8.0, 17.4, 0)), R.B, 16))
    # 머리 = 일식: 검은 해 둘레로 고르지 않은 불꽃 혀 · 위쪽은 왕관처럼 길다
    HC = R.H((0, 9.6, 0)); V_ = L.VIEW.T; g = np.random.RandomState(4); fl = []
    for i in range(20): a = i / 20 * TAU + .1; u = max(0, sin(a)); l = 2.6 + 6.4 * u ** 2 * (1 if i % 2 else .55) + g.uniform(0, 1.4); b = a + g.uniform(-.25, .25); fl.append((lock([(cos(a) * 5.6, sin(a) * 5.6, 0), (cos(a) * (6.6 + l * .4), sin(a) * (6.6 + l * .4), 0), (cos(b) * (6.6 + l), sin(b) * (6.6 + l), 0)], 1.8, .25), 'fl', ink((al, 1, None), (lambda x, y, z: np.hypot(x, y) < 8.6, 2, None), (lambda x, y, z: np.hypot(x, y) < 7.4, 3, None))))
    p.append((fl, HC + V_ @ V(0, 0, -1), V_, 20)); p.append(([(ell(O0, (6.0, 6.0, 5)), 'hd', ink((al, 0, None), (lambda x, y, z: x + y > 5.6, 2, None), (lambda x, y, z: x + y > 7.4, 3, None)))], HC, V_, 9)); p.append(([(cap((0, -1, 0), (0, 4.4, 0), 2.4, 1.8), 'vo', ink((al, 1, None)))], R.neck, R.HR, 8))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, HC + V_ @ V(sx * 2.3 + .4, .2, 8), [(0, 0, '#ffffff'), (sx, 0, '#ffd070'), (sx, 1, '#f08c30')], True)
    return im
if __name__ == '__main__':
    from PIL import Image
    im = Image.fromarray(globals()['b' + sys.argv[1]]()); print(sys.argv[1], im.size, im.getbbox()); im.save(sys.argv[2])
