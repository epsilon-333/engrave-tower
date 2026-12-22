"""75~100층 새 보스 기본 모습 시안 (2026-12-22 사용자 · 아직 게임에 안 들어감): python3 tools/boss_deep.py 75|80|85|90|95|951|952|953|100 출력.png (951 창기병 · 952 은하 나방 · 953 달의 기사 = 95층 다른 컨셉 → 953으로 확정 · 101 = 100층 일식의 왕)
빛(명암)은 절대 색 한 단으로 덮지 않는다 — 재질만 바꿀 때는 '+0' · '-1' 처럼 (사용자: 퀄리티 떨어진다)
75 해룡 · 80 바다의 왕 (70층대 바다 신전) / 85 채찍꾼 · 90 파라오 (80층대 사막) / 95 별자리 궁수 · 100 일식의 군주 (90층대 우주)"""
import sys
from boss_moves import *
from boss_sky import loft, lm, feather, ang, seg_, poly2, puffy
al = lambda x, y, z: x > -999
al5 = lambda t, v, x, y, z: x > -999
G0 = np.eye(3); O0 = V(0, 0, 0)
def many(S): return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)
def mv(c, f): c = np.array(c, float); return lambda p: f(p - c)
def grow(P_, K):      # 조각 묶음을 제 자리에서 K배로
    out = []
    for S_, pos, rot, rad in P_: out.append(([(lambda q, f=t[0]: f(q / K) * K, t[1], *([lambda q, tn, mi, g=t[2]: g(q / K, tn, mi)] if len(t) > 2 else [])) for t in S_], pos, rot, rad * K))
    return out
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

_BP = [(3.0, 38), (9, 41), (16.4, 38.4), (18.6, 31), (15.4, 24.4), (10.6, 22.4), (8.6, 27), (4.6, 31)]
def poly_edge(x, y): return -poly2(_BP, np.stack([x, y, x * 0], 1))
def b75():     # 해룡: 땅에서 솟은 굵은 몸 세 고리 · 벌린 입 · 사슴뿔 · 불꽃 같은 갈기 · 긴 수염 · 목 안의 빛
    setup(128, 108, 62, 94, {'sk': ['#0c1a2c', '#14394a', '#1f6068', '#3c8c84', '#86c4a0'], 'bl': ['#4a3c40', '#7c6458', '#b09470', '#dcc496', '#f8ecc4'], 'fn': ['#380f2c', '#6c1c38', '#a83444', '#dc6450', '#f8a870'], 'co': ['#54382c', '#8c6240', '#c49858', '#ecd08c', '#fff4cc'], 'gl': ['#1c7c94', '#3cd0d0', '#a4fff0', '#ffffff', '#ffffff'], 'mo': ['#1c0816', '#4c1024', '#8c2434', '#c84c4c', '#f08c78']}, outline=(8, 9, 20), yaw=0, pitch=0, rim=('sk', 'fn'), z=.74)
    p = []; cut = lambda S_: [(lambda q, f=x[0]: np.maximum(f(q), -q[:, 1]), *x[1:]) for x in S_]
    def body(rows, side=1, n=30, sc=2.0):      # 배는 마디진 판 · 등은 비늘
        F = loft(rows, n); return (F, 'sk', lm(F, (lambda t, v, x, y, z: (v * side > -.28) & (np.sin(t * n * sc) * np.cos(v * 7 + np.floor(t * n * sc / pi) * 1.6) > .55), '-1', None), (lambda t, v, x, y, z: v * side > .74, '-1', None), (lambda t, v, x, y, z: v * side < -.30, '+1', 'bl'), (lambda t, v, x, y, z: (v * side < -.30) & (np.sin(t * n * 2.5) > .62), 0, 'bl'), (lambda t, v, x, y, z: near(v * side + .30, 0, .07), 0, 'sk')))
    def fins(Q, h, w=2.4, m='fn'):      # 등을 따라 뒤로 누운 지느러미 가시
        o = []
        for i in range(1, len(Q) - 1):
            a = V(*Q[i], 0); d = V(*Q[i + 1], 0) - V(*Q[i - 1], 0); d /= np.linalg.norm(d); nn = V(-d[1], d[0], 0); hh = h * (1.0 if i % 2 else .72)
            o.append((lock([a - nn * 1.5, a + nn * hh * .55 - d * 1.4, a + nn * hh - d * 4.6], w, .3), m, ink((lambda x, y, z, i=i: np.sin(x * 1.1 + y * .9 + i) > .6, '-1', None))))
        return o
    p.append((cut([body([(-33, -6, 0, 3.8, 3.4), (-36, 4, 0, 3.3, 3), (-35, 12, 0, 2.6, 2.4), (-30.6, 17, 0, 1.6, 1.4)], -1, 16)]), O0, G0, 60))
    p.append(([(lock([(-32, 15.6, 1), (-28 + .4 * i, 18.4 + (i - 1) * 3.0, 1), (-20.6 - 2.4 * abs(i - 1), 21 + (i - 1) * 6.6, 1)], 2.3, .3), 'fn', ink((lambda x, y, z: np.sin(x * 1.5 - y) > .5, '-1', None))) for i in range(3)], O0, G0, 60))
    p.append((cut(fins([(-27.5, 5), (-26, 11.6), (-21.4, 17), (-14.6, 18.8), (-7.8, 16.6), (-3.6, 10.6), (-1.6, 3)], 6.6)), V(0, 0, -1), G0, 60))
    p.append((cut([body([(-22, -8, 0, 6.2, 5.6), (-21.4, 4, 0, 6.4, 5.8), (-14.6, 11.6, 0, 6.6, 6.0), (-7.4, 4.6, 0, 6.2, 5.6), (-6.4, -7, 0, 5.8, 5.2)], 1, 24)]), O0, G0, 60))
    p.append((cut(fins([(6.4, -2), (6.2, 5), (4.0, 12), (-.4, 18.6), (-4.0, 25.6), (-4.0, 33.6), (-.4, 41)], 9.4, 3.2)), V(0, 0, -1.5), G0, 70))
    p.append((cut([body([(15, -8, 0, 8.2, 7.4), (16, 4, 0, 8.0, 7.2), (12.4, 15, 0, 7.4, 6.6), (6, 24.4, 0, 6.6, 6.0), (4.8, 33, 0, 6.0, 5.6), (10.4, 39.4, 0, 5.4, 5.2)], 1, 34, 2.0)]), O0, G0, 70))
    H = V(12, 40, 0); h0 = len(p)
    p.append(([(lock([(-1, 3.6 - i * 2.0, 0), (-6.6 - i % 2, 6 - i * 3.2, 0), (-11.4 + i * .6, 9.6 - i * 4.4, 0), (-15.4 + i * 1.7 + (i % 2) * 2, 9.4 - i * 5.0, 0)], 3.2, .3), 'fn', ink((lambda x, y, z, i=i: near(np.sin(x * .7 + y * 1.3 + i), 1, .25), '-1', None), (lambda x, y, z: x > -2.4, '-1', None))) for i in range(6)], H + V(0, 0, 2), G0, 30))
    for zz, dk in ((-4, 1), (2.6, 0)): p.append(([(lock([(.4, 5.4, 0), (-2.8, 10.6, 0), (-2.0, 15.4, 0), (-6.0, 21, 0)], 1.9, .6), 'co', ink((lambda x, y, z: z < 90, '-2' if dk else '+0', None))), (lock([(-2.5, 11, 0), (-7.4, 13, 0), (-11, 11.8, 0)], 1.4, .5), 'co', ink((lambda x, y, z: z < 90, '-2' if dk else '+0', None))), (lock([(-2.2, 14.6, 0), (2.4, 18.0, 0), (2.6, 21.6, 0)], 1.4, .5), 'co', ink((lambda x, y, z: z < 90, '-2' if dk else '+0', None)))], H + V(dk * 3.4, dk * .6, zz), G0, 30))
    # 입 안 · 아래턱 · 위턱
    p.append(([(puffy([(1, 1), (4, -5), (13, -6), (17, 2), (8, 3)], 2.4, 3), 'mo', ink((lambda x, y, z: (x < 8), 1, 'gl'), (lambda x, y, z: (x < 5.4), 2, 'gl'))), (lock([(6, -4.0, 1), (11, -3.6, 1.6), (15.4, -5.2, 1.6), (18, -3.4, 1.6)], 1.5, .7), 'mo', ink((lambda x, y, z: z > -9, 3, None)))], H, G0, 30))
    p.append(([(puffy([(-2.4, -.6), (.6, -6.4), (6.4, -10.4), (13.8, -10.6), (17.4, -8.0), (16.2, -6.0), (9.4, -6.4), (4.4, -3.4)], 3.4, 3), 'bl', ink((lambda x, y, z: near(np.sin(x * 1.1), 1, .12), '-1', None))), *[(cone((x, -6.6, 2.4), (x + .7, -6.6 + h, 2.6), 1.15, .25), 'co', ink((lambda x, y, z: z > -9, 4, None))) for x, h in ((15, 3.4), (11.2, 2.4))], *[(lock([(1.4 + i * 3.4, -5.4 - i * 1.7, 1), (.6 + i * 3.0, -9.6 - i * 1.7, 1), (-1.6 + i * 3.4, -13.4 - i * 1.0, 1)], 1.9, .3), 'fn') for i in range(3)]], H, G0, 32))
    hd = [(-4.6, -2.6), (-5.4, 3.4), (-1.6, 7.6), (4, 9.4), (7.6, 7.4), (12.4, 5.4), (15.6, 7.8), (19.6, 7.4), (21.4, 4.0), (20.4, .8), (15.4, .2), (9.4, 1.2), (4.4, -1.4), (0, -3.6)]
    p.append(([(puffy(hd, 5, 5), 'sk', ink((lambda x, y, z: (y < 2.4 + .0 * x) & (x > 6.6), 2, 'bl'), (lambda x, y, z: near(y - 2.6, 0, .5) & (x > 6.6), 0, None), (lambda x, y, z: np.hypot(x - 18.6, y - 5.0) < 1.1, 0, None), (lambda x, y, z: near(y + .55 * x - 7.4, 0, .6) & (x < 5) & (x > -1), '-2', None), (lambda x, y, z: np.hypot((x - 5.6) * .7, y - 4.6) < 1.9, 0, None))), (lock([(9.6, 6.6, 3), (5.4, 8.4, 4), (-.6, 9.2, 3), (-5.4, 12.0, 2)], 1.9, .3), 'fn', ink((lambda x, y, z: x > 6, '+1', None))),
               *[(cone((x, 1.4, 3.2), (x - .5, 1.4 - h, 3.4), 1.25, .25), 'co', ink((lambda x, y, z: z > -9, 4, None))) for x, h in ((18.6, 4.6), (14.4, 2.8), (11, 2.2))]], H, G0, 34))
    p.append(([(lock([(19.4, 4.4, 5), (24.4, 3.6, 5), (26.4, -2.4, 5), (22.6, -8.6, 5), (24.6, -14.6, 5), (29, -17.4, 5)], 1.0, .5), 'co', ink((lambda x, y, z: z > -9, 3, None))), (lock([(17.6, 7.6, 3), (21.4, 11.6, 3), (26.4, 11.4, 3), (29.6, 14.4, 3)], .95, .5), 'co', ink((lambda x, y, z: z > -9, 2, None)))], H, G0, 40))
    im, pt = L.down(*L.march(p)); stamp(im, pt, {0}, H + V(5.6, 4.9, 6), [(0, 0, '#ffffff'), (1, 0, '#3cd0d0'), (-1, 0, '#a4fff0'), (0, -1, '#08101c'), (1, -1, '#08101c'), (-1, -1, '#08101c')], True); return im

