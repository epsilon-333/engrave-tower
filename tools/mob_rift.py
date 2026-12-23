"""화산 균열(21~30층) 잡몹 여섯: 화염 악귀 · 용암 오우거 · 화염 임프 · 불꽃 호박귀 · 악귀 술사 · 방패 악귀"""
from mobfam import *
from mob_cave import EY
FI = ['#c03014', '#f07820', '#ffc040', '#fff4a8', '#ffffff']; LA = ['#1c1418', '#3a2a2c', '#5c4540', '#846456', '#b08c74']; RD = ['#380c14', '#741820', '#b4302c', '#e85c3c', '#ffa470']; HN = ['#3c2c2c', '#786458', '#b8a084', '#e8d8b0', '#fffae4']; IR = ['#201c28', '#443c4c', '#746c7c', '#aca4ac', '#e8e0dc']
crk = lambda k=.8, w=.13: (lambda x, y, z: np.abs(np.sin(x * k + np.sin(y * k * 1.1) * 1.4 + z * .5)) < w)

@mob('Salamander', {'la': ['#4c1810', '#94301c', '#d85c24', '#f89c3c', '#ffe090'], 'be': ['#7c3818', '#c87428', '#f4b850', '#ffe89c', '#fffce0'], 'fi': FI, 'ho': HN, **EY}, W=88, H=56, foot=46, yaw=.40, pitch=.20, outline=(32, 8, 8), run=8)
def salamander(P): # 화염 악귀: 등줄기가 타는 도마뱀 · 꼬리 끝 횃불 · 내뱉는 불
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = run_(P); y = 5.8 + .3 * sin(t) - .8 * w + .8 * s - 2.6 * d; C = V(-2 * w + 4 * s - 2 * hit_(P), y, 0); wv = lambda i: (1.5 if run else .7) * sin(t - i * .9) * (1 - d); p = []; R = rz(.03 + .10 * w - .03 * s)
    sp = [(8.4, 1.0, 3.2, 3.6), (4.6, .8, 3.9, 4.6), (0, .8, 4.2, 5.0), (-4.8, .3, 3.7, 4.2), (-9, 0, 2.6, 2.8), (-13, .4, 1.8, 1.9), (-17, 1.8, 1.2, 1.2), (-20, 4.4, .7, .7)]; rows = [(x, y_ + (2 * w if i > 5 else 0) - (1.6 * d * (i > 5)), wv(i) * (.3 + .22 * i), a, b) for i, (x, y_, a, b) in enumerate(sp)]
    p.append(([(loft(rows, 26), 'la', ink((lambda x, y_, z: y_ < -1.6, 2, 'be'), (lambda x, y_, z: (np.sin(x * 1.25) > .62) & (y_ > .5), 0, None), (lambda x, y_, z: (np.sin(x * 1.25 + 1.6) * np.sin(z * 1.4) > .62), 3, None)))], C, R, 34))
    for i, x in enumerate((6.0, 2.4, -1.4, -5.2, -9.0)): z = wv(1 + i) * .5; h = (2.6, 3.6, 4.0, 3.4, 2.6)[i] * (1 + .8 * w + .15 * sin(t * 2 + i)) * (1 - .8 * d); p.append(([(lock([(x, 3.6 - i * .4, z), (x - .8, 4.4 + h * .6, z), (x - 2.2 - .5 * sin(t * 2 + i), 4.6 + h, z)], 1.7, .25), 'fi', ink((lambda x_, y_, z_, h=h: y_ > 4.2 + h * .55, 1, None), (lambda x_, y_, z_: y_ <= 5, 2, None)))], C, R, 22))
    tq = np.array(rows[-1][:3]); fl = 1 + .2 * sin(t * 2) + .6 * w - .8 * d; p.append(([(lock([tq, tq + V(-.6, 3.0 * fl, 0), tq + V(-1.8 + .6 * sin(t * 2), 6.4 * fl, 0)], 2.4 * max(.3, fl), .3), 'fi', ink((lambda x, y_, z: y_ > tq[1] + 3.4 * fl, 0, None), (lambda x, y_, z: np.abs(x - tq[0]) < .8, 3, None)))], C, R, 34))
    H = C + R @ V(11.4, 1.7 + 1.8 * w, wv(0) * .2); HR = R @ rz(.10 + .18 * w - .06 * s); mo = .10 + .3 * w + .95 * s * (P['u'] < 2.5) + .3 * hit_(P)
    p.append(([(lambda q: np.maximum(np.minimum(ell((0, .5, 0), (4.6, 3.2, 4.2))(q), cap((1, .1, 0), (5.6, -.4, 0), 2.7, 1.8)(q)), -.9 - q[:, 1]), 'la', ink((lambda x, y_, z: y_ < -.5, 1, 'mo'), (lambda x, y_, z: (x > 6) & (y_ > .6), 0, None))), *[(cone((-1.6, 2.4, z), (-5.0, 4.6, z * 1.6), 1.2, .25), 'ho') for z in (-2.2, 2.2)]], H, HR, 12)); p.append(([(lambda q: np.maximum(cap((-1.6, -1.0, 0), (5.2, -1.0, 0), 2.6, 1.5)(q), q[:, 1] + .8), 'be', ink((lambda x, y_, z: y_ > -1.3, 1, 'mo')))], H, HR @ rz(-.6 * mo), 11))
    if P['k'] == 'attack' and P['u'] in (1.5, 2.): p.append(([(lock([(5, -1.4, 0), (8.6, -1.4, 0), (13 + 2 * (P['u'] == 2.), -.6, 0)], 2.6, .5), 'fi', ink((lambda x, y_, z: x > 9.4, 1, None), (lambda x, y_, z: np.abs(y_ + 1.4) < .9, 3, None)))], H, HR @ rz(-.2), 18))
    for i, (fx, ph) in enumerate(((5.6, 0.), (-5.6, pi))):
        for sz in (-1, 1): a = t + ph + (0 if sz > 0 else pi); lf = max(0, sin(a)) * 2.2 * run; st = cos(a) * 3.4 * run; b = C + R @ V(fx, .2, sz * 3.6); k = V(C[0] * .6 + fx + (1.0 if i == 0 else -1.6) + st * .5, 5.0 - 2 * d, sz * 8.2); g = V(C[0] * .5 + fx + 1.6 + st + (2.6 * s if i == 0 else -1.6 * s), 1.0 + lf, sz * 9.0); p.append(([(cap(b, k, 2.1, 1.7), 'la', ink((al, '-1' if sz < 0 else '+0', None))), (cap(k, g, 1.6, 1.2), 'la', ink((al, '-1' if sz < 0 else '+0', None))), *[(cone(g, g + V(2.4, -.6, o), .8, .2), 'ho') for o in (-1.2, 0, 1.2)]], O0, G0, 60))
    c = '#fff8c0' if d < .5 else '#4c1810'; return p, [(H + HR @ V(1.8, 1.6, 3.8), [(0, 0, '#1c0808'), (1, 0, c), (0, -1, c), (1, -1, c)] if d < .5 else [(0, 0, c)])]

