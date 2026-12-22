"""태양의 사막(81~90층) 잡몹 여섯: 황금 풍뎅이 · 저주 항아리 · 모래 망령 · 태양 사제 · 붕대 거한 · 모래 암살자 (공용 틀 tools/mob3.py)"""
from mob3 import *
GO = ['#3c2418', '#7c4c20', '#c08834', '#f0c858', '#fff4b4']; TQ = ['#0c2c3c', '#145464', '#24908c', '#5cd0b0', '#d0fce0']; DK = ['#08060a', '#140e14', '#221822', '#382a34', '#504050']; BN = ['#4c3828', '#846848', '#bc9c70', '#e4cc9c', '#fff4d4']; EM = ['#7c2410', '#d85418', '#ffa030', '#ffe880', '#ffffff']; RE = ['#380c1c', '#701c2c', '#b0343c', '#dc6450', '#f8a878']

@mob('Scarab', {'go': GO, 'tq': TQ, 'dk': DK, 'em': EM}, W=72, H=56, foot=44, yaw=.55, pitch=.38, outline=(20, 10, 14))
def scarab(P):     # 황금 풍뎅이: 뿔 돋은 금 머리 · 청록 등껍질 · 치면 등껍질이 벌어지며 날개
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; C = V(0, 6.4 + .5 * sin(t) + 1.0 * w + 2.6 * s * (P['u'] < 2) - 2.4 * d, -3.4 * w + 5.4 * s - 2 * hit); R = rx(.22 * w - .30 * s - .3 * hit) @ rz(.35 * d); p = []; op = .10 * w + .62 * s + .3 * hit + .25 * d
    p.append(([(ell((0, -.6, -2), (7.0, 4.4, 9.0)), 'dk')], C, R, 16))
    for sx in (-1, 1): p.append(([(lambda q, sx=sx: np.maximum(ell((0, 0, -7.4), (8.0, 7.2, 8.8))(q), -sx * q[:, 0] + .05), 'tq', ink((lambda x, y, z: np.abs(x) < 1.3, 2, 'go'), (lambda x, y, z: y < -.6, 1, 'go'), (lambda x, y, z: near(np.sin(np.abs(x) * 1.25), -.95, .22), 0, 'tq'), (lambda x, y, z: (z > -2.4) & (y > 1), 3, 'go')))], C + R @ V(0, .4, 5.0), R @ ry(sx * op) @ rz(sx * op * .5), 22))
    if op > .3:
        for sx in (-1, 1): p.append(([(puffy([(0, 0), (sx * 6, 5), (sx * 13, 6.4), (sx * 15, 2.4), (sx * 9, -1.8)], .5, 2), 'tq', ink((al, 3, None), (lambda x, y, z: near(np.sin(x * .9 + y * .6), .9, .2), 2, None)))], C + R @ V(0, 3.2, 1.0), R @ ry(sx * .5) @ rz(sx * .3), 18))
    p.append(([(ell((0, .6, 5.4), (7.4, 5.4, 4.4)), 'go', ink((lambda x, y, z: near(x, 0, .6) & (y > 0), 1, None), (lambda x, y, z: (np.hypot(np.abs(x) - 3.6, (y - 3.6)) < 1.4), 2, 'tq')))], C, R, 13))
    H = C + R @ V(0, -.6, 10.4); HR = R @ rx(-.35 * w + .45 * s * (P['u'] < 2.5)); p.append(([(ell((0, 0, 0), (4.6, 3.4, 3.6)), 'go', ink((lambda x, y, z: z > 2.0, 1, 'go'))), (lock([(0, 1.6, 1.6), (0, 5.4, 4.6), (0, 9.8, 4.4), (0, 12.4, 1.8)], 2.0, .5), 'go', ink((lambda x, y, z: y > 8.4, 4, None)))], H, HR, 16))
    for sx in (-1, 1): p.append(([(cone((sx * 3.6, .2, 1.2), (sx * 6.6, 1.8, 4.2), 1.1, .3), 'go')], H, HR, 11))
    for sx in (-1, 1):
        for i in range(3): a = t + i * 2.1 + (0 if sx > 0 else pi); lf = max(0, sin(a)) * 2.4 * run + (2.0 * s if P['u'] < 2 else 0); st = cos(a) * 2.6 * run; b = C + R @ V(sx * 5.6, -1.4, 6 - i * 5.4); k = V(sx * 10.8, 6.0 + lf - 3 * d, C[2] + 7.6 - i * 7.2 + st); f = V(sx * (12.6 + d), lf + 0, C[2] + 9.4 - i * 8.4 + st); p.append(([(cap(b, k, 1.3, 1.1), 'go', ink((al, '-1', None))), (cap(k, f, 1.2, .4), 'dk', ink((al, 3, None)))], O0, G0, 30))
    c = '#ffa030' if d < .5 else '#140e14'; return p, [(H + HR @ V(sx * 2.9, 1.8, 2.4), [(0, 0, c), (0, 1, '#140e14')]) for sx in (-1, 1)]

