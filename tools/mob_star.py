"""별의 끝(91~100층) 잡몹 다섯: 운석 골렘 · 빈 갑옷 · 은하 나방 · 공허 사도 · 별 먹는 이리 (공용 틀 tools/mob3.py) — 별빛 정령은 예전 그림 그대로"""
from mob3 import *
NT = ['#0a0820', '#1a1640', '#30286c', '#54489c', '#8c84cc']; NE = ['#1c1050', '#4a2484', '#9040a4', '#dc78b8', '#ffd0e0']; GL = ['#2878c8', '#5cd0f4', '#c8fcff', '#ffffff', '#ffffff']; GO = ['#4c3020', '#90642c', '#cc9c44', '#f4d880', '#fffac8']
stz = lambda x, y, z=0, th=.93: ((np.sin(np.floor(x * .9) * 12.9898 + np.floor(y * .9) * 78.233) * 43758.5453) % 1) > th
OL = (7, 5, 18)

@mob('Meteor', {'ro': ['#1c1828', '#3c3448', '#645870', '#9484a0', '#d0c0d0'], 'hot': ['#5c1448', '#b02c6c', '#f4648c', '#ffb0a0', '#fff4d8']}, W=100, H=84, foot=70, yaw=.55, pitch=.14, outline=OL)
def meteor(P):     # 운석 골렘: 떠 있는 돌조각이 붉은 별핵 둘레에 사람 꼴로 모였다 · 치면 흩어졌다 모인다
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; sp = 1 + .05 * sin(t) + .20 * w - .06 * s + .28 * hit; ln = .22 * run + .10 - .22 * w + .5 * s; C = V(0, 20 + 1.3 * sin(t) - 1.5 * s, -2 * w + 5 * s - 3 * hit); R = ry(-.2 * w + .55 * s) @ rx(ln); p = []
    HOT = lambda seed: (lambda x, y, z: np.abs(np.sin(x * .8 + np.sin(y * .9 + seed) * 1.3 + z * .5 + seed)) < .15, 1 + int(w > .6 or s > .6), 'hot')
    def st(c, b, seed, fall=0, rot=None):
        c = np.array(c, float); q = C + R @ (c * V(sp, sp, sp)); 
        if d: g = np.random.RandomState(seed); q = V(q[0] * (1 + .5 * d) + g.uniform(-3, 3) * d, q[1] * (1 - min(1, d * 1.15)) + b[1] * .7 * min(1, d * 1.15), q[2] * (1 + .4 * d))
        f, m = slab((0, 0, 0), b, seed); p.append(([(f, 'ro', then(m, ink(HOT(seed))))], q, R @ euler((seed * .7 + .6 * d, seed * 1.3 + d, seed * .5)) if rot is None else R @ rot, max(b) * 1.8))
    if d < .75: p.append(([(sph((0, 0, 0), 4.6 - 3 * d + .4 * sin(t * 2) + 1.2 * w), 'hot', ink((lambda x, y, z: np.hypot(x, y) < 2.6, 4 if w > .5 else 3, None), (lambda x, y, z: np.hypot(x, y) >= 2.6, 2, None)))], C + R @ V(0, 1.4, 1.0), R, 8))
    st((-5.6, 6.0, 0), (4.6, 4.4, 4.6), 3); st((5.4, 6.4, 0), (4.8, 4.2, 4.6), 5); st((0, 8.0, -2.6), (4.2, 4.0, 3.4), 9); st((-3.4, -3.6, 0), (3.6, 3.0, 3.6), 11); st((3.4, -3.8, 0), (3.4, 3.0, 3.6), 14); st((0, 3, -4.6), (5, 5.6, 2.2), 17)
    st((0, 13.6, 1.6), (4.0, 3.6, 4.0), 21, rot=np.eye(3))
    for sx in (-1, 1):
        r_ = sx > 0; st((sx * 11.4, 6.8 + .8 * sin(t + sx), 0), (3.6, 3.4, 3.6), 25 + sx); hy = 1.0 + 11 * w * (1 if r_ else .5) + .9 * sin(t + 1 + sx) - 1 * s; hz = 2.6 - 5 * w + (11 if r_ else 5) * s; st((sx * (12.8 - (5 if r_ else 0) * s), hy, hz), (4.2, 4.6, 4.2), 31 + sx)
        st((sx * (12.4 - (6 if r_ else 0) * s), hy - 6.6 + (13 * w if r_ else 5 * w) + 4 * s, hz + 2 + 3 * s), (3.0, 2.8, 3.0), 37 + sx); a = t + (0 if r_ else pi); st((sx * 4.2, -10.0 + .5 * sin(t + sx) + max(0, sin(a)) * 2.2 * run, 1 + 3 * cos(a) * run), (3.0, 3.6, 3.2), 43 + sx); st((sx * 4.8, -16.4 + max(0, sin(a)) * 3 * run, 2 + 5 * cos(a) * run), (3.2, 2.0, 3.8), 47 + sx, rot=np.eye(3))
    for i in range(3): a = t + i * TAU / 3; st((13.6 * cos(a), 15 + 1.4 * sin(a * 2), 9 * sin(a)), (1.4, 1.3, 1.4), 60 + i)
    if d > .3: return p
    H = C + R @ (V(0, 13.8, 5.8) * sp); return p, [(H + R @ V(sx * 1.9, 0, 0), [(0, 0, '#ffb0a0'), (0, -1, '#fff4d8')]) for sx in (-1, 1)]