def ogre(P, m, ck=None, back=None, face=('#fff4a8', '#ffffff'), fist=None, belly=None, tusk='ho', hair=None, rocky=0):
    """오우거: 고릴라처럼 주먹을 짚는 거구 · 두 주먹을 들어 내려친다"""
    D = dict(hip=8.6, hw=4.2, sh=(9.4, 9.6), neck=8.8, arm=(8.2, 8.0), leg=(4.6, 4.4), ank=1.6); w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = run_(P); a = t; q = {**STAND, 'pel': (0, -.6 + .5 * sin(t) + (.7 * sin(2 * t) if run else 0), 0), 'lean': .50, 'fl': (-4.8, 0, .6), 'fr': (4.8, 0, -.6), 'hl': (-12.4, -8.0 + .4 * sin(t), 7), 'hr': (12.4, -8.0 + .4 * sin(t), 7)}
    if run: q.update(fl=(-4.8, max(0, sin(a)) * 2.6, 4.0 * cos(a)), fr=(4.8, max(0, -sin(a)) * 2.6, -4.0 * cos(a)), hl=(-12, -7.6 + max(0, -sin(a)) * 3, 8 - 4.6 * cos(a)), hr=(12, -7.6 + max(0, sin(a)) * 3, 8 + 4.6 * cos(a)))
    if P['k'] == 'attack':
        i = [.5, 1., 1.5, 2., 2.5, 3.].index(P['u']); Hh = [((8, 9, 3), .30, -.6), ((5.0, 16.5, -2.4), -.16, 1.4), ((4.6, -6.6, 14.5), .92, -2.2), ((4.8, -7.4, 14.0), .92, -2.5), ((8.4, -4, 11), .7, -1.4), ((11.4, -7, 8), .54, -.8)][i]; h, ln, py = Hh; q.update(hr=h, hl=(-h[0], h[1], h[2]), lean=ln, pel=(0, py, -1.4 * w + 3.4 * s), fl=(-5.4, 0, 1 + 3 * s), fr=(5.4, 0, -1 - 2 * s))
    if hit_(P): q.update(lean=.1, pel=(0, -1, -2), hl=(-13, 0, 2), hr=(13, 1, 2), roll=.10)
    if d: q.update(fall=(1.25 * d ** 1.4, 0, .10 * d, 0, 1.0 * d, -2 * d), pel=(0, -1.6, 0), hl=(-12, -6 + 6 * d, 5), hr=(12, -6 + 6 * d, 5))
    R = Rig(D, q); p = []; B = R.B; ik_ = list(ck or ())
    if rocky:      # 골렘: 매끈한 팔다리 대신 모난 돌덩이를 마디마다 쌓는다 (돌 사이는 짙은 틈)
        J = lambda c, b, F, sd, cut=.66, mm=None, tn='+0': p.append(([(rock((0, 0, 0), b, cut, sd), mm or m, ink((lambda x, y, z: x == x, tn, None), *ik_))], c, F, max(b) * 1.8))      # tn: 돌마다 밝기를 달리해 덩이가 읽히게
        for k, sx in (('l', -1), ('r', 1)):
            A, kn, f, FR = R.leg[k]; J((A + kn) / 2 + V(0, -.6, 0), (3.5, 3.4, 3.5), B, 5 + sx, tn='-1'); J(f + V(0, 1.4, .8), (3.6, 2.6, 4.2), FR, 9 + sx, .7)
            S, e, h = R.arm[k]; F1, F2 = frame(S, e, V(*R.front)), frame(e, h, V(*R.front)); J(S + B @ V(sx * .4, .6, 0), (5.4, 4.6, 5.2), B @ rz(sx * -.25), 21 + sx, tn='+1'); J((S + e) / 2 + (e - S) * .14, (3.3, 3.6, 3.3), F1, 27 + sx, tn='-1'); J((e + h) / 2 + (e - h) * .10, (4.3, 4.4, 4.3), F2, 33 + sx); J(h, (5.2, 4.4, 5.2), F2, 39 + sx, .7, fist, '+1')
        p.append(([(rock((0, 7.0, -.4), (8.8, 6.0, 6.6), .64, 51), m, ink(*ik_)), *(back(t, w, d) if back else [])], R.pel, B, 19)); p.append(([(rock((0, .8, .6), (5.8, 4.2, 5.4), .66, 57), belly or m, ink((lambda x, y, z: x == x, '-1', None), *ik_))], R.pel, B, 12))
    else:
        for k, sx in (('l', -1), ('r', 1)):
            A, kn, f, FR = R.leg[k]; p.append(([(cap(A, kn, 3.6, 3.0), m, ink(*ik_)), (cap(kn, f, 3.0, 2.4), m, ink(*ik_))], O0, G0, 60)); p.append(([(box((0, -.4, 1.2), (2.8, 1.5, 3.6), .7), m)], f, FR, 9))
            S, e, h = R.arm[k]; p.append(([(cap(S, e, 4.6, 3.7), m, ink(*ik_)), (cap(e, h, 4.0, 4.4), m, ink(*ik_)), (ell(h, (4.8, 4.4, 4.8)), fist or m, ink(*ik_, *[(lambda x, y, z, h=h, o=o: near(x - h[0], o, .45) & (z - h[2] > 1.6), 0, None) for o in (-1.6, 1.0)]))], O0, G0, 60))
        p.append(([(ell((0, 6.4, -.4), (9.4, 6.8, 6.6)), m, ink(*ik_)), (ell((0, 1.4, .6), (6.6, 5.4, 5.8)), belly or m, ink(*([] if belly else ik_))), *(back(t, w, d) if back else [])], R.pel, B, 19))
    H, C = R.HR @ rx(-.42), R.H((0, 3.2, 4.6)); mo = .4 + .9 * w + .5 * hit_(P); K_ = 1.42 if rocky else 1.18
    skull_ = rock((0, .4, 0), (6.0, 5.4, 5.0), .80, 63) if rocky else ell((0, 0, 0), (5.4, 5.0, 4.8)); p.append(([(skull_, m, ink((lambda x, y, z: near(y, 1.0, 1.35) & (np.abs(x) < 4.2) & (z > 1), 0, None))), (lambda q_: np.maximum(ell((0, -2.0, .8), (5.2, 3.5 + mo * .5, 4.9))(q_), q_[:, 1] + .5), m, ink((lambda x, y, z: near(y, -1.9 - mo * .5, .45 + .6 * mo) & (np.abs(x) < 3.4) & (z > 2), 0, 'mo'))), *[(cone((sx * 2.6, -2.4, 4.8), (sx * 3.1, .4, 5.2), .9, .25), tusk) for sx in (-1, 1)], *([(lambda q, s_=s_: s_(q / K_) * K_, *g) for s_, *g in hair(t, w)] if hair else [])], C, H, 15))
    return p, [(C + H @ V(sx * 2.2, .7, 4.9), [(0, 0, face[0])] + ([(0, -1, face[1])] if face[1] else [])) for sx in (-1, 1)] if d < .5 else [], R, C, H