@mob('Jar', {'cl': BN, 'go': GO, 'tq': TQ, 'dk': DK, 'em': EM, 'sm': ['#241038', '#44205c', '#743c8c', '#ac70bc', '#e8b8ec']}, W=84, H=72, foot=60, yaw=.50, pitch=.14, outline=(20, 12, 18))
def jar(P):        # 저주 항아리: 자칼 머리 뚜껑 · 뚜껑이 들리면 보랏빛 저주와 붉은 눈이 샌다 · 바닥에 닿지 않는다
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; y = 6.4 + 1.5 * sin(t) * (1 - d) + 2.4 * w - 6.2 * min(1, d * 1.4); C = V(0, y, -2 * w + 4 * s - 3 * hit); R = rx(.12 * run + .10 - .3 * w + .5 * s - .25 * hit) @ rz(.05 * sin(t + 1) - 1.35 * min(1, max(0, d - .1) * 1.25)); C = C + V(0, 6.4 * min(1, d * 1.3), 0); p = []; open_ = .5 + .5 * sin(t * 1) * .4 + 3.0 * w + 5.0 * s + 6 * d + 1.6 * hit
    gl = lambda x, y, z: np.sin(np.arctan2(x, z) * 7 + np.floor(y / 1.9) * 1.7) > .25
    p.append(([(loft_y([(0, 3.0), (1.4, 4.4), (6, 6.4), (12, 7.4), (16.4, 6.2), (18.4, 5.0), (19.2, 5.4)]), 'cl', ink((lambda x, y, z: near(y, 15.4, .7) | near(y, 4.2, .7), 2, 'go'), (lambda x, y, z: (y > 5.6) & (y < 14) & (np.abs(np.arctan2(x, z)) < .42) & gl(x * 3, y, z), 0, 'cl'), (lambda x, y, z: (y > 6) & (y < 13.6) & (np.abs(np.abs(np.arctan2(x, z)) - .95) < .28), 2, 'tq'), (lambda x, y, z: y > 17.6, 3, 'go'), (lambda x, y, z: np.abs(x + 3 + np.sin(y * 1.2) * 1.1) < .38, 0, 'dk')))], C, R, 26))
    top = C + R @ V(0, 18.6, 0); p.append(([(ell((0, .6, 0), (4.6, 1.8 + open_ * .5, 4.6)), 'sm', ink((lambda x, y, z: np.sin(x * 1.4 + y * 1.9 + t * 2) > .3, '+1', None)))], top, R, 9))
    for i in range(5): u = ((t / TAU) + i * .2) % 1; a = i * 2.2 + u * 2; p.append(([(sph((0, 0, 0), 2.3 * (1 - u) + .3), 'sm', ink((al, 2 if u < .5 else 1, None)))], top + V(sin(a) * (4.4 + 3 * u), 1 + 9 * u, cos(a) * 3), G0, 4)) if d < .7 else None
    LR = R @ rx(-.10 * open_) @ rz(.06 * open_ * (1 if d else .4)); L_ = top + R @ V(0, .8 + open_, -.7 * open_ * .5) + V(5, -5, 3) * max(0, d - .3)
    p.append(([(loft_y([(0, 5.4), (1.2, 5.6), (3.0, 4.6)]), 'go'), (ell((0, 5.4, 0), (4.4, 4.6, 4.2)), 'dk', ink((al, '+1', None), (lambda x, y, z: (np.abs(x) > 2.9) & (y < 5.6), 2, 'go'))), (cap((0, 5.0, 2), (0, 3.6, 8.4), 2.5, 1.35), 'dk', ink((al, '+1', None), (lambda x, y, z: z > 8.2, 0, 'dk')))], L_, LR, 14))
    for sx in (-1, 1): p.append(([(puffy([(sx * 1.0, 8), (sx * 1.6, 12), (sx * 3.0, 15.6), (sx * 4.4, 11.4), (sx * 4.2, 7.6)], 1.0, 2), 'dk', ink((al, '+1', None), (lambda x, y, z, sx=sx: (np.abs(np.abs(x) - 2.8) < .8) & (y < 12.4) & (z > 0), 2, 'go')))], L_, LR, 18))
    c = '#ffa030' if d < .6 else '#140e14'; dots = [(L_ + LR @ V(sx * 2.2, 6.0, 3.8), [(0, 0, c), (1, 0, c)]) for sx in (-1, 1)]
    if open_ > 2.6 and d < .8: dots += [(top + R @ V(sx * 1.9, 1.4 + open_ * .1, 4.4), [(0, 0, '#ffe880'), (0, -1, '#ffa030')]) for sx in (-1, 1)]
    return p, dots