@mob('Armor', {'st': ['#141828', '#2c3450', '#54648c', '#90a4c4', '#dce8f8'], 'nt': NT, 'ne': NE, 'gl': GL, 'go': GO}, W=100, H=80, foot=66, yaw=.60, pitch=.14, outline=OL)
def armor(P):      # 빈 갑옷: 안에 별하늘만 남은 옛 전사 · 금 간 투구에서 별빛이 샌다 · 긴 칼
    D = dict(hip=11.0, hw=3.0, sh=(6.4, 9.4), neck=11.6, arm=(5.8, 5.6), leg=(5.4, 5.2), ank=1.2); R, dr, _ = man(P, 'smash', D, lean=.16); w, s, d, t = W_(P), S_(P), D_(P), P['t']; p = []; B = R.B; SK = [(lambda x, y, z: np.sin(x * .5 + y * .4) > .2, 2, 'nt'), (lambda x, y, z: stz(x, y, z, .90), 2, 'gl')]
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; p.append(([(cap(a, kn, 2.0, 1.7), 'nt', ink(*SK)), (cap(kn + V(0, -.6, 0), f, 2.5, 2.1), 'st', ink((lambda x, y, z: near(x, kn[0], .5) & (z > 0), 3, None)))], O0, G0, 60)); p.append(([(sph((0, 0, .6), 2.2), 'st')], kn, G0, 4)); p.append(([(box((0, 0, 1.2), (1.9, 1.3, 3.2), .5), 'st')], f, FR, 8))
        s_, e, h = R.arm[k]; p.append(([(cap(s_, e, 1.9, 1.6), 'nt', ink(*SK)), (cap(e, h, 2.3, 2.1), 'st')], O0, G0, 60)); p.append(([(sph(h, 2.3), 'st')], O0, G0, 60))
        p.append(([(lambda q: np.maximum(ell((0, 0, 0), (4.3, 3.8, 4.3))(q), -q[:, 1] - 1.4), 'st', ink((lambda x, y, z: y < -.4, 2, 'go'))), (cone((sx * 2, 2.4, 0), (sx * 4.6, 7.4, -.6), 1.4, .3), 'st')], s_ + B @ V(sx * 1.0, .9, 0), B @ rz(-sx * .25), 11))
    p.append(([(ell((0, 6.2, 0), (6.0, 5.6, 4.4)), 'st', ink((lambda x, y, z: near(x, 0, .5) & (z > 0), 3, None), (lambda x, y, z: (np.hypot(x - 1.6 + .8 * np.sin(y * 1.8), (y - 5.6) * .62) < 2.2) & (z > 0), 1, 'nt'), (lambda x, y, z: (np.hypot(x - 1.6 + .8 * np.sin(y * 1.8), (y - 5.6) * .62) < 2.0) & (z > 0) & stz(x, y, 0, .80), 2, 'gl'), (lambda x, y, z: near(y, 2.0, .6), 2, 'go'))), (ell((0, .4, 0), (4.0, 3.0, 3.4)), 'nt', ink(*SK))], R.pel, B, 13))
    for sx in (-1, 1): p.append(([(box((0, -2.6, 0), (1.9, 3.0, .7), .3), 'st', ink((lambda x, y, z: y < -4.6, 2, 'go')))], R.T((sx * 2.6, .8, 2.6)), B @ rx(-.25) @ ry(sx * .3), 6))
    rows = []
    for j in range(5):
        v = j / 4; rows.append([V(u * (4.4 + 3.4 * v), 10.2 - 15.5 * v + ((1.6 if i % 2 else -.8) if j == 4 else 0), -3.4 - 4.4 * v * (1 + .8 * (P['k'] == 'run')) + sin(t + v * 4 + u * 2) * 1.2 * v) for i, u in enumerate(np.linspace(-1, 1, 6))])
    neb = lambda x, y: np.sin(x * .45 + np.sin(y * .5) * 1.6) * np.sin(y * .4 - x * .2 + 1); p.append(([(cloth(rows, .6), 'nt', ink((lambda x, y, z: neb(x, y) > .25, 1, 'ne'), (lambda x, y, z: neb(x, y) > .7, 2, 'ne'), (lambda x, y, z: stz(x, y, 0, .93), 2, 'gl')))], R.pel, B, 28))
    H, C = R.HR, R.H((0, 3.8, .4)); p.append(([(lambda q: np.maximum(ell((0, .4, 0), (4.5, 5.2, 4.8))(q), -box((0, .5, 5.0), (3.0, .75, 3.4))(q)), 'st', ink((lambda x, y, z: near(x, 0, .55) & (z > 1), 3, None), (lambda x, y, z: near(x, -2.4 + np.sin(y * 1.5) * .7, .4) & (y > 1.5) & (z > 0), 2, 'gl'), (lambda x, y, z: near(y, 2.0, .45), 2, 'go'))), (box((0, .5, 1.0), (3.2, 1.2, 2.6)), 'nt', ink((al, 0, None))), (lock([(0, 5.0, 1.5), (0, 8.2, -1.0), (0, 7.2, -5.4), (0, 3.4 + sin(t), -8.6)], 1.9, .5), 'ne', ink((lambda x, y, z: np.sin(z * 1.2 + t) > .3, '+1', None)))], C, H, 14))
    s_, e, h = R.arm['r']; pole(p, h, dr, -3.4, 2.0, .9, 'go', [(box((0, 2.2, 0), (3.6, .8, 1.0), .3), 'go'), (lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) * .8 + np.abs(q[:, 2]) * 1.1 - np.clip(1.9 - (q[:, 1] - 3) * .035, 0, 2) * np.clip((21 - q[:, 1]) / 3, 0, 1), 2.4 - q[:, 1]), q[:, 1] - 21) * .8, 'st', ink((lambda x, y, z: x > .2, 3, None), (lambda x, y, z: near(x, 0, .35) & (y < 15), 2, 'gl')))], R.front)
    c = ('#c8fcff', '#5cd0f4') if d < .6 else ('#1a1640', '#1a1640'); return p, [(C + H @ V(sx * 1.5, .5, 3.8), [(0, 0, c[0])]) for sx in (-1, 1)]

