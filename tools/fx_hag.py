"""늪 마녀가 부리는 것들 (render/hagfx.js · 2026-12-22): 가마솥 cau(끓음 셋) · 재료 개구리 frg(앉기 · 웅크림 · 뜀) · 늪 악어 crc(솟아 벌림 → 다묾 → 가라앉음 여섯) · 저주 인형 dol(바늘 0~3) · 큰 바늘 ndl · 독버섯 msh(돋음 셋 · 부풂) · 파리지옥 fly(다묾 · 벌림 · 덥석 · 씹음) · 약병 pot(넷)
python3 tools/fx_hag.py [보기.png 이름,이름]"""
from fx_sea import *
GR = ['#14200e', '#2c4420', '#4a6c2c', '#749c3c', '#b0d45c']; BR = ['#1c1210', '#3a261c', '#5e402c', '#8a6442', '#bc9468']; IR = ['#14141c', '#282a36', '#424656', '#646a7c', '#9498a8']; PU = ['#241028', '#4a2050', '#783c80', '#a864ac', '#dca0d8']; BO = ['#5c4c3c', '#948060', '#c8b48c', '#ecdcb8', '#fff8e0']; GL = ['#5c9c20', '#a4e03c', '#d8ff84', '#f8ffd8', '#ffffff']; RE = ['#3c0c18', '#7c1c2c', '#b83c44', '#e07060', '#f8b090']; CL = ['#4c3420', '#7c5834', '#ac8450', '#d4b078', '#f0d8a8']
PAL = {'gr': GR, 'br': BR, 'ir': IR, 'pu': PU, 'bo': BO, 'gl': GL, 're': RE, 'cl': CL}; OU = (14, 12, 16)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
def cyl(c, r, h): return lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]) - r, np.abs(q[:, 1] - c[1]) - h)
def cau(P):      # 가마솥: 세 발 · 해골 장식 · 넘치는 독
    f = P['f']; S_(78, 76, 39, 64, pitch=.42); bowl = lambda q: np.maximum(ell((0, 19, 0), (24, 19, 24))(q), q[:, 1] - 30); hol = ell((0, 30, 0), (19, 12, 19)); bub = lambda x, z: np.sin(x * .5 + f * 2.1) * np.sin(z * .55 - f * 2.1)
    p = [([(lambda q: np.maximum(bowl(q), -hol(q)), 'ir', ink((lambda x, y, z: near(y, 22, .9), 0, None), (lambda x, y, z: y < 9, '-1', None), (lambda x, y, z: (y < 21) & (np.sin(x * .8 + y * .4) * np.sin(z * .7) > .72), '+1', None))), (tor((0, 30, 0), 22, 2.8), 'ir', ink((lambda x, y, z: y > 31, 4, None)))], O0, G0, 60)]
    p.append(([(cyl((0, 28.6, 0), 20, 1), 'gl', ink((lambda x, y, z: bub(x, z) > .45, 3, None), (lambda x, y, z: bub(x, z) < -.35, 0, None), (lambda x, y, z: np.abs(bub(x, z)) < .1, 0, None)))], O0, G0, 60)); g = np.random.RandomState(f + 3)
    for i in range(6): a, d = g.uniform(0, TAU), g.uniform(3, 15); r = g.uniform(2, 4.4); p.append(([(ell((d * cos(a), 29 + r * .4, d * sin(a)), (r, r, r)), 'gl', ink((lambda x, y, z: x > -99, 1, None)))], O0, G0, 60))
    for i in range(3): a = i / 3 * TAU + .5; p.append(([(lock([(17 * cos(a), 10, 17 * sin(a)), (22 * cos(a), 5, 22 * sin(a)), (23 * cos(a), 0, 23 * sin(a))], 4, 2.6), 'ir', ink((lambda x, y, z: y < 2, 1, None)))], O0, G0, 60))
    p.append(([(ell((0, 17, 22), (6, 6, 4)), 'bo', ink((lambda x, y, z: (np.hypot(np.abs(x) - 2.6, y - 17) < 1.7), 0, 'br'), (lambda x, y, z: (y < 13.4) & (np.sin(x * 2.6) > .2), 0, 'br')))], O0, G0, 60))
    for s in (1, -1): x0 = (9 if s > 0 else -13); p.append(([(lock([(x0, 30, 18), (x0 + s, 24, 23.4), (x0 + s, 12 + f % 2 * 3 + s * 2, 22)], 1.9, 1.3), 'gl', ink((lambda x, y, z: x > -99, 1, None)))], O0, G0, 60)); p.append(([(tor((s * 26, 24, 0), 4.4, 1.3), 'br')], O0, G0, 60))
    return shot(p)