from boss3d import gem
def slab(b, cut=.30, tilt=0.):      # 깎은 돌: 네모 덩이의 모서리를 크게 쳐 낸 여덟모 — 면이 또렷하다
    b = np.array(b, float)
    def f(q):
        a = np.abs(q); e = a - b; k = b.min() * cut
        return np.maximum(e.max(1), np.maximum(np.maximum(e[:, 0] + e[:, 1] + k * 1.5, e[:, 0] + e[:, 2] + k * 1.7), e[:, 1] + e[:, 2] + k * 1.5) * .72)
    return f
def facet(b):      # 면 밝기: 윗면 +1 · 바라보는 쪽에서 먼 옆면과 아랫면 -1
    return [(lambda x, y, z: (y > b[1] * .62) & (y - b[1] > np.maximum(np.abs(x) - b[0], np.abs(z) - b[2]) - .9), '+1', None), (lambda x, y, z: (x > b[0] * .52) | (y < -b[1] * .66), '-1', None)]
def golem(P, m, ck=None, face=('#fff4a8', '#ffffff'), core=None, top=None, wear=None, wings=None):
    """돌 거인 (2026-12-23 다시: 예전 것은 팔다리 · 머리가 한 덩이로 뭉개졌다): 짧고 굵은 두 다리 · 잘록한 허리 · 넓은 어깨 돌 · 몸에서 떨어져 늘어진 긴 팔과 큰 주먹 · 어깨 위로 솟은 네모 머리"""
    D = dict(hip=10.6, hw=4.2, sh=(10.0, 9.0), neck=10.6, arm=(5.8, 5.8), leg=(5.2, 5.0), ank=1.6); w, s, d, t = W_(P), S_(P), D_(P), P['t']; run = run_(P); a = t; ik_ = list(ck or ())
    q = {**STAND, 'pel': (0, -.4 + .45 * sin(t) + (.8 * sin(2 * t) if run else 0), 0), 'lean': .12, 'fl': (-5.0, 0, .8), 'fr': (5.0, 0, -.8), 'hl': (-14.6, -.6 + .5 * sin(t), 4), 'hr': (14.6, -.6 + .5 * sin(t + .6), 4)}
    if run: q.update(fl=(-5, max(0, sin(a)) * 2.8, 4.2 * cos(a)), fr=(5, max(0, -sin(a)) * 2.8, -4.2 * cos(a)), hl=(-14, -.4, 4 - 5 * cos(a)), hr=(14, -.4, 4 + 5 * cos(a)), lean=.22, roll=.05 * cos(a))
    if P['k'] == 'attack': h, ln, py = [((12, 9, 1), .04, -.4), ((9.0, 18.4, -2.0), -.16, .8), ((6.4, -5.4, 13.6), .52, -2.4), ((6.6, -6.4, 13.2), .55, -2.8), ((10, -5, 10), .38, -1.4), ((13.6, -4.8, 6), .2, -.6)][[.5, 1., 1.5, 2., 2.5, 3.].index(P['u'])]; q.update(hr=h, hl=(-h[0], h[1], h[2]), lean=ln, pel=(0, py, -1.4 * w + 3.0 * s), fl=(-5.8, 0, 1 + 3 * s), fr=(5.8, 0, -1 - 2 * s))
    if hit_(P): q.update(lean=-.14, pel=(0, -1, -2), hl=(-15, 3, 2), hr=(15, 4, 2), roll=.08)
    if d: q.update(fall=(1.2 * d ** 1.4, 0, .08 * d, 0, 1.0 * d, -2 * d), pel=(0, -1.6, 0), hl=(-14, -4 + 6 * d, 4), hr=(14, -4 + 6 * d, 4))
    R = Rig(D, q); p = []; B = R.B; J = lambda c, b, F, sd, cut=.72, mm=None, tn='+0', ex=(): p.append(([(slab(b), mm or m, ink((lambda x, y, z: x == x, tn, None), *facet(b), *ik_, *ex))], c, F, max(b) * 1.8))
    for k, sx in (('l', -1), ('r', 1)):
        A, kn, f, FR = R.leg[k]; J(A * .42 + kn * .58, (3.0, 3.6, 3.2), B, 5 + sx, tn='-1'); J(f + V(0, 1.6, .6), (3.4, 2.7, 4.2), FR, 9 + sx, .76)
        S0, e, h = R.arm[k]; F1, F2 = frame(S0, e, V(*R.front)), frame(e, h, V(*R.front)); J(S0 * .4 + e * .6, (2.5, 3.6, 2.6), F1, 27 + sx, tn='-1'); J(e * .45 + h * .55, (3.3, 3.2, 3.3), F2, 33 + sx, .76); J(h + (h - e) / np.linalg.norm(h - e) * 2.0, (4.1, 3.2, 4.1), F2, 39 + sx, .78, tn='+1'); J(S0 + B @ V(sx * 1.0, 1.0, 0), (4.5, 3.4, 4.5), B @ rz(sx * -.26), 21 + sx, .74, tn='+1')
    J(R.pel + B @ V(0, .4, 0), (4.4, 2.8, 3.8), B, 57, tn='-1'); J(R.pel + B @ V(0, 6.6, 0), (7.0, 4.6, 4.8), B, 51, .74)
    if core: p.append(([(gem((0, 0, 0), 2.7 + .8 * w, 3.4 + .8 * w), core, ink((lambda x, y, z: x > .2, 3, None)))], R.pel + B @ V(0, 6.6, 5.0), B, 7))
    if wear: p.append(([*wear], R.pel, B, 18))
    if top: p.append(([*top(t, w)], R.pel, B, 22))
    if wings: wings(p, R, t, w, s, d)
    H, C = R.HR @ rx(.02), R.H((0, 3.4, 2.4)); mo = .9 * w + .7 * s + .6 * hit_(P)
    p.append(([(slab((4.7, 4.3, 4.3)), m, ink(*facet((4.7, 4.3, 4.3)), (lambda x, y, z: near(y, .1, 1.5) & (np.abs(x) < 3.9) & (z > 1.5), 0, None))), (box((0, 2.4, 3.6), (4.4, 1.1, 1.5), .4), m, ink((al, '+1', None))), (box((0, -3.4 - mo * .8, 2.6), (3.9, 1.5, 2.6), .6), m, ink((lambda x, y, z: (y > -2.5 - mo * .8), 0, None)))], C, H, 10))
    c = face[0] if d < .5 else None; return p, [(C + H @ V(sx * 1.9, .1, 4.6), [(0, 0, face[0]), (0, -1, face[1])]) for sx in (-1, 1)] if c else [], R, C, H