@mob('Moth', {'nt': NT, 'ne': NE, 'fu': ['#3c2c44', '#6c5868', '#a4909c', '#dcccc8', '#fffaf0'], 'gd': GO, 'gl': GL}, W=92, H=72, foot=60, yaw=.30, pitch=.10, outline=OL, idle=8, run=8, z=.80)
def moth(P):       # 은하 나방: 날개 가득 성운 · 노려보는 별눈 무늬 · 깃털 더듬이
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; hit = P['k'] == 'hit'; run = P['k'] == 'run'; f = (.62 * sin(t) + .18) * (1 - d) - .55 * w + .95 * s + 1.1 * d + .3 * hit; C = V(0, 21 + 1.8 * sin(t + 2.4) * (1 - d) + 2 * w - 2 * s - 8 * d, -2 * w + 5 * s); R = rx(.10 + .2 * run - .2 * w + .5 * s - .9 * d) ; p = []; neb = lambda x, y: np.sin(np.abs(x) * .42 + np.sin(y * .4) * 1.7) * np.sin(y * .45 - np.abs(x) * .28 + 1)
    UP = [(1, 1), (5, 8), (11, 14.4), (18, 18), (24, 18.6), (25, 15), (23, 12), (24, 8.6), (20.6, 5), (20, 1), (15, -1), (8, -2.4), (2, -2.6)]; LO = [(1, -1), (8, -2), (15.6, -3), (19, -6), (17, -9), (17.8, -12.6), (14, -13.6), (12.4, -18), (9, -21.6), (8, -16), (5.4, -12), (2.6, -7)]
    def wing(P_, sx, eye, er, z0, fl):
        Q_ = [(sx * x, y) for x, y in P_]; ed = lambda x, y: -poly2(Q_, np.stack([x, y, x * 0], 1)); ex, ey = eye; dd = lambda x, y: np.hypot(np.abs(x) - ex, y - ey) + .3 * np.sin(np.arctan2(y - ey, np.abs(x) - ex) * 5)
        return ([(puffy(Q_, .9, 2.4), 'nt', ink((lambda x, y, z: neb(x, y) > .05, 0, 'ne'), (lambda x, y, z: neb(x, y) > .34, 1, 'ne'), (lambda x, y, z: neb(x, y) > .70, 2, 'ne'), (lambda x, y, z: stz(x, y, 0, .95), 2, 'gl'), (lambda x, y, z: ed(x, y) < 2.0, 0, 'nt'), (lambda x, y, z: near(ed(x, y), 1.1, .6) & (np.sin(np.arctan2(y, np.abs(x)) * 24) > .5), 3, 'gd'), (lambda x, y, z: dd(x, y) < er, 0, 'nt'), (lambda x, y, z: dd(x, y) < er * .82, 2, 'gd'), (lambda x, y, z: dd(x, y) < er * .55, 1, 'gl'), (lambda x, y, z: dd(x, y) < er * .30, 0, 'nt')))], C + R @ V(sx * 1.6, 0, z0), R @ ry(sx * fl), 38)
    for sx in (-1, 1): p.append(wing(LO, sx, (12.0, -7.6), 3.0, -2, f * .8)); p.append(wing(UP, sx, (15.8, 10.4), 4.3, -1, f))
    p.append(([(ell((0, 1.4, 0), (4.4, 4.2, 3.8)), 'fu', ink((lambda x, y, z: np.sin(np.arctan2(x, y - 1) * 8) > .5, '-1', None))), *[(ell((0, -3.0 - i * 2.6, .6 - .4 * i * s), (3.7 - i * .6, 1.9, 3.3 - i * .5)), 'fu', ink((lambda x, y, z, i=i: near(y + 3.0 + i * 2.6, -1.3, .55), 1, 'gl'))) for i in range(5)]], C, R, 20))
    H = C + R @ V(0, 6.4, 1.8); p.append(([(ell((0, 0, 0), (3.6, 3.3, 3.2)), 'fu'), *[(sph((sx * 2.2, .4, 2.0), 1.7), 'gl', ink((al, 1, None), (lambda x, y, z: y > 1.0, 3, None))) for sx in (-1, 1)], *[(lock([(sx * 1.6, 2.6, 1), (sx * 4.6, 7.0, 1), (sx * (9.0 + sin(t)), 9.2, 1)], 1.0, .4), 'gd') for sx in (-1, 1)], *[(lock([(sx * x, y, 1), (sx * (x - .6), y + 2.6, 1)], .6, .3), 'gd') for sx in (-1, 1) for x, y in ((4.0, 6.0), (6.2, 7.8), (8.2, 8.8))]], H, R, 14)); return p