def b80():     # 바다의 왕: 파도에서 솟은 근육질 상체 · 물결 수염 · 산호 돋은 조개 어깨 · 심해빛 눈
    setup(120, 112, 56, 98, {'sk': ['#13242f', '#245060', '#3a7480', '#5f9c9c', '#98c8b4'], 'br': ['#33201c', '#64402a', '#9c6c36', '#d0a04c', '#f6dc8c'], 'wa': ['#0a1830', '#12345a', '#1e5c84', '#3c94b0', '#a4e4e0'], 'hr': ['#4c6c78', '#86a8a8', '#b8d4c8', '#e4f4e4', '#ffffff'], 'co': ['#4c1830', '#8c2c3c', '#c8504c', '#f08c68', '#ffc898'], 'gl': ['#1c8cb0', '#4cd4e8', '#b4fcff', '#ffffff', '#ffffff']}, outline=(8, 11, 22), yaw=.52, pitch=.12, rim=('sk', 'br', 'wa'), z=.80)
    D = dict(hip=20, hw=4, sh=(13.4, 18.4), neck=19.4, arm=(10.5, 10.5), leg=(9, 9), ank=2); P = {**STAND, 'pel': (0, 0, 0), 'lean': .14, 'hl': (-16.5, 4, 8), 'hr': (18, 11, 9), 'fl': (-4, 0, 0), 'fr': (4, 0, 0), 'head': (.02, -.18, 0)}; R = Rig(D, P); p = []
    T = [(ell((-5.6, 14.6, 3.0), (6.8, 5.4, 5.0)), 'sk', 0), (ell((5.6, 14.6, 3.0), (6.8, 5.4, 5.0)), 'sk', 1), (ell((0, 19.0, -2.6), (10.4, 5.2, 5.8)), 'sk', 2), (ell((-7.4, 9.4, -.6), (4.6, 7.8, 5.0)), 'sk', 2), (ell((7.4, 9.4, -.6), (4.6, 7.8, 5.0)), 'sk', 2)] + [(ell((sx * 2.5, 8.2 - i * 3.6, 3.6), (2.9, 2.2, 3.0)), 'sk', 3 + i * 2 + (sx > 0)) for i in range(3) for sx in (-1, 1)] + [(ell((0, 4, 0), (6.6, 8, 5.2)), 'sk', 2)]
    p.append(([flesh(T, 1.6, wd=0, sm_=.5, seam='own')], R.T(O0), R.B, 30))
    # 파도 옷: 허리에서 넓어지며 감아 도는 물결 · 마루마다 거품
    ph = lambda x, y, z: np.sin(np.arctan2(x, z) * 3 - y * .42 + .4)
    p.append(([(skirt(22, 7.4, 15.0, (-2, 0), 1.4, 3, 1.6, .82), 'wa', ink((lambda x, y, z: ph(x, y, z) < -.35, '-1', None), (lambda x, y, z: ph(x, y, z) > .72, '+1', None), (lambda x, y, z: ph(x, y, z) > .93, 3, 'hr'), (lambda x, y, z: (y < -18.6 + 1.4 * np.sin(np.arctan2(x, z) * 6)), 2, 'hr')))], R.T((0, 1, 0)), R.G, 34))
    for (x, z, s_, d) in ((-14.5, 4, 1.15, -1), (13.5, 7, 1.0, 1), (-6, 12, .8, -1), (5.5, 12.5, .72, 1)):      # 밑에서 말려 오르는 물마루
        q = [(0, 0, 0), (d * 3.4 * s_, 4.6 * s_, 0), (d * 2.8 * s_, 9.4 * s_, 0), (-d * 1.6 * s_, 11.2 * s_, 0), (-d * 4.0 * s_, 8.4 * s_, 0)]
        p.append(([(lock(q, 3.6 * s_, .7), 'wa', ink((lambda x, y, z, s_=s_: y > 9.6 * s_, 3, 'hr'), (lambda x, y, z, s_=s_, d=d: (np.sin((x * d + y) * 1.0) > .75), '+1', None), (lambda x, y, z: y < 1.4, 2, 'hr')))], V(x, 0, z), G0, 18))
    p.append(([(tor((0, .4, 0), 7.2, 2.0), 'br', ink((lambda x, y, z: near(np.sin(np.arctan2(x, z) * 9), 1, .3), '-2', None))), (ell((0, .4, 7.4), (3.4, 3.2, 1.6)), 'br', ink((lambda x, y, z: np.hypot(x, y - .4) < 1.7, 1, 'gl')))], R.T(O0), R.B, 16))
    # 팔: 굵은 근육 · 청동 팔 가리개
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; Fu, Ff = frame(s, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s), np.linalg.norm(h - e)
        A_ = [(loc(cap((0, 0, 0), (0, l1, 0), 4.4, 3.6), s, Fu), 'sk', 0), (loc(ell((0, l1 * .55, 1.6), (3.8, 4.6, 3.8)), s, Fu), 'sk', 1), (loc(ell((0, 2.6, 0), (4.2, 5.2, 4.0)), e, Ff), 'sk', 2)] + fist(h + Ff @ V(0, -1.0, 0), Ff, sx, .66, 1.0, 'sk')
        p.append(([flesh(at(e, A_), 1.0, wd=0, sm_=.5, seam='own')], e, G0, 26)); p.append(([(cap((0, 4.6, 0), (0, 8.4, 0), 4.0, 3.5), 'br', ink((lambda x, y, z: near(y, 5.6, .5) | near(y, 8.6, .5), '-1', None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 5), 1, .14), '-2', None)))], e, Ff, 14))
        # 조개 어깨: 부챗살 골 · 산호 셋
        sp = R.T((sx * 13.0, 19.4, .4)); Q = R.B @ rz(-sx * .34)
        p.append(([(ell((0, 0, 0), (7.4, 5.4, 7.2)), 'br', ink((lambda x, y, z: np.sin(np.arctan2(z + .1, x * sx + 7.4) * 13) > .35, '-1', None), (lambda x, y, z: y < -2.6, 0, None), (lambda x, y, z: near(y, -1.8, .7), '+1', None)))], sp, Q, 12))
        for i, (a, b, c) in enumerate(((2.0, 9.6, 1), (5.4, 6.4, 0), (-1.6, 7.0, -1))): p.append(([(lock([(sx * a * .4, 3, c), (sx * a, b * .72, c), (sx * (a + 1.4), b, c)], 1.9, .5), 'co'), (lock([(sx * a, b * .7, c), (sx * (a - 2.2), b * .98, c)], 1.2, .5), 'co')], sp, Q, 14))
    # 머리: 깊은 눈그늘 · 콧날 · 출렁이는 긴 수염과 머리칼 · 뾰족한 청동 관
    k = 1.22; HR = R.HR; N = R.neck; h0 = len(p); E = lambda c, r: ell(tuple(v * k for v in c), tuple(v * k for v in r))
    for sx in (-1, 1): p.append(([(lock([(sx * 3.6, 10, -2), (sx * 8.0, 5.6, -3), (sx * 8.4, -1, -2), (sx * 11.4, -6.4, -1)], 4.0, .7), 'hr', ink((lambda x, y, z: np.sin(np.abs(x) * 1.5 + y * .5) > .4, '-1', None), ('' or (lambda x, y, z: z < 90), '-1', None)))], N, HR, 24))
    p.append(([(E((0, 5.8, 0), (4.9, 5.8, 5.0)), 'sk', ink((lambda x, y, z: (z > 2) & near(y, 6.2, 1.5) & (np.abs(x) > .9), 0, None))), (E((0, 5.0, 4.9), (1.1, 2.0, 1.3)), 'sk', ink((lambda x, y, z: z > -9, 3, None))), (cap((-4.2, 9.6, 4.2), (0, 8.8, 5.2), 1.1, 1.1), 'hr'), (cap((0, 8.8, 5.2), (4.2, 9.6, 4.2), 1.1, 1.1), 'hr')], N, HR, 16))
    for q, (x0, L_, w, zz) in enumerate(((-4.2, 9.0, 2.5, 4.4), (4.2, 9.6, 2.5, 4.4), (-1.5, 14.6, 3.0, 5.6), (1.9, 12.4, 2.9, 5.8))):      # 수염 네 가닥: 끝이 물결처럼 말린다
        sg = -1 if q % 2 == 0 else 1; p.append(([(lock([(x0 * .8, .6, zz), (x0 * 1.3 + sg * .4, -L_ * .3, zz + 1.8), (x0 * 1.1 - sg * .8, -L_ * .6, zz + 2.2), (x0 * .9 + sg * 1.2, -L_ * .9, zz + 2.2), (x0 * .8 + sg * 4.0, -L_, zz + 2.2)], w, .8), 'hr', ink((lambda x, y, z, x0=x0: near(np.sin((x - x0) * 1.6 + y * .28), -1, .5), '-1', None), (lambda x, y, z, x0=x0: near(np.sin((x - x0) * 1.6 + y * .28), 1, .3), '+1', None)))], N, HR, 24))
    p.append(([(lock([(-4.2, .8, 5.0), (0, 2.6, 6.6), (4.2, .8, 5.0)], 1.3, 1.3), 'hr', ink((lambda x, y, z: z > -9, 3, None)))], N, HR, 12))
    cr = [(tor((0, 12.6, -.8), 5.4, 1.5), 'br', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 8) > .6, 3, 'co')))]
    for i, a in enumerate((-1.75, -.9, 0, .9, 1.75)): h_ = (7.0, 4.6, 9.4, 4.6, 7.0)[i]; d = V(sin(a), 0, cos(a)); cr.append((lock([d * 5.4 + V(0, 12.6, -.8), d * 6.6 + V(0, 12.6 + h_ * .55, 0), d * 6.2 + V(0, 12.6 + h_, 0)], 1.9, .4), 'br'))
    cr.append((gem((0, 13.2, 4.8), 1.7, 2.4), 'gl', ink((lambda x, y, z: z > -9, 1, None)))); p.append((cr, N, HR, 28))
    p[h0:] = grow(p[h0:], 1.16)
    tr = [(cap((-5.8, 27, 0), (5.8, 27, 0), 1.6, 1.6), 'br'), (gem((0, 23.4, 0), 3.0, 3.6), 'br')]
    for x in (-6.2, 0, 6.2): tr += [(lock([(x, 27, 0), (x * 1.18, 33, 0), (x * 1.0, 40 + (4 if not x else 0), 0)], 1.9, .4), 'br', ink((lambda x_, y, z: y > (35 if x else 33), 2, 'gl'), (lambda x_, y, z: y > (38 if x else 37), 3, 'gl')))]
    for x in (-1, 1): tr.append((lock([(x * 6.8, 34, 0), (x * 9.6, 31.4, 0)], 1.3, .4), 'br'))
    p.append(([(cap((0, -31, 0), (0, 26, 0), 1.15, 1.15), 'br', ink((lambda x, y, z: np.sin(y * .8) > .8, '-2', None), (lambda x, y, z: x < -.3, '+1', None))), *tr], R.arm['r'][2] + V(0, 0, .5), frame(O0, V(.06, 1, .02)), 52))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ V(sx * 2.9, 7.4, 8), [(0, 0, '#ffffff'), (sx, 0, '#4cd4e8'), (-sx, 0, '#0a1420')], True)
    return im