def loft_y(rows):      # 물레로 빚은 꼴: (높이, 반지름)
    Y = [r[0] for r in rows]; Q = [r[1] for r in rows]
    return lambda p: np.maximum(np.maximum(np.hypot(p[:, 0], p[:, 2]) - np.interp(p[:, 1], Y, Q), Y[0] - p[:, 1]), p[:, 1] - Y[-1]) * .72

@mob('Djinn', {'sa': ['#4c2c1c', '#8c5c30', '#c89450', '#ecc880', '#fff0c0'], 'dk': DK, 'em': EM, 'tq': TQ, 'go': GO}, W=88, H=76, foot=64, yaw=.50, pitch=.12, outline=(28, 14, 14))
def djinn(P):      # 모래 망령: 회오리 밑동에서 솟은 상체 · 두건 속 불씨 눈 · 큰 모래 손
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; hit = P['k'] == 'hit'; k_ = 1 - .75 * d; ln = .30 * run + .12 - .25 * w + .45 * s - .3 * hit; yw = -.35 * w + .55 * s; C = V(0, (15 + 1.2 * sin(t)) * k_, -2.4 * w + 5 * s - 3 * hit); R = ry(yw) @ rx(ln); p = []
    def tw(q):      # 회오리 꼬리: 높이마다 비틀린 단면
        y = q[:, 1]; k = np.clip(y / (16 * k_ + 1), 0, 1); cx = 2.2 * np.sin(y * .34 + t) * (1 - k) - 0; cz = C[2] * k + 1.8 * np.cos(y * .34 + t) * (1 - k); a = np.arctan2(q[:, 0] - cx, q[:, 2] - cz); r = (1.6 + 4.6 * k ** 1.4 + (5.0 + 9 * d) * np.clip(1 - y / 4.4, 0, 1) ** 1.6) * (1 + .12 * np.sin(a * 3 + y * .8 - t * 3)); return np.maximum(np.maximum(np.hypot(q[:, 0] - cx, q[:, 2] - cz) - r, -y), y - 16 * k_ - 1) * .6
    p.append(([(tw, 'sa', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 2 + y * 1.0 - t * 3) > .45, '+1', None), (lambda x, y, z: np.sin(np.arctan2(x, z) * 2 + y * 1.0 - t * 3) < -.6, '-1', None)))], O0, G0, 26))
    swl = lambda x, y, z: np.sin(x * .7 + y * .9 + z * .5 + t) > .55
    p.append(([(ell((0, 5.0 * k_, 0), (6.6, 6.4 * k_, 4.4)), 'sa', ink((swl, '+1', None), (lambda x, y, z: near(y, 1.6, .8), 2, 'go')))], C, R, 13))
    p.append(([(lambda q: np.maximum(ell((0, 8.6 * k_, 0), (8.6, 4.4, 5.4))(q), -q[:, 1] + 6 * k_ + .8 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 8)), 'tq', ink((lambda x, y, z: y < 7.4 * k_ + .8 * np.sin(np.arctan2(x, z) * 8), 2, 'go')))], C, R, 15))
    for sx in (-1, 1):
        r_ = sx > 0; sh = C + R @ V(sx * 7.0, 8.4 * k_, 0); h = V(sx * (11.0 + 1.4 * w - (6 if r_ else 3) * s), 4.4 + 7.4 * w + .9 * sin(t + sx) + (1.2 if r_ else 2.4) * s - 3 * d, 4.6 - 6.4 * w + (11.0 if r_ else 7.0) * s); h = C + R @ V(h[0], h[1] * k_ + 2 * d, h[2]); e = (sh + h) / 2 + R @ V(sx * 2.4, -2.6, -1); p.append(([(cap(sh, e, 3.0, 2.5), 'sa', ink((swl, '-1', None))), (cap(e, h, 2.6, 3.0), 'sa', ink((swl, '-1', None)))], O0, G0, 60)); F = frame(e, h, R @ V(0, 0, 1)); cu = .5 - .5 * w - .5 * s
        p.append(([(ell((0, 2.0, 0), (3.6, 3.4, 2.4)), 'sa'), *[(lock([V(i * 1.9, 4.0, 0), V(i * 2.6, 6.8, 1.6 * cu), V(i * 2.3, 9.4 - 2.4 * cu, 4 * cu)], 1.3, .35), 'sa', ink((lambda x, y, z: y > 7.2 - 1.6 * cu, 4, None))) for i in (-1.2, 0, 1.2)]], h, F, 13))
    H = C + R @ V(0, 12.4 * k_, 1.0); HR = R @ rx(-ln * .7)
    p.append(([(lambda q: np.maximum(ell((0, 2.4, 0), (5.4, 6.6, 5.6))(q), -(ell((0, 1.6, 5.2), (3.4, 4.2, 3.6))(q))), 'sa', ink((lambda x, y, z: (np.hypot(x / 3.6, (y - 1.6) / 4.4) < 1.12) & (z > 2.0), 3, None), (lambda x, y, z: (np.hypot(x / 3.4, (y - 1.6) / 4.2) < .98) & (z > 1.0), 0, 'dk'))), (ell((0, 1.6, 1.2), (3.6, 4.2, 3.0)), 'dk'), (lock([(0, 7.0, -1), (0, 9.6, -3.4), (-1 + sin(t), 9.0, -7)], 2.4, .5), 'sa', ink((swl, '+1', None))), (sph((0, 7.0, 3.6), 1.2), 'tq', ink((al, 3, None)))], H, HR, 15))
    c = ('#ffa030', '#ffe880') if d < .7 else ('#7c2410', '#7c2410'); return p, [(H + HR @ V(sx * 1.6, 1.8, 4.6), [(0, 0, c[0]), (0, -1, c[1])]) for sx in (-1, 1)]