@mob('Voidling', {'ro': ['#0c0a18', '#1c1830', '#34284c', '#54406c', '#887098'], 'hot': ['#7c2410', '#dc6020', '#ffb050', '#fff0b8', '#ffffff'], 'dk': ['#020208', '#040410', '#0a0818', '#14102c', '#241c44'], 'ne': NE, 'gl': GL}, W=88, H=76, foot=62, yaw=.46, pitch=.13, outline=(5, 4, 14))
def voidling(P):   # 공허 사도: 얼굴 자리에 작은 검은 구멍 · 둘레를 도는 타는 고리 · 옷자락 끝이 부서져 떠오른다
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; R, dr, _ = man(P, 'slash', dict(hip=9.6, hw=2.4, sh=(5.2, 8.6), neck=11.4, arm=(5.6, 5.8), leg=(4.4, 4.4), ank=1), floaty=2.4, lean=.12); p = []; B = R.B
    p.append(([(skirt(13.0, 3.4, 7.2, (1.4 * sin(t), -3 * s - 2 * (P['k'] == 'run')), t, 5, 2.6, .85), 'ro', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 5 + t) < -.5, '-1', None), (lambda x, y, z: (y < -8 - 2 * np.sin(np.arctan2(x, z) * 5)) & (np.sin(x * 1.3 + y * 1.7) > .5), 1, 'ne'), (lambda x, y, z: near(x, .4, .8) & (z > 0) & (np.sin(y * 1.6) > .2), 1, 'ne')))], R.T((0, 2, 0)), R.G @ ry(R.q['twist'] * .5), 19))
    p.append(([(ell((0, 5.6, 0), (5.0, 5.4, 3.8)), 'ro'), (lambda q: np.maximum(ell((0, 9.4, -.2), (6.8, 4.6, 5.2))(q), 7.2 + .9 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 7) - q[:, 1]), 'ro', ink((lambda x, y, z: y < 8.2 + .9 * np.sin(np.arctan2(x, z) * 7), 2, 'ne')))], R.pel, B, 13))
    for k, sx in (('l', -1), ('r', 1)):
        s_, e, h = R.arm[k]; p.append(([(cap(s_, e, 2.1, 2.3), 'ro'), (cap(e, h, 2.3, 3.0), 'ro', ink((lambda x, y, z, h=h, e=e: ((np.stack([x, y, z], 1) - e) @ (h - e)) / ((h - e) @ (h - e)) > .92, 0, 'dk')))], O0, G0, 60)); F = frame(e, h, B @ V(0, 0, 1)); p.append(([(lock([V(i * 1.2, 1, 0), V(i * 2.2, 4.0, .4), V(i * 1.8, 7.0, 1.6)], .95, .25), 'ne', ink((lambda x, y, z: y > 4.4, 3, None), (al, '+0', None))) for i in (-1, 0, 1)], h, F, 10))
    H, C = R.HR, R.H((0, 4.4, .6)); big = 1 + .08 * sin(t * 2) + .22 * w - .5 * d
    p.append(([(lambda q: np.maximum(ell((0, .8, -1.6), (6.4, 7.0, 5.4))(q), -ell((0, 0, 3.6), (5.0, 5.2, 5.2))(q)), 'ro', ink((lambda x, y, z: z > 1.4, 3, None))), (lock([(0, 7.0, -2), (0, 8.8, -5), (0, 6.4, -9)], 2.2, .5), 'ro')], C, H, 15))
    p.append(([(sph((0, 0, 1.4), 3.5 * big), 'dk', ink((al, 0, None)))], C, H, 7)); Rg = H @ rz(.38) @ rx(.34); an = lambda x, z: np.sin(np.arctan2(x, z) * 3 - t * 2)
    p.append(([(lambda q: np.maximum(np.abs(np.hypot(q[:, 0], q[:, 2]) - 6.4 * big) - 1.5 * big, np.abs(q[:, 1]) - .5) * .8, 'hot', ink((al, 1, None), (lambda x, y, z: np.hypot(x, z) < 6.4 * big, 2, None), (lambda x, y, z: (an(x, z) > .55), 3, None)))], C + H @ V(0, 0, 1.4), Rg, 10))
    for i in range(4): u = (t / TAU + i * .25) % 1; a = i * 1.9 + 1; p.append(([(box((0, 0, 0), (1.3 * (1 - u) + .3,) * 3, .1), 'ro', ink((al, 2, None)))], R.T((0, 0, 0)) + V(8.2 * sin(a), -9 + 15 * u, 5 * cos(a)), ry(u * 3) @ rz(a), 4)) if d < .7 else None
    return p