def b85():     # 전갈 채찍꾼: 깊은 두건 · 붉게 날리는 목도리 · 전갈 껍질 어깨 · 해진 긴 옷 · 마디진 꼬리 채찍
    setup(132, 112, 52, 98, {'cl': ['#20141e', '#402630', '#683e3a', '#946048', '#c48e5e'], 'dk': ['#0e0a14', '#1c1622', '#302634', '#4c3e4a', '#705c60'], 'wr': ['#42302e', '#765c4c', '#a88a68', '#d4ba8c', '#f4e4bc'], 'ch': ['#240c1a', '#541a26', '#8c3028', '#c85c30', '#f4a04c'], 'wh': ['#2c0c1c', '#5c1628', '#982a30', '#cc4c3c', '#f08858'], 'gl': ['#c8581c', '#ff9a2c', '#ffdc74', '#fffbe0', '#ffffff']}, outline=(12, 7, 14), yaw=.62, pitch=.13, rim=('cl', 'ch', 'wh', 'wr'), z=.80)
    D = dict(hip=24, hw=4.2, sh=(10.8, 16.4), neck=17.4, arm=(9.6, 10), leg=(12, 11.6), ank=2.4); P = {**STAND, 'pel': (0, -2.4, 0), 'lean': .22, 'twist': -.18, 'hl': (-14, 2, 8), 'hr': (17, 15, 5), 'fl': (-7.6, 0, -6), 'fr': (7.0, 0, 8), 'head': (-.20, .0, 0)}; R = Rig(D, P); p = []
    for i, (Q, w) in enumerate((((( 2, 17, -5), (-9, 21, -9), (-20, 18, -13), (-31, 24, -16)), 4.4), (((1, 15, -5), (-8, 13.6, -9), (-17, 8.6, -12), (-27, 10.6, -14)), 3.8))):      # 목도리 두 자락
        F = loft([(*Q[0], w * .8, 1.6), (*Q[1], w, 1.5), (*Q[2], w * .86, 1.2), (*Q[3], .7, .6)], 16); p.append(([(F, 'wh', lm(F, (lambda t, v, x, y, z: near(np.sin(v * 5 + t * 7), 1, .3), '+1', None), (lambda t, v, x, y, z: near(np.sin(v * 5 + t * 7), -1, .3), '-1', None), (lambda t, v, x, y, z: t > .93, 1, None)))], R.T(O0), R.G, 60))
    # 긴 옷 · 다리
    cape(p, R, P, 'cl', 9.5, 15, 35, back=-3.4, ph=1.2, sway=-5, top=14, n=9, rag=5, th=1.0, rules=((lambda x, y, z: near(np.sin(x * .8 + y * .15), 1, .35), '+1', None), (lambda x, y, z: near(np.sin(x * .8 + y * .15), -1, .35), '-1', None), (lambda x, y, z: y < -12, '-1', None)))
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(-.1) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.6, 3.6), 'dk'), (ell((0, l1 * .5, 1), (4.4, 5, 4.2)), 'dk')], a, frame(a, kn, kf), 18))
        p.append(([(cap((0, 0, 0), (0, l2, 0), 3.5, 2.7), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x * .8) > .45, '-2', None))), (ell((0, .4, 1.8), (3.5, 3.6, 2.6)), 'ch', ink((lambda x, y, z: near(y, .4, .5), 0, None)))], kn, frame(kn, f, kf), 16)); p.append(([(box((0, -.4, 2.0), (3.1, 2.0, 5.0), 1.2, .2), 'dk', ink((lambda x, y, z: z > 5, '+1', None))), (cone((-1.4, -.6, 6), (-1.6, -1.4, 9), 1.2, .3), 'ch'), (cone((1.4, -.6, 6), (1.6, -1.4, 9), 1.2, .3), 'ch')], f, FR, 11))
    p.append(([(skirt(15, 6.6, 10.5, (0, 0), 1, 5, 7, .8), 'cl', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .5, '-1', None), (lambda x, y, z: (z > 0) & (np.abs(x) < 2.8), 0, 'dk')))], R.T((0, 1.6, 0)), R.G @ ry(-.1), 24))
    # 몸통: 붕대 감은 배 · 껍질 가슴판 · 엇갈린 띠
    p.append(([(ell((0, 5.6, 0), (7.2, 7.0, 5.4)), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x * .5) > .4, '-2', None))), (ell((0, 13.0, 0), (10.4, 6.4, 6.8)), 'dk'), (box((0, 12.0, 4.6), (6.8, 5.0, 2.6), 1.6, .4), 'ch', ink((lambda x, y, z: near(y + np.abs(x) * .4, 14.4, .6) | near(y + np.abs(x) * .4, 11, .6) | (near(x, 0, .5)), 0, None))), (tor((0, .8, 0), 6.8, 1.7), 'dk', ink((lambda x, y, z: (z > 3) & (np.abs(x) < 2.4), 3, 'ch')))], R.T(O0), R.B, 26))
    # 팔: 붕대 · 쇠빛 장갑 / 어깨: 겹친 전갈 껍질과 가시
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.8, 3.2), 'dk')], s_, Fu, 16)); p.append(([(cap((0, 0, 0), (0, l2 * .7, 0), 3.4, 2.9), 'wr', ink((lambda x, y, z: np.sin(y * 1.9 + x) > .4, '-2', None)))], e, Ff, 16)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -1.6, 0), Ff, sx, .72, 1.0, 'wr')), .6, wd=0, sm_=.3, seam='own')], h, G0, 12))
        big_ = 1.18 if sx > 0 else .92
        for n_ in (2, 1, 0): c = V(sx * (1.6 + n_ * 1.7), 1.6 - n_ * 3.0, 0) * big_; r_ = (7.0 - n_ * .9) * big_; p.append(([(ell(O0, (r_, 3.9 * big_, r_)), 'ch', ink((lambda x, y, z, q=3.9 * big_: y < -q * .30, 0, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x) * 5), 1, .10), '-1', None))), *([(cone((sx * 2.4, 2.6, d), (sx * 6.0, 8.4 - abs(d), d * 1.6), 1.7, .3), 'ch') for d in (-2.4, 2.4)] if n_ == 0 else [])], R.T((sx * 10.4, 17.4, .4)) + R.B @ c, R.B @ rz(-sx * (.2 + n_ * .28)), 14))
    # 두건 · 붕대 감은 얼굴 · 목도리 뭉치
    HR = R.HR; N = R.T((0, 17.4, 2.0)); K = 1.12; h0 = len(p); fc = lambda x, y, z: np.hypot(x / 4.6, (y - 5.4) / 4.8)
    p.append(([(ell((0, 6.4, -.6), (6.6, 6.8, 6.8)), 'cl', ink((lambda x, y, z: (z > 0) & near(fc(x, y, z), 1.18, .20), '+1', None), (lambda x, y, z: (z > 0) & (fc(x, y, z) < 1), 0, 'dk'), (lambda x, y, z: (z > 0) & (fc(x, y, z) < .94) & (y < 4.0), 2, 'wr'), (lambda x, y, z: (z > 0) & (fc(x, y, z) < .94) & (y < 4.0) & (np.sin(y * 2.2 + x * .7) > .5), 0, 'wr'), (lambda x, y, z: (z < 1) & near(np.sin(y * .8 - z * .6), 1, .15), '-1', None))), (lock([(0, 12.4, 2.6), (0, 13.4, -3.6), (0, 11.4, -10.4)], 3.4, .8), 'cl'), (lock([(0, 13.0, 1), (0, 13.6, 4.4), (0, 11.6, 7.6)], 2.4, .9), 'cl')], N, HR, 24))
    p.append(([(tor((0, 0, .6), 6.0, 3.1), 'wh', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + y * 1.3) > .5, '-1', None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + y * 1.3) < -.7, '+1', None)))], N, HR, 14)); p[h0:] = grow(p[h0:], K)
    # 채찍: 크게 휘었다가 땅을 쓸고 침이 고개를 든다 · 마디마다 껍질
    h = R.arm['r'][2]; fr = L.VIEW.T; W = [h + fr @ V(*q) for q in ((-1.6, -4.6, 0), (1.4, 4, 2), (8.6, 12, 2), (19, 13, 2), (26, 5, 2), (24.4, -6, 3), (16.4, -14, 4), (15.6, -23, 5), (24, -30, 5), (33, -27.6, 5), (36, -20.6, 5))]
    F = loft([(*q, 1.7 + .10 * i, 1.7 + .1 * i) for i, q in enumerate(W)], 54); p.append(([(F, 'ch', lm(F, (lambda t, v, x, y, z: np.sin(t * 118) > .35, 0, None), (lambda t, v, x, y, z: t < .07, 1, 'dk')))], O0, G0, 130))
    e = W[-1]; p.append(([(ell((0, 1.4, 0), (3.4, 3.7, 3.0)), 'ch'), (lock([(-.4, 3.6, 0), (-3.0, 8.0, 0), (-8.0, 8.4, 0)], 2.0, .3), 'gl', ink((lambda x, y, z: z < 90, 1, None), (lambda x, y, z: x < -3.4, 2, None)))], e, fr, 16))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ (V(sx * 2.5, 6.4, 7.4) * K), [(0, 0, '#fffbe0'), (sx, 0, '#ff9a2c')], True)
    return im

