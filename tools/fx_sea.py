"""바다의 왕이 부리는 것들 (render/seafx.js · 2026-12-22 사용자: 「바닥에서 물고기 올라와서 쾅 삼키고 다시 바닷속으로 … 이런 이펙트 화려한 거」)
거대 아귀 maw · 크라켄 다리 tent · 유령선 ship · 삼지창 trident(32방향) — 보스와 같은 방법(모형 → 1:1 도트) · 물은 render/seafx.js 가 칸마다 셈해 그린다 (2026-12-24)
python3 tools/fx_sea.py [보기.png 이름]"""
import json, os, sys
from boss_deep import *
from boss_puff import ground
from multiprocessing import Pool
WA = ['#0a1830', '#12345a', '#1e5c84', '#3c94b0', '#a4e4e0']; FO = ['#4c8cb0', '#8cc4d4', '#c8ecec', '#ffffff', '#ffffff']
OUT = (8, 11, 22); a5 = lambda *k: ink(*k)
def shot(p, eyes=()):
    im, pt = L.down(*L.march(p))
    for q, dots in eyes: stamp(im, pt, set(), q, dots, True)
    return im
# ── 거대 아귀: 위로 솟아 입을 벌리고 → 다물고 → 가라앉는다 (y 높이 · op 입 벌림 · ti 기울기)
def maw(P):
    setup(150, 156, 75, 140, {'sk': ['#0c1420', '#1b2f3c', '#2f5054', '#4f7c70', '#8cb890'], 'be': ['#2c2c34', '#5a5a58', '#8c8a78', '#c0b894', '#ece4c0'], 'mo': ['#220814', '#4c1024', '#8c2038', '#c84454', '#f08c84'], 'th': ['#7c7460', '#b8ac88', '#e8dcb4', '#fffbe0', '#ffffff'], 'gl': ['#d08c20', '#ffc840', '#ffec98', '#ffffff', '#ffffff'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=.32, pitch=.36, rim=('sk', 'be'))
    y, op, ti = P['y'], P['op'], P['ti']; B = rz(ti) @ rz(pi / 2); o = V(0, y, 0); p = []; w = lambda q: o + B @ V(*q)
    bump = lambda x, y, z: np.sin(x * .9 + np.sin(z * .8) * 2) + np.sin(z * 1.1 + y * .7) > 1.25
    body = loft([(-62, 0, 0, 2.6, 2), (-50, 0, 0, 6, 5), (-36, 1, 0, 14, 12), (-18, 1, 0, 21, 19), (-4, 0, 0, 23, 21), (1, 0, 0, 20, 19)], 30)
    p.append(([(body, 'sk', lm(body, (lambda t, v, x, y, z: v < -.35, '+0', 'be'), (lambda t, v, x, y, z: bump(x, y, z), '-1', None), (lambda t, v, x, y, z: near(np.sin(x * .55 + np.abs(v) * 1.2), 1, .1) & (x < -8), '-1', None), (lambda t, v, x, y, z: (x > -1) & (op > .3), 2, 'mo'), (lambda t, v, x, y, z: (op > .3) & (x > 0) & (np.sin(np.hypot(y, z) * 1.1 - 1) > .55), 1, 'mo'), (lambda t, v, x, y, z: (op > .3) & (x > 0) & (np.hypot(y, z) < 9), 0, 'mo')))], o, B, 80))
    tail = [poly2] and (lambda q: np.maximum(poly2([(-60, 2.4), (-76, 20), (-72, 6), (-70, 0), (-72, -6), (-76, -20), (-60, -2.4)], q), np.abs(q[:, 2]) - 1.2) * .8)
    p.append(([(tail, 'sk', ink((lambda x, y, z: np.sin(np.arctan2(y, x + 56) * 26) > .4, '-1', None), (lambda x, y, z: x < -71, '+1', None)))], o, B, 90))
    for s_ in (1, -1):      # 등 · 배 지느러미: 찢긴 막
        fin = lambda q, s_=s_: np.maximum(poly2([(-34, 11 * s_), (-26, 33 * s_), (-20, 24 * s_), (-14, 35 * s_), (-9, 25 * s_), (-3, 30 * s_), (-4, 18 * s_)], q), np.abs(q[:, 2]) - 1.1) * .8; p.append(([(fin, 'sk', ink((lambda x, y, z: np.sin(x * 1.1 + y * .3) > .5, '-1', None), (lambda x, y, z: np.abs(y) > 28, '+1', None)))], o, B, 60))
    for s_, mt in ((1, 'sk'), (-1, 'be')):      # 위턱 · 아래턱: 속은 붉고 · 이빨은 길고 들쭉날쭉
        Q = B @ rz(s_ * op); dome = lambda q, s_=s_: np.maximum(ell((8, s_ * 2, 0), (25 if s_ > 0 else 27, 19, 20))(q), -(q[:, 1] * s_ + .5)); hol = ell((9, 0, 0), (20, 13, 15)); f = lambda q, d=dome, h=hol: np.maximum(d(q), -h(q))
        p.append(([(f, mt, ink((lambda x, y, z: ((x - 9) / 21) ** 2 + (y / 14) ** 2 + (z / 16) ** 2 < 1.0, 1, 'mo'), (lambda x, y, z, s_=s_: ((x - 9) / 21) ** 2 + (y / 14) ** 2 + (z / 16) ** 2 < .99, '+0', 'mo'), (lambda x, y, z: bump(x, y, z), '-1', None), (lambda x, y, z, s_=s_: near(y * s_, .5, .7) & (((x - 9) / 21) ** 2 + (z / 16) ** 2 > 1), 3, 'mo')))], o, Q, 40))
        T = []; g = np.random.RandomState(5 + s_)
        for i in range(13):
            a = -2.1 + 4.2 * i / 12; ln = (15 if i % 3 == 0 else 9) * g.uniform(.85, 1.15); b = V(9 + 23.5 * cos(a), 0, 17.5 * sin(a)); T.append((lock([b, b + V(cos(a) * 1.5 - 1, -s_ * ln * .55, sin(a) * 1.2), b + V(-2.5 * cos(a), -s_ * ln, -2 * sin(a))], 2.1, .4), 'th', ink((lambda x, y, z: near(y, 0, 1.4), '-1', None))))
        p.append((T, o, Q, 46))
    lu = [(0, 19, 6), (12, 30, 9), (30, 33 + 4 * sin(P['ph']), 10), (42, 24, 11), (45, 16, 11)]; Q = B @ rz(op * .5); p.append(([(lock(lu, 1.7, .9), 'sk'), (ell((45, 13, 11), (4.2, 4.6, 4.2)), 'gl', ink((lambda x, y, z: np.hypot(x - 45, y - 13) > 3, 1, None), (lambda x, y, z: np.hypot(x - 44, y - 14) < 2.6, 3, None)))], o, Q, 62))      # 미끼등
    E = B @ rz(op); eyes = []
    for sz in (1, -1): p.append(([(ell((4, 17.5, sz * 11), (4.6, 4.2, 4.2)), 'gl', ink((lambda x, y, z: np.hypot(x - 5.5, y - 19) < 1.6, 0, 'sk'), (lambda x, y, z: np.hypot(x - 5.5, y - 19) > 3.4, 0, None)))], o, E, 26))
    return shot(ground(p))
MAW = [dict(y=y, op=op, ti=ti, ph=i * .8) for i, (y, op, ti) in enumerate(((-30, .95, 0), (-15, 1.06, 0), (3, 1.13, 0), (21, 1.12, .02), (37, 1.0, .04), (47, .74, .06), (52, .3, .06), (50, .0, .05), (46, .07, .1), (49, .0, .04), (42, .03, .18), (28, .05, .31), (12, .08, .4), (-5, .1, .46), (-24, .1, .5)))]      # 0~5 솟으며 벌린다 · 7 덥석 · 8 · 9 씹는다 · 10~14 잠긴다
# ── 크라켄 촉수: 솟아 휘청이다 옆으로 내려친다
def tent(P):
    setup(156, 116, 46, 102, {'sk': ['#200c28', '#461a44', '#7a2c58', '#b04c6c', '#e48c90'], 'su': ['#7c4058', '#b87080', '#e8a8a0', '#fcd8c4', '#ffffff'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=0, pitch=.14, rim=('sk',)); pts = [(*q, 0) for q in P['q']]; n = len(pts)
    rows = [(x, y, z, 9.5 * (1 - i / (n - 1)) ** .8 + 1.4, 9 * (1 - i / (n - 1)) ** .8 + 1.4) for i, (x, y, z) in enumerate(pts)]; b = loft(rows, 40); sd = P.get('sd', -1)
    p = [([(b, 'sk', lm(b, (lambda t, v, x, y, z: v * sd > .42, '+1', 'su'), (lambda t, v, x, y, z: (v * sd > .50) & (np.sin(t * 60) > .1), 0, 'sk'), (lambda t, v, x, y, z: (v * sd < .1) & (np.sin(t * 22 + np.sin(z)) > .7), '-1', None), (lambda t, v, x, y, z: near(v * sd, -.3, .1) & (np.sin(t * 30) > .3), '+1', None)))], O0, G0, 120)]
    return shot(ground(p))
_K = dict(h=[(0, -26), (0, -20), (0, -14), (1, -9), (2, -5), (3, -2), (5, 1)], a=[(0, -16), (-1, 4), (-2, 18), (-1, 30), (3, 40), (9, 44), (13, 40)], b=[(0, -10), (-4, 14), (-10, 34), (-14, 54), (-9, 71), (4, 78), (15, 71)], b2=[(0, -10), (-2, 14), (-5, 35), (-5, 56), (3, 71), (16, 74), (24, 65)],
    c=[(0, -10), (-7, 12), (-20, 30), (-31, 50), (-31, 70), (-18, 82), (-4, 80)], d=[(0, -10), (0, 14), (4, 38), (18, 60), (42, 66), (64, 56), (80, 40)], e=[(0, -10), (4, 9), (18, 19), (38, 14), (60, 6), (82, 4), (100, 7)], e2=[(0, -12), (4, 8), (18, 15), (38, 9), (60, 5), (82, 5), (99, 14)], f=[(0, -10), (3, 12), (12, 30), (30, 36), (50, 28), (66, 14), (78, 6)])
_mx = lambda a, b, u: [tuple(p + (q - p) * u for p, q in zip(A, B)) for A, B in zip(_K[a] if isinstance(a, str) else a, _K[b] if isinstance(b, str) else b)]
_es = lambda u: u * u * (3 - 2 * u)
TENT = [dict(q=q) for q in [_mx('h', 'a', _es(i / 3)) for i in range(3)] + [_mx('a', 'b', _es(i / 3)) for i in range(3)]      # 0~5 솟는다
    + [_mx('b', 'b2', .5 - .5 * cos(i / 6 * TAU)) for i in range(6)]      # 6~11 휘청인다
    + [_mx('b', 'c', _es((i + 1) / 4)) for i in range(4)]      # 12~15 뒤로 젖힌다
    + [_mx('c', 'd', .55), _mx('c', 'd', 1), _mx('d', 'e', .6), _mx('d', 'e', 1)]      # 16~19 내려친다
    + [_mx('e', 'e2', .5), _mx('e', 'e2', 1)]      # 20~21 땅에 붙어 꿈틀
    + [_mx('e', 'f', .5), _mx('e', 'f', 1), _mx('f', 'b', .4), _mx('f', 'b', .75)]      # 22~25 도로 일어난다
    + [_mx('b', 'a', _es(i / 3)) for i in (1, 2, 3)] + [_mx('a', 'h', .5)]]      # 26~29 잠긴다
# ── 유령선: 부서진 뱃머리 · 찢긴 돛 · 푸른 등불
def ship(P):
    setup(236, 176, 112, 156, {'wd': ['#101c20', '#20383a', '#386058', '#5c8c74', '#98c49c'], 'dk': ['#080e14', '#101c22', '#1c3034', '#2c4a48', '#44685c'], 'sa': ['#1c343c', '#386468', '#649894', '#a0ccb8', '#e0f8e0'], 'gl': ['#1c8c88', '#3cdcb8', '#a8ffe0', '#ffffff', '#ffffff'], 'br': ['#33201c', '#64402a', '#9c6c36', '#d0a04c', '#f6dc8c'], 'wa': WA, 'fo': FO}, outline=(6, 12, 18), yaw=.42, pitch=.12, rim=('wd', 'sa'), z=1.0)
    ph = P['ph']; o = V(0, 4 + 2 * sin(ph), 0); B = rz(.05 * sin(ph + .6)); p = []; H = [(-78, 44), (-76, 20), (-62, 0), (-40, -14), (30, -14), (62, 0), (84, 26), (92, 36), (66, 31), (40, 24), (-36, 24), (-46, 40)]
    hw = lambda x: 20 * np.sqrt(np.clip(1 - np.clip((x - 20) / 74, 0, 1) ** 2, .003, 1)); pl = lambda q: np.maximum(poly2(H, q), (np.abs(q[:, 2]) - hw(q[:, 0]) * (.62 + .38 * np.clip((q[:, 1] + 14) / 36, 0, 1))) * .7) * .8
    hole = lambda q: np.minimum(np.hypot(q[:, 0] - 6, (q[:, 1] - 4) * 1.2) - 8 - 1.6 * np.sin(np.arctan2(q[:, 1] - 4, q[:, 0] - 6) * 5), np.hypot(q[:, 0] + 44, q[:, 1] - 10) - 5)
    hull = lambda q: np.maximum(pl(q), -np.maximum(hole(q), 6 - q[:, 2]))
    p.append(([(hull, 'wd', ink((lambda x, y, z: near((y + x * x * .0016) % 5.4, .5, .5), '-1', None), (lambda x, y, z: near((x + np.floor((y + x * x * .0016) / 5.4) * 11) % 26, 1, .6), '-1', None), (lambda x, y, z: hole(np.stack([x, y, z], 1)) < 1.4, 0, None), (lambda x, y, z: near(y - .0030 * np.clip(x - 30, 0, 99) ** 2, 21, 1.4), '+0', 'br'), (lambda x, y, z: near(y, 12, 2.2) & near((x + 6) % 18, 9, 2.4) & (np.abs(x) < 56), 1, 'gl'), (lambda x, y, z: (y < -5) & (np.sin(x * .5) + np.sin(x * 1.3 + y) > .4), '-1', None))), (box((6, 4, 2), (9, 9, 4), 1), 'dk', a5((al, 0, None)))], o, B, 104))
    p.append(([(lock([(84, 27, 0), (108, 40, 0), (118, 46, 0)], 2.4, .8), 'wd'), (lock([(80, 14, 0), (92, 20, 0), (97, 30, 0), (93, 37, 0)], 5.5, 2.4), 'br', ink((lambda x, y, z: np.sin(y * 1.2) > .5, '-1', None)))], o, B, 126))      # 뱃머리 장대 · 뿔 조각상
    for x, h, lean in ((30, 96, .05), (-18, 112, -.06), (-58, 84, -.12)):
        T = V(x + lean * h, h, 0); p.append(([(cap((x, 16, 0), T, 2.6, 1.6), 'wd', ink((lambda x_, y, z: np.sin(y * .7) > .8, '-1', None))), (cap(T + V(-2, -10, -17), T + V(-2, -10, 17), 1.3, 1.3), 'wd'), (cap(T + V(-2, -46, -21), T + V(-2, -46, 21), 1.4, 1.4), 'wd')], o, B, 124))
        rows = []
        for j in range(6):
            v = j / 5; rows.append([T + V(3 + 11 * sin(pi * v) * (1 + .2 * sin(ph + x)), -11 - 34 * v - (4.5 * ((i * 7 + j) % 3) if j == 5 else 0), (i / 6 * 2 - 1) * (16 + 4 * v)) for i in range(7)])
        rip = lambda x_, y, z, x0=x: (np.sin(z * .55 + x0) + np.sin(y * .33 + z * .2 + x0 * .7)) > 1.45
        f0 = cloth(rows, .8); p.append(([(lambda q, f0=f0, rip=rip: np.maximum(f0(q), np.where(rip(q[:, 0], q[:, 1], q[:, 2]), 1.2, -9)), 'sa', ink((lambda x_, y, z: near(np.sin(z * .8 + np.sin(y * .2)), 1, .3), '-1', None), (lambda x_, y, z, T=T: y < T[1] - 38, '-1', None)))], o, B, 124))
    for q_ in ((-80, 50, 0), (72, 36, 8)): p.append(([(box(q_, (2.6, 3.6, 2.6), .6), 'gl', ink((lambda x, y, z: near(np.abs(z - q_[2]), 2.4, .6), 1, 'br'), (al, '+1', None))), (cone(V(*q_) + V(0, 3, 0), V(*q_) + V(0, 7, 0), 3, .4), 'br')], o, B, 100))
    for i, (x, s_) in enumerate(((84, 1.7), (66, 1.2), (44, .95), (18, .8), (-10, .85), (-38, .9), (-64, 1.0))): d = 1; s2 = s_ * (1 + .15 * sin(ph + i)); p.append(([(lock([(x, 0, 16), (x + 5 * s2, 6 * s2, 20), (x + 1 * s2, 13 * s2, 21), (x - 8 * s2, 14 * s2, 21)], 4.6 * s2, .8), 'fo', ink((lambda x_, y, z, s2=s2: y < 7 * s2, 2, 'wa'), (lambda x_, y, z, s2=s2: (y < 11 * s2) & (np.sin(x_ + y) > .2), 1, None)))], O0, G0, 110))
    return shot(ground(p))
SHIP = [dict(ph=i * TAU / 8) for i in range(8)]
def trident(P):
    setup(84, 84, 42, 42, {'br': ['#33201c', '#64402a', '#9c6c36', '#d0a04c', '#f6dc8c'], 'gl': ['#1c8cb0', '#4cd4e8', '#b4fcff', '#ffffff', '#ffffff']}, outline=OUT, yaw=0, pitch=0, rim=('br',), z=.8); a = P['i'] / 32 * TAU
    tr = [(cap((0, -31, 0), (0, 26, 0), 1.3, 1.3), 'br', ink((lambda x, y, z: np.sin(y * .8) > .8, '-2', None))), (cap((-5.8, 27, 0), (5.8, 27, 0), 1.7, 1.7), 'br'), (gem((0, 23.4, 0), 3.0, 3.6), 'br', ink((lambda x, y, z: np.hypot(x, y - 23.4) < 1.5, 2, 'gl')))]
    for x in (-6.2, 0, 6.2): tr += [(lock([(x, 27, 0), (x * 1.18, 33, 0), (x * 1.0, 40 + (4 if not x else 0), 0)], 2.0, .4), 'br', ink((lambda x_, y, z: y > 31, 2, 'gl'), (lambda x_, y, z: y > 35, 3, 'gl')))]
    Q = rz(-(pi / 2 + a)); Q = np.array([[cos(a), sin(a), 0], [-sin(a), cos(a), 0], [0, 0, 1]]) @ rz(-pi / 2) ; c = Q @ V(0, 6, 0); p = [(tr, -c, Q, 52)]; return shot(p)      # i/32 바퀴 = 화면에서 시계 방향 (canvas 각도)
TRI = [dict(i=i) for i in range(32)]

SETS = dict(maw=(maw, MAW), tent=(tent, TENT), ship=(ship, SHIP), trident=(trident, TRI))
def one(a): f, P = SETS[a[0]]; return f(P[a[1]])
def run(SETS_, file, pre):
    """이름마다 한 줄짜리 시트 (그림 이름은 <pre>_<이름>)"""
    global SETS; SETS = SETS_; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(SETS); J = [(k, i) for k in names for i in range(len(SETS[k][1]))]
    with Pool(4) as pool: im = dict(zip(J, pool.map(one, J, chunksize=1)))
    if len(sys.argv) > 1:
        R = []
        for k in names:
            I = [Image.fromarray(im[k, i]) for i in range(len(SETS[k][1]))]; w, h = I[0].size; s = Image.new('RGBA', (w * len(I), h), (104, 112, 132, 255)); [s.alpha_composite(q, (i * w, 0)) for i, q in enumerate(I)]; R.append(s)
            for i, q in enumerate(I):
                b = q.getbbox()
                if b and (b[0] == 0 or b[1] == 0 or b[2] == w or b[3] == h): print('칸 끝', k, i, b)
        O = Image.new('RGB', (max(s.width for s in R), sum(s.height + 2 for s in R))); y = 0
        for s in R: O.paste(s, (0, y)); y += s.height + 2
        O.resize((O.width * 2, O.height * 2), 0).save(sys.argv[1]); return
    meta = {}
    for k in names:
        I = [im[k, i] for i in range(len(SETS[k][1]))]; h, w = I[0].shape[:2]; s = Image.fromarray(np.concatenate(I, 1)); s.save(os.path.join(HERE, '..', 'public', 'assets', 'custom', f'{file}_{k}.png'), optimize=True); meta[f'{pre}_{k}'] = {'img': f'{file}_{k}.png', 'w': w, 'h': h, 'anims': {'idle': {'row': 0, 'n': len(I)}}}
    json.dump(meta, open(os.path.join(HERE, 'sprites', f'{file}.json'), 'w')); import sprites; sprites.build_manifest(); print(list(meta))
if __name__ == '__main__': run(SETS, 'fxsea', 'fx')