def frg(P):      # 재료 개구리: 등에 약초 자루 · 커다란 눈
    k = P['k']; S_(40, 36, 20, 28, yaw=.55, pitch=.28); y, sq, up = ((0, 1, 0), (0, .78, 0), (3, 1.05, .35))[k]; B = rz(up); w = lambda *q: V(0, y, 0) + B @ V(*q); eyes = []
    p = [([(ell((0, 6.4 * sq, 0), (9, 6 * sq, 7.4)), 'gr', ink((lambda x, y, z: (y < 4) & (x > 0), 2, 'bo'), (lambda x, y, z: np.sin(x * 1.1) * np.sin(z * 1.2) > .5, '+1', None))), (ell((7, 9 * sq, 0), (6, 5, 6.6)), 'gr', ink((lambda x, y, z: near(y, 7.4 * sq, .7) & (x > 7), 0, None), (lambda x, y, z: y < 6.8 * sq, 3, 'bo')))], w(0, 0, 0), B, 20)]
    for s in (1, -1):
        p.append(([(ell((8, 14 * sq, s * 4), (2.9, 2.9, 2.6)), 'gl', ink((lambda x, y, z: (np.hypot(x - 9.6, (y - 14 * sq) * .6) < 1.2), 0, 'br')))], w(0, 0, 0), B, 20))
        lg = [(-4, 5, s * 6), (-9, 8, s * 8), (-6, 0, s * 8.6), (-1, 0, s * 9)] if k < 2 else [(-5, 5, s * 6), (-11, 3, s * 7), (-16, 0, s * 7), (-20, -2, s * 7.4)]; p.append(([(lock(lg, 2.8, 1.5), 'gr')], w(0, 0, 0), B, 26)); p.append(([(lock([(5, 4, s * 5), (8, 2, s * 7), (10 if k < 2 else 13, 0 if k < 2 else 3, s * 7)], 1.8, 1.4), 'gr')], w(0, 0, 0), B, 20))
    p.append(([(ell((-3, 13 * sq, 0), (4.6, 4.4, 4.6)), 'cl', ink((lambda x, y, z: near(y, 14.6 * sq, .8), 1, 're'))), (lock([(-3, 16 * sq, 0), (-5, 21 * sq, 0), (-8, 22 * sq, 0)], 1.4, .8), 'pu')], w(0, 0, 0), B, 24)); return shot(p)
