"""이끼 동굴(1~10층) 잡몹 여섯: 이끼 늪괴 · 동굴 박쥐 · 고블린 · 이끼 민달팽이 · 고블린 주술사 · 동굴 잠복자"""
from mobfam import *
MO = ['#14281a', '#28502a', '#448038', '#78b84c', '#c0e87c']; EY = {'ey': ['#3c2c38', '#948488', '#e0d8c8', '#ffffff', '#ffffff'], 'mo': ['#200810', '#4c1420', '#8c2c38', '#c86060', '#f0a0a0'], 'wh': ['#5c5048', '#a09080', '#d8ccb0', '#f8f0d8', '#ffffff']}; ST = ['#20242c', '#3c444c', '#5c6868', '#889890', '#c0ccb8']

@mob('MossSlime', {'ge': ['#0c3428', '#187048', '#38a858', '#84dc64', '#e4ffa8'], 'mo': MO, 'st': ST, 'ca': ['#5c1c20', '#983430', '#dc6844', '#f8a868', '#ffe8b0'], 'wh': EY['wh']}, W=56, H=48, foot=38, yaw=.42, pitch=.20, outline=(8, 24, 20))
def mslime(P):     # 이끼 늪괴: 비치는 몸속에 삼킨 돌 · 머리에 이끼와 작은 버섯
    core = lambda a, b, t: [(lambda x, y, z: (z > 0) & (np.hypot((x - a * .30 - .6 * np.sin(t)) / 2.8, (y - b * .26) / 2.0) < 1), 1, 'ge'), (lambda x, y, z: (z > 0) & (np.hypot((x + a * .52) / 1.8, (y - b * .20) / 1.4) < 1), 1, 'ge')]
    top = lambda a, b, t: [(lambda x, y, z: y > b * .80 + 1.3 * np.sin(np.arctan2(x, z) * 4 + 1), 2, 'mo'), (lambda x, y, z: (y > b * .86) & (np.sin(x * 1.9 + z * 1.4) > .4), 3, 'mo')]
    p, C, R, a, b, q = slime(P, 'ge', 8.4, 15.0, top, core); d = D_(P)
    for x, z, h, r in ((-1.8, 1.4, 3.6, 2.6), (2.4, -.4, 2.4, 1.9)): B = C + R @ V(x, b * .97 - .4, z); T = R @ rz(-x * .06 + .10 * sin(P['t']) + .5 * S_(P) * .3); p.append(([(cap((0, -.6, 0), (0, h, 0), .95, .8), 'wh'), (lambda q_, h=h, r=r: np.maximum(ell((0, h, 0), (r, r * .95, r))(q_), h - .2 - q_[:, 1]), 'ca', ink((lambda x_, y, z_, h=h: (np.sin(x_ * 2.4 + 1) * np.sin(z_ * 2.2 + y) > .45), 4, None)))], B, T, 8))
    return p, slime_eyes(C, R, a, b, '#0c2420', '#f4ffd0', 2.7, .50, d)

@mob('Bat', {'fu': ['#18142c', '#342a50', '#584878', '#8870a8', '#c0a8d8'], 'wm': ['#241430', '#482448', '#743a5c', '#a85c74', '#dc9c9c'], **EY}, W=64, H=48, foot=40, yaw=.38, pitch=.08, outline=(12, 8, 24), run=8)
def bat_(P): return bat(P, 'fu', 'wm', 1.75, ('#ff5038', '#ffd070'), r=4.9, sp=.92, feet='wm')

GB = {'sk': ['#1c3018', '#385824', '#5c8830', '#94bc48', '#d4ec84'], 'le': ['#2c1c18', '#543424', '#805438', '#b08454', '#dcbc88'], 'ir': ['#2c3038', '#545c64', '#8c9498', '#c4ccc8', '#ffffff'], 'cl': ['#381818', '#6c2824', '#a4402c', '#d46c3c', '#f4ac68'], **EY, 'bo': EY['wh'], 'fi': ['#1c5c38', '#38b060', '#84f088', '#dcffb8', '#ffffff']}
GD = dict(hip=7.2, hw=2.8, sh=(5.0, 7.0), neck=8.4, arm=(4.8, 4.6), leg=(3.6, 3.4), ank=1.0)
def gob_head(p, C, H, w=0, hat=None):
    p.append(([(ell((0, 0, 0), (5.4, 4.7, 4.9)), 'sk', ink((lambda x, y, z: (np.abs(np.abs(x) - 1.9) < 1.35) & near(y, .7, 1.2) & (z > 2), '-1', None), (lambda x, y, z: near(y, -2.2, .5 + .8 * w) & (z > 2) & (np.abs(x) < 2.6), 0, 'mo'))), (lock([(0, .6, 4.4), (0, -.2, 6.6), (0, -1.6, 7.6)], 1.35, .8), 'sk', ink((lambda x, y, z: z > 6, '+1', None))), *[(cone((sx * 1.7, -2.4, 4.0), (sx * 1.8, -.8, 4.5), .5, .2), 'wh') for sx in (-1, 1)]], C, H, 11)); ears(p, C, H, 'sk', 9.0, .8, 2.5)