def b90():     # 파라오: 넓게 퍼진 두건 · 깨진 금 가면 속 어둠 · 엇갈린 갈고리와 도리깨 · 등 뒤 금날개 · 바닥에 닿지 않는 붕대 자락
    setup(128, 116, 62, 104, {'gd': ['#40200e', '#80481a', '#c08028', '#f0bc48', '#fff0a0'], 'bu': ['#0c1238', '#162a68', '#24509c', '#4488c8', '#90d0ec'], 'wr': ['#2e2632', '#5c4c4c', '#90806a', '#c4b28c', '#ece0b8'], 'dk': ['#07060e', '#121020', '#221c30', '#382e44', '#564860'], 'rd': ['#3c0c1c', '#701c28', '#b03830', '#e06c44', '#f8b070'], 'gl': ['#0c6c60', '#28d49c', '#a8ffd8', '#ffffff', '#ffffff']}, outline=(12, 7, 16), yaw=.24, pitch=.10, rim=('gd', 'bu', 'wr'), z=.80)
    D = dict(hip=26, hw=4, sh=(10.8, 16.0), neck=19.4, arm=(9.4, 9.8), leg=(10, 10), ank=2); P = {**STAND, 'pel': (0, 0, 0), 'lean': .04, 'hl': (6.0, 6.6, 8.6), 'hr': (-6.0, 4.6, 9.0), 'el': (-1.6, -.9, .1), 'er': (1.6, -.9, .1), 'fl': (-4, 0, 0), 'fr': (4, 0, 0), 'head': (.02, -.08, 0)}; R = Rig(D, P); p = []
    # 날개: 어깨 뒤에서 펴 내린 깃 세 겹 (파랑 → 금 → 청록 끝)
    for sx in (-1, 1):
        w = []
        for i in range(7):
            a = 1.02 - i * .27; L_ = 25 - abs(i - 2) * 1.5; d = V(sx * cos(a), sin(a), 0); n = V(-d[1], d[0], 0) * sx; b = V(sx * 5.5, 12.0 - i * .7, -5.6 - i * .28)
            F = loft([(*b, 2.6, .8), (*(b + d * L_ * .45), 3.2, .8), (*(b + d * L_ * .82 - n * .8), 2.7, .7), (*(b + d * L_ - n * 2.2), .7, .4)], 12)
            w.append((F, 'gd', lm(F, (lambda t, v, x, y, z: t < .80, '-1', 'bu'), (lambda t, v, x, y, z: near(t, .50, .04), 1, 'gd'), (lambda t, v, x, y, z: t < .46, 0, 'bu'), (lambda t, v, x, y, z: near(v, .1, .22) & (t > .5) & (t < .78), 2, 'bu'), (lambda t, v, x, y, z, sx=sx: v * sx < -.55, '-2', None))))
        p.append((w, R.T(O0), R.B, 44))
    # 관처럼 좁아지는 아랫몸: 금 앞치마 · 붕대 · 해진 자락
    for q, (x, z, L_) in enumerate(((-4.6, 0, 27), (4.4, 1, 24), (0, 2.6, 30), (-7.0, -2, 19), (7.2, -2, 20))): p.append(([(lock([(x * .8, 0, z), (x * 1.0, -L_ * .4, z - .6), (x * .7 - 1.6, -L_ * .76, z - 3), (x * .5 - 4.4, -L_, z - 6)], 5.2 if q < 3 else 3.6, .5), 'wr', ink((lambda x_, y, z_, q=q: np.sin(y * 1.45 + x_ * .6 + q) > .52, '-2', None)))], R.T(O0), R.G, 40))
    p.append(([(skirt(13, 7.0, 9.6, (0, 0), 0, 4, .4, .82), 'gd', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 13) > .25, '-1', None), (lambda x, y, z: y < -10.8, 2, 'bu'))), (box((0, -8, 7.6), (3.3, 9.4, 1.0), .5), 'bu', ink((lambda x, y, z: np.abs(x) > 2.4, 3, 'gd'), (lambda x, y, z: (np.sin(y * 1.5) > .5) & (np.abs(x) < 2.4), 2, 'gd'), (lambda x, y, z: y < -16, 2, 'gd'))), (tor((0, .4, 0), 7.0, 1.9), 'gd'), (ell((0, .4, 7.6), (3.0, 2.6, 1.6)), 'gl', ink((lambda x, y, z: z > -9, 0, None), (lambda x, y, z: y > .8, 1, None)))], R.T((0, 1, 0)), R.G, 24))
    p.append(([(ell((0, 9.6, 0), (9.4, 8.6, 6.2)), 'wr', ink((lambda x, y, z: np.sin(y * 1.5 + x * .5) > .4, '-2', None)))], R.T(O0), R.B, 20))
    p.append(([(lambda q: np.maximum((np.hypot(q[:, 0] / 1.22, q[:, 2]) - (5.4 + np.clip(19.4 - q[:, 1], 0, 9) * .98)) * .6, np.maximum(q[:, 1] - 19.4, 12.6 - q[:, 1] + .10 * np.abs(q[:, 0]))), 'gd', ink((lambda x, y, z: near(y + .12 * np.abs(x), 17.8, .55), 2, 'bu'), (lambda x, y, z: near(y + .12 * np.abs(x), 15.8, .6), 1, 'gd'), (lambda x, y, z: near(y + .12 * np.abs(x), 14.4, .3), 0, None), (lambda x, y, z: (y + .12 * np.abs(x) < 14.0) & (np.sin(np.arctan2(x, z) * 16) > .3), 1, 'gd')))], R.T(O0), R.B, 26))
    # 팔 엇갈림 + 갈고리 · 도리깨
    for k, sx in (('r', 1), ('l', -1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e); bn = ink((lambda x, y, z: np.sin(y * 1.7 + x) > .45, '-2', None))
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.8, 3.2), 'wr', bn), (ell((0, 1.4, 0), (5.0, 4.2, 4.8)), 'gd', ink((lambda x, y, z: near(y, 3.6, .7), 2, 'bu')))], s_, Fu, 16)); p.append(([(cap((0, 0, 0), (0, l2, 0), 3.2, 2.7), 'wr', bn), (cap((0, l2 * .45, 0), (0, l2 * .82, 0), 3.6, 3.3), 'gd', ink((lambda x, y, z, l2=l2: near(y, l2 * .62, .7), 2, 'bu')))], e, Ff, 16)); p.append(([(ell((0, 1.6, 0), (2.9, 3.0, 2.9)), 'dk', ink((lambda x, y, z: z < 90, '+1', None), (lambda x, y, z: near(np.sin(x * 2.4), 1, .2), 0, None)))], h, Ff, 7))
    # 두건과 가면
    HR = R.HR; N = R.neck; h0 = len(p)
    nem = puffy([(0, 14.4), (5.2, 13.2), (7.4, 9.6), (9.6, 3), (13.0, -5.6), (7.0, -7.6), (4.4, -1.6), (-4.4, -1.6), (-7.0, -7.6), (-13.0, -5.6), (-9.6, 3), (-7.4, 9.6), (-5.2, 13.2)], 5.2, 5)
    p.append(([(nem, 'gd', ink((lambda x, y, z: np.sin((y + np.abs(x) * .42) * .98 + 1.2) > .52, 1, 'bu'), (lambda x, y, z: z < -2, 0, 'bu'), (lambda x, y, z: near(y + x * x * .045, 10.2, .9) & (np.abs(x) < 6) & (z > 0), 3, 'gd')))], N, HR, 26))
    ck = lambda x, y: x + .7 * np.sin(y * 1.9) - .24 * (y - 4)      # 가면이 깨진 금
    p.append(([(ell((0, 4.4, 3.4), (5.3, 6.4, 4.6)), 'gd', ink((lambda x, y, z: (z > 2) & near(y - .10 * np.abs(x), 5.0, 1.0) & (np.abs(x) > 1.0) & (np.abs(x) < 4.6), 0, 'dk'), (lambda x, y, z: (z > 2) & near(y, 7.2, .45) & (np.abs(x) > .8) & (np.abs(x) < 4.4), 1, 'bu'), (lambda x, y, z: (z > 2) & near(y, 1.2, .5) & (np.abs(x) < 1.7), 0, None), (lambda x, y, z: (ck(x, y) > 1.9) & (y < 8.4) & (z > 0), 0, 'dk'), (lambda x, y, z: near(ck(x, y), 1.6, .4) & (y < 8.4) & (z > 0), 4, 'gd'))), (box((0, 3.8, 7.0), (.9, 2.0, 1.0), .4), 'gd', ink((lambda x, y, z: z > -9, 3, None))), (lock([(0, -1.6, 6.4), (0, -5.0, 7.2), (0, -9.0, 8.6)], 1.25, 1.1), 'bu', ink((lambda x, y, z: np.sin(y * 1.5) > .5, 2, 'gd')))], N, HR, 18))
    p.append(([(lock([(0, 10.6, 5.0), (0, 13.4, 6.8), (0, 16.0, 5.6), (0, 18.0, 6.6), (0, 17.6, 8.4)], 1.0, 1.0), 'gd'), (ell((0, 15.8, 5.8), (2.0, 2.0, .9)), 'gd', ink((lambda x, y, z: near(x, 0, .6), 1, 'rd')))], N, HR, 26)); p[h0:] = grow(p[h0:], 1.24)
    im, pt = L.down(*L.march(p)); K = 1.24
    stamp(im, pt, {0}, N + HR @ (V(-2.7, 5.0, 8) * K), [(0, 0, '#a8ffd8'), (-1, 0, '#28d49c')], True); stamp(im, pt, {0}, N + HR @ (V(3.0, 5.0, 8) * K), [(0, 0, '#ffffff'), (1, 0, '#a8ffd8'), (0, 1, '#28d49c'), (1, -1, '#28d49c')], True); return im

