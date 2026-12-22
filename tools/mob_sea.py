"""바다 신전(71~80층) 잡몹 여섯: 심해 아귀 · 가시 게 · 그림자 가오리 · 산호 창병 · 가라앉은 석상 · 해파리 신관 (공용 틀 tools/mob3.py)"""
from mob3 import *
SEA = {'nv': ['#0c1a30', '#16304c', '#24506c', '#3a7a8c', '#78b8b8'], 'be': ['#3a2c30', '#7a5c50', '#b89880', '#e4d0b0', '#fff8e4'], 'gl': ['#1c6c78', '#3cc0b8', '#90f4d8', '#e4fff0', '#ffffff'], 'dk': ['#04060c', '#080c18', '#101828', '#1c2840', '#2c3c58'], 'rd': ['#3c1424', '#7c2434', '#b8443c', '#e07c54', '#ffc890']}
fin = lambda pts, th=.7: puffy([(x, y) for x, y in pts], th, 2)

@mob('Angler', SEA, yaw=.42, pitch=.10, foot=52, outline=(6, 10, 20))
def angler(P):     # 심해 아귀: 몸의 반이 입 · 유리 이빨 · 머리 위 초롱
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; bob = 1.6 * sin(t) * (1 - d)
    mo = .30 + .12 * sin(t * 1) + .75 * w - .30 * s * (P['u'] == 1.5) + .5 * hit + .3 * d; mo = max(.05, mo); x0 = -4 * w + 8 * s - 3 * hit; y0 = 15 + bob - 13 * d; tl = .35 * sin(t + 1) + (.5 * sin(t * 2) if run else 0) - .5 * s
    R = rz(-.10 + .28 * w - .22 * s + .3 * hit - .42 * min(1, d * 1.6)); C = V(x0, y0 + 7 * d, 0); p = []
    spot = lambda x, y, z: (np.sin(x * 1.1 + 2) * np.sin(y * 1.3 + z * .8) > .62)
    # 몸통(위턱까지) + 벌어지는 아래턱
    up = ell((-1, 1.6, 0), (12.0, 9.2, 8.4)); body = lambda q: np.maximum(up(q), -(ell((9.5, -2.2, 0), (9.6, 3.0 + mo * 3.2, 7.4))(q)))
    p.append(([(body, 'nv', ink((lambda x, y, z: y < -2.0, '-1', None), (lambda x, y, z: spot(x, y, z) & (y > 1), '+1', None), (lambda x, y, z: (np.hypot((x - 9.5) / 9.9, (y + 2.2) / (3.3 + mo * 3.2)) < 1.06) & (x > 1), 0, 'dk'))), (ell((7.0, -1.8, 0), (5.6, 2.6 + mo * 2.6, 5.2)), 'rd', ink((lambda x, y, z: x < 6.0, 0, 'rd')))], C, R, 26))
    J = R @ rz(-.55 * mo); jw = C + R @ V(-1.0, -4.2, 0); p.append(([(lambda q: np.maximum(ell((5.6, -2.0, 0), (10.6, 5.4, 7.8))(q), q[:, 1] - .2), 'nv', ink((lambda x, y, z: y > -1.1, 1, 'rd'), (lambda x, y, z: y < -4.2, '-1', None)))], jw, J, 22))
    for i, a in enumerate((-1.25, -.72, -.2, .32, .85, 1.3)):      # 이빨: 위 · 아래 엇갈리게
        q = V(5.6 + 9.8 * cos(a), -.3, 6.9 * sin(a)); p.append(([(cone(q, q + V(.6, 4.6 if i % 2 else 3.4, 0), 1.15, .25), 'be')], jw, J, 24)) if a > -1 else None
    for i, a in enumerate((-.45, .05, .55, 1.05)): q = V(-1 + 11.4 * cos(a), 1.4, 7.6 * sin(a)); p.append(([(cone(q, q + V(.4, -3.9 if i % 2 else -2.8, 0), 1.1, .25), 'be')], C, R, 24))
    # 꼬리 · 등 · 옆 지느러미
    T = R @ ry(tl); b0 = C + R @ V(-11, 1.4, 0); p.append(([(cap((2, 0, 0), (-5, .4, 0), 4.2, 2.0), 'nv'), (fin([(-4, 1), (-9, 7.6), (-8.0, 3.4), (-12.4, 3.0), (-8.6, -.4), (-10.8, -5.0), (-6.4, -3.2), (-4, -1)], .8), 'nv', ink((lambda x, y, z: x < -5.6, '-1', None), (lambda x, y, z: near(np.sin(y * 1.5), .9, .25) & (x < -5), 3, None)))], b0, T, 18))
    p.append(([(fin([(4, 8.4), (1.6, 13.2), (-1.0, 10.6), (-3.8, 13.4), (-5.4, 10.0), (-8.6, 11.0), (-9, 5)], .7), 'nv', ink((lambda x, y, z: np.sin(x * 1.7) > .5, '-1', None)))], C, R, 20))
    fl = .5 * sin(t * (2 if run else 1)) - .9 * s + .6 * w; p.append(([(fin([(1.4, 1), (-4.4, 3.6), (-7.4, 1.2), (-5.0, -.4), (-7.0, -2.8), (-2.6, -2.6), (1.4, -1)], .8), 'nv', ink((lambda x, y, z: np.sin(y * 2.2) > .4, '-1', None), (lambda x, y, z: x < -5.0, 3, None)))], C + R @ V(-1.5, -1.6, 8.4), R @ rz(fl) @ ry(.35), 12))
    # 초롱
    sw = 2.2 * sin(t - .6) + 5 * s - 4 * w; q = [V(4, 9.6, 0), V(5.6, 15.4, 0), V(10.4 + sw * .5, 18.8 - 2 * d, 0), V(14.6 + sw, 15.6 - 4 * d, 0)]; p.append(([(lock(q, 1.2, .7), 'nv')], C, R, 30)); lit = 0 if d > .6 else 1
    p.append(([(sph((14.8 + sw, 13.6 - 4 * d, 0), 3.0 + .3 * sin(t) + .8 * w), 'gl', ink((lambda x, y, z: z < 99, 2 if lit else 0, None), (lambda x, y, z: np.hypot(x - 14.4 - sw, y - 14.4 + 4 * d) < 1.5, 4 if lit else 1, None)))], C, R, 30))
    ey = C + R @ V(3.0, 6.0, 7.6); return p, [(ey, [(0, 0, '#ffe890' if d < .5 else '#16304c'), (1, 0, '#ffe890' if d < .5 else '#16304c'), (0, 1, '#ffe890'if d < .5 else '#16304c'), (1, 1, '#04060c'), (0, -1, '#04060c'), (1, -1, '#04060c'), (-1, 0, '#04060c')])]