def crc(P):      # 늪 악어: 수면을 뚫고 비스듬히 솟아 덥석 문다 (이끼 낀 등비늘 · 늘어진 덩굴)
    y, op, ti = P['y'], P['op'], P['ti']; S_(156, 112, 66, 92, yaw=.38, pitch=.16); B = rz(ti); o = V(P.get('x', 0), y, 0); scl = lambda x, y, z: (np.sin(x * .8) * np.sin(z * .9) > .35); p = []
    body = loft([(-70, 0, 0, 5, 5), (-52, 0, 0, 13, 15), (-30, 0, 0, 17, 21), (-10, 0, 0, 15, 18), (2, 0, 0, 11, 14)], 28); p.append(([(body, 'gr', ink((lambda x, y, z: y < -5, 2, 'bo'), (lambda x, y, z: (y < -5) & near(np.sin(x * .7), 1, .14), 1, None), (lambda x, y, z: (y > -2) & scl(x, y, z), '-1', None), (lambda x, y, z: (y > 4) & near(np.sin(x * .7), -1, .12), 0, None)))], o, B, 84))
    for i in range(8):
        for s in (1, -1): x = -56 + i * 8; h = 11 + 5 * sin(i / 7 * pi); p.append(([(cone((x, h - 1, s * 6), (x - 4, h + 9, s * 7.5), 3.4, .5), 'gr', ink((lambda x, y, z: y > 17, 4, None)))], o, B, 84))
    for up in (1, -1):      # 위턱 · 아래턱: 길고 납작한 주둥이
        Q = B @ rz(up * op * (.62 if up > 0 else .5)); L_ = 50 if up > 0 else 46; jaw = loft([(-4, up * 5, 0, 8, 13), (10, up * 5, 0, 7, 13), (26, up * 3.6, 0, 4.8, 9), (L_ - 6, up * 3.4, 0, 4.6, 8.4), (L_, up * 3, 0, 2.6, 5)], 18)
        p.append(([(lambda q, up=up, j=jaw: np.maximum(j(q), -(q[:, 1] * up) + .2), 'gr', ink((lambda x, y, z, up=up: y * up < 1.2, 2 if up > 0 else 1, 're'), (lambda x, y, z, up=up: (y * up < 1.2) & near(np.sin(x * .9), 1, .2), 1, 're'), (lambda x, y, z, up=up: (y * up >= 1.2) & scl(x, y, z), '-1', None), (lambda x, y, z, up=up: (up < 0) & (y < -4), 3, 'bo')))], o, Q, 60)); T = []
        for i in range(9):
            for s in (1, -1): x = 12 + i * 4.3; zz = s * (12 - i * .75 if i < 5 else 7.6 - (i - 5) * .5); ln = (9 if i in (2, 7) else 5.5); T.append((cone((x, up * 1.2, zz), (x + .6, -up * ln, zz * .97), 1.7, .4), 'bo', ink((lambda x, y, z: x > -999, 4, None))))
        p.append((T, o, Q, 60))
        if up > 0:
            for s in (1, -1): p.append(([(ell((4, 13, s * 8), (5, 5, 4.4)), 'gr'), (ell((6.6, 14, s * 10), (3.2, 3.2, 3)), 'gl', ink((lambda x, y, z: near(x, 7.8, .8), 0, 'br')))], o, Q, 60)); p.append(([(ell((L_ - 4, 7.6, s * 3.4), (2.6, 2, 2)), 'gr', ink((lambda x, y, z: y > 8.6, 0, None)))], o, Q, 60))
        else: p.append(([(lock([(4, 0, 0), (16, 3, 0), (30, 1, 0)], 5, 2.6), 're', ink((lambda x, y, z: near(z, 0, .8), 1, None)))], o, Q, 40))
    for i, (x, l) in enumerate(((-42, 20), (-28, 26), (-14, 18))): p.append(([(lock([(x, 12, 14), (x - 3, 2, 19), (x - 5, 2 - l * .8, 18)], 1.6, 1), 'gr', ink((lambda x, y, z: np.sin(y * 1.1) > .2, 4, None)))], o, B, 70))
    return shot(ground(p))
def dol(P):      # 저주 인형: 꿰맨 삼베 · 단추 눈 · 푸른 모자깃 (바늘 수 만큼 꽂힌다)
    S_(44, 60, 22, 54, pitch=.08, yaw=.2, z=1.05); st = lambda x, y, z: near(np.sin(y * 1.5), 1, .3) & near(x, 0, 1.2); R_ = rz(P.get('t', 0)); p = [([(ell((0, 15, 0), (8, 10, 6)), 'cl', ink((lambda x, y, z: near(x, 0, .5), 1, None), (st, 0, 'br'), (lambda x, y, z: (np.hypot(x - 3.4, y - 18) < 2.6), 2, 're'))), (ell((0, 33, 0), (10.5, 10, 8.4)), 'cl', ink((lambda x, y, z: np.hypot(x + 4, y - 34) < 2.7, 0, 'br'), (lambda x, y, z: (near(x - 4, y - 34, .9) | near(x - 4, 34 - y, .9)) & (np.hypot(x - 4, y - 34) < 3.6), 0, 'br'), (lambda x, y, z: near(y, 28.4 + np.abs(x) * .12, .7) & (np.abs(x) < 6), 0, 'br'), (lambda x, y, z: (y < 30.6) & (y > 26.4) & near(np.sin(x * 2.1), 1, .3) & (np.abs(x) < 6), 0, 'br'), (lambda x, y, z: (y > 38) & (np.sin(x * 1.3) > .5), '-1', None)))], O0, R_, 44)]
    for s in (1, -1): p.append(([(lock([(s * 7, 20, 0), (s * 12, 18, 1), (s * 16, 21, 2)], 3.4, 3.6), 'cl', ink((lambda x, y, z: near(np.abs(x), 12, .7), 0, 'br'))), (lock([(s * 4, 8, 0), (s * 5, 3, 1), (s * 6, 0, 2)], 3.8, 3.8), 'cl', ink((lambda x, y, z: near(y, 3.6, .7), 0, 'br')))], O0, R_, 44))
    for i in range(7): a = -1.1 + i * .37; p.append(([(lock([(10 * sin(a), 33 + 9 * cos(a), -1), (15 * sin(a), 33 + 14 * cos(a), -2), (17 * sin(a) + 2, 33 + 15 * cos(a) - 2, -2)], 1.6, .8), 'pu')], O0, R_, 60))
    for i, (x, y, a) in enumerate(((3, 18, -.9), (-5, 13, .8), (-2, 38, .35))[:P['n']]): d = V(sin(-a), cos(a), .7); d /= np.linalg.norm(d); b = V(x, y, 6); p.append(([(cap(b, b + d * 13, .9, .9), 'ir', ink((lambda x, y, z: x > -99, 4, None))), (ell(b + d * 14, (2.6, 2.6, 2.6)), 're' if i != 1 else 'gl')], O0, R_, 60))
    return shot(p)