def b95(v=0):     # 별자리 궁수: 근육 진 말 몸에 별자리 · 금 마갑 · 별구름 갈기와 꼬리 · 뿔 투구 · 별빛 활
    setup(150 if v else 136, 116, 60, 102, {'nt': ['#080a22', '#141c48', '#243474', '#3e58a4', '#7c9ce0'], 'ne': ['#1e0c40', '#441c68', '#7c3090', '#bc58ac', '#f4a4cc'], 'gd': ['#3c2418', '#7c5428', '#bc8c3c', '#eccc70', '#fff6c8'], 'gl': ['#3c7cd0', '#84ccff', '#d8f8ff', '#ffffff', '#ffffff']} if not v else {'nt': ['#08070f', '#17152a', '#2c2946', '#4a4668', '#8480a0'], 'ne': ['#0e2458', '#1c4c9c', '#3c8cd8', '#8cdcf8', '#ecffff'], 'gd': ['#2c2638', '#5c5468', '#9890a0', '#d4ccd4', '#ffffff'], 'gl': ['#2c74d0', '#64c8ff', '#d0f8ff', '#ffffff', '#ffffff']}, outline=(8, 6, 20), yaw=0, pitch=0, rim=('nt', 'gd', 'ne'), z=.62 if v else .67)
    p = []; SR = (lambda x, y, z: star(x, y, .968), 2, 'gl')
    def leg(Q, r, back, at_, dk):      # 넓적다리 → 정강이 → 털 → 발굽
        A_ = [(cap(Q[0], Q[1], r, r * .62), 'nt', 0), (cap(Q[1], Q[2], r * .58, r * .32), 'nt', 1), (cap(Q[2], Q[3], r * .34, r * .32), 'nt', 2)]
        ex = ((lambda x, y, z: z < 99, '-1', None),) if dk else ()
        p.append(([flesh(A_, 1.2, ex, wd=0, sm_=.35, seam='own')], at_, G0, 40)); d = V(*Q[3]) - V(*Q[2]); d /= np.linalg.norm(d); q3 = V(*Q[3])
        p.append(([(lock([q3 - d * 2.2, q3 + V(-2.6, .8, 0), q3 + V(-5.4, 2.6, 0)], r * .40, .3), 'ne', ink(*(((lambda x, y, z: z < 99, '-1', None),) if dk else ()))), (cap(q3 + d * .4, q3 + d * 3.0, r * .32, r * .44), 'gd', ink(*(((lambda x, y, z: z < 99, '-1', None),) if dk else ()))), *([(cap(V(*Q[1]) + (V(*Q[2]) - V(*Q[1])) * .25, V(*Q[1]) + (V(*Q[2]) - V(*Q[1])) * .8, r * .46, r * .37), 'gd', ink((lambda x, y, z: near(np.sin(y * 1.1), 1, .12), '-2', None)))] if not dk else [])], at_ + V(0, 0, .8), G0, 44))
    leg([(11, 27, 0), (21, 20, 0), (26, 10, 0), (22.6, 4.6, 0)], 5.4, 0, V(2, 0, -5), 1); leg([(-19, 27, 0), (-14.6, 16.6, 0), (-22.4, 9.6, 0), (-19.0, 2.6, 0)], 6.2, 1, V(7, 0, -5), 1)
    T = []      # 꼬리: 별구름이 불꽃처럼 흐른다
    for i, (l, h, b) in enumerate(((27, 4, 9), (25, -6, 7), (20, -15, 4), (13, -20, 1))): F = loft([(-25, 33, 0, 2.2, 1.6), (-25 - l * .38, 34 + b, 0, 3.8, 2), (-25 - l * .74, 33 + h * .55 + b * .5, 0, 3.0, 1.6), (-25 - l, 33 + h, 0, .5, .5)], 14); T.append((F, 'ne', lm(F, (lambda t, v, x, y, z: near(np.sin(v * 4 + t * 6), 1, .25), '+1', None), (lambda t, v, x, y, z: near(np.sin(v * 4 + t * 6), -1, .25), '-1', None), (lambda t, v, x, y, z: star(x, y, .955), 3, 'gl'))))
    p.append((T, O0, G0, 70))
    B_ = [(ell((-18, 29.6, 0), (9.6, 9.4, 7.6)), 'nt', 0), (ell((-6, 29.0, 0), (12, 7.6, 7.0)), 'nt', 1), (ell((8.4, 30.6, 0), (9.0, 9.6, 7.6)), 'nt', 2), (ell((12.4, 38, 0), (5.6, 7.4, 5.6)), 'nt', 2)]
    cons = [(-23, 31), (-16.6, 26.0), (-9, 31.6), (-2.4, 26.6)]
    p.append(([flesh(B_, 3.0, (SR, (lambda x, y, z: (seg_(cons, x, y) < .55) & (z > 0), 0, 'gl'), *[(lambda x, y, z, a=a_, b=b_: (np.hypot(x - a, y - b) < 1.35) & (z > 0), 3, 'gl') for a_, b_ in cons]), wd=0, sm_=.35, seam='own')], O0, G0, 60))
    # 가슴 마갑 · 안장 띠
    p.append(([(puffy([(3.0, 38), (9, 41), (16.4, 38.4), (18.6, 31), (15.4, 24.4), (10.6, 22.4), (8.6, 27), (4.6, 31)], 8.6, 6), 'gd', ink((lambda x, y, z: near(poly_edge(x, y), 0, 1.1), '+1', None), (lambda x, y, z: near(x + y * .8, 40.6, .6) | near(x + y * .8, 34.4, .6), 0, None), (lambda x, y, z: np.hypot(x - 12, y - 33) < 1.8, 2, 'gl')))], V(0, 0, 1.0), G0, 60))
    leg([(11, 27, 0), (23.6, 25.6, 0), (29.6, 16.4, 0), (24.0, 12.0, 0)], 6.0, 0, V(-1, 0, 6), 0); leg([(-19, 27, 0), (-12.6, 17.0, 0), (-21.4, 9.6, 0), (-17.6, 2.6, 0)], 7.2, 1, V(-4, 0, 6), 0)
    # 상체: 굵은 몸통 · 앞팔은 활을 밀고 · 뒤팔은 시위를 당긴다
    U = V(12.6, 42, 0); Yb = 14.6
    p.append(([flesh([(cap((3, 13, -4), (12, 15, -4), 3.5, 2.8), 'nt', 0), (cap((12, 15, -4), (21.4, Yb, -3), 2.8, 2.2), 'nt', 1), (ell((22.4, Yb, -2.6), (2.5, 2.7, 2.4)), 'nt', 2)], .8, wd=0, sm_=.4, seam='own'), (cap((13.6, 15, -4), (19.6, Yb, -3), 3.0, 2.6), 'gd', ink((lambda x, y, z: near(np.sin(x * 1.2), 1, .15), '-2', None)))], U, G0, 34))
    p.append(([flesh([(ell((0, 2, 0), (5.0, 6.4, 4.8)), 'nt', 0), (ell((1.4, 10.6, 0), (7.4, 7.0, 6.0)), 'nt', 1), (ell((.6, 15.4, 0), (5.4, 3.6, 4.6)), 'nt', 2)], 2.0, (SR,), wd=0, sm_=.35, seam='own'), (tor((.2, -1.4, 0), 5.2, 1.7), 'gd'), (cap((-4, 5, 4.4), (7.6, 14, 4.4), 1.5, 1.5), 'gd', ink((lambda x, y, z: near(np.sin(x * 1.4), 1, .15), '-2', None)))], U, G0, 26))
    H = U + V(3.4, 21.4, 0); h0 = len(p)
    p.append(([(lock([(-1.4, 3.4 - i * 2.2, 0), (-7.6 - i * .2, 7.0 - i * 3.2, 0), (-14.6 + i * .8, 9.4 - i * 4.8, 0), (-20.4 + i * 1.6 + (i % 2) * 2.4, 7.4 - i * 5.2, 0)], 3.4, .35), 'ne', ink((lambda x, y, z, i=i: near(np.sin(y * 1.2 + x * .5 + i), 1, .28), '+1', None), (lambda x, y, z: star(x, y, .97), 3, 'gl'))) for i in range(5)], H, G0, 34))
    p.append(([(puffy([(-4.6, -2.8), (-5.2, 2.6), (-2.4, 6.4), (2.6, 6.6), (5.4, 3.4), (5.8, -.6), (3.2, -5.2), (-1, -4.8)], 4.8, 4), 'gd', ink((lambda x, y, z: (x > .4) & near(y - .9 + .10 * x, 0, 1.25), 0, 'nt'), (lambda x, y, z: near(x - .0, 0, .5) & (y < -.4), 0, None), (lambda x, y, z: near(y - 3.0, 0, .5), '-2', None))), (lock([(-1.4, 5.4, 2), (-3.8, 10.6, 2), (-9.4, 14.6, 2), (-14.6, 14.6, 2)], 2.0, .4), 'gd'), (lock([(2.0, 5.8, -2), (2.4, 11.4, -2), (-1.4, 17.0, -2), (-6, 18.6, -2)], 1.7, .4), 'gd', ink((lambda x, y, z: z < 99, '-1', None)))], H, G0, 28)); p[h0:] = grow(p[h0:], 1.08)
    if not v:
        by = lambda a: V(17.6 + 8.4 * cos(a * 1.05), Yb + 24 * sin(a), 0); bw = loft([(*by(a)[:2], 0, 2.1 - 1.1 * abs(a) / 1.2 + (.5 if abs(a) < .2 else 0), 1.4) for a in np.linspace(-1.2, 1.2, 15)], 30)
        tp, bt, hd = by(1.2), by(-1.2), V(-5.0, Yb + .2, 0)
        p.append(([(bw, 'gd', lm(bw, (lambda t, v, x, y, z: near(np.sin(t * 34), 1, .12), '-2', None), (lambda t, v, x, y, z: np.abs(t - .5) > .40, 1, 'gl'), (lambda t, v, x, y, z: np.abs(t - .5) > .46, 2, 'gl'))), (lock([by(.75), by(.75) + V(5, 2.6, 0), by(.9) + V(5.4, 6.4, 0)], 1.4, .3), 'gd'), (lock([by(-.75), by(-.75) + V(5, -2.6, 0), by(-.9) + V(5.4, -6.4, 0)], 1.4, .3), 'gd')], U + V(0, 0, 3), G0, 50))
        p.append(([(cap(tp, hd, .45, .45), 'gl', ink((lambda x, y, z: z < 99, 1, None))), (cap(bt, hd, .45, .45), 'gl', ink((lambda x, y, z: z < 99, 1, None)))], U + V(0, 0, 5), G0, 50))
        p.append(([(cap((-6, Yb, 0), (30, Yb - .2, 0), .75, .75), 'gl', ink((lambda x, y, z: z < 99, 2, None))), (puffy([(28, Yb - 3.4), (37, Yb), (28, Yb + 3.4), (30, Yb)], 1.2, 1.4), 'gl', ink((lambda x, y, z: z < 99, 3, None)))], U + V(0, 0, 7), G0, 50))
        p.append(([flesh([(cap((0, 13.4, 5), (-10.4, 17.0, 7), 3.8, 3.0), 'nt', 0), (cap((-10.4, 17.0, 7), (-4.4, Yb, 9), 2.8, 2.2), 'nt', 1), (ell((-4.2, Yb, 9.4), (2.4, 2.6, 2.2)), 'nt', 2)], .8, wd=0, sm_=.4, seam='own'), (cap((-9.4, 16.6, 7.2), (-6.4, 15.4, 8.4), 3.2, 2.7), 'gd'), (ell((.6, 14.4, 5), (5.4, 4.8, 4.6)), 'gd', ink((lambda x, y, z: near(y - 12.4, 0, .5), 0, None), (lambda x, y, z: near(y - 15.4, 0, .5), '-2', None)))], U, G0, 34))
    else:
        A0 = U + V(0, 0, 0); Q = rz(-.10)
        p.append(([(lock([(-24, 0, 0), (-16, 0, 0), (-6, 0, 0)], 1.3, 1.6), 'gd'), (lock([(-2, 0, 0), (2, 0, 0)], 4.6, 3.8), 'gd', ink((lambda x, y, z: near(x, -2, 1), '-2', None))), (lock([(2, 0, 0), (22, 0, 0), (46, 0, 0)], 3.8, .4), 'gd', ink((lambda x, y, z: near(np.sin(x * .55 + y * .9), 1, .3), '-2', None), (lambda x, y, z: x > 28, 1, 'gl'), (lambda x, y, z: x > 36, 2, 'gl')))], U + V(6, 7.4, 8), Q, 60))
        p.append(([(lock([(30, .8, 0), (18, 5.6 + 1.5 * i, 0), (4 - 3 * i, 6.8 + 3.4 * i, 0)], 1.6, .3), 'ne') for i in range(2)] + [(lock([(30, -.8, 0), (19, -5.6, 0), (8, -7.0, 0)], 1.5, .3), 'ne')], U + V(6, 7.4, 6.5), Q, 60))
        p.append(([flesh([(cap((0, 13.4, 5), (-7.4, 7.4, 7), 4.0, 3.0), 'nt', 0), (cap((-7.4, 7.4, 7), (1.4, 7.6, 9), 3.0, 2.6), 'nt', 1), (ell((2.0, 7.8, 9.6), (2.9, 3.0, 2.6)), 'gd', 2)], .8, wd=0, sm_=.4, seam='own')], U, G0, 34))
        for i in (2, 1, 0): p.append(([(ell((-.8 - i * 1.6, 15.8 - i * 3.2, 6), (6.8 - i * .6, 4.2, 5.4)), 'gd', ink((lambda x, y, z, i=i: near(y - 14.0 + i * 3.2, 0, .6), 0, None))), *([(cone((-2, 18, 6), (-8.4, 25.4, 5), 2.2, .3), 'gd')] if i == 0 else [])], U, G0, 34))
    im, pt = L.down(*L.march(p)); stamp(im, pt, {0}, H + V(3.0, .8, 6), [(0, 0, '#ffffff'), (1, 0, '#d8f8ff'), (-1, 0, '#84ccff')], True); return im

