"""30층 뿔 기사 동작 (climbRift · u_hornKnight3) — 생김새는 사용자가 고친 그림(art/edit/u_hornKnight.png) 그대로: 검보라 갑옷 · 붉은 금 · 휘어 오른 큰 뿔 · 찢긴 붉은 망토 · 타는 눈
  python3 tools/boss_horn.py [보기.png [줄,줄 [배]]]   (공용 틀 tools/boss3d.py)"""
from boss3d import *
setup(112, 88, 56, 80, {
    'arm':  ['#1a1322', '#2a1f34', '#3a2b46', '#523c5c', '#76566e'],
    'horn': ['#5a1826', '#86263a', '#ac3646', '#d0504e', '#f08c78'],
    'cape': ['#3a1026', '#5e1a30', '#8a2638', '#aa3646', '#cc4c50'],
    'lava': ['#c81e28', '#f0401c', '#ff8a30', '#ffd060', '#fff4c0'],
    'glow': ['#ff3a28', '#ff3a28', '#ff5a30', '#ffc050', '#ffffff'],
}, outline=(14, 9, 20), yaw=0.86, pitch=0.16, rim=('arm', 'horn', 'cape'))
D = dict(hip=15.0, hw=3.8, sh=(8.2, 12.4), neck=14.0, arm=(7.0, 6.8), leg=(7.4, 7.2), ank=2.2); HK = 1.28   # 머리는 크게
B0 = {**STAND, 'pel': (0, -1.4, 0), 'lean': 0.24, 'hl': (-10.5, 2.5, 5), 'hr': (10.5, 2.5, 5), 'fl': (-5.5, 0, -4), 'fr': (5.5, 0, 5), 'cp': (0, 0, -9), 'ph': 0.0, 'lit': 0, 'head': (-0.18, -0.12, 0), 'cw': 1.0, 'gl': 0, 'gr': 0}
def pose(**k): return {**B0, **k}
def crack(f, r=0.1): return (lambda x, y, z: near(f(x, y, z), 0.93, r), 1, 'lava')
def build(P):
    R = Rig(D, P); parts = []; lit = P['lit']
    chest = [(box((0, 8.6, 0), (7.4, 5.8, 5.2), 1.2, 0.36), 'arm', ink((lambda x, y, z: near(y, 5.2, 0.5) & (z > 0), 0, None), (lambda x, y, z: (z > 2) & near(np.abs(x), 0.0, 0.5) & (y < 11), 0, None), (lambda x, y, z: (z > 2) & near(y - np.abs(x) * 0.5, 9.4, 0.5), 3, None),
              (lambda x, y, z: (z > 2) & near(x - 1.0 - (y - 8) * 0.45 + np.where(np.sin(y * 1.7) > 0, 0.7, -0.7), 0, 0.5 + lit * 0.35) & (y > 3.4) & (y < 12.4), 1 + lit, 'lava'), (lambda x, y, z: (z > 2) & near(y - 7.4 - (x + 1) * -0.5, 0, 0.45 + lit * 0.2) & (x < 0.6) & (x > -3.4), 0 + lit, 'lava'))),
             (box((0, 1.4, 0), (4.6, 3.2, 3.8), 0.9), 'arm', ink((lambda x, y, z: near(y, 0.4, 0.6), 2, 'horn'), (lambda x, y, z: near(y, 2.6, 0.45), 0, None))), (box((0, 13.6, -0.4), (5.4, 1.5, 4.0), 0.6), 'arm')]
    parts.append((chest, R.T((0, 0, 0)), R.B, 24))
    for sx in (-1, 0, 1): parts.append(([(box((0, -3.0, 0), (2.4 if sx else 2.0, 3.6, 0.9), 0.4, -0.2), 'arm' if sx else 'horn', ink((lambda x, y, z: y < -5.6, 2, 'horn'), (lambda x, y, z: near(x, 0, 0.45) & (y > -5), 0, None)))], R.T((sx * 3.6, 0.6, 3.2 - abs(sx) * 0.6)), R.G @ ry(P['twist'] * 0.7 + sx * 0.6) @ rx(-0.12 - 0.25 * abs(sin(P['ph'] + sx))), 9))
    # 투구: 앞으로 뾰족한 얼굴 가리개 · 눈구멍에 불
    HL = [(ell((0, 4.4, 0.2), (5.6, 5.8, 6.0)), 'arm', ink((lambda x, y, z: near(x, 0, 0.5) & (y > 5), 0, None), (lambda x, y, z: (z > 1.5) & near(y - np.abs(x) * 0.28, 3.4, 1.15) & (np.abs(x) > 0.9), 0, None), (lambda x, y, z: near(y, 0.8, 0.5) & (z > 0), 0, None), (lambda x, y, z: (z > 1) & near(y - np.abs(x) * 0.28, 5.3, 0.45), 3, None))),
          (box((0, 1.6, 4.6), (2.6, 2.8, 2.6), 0.9, 0.3), 'arm', ink((lambda x, y, z: near(np.abs(x), 1.3, 0.4) & (y < 2.6), 0, None), (lambda x, y, z: near(x, 0, 0.5), 3, None)))]
    big = lambda S: [(lambda p, f=t[0]: f(p / HK) * HK, t[1], *([(lambda p, tn, mi, g=t[2]: g(p / HK, tn, mi))] if len(t) > 2 else [])) for t in S]
    parts.append((big(HL), R.neck, R.HR, 22))
    for sx in (-1, 1):   # 뿔: 관자놀이에서 옆으로 나와 앞위로 휘어 오른다
        pts = [(sx * 4.4, 6.6, -0.4), (sx * 8.0, 7.8, -0.8), (sx * 10.6, 10.6, 0.0), (sx * 10.8, 14.2, 1.6), (sx * 9.2, 17.2, 3.4)]
        parts.append((big([(lock(pts, 3.2, 0.35), 'horn', ink((lambda x, y, z: near(np.sin((np.abs(x) * 0.7 + y) * 1.25), 0.95, 0.1) & (y < 14), 1, None), (lambda x, y, z: np.abs(x) < 5.6, 0, 'arm')))]), R.neck, R.HR, 30))
    # 망토: 어깨에서 뒤로 · 끝이 찢겼다
    cp = V(*P['cp']); w = P['cw']; ph = P['ph']; rows = []
    for j in range(5):
        t = j / 4; row = []
        for i in range(6):
            u = i / 5 * 2 - 1; bx_ = u * (6.6 + 6.4 * t * w); y = 13.0 - (20.5 - max(0, cp[1]) * 0.25) * t + cp[1] * t * t; z = -4.4 - 3.0 * t + cp[2] * 1.25 * t ** 1.3 + sin(ph + t * 4 + u * 2.2) * 1.8 * t; x = bx_ + cp[0] * t * t + sin(ph * 1.0 + t * 3) * 0.9 * t
            if j == 4: y += (3.2 if i % 2 else -1.6); z -= (0 if i % 2 else 2.0)
            row.append(V(x, y, z))
        rows.append(row)
    parts.append(([(cloth(rows, 0.75), 'cape', ink((lambda x, y, z: near(np.sin(x * 0.95 + y * 0.12), 0.9, 0.18), 1, None), (lambda x, y, z: y > 9.5, 1, None)))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * 0.8) @ rz(P['roll'] * 0.6) @ rx(P['lean'] * (0.5 if P['lean'] < 1.2 else 1.0)), 50))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front
        parts.append(([(cap((0, 0, 0), (0, 7, 0), 2.3, 2.1), 'arm', ink((lambda x, y, z: near(y, 4.6, 0.5), 0, None)))], s, frame(s, e, fr), 12))
        parts.append(([(ell((0, 0.4, 0), (4.4, 3.4, 4.4)), 'arm', ink((lambda x, y, z: near(y, -0.6, 0.5), 0, None), (lambda x, y, z: y < -1.4, 2, 'horn'))), (cone((sx * 1.6, 2.2, 0), (sx * 4.4, 6.2, -0.6), 1.7, 0.2), 'horn')], s + R.B @ V(sx * 0.6, 0.8, 0), R.B @ rz(sx * -0.35), 13))
        fr2 = frame(e, h, fr); parts.append(([(cap((0, -0.4, 0), (0, 5.4, 0), 2.3, 3.1), 'arm', ink((lambda x, y, z: near(y, 1.6, 0.5), 0, None), (lambda x, y, z: near(x + np.sin(y * 1.8), 0.6, 0.45 + lit * 0.3) & (y > 2), 1, 'lava'))), (cone((0, 0.6, -2.0), (0, -3.2, -3.6), 1.4, 0.2), 'horn')], e, fr2, 13))
        g = P['g' + k]; parts.append(([(box((0, 1.6, 0), (2.9, 2.9, 3.1), 1.0), 'arm' if not g else 'lava', ink((lambda x, y, z: near(y, 2.0, 0.45) | near(np.abs(x), 1.2, 0.35) & (y > 2), 0, None)))] + ([(cone((dx, 0.6, dz), (dx * 1.7, -3.4 - 1.6 * abs(sin(ph * 2.1 + dx)), dz * 1.8), 1.9, 0.2), 'lava', ink((lambda x, y, z: y < -2.4, 1, None), (lambda x, y, z: y > -0.6, 3, None))) for dx, dz in ((-2.0, 1.2), (1.8, 1.6), (0.2, -2.2))] if g else []), h, fr2, 10))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * 0.5) @ V(0, 0, 1)
        parts.append(([(cap((0, 0, 0), (0, np.linalg.norm(kn - a), 0), 3.2, 2.5), 'arm', ink((lambda x, y, z: near(y, 3.2, 0.5), 0, None), (lambda x, y, z: (z > 0) & near(x + np.sin(y * 1.5) * 1.1, 0.4, 0.45 + lit * 0.3) & (y > 3.6), 0 + lit, 'lava')))], a, frame(a, kn, kf), 14))
        parts.append(([(cap((0, 0, 0), (0, np.linalg.norm(f - kn), 0), 2.7, 2.9), 'arm', ink((lambda x, y, z: near(y, 5.2, 0.5), 0, None))), (box((0, 0, 1.6), (1.9, 2.1, 1.6), 0.6), 'arm', ink((lambda x, y, z: y < -9, 3, None)))], kn, frame(kn, f, kf), 13))
        parts.append(([(cap((0, -0.1, -0.6), (0, -0.6, 3.6), 2.6, 1.7), 'arm', ink((lambda x, y, z: near(z, 2.6, 0.45), 0, None)))], f, FR, 9))
    return parts, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if f @ L.VIEW[2] > 0.0 and P['eye'] is not None:
        c = {1: ('#ff4a2a', '#ffb050'), 2: ('#ffd060', '#fff4c0'), 0: ('#7a1a24', '#7a1a24')}[P['eye']]
        for sx in (-1, 1):
            if (R.HR @ ry(sx * 0.5) @ V(0, 0, 1)) @ L.VIEW[2] > 0.05: stamp(img, part, {4}, R.H((sx * 2.5 * HK, 4.1 * HK, 5.4 * HK)), [(-1, 0, c[0]), (0, 0, c[1]), (1, 1, c[0]), (-1, -1, c[0])] if sx < 0 else [(0, 0, c[1]), (1, 0, c[0]), (1, -1, c[0]), (0, 1, c[0])])
    return img