@mob('MagmaOgre', {'la': LA, 'fi': FI, 'ho': HN, **EY}, W=112, H=80, foot=64, yaw=.55, pitch=.16, outline=(16, 8, 10), z=.92)
def magma(P):      # 용암 오우거: 식은 돌껍질이 갈라져 속이 비친다 · 등에서 용암이 솟는다
    w, s, d = W_(P), S_(P), D_(P); ck = [(crk(.52, .30 + .12 * w), 1 if d < .6 else 0, 'fi'), (crk(.52, .13 + .14 * w), 2 if d < .6 else 0, 'fi')]
    back = lambda t, w, d: [(cone((x, 10.4, z), (x * 1.35, 14.4 + h, z - 2.6), 2.4, .5), 'la', ink((lambda X, Y, Z, h=h: Y > 13 + h * .4, 1 + int(w > .5), 'fi'))) for x, z, h in ((-5, -3, 1.4), (0, -4, 3.4), (5, -3, 1.6), (-2.6, -5, .4), (3, -5.4, .6))]
    p, e, R, C, H = golem(P, 'la', ck, ('#ffc040', '#fff4a8'), 'fi', lambda t, w: back(t, w, d)); return p, e

@mob('Imp', {'rd': RD, 'wi': ['#280c1c', '#581830', '#8c2c44', '#c4505c', '#f09c90'], 'ho': HN, 'fi': FI, **EY}, W=68, H=60, foot=50, yaw=.52, pitch=.12, outline=(28, 6, 14), z=.94)
def imp(P):        # 화염 임프: 큰 머리 · 작은 박쥐 날개 · 세모 꼬리 · 삼지창을 흔들며 뛰어다닌다
    D = dict(hip=6.4, hw=2.2, sh=(4.0, 5.8), neck=7.0, arm=(4.4, 4.4), leg=(3.2, 3.2), ank=.9); R, dr, _ = man(P, 'thrust', D, lean=.10, step=4.6); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; limb2(p, R, 'rd', 'rd', r=(1.35, 1.2), l=(1.7, 1.3), foot='ho'); B = R.B
    p.append(([(ell((0, 3.6, 0), (3.6, 4.0, 3.2)), 'rd', ink((lambda x, y, z: (z > .8) & (np.abs(x) < 2.2) & (y < 5), 3, None)))], R.pel, B, 8)); f = .5 * sin(t * 2) + .7 * w - .5 * s
    for sx in (-1, 1): p.append(([(puffy([(0, 0), (sx * 4, 4.4), (sx * 9.0, 6.6), (sx * 8.0, 2.6), (sx * 8.8, -.6), (sx * 5.0, .2), (sx * 3.6, -2.6)], .6, 1.5), 'wi', ink((lambda x, y, z: np.abs(y - np.abs(x) * .7) < .6, 3, None)))], R.pel + B @ V(sx * 1.6, 5.2, -2.8), B @ ry(sx * (f * .6 + .2)), 13))
    tl = [R.pel + B @ V(*v) for v in ((0, .6, -2.8), (1.6, -.6, -6.0), (4.0 + sin(t), .6, -8.0), (5.4 + 1.5 * sin(t), 4.6, -8.4))]; p.append(([(lock(tl, 1.0, .5), 'rd'), (cone(tl[3] + V(0, -.6, 0), tl[3] + V(.4, 3.4, 0), 1.9, .2), 'wi')], O0, G0, 60))
    H, C = R.HR @ rx(-.10), R.H((0, 4.4, .5)); mo = .5 + .9 * w; p.append(([(ell((0, 0, 0), (6.0, 5.2, 5.4)), 'rd', ink((lambda x, y, z: (np.abs(y + 2.0 - .10 * x * x) < .55 + .5 * mo) & (z > 2) & (np.abs(x) < 3.6), 0, 'mo'), (lambda x, y, z: (np.abs(y + 1.7 - .10 * x * x) < .5) & (z > 2) & (np.abs(x) < 3.2) & (np.sin(x * 4) > 0), 3, 'wh'))), *[(lock([(sx * 3.0, 3.6, .4), (sx * 5.2, 6.4, .2), (sx * 5.0, 9.8, 1.0)], 1.4, .25), 'ho') for sx in (-1, 1)]], C, H, 14)); ears(p, C + H @ V(0, 0, 0), H, 'rd', 6.6, .2, 1.7)
    p.append(([(lock([(0, 4.6, 0), (.6 * sin(t * 2), 8.2, -.6), (-.6 - sin(t * 2), 11.0 + 2 * w, -1.6)], 2.0, .25), 'fi', ink((lambda x, y, z: y > 8.4, 1, None), (lambda x, y, z: y < 6.4, 3, None)))], C, H, 15))
    s_, e, h = R.arm['r']; pole(p, h, dr, -7, 9, .7, 'ho', [(cap((-2.6, 9, 0), (2.6, 9, 0), .7, .7), 'wi'), *[(cone((x, 9, 0), (x, 9 + l, 0), .8, .2), 'fi', ink((al, 2, None))) for x, l in ((-2.6, 4), (0, 5.2), (2.6, 4))]], R.front)
    c = [(0, 0, '#280810'), (0, -1, '#fff4a8'), (-1, -1, '#fff4a8'), (-1, 0, '#fff4a8')] if d < .5 else [(0, 0, '#380c14'), (1, 0, '#380c14')]; return p, [(C + H @ V(sx * 2.4, .5, 5.0), c) for sx in (-1, 1)]