def b951(): return b95(1)
def b952():     # 은하 나방: 날개 가득 성운 · 노려보는 별눈 무늬 · 깃털 더듬이 · 마디 배에서 새는 빛
    setup(136, 116, 68, 96, {'nt': ['#0a0820', '#1a1640', '#30286c', '#54489c', '#8c84cc'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'fu': ['#3c2c44', '#6c5868', '#a4909c', '#dcccc8', '#fffaf0'], 'gd': ['#4c3020', '#90642c', '#cc9c44', '#f4d880', '#fffac8'], 'gl': ['#2878c8', '#5cd0f4', '#c8fcff', '#ffffff', '#ffffff']}, outline=(7, 5, 18), yaw=.16, pitch=.06, rim=('nt', 'fu'), z=.74)
    p = []; C = V(0, 38, 0); neb = lambda x, y: np.sin(np.abs(x) * .24 + np.sin(y * .22) * 1.7) * np.sin(y * .25 - np.abs(x) * .16 + 1)
    UP = [(2, 2), (8, 13), (18, 24), (30, 31), (41, 33), (43, 28), (39.6, 22), (41, 16), (36, 10), (35.6, 4), (28, 0), (16, -3), (4, -4)]; LO = [(2, -2), (14, -4), (27, -5), (33, -10), (30, -15), (31.4, -21), (25, -23), (22, -30), (16.4, -37), (14.6, -29), (10, -24), (5, -14)]
    def wing(P_, sx, eye, er, vs, z0):
        Q_ = [(sx * x, y) for x, y in P_]; ed = lambda x, y: -poly2(Q_, np.stack([x, y, x * 0], 1)); ex, ey = eye
        R_ = [(lambda x, y, z: z < 99, '+0', None), (lambda x, y, z: neb(x, y) > .05, 0, 'ne'), (lambda x, y, z: neb(x, y) > .38, 1, 'ne'), (lambda x, y, z: neb(x, y) > .72, 2, 'ne'), (lambda x, y, z: star(x, y, .972), 2, 'gl')]
        R_ += [(lambda x, y, z, v=v: seg_([(sx * 3, -1), (sx * v[0], v[1])], x, y) < .5, 0, 'nt') for v in vs]
        R_ += [(lambda x, y, z: ed(x, y) < 3.6, 0, 'nt'), (lambda x, y, z: (ed(x, y) < 3.6) & (np.sin(np.arctan2(y, np.abs(x)) * 34) > .72), 3, 'gd'), (lambda x, y, z: ed(x, y) < 1.2, 2, 'nt')]
        d = lambda x, y: np.hypot((np.abs(x) - ex) * .92, y - ey) + .5 * np.sin(np.arctan2(y - ey, np.abs(x) - ex) * 5)
        R_ += [(lambda x, y, z: d(x, y) < er, 0, 'nt'), (lambda x, y, z: d(x, y) < er * .80, 2, 'gd'), (lambda x, y, z: d(x, y) < er * .58, 1, 'gl'), (lambda x, y, z: d(x, y) < er * .34, 0, 'nt')]
        return ([(puffy(Q_, 1.6, 4), 'nt', ink(*R_))], C + V(0, 0, z0), ry(-sx * .10), 60)
    for sx in (-1, 1): p.append(wing(LO, sx, (21.4, -13.6), 5.0, [(28, -14), (22, -26), (14, -30)], -4)); p.append(wing(UP, sx, (27.4, 18.4), 7.4, [(38, 29), (38, 20), (33, 6), (22, 24)], -2))
    # 배: 마디마다 빛이 샌다 · 털 두른 가슴 · 머리
    ab = loft([(0, -2, 0, 5.0, 4.6), (0, -10, 1, 5.6, 5.2), (0, -19, 1.6, 4.6, 4.2), (0, -28, 1.4, 1.0, 1.0)], 22); p.append(([(ell((0, -3, 0), (5.2, 4, 4.8)), 'fu')] + [(ell((0, -6.4 - i * 4.0, 1), (5.8 - i * .8 + (.5 if i < 2 else 0), 2.8, 5.2 - i * .7)), 'fu', ink((lambda x, y, z, i=i: near(y + 6.4 + i * 4.0, -1.9, .8), 1, 'gl'), (lambda x, y, z, i=i: near(x, 0, 1.1) & (z > 0), '-1', None))) for i in range(5)] + [(cone((0, -25, 1), (0, -31, 1), 1.8, .3), 'gl', ink((lambda x, y, z: z < 99, 1, None)))], C, G0, 40))
    p.append(([(ell((0, 3.0, 0), (7.4, 7.0, 6.0)), 'fu')] + [(lock([(cos(t) * 4.6, 3.4 + sin(t) * 4.4, 3), (cos(t) * 7.6, 3 + sin(t) * 7.2 - 1.4, 4), (cos(t) * 9.2, 1.4 + sin(t) * 8.6 - 2.6, 3)], 2.2, .4), 'fu', ink((lambda x, y, z, i=i: z < 99, '-1' if i % 2 else '+0', None))) for i, t in enumerate(np.linspace(-pi * 1.02, .02 * pi, 10))], C, G0, 18))
    for sx in (-1, 1):
        for i, (ax, ay) in enumerate(((15, -8), (12, -14))): p.append(([(lock([(sx * 5, 0, 4), (sx * (9 + i), -3 - i * 2, 8), (sx * (ax - 3), ay, 8), (sx * (ax - 5.6), ay - 5, 8)], 1.4, .5), 'fu', ink((lambda x, y, z: z < 99, '-1', None)))], C, G0, 26))
    Hh = C + V(0, 12.4, 3)
    for sx in (-1, 1):
        o = [(lock([(sx * 2.4, 3.6, 2), (sx * 7.4, 11.4, 2), (sx * 14.6, 16.6, 2), (sx * 21.4, 17.0, 2)], 1.2, .5), 'gd')]
        for i, t in enumerate(np.linspace(.2, .95, 8)): b_ = V(sx * (2.4 + 18 * t), 3.6 + 14.8 * t ** .62, 2); h_ = 4.6 * (1 - abs(t - .5)) ; o.append((lock([b_, b_ + V(sx * -1.6, h_, 0)], .95, .3), 'gd')); o.append((lock([b_, b_ + V(sx * 2.0, -h_ * .8, 0)], .95, .3), 'gd'))
        p.append((o, Hh, G0, 34))
    p.append(([(ell((0, .4, 0), (5.2, 4.8, 4.6)), 'fu', ink((lambda x, y, z: near(x, 0, .6) & (z > 1), '-1', None))), *[(ell((sx * 3.4, .6, 3.0), (2.7, 3.3, 2.5)), 'gl', ink((lambda x, y, z: z < 99, 1, None), (lambda x, y, z, sx=sx: (y > 1.4) & (np.abs(x) < 3.6), 3, None), (lambda x, y, z: y < -1.0, 0, None))) for sx in (-1, 1)], (lock([(-.0, -3.4, 4), (0, -6.4, 5), (1.4, -8.4, 5)], 1.1, .4), 'gd')], Hh, G0, 12))
    return L.down(*L.march(p))[0]
def b953():     # 부서진 달의 기사: 달돌 갑옷 · 깨진 자리에 밤이 보이고 조각이 떠 있다 · 초승달 낫도끼
    setup(140, 124, 58, 108, {'mo': ['#2c2c48', '#545878', '#8c94ac', '#c4ccd4', '#fbfbf0'], 'vo': ['#06050f', '#11102a', '#201c46', '#38306c', '#5c5098'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'gd': ['#3c2418', '#7c5428', '#bc8c3c', '#eccc70', '#fff6c8'], 'gl': ['#2c5cb0', '#64b4f4', '#c8f0ff', '#ffffff', '#ffffff']}, outline=(8, 7, 20), yaw=.62, pitch=.14, rim=('mo', 'vo', 'gd'), z=.80)
    D = dict(hip=26, hw=5.6, sh=(12.4, 17.0), neck=18.0, arm=(10, 10), leg=(13, 12.6), ank=2.6); P = {**STAND, 'pel': (0, -2, 0), 'lean': .20, 'twist': -.12, 'hl': (-15, 3.0, 9), 'hr': (17, 8, 8), 'fl': (-7.6, 0, -6), 'fr': (7.6, 0, 7), 'head': (-.10, -.12, 0)}; R = Rig(D, P); p = []
    crat = lambda x, y, z: (np.sin(x * 1.1 + 2) * np.sin(y * 1.0 + z * .7) > .72); CR = (crat, '-1', None); st = (lambda x, y, z: star(x, y, .965), 2, 'gl')
    cape(p, R, P, 'vo', 10, 19, 38, back=-5.4, ph=1.0, sway=-9, top=17, n=11, rag=8, th=.9, rules=((lambda x, y, z: near(np.sin(x * .6 + y * .12), 1, .3), '+1', None), (lambda x, y, z: np.sin(x * .3 + y * .2) * np.sin(y * .26 + 1) > .45, 1, 'ne'), (lambda x, y, z: np.sin(x * .3 + y * .2) * np.sin(y * .26 + 1) > .75, 2, 'ne'), st))
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(-.1) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.4, 3.6), 'vo'), (rock((0, l1 * .42, 1.6), (4.2, 5.0, 3.8), .74, 3 + sx), 'mo', ink(CR))], a, frame(a, kn, kf), 18))
        p.append(([(rock((0, l2 * .54, .6), (4.4, 6.0, 4.4), .72, 7 + sx), 'mo', ink(CR, (lambda x, y, z: near(x + np.sin(y * 1.3) * .7, .6, .4) & (z > 0), 0, None))), (rock((0, .2, 2.6), (3.8, 3.6, 2.8), .70, 5), 'mo'), (tor((0, l2 * .9, 0), 3.6, 1.2), 'gd')], kn, frame(kn, f, kf), 17)); p.append(([(box((0, -.4, 2.2), (3.9, 2.4, 6.0), 1.0, .3), 'mo', ink((lambda x, y, z: near(z, 4, .5), 0, None)))], f, FR, 13))
    # 몸통: 왼쪽 옆구리가 깨져 밤하늘이 보인다
    hole = lambda x, y, z: x * .8 + y * .55 + np.sin(y * 1.9) * 1.0 < -1.4
    p.append(([(box((0, 11.4, 0), (10.4, 7.6, 7.0), 1.6, .4), 'mo', ink(CR, (lambda x, y, z: near(x, 0, .5) & (z > 0) & (y > 5), 0, None), (lambda x, y, z: near(y - np.abs(x) * .4, 7.4, .5) & (z > 0), 0, None), (lambda x, y, z: hole(x - 0, y - 9, z), 1, 'vo'), (lambda x, y, z: hole(x, y - 9, z) & (np.sin(x * .9) * np.sin(y * .8) > .3), 1, 'ne'), (lambda x, y, z: hole(x, y - 9, z) & star(x, y, .9), 2, 'gl'), (lambda x, y, z: near((x * .8 + (y - 9) * .55 + np.sin((y - 9) * 1.9) * 1.0), -1.0, .55), 1, 'gl'))), (ell((0, 3.2, 0), (6.2, 5.4, 5.0)), 'vo', ink(st)), (tor((0, .6, 0), 6.8, 1.8), 'gd'), (box((0, -5.4, 5.6), (3.2, 7.4, .9), .4, -.2), 'vo', ink((lambda x, y, z: np.abs(x) > 2.3, 2, 'gd'), (lambda x, y, z: np.hypot(x, y + 5) < 1.6, 2, 'gl')))], R.T(O0), R.B, 28))
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.6, 3.0), 'vo', ink(st))], s_, Fu, 16)); p.append(([(rock((0, l2 * .5, 0), (4.4, 5.4, 4.4), .74, 21 + sx), 'mo', ink(CR, (lambda x, y, z: near(x - np.sin(y) * .7, 0, .4) & (z > 0), 1, 'gl'))), (tor((0, l2 * .95, 0), 3.0, 1.1), 'gd')], e, Ff, 16)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -.8, 0), Ff, sx, .68, 1.0, 'vo')), .6, wd=0, sm_=.3, seam='own')], h, G0, 12))
        p.append(([(rock((0, 0, 0), (7.4, 5.6, 7.0), .72, 31 + sx), 'mo', ink((lambda x, y, z: np.hypot(x * sx - 1.5, z - 3) < 2.0, '-1', None), (lambda x, y, z: y < -3.0, 0, None))), *([(lock([(1, 3, 0), (6, 8, 0), (6.6, 14.4, 0), (3.4, 18.4, 0)], 3.0, .4), 'mo')] if sx > 0 else [])], R.T((sx * 12.6, 18.2, 0)), R.B @ rz(-sx * .2), 20))
    for (x, y, z, r_, sd) in ((-21, 24, 0, 2.7, 1), (-24.5, 17, -2, 1.9, 2), (-19, 30, -2, 1.7, 3), (-22, 9, 2, 1.5, 4)): p.append(([(rock(O0, (r_ * 1.2, r_, r_), .66, sd), 'mo')], R.T((x, y, z)), G0, r_ * 2))      # 떠 있는 달 조각
    # 투구: 앞으로 꺾인 초승달 볏 · 틈으로 별빛
    HR = R.HR; N = R.neck; h0 = len(p)
    p.append(([(rock((0, 5.6, 0), (5.4, 6.2, 5.8), .80, 41), 'mo', ink((lambda x, y, z: (z > 1) & near(y - np.abs(x) * .22, 5.4, 1.35), 0, 'vo'), (lambda x, y, z: (z > 1) & near(x, 0, .8) & (y < 6) & (y > 0), 0, 'vo'))), (box((0, 8.6, 4.4), (5.0, 1.3, 1.8), .5), 'gd')], N, HR, 16))
    p.append(([(lock([(-8.6, 20.4, 0), (-7.4, 13.6, 1), (0, 9.8, 3), (7.4, 13.6, 1), (8.6, 20.4, 0)], 2.4, 2.4), 'mo'), (cone((-8.4, 19, 0), (-6.0, 26, 0), 2.4, .3), 'mo'), (cone((8.4, 19, 0), (6.0, 26, 0), 2.4, .3), 'mo')], N, HR, 32)); p[h0:] = grow(p[h0:], 1.12)
    # 초승달 낫도끼
    cres = lambda c, r1, r2, dx, dy, th: (lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 1] - c[1]) - r1, np.maximum(r2 - np.hypot(q[:, 0] - c[0] - dx, q[:, 1] - c[1] - dy), np.abs(q[:, 2]) - th)) * .9)
    p.append(([(cap((0, -34, 0), (0, 30, 0), 1.35, 1.35), 'gd', ink((lambda x, y, z: np.sin(y * .7) > .82, '-2', None))), (cres((3.0, 25, 0), 14.6, 13.6, -6.4, 2.4, 1.3), 'mo', ink((lambda x, y, z: z < 99, 2, None), (lambda x, y, z: np.hypot(x - 3, y - 25) > 13.0, 4, None), (lambda x, y, z: np.hypot(x + 3.4, y - 27.4) < 14.6, 1, 'gl'), (lambda x, y, z: crat(x, y, z) & (np.hypot(x - 3, y - 25) < 12), 1, None))), (gem((0, 27, 1), 2.4, 3.8), 'gl', ink((lambda x, y, z: z < 99, 1, None), (lambda x, y, z: x < 0, 2, None))), (cone((0, 30, 0), (0, 37, 0), 1.6, .3), 'gd')], R.arm['r'][2] + V(0, 0, .8), L.VIEW.T @ rz(-.10), 60))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ (V(sx * 2.4, 6.0, 7) * 1.12), [(0, 0, '#ffffff'), (sx, 0, '#64b4f4')], True)
    return im