def frames():
    s = lambda i, n, p=0: sin((i / n + p) * TAU); A = {}; b = pose()
    A['idle'] = [pose(pel=(0, -1.4 - 0.7 * s(i, 6), 0), lean=0.24 + 0.03 * s(i, 6), ph=i / 6 * TAU, cp=(0, 1, -9 - 1.5 * s(i, 6, .2)), hl=(-10.5, 2.5 + 0.7 * s(i, 6, .2), 5), hr=(10.5, 2.5 + 0.7 * s(i, 6, .2), 5)) for i in range(6)]
    A['run'] = [{**p, 'ph': i / 8 * TAU, 'cp': (0, 5 + 1.2 * s(i, 8, .1), -17)} for i, p in enumerate(walk(pose(lean=0.46, head=(-0.34, -0.12, 0), pel=(0, -1.6, 0), fl=(-4.5, 0, 0), fr=(4.5, 0, 0), hl=(-10, 3.5, 3), hr=(10, 3.5, 3)), 8, 10, 6, 1.3, 7))]
    G = lambda l, r, sp=0: dict(fl=(-5.5 - sp, 0, l), fr=(5.5 + sp, 0, r))
    # 뿔 박치기: 땅을 긁으며 고개를 숙이고 → 뿔로 들이받아 → 위로 치받는다
    A['butt'] = seq(pose(lean=0.5, head=(0.2, 0, 0), hl=(-11, 4, -3), hr=(11, 4, -3), **G(4, -5)), (pose(pel=(0, -4.5, -5), lean=0.78, head=(0.35, 0, 0), hl=(-12, 5, -7), hr=(12, 5, -7), cp=(0, 2, -7), **G(3, -9), eye=2), 1),
                    pose(pel=(0, -4, 6), lean=1.1, head=(0.1, 0, 0), hl=(-11, 7, -9), hr=(11, 7, -9), cp=(0, 11, -18), ph=1, **G(11, -10), eye=2), pose(pel=(0, -2, 7), lean=0.7, head=(-0.7, 0, 0), hl=(-13, 5, -6), hr=(13, 5, -6), cp=(0, 3, -16), ph=2.4, **G(11, -8), eye=2), pose(pel=(0, -2, 5), lean=0.4, head=(-0.6, 0, 0), hl=(-12, 4, -2), hr=(12, 4, -2), ph=3.4, **G(9, -6)), (b, 1))
    # 연속 펀치 (12장 · 초당 12장): 뒤로 빠지며 주먹을 당기고 → 좌우좌우
    P = lambda side, k: pose(pel=(0, -2.6, 4), lean=0.5, twist=side * 0.75, head=(-0.3, -side * 0.75, 0), **({'hr': (2.5, 11.5, 15), 'hl': (-9, 8, -3), 'gr': 1} if side < 0 else {'hl': (-2.5, 11.5, 15), 'hr': (9, 8, -3), 'gl': 1}), cp=(-side * 5, 4, -15), ph=k * 1.4, eye=2, **(G(9, -8) if side < 0 else G(-7, 10)))
    Q = lambda side, k: pose(pel=(0, -2.8, 4), lean=0.5, twist=side * 0.1, head=(-0.3, 0, 0), hl=(-7, 9, 6), hr=(7, 9, 6), cp=(0, 5, -15), ph=k * 1.4, eye=2, **(G(5, -4) if side < 0 else G(-4, 5)))
    back = pose(pel=(0, -2, -4), lean=0.1, hl=(-9, 9, 4), hr=(9, 9, 4), cp=(0, 0, 2), **G(-7, 6)); coil = pose(pel=(0, -4.5, -5), lean=0.52, twist=0.8, head=(-0.3, -0.7, 0), hl=(-7, 10, 6), hr=(10, 7, -7), gr=1, cp=(3, 1, -8), eye=2, **G(4, -9))
    A['rush'] = [pose(lean=0.12, hl=(-9, 8, 4), hr=(9, 8, 4), cp=(0, 0, -3)), back, back, coil, coil, coil, P(-1, 0), Q(1, 1), P(1, 1), Q(-1, 2), P(-1, 3), P(1, 4), pose(lean=0.4, ph=5)]
    # 회전 베기: 몸을 비틀어 망토를 감고 → 두 바퀴 팽이처럼 (망토가 칼날처럼 펼쳐진다)
    W = lambda a, **k: pose(pel=(0, -3.6, 0), lean=0.2, twist=a, head=(-0.1, 0.25, 0), hl=(-15, 9, 1), hr=(15, 9, 1), cp=(-7, 10, -14), cw=1.5, ph=a, fl=(-6 * cos(a), 0, 6 * sin(a)), fr=(6 * cos(a), 0, -6 * sin(a)), ftl=(0, a - 0.25), ftr=(0, a + 0.25), eye=2, **k)
    A['spin'] = seq(pose(twist=0.5, lean=0.3, hl=(-6, 8, 8), hr=(11, 7, -4)), (pose(pel=(0, -5, 0), twist=1.0, lean=0.4, head=(0, -0.7, 0), hl=(-3, 9, 9), hr=(11, 9, -7), cp=(6, 2, -6), eye=2), 1), *[W(1.0 - TAU / 8 * i) for i in range(1, 9)], pose(pel=(0, -3, 0), twist=-0.6, lean=0.4, hl=(-12, 6, -4), hr=(5, 7, 10), cp=(-8, 4, -12), ph=2), (b, 1))
    # 도약 내려찍기: 깊이 웅크렸다 → 솟구쳐 두 주먹을 모아 들고 → 내리꽂는다
    tuck = dict(fl=(-5, 12, -4), fr=(5, 15, 3), ftl=(0.7, -0.2), ftr=(0.4, 0.2))
    A['leap'] = seq(pose(pel=(0, -5, 0), lean=0.55, hl=(-11, 1, -4), hr=(11, 1, -4), **G(-5, 4, 1)), pose(pel=(0, -8, 0), lean=0.8, head=(-0.6, 0, 0), hl=(-12, 4, -9), hr=(12, 4, -9), cp=(0, 1, -5), eye=2, **G(-5, 4, 2)), pose(pel=(0, 8, 0), lean=0.0, head=(-0.3, 0, 0), hl=(-7, 25, -1), hr=(7, 25, -1), cp=(0, -9, -3), cw=0.7, eye=2, fl=(-4, 6, -6), fr=(4, 9, -3), ftl=(0.9, 0), ftr=(0.8, 0)),
                    pose(pel=(0, 11, 0), lean=-0.32, head=(0.1, 0, 0), hl=(-3, 26, -5), hr=(3, 26, -5), gl=1, gr=1, cp=(0, 6, -9), ph=2, eye=2, **tuck), pose(pel=(0, 11, 0), lean=-0.38, head=(0.15, 0, 0), hl=(-3, 26, -6), hr=(3, 26, -6), gl=1, gr=1, cp=(0, 12, -9), ph=3, eye=2, **tuck), pose(pel=(0, 7, 0), lean=0.35, hl=(-3, 21, 11), hr=(3, 21, 11), gl=1, gr=1, cp=(0, 18, -9), ph=4, eye=2, **tuck),
                    pose(pel=(0, -8, 2), lean=0.95, head=(-0.6, 0, 0), hl=(-3, 5, 15), hr=(3, 5, 15), gl=1, gr=1, cp=(0, 19, -11), ph=5, eye=2, **G(-6, 6, 3)), pose(pel=(0, -7, 2), lean=0.85, head=(-0.5, 0, 0), hl=(-4, 4, 14), hr=(4, 4, 14), cp=(0, 8, -12), ph=6, **G(-6, 6, 3)), (b, 1))
    A['dash'] = seq(pose(pel=(0, -4, -3), twist=0.8, lean=0.5, head=(-0.2, -0.6, 0), hl=(-4, 9, 9), hr=(11, 8, -7), **G(3, -8)), (pose(pel=(0, -5.5, -6), twist=1.15, lean=0.62, head=(-0.2, -0.9, 0), hl=(-1, 9, 9), hr=(11, 10, -9), cp=(6, 3, -8), eye=2, **G(3, -9)), 1), *[{**W(1.0 - TAU / 6 * i), 'lean': 0.42, 'pel': (0, -4.5, 3), 'cp': (-9, 14, -15)} for i in range(1, 7)], pose(pel=(0, -5, 4), twist=-0.7, lean=0.6, hl=(-12, 7, -6), hr=(3, 7, 12), cp=(-6, 6, -16), ph=2, **G(9, -8)), (b, 1))
    # 화염 파동: 두 손에 불을 모아 옆구리로 → 앞으로 밀어낸다
    A['wave'] = seq(pose(lean=0.2, hl=(-4, 6, 8), hr=(5, 5, 8), twist=0.2), (pose(pel=(0, -4, -3), lean=0.25, twist=1.0, head=(-0.1, -0.85, 0), hl=(3.5, 4.5, 8), hr=(9, 4, 2), gl=1, gr=1, lit=1, eye=2, cp=(4, 0, -6), **G(5, -7)), 1),
                    pose(pel=(0, -4, 5), lean=0.55, twist=-0.05, head=(-0.4, 0, 0), hl=(-3.5, 11, 14.5), hr=(3.5, 11, 14.5), gl=1, gr=1, lit=1, eye=2, cp=(0, 9, -18), ph=2, **G(11, -9)), pose(pel=(0, -4, 5), lean=0.5, head=(-0.4, 0, 0), hl=(-5, 11, 14), hr=(5, 11, 14), gl=1, gr=1, lit=1, eye=2, cp=(0, 12, -17), ph=3.5, **G(11, -9)), pose(pel=(0, -3, 4), lean=0.4, hl=(-8, 8, 10), hr=(8, 8, 10), cp=(0, 5, -14), ph=5, **G(9, -7)), (b, 1))
    # 불꽃 세례: 한 팔을 치켜들어 하늘을 움켜쥐고 → 끌어내린다
    A['rain'] = seq(pose(lean=0.12, hr=(9, 14, 8)), (pose(pel=(0, 0.6, 0), lean=-0.22, twist=-0.25, head=(-0.4, 0.1, 0), hr=(9, 26.5, 2), hl=(-12, 4, -3), gr=1, lit=1, eye=2, cp=(0, 3, -9)), 1), pose(pel=(0, 1, 0), lean=-0.27, twist=-0.3, head=(-0.45, 0.1, 0), hr=(9, 27, 1), hl=(-13, 5, -4), gr=1, lit=1, eye=2, cp=(0, 8, -11), ph=2), pose(pel=(0, -4, 2), lean=0.6, twist=0.45, head=(-0.4, -0.4, 0), hr=(6, 3, 13), hl=(-12, 7, -7), gr=1, eye=2, cp=(3, 10, -15), ph=3.4, **G(-7, 9)), pose(pel=(0, -3, 1), lean=0.5, twist=0.3, hr=(7, 2, 11), hl=(-12, 5, -5), cp=(2, 4, -13), ph=4.6, **G(-6, 8)), (b, 1))
    # 불꽃검기: 팔을 어깨 너머로 → 가로로 그어 날린다 (단계마다 되풀이)
    A['slash'] = seq(pose(twist=0.4, hr=(11, 10, -2)), (pose(pel=(0, -3, -2), twist=1.15, lean=0.2, head=(-0.1, -1.0, 0), hr=(10, 17, -8), hl=(-4, 9, 9), gr=1, eye=2, cp=(5, 1, -6), **G(6, -7)), 1), pose(pel=(0, -3, 3), twist=-0.35, lean=0.4, head=(-0.3, 0.2, 0), hr=(5, 13, 13.5), hl=(-10, 7, -5), gr=1, eye=2, cp=(-3, 7, -15), ph=2, **G(-6, 9)), pose(pel=(0, -3.4, 3), twist=-1.05, lean=0.45, head=(-0.3, 0.8, 0), hr=(-4, 8, 13), hl=(-10, 7, -6), gr=1, eye=2, cp=(-7, 8, -13), ph=3, **G(-6, 9)), (b, 1))
    # 불기둥 행진: 주먹을 들었다가 → 한쪽 무릎 꿇고 땅에 박는다
    A['pillars'] = seq(pose(pel=(0, -0.5, 0), lean=0.0, hr=(10, 20, 2)), (pose(pel=(0, 1, -1), lean=-0.2, twist=0.4, head=(0, -0.3, 0), hr=(9.5, 26, -2), hl=(-9, 9, 8), gr=1, lit=1, eye=2, cp=(2, 3, -8), fl=(-5.5, 0, -5), fr=(5, 6, 5)), 1), pose(pel=(0, -9, 2), lean=0.75, twist=-0.4, head=(-0.6, 0.3, 0), hr=(5.5, 0, 13.5), hl=(-13, 8, -4), gr=1, lit=1, eye=2, cp=(-3, 14, -12), ph=2, fl=(-6, 0, -9), fr=(6, 0, 7), ftl=(0.9, -0.2)), pose(pel=(0, -9, 2), lean=0.72, twist=-0.35, head=(-0.6, 0.3, 0), hr=(5.5, -0.2, 13.5), hl=(-12, 7, -4), gr=1, lit=1, eye=2, cp=(-2, 7, -13), ph=4, fl=(-6, 0, -9), fr=(6, 0, 7), ftl=(0.9, -0.2)), (b, 1))
    # 불꽃 회오리: 두 팔을 교차해 돌리다 → 위로 감아올려 풀어 놓는다
    A['tornado'] = seq(pose(twist=0.5, hl=(3, 5, 10), hr=(-2, 9, 9), lean=0.4), pose(pel=(0, -4, 0), twist=0.9, lean=0.45, head=(-0.2, -0.7, 0), hl=(5, 6, 8), hr=(4, 11, 7), gl=1, gr=1, eye=2, cp=(5, 2, -8)), pose(pel=(0, -4.6, 0), twist=1.2, lean=0.5, head=(-0.2, -1.0, 0), hl=(5, 3, 8), hr=(6, 8, 6), gl=1, gr=1, lit=1, eye=2, cp=(8, 3, -8), ph=1),
                       pose(pel=(0, 0, 2), twist=-0.7, lean=0.0, head=(-0.2, 0.5, 0), hl=(-11, 17, 6), hr=(2, 24, 10), gl=1, gr=1, lit=1, eye=2, cp=(-9, 9, -13), ph=2.4, **G(-6, 8)), pose(pel=(0, 0, 2), twist=-0.9, lean=-0.05, hl=(-12, 14, 4), hr=(2, 22, 11), gr=1, eye=2, cp=(-7, 6, -12), ph=3.6, **G(-6, 8)), (b, 1))
    # 폭염구: 머리 위로 두 손을 모아 키우고 → 온몸으로 던진다
    A['orb'] = seq(pose(lean=0.1, hl=(-5, 12, 9), hr=(5, 12, 9), gl=1, gr=1), (pose(pel=(0, 0.6, -1), lean=-0.25, head=(-0.35, 0, 0), hl=(-5, 25.5, 2), hr=(5, 25.5, 2), gl=1, gr=1, lit=1, eye=2, cp=(0, 2, -5)), 2, 0.8), pose(pel=(0, -3.4, 6), lean=0.7, head=(-0.45, 0, 0), hl=(-4, 13, 13), hr=(4, 13, 13), gl=1, gr=1, eye=2, cp=(0, 13, -18), ph=2.4, **G(11, -10)), pose(pel=(0, -3.6, 6), lean=0.72, head=(-0.4, 0, 0), hl=(-6, 6, 13), hr=(6, 6, 13), cp=(0, 8, -17), ph=3.6, **G(11, -9)), (b, 1))
    # 불꽃화: 움츠려 떨다가 → 가슴을 젖히고 포효
    A['ignite'] = seq(pose(pel=(0, -4, 0), lean=0.7, head=(0.3, 0, 0), hl=(-5, 8, 9), hr=(5, 8, 9)), pose(pel=(0, -6, 0), lean=0.9, head=(0.4, 0, 0), hl=(-3, 8, 9), hr=(3, 8, 9), lit=1, cp=(0, 0, -5), ph=1), pose(pel=(0, -6.4, 0), lean=0.95, head=(0.4, 0, 0), hl=(-3, 8, 9), hr=(3, 8, 9), lit=1, gl=1, gr=1, eye=2, cp=(0, 3, -5), ph=2.5), pose(pel=(0, 0.5, 0), lean=-0.38, head=(-0.6, 0, 0), hl=(-15, 9, 1), hr=(15, 9, 1), lit=2, gl=1, gr=1, eye=2, cp=(0, 14, -11), cw=1.5, ph=3.4, **G(-4, 4, 2)), pose(pel=(0, 0.8, 0), lean=-0.42, head=(-0.65, 0, 0), hl=(-15, 10, 0), hr=(15, 10, 0), lit=2, gl=1, gr=1, eye=2, cp=(0, 18, -10), cw=1.6, ph=5, **G(-4, 4, 2)), (b, 1))
    # 화염장막: 손가락으로 겨누어 원을 긋고 → 주먹을 움켜쥔다
    A['cage'] = seq(pose(twist=-0.3, hr=(4, 12, 13), hl=(-11, 3, -2)), pose(twist=-0.5, lean=0.1, hr=(2, 20, 12), hl=(-12, 4, -3), gr=1, eye=2, ph=1), pose(twist=0.1, lean=0.05, hr=(13, 19, 8), hl=(-12, 4, -3), gr=1, eye=2, cp=(3, 3, -10), ph=2), pose(twist=-0.1, lean=0.1, hr=(10, 11, 11), hl=(-12, 4, -3), gr=1, eye=2, ph=3), pose(pel=(0, -2, 0), twist=0.1, lean=0.3, hr=(6, 14, 9), hl=(-13, 5, -4), gr=1, lit=1, eye=2, cp=(0, 9, -14), ph=4), (b, 1))
    A['flare'] = seq(pose(pel=(0, -4, 0), lean=0.6, hl=(-6, 8, 8), hr=(6, 8, 8)), (pose(pel=(0, -7.5, 0), lean=0.85, head=(0.2, 0, 0), hl=(5, 9, 8), hr=(-5, 7, 8), lit=1, gl=1, gr=1, eye=2, cp=(0, 1, -3), cw=0.7), 1), pose(pel=(0, -1, 0), lean=-0.2, head=(-0.4, 0, 0), hl=(-15.5, 13, 3), hr=(15.5, 13, 3), lit=2, gl=1, gr=1, eye=2, cp=(0, 16, -14), cw=1.7, ph=2, **G(-5, 5, 3)), pose(pel=(0, -1, 0), lean=-0.12, head=(-0.4, 0, 0), hl=(-15.5, 11, 3), hr=(15.5, 11, 3), lit=2, gl=1, gr=1, eye=2, cp=(0, 19, -12), cw=1.7, ph=3.5, **G(-5, 5, 3)), (b, 2))
    # 새 기술 (2026-12-22): 유령 군마 부르기(한 팔로 나팔 불듯 하늘을 향해 울부짖고 → 앞으로 내려 돌격을 명한다) · 거대한 뿔(두 손을 땅에 박았다가 움켜 올린다)
    A['steeds'] = seq(pose(lean=0.35, pel=(0, -3, 0), hl=(-6, 6, 9), hr=(6, 6, 9)), pose(pel=(0, 0.6, 0), lean=-0.3, head=(-0.6, 0.1, 0), hr=(8, 25, 4), hl=(-13, 6, -2), gr=1, lit=1, eye=2, cp=(0, 4, -9), ph=1), (pose(pel=(0, 1, 0), lean=-0.38, head=(-0.7, 0.1, 0), hr=(8, 27, 3), hl=(-14, 7, -3), gr=1, lit=2, eye=2, cp=(0, 10, -11), ph=2), 2), pose(pel=(0, -4, 4), lean=0.55, twist=-0.3, head=(-0.4, 0.3, 0), hr=(9, 13, 14), hl=(-13, 6, -6), gr=1, lit=1, eye=2, cp=(-3, 11, -16), ph=3.4, **G(-7, 9)), pose(pel=(0, -4, 4), lean=0.5, twist=-0.3, head=(-0.4, 0.3, 0), hr=(9.5, 12.5, 14), hl=(-13, 6, -6), gr=1, eye=2, cp=(-3, 8, -15), ph=4.6, **G(-7, 9)), (b, 1))
    A['gore'] = seq(pose(pel=(0, 0, 0), lean=-0.1, hl=(-10, 20, 5), hr=(10, 20, 5)), (pose(pel=(0, -8.6, 2), lean=0.95, head=(-0.5, 0, 0), hl=(-8, 0, 12), hr=(8, 0, 12), gl=1, gr=1, lit=1, eye=2, cp=(0, 8, -11), ph=1, fl=(-6, 0, -6), fr=(6, 0, 4)), 2), pose(pel=(0, -1, 1), lean=0.0, head=(-0.4, 0, 0), hl=(-13, 21, 7), hr=(13, 21, 7), gl=1, gr=1, lit=2, eye=2, cp=(0, 10, -13), ph=2.4, **G(-5, 5, 2)), pose(pel=(0, -1.5, 1), lean=0.1, head=(-0.35, 0, 0), hl=(-3, 17, 12), hr=(3, 17, 12), gl=1, gr=1, lit=1, eye=2, cp=(0, 13, -13), ph=3.6, **G(-5, 5, 2)), pose(pel=(0, -2, 1), lean=0.18, head=(-0.3, 0, 0), hl=(-3, 14, 12), hr=(3, 14, 12), eye=2, cp=(0, 8, -12), ph=4.6, **G(-5, 5, 1)), (b, 1))
    # (2026-12-24) 황소처럼: 앞발로 땅을 긁는다 → 고개를 숙이고 내달린다 → 미끄러지며 선다 / 헛친 뿔이 땅에 박혀 끙끙 뽑는다 / 숨을 고른다 / 어질어질
    def scrape(i):
        t = i / 6; k = t / .62 if t < .62 else 1 - (t - .62) / .38; return pose(pel=(0, -3.6 + .5 * s(i, 6), -2), lean=.86 + .05 * s(i, 6), head=(.3 + .12 * s(i, 6, .3), 0, 0), hl=(-12, 5, -7), hr=(12, 5, -7), cp=(0, 2 + 2 * s(i, 6), -9), ph=t * TAU, eye=2, lit=i % 2, fl=(-5.5, 0, 6), fr=(5.5, 0 if t < .62 else 4 * sin((t - .62) / .38 * pi), 6 - 17 * k))
    A['paw'] = [scrape(i) for i in range(6)]
    A['bull'] = [{**p, 'ph': i / 8 * TAU, 'cp': (0, 13 + 1.6 * s(i, 8, .1), -20), 'eye': 2, 'lit': 1} for i, p in enumerate(walk(pose(lean=1.02, head=(.2, 0, 0), pel=(0, -3.2, 0), fl=(-4.5, 0, 0), fr=(4.5, 0, 0), hl=(-12.5, 7, -9), hr=(12.5, 7, -9)), 8, 15, 8, 1.7, 0))]
    A['skid'] = [pose(pel=(0, -5.6, -5), lean=.5, twist=.2, head=(-.3, -.2, 0), hl=(-13, 9, 6), hr=(13, 7, 8), cp=(0, 14, 5), ph=1, eye=2, **G(12, 3, 2)), pose(pel=(0, -6.4, -6), lean=.28, twist=.5, head=(-.3, -.5, 0), hl=(-13, 8, 5), hr=(12, 3, 6), cp=(-3, 9, 7), ph=2, eye=2, **G(12, 2, 2)), pose(pel=(0, -4, -2), lean=.4, twist=.3, head=(-.2, -.3, 0), hl=(-12, 6, 2), hr=(11, 4, 4), cp=(-2, 4, -2), ph=3, eye=2, **G(8, -2, 1))]
    A['stuck'] = [pose(pel=(0, -7.6 + .7 * s(i, 6), -2 - 1.6 * s(i, 6)), lean=1.34 - .05 * s(i, 6), roll=.05 * s(i, 3), head=(.98 + .05 * s(i, 6), .06 * s(i, 3), 0), hl=(-9.5, .5, 11), hr=(9.5, .5, 11), cp=(2 * s(i, 6), 3 + 2 * s(i, 6, .2), -5), ph=i / 6 * TAU, eye=1, **G(-7, 3 if i % 3 else 5, 1)) for i in range(6)]
    A['rest'] = [pose(pel=(0, -4.6 + .6 * s(i, 6), 0), lean=.8 + .05 * s(i, 6, .1), head=(.02 + .1 * s(i, 6, -.1), 0, 0), hl=(-6.2, 7.6, 6.5), hr=(6.2, 7.6, 6.5), cp=(0, -1 + s(i, 6), -6), ph=i / 6 * TAU, eye=1, **G(3, -2, 1)) for i in range(6)]
    A['dizzy'] = [pose(pel=(1.6 * s(i, 8), -2.4 + .6 * abs(s(i, 8)), 0), lean=.3 + .1 * s(i, 8, .25), roll=.13 * s(i, 8), head=(.25 + .2 * s(i, 8, .25), .2 * s(i, 8), .3 * s(i, 8, .1)), hl=(-10 + 2 * s(i, 8), 3, 4), hr=(10 + 2 * s(i, 8), 3, 4), cp=(3 * s(i, 8, .3), 0, -6), ph=i / 8 * TAU, eye=1, **G(3 * s(i, 8), -3 * s(i, 8), .5)) for i in range(8)]
    A['hit'] = [pose(pel=(0, -2, -3), lean=-0.25, roll=0.14, head=(-0.3, 0.3, 0.2), hl=(-13, 9, 3), hr=(12, 13, 4), eye=0, cp=(0, 2, 2), **G(-8, 4)), pose(pel=(0, -5, -2), lean=0.5, roll=-0.1, head=(0.5, 0, -0.2), hl=(-9, 2, 7), hr=(9, 1, 7), eye=0, ph=1, **G(-7, 4)), pose(pel=(0, -5.5, -2), lean=0.6, roll=0.08, head=(0.55, 0, 0.2), hl=(-9, 1, 7), hr=(9, 2, 7), eye=0, ph=2, **G(-7, 4)), pose(pel=(0, -5, -2), lean=0.52, roll=0.0, head=(0.5, 0, 0), hl=(-9, 2, 7), hr=(9, 2, 7), eye=0, ph=3, **G(-7, 4))]
    # 쓰러짐: 젖혀졌다 → 무릎 꿇고 → 한 손으로 버티다 → 앞으로 쓰러진다
    kn = dict(fl=(-6, 0, -9), fr=(6, 0, -9), ftl=(1.2, -0.1), ftr=(1.2, 0.1))
    A['death'] = seq(pose(pel=(0, -1, -4), lean=-0.45, head=(-0.6, 0, 0.1), hl=(-14, 12, 3), hr=(13, 15, 3), eye=2, lit=2, cp=(0, 3, 3), **G(-9, 4)), pose(pel=(0, -6.0, 0), lean=0.3, head=(0.3, 0, 0), hl=(-10, 0, 5), hr=(10, 0, 5), eye=1, ph=1, lit=1, **kn), pose(pel=(0, -6.6, 0), lean=0.8, head=(0.4, 0, 0), hl=(-9, 4, 12), hr=(5, 7, 8), eye=0, ph=2, cp=(0, 6, -7), **kn), pose(pel=(0, -6.8, 0), lean=0.95, roll=0.1, head=(0.5, 0, 0.1), hl=(-9, 6, 12), hr=(5, 8, 8), eye=0, ph=2.5, cp=(0, 7, -7), **kn),
                     pose(pel=(0, -9.4, 0), lean=1.36, roll=0.0, head=(-0.1, 0.5, 0), hl=(-12, 12, 6), hr=(12, 12, 6), eye=0, ph=3, cp=(0, 3, 4), cw=0.9, **kn), pose(pel=(0, -9.8, 0), lean=1.42, head=(-0.1, 0.6, 0), hl=(-12, 12, 5), hr=(12, 12, 5), eye=None, ph=3.4, cp=(0, 0, 5), cw=0.9, **kn))
    return A
def tip(P):      # 번쩍이는 자리 · 이펙트가 나는 자리: 고개를 숙이면 앞쪽 뿔 끝 · 불을 쥔 주먹 (둘 다 쥐었으면 사이) · 그 밖에는 오른손
    R = Rig(D, P)
    if P['lean'] + P['head'][0] > 1.0: return R.neck + R.HR @ (V(9.2, 17.2, 3.4) * HK)
    l, r = R.arm['l'][2], R.arm['r'][2]
    if P['gl'] and P['gr']: return (l + r) / 2
    return l if P['gl'] and not P['gr'] else r
if __name__ == '__main__': main(render, frames(), 'hornKnight3', 'u_hornKnight3', tip=tip)