@mob('Goblin', GB, W=72, H=60, foot=48, yaw=.60, pitch=.15, outline=(14, 18, 14), z=.92)
def goblin(P):     # 고블린: 뾰족한 큰 귀 · 붉은 두건 · 이 빠진 칼
    R, dr, _ = man(P, 'smash', GD, lean=.14, step=5.2); p = []; limb2(p, R, 'sk', 'le', hand='sk', foot='le', r=(1.7, 1.5)); B = R.B
    p.append(([(ell((0, 4.2, 0), (4.4, 4.6, 3.6)), 'le', ink((lambda x, y, z: (z > 0) & (np.abs(x + y * .5 - 2) < .9), 0, 'le'), (lambda x, y, z: near(y, 1.2, .8), 1, 'ir'), (lambda x, y, z: (y > 7.6), 2, 'cl'))), (box((0, -1.4, 2.6), (2.2, 2.6, .6), .3), 'cl', ink((lambda x, y, z: y < -2.8, '-1', None)))], R.pel, B, 11))
    s, e, h = R.arm['l']; p.append(([(cap(e, h, 2.1, 2.2), 'le')], O0, G0, 60)); H, C = R.HR @ rx(-.26), R.H((0, 3.4, 1.2)); gob_head(p, C, H, W_(P))
    p.append(([(lambda q: np.maximum(ell((0, 1.0, -.5), (5.8, 5.2, 5.4))(q), 2.6 + .25 * q[:, 2] * .6 - q[:, 1]), 'cl', ink((lambda x, y, z: y < 3.4, '-1', None))), (lock([(0, 3.6, -3.6), (0, 3.0, -7.0), (.6 * sin(P['t']), .6, -9.6)], 1.7, .4), 'cl')], C, H, 13))
    s, e, h = R.arm['r']; pole(p, h, dr, -2.6, 1.6, .85, 'le', [(box((0, 2.0, 0), (2.0, .6, .9), .3), 'ir'), (lambda q: np.maximum(np.maximum(np.abs(q[:, 0] - .10 * (q[:, 1] - 8)) - np.clip(1.9 - (q[:, 1] - 10) * .30 * (q[:, 1] > 10), 0, 2.0), np.abs(q[:, 2]) - .55), np.maximum(2.2 - q[:, 1], q[:, 1] - 14.4)) * .8, 'ir', ink((lambda x, y, z: x > .9 + .10 * (y - 8), 3, None), (lambda x, y, z: (np.sin(y * 2.3) > .86) & (x > 1.0), 0, None)))], R.front)
    c = '#ffe040' if D_(P) < .5 else '#1c3018'; return p, [(C + H @ V(sx * 2.1, .7, 4.6), [(0, 0, '#20180c'), (0, -1, c)] if D_(P) < .5 else [(0, 0, c)]) for sx in (-1, 1)]

