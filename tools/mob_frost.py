"""서리 회랑(31~40층) 잡몹 여섯: 서리 망자 · 거울 거미 · 얼음 오우거 · 얼음 민달팽이 · 서리 주술사 · 설원 잠복자"""
from mobfam import *
from mob_cave import EY
from mob_rift import ogre, crk
IC = ['#1c4878', '#3c84b8', '#74c4e4', '#b8f0fc', '#ffffff']; BL = ['#1c2850', '#344c88', '#5880bc', '#90b8e4', '#d4ecfc']; FU = ['#5c6c88', '#94a8c0', '#ccdce8', '#f0f8fc', '#ffffff']; GL = ['#0c5c84', '#28b0d4', '#84f0f8', '#e4ffff', '#ffffff']; SK = ['#283850', '#48647c', '#7494a4', '#a8c4c8', '#e0f0ec']
def shard(a, b, r): return cone(a, b, r, .15)

@mob('FrostDead', {'sk': SK, 'cl': ['#1c2438', '#343c58', '#546080', '#8490ac', '#bcc8d8'], 'ic': IC, 'bo': ['#48505c', '#84909c', '#bcc8cc', '#ecf4f0', '#ffffff'], **EY}, W=76, H=60, foot=48, yaw=.62, pitch=.13, outline=(12, 18, 34), run=8, z=.98)
def fdead(P):      # 서리 망자: 얼어 죽은 병사 · 한 팔이 통째로 얼음 갈퀴 · 몸을 던지듯 달린다
    R, dr, _ = man(P, 'smash', lean=.34, step=6.4); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'sk', 'cl', foot='sk', r=(1.7, 1.5), arms='l'); S_a, e, h = R.arm['r']
    p.append(([(cap(S_a, e, 2.2, 2.4), 'sk'), (cap(e, h, 2.6, 3.0), 'ic', ink((crk(1.1, .22), 4, None)))], O0, G0, 60)); F = frame(O0, dr, V(*R.front)); p.append(([(shard((x, 0, z), (x * 1.9, l, z * 1.6 + 1.2), 1.5), 'ic', ink((lambda X, Y, Z: X > 0, 3, None))) for x, z, l in ((-2, 0, 8.4), (.2, 1, 10.6), (2.2, 0, 8.8), (0, -1.6, 6.4))], h, F, 14))
    p.append(([(ell((0, 4.8, 0), (4.6, 5.4, 3.6)), 'cl', ink((lambda x, y, z: (z > .5) & near(np.sin(y * 1.9), 1, .5) & (y > 3.4) & (np.abs(x) < 3), 2, 'bo'), (lambda x, y, z: (z > .5) & (y > 3.2) & (y < 8.2) & (np.abs(x) < 3.2), 0, None), (lambda x, y, z: near(y, 1.6, .7), 1, 'bo'))), *[(shard((x, 8.4, z), (x * 1.3 + 1, 13.4 + k, z - 3.4), 1.8), 'ic') for x, z, k in ((2.4, -1.4, 1.4), (4.8, -.6, -1), (.2, -2.2, -.6))]], R.pel, B, 18))
    p.append(([(cloth([[V(x * (1 + .1 * j), .6 - 2.4 * j - (1.5 if (i + j) % 2 and j == 2 else 0), 2.4 + .3 * j - (3.0 * run_(P) * .2 * j)) for i, x in enumerate((-4, -1.6, 1, 3.8))] for j in range(3)], .7), 'cl')], R.pel, B, 10))
    H, C = R.HR @ rx(-.30), R.H((0, 3.4, 1.0)); mo = .5 + 1.0 * w + .6 * hit_(P); p.append(([(ell((0, .4, 0), (4.5, 4.4, 4.5)), 'sk', ink((lambda x, y, z: (np.hypot(np.abs(x) - 1.8, y - .6) < 1.35) & (z > 2), 0, None), (lambda x, y, z: (np.hypot(x, y + 1.2) < .7) & (z > 2), 0, None))), (box((0, -3.2 - mo, 1.4), (2.6, 1.1, 2.4), .5), 'sk'), (box((0, -2.6 - mo * .4, 2.2), (2.1, .6 + mo * .5, 1.8), .2), 'mo', ink((lambda x, y, z: (np.sin(x * 3.4) > 0) & (z > 3.4) & (np.abs(y + 2.6 + mo * .4) > .1), 3, 'wh')))], C, H, 11))
    p.append(([(lock([(x, 3.2, z), (x * 1.5, 1.6, z - 1.4), (x * 1.6 + .5 * sin(t + x), -4.4 - abs(x) * .4, z - 2)], 1.4, .4), 'bo') for x, z in ((-3.4, -.6), (3.4, -.6), (-1.6, -3), (1.6, -3))] + [(ell((0, 2.6, -1.2), (4.7, 3.0, 4.2)), 'bo', ink((lambda x, y, z: np.sin(x * 3) > .5, '-1', None)))], C, H, 13))
    c = '#7cf4ff' if d < .5 else '#283850'; return p, [(C + H @ V(sx * 1.8, .8, 4.3), [(0, 0, c)]) for sx in (-1, 1)]