@mob('Wolf', {'nt': NT, 'ne': NE, 'gl': GL, 'bn': ['#4c4468', '#8480a4', '#bcc0d8', '#eceef8', '#ffffff'], 'mo': ['#2c0c30', '#6c1c58', '#c43c84', '#ff80b0', '#ffd0e0']}, W=96, H=68, foot=54, yaw=.32, pitch=.14, outline=OL, run=8)
def wolf(P):       # 별 먹는 이리: 밤하늘 털에 별자리 · 성운 갈기와 꼬리 · 옆모습 (x가 앞)
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; hy = 13.0 + .5 * sin(t) + (1.8 * sin(t * 1 + .6) if run else 0) - 3.2 * w + 1.4 * s * (P['u'] < 2) - 8.6 * d; C = V(-3.6 * w + 7 * s - 3 * hit, hy, 0); pt = (.12 * sin(t) if run else 0) + .26 * w * -1 + .10 * s + .2 * hit; R = rz(pt) @ rx(.95 * d); p = []; X = C[0]
    mo = .10 + .55 * w + (1.0 if P['u'] == 1.5 and P['k'] == 'attack' else 0) + .2 * s + .5 * hit; con = [(-11, 1.6), (-6.4, 3.6), (-1.6, .6), (3.4, 3.0), (7.4, .6)]
    SKY = [(lambda x, y, z: seg_(con, x, y) < .34, 0, 'gl'), (lambda x, y, z: np.min(np.stack([np.hypot(x - a, y - b) for a, b in con]), 0) < .95, 3, 'gl')]
    p.append(([(loft([(-12, 0, 0, 4.0, 3.6), (-6, .2, 0, 4.4, 4.0), (0, -.4, 0, 5.4, 4.8), (6, .8, 0, 5.6, 4.6), (10, 3.0, 0, 4.4, 3.8)], 18), 'nt', ink((lambda x, y, z: y < -3, '-1', None), *SKY))], C, R, 26))
    for i, (x, y, a, l) in enumerate(((9.4, 6.4, 1.9, 6.4), (6.4, 6.6, 2.2, 7.4), (3.0, 5.8, 2.5, 7.0), (-.6, 5.0, 2.7, 6.0), (8.8, 1.2, 2.9, 5.6), (5.4, -.6, 3.4, 5.4))): fl = .14 * sin(t + i) + .3 * run * sin(t + i * .7) + (.3 * w - .4 * s) * .6; v = V(cos(a + fl), sin(a + fl), 0); b = V(x, y, 0); p.append(([(lock([b, b + v * l * .55 + V(0, .6, 0), b + v * l], 2.3, .3), 'ne', ink((lambda q, y_, z, b=b, l=l: np.hypot(q - b[0], y_ - b[1]) > l * .55, 3, None), (lambda q, y_, z, i=i: np.sin(q * 1.2 + y_ + i) > .4, '+1', None)))], C, R, 22))
    Hd = C + R @ V(13.6 + 1.4 * s, 6.6 - 3.0 * w + .6 * s, 0); HR = rz(-.12 * 1 + .10 * w - .22 * s - .5 * d + (.4 * hit)); p.append(([(cap((-5, -2.4, 0), (-.6, 0, 0), 4.0, 3.6), 'nt')], Hd, HR, 13))
    p.append(([(ell((0, 0, 0), (4.6, 4.0, 3.9)), 'nt'), (cap((2.6, -.4, 0), (8.4, -1.0, 0), 2.5, 1.4), 'nt', ink((lambda x, y, z: x > 8.8, 0, 'nt'), (lambda x, y, z: y < -2.0, 1, 'mo')))], Hd, HR, 13)); J = HR @ rz(-.75 * mo); p.append(([(cap((2.2, -2.8, 0), (7.4, -2.6, 0), 1.6, .9), 'nt', ink((lambda x, y, z: y > -2.3, 2, 'mo')))], Hd, J, 12))
    for x in (4.6, 6.4, 8.4): p.append(([(cone((x, -2.0, 1.4), (x + .2, -4.2, 1.4), .7, .2), 'bn'), (cone((x - .8, -2.2, 1.0), (x - .8, -.6, 1.0), .6, .2), 'bn')], Hd, HR if mo < .3 else HR, 13)) if mo > .3 else None
    for sx in (-1, 1): p.append(([(puffy([(-3.4, 2.4), (-4.4 - 1.6 * (w + s), 8.0 - 1.6 * (w + s)), (.6, 3.4)], .9, 1.6), 'nt', ink((lambda x, y, z: near(x, -2.6, .7) & (y > 3) & (y < 6), 1, 'ne')))], Hd + HR @ V(0, 0, sx * 2.4), HR @ rx(sx * .25), 12))
    q = [V(-11.6, 1.4, 0)]; 
    for i in range(1, 6): q.append(q[-1] + V(-2.9, 1.5 - .5 * i + 1.5 * sin(t - i * .8) + 1.0 * run + 1.2 * w - 3.4 * d * (i < 3), .5 * sin(t + i)))
    p.append(([(lambda Q, q=q: np.min(np.stack([cap(q[i], q[i + 1], a, b)(Q) for i, (a, b) in enumerate(((1.6, 2.4), (2.4, 3.1), (3.1, 2.8), (2.8, 1.8), (1.8, .3)))], 1), 1), 'ne', ink((lambda x, y, z: x < -21, 3, None), (lambda x, y, z: np.sin(x * 1.1 + y * 1.4) > .45, '+1', None), (lambda x, y, z: stz(x, y, 0, .92), 3, 'gl')))], C, R, 36))
    for fx, ph in ((8.0, 0.), (-10.0, pi * .85)):
        for sz in (-1, 1):
            a = t + ph + (.6 if sz > 0 else 0); lf = max(0, sin(a)) * 4.4 * run; st = cos(a) * 6.4 * run; fr = fx > 0; b = C + R @ V(fx, -1.6, sz * 2.8); g = V(X * .55 + fx + st + (1.4 if fr else -1.0) + (5.2 * s if fr else -3.4 * s) + (2.2 * w if fr else 0) + sz * .8 + (3 * d if fr else -3 * d), lf + (3.0 * s * (P['u'] == 1.5) if fr else 0), sz * 3.2 + 3 * d); k, g2 = ik(b, g + V(0, 1.4, 0), 6.6, 6.2, V(-.7 if fr else .8, 0, 0)) if not fr else ik(b, g + V(0, 1.4, 0), 6.4, 6.0, V(-1, .1, 0)); k_ = (k + g2) / 2
            p.append(([(cap(b, k, 2.7 if fr else 3.2, 1.9), 'nt', ink((al, '-1' if sz < 0 else '+0', None))), (cap(k, g2, 1.8, 1.3), 'nt', ink((al, '-1' if sz < 0 else '+0', None))), (box((g2[0] + 1.0, g2[1] - .5, g2[2]), (2.0, .95, 1.4), .4), 'nt', ink((lambda x, y, z, g2=g2: x > g2[0] + 2.0, 3, 'bn')))], O0, G0, 60))
    c = ('#ffffff', '#5cd0f4') if d < .6 else ('#1a1640', '#1a1640'); return p, [(Hd + HR @ V(2.6, 1.2, 3.4), [(0, 0, c[0]), (1, 0, c[1])])]
if __name__ == '__main__': main()
