"""사람 꼴이 아닌 보스 넷의 동작: slime 20층 슬라임 왕(+half 갈라진 몸) · turtle 25층 용암 거북 · bird 55층 폭풍 새 · whale 60층 하늘 고래
  python3 tools/boss_beasts.py slime|half|turtle|bird|whale [보기.png [줄,줄 [배]]]"""
from boss_moves import *
from boss_necro import many_
def smin(fs, k=3.0):
    def f(p): d = np.stack([g(p) for g in fs], 1); return -np.log(np.maximum(np.exp(-d * 2 / k).sum(1), 1e-300)) * k / 2
    return f
def mk(name):
    A, beat = {}, {}
    def add(k, fr, b): A[k] = fr; beat[k] = b
    W = lambda i, n, o=0: sin((i / n + o) * TAU)
    if name in ('slime', 'half'):
        Z = 1.0 if name == 'slime' else .74
        setup(136, 104, 68, 90, {'sl': ['#22502c', '#347a3c', '#54a848', '#86d458', '#d4fc94'], 'in': ['#143420', '#1e4a2a', '#2c6636', '#418a44', '#66b050'], 'go': ['#7a4a18', '#b87c28', '#ecb840', '#ffe07a', '#fffbd0'], 'gm': ['#8c1c3c', '#c83454', '#ff6c80', '#ffc4cc', '#ffffff']}, outline=(12, 26, 18), yaw=.5, pitch=.2, rim=('sl', 'go'))
        B0 = dict(sq=1.0, w=1.0, p=(0, 0, 0), ln=(0, 0), ph=0.0, eye=1, mouth=0, cr=(0, 0, 0), L=(-19, 3, 9), R=(19, 3, 9), drip=0.0, sink=0.0)
        P_ = lambda **k: {**B0, **k}
        def build(P):
            q = P['sq']; w = P['w'] / math.sqrt(max(.3, q)); h = 27 * q * Z; r = 19 * w * Z; ph = P['ph']; up = V(*P['p']) - V(0, P['sink'] * 34 * Z, 0); lx, lz = P['ln']; p = []
            c = lambda y: V(lx * (y / h) ** 1.3, y, lz * (y / h) ** 1.3)
            fs = [ell(c(h * .42), (r * .92, h * .46, r * .82)), ell(c(h * .72), (r * .60, h * .30, r * .56)), ell(V(0, h * .10, 1), (r * 1.18, h * .13 + 1.5, r * 1.02))]
            for i in range(9): a = i / 9 * TAU + .3; k = 1.12 + .16 * sin(ph + i * 2.1); fs.append(ell(V(sin(a) * r * k, 1.8, cos(a) * r * k * .88), (4.2 * Z + abs(sin(i * 3.3)) * 2, 2.6, 4.0 * Z)))
            for k, sx in (('L', -1), ('R', 1)):
                t = V(*P[k]) * Z * V(1, 1, 1); s0 = V(sx * r * .62, h * .42, r * .25); m = (s0 + t) / 2 + V(sx * 2, 3, 0); fs.append(lock([s0, m, t], 5.4 * Z, 3.8 * Z)); fs.append(ell(t, (4.8 * Z, 4.4 * Z, 4.8 * Z)))
            hi = lambda x, y, z: (x * .55 - z * .2) / r - (y - h * .5) / h * .95
            p.append(([(smin(fs, 3.4), 'sl', ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z: hi(x, y, z) > .42, 1, None), (lambda x, y, z: hi(x, y, z) > .78, 0, None), (lambda x, y, z: hi(x, y, z) < -.42, 3, None), (lambda x, y, z: np.hypot((x - lx * .7 + r * .36) * 1.0, (y - h * .80) * 1.3) < 3.0 * Z, 4, None), (lambda x, y, z: np.hypot(x - lx * .5 + r * .58, y - h * .60) < 1.5 * Z, 4, None),
                 *[(lambda x, y, z, i=i: (z > 0) & (np.hypot(x - sin(i * 2.4) * r * .6, y - h * (.2 + .5 * ((i * .37 + ph * .06) % 1))) < 1.6 * Z), 3, None) for i in range(5)]))], up, I3, 48))
            tp = c(h * 1.0) + V(*P['cr']) * Z; M = euler((lz * .02 + P['cr'][2] * .05, 0, -lx * .03 - P['cr'][0] * .06)); k = Z * 1.0
            crown = lambda q: np.maximum(np.abs(np.hypot(q[:, 0], q[:, 2]) - 7.0 * k - q[:, 1] * .12) - 1.0, np.maximum(-q[:, 1] - 1.6, q[:, 1] - (3.4 + 5.2 * np.abs(np.sin(np.arctan2(q[:, 0], q[:, 2]) * 2.5 + .3)) ** 1.4) * k)) * .8
            p.append(([(crown, 'go', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (x > 2.4), 1, None), (lambda x, y, z: near(y, .2, .5) | near(y, 3.0, .4), 1, None), (lambda x, y, z: (np.hypot(x) if 0 else np.abs(np.sin(np.arctan2(x, z) * 2.5 + .3))) > .985, 3, None), (lambda x, y, z: (np.abs(np.sin(np.arctan2(x, z) * 2.5 + .3)) > .93) & near(y, 1.7, .9), 2, 'gm')))], up + tp, M, 14))
            return p, up, h, r
        def render(P):
            p, up, h, r = build(P); img, part = L.down(*L.march(p)); lx, lz = P['ln']; K, D = '#0e2a18', '#1a4426'
            if P['sink'] > .02:   # 땅속으로: 발밑 아래는 지운다
                img[L.FOOT + 3:, :, 3] = 0
            e = P['eye']; q = up + V(lx * .55 - r * .02, h * .56, r * .7 + lz * .55); n = 1 if Z < 1 else 2
            if e is not None:
                wd, hh = (3, 6) if Z == 1 else (2, 4); g = 5 if Z == 1 else 3; d = []
                for s_ in (-1, 1):
                    for y in range(hh):
                        for x in range(wd):
                            X = -g - wd + x if s_ < 0 else g + x
                            if e == 0 and y != hh // 2: continue
                            if e == 2 and y == 0 and ((s_ < 0 and x == wd - 1) or (s_ > 0 and x == 0)) is False and y < 1 and x != (wd - 1 if s_ < 0 else 0): d.append((X, y + 1 if 0 else y, K)) if 0 else None; continue
                            d.append((X, y, K))
                    if e: d.append(((-g - wd) if s_ < 0 else g, 1 if e == 1 else 2, '#e8ffc0'))
                    if e == 2: d += [((-g - wd - 1 + j) if s_ < 0 else (g + wd - j), -2 + j // 2, K) for j in range(wd + 2)]
                m = P['mouth']; w_ = (5 if Z == 1 else 3)
                if m == 1: d += [(x, hh + 2 + y, K if y in (0, 4 * n // 2) or abs(x) == w_ else D) for x in range(-w_, w_ + 1) for y in range(0, 2 * n + 1) if not (abs(x) == w_ and y in (0, 2 * n))]
                elif m == 0: d += [(x, hh + 2 + (1 if abs(x) < 3 else 0), K) for x in range(-3, 4)]
                stamp(img, part, {1}, q, d)
            return img
        A['idle'] = [P_(sq=1 + .05 * W(i, 6), cr=(0, .6 * W(i, 6, -.1), 0), ph=i / 6 * TAU, L=(-19, 3 + W(i, 6, .2), 9), R=(19, 3 + W(i, 6, .2), 9)) for i in range(6)]
        A['run'] = [P_(sq=1 - .16 * W(i, 8), p=(0, max(0, W(i, 8, -.25)) * 5, 0), ln=(1.5 * W(i, 8), 5 + 3 * W(i, 8, .15)), cr=(0, 1.8 * max(0, W(i, 8, -.35)), 0), ph=i, L=(-20, 3, 5 + 6 * W(i, 8)), R=(20, 3, 5 + 6 * W(i, 8))) for i in range(8)]
        b = P_(); fl = P_(sq=.62, L=(-24, 2, 8), R=(24, 2, 8))
        add('slam', seq(P_(sq=.82, eye=2), (P_(sq=1.22, ln=(0, -6), L=(-13, 40, 4), R=(13, 40, 4), eye=2, mouth=1, ph=1), 1), P_(sq=1.28, ln=(0, -8), L=(-12, 43, 0), R=(12, 43, 0), eye=2, mouth=1, ph=2), P_(sq=.66, ln=(0, 9), L=(-13, 3, 28), R=(13, 3, 28), eye=2, mouth=1, cr=(0, 5, 0), ph=3), P_(sq=.74, ln=(0, 7), L=(-13, 3, 26), R=(13, 3, 26), eye=2, cr=(0, 1, 0), ph=4), (b, 1)), 4)
        add('ball', seq(P_(sq=.9, ln=(0, -3), eye=2), (P_(sq=1.12, ln=(0, -8), L=(-20, 14, -3), R=(20, 14, -3), eye=2, mouth=1, ph=1), 1), P_(sq=.86, ln=(0, 12), L=(-15, 12, 20), R=(15, 12, 20), eye=2, mouth=1, cr=(0, 3, 0), ph=2), P_(sq=.92, ln=(0, 8), L=(-16, 9, 18), R=(16, 9, 18), eye=2, mouth=1, ph=3), (b, 1)), 3)
        add('big', seq(P_(sq=.85, L=(-10, 10, 20), R=(10, 10, 20), eye=2), (P_(sq=1.2, w=1.05, ln=(0, -5), L=(-9, 38, 8), R=(9, 38, 8), eye=2, mouth=1, ph=1), 2), P_(sq=.8, ln=(0, 12), L=(-9, 14, 26), R=(9, 14, 26), eye=2, mouth=1, cr=(0, 4, 0), ph=3), (b, 1)), 4)
        add('puff', seq(P_(sq=.8, eye=0), P_(sq=1.02, w=1.14, eye=0, ph=1), P_(sq=1.12, w=1.30, eye=2, L=(-24, 12, 6), R=(24, 12, 6), ph=2), P_(sq=1.18, w=1.42, eye=2, L=(-28, 16, 6), R=(28, 16, 6), cr=(0, 1, 0), ph=3), P_(sq=.6, w=1.0, eye=0, mouth=1, L=(-30, 4, 8), R=(30, 4, 8), cr=(0, 7, 0), ph=4), P_(sq=.7, w=.94, eye=0, mouth=1, L=(-26, 3, 8), R=(26, 3, 8), ph=5), (b, 1)), 4)
        add('rain', seq(P_(sq=.76, eye=2), (P_(sq=1.24, L=(-17, 36, 2), R=(17, 36, 2), eye=2, mouth=1, cr=(0, 1, 0), ph=1), 1), P_(sq=1.16, L=(-22, 32, 2), R=(22, 32, 2), eye=2, mouth=1, ph=2, cr=(0, 2, 0)), P_(sq=1.2, L=(-18, 37, 2), R=(18, 37, 2), eye=2, mouth=1, ph=3), (b, 1)), 3)
        add('sink', seq(P_(sq=.8, w=1.04), *[P_(sq=.8 - .06 * i, w=1.0 + .05 * i, sink=.17 * i, ph=i, eye=2 if i < 3 else 0, L=(-20, 3 + 4 * i, 8), R=(20, 3 + 4 * i, 8)) for i in range(1, 6)]), 6)
        A['hit'] = [P_(sq=.84, ln=(4, -6), eye=0, mouth=1, cr=(3, 4, 0), L=(-23, 9, 5), R=(20, 12, 5)), P_(sq=1.1, ln=(-4, -2), eye=0, mouth=1, cr=(-3, 2, 0), ph=1), P_(sq=.92, ln=(3, 0), eye=0, mouth=1, cr=(2, 1, 0), ph=2), P_(sq=1.03, ln=(-2, 0), eye=0, mouth=1, ph=3)]
        A['death'] = seq(P_(sq=1.16, ln=(3, -7), eye=0, mouth=1, L=(-23, 20, 4), R=(21, 24, 4), cr=(3, 4, 0)), P_(sq=.8, w=1.04, eye=0, mouth=1, cr=(2, 1, 0), ph=1), P_(sq=.55, w=1.02, eye=0, L=(-24, 1.5, 8), R=(24, 1.5, 8), cr=(3, 0, 3), ph=2), P_(sq=.36, w=.92, eye=0, mouth=2, L=(-25, 1, 8), R=(25, 1, 8), cr=(5, 0, 6), ph=3), P_(sq=.22, w=.80, eye=None, L=(-25, .5, 8), R=(25, .5, 8), cr=(7, 0, 9), ph=4), P_(sq=.15, w=.72, eye=None, L=(-25, 0, 8), R=(25, 0, 8), cr=(8, 0, 10), ph=5))
        return render, A, beat, ('slimeKing3', 'u_slimeKing3') if name == 'slime' else ('slimeHalf3', 'u_slimeHalf3')
    if name == 'turtle':   # 옆모습: 머리는 +z
        setup(148, 104, 70, 88, {'sk': ['#4c2620', '#7c4030', '#a85c40', '#d08858', '#f0b884'], 'sh': ['#1c1218', '#33201f', '#4e302a', '#6c463a', '#8e6250'], 'la': ['#c42a14', '#f0561c', '#ff9430', '#ffd05c', '#fff6c0'], 'dk': ['#160c0e', '#241414', '#38201c', '#4e2e26', '#6a4034']}, outline=(20, 10, 12), yaw=1.22, pitch=.17, rim=('sk', 'sh'))
        B0 = dict(p=(0, 0, 0), rot=(0, 0, 0), hd=(0, 0, 0), nk=(0, 0), jaw=0.0, eye=1, lit=0, ph=0.0, tail=0.0, FL=(0, 0), FR=(0, 0), BL=(0, 0), BR=(0, 0), tuck=0.0, flip=0.0)
        P_ = lambda **k: {**B0, **k}
        def build(P):
            R = euler(P['rot']) @ rz(0); piv = V(0, 13, 0); up = V(*P['p']); T = lambda v: R @ (V(*v) - piv) + piv + up; p = []; g = P['lit']; tk = P['tuck']
            def shell_(q): d = ell((0, 14.5, -2), (15.5, 13.5, 18.5))(q); return np.maximum(d, 9.5 - q[:, 1] + np.abs(q[:, 2] + 2) * .04)
            def hexs(x, y, z):   # 등딱지 판: 옆 · 위에서 본 육각 금
                a = np.arctan2(y - 11, np.abs(x) + .01); u = a * 9.5; v = z + 2; r_ = np.floor(u / 6.2); v2 = v + (r_ % 2) * 4.2; return np.minimum(np.abs((u / 6.2) % 1 - .5) * -1 + .5, np.abs((v2 / 8.4) % 1 - .5) * -1 + .5) * 7
            p.append(([(shell_, 'sh', ink((lambda x, y, z: hexs(x, y, z) < 1.1, 1 if not g else 2, 'la'), (lambda x, y, z: hexs(x, y, z) < .55, 2 + min(2, g), 'la'), (lambda x, y, z: near(y, 10.4, 1.0), 3, None), (lambda x, y, z: (hexs(x, y, z) > 2.4) & (np.sin(x * 1.1 + z * .9 + y) > .75), 3, None))), (ell((0, 9.0, -2), (12.6, 5.0, 15.6)), 'dk', ink((lambda x, y, z: near(np.sin(z * .55), 1, .06), 0, None)))], T((0, 0, 0)), R, 34))
            for i, (x, y, z, h, a) in enumerate(((0, 26.6, 5, 7.5, -.15), (0, 27.4, -3, 10.5, .12), (0, 24.6, -11, 8.5, .55), (-7.5, 24.0, 2, 6, -.0), (-8.0, 22.6, -7, 6.5, .35), (7.5, 24.0, 2, 6, 0), (8, 22.6, -7, 6.5, .35), (0, 19.0, -17.4, 6, 1.05), (-11.5, 18.6, -2, 5, 0), (11.5, 18.6, -2, 5, 0))):
                M = R @ rz(-x * .075) @ rx(-a); p.append(([(rock((0, h * .1, 0), (3.6, h * .5, 3.6), .9, 60 + i) if 0 else gem((0, 0, 0), 3.7, h * 1.12, 3), 'la', ink((lambda x, y, z: x > -99, 1 + (1 if g else 0), None), (lambda x, y, z, h=h: y > h * .42, 2 + (1 if g else 0), None), (lambda x, y, z, h=h: y > h * .78, 3, None), (lambda x, y, z: z < -.4, 0 + (1 if g else 0), None)))], T((x, y - 1.2, z)), M, 13))
            # 머리: 부리 진 입 · 이마 뿔 · 타는 눈
            hp, ht = P['nk']; H0 = V(0, 12.0, 14); HC = V(0, 14.0 + hp - tk * 3, 25.0 + ht - tk * 15); HR = R @ euler(P['hd'])
            if tk < .8:
                p.append(([(cap(H0, HC + V(0, -.6, -3), 5.8, 5.0), 'sk', ink((lambda x, y, z: near(np.sin(z * 1.2), 1, .1), 1, None)))], T((0, 0, 0)), R, 40))
                j = P['jaw']; up_ = [(rock((0, 1.8, 2.0), (6.0, 4.8, 7.4), .80, 71), 'sk', ink((lambda x, y, z: (y < .4) & (z > 2), 3, None), (lambda x, y, z: (np.abs(x) > 3) & (np.hypot(z - 2.6, y - 3.2) < 1.9), 0, 'dk'), (lambda x, y, z: near(y - 5 + z * .16, 0, .5) & (z < 5), 1, None), (lambda x, y, z: (np.hypot(z - 8, y - 2.6) < .8), 0, None))), (lock([(0, 5.2, 5), (0, 7.6, 5.4), (0, 9.8, 3.8)], 2.2, .4), 'la'), *[(lock([(sx * 4.2, 5.0, -1), (sx * 5.6, 8.0, -3.6), (sx * 5.4, 9.6, -7)], 2.2, .4), 'la') for sx in (-1, 1)], (cone((0, .6, 8.4), (0, -2.0, 9.4), 1.8, .4), 'sk', ink((lambda x, y, z: x > -99, 4, None)))]
                p.append((up_, T(HC), HR, 20)); JR = HR @ rx(j)
                p.append(([(box((0, -1.6, 3.6), (4.4, 1.8, 5.6), 1.0), 'sk', ink((lambda x, y, z: (y > -.6), 1 if j > .15 else 1, 'la' if j > .15 else None), (lambda x, y, z: (y > -.6) & (np.abs(x) > 3), 4, None)))], T(HC + V(0, -1.6, -1.4)), JR, 14))
                if j > .25: p.append(([(ell((0, 0, 0), (3.6, 2.6 + j, 4.2)), 'la', ink((lambda x, y, z: x > -99, 1 + min(3, g), None)))], T(HC + V(0, -1.6, 1.0)), HR @ rx(j * .5), 8))
            # 다리: 굵은 기둥 · 발톱
            for k, x, z in (('FL', -10.5, 10), ('FR', 10.5, 10), ('BL', -10.5, -13), ('BR', 10.5, -13)):
                dz, dy = P[k]
                if tk > .8: continue
                a = V(x, 11, z); b = V(x * 1.06, 1.8 + dy, z + 1.5 + dz); m = (a + b) / 2 + V(np.sign(x) * 1.2, .5, 1.2 if z > 0 else -1.4)
                aw, bw, mw = T(a), (T(b) if P['flip'] > .5 or abs(P['rot'][0]) > .6 else V(*b) + up * V(1, 1, 1)), T(m); mw = (aw + bw) / 2 + R @ V(np.sign(x) * 1.0, .4, 1.0 if z > 0 else -1.2)
                p.append(([(cap(aw, mw, 5.4, 4.6), 'sk', ink((lambda x, y, z: np.sin(x * .9 + y * 1.1 + z) > .7, 1, None))), (cap(mw, bw, 4.6, 4.2), 'sk', ink((lambda x, y, z: np.sin(z * 1.1 + y * .9) > .75, 0, 'la')))], V(0, 0, 0), I3, 80))
                FRm = R if P['flip'] > .5 or abs(P['rot'][0]) > .6 else I3
                p.append(([(ell((0, -.2, .8), (4.7, 2.6, 5.2)), 'sk'), *[(ell((q * 2.6, -.9, 5.0), (1.2, 1.1, 1.5)), 'sk', ink((lambda x, y, z: x > -99, 4, None))) for q in (-1, 0, 1)]], bw, FRm, 9))
            if tk < .8: p.append(([(lock([(0, 9, -18), (0, 8 + P['tail'], -23), (0, 9 + P['tail'] * 2.2, -27)], 3.4, .8), 'sk', ink((lambda x, y, z: z < -24, 2, 'la')))], T((0, 0, 0)), R, 34))
            return p, T, HC, HR
        def render(P):
            p, T, HC, HR = build(P); img, part = L.down(*L.march(p))
            if P['tuck'] < .5 and P['eye'] is not None:
                e = P['eye']; q = T(HC) + HR @ V(-6.0, 3.2, 2.6); d = {1: [(0, 0, '#ffe680'), (1, 0, '#ff9a30'), (0, -1, '#3a1410'), (-1, -1, '#3a1410'), (1, -1, '#3a1410')], 2: [(0, 0, '#fffbe0'), (1, 0, '#ffd850'), (-1, 0, '#ff8a28'), (-1, -1, '#3a1410'), (0, -1, '#3a1410'), (1, -1, '#3a1410'), (-2, -1, '#3a1410')], 0: [(-1, 0, '#3a1410'), (0, 0, '#3a1410'), (1, 0, '#3a1410')]}[e]
                sg = -1 if (HR @ V(-1, 0, 0)) @ L.VIEW[2] > 0 else 1
                if sg > 0: q = T(HC) + HR @ V(6.0, 3.2, 2.6)
                stamp(img, part, None, q, d, True)
            return img
        F0 = {k: B0[k] for k in ('FL', 'FR', 'BL', 'BR')}
        A['idle'] = [P_(p=(0, -.4 - .7 * W(i, 6), 0), nk=(.6 * W(i, 6, .2), 0), tail=.8 * W(i, 6, .1), ph=i) for i in range(6)]
        def st(t):
            t %= 1; return (6 - 12 * t / .6, 0) if t < .6 else (-6 + 12 * (t - .6) / .4, 4.5 * sin(pi * (t - .6) / .4))
        A['run'] = [P_(p=(0, .6 * W(i, 4), 0), rot=(0, 0, .04 * W(i, 8)), nk=(.8 * W(i, 4, .2), 1.2), tail=1.6 * W(i, 8), FL=st(i / 8), BR=st(i / 8 + .1), FR=st(i / 8 + .5), BL=st(i / 8 + .6), ph=i) for i in range(8)]
        b = P_(); up_ = dict(rot=(-.62, 0, 0), p=(0, 5, -3), FL=(3, 17), FR=(4, 15), nk=(3, 0), hd=(.2, 0, 0))
        add('slam', seq(P_(p=(0, -2, -1), rot=(.05, 0, 0), eye=2), (P_(**{**up_, 'rot': (-.5, 0, 0)}, eye=2, jaw=.4), 1), P_(**up_, eye=2, jaw=.5, lit=1), P_(p=(0, -2, 3), rot=(.16, 0, 0), FL=(5, 0), FR=(5, 0), nk=(-3, 2), hd=(.2, 0, 0), jaw=.3, eye=2, lit=1), P_(p=(0, -1.4, 2), rot=(.10, 0, 0), FL=(5, 0), FR=(5, 0), nk=(-2, 1), eye=2), (b, 1)), 4)
        add('bash', seq(P_(p=(0, -1, -2), nk=(-1, -2)), (P_(p=(0, -2.4, -6), rot=(.08, 0, 0), nk=(-2, -5), hd=(.25, 0, 0), eye=2, FL=(5, 0), FR=(6, 0), BL=(4, 0), BR=(5, 0)), 1), P_(p=(0, 1, 7), rot=(-.10, 0, 0), nk=(-1, 2), hd=(.3, 0, 0), eye=2, FL=(-8, 2), FR=(-6, 1), BL=(-9, 0), BR=(-8, 0)), P_(p=(0, 0, 6), nk=(0, 1), eye=2, FL=(-6, 0), FR=(-4, 0), BL=(-7, 0), BR=(-6, 0)), (b, 1)), 3)
        br = lambda i, j=.75, **k: P_(p=(0, -.6, 2), rot=(-.05, 0, 0), nk=(1.0 + .4 * (i % 2), 3), hd=(-.05 + .05 * (i % 2), .08 * (i - 1), 0), jaw=j, eye=2, lit=2, tail=1.5, FL=(4, 0), FR=(3, 0), ph=i, **k)
        add('breath', seq(P_(nk=(2, -3), hd=(-.2, 0, 0), jaw=.2), (P_(p=(0, .5, -3), rot=(-.14, 0, 0), nk=(5, -5), hd=(-.35, 0, 0), jaw=.35, eye=0, lit=1), 1), br(0), br(1), br(2), (b, 1)), 3)
        add('inhale', seq(P_(nk=(-1, 2), jaw=.4), P_(p=(0, -1.6, -2), nk=(-2, 4), jaw=.85, eye=2, lit=0, ph=1), P_(p=(0, -1.8, -3), rot=(.03, 0, 0), nk=(-2, 5), jaw=.95, eye=2, lit=1, ph=2), P_(p=(0, -1.6, -2), nk=(-1.6, 4), jaw=.9, eye=2, lit=1, ph=3), P_(p=(0, .4, -4), rot=(-.12, 0, 0), nk=(3, -4), jaw=.1, eye=0, lit=2), br(1, .8), (b, 1)), 4)
        ro = lambda i, **k: P_(p=(0, .8, 0), rot=(-.16, 0, 0), nk=(6 + (i % 2) * .6, 1), hd=(-.5, .08 * (i - 1), 0), jaw=.8, eye=2, tail=2, FL=(4, 0), FR=(3, 0), ph=i, **k)
        for nm, w_ in (('orbs', P_(p=(0, -2.6, 0), nk=(-2, -4), hd=(.3, 0, 0), eye=0, lit=1)), ('bombs', P_(p=(0, -3.4, 0), rot=(.12, 0, 0), nk=(-3, -6), hd=(.4, 0, 0), eye=0, lit=2)), ('roar', P_(p=(0, -1.6, -1), nk=(-2, -3), hd=(.25, 0, 0), eye=0))):
            hs = [ro(0, lit=1), ro(1, lit=1), ro(0, lit=1)] if nm != 'bombs' else [P_(p=(0, 2.4, 0), rot=(.05, 0, 0), nk=(-1, -2), hd=(.2, 0, 0), jaw=.3, eye=2, lit=2), P_(p=(0, -1, 0), rot=(.03, 0, 0), nk=(-1, -2), eye=2, lit=2), P_(p=(0, 1.8, 0), nk=(-1, -2), jaw=.3, eye=2, lit=2)]
            add(nm, seq(P_(p=(0, -1, 0), nk=(-1, -1)), (w_, 1), *hs, (b, 1)), 3)
        stp = lambda k: seq(P_(p=(0, .4, -1), **{k: (3, 5)}), (P_(p=(0, 1.8, -2), rot=(-.24, 0, .06), nk=(2, 0), eye=2, lit=1, **{k: (7, 15)}), 1), P_(p=(0, -1.8, 2), rot=(.10, 0, -.04), nk=(-2, 1), hd=(.15, 0, 0), jaw=.3, eye=2, lit=2, **{k: (8, 0)}), P_(p=(0, -1.4, 2), rot=(.08, 0, -.03), nk=(-2, 1), eye=2, lit=1, **{k: (8, 0)}), (b, 1))
        add('spikes', stp('FL'), 3); add('rocks', stp('FR'), 3); add('crawl', stp('FL')[:4] + [P_(p=(0, -1.6, 3), rot=(.1, 0, 0), nk=(-2.4, 3), hd=(.1, 0, 0), jaw=.4, eye=2, lit=2, FL=(9, 0)), b], 3)
        add('erupt', seq(P_(p=(0, -2, 0), nk=(-2, -5)), P_(p=(0, -4.4, 0), nk=(-4, -8), tuck=.5, eye=0, lit=1), P_(p=(0, -5, 0), nk=(-4, -8), tuck=.6, eye=0, lit=2), P_(p=(0, 1.5, 0), rot=(-.04, 0, 0), nk=(1, 0), jaw=.6, eye=2, lit=3), P_(p=(0, .4, 0), nk=(1, 0), jaw=.5, eye=2, lit=2), (b, 1)), 3)
        A['dash'] = [P_(p=(0, 1.6, 2), tuck=1, lit=1, ph=i) for i in range(1)]; A['shellIn'] = seq(P_(p=(0, -2, 0), nk=(-1, -4)), P_(p=(0, -4, 0), tuck=.5, nk=(-2, -6), eye=0), P_(p=(0, -6, 0), tuck=1, lit=1))
        fp = lambda i: P_(p=(0, 1.5, 0), rot=(pi + .0, 0, .10 * W(i, 6)), flip=1, nk=(2 * W(i, 6, .2), 0), hd=(.2 * W(i, 6), 0, 0), eye=0, jaw=.4, FL=(5 * W(i, 6), 2 + 3 * W(i, 6, .3)), FR=(5 * W(i, 6, .5), 2 + 3 * W(i, 6, .8)), BL=(4 * W(i, 6, .3), 2 + 3 * W(i, 6, .6)), BR=(4 * W(i, 6, .8), 2 + 3 * W(i, 6, .1)), tail=2 * W(i, 6), ph=i)
        A['flail'] = [fp(i) for i in range(6)]; A['flipUp'] = seq(fp(0), P_(p=(0, 8, 0), rot=(pi * .62, 0, 0), flip=1, eye=2), P_(p=(0, 7, 0), rot=(pi * .25, 0, 0), flip=1, eye=2, jaw=.4), P_(p=(0, -2.6, 0), nk=(-1, 0), eye=2), b)
        A['hit'] = [P_(p=(0, -1, -3), rot=(-.12, 0, .06), nk=(3, -3), hd=(-.3, 0, .2), jaw=.5, eye=0), P_(p=(0, -2, -2), rot=(.02, 0, -.05), nk=(-1, -2), hd=(.2, 0, -.1), jaw=.2, eye=0, ph=1), P_(p=(0, -2, -2), rot=(.02, 0, .04), nk=(-1, -2), hd=(.2, 0, .1), eye=0, ph=2), P_(p=(0, -1.6, -1), nk=(-1, -1), hd=(.15, 0, 0), eye=0, ph=3)]
        fall = lambda k, **z: P_(FL=(6 * k, 0), FR=(7 * k, 0), BL=(-6 * k, 0), BR=(-7 * k, 0), **z)
        A['death'] = seq(P_(p=(0, 1, -3), rot=(-.3, 0, 0), nk=(5, 0), hd=(-.4, 0, 0), jaw=.9, eye=2, lit=2, FL=(4, 8), FR=(5, 6)), fall(.5, p=(0, -2, 0), rot=(.08, 0, .03), nk=(-3, 0), hd=(.3, 0, 0), jaw=.3, eye=0, lit=1), fall(1, p=(0, -5.5, 0), nk=(-6, 1), hd=(.2, 0, 0), jaw=.2, eye=0), fall(1.3, p=(0, -6.8, 0), nk=(-6.6, 1.6), hd=(.12, .1, .1), jaw=.05, eye=0), fall(1.4, p=(0, -7.2, 0), nk=(-7, 2), hd=(.1, .1, .14), eye=0))
        return render, A, beat, ('lavaTurtle3', 'u_lavaTurtle3')
    if name == 'bird':
        setup(152, 120, 76, 92, {'bl': ['#141a5c', '#222e94', '#3648cc', '#5670ee', '#8aa4ff'], 'lt': ['#3a64c8', '#6494ee', '#9cc4ff', '#d0e8ff', '#ffffff'], 'dk': ['#0c1038', '#161c58', '#222c7c', '#3240a0', '#4a5cc4'], 'be': ['#8a6a30', '#c8a048', '#f0d070', '#fff0b0', '#ffffff']}, outline=(8, 9, 34), yaw=1.0, pitch=.2, rim=('bl', 'lt'))
        B0 = dict(p=(0, 0, 0), rot=(0, 0, 0), wl=.3, wr=.3, fold=0.0, sw=0.0, tip=0.0, hd=(0, 0, 0), nk=(0, 0), jaw=0.0, eye=1, tail=0.0, leg=0.0, ph=0.0, lit=0)
        P_ = lambda **k: {**B0, **k}; Y0 = 24.0
        def build(P):
            R = euler(P['rot']); up = V(*P['p']) + V(0, Y0, 0); T = lambda v: R @ V(*v) + up; p = []
            p.append(([(ell((0, 0, 0), (6.4, 6.6, 11.0)), 'bl', ink((lambda x, y, z: (y < -1.6 + z * .16) & (z > -5), 2, 'lt'), (lambda x, y, z: (y < -1.6 + z * .16) & (z > -5) & (np.sin(z * 1.3 + np.abs(x)) > .6), 1, 'lt'), (lambda x, y, z: (y > 3) & (np.sin(z * 1.4) > .7), 1, None))), (ell((0, 3.2, 8), (4.6, 5.4, 6.0)), 'bl', ink((lambda x, y, z: (y < 2.4) & (z > 7), 2, 'lt')))], T((0, 0, 0)), R, 18))
            # 꼬리: 갈라진 긴 깃 셋
            for i, a in enumerate((-.42, 0, .42)):
                t = P['tail']; f = [(sin(a) * k * 6, .5 + t * k + sin(P['ph'] + k) * .4, -8 - k * 8.2 * cos(a)) for k in (0, 1, 2, 2.7 if i != 1 else 3.1)]
                p.append(([(many_([(lambda q, a=V(*f[j]), b=V(*f[j + 1]), w=w: cap(a * V(1, 2.6, 1), b * V(1, 2.6, 1), w[0], w[1])(q * V(1, 2.6, 1)) * .6) for j, w in enumerate(((2.2, 3.2), (3.2, 3.4), (3.4, .6)))]), 'bl', ink((lambda x, y, z: z < -21, 2, 'lt'), (lambda x, y, z: z < -27, 3, 'lt'), (lambda x, y, z, a=a: near(x - np.tan(a) * (-z - 8), 0, .5), 1, None)))], T((0, 0, 0)), R, 44))
            # 머리: 뒤로 뻗은 볏 · 흰 얼굴 · 굽은 부리
            HC = V(0, 9.0 + P['nk'][0], 14.5 + P['nk'][1]); HR = R @ euler(P['hd']); p.append(([(cap((0, 3, 8), HC + V(0, -1, -1), 4.6, 4.0), 'bl', ink((lambda x, y, z: (y < z * .55 - 3.6), 2, 'lt')))], T((0, 0, 0)), R, 28))
            j = P['jaw']
            p.append(([(ell((0, 0, 0), (4.8, 4.7, 5.6)), 'bl', ink((lambda x, y, z: (z > -1) & (y < 1.8 + z * .1), 3, 'lt'), (lambda x, y, z: (np.abs(x) > 2) & (z > .5) & near(y - .9 - (z - 3) * -.18, 0, .8), 0, 'dk'))), (lock([(0, .4, 4.2), (0, .2, 8.4), (0, -1.8, 11.4)], 2.7, .5), 'be', ink((lambda x, y, z: y < -.4, 1, None)))], T(HC), HR, 15))
            p.append(([(lock([(0, 0, 3.4), (0, -.2, 6.6), (0, -.9, 8.6)], 1.8, .4), 'be', ink((lambda x, y, z: x > -99, 1, None)))], T(HC + V(0, -1.9, 0)), HR @ rx(j), 11))
            for i, (a, ln) in enumerate(((.95, 12), (.62, 15), (.28, 12))): p.append(([(lock([(0, 2, -1), (0, 2 + sin(a) * ln * .55, -2 - cos(a) * ln * .55), (0, 2 + sin(a - .25) * ln, -2 - cos(a - .25) * ln)], 2.4, .4), 'bl' if i != 1 else 'lt', ink((lambda x, y, z, ln=ln: z < -ln * .62, 3 if i == 1 else 2, 'lt')))], T(HC), HR, 21))
            # 날개: 어깨 → 손목 → 깃털 여덟 (끝이 갈라진다)
            for sx, w in ((-1, P['wl']), (1, P['wr'])):
                fo = P['fold']; sw = P['sw']; a = w * 1.15; s0 = V(sx * 5.0, 3.4, 3.0); l1, l2 = 12.5, 15.0; el_ = s0 + V(sx * cos(a) * l1 * (1 - fo * .6), sin(a) * l1, 2.5 - fo * 6 - sw * 4); a2 = a * .75 + P['tip']; wr_ = el_ + V(sx * cos(a2) * l2 * (1 - fo * .8), sin(a2) * l2, -1.5 - fo * 12 - sw * 10)
                bone_ = [cap(s0, el_, 3.2, 2.8), cap(el_, wr_, 2.8, 1.8)]; p.append(([(many_(bone_), 'bl', ink((lambda x, y, z: np.sin((np.abs(x) + y) * 1.2) > .7, 1, None)))], T((0, 0, 0)), R, 46))
                fe = []; N = 9
                for i in range(N):
                    t = i / (N - 1); root = s0 + (el_ - s0) * (t / .42) if t < .42 else el_ + (wr_ - el_) * ((t - .42) / .58); an = (t ** 1.3) * (1.25 - fo * .75); lg = (11.5 + 10 * t - (4 if t > .95 else 0)) * (1 + .08 * (i % 2)); up2 = a if t < .42 else a2
                    dr = V(sx * sin(an) * cos(up2), sin(an) * sin(up2) - .10 - .18 * (1 - t) - P['tip'] * .1, -cos(an)); tp = root + dr * lg; mid = root + dr * lg * .55 + V(0, .5, 0)
                    fe.append((root, mid, tp, t))
                nrm = R @ V(-sx * sin(a2) * .9, cos(a2), .1)
                for i, (r0, m_, tp, t) in enumerate(fe):
                    u = (tp - r0) / np.linalg.norm(tp - r0); side = np.cross(u, V(-sx * sin(a2), cos(a2), 0)); side = side / max(1e-6, np.linalg.norm(side)); wd = 2.7 + t * .5
                    q = [r0 - side * wd * .8, r0 + side * wd * .8, m_ - side * wd, m_ + side * wd, tp]
                    p.append(([(sheet_([(q[0], q[1], q[2]), (q[1], q[3], q[2]), (q[2], q[3], q[4])], .55), 'bl', (lambda P_o, tn, mt, r0=r0, u=u, L_=np.linalg.norm(tp - r0), i=i: _feather(P_o, tn, mt, r0, u, L_, i)))], T((0, 0, 0)), R, 60))
            for sx in (-1, 1):   # 발: 접었다 뻗는다
                lg = P['leg']; k = V(sx * 3, -5, -1.0 + lg * 2); f = V(sx * 3.2, -8 - lg * 3.5, -4 + lg * 9); p.append(([(many_([cap(k, f, 2.0, 1.1)] + [lock([f, f + V(d * 1.6, -1.6, 1.8 + lg), f + V(d * 2.0, -3.4, 2.4 + lg * 1.6)], 1.0, .4) for d in (-1, 0, 1)] + [lock([f, f + V(0, -1.4, -2.4)], .9, .4)]), 'be', ink((lambda x, y, z: y > -7, 1, 'bl'), (lambda x, y, z: y < -10.6 - lg * 3, 0, None)))], T((0, 0, 0)), R, 24))
            return p, T, HC, HR
        def _feather(o, tn, mt, r0, u, L_, i):
            d = (o - r0) @ u / L_; tn = tn.copy(); mt = mt.copy(); li, bi = L.MATS.index('lt'), L.MATS.index('bl'); tn[:] = 2 - (i % 2); b = d > .46 + .05 * (i % 3); mt[b] = li; tn[b] = 2 - (i % 2); c = d > .82; mt[c] = li; tn[c] = 3; mt[d < .22] = bi; tn[d < .22] = 1; return tn, mt
        def render(P):
            p, T, HC, HR = build(P); img, part = L.down(*L.march(p)); e = P['eye']
            if e is not None: q = T(HC) + HR @ V(-4.0, .9, 2.8); q2 = T(HC) + HR @ V(4.0, .9, 2.8); q = q if (HR @ V(-1, 0, 0)) @ L.VIEW[2] > 0 else q2; stamp(img, part, None, q, [(0, 0, '#ffe860' if e != 2 else '#ffffff'), (1, 0, '#ffb030' if e != 2 else '#ffe860'), (-1, -1, '#0c1038'), (0, -1, '#0c1038'), (1, -1, '#0c1038')] if e else [(0, 0, '#0c1038'), (1, 0, '#0c1038'), (-1, 0, '#0c1038')], True)
            return img
        fl = lambda i, n, amp=.85, base=.18: dict(wl=base + amp * W(i, n), wr=base + amp * W(i, n), tip=-.55 * W(i, n, .25), fold=max(0, W(i, n, .25)) * .25)
        A['idle'] = [P_(p=(0, 2.0 * W(i, 8, .5), 0), rot=(-.28, 0, 0), hd=(.24, 0, 0), leg=.3, tail=-.6 + .3 * W(i, 8, .2), ph=i * .8, **fl(i, 8)) for i in range(8)]
        A['run'] = [P_(p=(0, 1.8 * W(i, 8, .5), 0), rot=(-.04, 0, 0), nk=(-1, 1), hd=(.04, 0, 0), tail=.1 * W(i, 8, .2), ph=i * .8, **fl(i, 8, .95, .15)) for i in range(8)]
        b = A['idle'][0]
        dv = lambda i, a=.0, **k: P_(p=(0, .6 * W(i, 4), 0), rot=(a, 0, .05 * W(i, 4)), nk=(-3, 3), hd=(-a * .3, 0, 0), wl=.10 + .05 * W(i, 4), wr=.10 + .05 * W(i, 4), fold=.95, sw=1.0, tip=-.1, tail=.3 * W(i, 4), eye=2, ph=i * 1.4, **k)
        rear = lambda w=1.05, **k: P_(**{**dict(p=(0, 4, -4), rot=(-.75, 0, 0), wl=w, wr=w, tip=.3, hd=(.55, 0, 0), eye=2, leg=.7, tail=-.8), **k})
        add('dash', seq(P_(p=(0, 1, -2), rot=(-.4, 0, 0), wl=.7, wr=.7, eye=2), (rear(), 1), *[dv(i) for i in range(4)], (P_(rot=(-.4, 0, 0), wl=.8, wr=.8, tip=.3, eye=2), 0), b), 3)
        add('dive', seq(P_(p=(0, 2, 0), rot=(-.5, 0, 0), wl=.6, wr=.6), (rear(1.15, p=(0, 10, -2)), 1), *[dv(i, .62, jaw=.4, leg=0) for i in range(4)], P_(p=(0, -6, 0), rot=(-.5, 0, 0), wl=-.35, wr=-.35, tip=-.2, leg=1, eye=2), b), 3)
        flap = lambda w=dict(), k=dict(): seq(P_(rot=(-.4, 0, 0), wl=.7, wr=.7, eye=2), (rear(1.2, **w), 1), rear(1.28, **{'p': (0, 5, -5), **w}), P_(**{**dict(p=(0, 0, 4), rot=(-.25, 0, 0), wl=-.15, wr=-.15, sw=-1.0, tip=-.5, hd=(.15, 0, 0), jaw=.6, eye=2, leg=.6), **k}), P_(**{**dict(p=(0, 0, 4), rot=(-.22, 0, 0), wl=-.6, wr=-.6, sw=-1.0, tip=-.3, hd=(.15, 0, 0), jaw=.4, eye=2, leg=.5), **k}), (b, 1))
        add('fan', flap(), 4); add('gust', flap(dict(p=(0, 7, -7)), dict(p=(0, 2, 6))), 4); add('ring', flap(dict(rot=(-.9, 0, 0)), dict(rot=(-.45, 0, 0), sw=0, wl=-.5, wr=-.5)), 4)
        cry = lambda i, **k: P_(**{**dict(p=(0, 3, 0), rot=(-.8, 0, 0), hd=(-.1 + .06 * (i % 2), .1 * (i - 1), 0), nk=(2, 0), jaw=.75, eye=2, wl=.95 + .08 * (i % 2), wr=.95 + .08 * (i % 2), tip=.35, leg=.8, tail=-.9, ph=i), **k})
        add('screech', seq(P_(rot=(-.1, 0, 0), hd=(.5, 0, 0), wl=.1, wr=.1, fold=.5), (P_(rot=(.05, 0, 0), hd=(.7, 0, 0), nk=(-3, -3), wl=-.3, wr=-.3, fold=.7, eye=0), 1), cry(0), cry(1), cry(2), (b, 1)), 3)
        for nm, kk in (('rain', dict(wl=1.2, wr=1.2)), ('bolt', dict(wl=1.25, wr=.4)), ('twister', dict(wl=.2, wr=1.25)), ('eye', dict(wl=1.0, wr=1.0, sw=.4))): add(nm, seq(P_(rot=(-.4, 0, 0), wl=.2, wr=.2), (rear(1.1, p=(0, 6, 0)), 1), cry(0, p=(0, 6, 0), **kk), cry(1, p=(0, 7, 0), **kk), cry(2, p=(0, 6, 0), wl=.5, wr=.5), (b, 1)), 3)
        rl = lambda a: P_(p=(0, 4, 0), rot=(-.1, 0, a), wl=.35, wr=.35, sw=.3, eye=2, ph=a); add('trap', seq(rear(1.0), *[rl(-TAU / 7 * i) for i in range(1, 7)], (b, 0)), 2); add('chain', flap(dict(wl=1.3, wr=1.3), dict(leg=1, wl=.1, wr=.1, sw=-.6)), 4)
        A['circle'] = [{**p, 'rot': (-.05, 0, -.5), 'eye': 2} for p in A['run']]; A['vanish'] = [dv(i, -.5) for i in range(4)]
        A['hit'] = [P_(p=(0, 2, -4), rot=(-.7, 0, .3), wl=.9, wr=.2, hd=(.2, .3, .3), jaw=.6, eye=0, leg=1), P_(p=(0, -2, -2), rot=(-.35, 0, -.2), wl=-.3, wr=.4, hd=(.5, 0, 0), eye=0, leg=.8, ph=1), P_(p=(0, -3, -2), rot=(-.3, 0, .15), wl=-.2, wr=-.5, hd=(.55, 0, 0), eye=0, leg=.8, ph=2), P_(p=(0, -1, -1), rot=(-.3, 0, 0), wl=.2, wr=.1, hd=(.4, 0, 0), eye=0, leg=.6, ph=3)]
        A['death'] = seq(P_(p=(0, 4, -4), rot=(-1.0, 0, .3), wl=1.1, wr=.7, jaw=.8, eye=2, leg=1, hd=(.1, .2, 0)), P_(p=(0, 0, 0), rot=(-.4, 0, .5), wl=1.1, wr=.6, eye=0, leg=1, hd=(.3, 0, 0), ph=1), P_(p=(0, -9, 0), rot=(.2, 0, .35), wl=.7, wr=.5, eye=0, leg=.4, hd=(.4, 0, 0), ph=2), P_(p=(0, -17, 0), rot=(.06, 0, .06), wl=.06, wr=.06, fold=.2, eye=0, nk=(-7, 1), hd=(.2, 0, 0), leg=-.6, ph=3), P_(p=(0, -18, 0), rot=(.03, 0, .03), wl=-.02, wr=-.02, fold=.25, eye=0, nk=(-9, 2), hd=(.12, .1, .2), leg=-.8, ph=4))
        return render, A, beat, ('stormBird3', 'u_stormBird3')
    # 하늘 고래: 옆모습
    setup(176, 124, 86, 88, {'nv': ['#171a4c', '#262c78', '#3a42a4', '#5460cc', '#7c8cec'], 'wh': ['#6c78b8', '#a4aee0', '#d4daf8', '#f0f4ff', '#ffffff'], 'co': ['#7c5c9c', '#b088cc', '#dcb8f0', '#f4e0ff', '#ffffff'], 'st': ['#58c0e8', '#94e4ff', '#d0f8ff', '#ffffff', '#ffffff'], 'mo': ['#1c1030', '#381c4c', '#5c2c64', '#8c4880', '#bc70a0']}, outline=(10, 10, 32), yaw=1.12, pitch=.2, rim=('nv', 'wh', 'co'))
    B0 = dict(p=(0, 0, 0), rot=(0, 0, 0), sp=(0, 0, 0), fl=0.3, fr=0.3, fs=0.0, jaw=0.0, eye=1, ph=0.0, puff=1.0, lit=0)   # sp: 꼬리 휨 (위아래, 옆, 꼬리지느러미 각)
    P_ = lambda **k: {**B0, **k}; Y0 = 26.0
    def build(P):
        R = euler(P['rot']); up = V(*P['p']) + V(0, Y0, 0); T = lambda v: R @ V(*v) + up; p = []; g = P['lit']; pf = P['puff']; a, sd, ta = P['sp']
        sp = lambda t: V(sd * t * t * 12, (a * t * t) * 13 + .6 * t * 3, -8 - 31 * t)   # 몸 뒤쪽 줄기 t 0~1
        S_ = [ell((0, 0, 4), (12.6 * pf, 11.2 * pf, 17.0))] + [cap(sp(i / 5), sp((i + 1) / 5), 10.2 * (1 - i / 5) ** .8 * (.5 + .5 * pf) + 2.0, 10.2 * (1 - (i + 1) / 5) ** .8 * (.5 + .5 * pf) + 2.0) for i in range(5)]
        belly = lambda x, y, z: y < -2.6 + np.where(z > 0, z * .24, z * -.02) + np.where(z < -8, ((-8 - z) / 31) ** 2 * a * 13, 0)
        p.append(([(smin(S_, 3.0), 'nv', ink((belly, 2, 'wh'), (lambda x, y, z: belly(x, y, z) & near(np.sin(np.abs(x) * .0 + (y - z * .24) * 1.55), 1, .14) & (z > -8), 1, 'wh'), (lambda x, y, z: ~belly(x, y, z) & (np.sin(x * .5 + z * .42 + 1) + np.sin(z * .3 - y * .5) > 1.35), 1, None),
             *[(lambda x, y, z, i=i: ~belly(x, y, z) & (np.hypot(np.abs(x) - 3 - 7 * abs(sin(i * 2.3)), z - 14 + i * 4.4) < (1.1 if i % 3 else 1.6)), 1 + min(2, g), 'st') for i in range(10)]))], T((0, 0, 0)), R, 58))
        j = P['jaw']; JR = R @ rx(j)
        if j > .12: p.append(([(ell((0, 0, 0), (9.6, 3.4 + j * 4, 8.4)), 'mo', ink((lambda x, y, z: x > -99, 0, None), (lambda x, y, z: (y < -1.5), 1, None)))], T((0, -3.4 - j * 2.4, 13.5)), R @ rx(j * .5), 16))
        p.append(([(lambda q: np.maximum(ell((0, .6, 9.6), (11.6 * pf, 7.6 + (pf - 1) * 8, 12.8))(q), q[:, 1] + .4 - q[:, 2] * .10), 'wh', ink((lambda x, y, z: near(np.sin((y - z * .1) * 1.7), 1, .14), 1, None), (lambda x, y, z: y > -1.4 + z * .10, 3, None)))], T((0, -2.2, 1.0)), JR, 26))
        # 산호 뿔
        for sx in (-1, 1):
            q = lambda x, y, z: V(sx * x, y, z); cr = [lock([q(5, 9, 9), q(7, 14, 8), q(9.6, 18.4, 8.6), q(10.0, 23, 7)], 2.0, .8), lock([q(7, 14, 8), q(10.6, 15.6, 11), q(12.0, 18.6, 12)], 1.4, .6), lock([q(8.6, 17, 8.4), q(6.6, 20.4, 10), q(6.8, 23.2, 10.6)], 1.3, .6), lock([q(9.8, 19.6, 8.2), q(13, 21, 6.6), q(13.8, 24, 5.6)], 1.2, .5)]
            p.append(([(many_(cr), 'co', ink((lambda x, y, z: y > 20, 3 + (1 if g else 0), None), (lambda x, y, z: np.sin(y * 1.5 + z) > .75, 1, None)))], T((0, 0, 0)), R, 32))
        # 가슴지느러미 · 등지느러미 · 꼬리지느러미
        for sx, f in ((-1, P['fl']), (1, P['fr'])):
            r0 = V(sx * 10, -4, 5); sw = P['fs']; d = V(sx * cos(f), sin(f), -.35 - sw * .8); d = d / np.linalg.norm(d); b_ = V(0, 0, -1); w1 = 6.5
            A_ = [r0 + V(0, 0, 3), r0 + V(0, 0, -4.5), r0 + d * 11 + V(0, .4, 3.4), r0 + d * 11 + b_ * w1, r0 + d * 21 + b_ * 3.5, r0 + d * 18 + b_ * 9]
            p.append(([(sheet_([(A_[0], A_[1], A_[2]), (A_[1], A_[3], A_[2]), (A_[2], A_[3], A_[4]), (A_[3], A_[5], A_[4])], 1.2), 'nv', ink((lambda x, y, z, sx=sx: x * sx > 22, 2, 'wh'), (lambda x, y, z: near(np.sin(z * 1.1 + np.abs(x) * .4), 1, .1), 1, None)))], T((0, 0, 0)), R, 44))
        p.append(([(sheet_([((0, 9, -5), (0, 8, -15), (0, 17, -17)), ((0, 7, -18), (0, 6, -24), (0, 11.5, -25))], 1.0), 'nv', ink((lambda x, y, z: y > 13.5, 2, 'wh')))], T((0, a * 1.5, 0)), R, 34))
        e_ = sp(1.0); TR = R @ rx(-a * 1.4 + ta) @ ry(sd * .9)
        lobe = lambda sx: [(V(0, 0, 3), V(sx * 9, 1.2, -3), V(0, 0, -4)), (V(sx * 9, 1.2, -3), V(sx * 17, 2.6, -11), V(sx * 5, .8, -8)), (V(0, 0, -4), V(sx * 9, 1.2, -3), V(sx * 5, .8, -8))]
        p.append(([(sheet_(lobe(-1) + lobe(1), 1.2), 'nv', ink((lambda x, y, z: np.abs(x) > 10, 2, 'wh'), (lambda x, y, z: (np.abs(x) > 5) & (z < -6), 1, 'wh')))], T(e_), TR, 26))
        return p, T, R
    def render(P):
        p, T, R = build(P); img, part = L.down(*L.march(p)); e = P['eye']; s_ = -1 if (R @ V(-1, 0, 0)) @ L.VIEW[2] > 0 else 1; q = T((s_ * 11.4, 1.2, 12.0))
        d = {1: [(0, 0, '#0a0a20'), (1, 0, '#0a0a20'), (0, 1, '#0a0a20'), (1, 1, '#0a0a20'), (0, 0, '#c8f4ff'), (-1, -1, '#7c8cec'), (0, -1, '#7c8cec'), (1, -1, '#7c8cec')], 2: [(0, 0, '#ffffff'), (1, 0, '#8cecff'), (0, 1, '#8cecff'), (1, 1, '#3aa8e0'), (-1, -1, '#0a0a20'), (0, -1, '#0a0a20'), (1, -1, '#0a0a20'), (2, 0, '#0a0a20')], 0: [(-1, 0, '#0a0a20'), (0, 1, '#0a0a20'), (1, 1, '#0a0a20'), (2, 0, '#0a0a20')]}.get(e)
        if d: stamp(img, part, None, q, d, True)
        return img
    A['idle'] = [P_(p=(0, 1.6 * W(i, 8, .5), 0), sp=(.45 * W(i, 8), 0, .25 * W(i, 8, -.15)), fl=.0 + .35 * W(i, 8, .1), fr=.0 + .35 * W(i, 8, .1), ph=i) for i in range(8)]
    A['run'] = [P_(p=(0, 1.8 * W(i, 8, .5), 0), rot=(.06 * W(i, 8, .1), 0, 0), sp=(.8 * W(i, 8), 0, .4 * W(i, 8, -.15)), fl=-.1 + .55 * W(i, 8, .1), fr=-.1 + .55 * W(i, 8, .1), fs=.4, ph=i) for i in range(8)]
    b = A['idle'][0]
    sw_ = lambda i, a=0.0, **k: P_(**{**dict(p=(0, .8 * W(i, 4), 0), rot=(a, 0, .04 * W(i, 4)), sp=(.7 * W(i, 4), 0, .4 * W(i, 4, -.2)), fl=-.35, fr=-.35, fs=1.0, eye=2, lit=1, ph=i), **k})
    add('ram', seq(P_(p=(0, 1, -3), rot=(-.1, 0, 0), sp=(.3, 0, 0), eye=2), (P_(p=(0, 2, -8), rot=(-.22, 0, 0), sp=(-.7, 0, -.4), fl=.6, fr=.6, eye=2, lit=1), 1), *[sw_(i, .06) for i in range(4)], P_(rot=(-.1, 0, 0), fl=.5, fr=.5, eye=2), b), 3)
    add('tail', seq(P_(rot=(0, .2, 0), sp=(.2, -.3, 0), eye=2), (P_(p=(0, 1, 0), rot=(.1, .55, .1), sp=(.5, -1.1, .2), eye=2, lit=1), 1), P_(rot=(0, -.6, -.1), sp=(.0, .6, 0), eye=2, lit=1), P_(rot=(0, -1.6, -.12), sp=(-.1, 1.2, 0), eye=2, lit=1), P_(rot=(0, -2.6, 0), sp=(0, .9, 0), eye=2), P_(rot=(0, -4.0, 0), sp=(0, .5, 0), eye=2), (P_(rot=(0, -TAU, 0)), 1)), 3)
    op = lambda i, r=-.12, j=.62, **k: P_(**{**dict(p=(0, 1 + .5 * (i % 2), 2), rot=(r + .04 * (i % 2), .05 * (i - 1), 0), sp=(.4 - .2 * (i % 2), 0, 0), fl=.35, fr=.35, jaw=j, eye=2, lit=2, ph=i), **k})
    inh = P_(p=(0, 1, -4), rot=(-.18, 0, 0), sp=(-.4, 0, 0), puff=1.12, fl=.6, fr=.6, eye=0, lit=1)
    add('spout', seq(P_(jaw=.15), (inh, 1), op(0, -.02, .42), op(1, -.02, .46), op(2, -.02, .42), (b, 1)), 3)
    add('song', seq(P_(rot=(.12, 0, 0), eye=0), (P_(p=(0, -1, -2), rot=(.2, 0, 0), sp=(.3, 0, 0), puff=1.1, eye=0, lit=1), 1), op(0, -.5, .5), op(1, -.55, .58), op(2, -.5, .5), (b, 1)), 3)
    add('breach', seq(P_(rot=(.2, 0, 0), sp=(.4, 0, 0), eye=2), (P_(p=(0, -3, -4), rot=(.35, 0, 0), sp=(.8, 0, .3), eye=2, lit=1), 1), P_(p=(0, 6, 0), rot=(-1.05, 0, 0), sp=(-.5, 0, -.4), fl=-.5, fr=-.5, fs=1, eye=2, lit=1), P_(p=(0, 8, 0), rot=(-.8, 0, .2), sp=(-.8, 0, -.3), fl=.5, fr=.5, eye=2, lit=1), P_(p=(0, 8, 0), rot=(.5, 0, 0), sp=(.6, 0, .3), fl=.6, fr=.6, eye=2, lit=2), P_(p=(0, 2, 0), rot=(.95, 0, 0), sp=(.5, 0, .3), fl=.2, fr=.2, fs=1, eye=2, lit=2), P_(p=(0, -6, 0), rot=(.2, 0, 0), sp=(1.0, 0, .3), fl=.7, fr=.7, eye=0), (b, 1)), 3)
    add('swallow', seq(P_(jaw=.3, eye=2), P_(p=(0, 0, -3), jaw=.75, eye=2, sp=(-.3, 0, 0), lit=1), P_(p=(0, 0, -4), jaw=.95, rot=(-.08, 0, 0), eye=2, sp=(.2, 0, 0), lit=2, ph=1), P_(p=(0, 0, -3), jaw=.9, rot=(-.05, 0, 0), eye=2, sp=(-.2, 0, 0), lit=2, ph=2), P_(p=(0, 0, 4), jaw=0, puff=1.1, eye=0), P_(p=(0, 0, 3), jaw=.5, eye=2), (b, 1)), 2)
    add('inhale', seq(P_(jaw=.3, eye=2), P_(p=(0, 0, -2), jaw=.7, puff=1.03, eye=2, lit=1), P_(p=(0, .5, -4), jaw=.8, puff=1.10, rot=(-.08, 0, 0), eye=2, lit=1, ph=1), P_(p=(0, 1, -5), jaw=.1, puff=1.22, rot=(-.14, 0, 0), eye=0, lit=2, fl=.7, fr=.7), op(0, .02, .8), op(1, .02, .85), (b, 1)), 4)
    sm = lambda nm, **k: add(nm, seq(P_(sp=(.3, 0, 0)), (P_(p=(0, 2, 0), rot=(-.2, 0, 0), fl=1.0, fr=1.0, sp=(-.4, 0, -.2), eye=2, lit=1), 1), P_(**{**dict(p=(0, -1, 0), rot=(.05, 0, 0), fl=-.8, fr=-.8, sp=(.5, 0, .3), eye=2, lit=2), **k}), P_(**{**dict(p=(0, 0, 0), fl=-.6, fr=-.6, sp=(.2, 0, .1), eye=2, lit=2), **k}), (b, 1)), 3)
    sm('bubble', jaw=.35); sm('cloud', rot=(-.4, 0, 0)); sm('band', rot=(0, 0, .18), fl=.9, fr=-.9); sm('drops', rot=(0, 0, -.12), jaw=.2)
    add('collapse', seq(P_(sp=(.3, 0, 0), eye=2), (P_(p=(0, 3, 0), rot=(.15, 0, 0), sp=(1.1, 0, .5), eye=2, lit=1), 1), P_(p=(0, -1, 0), rot=(-.2, 0, 0), sp=(-1.0, 0, -.5), eye=2, lit=2, jaw=.3), P_(p=(0, 0, 0), rot=(-.15, 0, 0), sp=(-.8, 0, -.4), eye=2, lit=1), (b, 1)), 3)
    add('calves', seq(P_(rot=(-.1, 0, 0)), (P_(p=(0, 2, 0), rot=(-.3, 0, 0), fl=.8, fr=.8, eye=0, lit=1), 1), op(0, -.4, .35), op(1, -.42, .4), (b, 1)), 3); add('tide', seq(P_(puff=1.05), (P_(p=(0, 4, 0), rot=(-.45, 0, 0), sp=(.9, 0, .4), fl=1.0, fr=1.0, puff=1.12, eye=2, lit=1), 1), P_(p=(0, -2, 0), rot=(.15, 0, 0), sp=(-.7, 0, -.4), fl=-.9, fr=-.9, jaw=.7, eye=2, lit=2), P_(p=(0, -1, 0), rot=(.1, 0, 0), sp=(-.4, 0, -.2), fl=-.7, fr=-.7, jaw=.6, eye=2, lit=2), (b, 1)), 3)
    add('shadow', seq(P_(rot=(.2, 0, 0), eye=2), (P_(p=(0, -3, 0), rot=(.6, 0, 0), sp=(.5, 0, .3), eye=2), 1), *[sw_(i, 0) for i in range(4)], b), 3)
    A['hit'] = [P_(p=(0, 1, -4), rot=(-.2, 0, .14), sp=(-.6, .2, 0), jaw=.4, eye=0, fl=.7, fr=.2), P_(p=(0, -1, -2), rot=(.08, 0, -.1), sp=(.4, -.1, 0), eye=0, ph=1), P_(p=(0, -1, -1), rot=(.05, 0, .07), sp=(-.3, .1, 0), eye=0, ph=2), P_(p=(0, 0, -1), rot=(.02, 0, -.04), sp=(.2, 0, 0), eye=0, ph=3)]
    A['death'] = seq(P_(p=(0, 4, -3), rot=(-.6, 0, .15), sp=(-.7, 0, -.3), jaw=.8, eye=2, lit=2, fl=.8, fr=.8), P_(p=(0, 0, 0), rot=(-.1, 0, .4), sp=(.3, 0, 0), jaw=.4, eye=0, lit=1, ph=1), P_(p=(0, -7, 0), rot=(.15, 0, .5), sp=(.6, 0, .2), eye=0, ph=2), P_(p=(0, -13, 0), rot=(.02, 0, .3), sp=(.1, 0, 0), eye=0, fl=.5, fr=-.1, ph=3), P_(p=(0, -14, 0), rot=(0, 0, .22), sp=(-.1, 0, -.1), eye=0, fl=.4, fr=-.1, ph=4))
    return render, A, beat, ('skyWhale3', 'u_skyWhale3')
WHO = next((a for a in ('slime', 'half', 'turtle', 'bird', 'whale') if a in sys.argv), os.environ.get('BEAST'))
if WHO:
    render, A, beat, OUT = mk(WHO)
    if __name__ == '__main__':
        sys.argv.remove(WHO); print('as: { ' + ', '.join(f"{k}: '{k}'" for k in beat) + ' }, beat: { ' + ', '.join(f'{k}: {v}' for k, v in beat.items()) + ' }'); main(render, A, *OUT)