@mob('MirrorSpider', {'gl': ['#3c5878', '#7ca0bc', '#bcdce8', '#f0fcff', '#ffffff'], 'mt': ['#1c2c48', '#344c6c', '#587890', '#94b4c0', '#d0e8ec'], 'ey_': GL, **EY}, W=80, H=56, foot=46, yaw=.42, pitch=.24, outline=(12, 20, 38), run=8)
def mspider(P):    # 거울 거미: 배가 깎은 거울 · 다리 끝이 얼음송곳
    fac = lambda x, y, z: np.floor(np.arctan2(z, x + 7.2) * 1.6 + .4) * 1.7 + np.floor(y * .42 + .3) * 2.3
    b = [(lambda x, y, z: np.sin(fac(x, y, z)) > .55, 3, None), (lambda x, y, z: np.sin(fac(x, y, z)) < .0, 1, None), (lambda x, y, z: np.abs(np.mod(np.arctan2(z, x + 7.2) * 1.6 + .4, 1) - .5) > .44, 0, None)]
    return spider(P, 'gl', 'mt', ('#38f8f0', '#c8ffff'), R0=(7.8, 6.6, 7.4), leg=(9.4, 11.0), ink_b=b, fang='gl', y0=8.0, r=1.15, deco=lambda C, R, P: [([(shard((x, y, z), (x * 1.25 - 1.4, y + l, z * 1.3), 1.5), 'gl', ink((lambda X, Y, Z, z=z: Z > z, 3, None))) for x, y, z, l in ((-11, 5.4, 0, 3.4),)], C, R, 20)])

@mob('IceOgre', {'bl': BL, 'ic': IC, 'fu': FU, 'ho': ['#40486c', '#7484a4', '#b0c0d0', '#ecf4f8', '#ffffff'], **EY}, W=112, H=80, foot=64, yaw=.55, pitch=.16, outline=(14, 20, 44), z=.92)
def iceogre(P):    # 얼음 오우거: 푸른 가죽 · 고드름 수염 · 등과 주먹에 얼음 결정
    w, s, d = W_(P), S_(P), D_(P)
    back = lambda t, w, d: [(cone((x, 10.0, z), (x * 1.5, 15.6 + h, z - 3.6), 2.6, .3), 'ic', ink((lambda X, Y, Z, x=x: X > x * 1.2, 3, None))) for x, z, h in ((-5.4, -2.6, .6), (-.6, -3.4, 3.4), (4.8, -2.6, 1.4), (-3, -5, -1), (3, -5.4, -.6))] + [(lambda q: np.maximum(ell((0, 9.2, .4), (9.6, 4.2, 7.0))(q), 7.6 + 1.0 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 9) - q[:, 1]), 'fu', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9 + y) > .5, '-1', None)))]
    beard = lambda t, w: [(shard((x, -2.6 - w, 3.4), (x * 1.1, -7.4 + abs(x) * .8 - w, 4.6), 1.3), 'ic') for x in (-3.4, -1.8, 0, 1.8, 3.4)] + [(ell((0, 2.8, -.6), (5.0, 2.8, 4.4)), 'fu', ink((lambda x, y, z: np.sin(x * 2.6 + z) > .4, '-1', None)))]
    p, e, R, C, H = ogre(P, 'bl', (), back, ('#e8ffff', '#7cf4ff'), hair=beard)
    for k in 'lr': h = R.arm[k][2]; v = h - R.arm[k][1]; v = v / np.linalg.norm(v); p.append(([(shard(h + V(x, 0, z) * 1.0, h + V(x, 0, z) * 1.5 + v * 5 * 0 + V(0, 0, 0) - v * l, 1.7), 'ic', ink((al, 3, None))) for x, z, l in ((-3.2, 2.6, 3.6), (3.2, 2.6, 4.0), (0, -3.8, 4.4), (.4, 4.0, 5.4))], O0, G0, 60))
    return p, e