def b100():     # 일식의 군주: 검은 해가 머리 · 불꽃 관 · 금 갈비 갑옷 · 팔 넷 · 안쪽에 은하가 비치는 찢긴 망토 · 두 손 위의 작은 해와 달
    setup(132, 124, 66, 110, {'vo': ['#06050e', '#12102a', '#221d48', '#3a3270', '#6458a0'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'gd': ['#34200e', '#745020', '#b88838', '#ecc868', '#fff4bc'], 'fl': ['#8c2c1c', '#e0681c', '#ffb040', '#ffe890', '#ffffff'], 'gl': ['#2c5cb0', '#64b4f4', '#c8f0ff', '#ffffff', '#ffffff'], 'hd': ['#030308', '#080712', '#141222', '#262038', '#3c3450']}, outline=(5, 4, 12), yaw=.34, pitch=.10, rim=('vo', 'gd'), z=.78)
    D = dict(hip=30, hw=3, sh=(11.0, 18.0), neck=20.4, arm=(11, 11.4), leg=(12, 12), ank=2); P = {**STAND, 'pel': (0, 2, 0), 'lean': .04, 'hl': (-22, 17, 7), 'hr': (22, 19, 7), 'el': (-1, -1, -.3), 'er': (1, -1, -.3), 'fl': (-4, 0, 0), 'fr': (4, 0, 0)}; R = Rig(D, P); p = []
    neb = lambda x, y: np.sin(x * .27 + np.sin(y * .21) * 1.9) * np.sin(y * .23 + x * .10 + 1); st = (lambda x, y, z: star(x, y, .968), 2, 'gl')
    sky = ((lambda x, y, z: z < 999, 1, 'vo'), (lambda x, y, z: neb(x, y) > .10, 0, 'ne'), (lambda x, y, z: neb(x, y) > .42, 1, 'ne'), (lambda x, y, z: neb(x, y) > .72, 2, 'ne'), (lambda x, y, z: neb(x, y) > .92, 3, 'ne'), st)
    cape(p, R, P, 'vo', 11, 27, 50, back=-6, ph=.6, top=19, n=13, rag=9, th=.9, rules=sky)
    # 옷: 앞이 갈라져 안쪽 은하가 보인다 · 겉은 접힌 주름에 금테
    p.append(([(skirt(34, 5.4, 13.5, (0, 0), .4, 5, 10, .8), 'vo', ink((lambda x, y, z: near(np.sin(np.arctan2(x, z) * 8), -1, .5), '-1', None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 8), 1, .3), '+1', None), *[(lambda x, y, z, c=c[0]: (np.abs(x) < 2.0 - y * .13) & (z > 0) & c(x * 1.3, y * 1.3, z), c[1], c[2]) for c in sky], (lambda x, y, z: near(np.abs(x), 2.6 - y * .13, .7) & (z > 0), 2, 'gd')))], R.T((0, 1, 0)), R.G, 44))
    # 몸통: 검은 몸에 금 갈비 · 가슴 한가운데 갇힌 별
    p.append(([(ell((0, 11.4, 0), (9.0, 8.0, 5.8)), 'vo'), (ell((0, 4.4, 0), (5.6, 7.0, 4.6)), 'vo'), *[(lock([(sx * 1.4, 13.4 - i * 3.3, 5.8), (sx * (6.0 - i * .5), 14.4 - i * 3.3, 4.6), (sx * (8.6 - i * .9), 16.0 - i * 3.3, .6)], 1.25, .8), 'gd') for i in range(4) for sx in (-1, 1)], (tor((0, .8, 0), 5.8, 1.7), 'gd', ink((lambda x, y, z: near(np.sin(np.arctan2(x, z) * 8), 1, .2), '-2', None)))], R.T(O0), R.B, 26))
    p.append(([(gem((0, 9.4, 7), 2.7, 5.0, 6.4), 'fl', ink((lambda x, y, z: z < 99, 1, None), (lambda x, y, z: np.abs(x) + np.abs(y - 9.4) * .45 < 1.7, 3, None)))], R.T(O0), R.B, 20))
    def arm(s_, e, h, dk, curl, sx):
        F = R.front; Fu, Ff = frame(s_, e, F), frame(e, h, F); q = np.linalg.norm(h - e); D_ = [(lambda x, y, z: z < 99, '-1', None)] if dk else []
        p.append(([(cap((0, 0, 0), (0, np.linalg.norm(e - s_), 0), 3.0, 2.3), 'vo', ink(*D_))], s_, Fu, 16)); p.append(([(cap((0, 0, 0), (0, q, 0), 2.4, 1.8), 'gd', ink((lambda x, y, z: near(np.sin(y * 1.25), 1, .2), '-2', None), *D_)), (cone((0, 1, -1), (0, -4.4, -3), 1.9, .3), 'gd', ink(*D_))], e, Ff, 17))
        p.append(([(ell((0, 1.4, 0), (2.8, 2.6, 1.8)), 'vo', ink(*D_)), *[(lock([(d * 1.9, 2.4, 0), (d * 3.0, 6.0, .4 + curl), (d * 2.8, 9.4, 2.4 + curl * 2)], 1.15, .3), 'vo' if d else 'vo', ink(*D_, (lambda x, y, z: y > 7.4, 2, 'gd'))) for d in (-1.2, -.4, .4, 1.2)]], h, Ff, 14))
    for sx in (-1, 1): arm(R.T((sx * 8.0, 11.6, 1)), R.T((sx * 15.4, 3.6, 3)), R.T((sx * 9.0, -2.6, 11)), 1, .5, sx)
    for k, sx in (('l', -1), ('r', 1)): arm(*R.arm[k], 0, .3, sx)
    # 어깨: 초승달처럼 위로 솟은 금 뿔판 세 겹
    for sx in (-1, 1): p.append(([(lock([(sx * -1.6, -.6 - i * 1.6, 1 + i * .8), (sx * (4.8 + i), 1.4 - i * 1.6, 1 + i * .6), (sx * (9.4 + i * 1.2), 8.0 - i * 3.0, -.6), (sx * (9.0 + i * 2.2), 13.0 - i * 4.4, -1.4)], 3.8 - i * .5, .3), 'gd', ink((lambda x, y, z, i=i: near(np.sin(np.abs(x) * .9 - y * .5 + i), 1, .12), '-2', None))) for i in range(3)], R.T((sx * 9.6, 19.4, 0)), R.B, 22))
    # 머리: 검은 해 · 고르지 않은 불꽃 혀 · 위쪽 셋이 관처럼 길다
    HC = R.H((0, 11.6, 0)); V_ = L.VIEW.T; g = np.random.RandomState(7); fl = []
    for i in range(24):
        a = i / 24 * TAU + pi / 2; u = max(0., sin(a)); l = 2.6 + g.uniform(0, 2.0) + {0: 13.5, 2: 9.0, 22: 9.0, 4: 6.0, 20: 6.0}.get(i, 0); b = a + g.uniform(-.16, .16); c = a - .22 * (1 if i % 2 else -1)
        fl.append((lock([(cos(a) * 6.4, sin(a) * 6.4, 0), (cos(c) * (7.8 + l * .45), sin(c) * (7.8 + l * .45), 0), (cos(b) * (7.8 + l), sin(b) * (7.8 + l), 0)], 2.2, .25), 'fl', ink((lambda x, y, z: z < 99, 1, None), (lambda x, y, z: np.hypot(x, y) < 11.4, 2, None), (lambda x, y, z: np.hypot(x, y) < 9.0, 3, None))))
    p.append((fl, HC + V_ @ V(0, 0, -1), V_, 28)); p.append(([(ell(O0, (7.4, 7.4, 6)), 'hd', ink((lambda x, y, z: z < 99, 0, None), (lambda x, y, z: x * .7 + y > 6.6, 2, None), (lambda x, y, z: x * .7 + y > 8.0, 3, None)))], HC, V_, 11)); p.append(([(cap((0, -2, 0), (0, 5, 0), 3.2, 2.6), 'vo'), (tor((0, .2, 0), 4.4, 1.5), 'gd')], R.neck, R.HR, 10))
    # 두 손 위: 작은 해 · 초승달
    a_ = R.arm['l'][2] + V_ @ V(-1.4, 11.6, 3); b_ = R.arm['r'][2] + V_ @ V(1.8, 11.6, 3)
    p.append(([*[(lock([(cos(t) * 2.6, sin(t) * 2.6, 0), (cos(t + .3) * (4.6 + i % 2 * 1.4), sin(t + .3) * (4.6 + i % 2 * 1.4), 0)], 1.4, .3), 'fl', ink((lambda x, y, z: z < 99, 1, None))) for i, t in enumerate(np.linspace(0, TAU, 9)[:-1])], (ell(O0, (3.2, 3.2, 3)), 'fl', ink((lambda x, y, z: z < 99, 2, None), (lambda x, y, z: np.hypot(x + .5, y - .6) < 1.7, 4, None)))], a_, V_, 9))
    p.append(([(lambda q: np.maximum(np.hypot(q[:, 0], q[:, 1]) - 4.8, np.maximum(4.0 - np.hypot(q[:, 0] - 2.6, q[:, 1] - 1.2), np.abs(q[:, 2]) - 1.2)), 'gl', ink((lambda x, y, z: z < 99, 2, None), (lambda x, y, z: x + y < -4.8, 1, None)))], b_, V_, 8))
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, HC + V_ @ V(sx * 2.8 + .3, .2, 9), [(0, 0, '#ffffff'), (sx, 0, '#ffe890'), (sx, 1, '#ffb040'), (sx * 2, 1, '#e0681c')], True)
    return im