@mob('SunPriest', {'bk': ['#0c0c18', '#1c1c30', '#30344c', '#50587c', '#8c98b8'], 'sk': ['#2c1418', '#5c3028', '#905438', '#bc7c50', '#e8b484'], 'wh': ['#605058', '#a09088', '#d8ccb4', '#f8f0dc', '#ffffff'], 'go': GO, 'tq': TQ, 'em': EM, 'dk': DK, 're': RE}, W=88, H=80, foot=66, yaw=.56, pitch=.13, outline=(18, 10, 18))
def sunpriest(P):  # 태양 사제: 자칼 가면 · 넓은 목걸이 · 흰 치마 · 해 원반 지팡이
    R, dr, _ = man(P, 'cast', dict(hip=10.5, hw=2.8, sh=(5.8, 8.8), neck=10.8, arm=(5.4, 5.2), leg=(5.2, 5.0), ank=1.0), lean=.06); w, s, d, t = W_(P), S_(P), D_(P), P['t']; p = []; B = R.B; limb2(p, R, 'sk', 'sk', r=(1.9, 1.6), foot='go', ex=((lambda x, y, z: x > 999, 0, None),))
    for k in 'lr': s_, e, h = R.arm[k]; p.append(([(cap(e + (h - e) * .45, e + (h - e) * .85, 2.3, 2.3), 'go', ink((lambda x, y, z: np.sin(y * 3) > .3, 1, None)))], O0, G0, 60))
    p.append(([(ell((0, 6.0, 0), (5.4, 5.2, 3.6)), 'sk', ink((lambda x, y, z: near(x, 0, .5) & (z > 0) & (y < 6), 1, None))), (ell((0, 1.0, 0), (4.0, 3.2, 3.2)), 'sk')], R.pel, B, 12))
    p.append(([(skirt(8.6, 4.0, 5.8, (.6 * sin(t), 0), t, 7, .8, .8), 'wh', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) < -.4, 1, None), (lambda x, y, z: y > -1.5, 2, 'go'), (lambda x, y, z: (np.abs(x) < 1.5) & (z > 0) & (y < -1), 2, 'tq'), (lambda x, y, z: (np.abs(x) < 1.5) & (z > 0) & (np.sin(y * 2.2) > .5), 3, 'go')))], R.T((0, .8, 0)), R.G @ ry(R.q['twist'] * .6), 14))
    ring = lambda x, z, y: np.hypot(x, z * 1.3) + (9.6 - y) * .55; p.append(([(ell((0, 9.0, .3), (6.6, 2.7, 4.8)), 'go', ink((lambda x, y, z: near(ring(x, z, y), 5.2, .6), 2, 'tq'), (lambda x, y, z: near(ring(x, z, y), 3.6, .5), 2, 're')))], R.pel, B, 12))
    H, C = R.HR, R.H((0, 3.4, .4)); p.append(([(ell((0, .6, 0), (4.0, 4.4, 4.4)), 'bk', ink((lambda x, y, z: near(y, 3.0, .6), 2, 'go'))), (cap((0, 0, 2.4), (0, -1.6, 9.0), 2.5, 1.4), 'bk', ink((lambda x, y, z: z > 9.2, 0, 'bk'), (lambda x, y, z: near(y + z * .25, -.8, .35) & (z > 4), 0, 'bk'))), (lambda q: np.maximum(ell((0, -1.4, -1.2), (5.2, 6.4, 4.4))(q), q[:, 1] - 2.4), 'bk', ink((lambda x, y, z: np.sin(y * 2.1) > .35, 2, 'go')))], C, H, 14))
    for sx in (-1, 1): p.append(([(puffy([(sx * .8, 3), (sx * 1.2, 8), (sx * 2.6, 12.0), (sx * 4.2, 7.4), (sx * 3.8, 2.6)], 1.0, 2), 'bk', ink((lambda x, y, z: (np.abs(np.abs(x) - 2.5) < .75) & (y < 8.6) & (z > 0), 2, 're')))], C, H @ ry(sx * .15), 14))
    s_, e, h = R.arm['r']; lit = 3 if (w > .6 or s > .5) else 2; ray = lambda x, y: np.hypot(x, y - 16.6) - (3.9 + 1.5 * (np.cos(np.arctan2(x, y - 16.6) * 8) > .2))
    pole(p, h, dr, -12, 12.4, .8, 'go', [(lambda q: np.maximum(ray(q[:, 0], q[:, 1]) * .6, np.abs(q[:, 2]) - 1.0), 'go', ink((lambda x, y, z: np.hypot(x, y - 16.6) < 2.9, lit, 'em'), (lambda x, y, z: np.hypot(x + .6, y - 17.2) < 1.1, 4, 'em'))), (lock([(-1, 12, 0), (-5.6, 13.4, 0), (-6.2, 18.6, 0)], 1.0, .4), 'go'), (lock([(1, 12, 0), (5.6, 13.4, 0), (6.2, 18.6, 0)], 1.0, .4), 'go')], R.B @ rx(0) @ V(-.35, 0, 1))
    c = '#ffe880' if d < .5 else '#30344c'; return p, [(C + H @ V(sx * 2.4, .9, 3.8), [(0, 0, c), (1, 0, c)]) for sx in (-1, 1)]