@mob('Pumpkin', {'pu': ['#542010', '#9c4414', '#dc7420', '#fca83c', '#ffe08c'], 'gr': ['#1c3018', '#345424', '#588434', '#8cb850', '#d0e88c'], 'fi': FI, 'cl': ['#1c1424', '#34283c', '#544460', '#807090', '#b8a8c0'], **EY}, W=64, H=68, foot=56, yaw=.44, pitch=.10, outline=(28, 12, 10))
def pumpkin(P):    # 불꽃 호박귀: 속에 불이 든 호박 머리 · 누더기 망토만으로 떠다닌다 · 터지기 전 입에서 불이 뿜는다
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; C = V(0, 15.6 + 1.3 * sin(t) * (1 - d) + 2 * w - 9.6 * d, -2 * w + 4 * s - 2 * hit_(P)); R = rz(.07 * sin(t + 1) + .5 * d) @ rx(.08 + .24 * run_(P) - .2 * w + .34 * s - .2 * hit_(P)); p = []; an = lambda x, z: np.arctan2(x, z); g = 1 + .10 * w + .03 * sin(t); r = 8.0 * g; lit = 3 if w > .6 or s > .5 else 2
    rib = lambda Q: ell((0, 0, 0), (r, r * .86, r * .96))(Q) + .7 * np.abs(np.cos(an(Q[:, 0], Q[:, 2]) * 4.0)) ** 6
    tri = lambda x, y, sx: (np.abs(x - sx * 3.0) < (1.9 - (y - .6) * .62)) & (y > .6) & (y < 3.6); mth = lambda x, y: (np.abs(y + 2.7 - .05 * x * x) < 1.0 + .9 * w + .4 * s + .5 * np.sin(x * 3.2)) & (np.abs(x) < 4.6)
    if d < .8: p.append(([(rib, 'pu', ink((lambda x, y, z: np.abs(np.cos(an(x, z) * 4.0)) > .97, 1, None), (lambda x, y, z: (z > 0) & (tri(x, y, 1) | tri(x, y, -1) | mth(x, y)), 1 if d < .4 else 0, 'fi'), (lambda x, y, z: (z > 0) & (tri(x, y - .5, 1) | tri(x, y - .5, -1) | mth(x, y + .1)) & (np.abs(x) < 3.6), lit if d < .4 else 0, 'fi')))], C, R, 13))
    else: [p.append(([(lambda q, i=i: np.maximum(ell((0, 0, 0), (r, r * .86, r))(q), -ell((0, 0, 0), (r * .78, r * .66, r * .78))(q)) if False else np.maximum(ell((0, 0, 0), (4.4, 2.6, 4.0))(q), -ell((0, 1.6, 0), (3.6, 2.4, 3.2))(q)), 'pu')], V((-6, 5, 0)[i], 2.4, (1, 3, -3)[i]), rz((.4, -.5, .1)[i]), 7)) for i in range(3)]
    p.append(([(lock([(0, 6.0 * g, 0), (.4, 8.4 * g, -.2), (2.4, 10.4 * g, -.6)], 1.7, 1.0), 'gr'), (lock([(0, 6.6 * g, .6), (-3.4, 7.8, 2.0), (-6.0, 5.8, 2.6), (-7.6 + .4 * sin(t), 3.0, 2.0)], .8, .4), 'gr'), (puffy([(0, 0), (3, 1.6), (6, .4), (3.4, -1.6)], .5, 1.2), 'gr')], C, R, 17))
    h = 11.5 * (1 - .75 * d); p.append(([(skirt(h, 4.4, 7.0, (1.6 * sin(t), -2 * s - 3 * run_(P) - 1), t, 5, 3.0, .8), 'cl', ink((lambda x, y, z: np.sin(an(x, z) * 5 + t) < -.45, '-1', None), (lambda x, y, z: np.hypot(x, z) < 4.0, 0, None)))], C + V(0, -4.6 * (1 - .5 * d), 0), ry(.2 * sin(t)), 17))
    for sx in (-1, 1): p.append(([(lock([(sx * 5, -5.6, 1), (sx * (9 + w), -5.4 + 3 * w, 2 + 3 * s), (sx * (9.6 + 1.4 * w - 3 * s), -7.6 + 6 * w + 3 * s + .6 * sin(t + sx), 4.4 + 5 * s)], 1.8, .8), 'cl')], C, R, 20)) if d < .8 else None
    return p