@mob('GobShaman', GB, W=76, H=68, foot=54, yaw=.52, pitch=.13, outline=(14, 18, 14), z=.88)
def gshaman(P):    # 고블린 주술사: 사슴 해골을 투구로 · 이끼 망토 · 뼈 지팡이의 초록 불
    R, dr, _ = man(P, 'cast', lean=.14, step=4.0); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'sk', 'sk', hand='sk', foot='sk', r=(1.7, 1.5)); robe(P, R, p, 'le', (2, 'cl'), (3, 'bo'), h=8.0, r1=5.2)
    p.append(([(lambda q: np.maximum(ell((0, 6.4, -.8), (6.8, 5.4, 5.2))(q), 3.4 + 1.3 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 6) - q[:, 1]), 'mo_', ink((lambda x, y, z: np.sin(x * 1.5 + y) * np.sin(y * 1.7 + z) > .4, '+1', None))), *[(sph((sx * 2.0 * i, 8.4 - i * i * .5, 4.6 - i * .4), 1.0), 'bo') for sx in (-1, 1) for i in (0, 1, 2)]], R.pel, B, 13))
    H, C = R.HR @ rx(-.16), R.H((0, 3.4, 1.0)); gob_head(p, C, H, w)
    p.append(([(lambda q: np.maximum(ell((0, 2.2, .2), (5.6, 4.8, 6.0))(q), 1.7 - .1 * q[:, 2] - q[:, 1]), 'bo', ink((lambda x, y, z: (np.hypot(np.abs(x) - 2.4, y - 3.6) < 1.1) & (z > 2), 0, 'le'), (lambda x, y, z: near(x, .8, .35) & (y > 4.4), 1, None))), *[(lock(q, .85, .3), 'bo') for sx in (-1, 1) for q in ([(sx * 3.4, 4.6, -.6), (sx * 6.8, 7.8, -1.4), (sx * 6.0, 12.4, -1.2)], [(sx * 6.6, 8.6, -1.4), (sx * 9.8, 9.8, -1.2), (sx * 10.4, 12.4, -1)])]], C, H, 18))
    s_, e, h = R.arm['r']; f = .5 * sin(t * 2); pole(p, h, dr, -9.4, 9, .85, 'bo', [(ell((0, 10.4, 0), (2.5, 2.3, 2.3)), 'bo', ink((lambda x, y, z: (np.hypot(np.abs(x) - 1.0, y - 10.2) < .75) & (z > 0), 0, 'mo'))), (lock([(0, 11.6, 0), (.5 + f, 14.4 + 2 * w, 0), (-.4 - f, 17.6 + 3.4 * w, 0)], 2.2 + .7 * w, .3), 'fi', ink((lambda x, y, z: y > 14.8 + 2 * w, 1, None), (lambda x, y, z: np.abs(x) < 1, 3, None))), (sph((0, 4.6, .6), 1.3), 'cl')], R.front)
    if w > .6 or s > .5: p.append(([(lock([(0, 1.4, .6), (.4, 3.6, .8), (0, 5.6, .4)], 1.7, .3), 'fi', ink((lambda x, y, z: np.abs(x) < .8, 3, None)))], R.arm['l'][2], G0, 8))
    c = '#b8ff80' if d < .5 else '#1c3018'; return p, [(C + H @ V(sx * 1.9, .2, 4.2), [(0, 0, c)]) for sx in (-1, 1)]
MOBS['GobShaman']['set'] = (lambda pal: lambda: setup(76, 68, 38, 54, pal, outline=(14, 18, 14), yaw=.52, pitch=.13, rim=tuple(pal), z=.88))({**GB, 'mo_': MO})

@mob('MossSlug', {'bo': ['#34341c', '#5c5c28', '#8c8c38', '#c0bc58', '#ecec9c'], 'mo_': MO, 'sh': ['#3c2820', '#6c4830', '#a07848', '#d0ac74', '#f8e4b0'], 'gl': ['#4c8c1c', '#90d430', '#d8fc68', '#fcffc8', '#ffffff'], **EY}, W=64, H=48, foot=40, yaw=.42, pitch=.16, outline=(18, 20, 14), z=1.08)
def mslug(P):      # 이끼 민달팽이: 등에 부푼 포자 주머니 · 터지기 전에 밝아진다
    def back(C, st, rr, up, t, P):
        w, d = W_(P), D_(P); g = 1 + .06 * sin(t) + .30 * w - .5 * d; q = []
        for x, y, r in ((-3.0, 1.15, 5.0), (2.6, 1.3, 3.4), (-7.6, .85, 3.0)): q.append(([(ell((0, 0, 0), (r * g, r * g * 1.02, r * g)), 'gl' if w > .7 else 'mo_', ink((lambda x_, y_, z, r=r, g=g: np.hypot(x_ + r * .3, y_ - r * .4) < r * .34, 3 if w > .7 else 4, None), (lambda x_, y_, z, r=r: (np.sin(x_ * 2.1) * np.sin(y_ * 2 + z) > .5) & (y_ < r * .4), '-1', None)))], C + V(x * st, rr * (y + .55), 0), G0, 7))
        return q
    p, e = slug(P, 'bo', back, L_=10.5, r=4.2, eye=('#18180c', '#fff')); return p, e