@mob('Mummy', {'ba': ['#3c3430', '#7c6c58', '#b8a480', '#e0d0a4', '#fff8d8'], 'go': GO, 'tq': TQ, 'dk': DK, 'gr': ['#1c4c2c', '#38a04c', '#88f070', '#e4ffc0', '#ffffff'], 'wd': ['#2c1a1c', '#543028', '#8c5838', '#bc8450', '#e8b87c']}, W=100, H=84, foot=70, yaw=.60, pitch=.14, outline=(20, 14, 18))
def mummy(P):      # 붕대 거한: 관 뚜껑을 등에 진 덩치 · 풀린 붕대 자락 · 초록 눈빛
    D = dict(hip=11.5, hw=3.6, sh=(8.4, 11.0), neck=12.6, arm=(6.8, 6.8), leg=(5.8, 5.6), ank=1.4); R, dr, _ = man(P, 'smash', D, lean=.30, step=4.4, both=True); w, s, d, t = W_(P), S_(P), D_(P), P['t']; p = []; B = R.B; BA = (lambda x, y, z: near(np.sin(y * 1.5 + x * .55 + np.sin(z * .4)), -.86, .34), 0, 'ba'); BB = (lambda x, y, z: (np.sin(x * .35 + y * .22 + z * .3 + 2) > .86), 0, 'dk')
    for k in 'lr':
        a, kn, f, FR = R.leg[k]; p.append(([(cap(a, kn, 3.3, 2.8), 'ba', ink(BA)), (cap(kn, f, 2.8, 2.5), 'ba', ink(BA))], O0, G0, 60)); p.append(([(box((0, .2, 1.4), (2.6, 1.8, 3.6), .7), 'ba', ink(BA))], f, FR, 9))
        s_, e, h = R.arm[k]; h = h if k == 'r' else h; p.append(([(cap(s_, e, 3.4, 3.0), 'ba', ink(BA)), (cap(e, h, 3.1, 3.5), 'ba', ink(BA, (lambda x, y, z: (x * 0 + y) > 999, 0, None)))], O0, G0, 60)); p.append(([(box((0, 2.0, 0), (3.3, 3.3, 3.0), 1.2), 'ba', ink(BA, (lambda x, y, z: near(np.sin(x * 2.2), -.95, .2) & (y > 2.4), 0, 'dk')))], h, frame(e, h, B @ V(0, 0, 1)), 9))
        for j in range(2): wv = 2.0 * sin(t + j * 2 + (k == 'r')); q0 = h + V(0, -1, 0); p.append(([(cloth([[q0 + V(-1.0, 0, j), q0 + V(1.0, 0, j)], [q0 + V(-1.0 + wv * .4, -3.4, j - 1), q0 + V(1.0 + wv * .4, -3.4, j - 1)], [q0 + V(-.6 + wv, -6.4 - j * 1.6, j - 2), q0 + V(.9 + wv, -7.2 - j * 1.6, j - 2)]], .5), 'ba', ink((al, '-1' if j else '+0', None)))], O0, G0, 60)) if h[1] > 8.4 and d < .5 else None
    p.append(([(ell((0, 7.4, 0), (8.6, 6.8, 5.8)), 'ba', ink(BA, BB, (lambda x, y, z: (np.hypot(x, (y - 7) * 1.0) < 2.2) & (z > 0), 2, 'go'), (lambda x, y, z: (np.hypot(x, (y - 7) * 1.0) < 1.2) & (z > 0), 2, 'tq'))), (ell((0, 1.4, 0), (6.4, 4.8, 5.0)), 'ba', ink(BA, BB))], R.pel, B, 17))
    lid = [(-5.0, -9), (-7.6, 5), (-6.0, 10.4), (-3.4, 14.6), (0, 16), (3.4, 14.6), (6.0, 10.4), (7.6, 5), (5.0, -9)]; pol = lambda x, y: -poly2(lid, np.stack([x, y, x * 0], 1))
    p.append(([(lambda q: np.maximum(-pol(q[:, 0], q[:, 1]), np.abs(q[:, 2]) - 1.5) * .8, 'wd', ink((lambda x, y, z: pol(x, y) < 1.3, 2, 'go'), (lambda x, y, z: near(np.sin(y * .9), .95, .14), 2, 'tq'), (lambda x, y, z: near(x, 0, .8), 2, 'go')))], R.T((0, 6.6, -6.6)), B @ rz(.16) @ rx(-.08), 22))
    p.append(([(lock([(-8.4, 11, 2), (-3, 8.0, 6.0), (3, 4.0, 6.0), (7, 1.0, 3.4)], 1.2, 1.2), 'wd')], R.pel, B, 17))
    H, C = R.HR, R.H((0, 3.4, 1.4)); p.append(([(ell((0, .2, 0), (4.9, 5.0, 4.8)), 'ba', ink(BA, (lambda x, y, z: near(y - x * .15, .5, 1.3) & (z > 1.6), 0, 'dk'), (lambda x, y, z: near(y + x * .1, -2.9, .7) & (np.abs(x) < 2.6) & (z > 2), 0, 'dk'))), (lock([(-3, 3.4, -2), (-6, 5.0, -4), (-9 + sin(t), 3.6, -5)], 1.1, .5), 'ba')], C, H, 12))
    g = ('#88f070', '#e4ffc0') if d < .7 else ('#1c4c2c', '#1c4c2c'); return p, [(C + H @ V(sx * 2.0, .5, 4.6), [(0, 0, g[1]), (1, 0, g[0]), (0, 1, g[0])]) for sx in (-1, 1)]