def ndl(P): S_(20, 96, 10, 92, pitch=.1); return shot([([(cone((0, 74, 0), (0, 0, 0), 2.9, .5), 'ir', ink((lambda x, y, z: x < -.4, 4, None), (lambda x, y, z: y < 22, '+1', None), (lambda x, y, z: near(np.sin(y * .5 + x * .8), 1, .05) & (y > 46), 0, None))), (ell((0, 80, 0), (6.6, 6.6, 6.6)), 're', ink((lambda x, y, z: np.hypot(x + 2.2, y - 82.4) < 1.8, 4, None), (lambda x, y, z: y < 76, 0, None)))], O0, G0, 100)])
def msh(P):      # 독버섯: 점박이 보라 갓 · 주름 · 마지막 장은 터질 듯 부푼다
    s, b = P['s'], P['b']; S_(50, 52, 25, 45, pitch=.22, z=.7); H = 17 * s; W_ = 14 * s * b; T_ = 11 * s * b; cap_ = lambda q: np.maximum(ell((0, H, 0), (W_, T_, W_))(q), -(q[:, 1] - H + 1.5)); g = np.random.RandomState(4); sp = [(g.uniform(0, TAU), g.uniform(.1, 1.2), g.uniform(.16, .3)) for _ in range(12)]
    def dots(x, y, z): u = np.stack([x / W_, (y - H) / T_, z / W_], 1); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-6; return np.any([np.linalg.norm(u - np.array([sin(t) * cos(a), cos(t), sin(t) * sin(a)]), axis=1) < r for a, t, r in sp], 0)
    p = [([(lock([(0, 0, 0), (1.5, H * .5, 0), (0, H, 0)], 5.4 * s, 4 * s), 'bo', ink((lambda x, y, z: near(y, H * .66, 1.2), 1, None), (lambda x, y, z: x > 2 * s, '-1', None))), (cap_, 'pu', ink((lambda x, y, z: (y < H) & near(np.sin(np.arctan2(z, x) * 11), 1, .4), 1, 'bo'), (lambda x, y, z: (y >= H) & dots(x, y, z), 2 if b > 1.1 else 1, 'gl')))], O0, G0, 50)]
    for i, (x, h) in enumerate(((-11, 6), (12, 8))): p.append(([(lock([(x * s, 0, 5), (x * s, h * s, 5)], 2.2 * s, 1.8 * s), 'bo'), (lambda q, x=x, h=h: np.maximum(ell((x * s, h * s, 5), (5.4 * s, 4.6 * s, 5.4 * s))(q), -(q[:, 1] - h * s + .6)), 'pu', ink((lambda x, y, z: np.sin(x * 1.7) * np.sin(y * 1.9) > .4, 1, 'gl')))], O0, G0, 50))
    return shot(p)