def b101():     # 일식의 왕 (100층 · 마지막): 등 뒤에 뜬 검은 해 · 칼날 왕관 · 산 같은 어깨 갑옷 · 두 손으로 땅에 짚은 대검 · 은하 망토
    setup(150, 136, 75, 122, {'ar': ['#07060f', '#15122a', '#292248', '#483c70', '#8074a8'], 'gd': ['#321a0c', '#744818', '#c08830', '#f4cc64', '#fff8cc'], 'ca': ['#0a0616', '#1a0e30', '#301850', '#542a78', '#8848a0'], 'ne': ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0'], 'fl': ['#8c2414', '#e05c18', '#ffa830', '#ffe488', '#ffffff'], 'hd': ['#020206', '#06050c', '#0e0c18', '#1c1828', '#302a40'], 'gl': ['#3c68c0', '#7cc0f8', '#d0f0ff', '#ffffff', '#ffffff']}, outline=(4, 3, 10), yaw=.16, pitch=.08, rim=('ar', 'gd', 'ca'), z=.80)
    D = dict(hip=27, hw=6.4, sh=(14.6, 21.0), neck=23.0, arm=(11.4, 11), leg=(13.6, 13), ank=2.8); P = {**STAND, 'pel': (0, 0, 0), 'lean': .05, 'hl': (-2.6, 8.2, 13.6), 'hr': (2.6, 10.8, 13.8), 'el': (-1.6, -.55, .2), 'er': (1.6, -.55, .2), 'fl': (-10.0, 0, 1), 'fr': (10.0, 0, 1), 'head': (.06, .0, 0)}; R = Rig(D, P); p = []; V_ = L.VIEW.T
    low = lambda x, y, z: z < 999; neb = lambda x, y: np.sin(x * .23 + np.sin(y * .19) * 1.9) * np.sin(y * .20 + np.abs(x) * .10 + 1)
    # 등 뒤 검은 해: 고르지 않은 불꽃 혀 · 한쪽만 다이아처럼 터지는 빛
    HC = R.T((0, 33.0, -9)); g = np.random.RandomState(5); fl = []; r0 = 16.5
    for i in range(34):
        a = i / 34 * TAU + pi / 2; l = 3.0 + g.uniform(0, 3.4) + {0: 13, 3: 8, 31: 8, 6: 5.5, 28: 5.5, 9: 7, 25: 7}.get(i, 0); b = a + g.uniform(-.07, .07); c = a - .10 * (1 if i % 2 else -1)
        fl.append((lock([(cos(a) * (r0 - 1), sin(a) * (r0 - 1), 0), (cos(c) * (r0 + l * .5), sin(c) * (r0 + l * .5), 0), (cos(b) * (r0 + 1 + l), sin(b) * (r0 + 1 + l), 0)], 2.8, .3), 'fl', ink((low, 0, None), (lambda x, y, z: np.hypot(x, y) < r0 + 8.5, 1, None), (lambda x, y, z: np.hypot(x, y) < r0 + 3.0, 2, None), (lambda x, y, z: np.hypot(x, y) < r0 + 1.2, 3, None))))
    p.append((fl, HC + V_ @ V(0, 0, -2), V_, 44))
    p.append(([(ell(O0, (r0, r0, 2)), 'hd', ink((low, 0, None), (lambda x, y, z: np.sin(x * .5 + np.sin(y * .4) * 1.4) * np.sin(y * .45) > .62, 1, None), (lambda x, y, z: np.hypot(x + 1.2, y + 1.4) > r0 - .4, 3, 'fl')))], HC, V_, 22))
    # 망토
    sky = ((lambda x, y, z: near(np.sin(x * .55), 1, .35), '+1', None), (lambda x, y, z: near(np.sin(x * .55), -1, .35), '-1', None), (lambda x, y, z: (neb(x, y) > .34) & (y < 6), 0, 'ne'), (lambda x, y, z: (neb(x, y) > .56) & (y < 6), 1, 'ne'), (lambda x, y, z: (neb(x, y) > .80) & (y < 6), 2, 'ne'), (lambda x, y, z: (y < 8) & star(x, y, .972), 2, 'gl'))
    cape(p, R, P, 'ca', 13, 31, 48.5, back=-6, ph=.5, top=21.5, n=15, rag=6.5, th=1.0, rules=sky)
    # 다리: 겹판 갑옷 · 뾰족한 무릎
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(sx * .12) @ V(0, 0, 1); l1, l2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 5.4, 4.6), 'ar', ink((lambda x, y, z: near(np.sin(y * .9), 1, .10), '-2', None)))], a, frame(a, kn, kf), 20))
        p.append(([(box((0, l2 * .52, 0), (4.7, 6.8, 4.6), 1.4, -.10), 'ar', ink((lambda x, y, z: near(x, 0, .6) & (z > 0), 3, 'gd'), (lambda x, y, z: near(y, l2 * .52 + 5.4, .7), 2, 'gd'))), (box((0, .4, 3.2), (3.8, 3.8, 2.4), 1.2, .5), 'gd'), (lock([(0, 1.4, 4.6), (0, -3.6, 6.0), (0, -7.4, 5.4)], 2.2, .3), 'gd')], kn, frame(kn, f, kf), 20))
        p.append(([(ell((0, -.6, 2.0), (4.8, 3.6, 6.4)), 'ar', ink((lambda x, y, z: near(z + np.abs(x) * .4, 5.2, .6), 0, None))), (lock([(0, .4, 4.6), (0, -.2, 8.0), (0, -1.6, 11.0)], 2.7, .5), 'gd'), (tor((0, 1.6, 0), 4.2, 1.1), 'gd')], f, FR, 15))
    # 허리: 금 띠 · 좌우 겹판 · 앞자락
    p.append(([(box((0, -7.0, 5.4), (4.2, 10.4, .9), .4, -.25), 'ca', ink((lambda x, y, z: np.abs(x) > 3.2 + (-y - 7) * .08, 2, 'gd'), (lambda x, y, z: near(y + 12, 0, 1) & (np.abs(x) < 2), 2, 'gd')))], R.T(O0), R.G, 22))
    for sx in (-1, 1):
        for i in (1, 0): p.append(([(box((0, -3.6, 0), (4.4, 5.0, 1.6), .8, -.25), 'ar', ink((lambda x, y, z: y < -7.0, 2, 'gd'), (lambda x, y, z: near(x, 0, .5), '-2', None)))], R.T((sx * (6.6 + i * 3.0), .6 - i * .6, 4.4 - i * 3.4)), R.G @ ry(sx * (.4 + i * .5)) @ rz(sx * .16), 12))
    # 흉갑: V자로 넓은 가슴 · 가운데 갇힌 별
    p.append(([(box((0, 14.6, 0), (13.0, 7.8, 7.4), 2.0, .5), 'ar', ink((lambda x, y, z: near(y - np.abs(x) * .52, 9.0, .75) & (z > 0), 2, 'gd'), (lambda x, y, z: near(y - np.abs(x) * .52, 11.0, .45) & (z > 0), 0, None), (lambda x, y, z: near(y + np.abs(x) * .28, 21.4, .8) & (z > 0), 2, 'gd'))), (ell((0, 5.6, 0), (7.8, 7.0, 5.8)), 'ar', ink((lambda x, y, z: near(np.sin(y * 1.25), 1, .16), 0, None), (lambda x, y, z: near(x, 0, .5) & (z > 0), 0, None))), (box((0, .6, 0), (8.0, 1.9, 6.4), .8), 'gd', ink((lambda x, y, z: near(np.sin(x * 1.5), 1, .15), '-2', None)))], R.T(O0), R.B, 28))
    p.append(([(gem((0, 16.0, 7.6), 3.0, 4.6, 6.0), 'fl', ink((low, 1, None), (lambda x, y, z: np.abs(x) + np.abs(y - 15.6) * .5 < 2.4, 2, None), (lambda x, y, z: np.abs(x) + np.abs(y - 15.6) * .5 < 1.2, 4, None)))], R.T(O0), R.B, 26))
    # 팔 · 어깨 갑옷 (세 겹 판이 위로 치솟는다)
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, l1, 0), 4.4, 3.8), 'ar', ink((lambda x, y, z: near(np.sin(y * 1.1), 1, .15), '-2', None)))], s_, Fu, 18)); p.append(([(box((0, l2 * .44, 0), (4.0, 5.2, 4.0), 1.3, -.15), 'ar', ink((lambda x, y, z: near(y, l2 * .44 + 3.8, .8), 2, 'gd'), (lambda x, y, z: near(x, 0, .6), 2, 'gd'))), (cone((0, 1.4, -1.6), (sx * 1.0, -5.6, -4.0), 2.8, .3), 'gd')], e, Ff, 18)); p.append(([flesh(at(h, fist(h + Ff @ V(0, -1.6, 0), Ff, sx, .78, 1.0, 'gd')), .6, ((lambda x, y, z: z < 999, '+1', None),), wd=0, sm_=.3, seam='own')], h, G0, 13))
        sp = R.T((sx * 15.2, 21.4, .6))
        for i in (2, 1, 0):
            c = V(sx * (1.0 + i * 1.8), 2.4 - i * 4.0, 0); r_ = 8.8 - i * 1.1
            p.append(([(ell(O0, (r_, 4.9, r_ * .94)), 'ar', ink((lambda x, y, z: near(y, -2.0, .9), 2, 'gd'), (lambda x, y, z: y < -2.9, 0, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x * sx) * 3), 1, .05), '-1', None)))], sp + R.B @ c, R.B @ rz(-sx * (.10 + i * .26)), 16))
        p.append(([(lock([(sx * 1, 3, 1), (sx * 7.0, 8.0, .6), (sx * 10.8, 15.4, 0), (sx * 10.2, 23.0, -.6)], 3.6, .3), 'gd', ink((lambda x, y, z: near(np.sin(y * .9 - np.abs(x) * .5), 1, .12), '-2', None))), (lock([(sx * 5, 1.6, 2), (sx * 12.2, 4.4, 1.4), (sx * 16.8, 10.4, .8)], 2.9, .3), 'gd')], sp, R.B, 32))
    # 대검: 두 손 아래 초승달 날밑 · 넓은 검은 날 한가운데로 해가 새어 나온다
    hp = (R.arm['l'][2] + R.arm['r'][2]) / 2 + V(0, 0, .6); BL = hp[1] - 6.0
    wd = lambda y: np.interp(-y, [6, 10, BL - 8, BL + 6], [6.4, 5.0, 4.4, .2])
    blade = lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - wd(q[:, 1]), np.abs(q[:, 2]) - 1.5 * np.clip(1 - np.abs(q[:, 0]) / 7.5, .2, 1)), np.maximum(q[:, 1] + 5.4, -q[:, 1] - BL - 6)) * .8
    ck = lambda x, y: x + .9 * np.sin(y * .62) + .4 * np.sin(y * 1.5)
    p.append(([(cap((0, 8.0, 0), (0, -5, 0), 1.5, 1.5), 'ar', ink((lambda x, y, z: np.sin(y * 1.6) > .3, '-1', None))), (gem((0, 9.6, 0), 2.7, 3.0), 'fl', ink((low, 1, None), (lambda x, y, z: x < 0, 2, None))), (blade, 'ar', ink((low, 1, None), (lambda x, y, z: x < -1.6, 2, None), (lambda x, y, z: wd(y) - np.abs(x) < 1.1, 4, None), (lambda x, y, z: near(ck(x, y), 0, 1.25) & (y > -BL + 1), 1, 'fl'), (lambda x, y, z: near(ck(x, y), 0, .62) & (y > -BL + 4), 3, 'fl'))),
        (lock([(0, -4.4, 0), (-6.6, -3.6, 0), (-11.4, -6.4, 0), (-13.0, -11.0, 0)], 2.4, .4), 'gd'), (lock([(0, -4.4, 0), (6.6, -3.6, 0), (11.4, -6.4, 0), (13.0, -11.0, 0)], 2.4, .4), 'gd'), (gem((0, -4.8, 1.6), 2.6, 3.0), 'fl', ink((low, 2, None)))], hp, R.G, 52))
    # 투구: 각진 얼굴 가리개 · 불타는 눈 · 칼날 다섯 왕관
    HR = R.HR; N = R.neck; h0 = len(p)
    p.append(([(box((0, 5.4, 0), (5.2, 6.4, 5.6), 1.4, .45), 'ar', ink((lambda x, y, z: (z > 1) & near(y - np.abs(x) * .42, 4.6, 1.3) & (np.abs(x) > .8), 0, 'hd'), (lambda x, y, z: (z > 1) & near(np.abs(x), 1.7, .4) & (y < 2.4), 0, None))), (box((0, 3.0, 5.6), (1.2, 5.4, 1.4), .5, .4), 'gd'), (tor((0, .0, 0), 5.0, 1.8), 'gd')], N, HR, 16))
    cr = [(box((0, 10.4, .2), (5.8, 1.6, 6.0), .6, .1), 'gd', ink((lambda x, y, z: near(np.abs(x), 0, .9), 1, 'fl')))]
    for x, h_, lean_ in ((-6.2, 9, -4.0), (-3.6, 9.5, -1.4), (0, 16, 0), (3.6, 9.5, 1.4), (6.2, 9, 4.0)): cr.append((lock([(x, 10.4, 3.4 if abs(x) < 6 else 0), (x + lean_ * .7, 10.4 + h_ * .5, 3), (x + lean_ * .8, 10.4 + h_, 1.6)], 2.0, .3), 'gd'))
    p.append((cr, N, HR, 32)); p[h0:] = grow(p[h0:], 1.14)
    im, pt = L.down(*L.march(p))
    for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ (V(sx * 2.5, 5.7, 7) * 1.14), [(0, 0, '#ffffff'), (sx, 0, '#ffe488'), (sx, -1, '#e05c18'), (sx * 2, -1, '#e05c18')], True)
    return im
if __name__ == '__main__':
    from PIL import Image
    im = Image.fromarray(globals()['b' + sys.argv[1]]()); print(sys.argv[1], im.size, im.getbbox()); im.save(sys.argv[2])