CR = {'sh': ['#241832', '#4c2c50', '#8a4468', '#cc7078', '#f4b09c'], 'be': SEA['be'], 'tq': ['#0c2c38', '#18545c', '#2c8c84', '#64c8a8', '#c0f4d0'], 'dk': SEA['dk']}
@mob('Crab', CR, W=88, H=64, foot=50, yaw=.24, pitch=.42, outline=(18, 10, 24))
def crab(P):       # 가시 게: 성게처럼 돋은 등껍질 · 크기가 다른 두 집게
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; y = 6.6 + .7 * sin(t) + 1.0 * w - 1.6 * s - 4 * d; C = V(-1 * w + 2 * s, y, -2 * w + 3 * s - 3 * hit); p = []; R = rz(.12 * hit + .5 * d) @ rx(-.16 * w + .12 * s)
    p.append(([(lambda q: np.maximum(ell((0, 0, 0), (12.6, 7.8, 9.4))(q), -q[:, 1] - 2.0), 'sh', ink((lambda x, y, z: y < -.2, 3, 'be'), (lambda x, y, z: near(y, .3, .8), 0, 'sh'), (lambda x, y, z: (np.sin(x * .95) * np.cos(z * .9 + y * .5) > .55) & (y > 1.4), '+1', None))), (box((0, -2.2, 0), (9.0, 1.6, 6.6), 1.2), 'be', ink((lambda x, y, z: z < 99, '-1', None)))], C, R, 20))
    for i, (x, z, h) in enumerate(((-9, 1, 5.4), (-6, -4.6, 6.4), (-4.4, 3.4, 5.6), (0, -5.6, 7.4), (1, .6, 6.8), (5.4, -4.4, 6.2), (6.2, 2.8, 5.4), (9.4, .4, 4.8))): yy = 7.6 * math.sqrt(max(0, 1 - (x / 12.6) ** 2 - (z / 9.4) ** 2)); n = V(x / 9, yy / 6, z / 6); n /= np.linalg.norm(n); q = V(x, yy - .8, z); p.append(([(cone(q, q + n * (h + .8), 1.9, .3), 'be', ink((lambda x, y, z, q=q, h=h: np.sqrt((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2) < h * .45, '+0', 'sh')))], C, R, 22))
    for sx in (-1, 1):
        for i in range(3):      # 다리
            a = t * 1 + i * 2.1 + (0 if sx > 0 else pi); lf = max(0, sin(a)) * 3 * run; st = cos(a) * 3 * run; b = V(sx * 9.6, 5.6 - 4 * d, -4.6 + i * 3.6); k = V(sx * (15.6 + (1 - abs(i - 1)) + 2 * d), 9.6 + lf - 7 * d + .5 * sin(t), -6.6 + i * 5 + st); f = V(sx * (18.6 + (1 - abs(i - 1)) * 1.4 + 2 * d), lf, -7.2 + i * 5.6 + st); p.append(([(cap(b, k, 1.9, 1.5), 'sh'), (cap(k, f, 1.5, .35), 'sh', ink((lambda x, y, z: y < 3.4, 0, 'sh')))], O0, G0, 32))
        big = 1.32 if sx > 0 else .92; up = (9 * w if sx > 0 else 5 * w) - 2 * s; rch = (9 * s if sx > 0 else 3 * s) - 3 * w      # 집게
        e = C + V(sx * 14.6, .6 - 3 * d, 5.0 - 2 * w); h = C + V(sx * (17.0 - 8 * s * (sx > 0) + 1.0 * w), 5.6 + up * .7 - 5 * s * (sx > 0) + .8 * sin(t + sx) - 9 * d, 7.0 + rch); op = .16 + .10 * sin(t + sx) + .55 * w - .28 * (P['u'] == 1.5 and P['k'] == 'attack') + .3 * d; p.append(([(cap(C + V(sx * 8, 0, 4), e, 2.2, 2.2), 'sh'), (cap(e, h, 2.2, 2.4), 'sh')], O0, G0, 40))
        F = ry(-sx * .25) @ rx(-.35 * w + 1.0 * s * (sx > 0) + .9 * d) @ rz(sx * .10)
        p.append(([(ell((0, 1.4 * big, 0), (4.4 * big, 4.6 * big, 3.2 * big)), 'sh', ink((lambda x, y, z: np.sin(x * 1.6) * np.sin(y * 1.5) > .5, '+1', None)))], h, F, 14))
        p.append(([(lock([V(-sx * 1.6, 3.6, 0) * big, V(-sx * 4.0, 7.4, 0) * big, V(-sx * 1.8, 11.4, 0) * big], 2.3 * big, .5), 'sh', ink((lambda x, y, z: y > 8.6 * big, 3, 'be')))], h, F @ rz(sx * op), 18)); p.append(([(lock([V(sx * 2.2, 3.4, 0) * big, V(sx * 4.2, 7.0, 0) * big, V(sx * 1.6, 10.6, 0) * big], 1.9 * big, .5), 'sh', ink((lambda x, y, z: y > 8.0 * big, 3, 'be')))], h, F @ rz(-sx * op), 18))
    dots = []
    for sx in (-1, 1): q = C + R @ V(sx * 3.4, 1.4, 8.6); e = q + V(sx * .8, 5.2 + .5 * sin(t + sx) - 3 * d, 2.0); p.append(([(cap(q, e, 1.0, .9), 'tq'), (sph(e, 2.1), 'tq', ink((lambda x, y, z: z < 99, 3, None)))], O0, G0, 24)); dots.append((e, [(0, 0, '#0c0814'), (0, -1, '#0c0814'), (1, -1, '#ffffff')] if d < .5 else [(0, 0, '#0c2c38'), (1, 0, '#0c2c38')]))
    return p, dots

RA = {'bk': ['#0c1028', '#182044', '#283868', '#44609c', '#7c9cd0'], 'wh': ['#3c4c6c', '#7088a4', '#a8c0cc', '#d8ecec', '#ffffff'], 'gl': ['#2060a8', '#3ca8dc', '#8ce8f8', '#e4ffff', '#ffffff']}
@mob('Ray', RA, W=88, H=64, foot=52, yaw=.85, pitch=.62, outline=(6, 8, 22), idle=8, run=8)
def ray_(P):       # 그림자 가오리: 물속을 나는 넓은 날개 · 등의 빛 무늬 · 긴 꼬리 가시
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; A_ = (.55 if run else .40) * (1 - d); f = A_ * sin(t) + .75 * w - .75 * s + .35 * hit; f2 = A_ * sin(t - .9) + .9 * w - 1.0 * s; C = V(0, 17 + 1.8 * sin(t + 2.2) * (1 - d) + 3 * w - 1.5 * s - 13 * d, -4 * w + 7 * s); R = rx(-.30 * w + .30 * s + .15 * hit) @ rz(.7 * d * (1 - d) * 2); n = 7; p = []
    prof = [(0, 11.6, -10.4), (4.4, 10.2, -10.2), (9.6, 6.6, -8.6), (15.0, 2.0, -6.6), (20.4, -3.4, -6.6), (24.6, -8.4, -8.8)]; hgt = lambda x: (np.abs(x) * .55) * f + np.clip(np.abs(x) - 9, 0, 99) ** 1.25 * .42 * (f2 - f * .4)
    xs = [q[0] for q in prof]; zf = [q[1] for q in prof]; zb = [q[2] for q in prof]
    def wing(q):
        x = np.abs(q[:, 0]); a, b = np.interp(x, xs, zf), np.interp(x, xs, zb); th = 3.6 * np.exp(-(x / 6.4) ** 2) + 1.0; e = np.maximum(np.maximum(q[:, 2] - a, b - q[:, 2]), x - 24.2); y = np.abs(q[:, 1] - hgt(x)); ed = np.clip(-e / 3, 0, 1) ** .5; return np.maximum(e * .7, y - th * ed) * .62
    L_ = lambda x, y, z: z < 99
    p.append(([(wing, 'bk', ink((lambda x, y, z: y < hgt(x) - .3, 2, 'wh'), (lambda x, y, z: (y >= hgt(x) - .3) & (np.interp(np.abs(x), xs, zf) - z < 1.5), 3, 'bk'), (lambda x, y, z: (y >= hgt(x) - .3) & near(np.sin(np.abs(x) * .62 - z * .28), .94, .12) & (np.abs(x) > 4) & (np.abs(x) < 20), 0, 'bk'), (lambda x, y, z: (y >= hgt(x) - .3) & (np.hypot(np.abs(x) - 8.4, z - 1.0) < 1.9), 2, 'gl'), (lambda x, y, z: (y >= hgt(x) - .3) & (np.hypot(np.abs(x) - 13.2, z + 2.0) < 1.4), 1, 'gl'), (lambda x, y, z: (y >= hgt(x) - .3) & (np.abs(x) < 1.1) & (np.sin(z * 1.4) > .1) & (z < 6), 1, 'gl')))], C, R, 32))
    for sx in (-1, 1): p.append(([(lock([(sx * 3.4, .4, 9.6), (sx * 4.8, -.2, 13.6), (sx * 3.4, -1.2, 16.4)], 1.7, .8), 'bk', ink((lambda x, y, z: z > 14.6, 3, 'wh')))], C, R, 24))
    tw = [V(4.5 * sin(t - i * .8) * i / 6 * (1 - d), -.4 * i * (1 - w) + 2.6 * w * i * .5, -9.4 - i * 3.6) for i in range(7)]; p.append(([(lock(tw, 1.7, .5), 'bk'), (cone(tw[5], tw[5] + V(1.4, 3.4, -3.4), 1.0, .2), 'wh')], C, R, 44))
    q = lambda sx: C + R @ V(sx * 4.4, 2.2, 7.4); return p, [(q(sx), [(0, 0, '#e4ffff'), (0, 1, '#3ca8dc')] if d < .5 else [(0, 0, '#0c1028')]) for sx in (-1, 1)]

GU = {'sk': ['#0c2830', '#184c54', '#2c8080', '#58b49c', '#b0ecc4'], 'co': ['#48182c', '#8c2c3c', '#d05848', '#f49464', '#ffd8a0'], 'sh': ['#40304c', '#806078', '#c098a0', '#ecd0c0', '#fff8ec'], 'go': ['#3c2820', '#785428', '#b88c38', '#ecc860', '#fff4b0'], 'dk': SEA['dk']}
def fin_ear(p, C, B, m='co'):      # 귀 지느러미
    for sx in (-1, 1): p.append(([(fin([(0, 2.4), (3.4 * sx, 5.8), (3.0 * sx, 2.6), (5.8 * sx, 2.0), (3.4 * sx, .2), (4.4 * sx, -2.6), (0, -1.8)], .7), m, ink((lambda x, y, z: np.abs(x) > 3.2, '+1', None)))], C + B @ V(sx * 4.4, .6, -.6), B @ ry(-sx * .5), 9))
@mob('Guard', GU, W=88, H=72, foot=60, yaw=.62, pitch=.14, outline=(8, 14, 24))
def guard(P):      # 산호 창병: 물고기 사람 · 산호 볏 투구 · 부채조개 방패 · 삼지창
    R, dr, _ = man(P, 'thrust'); p = []; limb2(p, R, 'sk', 'sk', hand='sk', foot='sk'); B = R.B
    p.append(([(ell((0, 5.0, 0), (5.4, 5.6, 4.0)), 'sh', ink((lambda x, y, z: near(np.sin(y * 1.5), -.9, .3), 1, 'sh'), (lambda x, y, z: (np.abs(x) < 1.0) & (z > 0), 3, 'sh'))), (ell((0, .4, 0), (4.2, 2.6, 3.4)), 'go', ink((lambda x, y, z: near(x, 0, 1.2) & (z > 0), 3, None)))], R.pel, B, 12))
    p.append(([(cloth([[V(x * (1 + .18 * j), -j * 2.0 - (1.2 if (i % 2 and j == 2) else 0), 2.4 - abs(x) * .3 + .5 * j) for i, x in enumerate((-4, -2, 0, 2, 4))] for j in range(3)], .6), 'co')], R.T((0, .6, .4)), B, 12))
    H, C = R.HR, R.H((0, 3.6, .4)); p.append(([(ell((0, 0, 0), (4.8, 4.6, 4.8)), 'sk', ink((lambda x, y, z: (y < -2.4) & (z > 1), '+1', None), (lambda x, y, z: near(y, -2.2, .5) & (z > 3) & (np.abs(x) < 2.6), 0, 'dk'))), (lambda q: np.maximum(ell((0, .5, -.3), (5.6, 5.4, 5.5))(q), np.minimum(.4 - q[:, 1] + 0, 99)), 'go', ink((lambda x, y, z: near(y, .9, .6), 1, 'go'), (lambda x, y, z: near(x, 0, .8), 3, 'go')))], C, H, 9)); fin_ear(p, C, H)
    p.append(([(lock([(0, 4.6, 1.8), (.3, 7.8, 1.2), (-.2, 10.8, -.4)], 1.5, .6), 'co'), (lock([(0, 5.2, -1), (0, 8.4, -2.4), (.4, 10.0, -5.0)], 1.4, .5), 'co'), (lock([(.2, 7.4, 1.2), (.2, 9.6, 3.2)], 1.0, .5), 'co'), (lock([(0, 3.8, -4), (0, 5.4, -6.6), (0, 5.0, -8.6)], 1.2, .4), 'co')], C, H, 14))
    s, e, h = R.arm['r']; pole(p, h, dr, -11, 12, .85, 'go', [(cap((-3.6, 11.4, 0), (3.6, 11.4, 0), .95, .95), 'co'), *[(cone((x, 11.4, 0), (x * .9, 11.4 + l, 0), 1.15, .25), 'co', ink((lambda x_, y, z, l=l: y > 11.0 + l * .6, 4, None))) for x, l in ((-3.6, 5.6), (0, 8.0), (3.6, 5.6))]], R.front)
    s, e, h = R.arm['l']; an = lambda x, y: np.arctan2(x, y + 4.2); rr = lambda x, y: np.hypot(x, y + 4.2); ed = lambda a: 10.6 + .8 * np.cos(a * 9)      # 부채조개
    p.append(([(lambda q: np.maximum(np.maximum(rr(q[:, 0], q[:, 1]) - ed(an(q[:, 0], q[:, 1])), np.abs(an(q[:, 0], q[:, 1])) * 5 - 6.6), np.abs(q[:, 2] + .035 * (q[:, 0] ** 2 + q[:, 1] ** 2)) - .9) * .6, 'sh', ink((lambda x, y, z: np.cos(an(x, y) * 9) < -.45, 1, 'sh'), (lambda x, y, z: rr(x, y) > 9.0, 3, 'co'), (lambda x, y, z: near(rr(x, y), 5.8, .5), '-1', None))), (sph((0, -3.6, .8), 1.9), 'go')], h + R.B @ V(-.6, .2, 1.6), R.B @ ry(-.15), 14))
    ey = C + H @ V(1.8, -.5, 4.4); e2 = C + H @ V(-1.6, -.5, 4.4); c = '#fff4b0' if D_(P) < .5 and P['k'] != 'hit' else '#0c2830'; return p, [(q, [(0, 0, c), (0, -1, c)]) for q in (ey, e2)]

ST = {'st': ['#28363c', '#50666a', '#849a94', '#b8c8b4', '#eaf4dc'], 'mo': ['#12302c', '#205040', '#3c7c50', '#70ac60', '#b4dc88'], 'gl': SEA['gl'], 'dk': SEA['dk'], 'go': GU['go']}
@mob('Statue', ST, W=100, H=84, foot=70, yaw=.60, pitch=.14, outline=(12, 18, 26), z=1.0)
def statue(P):     # 가라앉은 석상: 금 간 대리석 투사 · 한 팔은 부러졌고 안에서 물빛이 샌다 · 부러진 기둥을 몽둥이로
    D = dict(hip=12.5, hw=3.8, sh=(8.6, 11.4), neck=13.8, arm=(6.6, 6.4), leg=(6.2, 6.0), ank=1.6); Q = dict(P); R, dr, _ = man(Q, 'smash', D, lean=.16, step=5.6); p = []; B = R.B; w = W_(P)
    crk = lambda x, y, z: np.abs(np.sin(x * .55 + np.sin(y * .7) * 1.3 + z * .4)) < .10; MO = (lambda x, y, z: np.sin(x * .7 + 1) * np.sin(y * .5 + z * .6) > .72, 2, 'mo'); CK = (crk, 0, 'st')
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; p.append(([(cap(a, kn, 3.7, 2.9), 'st', ink(CK)), (cap(kn, f, 3.0, 2.4), 'st', ink(CK, (lambda x, y, z: y < 4 + np.sin(x * 2), 2, 'mo')))], O0, G0, 60)); p.append(([(box((0, 0, 1.4), (2.6, 1.8, 3.8), .5), 'st')], f, FR, 9))
        s, e, h = R.arm[k]; p.append(([(sph(s, 4.2), 'st', ink(MO))], O0, G0, 60))
        if k == 'r': p.append(([(cap(s, e, 3.3, 2.8), 'st', ink(CK)), (cap(e, h, 2.8, 2.5), 'st'), (sph(h, 3.1), 'st')], O0, G0, 60))
        else: m_ = s + (e - s) * .72; p.append(([(cap(s, m_, 3.3, 3.0), 'st', ink(CK, (lambda x, y, z, m_=m_, d=(e - s) / np.linalg.norm(e - s): ((np.stack([x, y, z], 1) - m_) @ d) > .6, 2, 'gl')))], O0, G0, 60))
    p.append(([(ell((0, 7.4, .4), (8.2, 6.2, 5.2)), 'st', ink((lambda x, y, z: near(x, 0, .6) & (z > 0) & (y > 3), 1, 'st'), (lambda x, y, z: near(y, 5.4, .55) & (z > 0) & (np.abs(x) < 6), 1, 'st'), MO, (lambda x, y, z: (np.abs(x - 2.4 + np.sin(y * 1.5) * 1.0) < .85) & (y > 2) & (y < 12) & (z > 0), 1 + int(w > .6), 'gl'))), (ell((0, 1.4, 0), (5.6, 4.4, 4.2)), 'st', ink((lambda x, y, z: near(y, 1.6, .5) & (z > 0), 1, 'st'), (lambda x, y, z: near(x, 0, .5) & (z > 0), 1, 'st')))], R.pel, B, 17))
    p.append(([(cloth([[V(x * (1 + .12 * j), -j * 3.0 - (1.6 if (i % 2 and j == 2) else 0), 3.8 - abs(x) * .3 + .5 * j) for i, x in enumerate((-5.6, -3, 0, 3, 5.6))] for j in range(3)], .9), 'st', ink((lambda x, y, z: np.sin(x * 1.9) < -.5, 1, 'st')))], R.T((0, .6, .6)), B, 14))
    p.append(([(lock([(-7.8, 12.4, 1.0), (-2, 9.2, 5.4), (3.0, 4.0, 5.6), (5.4, -1.4, 4.4)], 1.5, 1.0), 'mo', ink((lambda x, y, z: np.sin(x * 2 + y * 2) > .4, 3, None))), *[(lock([(x, y, 5.6), (x + .4, y - 3.4, 6.2)], .9, .3), 'mo') for x, y in ((-3, 9.4), (1.2, 6.0), (4, 2.4))]], R.pel, B, 18))      # 늘어진 해초
    H, C = R.HR, R.H((0, 4.2, .6)); p.append(([(ell((0, .2, 0), (4.6, 5.4, 4.8)), 'st', ink((lambda x, y, z: (z > 3) & near(x, 0, .7) & (y > -2) & (y < 1), 3, 'st'), (lambda x, y, z: (np.abs(np.abs(x) - 1.9) < 1.2) & near(y, .7, 1.0) & (z > 2), 0, 'dk'), (lambda x, y, z: near(y, -2.9, .5) & (np.abs(x) < 1.6) & (z > 2), 1, 'st'))), *[(sph((4.6 * sin(a), 2.8 + (.8 if i % 2 else 0), 4.4 * cos(a)), 1.9), 'st', ink((al, '-1' if i % 2 else '+0', None))) for i, a in enumerate(np.linspace(0, TAU, 9)[:-1])], (lambda q: np.maximum(ell((0, 1.2, -.2), (5.2, 5.6, 5.2))(q), 3.6 - q[:, 1]), 'st', ink((lambda x, y, z: x < -.5, 2, 'mo')))], C, H, 9))
    s, e, h = R.arm['r']; fl = lambda x, z: np.cos(np.arctan2(x, z) * 8); pole(p, h, dr, -4, 17, 2.4, 'st', [(cap((0, 3, 0), (0, 17, 0), 3.1, 3.4), 'st', ink((lambda x, y, z: fl(x, z) < -.3, 1, 'st'), (lambda x, y, z: near(np.sin(y * .5), .98, .05), 0, 'st'))), (box((0, 18.4, 0), (4.6, 1.7, 4.6), .5), 'st', ink((lambda x, y, z: x + z > 4.4, 2, 'mo')))], R.front)
    c = ('#90f4d8', '#e4fff0') if D_(P) < .6 else ('#101828', '#101828'); return p, [(C + H @ V(sx * 1.9, .6, 4.6), [(0, 0, c[0]), (0, -1, c[1])]) for sx in (-1, 1)]

PR = {'ro': ['#1c1440', '#342468', '#583c98', '#8c68c4', '#c8a8ec'], 'je': ['#241448', '#4c2468', '#8c4490', '#c87cb0', '#f4c4dc'], 'sh': GU['sh'], 'gl': SEA['gl'], 'dk': SEA['dk'], 'go': GU['go'], 'sk': GU['sk']}
@mob('Priest', PR, W=84, H=76, foot=62, yaw=.52, pitch=.12, outline=(12, 8, 28))
def priest(P):     # 해파리 신관: 해파리를 두건처럼 쓴 치유사 · 소라 지팡이 · 바닥에 닿지 않는 옷자락
    R, dr, _ = man(P, 'cast', floaty=1.6, lean=.06); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'ro', 'ro', r=(2.3, 2.9), hand='sk', legs='')
    p.append(([(skirt(12.5, 3.6, 7.0, (1.2 * sin(t), -2 * s), t, 6, 1.6, .85), 'ro', ink((lambda x, y, z: (np.sin(np.arctan2(x, z) * 6 + t) < -.55), '-1', None), (lambda x, y, z: y < -9.6, 2, 'go'), (lambda x, y, z: (np.hypot(x, z) < 5.4) & (y < -10.4), 1, 'dk'), (lambda x, y, z: near(x, 0, 1.4) & (z > 0) & (y > -9.8), 3, 'ro')))], R.T((0, 1.6, 0)), R.G @ ry(R.q['twist'] * .5), 18))
    p.append(([(ell((0, 5.4, 0), (5.0, 5.4, 3.8)), 'ro', ink((lambda x, y, z: near(np.abs(x) - (y - 3) * .4, 0, .7) & (z > 0), 2, 'go')))], R.pel, B, 11)); p.append(([(ell((0, 9.0, .2), (6.4, 2.6, 4.6)), 'sh', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) < -.4, 1, None)))], R.pel, B, 12))
    H, C = R.HR, R.H((0, 3.2, .4)); pu = .5 * sin(t * 2) + 1.2 * w - .8 * s
    p.append(([(ell((0, 0, 0), (4.0, 4.2, 4.0)), 'dk')], C, H, 7))
    dome = lambda q: np.maximum(ell((0, 1.0, 0), (9.0 - pu * .6, 8.8 + pu, 8.4 - pu * .6))(q), 1.2 + .8 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 7) - q[:, 1])
    p.append(([(dome, 'je', ink((lambda x, y, z: y < 2.9, 3, 'je'), (lambda x, y, z: (np.sin(np.arctan2(x, z) * 7) > .75) & (y < 8), '-1', None), (lambda x, y, z: np.hypot(x + 3.2, y - 6.6) < 1.7, 4, None), (lambda x, y, z: near(np.hypot(x - 1, z) , 3.4, .9) & (y > 6), 2, 'gl')))], C, H, 14))
    for i in range(8):      # 촉수 머리칼
        a = i / 8 * TAU + .4; r = 6.0; 
        if abs(((a + pi) % TAU) - pi) < .62: continue
        b = V(r * sin(a), 1.6, r * cos(a)); wv = lambda k: 1.3 * sin(t + i * 1.7 + k); q = [b, b + V(wv(0) * .5, -4, 0), b + V(wv(1), -8, -1 - 2 * s), b + V(wv(2) * 1.4, -11.5 - (i % 3) * 1.4, -1 - 3 * s)]; p.append(([(lock(q, 1.25, .5), 'je', ink((lambda x, y, z: np.sin(y * 1.5) > .4, 3, None)))], C, H, 24))
    s_, e, h = R.arm['r']; sp = lambda x, y, z: np.sin(np.arctan2(x, z) + (y - 15) * 1.7); pole(p, h, dr, -10.5, 11, .85, 'go', [(cap((0, 12.6, 0), (0, 20.4, 0), 4.0, .5), 'sh', ink((lambda x, y, z: sp(x, y, z) < -.55, 1, None), (lambda x, y, z: (np.hypot(x - .4, y - 13.2) < 1.9) & (z > 0), 2 if w < .6 and s < .5 else 3, 'gl'))), (cone((-3.0, 13, 0), (-5.6, 14.6, 0), 1.2, .3), 'sh'), (cone((3.0, 13.6, 0), (5.2, 15.8, 0), 1.1, .3), 'sh')], R.front)
    if s > .5 or w > .8: s_, e, hl = R.arm['l']; p.append(([(sph((0, 3.0, 1), 2.6), 'gl', ink((al, 3, None), (lambda x, y, z: np.hypot(x, y - 3) > 1.7, 1, None)))], hl, B, 7))
    c = '#90f4d8' if d < .6 else '#1c2840'; return p, [(C + H @ V(sx * 1.7, -1.0, 4), [(0, 0, c), (0, 1, c)]) for sx in (-1, 1)]
if __name__ == '__main__': main()