@mob('FrostSlug', {'bl': ['#20407c', '#3c74b4', '#74b4e0', '#b4e4f4', '#f4ffff'], 'be': FU, 'ic': IC, 'gl': GL, **EY}, W=64, H=52, foot=44, yaw=.42, pitch=.16, outline=(14, 22, 48), z=1.08)
def fslug(P):      # 얼음 민달팽이: 등에 고드름 다발 · 터지기 전에 하얗게 빛난다
    def back(C, st, rr, up, t, P): w, d = W_(P), D_(P); return [([(shard((x * st, rr * 1.1, z), (x * st * 1.15 - 2.2, rr * 1.4 + l * (1 + .45 * w) * (1 - .6 * d) + .3 * sin(t + x), z * 1.7), 1.9), 'gl' if w > .7 else 'ic', ink((lambda X, Y, Z, z=z: Z > z + .2, 3, None))) for x, z, l in ((-6.6, 0, 4.6), (-3.4, 1.8, 7.4), (-2.6, -1.8, 6.4), (.6, .6, 8.4), (3.4, 1.0, 5.0))], C, G0, 24)]
    return slug(P, 'bl', back, L_=10.5, r=4.2, eye=('#101c38', '#fff'), belly='be')

def antler(p, C, H, m, s=1): p.append(([(lock(q, .9, .35), m) for sx in (-1, 1) for q in ([(sx * 3.2, 3.6, -.4), (sx * 6.4 * s, 6.6, -1.4), (sx * 6.6 * s, 11.6, -.6)], [(sx * 6.4 * s, 7.4, -1.2), (sx * 9.6 * s, 9.6, -.8)], [(sx * 5.4 * s, 6.0, -1), (sx * 4.0 * s, 9.4, 0)])], C, H, 18))
@mob('IceShaman', {'fu': FU, 'bl': BL, 'hd': ['#2c2438', '#4c3c50', '#74606c', '#a48c90', '#d4c4bc'], 'ic': IC, 'gl': GL, 'wo': ['#2c2430', '#544450', '#80707c', '#b0a4a8', '#dcd8d4'], 'sk': SK, **EY}, W=80, H=76, foot=60, yaw=.52, pitch=.13, outline=(18, 22, 40), z=.88)
def ishaman(P):    # 서리 주술사: 늑대 머리 가죽을 뒤집어썼다 · 가면 속 푸른 눈 · 얼음 결정 지팡이
    R, dr, _ = man(P, 'cast', lean=.14); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'bl', 'hd', hand='sk', foot='fu', r=(2.1, 2.5)); robe(P, R, p, 'bl', (2, 'fu'), (2, 'hd'), h=9.6, r1=6.4)
    p.append(([(lambda q: np.maximum(ell((0, 6.6, -.2), (7.2, 5.0, 5.4))(q), 4.6 + 1.2 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 8) - q[:, 1]), 'fu', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 8 + y * .6) > .45, '-1', None)))], R.pel, B, 14))
    H, C = R.HR @ rx(-.14), R.H((0, 3.4, .8)); p.append(([(ell((0, 0, 0), (4.3, 4.2, 4.2)), 'wo', ink((lambda x, y, z: (z > 1) & (y > -3.2) & (y < 1.8) & (np.abs(x) < 3.2), 0, 'hd'))), (lambda q: np.maximum(ell((0, .8, -.4), (5.6, 5.4, 5.4))(q), -ell((0, -1.2, 4.6), (3.8, 4.2, 4.4))(q)), 'fu', ink((lambda x, y, z: np.sin(x * 2.2 + z) > .55, '-1', None))), (cap((0, 4.4, 2.4), (0, 3.8, 7.4), 2.6, 1.5), 'fu', ink((lambda x, y, z: z > 7.8, 0, 'hd'), (lambda x, y, z: (np.hypot(np.abs(x) - 1.6, z - 3.6) < .8) & (y > 4), 0, 'hd'))), *[(cone((sx * 3.0, 5.0, -.4), (sx * 4.6, 9.4, -.8), 1.9, .3), 'fu', ink((lambda x, y, z: z > .1, '-1', 'hd'))) for sx in (-1, 1)], *[(cone((sx * 1.3, 2.8, 6.6), (sx * 1.3, 1.0, 6.8), .5, .1), 'wh') for sx in (-1, 1)]], C, H, 16))
    h = R.arm['r'][2]; g = 1 + .35 * w; pole(p, h, dr, -9.6, 8.6, .9, 'wo', [(cone((0, 11, 0), (0, 17.4 * g, 0), 2.4 * g, .2), 'gl' if w > .6 else 'ic', ink((lambda x, y, z: x > 0, 3, None))), (cone((0, 11.4, 0), (0, 8.2, 0), 2.4, .4), 'ic'), (cone((1.4, 9.6, 0), (4.6, 13.4 * g, 0), 1.4, .2), 'ic'), (cone((-1.4, 9.6, 0), (-4.4, 12.6 * g, 0), 1.4, .2), 'ic', ink((al, 1, None))), *[(cap((sx * 1.0, 7.4, 0), (sx * 1.8, 3.4, .6), .6, .3), 'fu') for sx in (-1, 1)]], R.front)
    if w > .6 or s > .5: p.append(([(shard((x, 1.6, z), (x * 1.8, 6.0 + k, z), 1.1), 'gl') for x, z, k in ((-1.4, 0, 0), (.2, 1, 1.6), (1.6, 0, .2))], R.arm['l'][2], G0, 10))
    c = '#7cf4ff' if d < .5 else '#2c2438'; return p, [(C + H @ V(sx * 1.7, -.4, 4.1), [(0, 0, c), (0, -1, c)] if d < .5 else [(0, 0, c)]) for sx in (-1, 1)]