@mob('Assassin', {'cl': ['#1c1828', '#3c3448', '#645868', '#988890', '#d0c4bc'], 're': RE, 'sk': ['#3c2020', '#744434', '#b07850', '#dca878', '#fcdcac'], 'st': ['#303c50', '#64788c', '#a4b8c0', '#dcecec', '#ffffff'], 'go': GO, 'dk': DK}, W=88, H=72, foot=60, yaw=.60, pitch=.14, outline=(16, 10, 18))
def assassin(P):   # 모래 암살자: 얼굴을 감싼 두건 · 붉은 긴 목도리 · 굽은 쌍칼
    R, dr, dl = man(P, 'slash', dict(hip=9.4, hw=2.6, sh=(5.0, 7.8), neck=9.4, arm=(5.0, 5.0), leg=(4.8, 4.6), ank=1.0), lean=.26, step=6.4); w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = P['k'] == 'run'; p = []; B = R.B; limb2(p, R, 'cl', 'cl', r=(1.9, 1.6), l=(2.5, 1.8), hand='sk', foot='dk')
    for k in 'lr': s_, e, h = R.arm[k]; p.append(([(cap(e + (h - e) * .35, e + (h - e) * .85, 2.0, 1.9), 'dk', ink((al, 3, None)))], O0, G0, 60))
    p.append(([(ell((0, 5.0, 0), (4.8, 5.0, 3.5)), 'cl', ink((lambda x, y, z: near(x + (y - 5) * .7, 0, .9) & (z > 0), 1, 'dk'))), (ell((0, .8, 0), (3.9, 2.6, 3.2)), 're', ink((lambda x, y, z: near(x, 1, 1.0) & (z > 0), 3, 'go')))], R.pel, B, 12))
    p.append(([(cloth([[V(x * (1 + .22 * j), -j * 2.6 - (1.4 if (i % 2 and j == 2) else 0), 2.6 - abs(x) * .4 + .4 * j) for i, x in enumerate((-3.6, -1.8, 0, 1.8, 3.6))] for j in range(3)], .6), 're', ink((al, '-1', None)))], R.T((0, .4, .3)), B, 12))
    H, C = R.HR, R.H((0, 3.2, .4)); p.append(([(ell((0, 0, 0), (3.8, 4.0, 3.9)), 'sk', ink((lambda x, y, z: y < -.5, 2, 're'), (lambda x, y, z: near(y, -.9, .4), 3, 're'))), (lambda q: np.maximum(ell((0, .7, -.5), (5.0, 5.2, 5.2))(q), -np.maximum(ell((0, .3, 5.0), (3.5, 2.0, 4.4))(q), -9)), 'cl', ink((lambda x, y, z: near(y, 3.0, .5), 2, 'go'), (lambda x, y, z: (y < -2) & (z > 2), 1, 're'))), (lock([(0, 5.0, -1), (0, 6.4, -4), (0, 4.4, -7)], 1.8, .5), 'cl')], C, H, 10))
    p.append(([(ell((0, 8.6, .4), (5.0, 2.4, 4.6)), 're', ink((lambda x, y, z: np.sin(x * 1.3 + y * 2) > .5, 1, None)))], R.pel, B, 10)); lf = 1 if run or s > .4 else .35
    for j in range(2):      # 날리는 목도리
        n = 5; rows = []
        for i in range(n): v = i / (n - 1); bk = V(-2.6 + j * 2.4 + 1.6 * sin(t + v * 4 + j) * v, 8.6 - (9.0 * (1 - lf) + 1.5) * v + 1.6 * sin(t * 1 + v * 5 + j * 2) * v, -3 - (13 * lf + 3) * v - j); rows.append([bk + V(0, 1.4 - .5 * v, 0), bk - V(0, 1.5 - .3 * v, 0)])
        p.append(([(cloth(rows, .6), 're', ink((al, '-1' if j else '+0', None)))], R.pel, B, 26))
    for k, dv in (('r', dr), ('l', dl)):      # 굽은 칼
        s_, e, h = R.arm[k]; sd = 1; q = [V(0, 1, 0), V(0, 5, .6), V(0, 9.4, 2.2), V(0, 13.0, 5.4)]
        def bl(p_, q=q): return np.maximum(lock(q, 1.9, .5)(p_), np.abs(p_[:, 0]) - .65)
        pole(p, h, dv, -2.6, 1.4, .9, 'dk', [(bl, 'st', ink((lambda x, y, z: z > .16 * (y / 4) ** 2 + .4, 3, None), (al, '+0', None))), (cap((0, 1.2, -1.8), (0, 1.2, 1.8), .8, .8), 'go')], R.front)
    c = '#ffe880' if d < .5 and P['k'] != 'hit' else '#3c2020'; return p, [(C + H @ V(sx * 1.6, .5, 3.6), [(0, 0, c)]) for sx in (-1, 1)]
if __name__ == '__main__': main()