HO = HN
def horns(p, C, H, m, pts, r=1.7):
    for sx in (-1, 1): p.append(([(lock([(sx * x, y, z) for x, y, z in pts], r, .3), m, ink((lambda x, y, z: np.sin(y * 2.2 + np.abs(x)) > .7, '-1', None)))], C, H, 18))
def demon_face(p, C, H, m, w, jaw='mo', horn=((3.0, 3.2, .4), (6.2, 5.0, .2), (7.0, 9.0, 1.2))):
    p.append(([(ell((0, 0, 0), (4.7, 4.4, 4.5)), m, ink((lambda x, y, z: near(y, 2.0 - .35 * np.abs(x), .55) & (z > 1), 0, None), (lambda x, y, z: near(y, -2.3, .55 + .8 * w) & (z > 2) & (np.abs(x) < 2.8), 0, 'mo'))), (cone((0, -3.6, 2.4), (0, -6.4, 3.4), 1.6, .3), m), *[(cone((sx * 2.0, -2.6, 4.0), (sx * 2.2, -.8, 4.5), .6, .15), 'wh') for sx in (-1, 1)]], C, H, 12)); horns(p, C, H, 'ho', horn)
@mob('DemonMage', {'rd': RD, 'ho': HN, 'ro': ['#180c1c', '#34183c', '#5c2c5c', '#904c7c', '#cc88a8'], 'go': ['#4c2818', '#905428', '#d09438', '#f8d468', '#fff8c0'], 'fi': FI, **EY}, W=84, H=74, foot=58, yaw=.52, pitch=.13, outline=(20, 6, 16), z=.92)
def dmage(P):      # 악귀 술사: 크게 말린 뿔 · 금띠 두른 자줏빛 예복 · 화로 지팡이
    R, dr, _ = man(P, 'cast', lean=.12); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'ro', 'rd', hand='rd', foot='ho', r=(2.1, 2.7)); robe(P, R, p, 'ro', (2, 'go'), (3, 'go'), h=9.8, r1=6.2)
    p.append(([(ell((0, 8.2, .2), (6.6, 2.6, 4.6)), 'go', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 7) < -.3, 1, None))), (box((0, 2.8, 3.8), (1.5, 5.0, .5), .2), 'go', ink((lambda x, y, z: np.sin(y * 2) > .3, 1, None)))], R.pel, B, 12))
    H, C = R.HR @ rx(-.12), R.H((0, 3.4, .8)); demon_face(p, C, H, 'rd', w, horn=((3.0, 3.0, .2), (7.4, 4.6, -.8), (8.4, 9.4, .2), (5.0, 11.8, 1.8)))
    s_, e, h = R.arm['r']; f = .8 * sin(t * 2); pole(p, h, dr, -9.8, 9.4, .85, 'ho', [(lambda q: np.maximum(ell((0, 11.4, 0), (4.0, 3.0, 4.0))(q), q[:, 1] - 11.8), 'go', ink((lambda x, y, z: near(y, 11.0, .6), 1, None))), (lock([(0, 11.4, 0), (f, 14.4 + 1.8 * w, 0), (-.8 - f, 18.4 + 3 * w, 0)], 3.2 + .8 * w, .3), 'fi', ink((lambda x, y, z: y > 14.6 + 2 * w, 0, None), (lambda x, y, z: (y > 13.4) & (y <= 14.6 + 2 * w), 1, None), (lambda x, y, z: (np.abs(x) < 1.1) & (y < 14), 3, None)))], R.front)
    if w > .6 or s > .5: hl = R.arm['l'][2]; p.append(([(lock([(0, 1.6, .6), (.5, 4.0, .8), (0, 6.6, .4)], 2.0, .3), 'fi', ink((lambda x, y, z: np.abs(x) < 1, 3, None)))], hl, G0, 9))
    c = '#fff4a8' if d < .5 else '#380c14'; return p, [(C + H @ V(sx * 1.9, .8, 4.2), [(0, 0, c), (0, -1, c)] if d < .5 else [(0, 0, c)]) for sx in (-1, 1)]