def fly(P):      # 파리지옥: 가시 속눈썹이 난 두 갈래 입 · 마디진 줄기 · 톱니 잎
    op, le, h = P['op'], P['le'], P['h']; S_(108, 88, 42, 78, yaw=.5, pitch=.2); hd = V(10 + le * 30, h, 0); p = [([(lock([(0, 0, 0), (-7, h * .35, 0), (-4 + le * 10, h * .75, 0), hd - V(4, 0, 0)], 4.4, 3), 'gr', ink((lambda x, y, z: near(np.sin(y * .5), 1, .08), 0, None), (lambda x, y, z: z < -1, '-1', None)))], O0, G0, 80)]
    for a in (0, 1.3, 2.6, 3.7, 5): c, s = cos(a), sin(a); p.append(([(lock([(0, 1, 0), (11 * c, 7, 11 * s), (22 * c, 1.5, 22 * s)], 4.2, .8), 'gr', ink((lambda x, y, z: y > 6, '+1', None), (lambda x, y, z: np.sin(np.hypot(x, z) * 1.3) > .7, 1, None)))], O0, G0, 80))
    H0 = rz(P.get('t', .15))
    for u in (1, -1):
        Q = H0 @ rz(u * op); lobe = lambda q, u=u: np.maximum(np.maximum(ell((14, 0, 0), (17, 10.5, 14))(q), -q[:, 1] * u + .4), -ell((14, 0, 0), (13.6, 7.4, 10.6))(q)); p.append(([(lobe, 'gr', ink((lambda x, y, z: ((x - 14) / 14.4) ** 2 + (y / 8.2) ** 2 + (z / 11.4) ** 2 < 1.0, 2, 're'), (lambda x, y, z: (((x - 14) / 14.4) ** 2 + (y / 8.2) ** 2 + (z / 11.4) ** 2 < 1.0) & (np.sin(x * 1.1) * np.sin(z * 1.2) > .45), 3, 're'), (lambda x, y, z: near(np.abs(y), 1.2, .9), 4, None), (lambda x, y, z: np.sin(x * .7 + z * .4) > .8, '-1', None)))], hd, Q, 34))
        T = []
        for i in range(11): a = -1.9 + i * .38; b = V(14 + 16 * cos(a), u * .8, 13 * sin(a)); T.append((lock([b, b + V(3 * cos(a), -u * 5, 2.4 * sin(a)), b + V(2.4 * cos(a), -u * 10, 1.6 * sin(a))], 1.2, .5), 'bo', ink((lambda x, y, z: x > -99, 3, None))))
        p.append((T, hd, Q, 40))
    if op > .3: p.append(([(lock([(4, 0, 0), (16, -1, 0), (24, 2, 2)], 2.6, 1.4), 'pu')], hd, H0, 30))
    return shot(p)
def pot(P): S_(30, 30, 15, 15); return shot([([(ell((0, -2, 0), (7, 7, 7)), 'gl', ink((lambda x, y, z: y > 1.6, 3, 'ir'), (lambda x, y, z: near(y, 1, .8), 3, None), (lambda x, y, z: np.hypot(x + 2.6, y + 1) < 1.5, 4, None), (lambda x, y, z: x > 3, 0, None))), (cap((0, 4, 0), (0, 9, 0), 2.4), 'ir', ink((lambda x, y, z: x < 0, 4, None))), (cap((0, 10, 0), (0, 11.5, 0), 2.2), 'br')], O0, rz(P['a']), 20)])
SETS = {'cau': (cau, [dict(f=i) for i in range(3)]), 'frg': (frg, [dict(k=i) for i in range(3)]), 'crc': (crc, [dict(y=-26, op=.9, ti=.75), dict(y=0, op=1.15, ti=.62), dict(y=20, op=1.0, ti=.4), dict(y=22, op=.02, ti=.16, x=8), dict(y=10, op=.06, ti=-.12, x=8), dict(y=-14, op=.1, ti=-.3, x=6)]), 'dol': (dol, [dict(n=0), dict(n=1), dict(n=2), dict(n=3)]), 'ndl': (ndl, [{}]), 'msh': (msh, [dict(s=.35, b=1), dict(s=.75, b=1), dict(s=1, b=1), dict(s=1, b=1.3)]), 'fly': (fly, [dict(op=.05, le=0, h=38), dict(op=.8, le=0, h=44, t=.5), dict(op=.9, le=.8, h=26, t=-.1), dict(op=.03, le=.8, h=22, t=-.15)]), 'pot': (pot, [dict(a=i * pi / 2 + .3) for i in range(4)])}
if __name__ == '__main__': run(SETS, 'fxhag', 'hg')