@mob('Lurker', {'fu': ['#18102c', '#302448', '#4c3c6c', '#745c94', '#b094c4'], 'cl': ['#1c1828', '#3c3448', '#706478', '#b0a4a4', '#f0e8d8'], **EY, 'ey_': ['#4c3c10', '#a88420', '#f0dc50', '#fffcb0', '#ffffff']}, W=80, H=56, foot=46, yaw=.36, pitch=.16, outline=(12, 8, 22), run=8)
def lurker(P):     # 동굴 잠복자: 등판이 겹친 네발짐승 · 큰 노란 외눈 자국 · 굴 파는 앞발톱
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = run_(P); y = 8.6 + .4 * sin(t) + (1.0 * sin(t * 2) if run else 0) - 2.0 * w + 2.0 * s * (P['u'] == 1.5) - 5.4 * d; C = V(-3 * w + 6 * s - 2 * hit_(P), y, 0); R = rz(.04 + .22 * w * -1 + .10 * s + .16 * hit_(P)) @ rx(.5 * d); p = []
    p.append(([(loft([(-11, -.8, 0, 3.4, 3.6), (-6, 1.0, 0, 5.8, 5.8), (0, 1.8, 0, 6.8, 6.6), (5.4, 1.2, 0, 5.6, 5.4)], 16), 'fu', ink((lambda x, y_, z: y_ < -2.4, 1, 'cl')))], C, R, 20))
    for i, x in enumerate((-9.0, -5.0, -.6, 3.8)): r = (3.8, 5.6, 6.6, 5.6)[i]; p.append(([(lambda q, r=r: np.maximum(ell((0, 0, 0), (3.9, r + .7, r + .6))(q), 1.0 + .5 * np.sin(q[:, 2] * 1.4) - q[:, 1]), 'fu', ink((lambda x_, y_, z: x_ < -1.6, '-1', None), (lambda x_, y_, z, r=r: y_ > r - .6, '+1', None))), (cone((-1, r - .4, 0), (-3.4, r + 3.4 + w, 0), 1.3, .25), 'cl')], C + R @ V(x, (.0, 1.0, 1.8, 1.2)[i], 0), R @ rz(.18 + .10 * w), 11))
    H = C + R @ V(9.4, .4 - 1.4 * w, 0); HR = R @ ry(-1.15) @ rz(-.05 * sin(t) + .24 * w - .1 * s); mo = .2 + .8 * w + .5 * s * (P['u'] == 1.5) + .4 * hit_(P)
    p.append(([(ell((0, .8, 0), (4.8, 4.2, 4.6)), 'fu'), (cap((2.0, -.8, 0), (5.8, -1.4, 0), 2.7, 1.8), 'fu', ink((lambda x, y_, z: x > 6.6, 0, None))), *[(cone((4.4 + i * 1.4, -2.0, zz), (4.6 + i * 1.4, -3.8, zz), .55, .15), 'wh') for i in range(2) for zz in (1.8, -1.0)], *[(cone((-1.2, 3.6, zz), (-3.4, 7.0, zz * 1.5), 1.4, .3), 'fu') for zz in (-2.6, 2.6)]], H, HR, 14)); p.append(([(cap((.4, -2.4, 0), (5.0, -2.8, 0), 1.9, 1.2), 'fu', ink((lambda x, y_, z: y_ > -1.8, 1, 'mo')))], H, HR @ rz(-.6 * mo), 11))
    for fx, ph in ((5.4, 0.), (-7.0, pi)):
        for sz in (-1, 1):
            a = t + ph + (0 if sz > 0 else pi); lf = max(0, sin(a)) * 3 * run; st = cos(a) * 4.2 * run; fr = fx > 0; b = C + R @ V(fx, -1.4, sz * 4.4); g = V(C[0] * .5 + fx + 1.2 + st + (5.6 * s if fr else -2 * s) + (3 * w if fr else 0), 1.4 + lf + (6 * w if fr and sz > 0 else 0), sz * (5.6 + 2 * d)); k = (b + g) / 2 + V(-.6 if fr else .8, .6, sz * 1.0)
            p.append(([(cap(b, k, 2.8, 2.3), 'fu', ink((al, '-1' if sz < 0 else '+0', None))), (cap(k, g, 2.3, 1.9), 'fu', ink((al, '-1' if sz < 0 else '+0', None))), *[(cone(g + V(.8, -.2, o), g + V(4.0 if fr else 2.8, -.8, o * 1.5), .85, .2), 'cl') for o in (-1.1, 0, 1.1)]], O0, G0, 60))
    p.append(([(sph((3.4, 1.9, 0), 2.5), 'ey_', ink((al, 2 if d < .5 else 0, None)))], H, HR, 8)); return p, ([(H + HR @ V(5.8, 1.6, 0), [(0, 0, '#181008'), (0, -1, '#181008')])] if d < .5 else [])
if __name__ == '__main__': main()