@mob('SnowLurker', {'fu': FU, 'ha': ['#243050', '#3c5078', '#6480a4', '#98b8d0', '#d4e8f0'], 'cl': ['#24344c', '#4c6480', '#84a4b8', '#c0dce4', '#ffffff'], 'ic': IC, **EY}, W=84, H=56, foot=46, yaw=.38, pitch=.18, outline=(18, 26, 48), run=8)
def slurker(P):    # 설원 잠복자: 눈 털로 뒤덮인 납작한 사냥꾼 · 턱이 옆으로 벌어지는 큰 입 · 눈삽 앞발
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = run_(P); y = 6.6 + .4 * sin(t) + (.9 * sin(t * 2) if run else 0) - 1.8 * w + 2.4 * s * (P['u'] == 1.5) - 3.2 * d; C = V(-3 * w + 6 * s - 2 * hit_(P), y, 0); R = rz(.02 - .16 * w + .10 * s + .14 * hit_(P)) @ rx(.45 * d); p = []; sh = lambda x, y_, z: (np.sin(x * .9 + np.sin(y_ * 1.1) * .8) > .72) & (np.sin(y_ * 1.6 + z) > 0)
    p.append(([(lambda q: loft([(-12, -.6, 0, 2.6, 4.2), (-7, .8, 0, 5.2, 7.4), (0, 1.8, 0, 6.2, 8.4), (6, .8, 0, 4.8, 7.0)], 18)(q) - .5 * np.sin(q[:, 0] * 1.7 + q[:, 2] * .6), 'fu', ink((lambda x, y_, z: y_ < -2.6 + np.sin(x * 1.6) * .8, 1, 'ha'), (sh, '-1', None)))], C, R, 22))
    p.append(([(shard((x, 5.6 - abs(x + 2) * .16, z), (x - 3.2, 9.6 + l + 1.6 * w, z * 1.3), 1.6), 'ic', ink((lambda X, Y, Z, z=z: Z > z, 3, None))) for x, z, l in ((2.4, 0, 0), (-1.6, 1.4, 1.4), (-5.4, -.6, .6), (-8.6, .6, -1.6))], C, R, 22))
    H = C + R @ V(8.6, .2, 0); HR = R @ ry(-1.15) @ rz(.05 * sin(t) - .06 * s + .16 * w); mo = .16 + 1.0 * w + .5 * s * (P['u'] == 1.5) + .4 * hit_(P)
    p.append(([(ell((0, .6, 0), (4.6, 4.0, 5.8)), 'fu', ink((sh, '-1', None), (lambda x, y_, z: (x > 1.6) & (y_ < 1.4), 0, 'mo')))], H, HR, 11))
    for sz in (-1, 1): p.append(([(lambda q, sz=sz: np.maximum(cap((0, -.6, sz * 1.6), (6.6, -.8, sz * .8), 2.7, 1.3)(q), -q[:, 2] * sz + .05), 'ha', ink((lambda x, y_, z, sz=sz: np.abs(z) < .7, 1, 'mo'))), *[(cone((x, -.4, sz * .9), (x + .4, -.4, -sz * .6), .6, .1), 'wh') for x in (2.4, 4.2, 6.0)]], H, HR @ ry(-sz * .55 * mo), 12))
    for fx, ph in ((5.0, 0.), (-7.6, pi)):
        for sz in (-1, 1): a = t + ph + (0 if sz > 0 else pi); lf = max(0, sin(a)) * 2.6 * run; st = cos(a) * 3.8 * run; fr = fx > 0; b = C + R @ V(fx, -.8, sz * 5.4); g = V(C[0] * .5 + fx + 1.6 + st + (5.4 * s if fr else -1.6 * s), 1.3 + lf + (5 * w if fr else 0), sz * (9.6 + d)); p.append(([(cap(b, g, 3.0, 2.3), 'fu', ink((sh, '-1', None))), (ell(g + V(.8, 0, 0), (2.9, 1.5, 2.8)), 'ha'), *[(cone(g + V(2.4, 0, o), g + V(5.6 if fr else 4.2, -.9, o * 1.4), .9, .2), 'cl') for o in (-1.7, 0, 1.7)]], O0, G0, 60))
    e = [(0, 0, '#38f0ff'), (0, -1, '#d8ffff')] if d < .5 else []; return p, [(H + HR @ V(3.8, 2.4, 2.4), e), (H + HR @ V(3.8, 2.4, -2.4), e)]
if __name__ == '__main__': main()