@mob('ShieldDemon', {'rd': ['#30101c', '#641c34', '#9c3048', '#d45860', '#f8a090'], 'ho': HN, 'ir': IR, 'go': ['#4c2818', '#905428', '#d09438', '#f8d468', '#fff8c0'], 'fi': FI, **EY}, W=92, H=76, foot=60, yaw=.62, pitch=.14, outline=(16, 8, 18))
def sdemon(P):     # 방패 악귀: 이를 드러낸 얼굴 방패 뒤에 숨는 중갑병 · 톱니 칼
    R, dr, _ = man(P, 'smash', lean=.14); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'rd', 'ir', hand='ir', foot='ir', r=(2.2, 1.9))
    p.append(([(ell((0, 5.0, 0), (5.6, 5.6, 4.2)), 'ir', ink((lambda x, y, z: near(x, 0, .5) & (z > 0), 1, None), (lambda x, y, z: near(y, 1.6, .8), 2, 'go'), (lambda x, y, z: near(y, 6.4, .5) & (z > 0), 1, None))), *[(lambda q, sx=sx: np.maximum(ell((sx * 6.2, 8.0, 0), (3.8, 3.2, 3.8))(q), 6.8 - q[:, 1]), 'ir', ink((lambda x, y, z: y < 7.6, 2, 'go'))) for sx in (-1, 1)], *[(cone((sx * 6.8, 10, 0), (sx * 9.4, 13.4, 0), 1.3, .25), 'ho') for sx in (-1, 1)]], R.pel, B, 17))
    H, C = R.HR @ rx(-.10), R.H((0, 3.4, .8)); demon_face(p, C, H, 'rd', w)
    s_, e, h = R.arm['r']; pole(p, h, dr, -3, 2, .95, 'ho', [(box((0, 2.4, 0), (3.0, .8, 1.1), .3), 'go'), (lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - (1.8 + .35 * np.sin(q[:, 1] * 2.4)) * np.clip((19.5 - q[:, 1]) / 3, 0, 1), np.abs(q[:, 2]) - .6), np.maximum(2.6 - q[:, 1], q[:, 1] - 18.5)) * .8, 'ir', ink((lambda x, y, z: x > .5, 3, None), (lambda x, y, z: near(x, 0, .4) & (y < 14), 1 if w < .6 else 2, 'fi' if w > .6 else None)))], R.front)
    s_, e, h = R.arm['l']; sh = [(-5.6, 6.8), (0, 8.4), (5.6, 6.8), (6.4, 0), (4.4, -5.8), (0, -9.6), (-4.4, -5.8), (-6.4, 0)]
    ed = lambda x, y: -poly2(sh, np.stack([x, y, x * 0], 1)); eye_ = lambda x, y: (np.abs(np.abs(x) - 2.6) < 1.5) & (np.abs(y - 2.6 - .45 * (np.abs(x) - 2.6)) < .95); jaw = lambda x, y: (np.abs(y + 2.6 - .04 * x * x) < 1.7) & (np.abs(x) < 4.2)
    p.append(([(puffy(sh, 1.5, 3.4), 'ir', ink((lambda x, y, z: ed(x, y) < 1.1, 2, 'go'), (lambda x, y, z: eye_(x, y), 1, 'fi'), (lambda x, y, z: jaw(x, y), 0, 'mo'), (lambda x, y, z: jaw(x, y) & (np.sin(x * 2.6) * np.sign(y + 2.6) > .1), 3, 'wh'), (lambda x, y, z: near(x, 0, .5) & (y > -.4) & (y < 5), 3, None)))], h + B @ V(-.6, .6, 2.6), B @ ry(-.35) @ rx(.10 + .3 * s), 13))
    c = '#fff4a8' if d < .5 else '#30101c'; return p, [(C + H @ V(sx * 1.9, .8, 4.2), [(0, 0, c), (0, -1, c)] if d < .5 else [(0, 0, c)]) for sx in (-1, 1)]
if __name__ == '__main__': main()
