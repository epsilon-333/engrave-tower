"""바다의 왕이 부리는 것들 (render/seafx.js · 2026-12-22 사용자: 「바닥에서 물고기 올라와서 쾅 삼키고 다시 바닷속으로 … 이런 이펙트 화려한 거」)
거대 아귀 maw · 상어 shark/fin · 물의 말 horse · 크라켄 촉수 tent · 유령선 ship · 진주조개 clam · 날치 fly · 삼지창 trident(16방향) — 보스와 같은 방법(모형 → 1:1 도트)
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
MAW = [dict(y=y, op=op, ti=ti, ph=i) for i, (y, op, ti) in enumerate(((-30, .95, 0), (-8, 1.12, 0), (22, 1.05, .04), (46, .8, .06), (50, .02, .05), (47, .0, .12), (30, .05, .3), (4, .1, .42), (-22, .1, .5)))]
MAW[-1]['y'] = -30
# ── 상어: 물 밖으로 튀어 물고 → 잠긴다
def shark(P):
    setup(92, 72, 44, 58, {'sk': ['#141c30', '#2a3c58', '#48647e', '#7494a4', '#b0ccd0'], 'be': ['#5c6c78', '#94a4a8', '#c4d0cc', '#e8f0e8', '#ffffff'], 'mo': ['#3c0c18', '#7c1c2c', '#b83c44', '#e8747c', '#ffb0a8'], 'th': ['#b8c0b8', '#e8ece4', '#ffffff', '#ffffff', '#ffffff'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=.28, pitch=.14, rim=('sk',), z=.9)
    o = V(P['x'], P['y'], 0); B = rz(P['a']); w = P['w']; p = []
    b = loft([(-34, w * 6, 0, 1.4, 1.2), (-26, w * 3, 0, 3.2, 2.6), (-14, 0, 0, 7, 5.6), (0, 0, 0, 9, 7.2), (12, .6, 0, 7.6, 6.4), (22, 2.6, 0, 4.4, 4.4), (29, 4.2, 0, 1.4, 1.8)], 26)
    f = lambda q: np.maximum(b(q), -poly2([(8, -3), (24, -.2 + 1), (31, -8), (20, -16), (9, -12)], q) if P['op'] > .3 else b(q))
    p.append(([(f, 'sk', lm(b, (lambda t, v, x, y, z: v < -.22 + .1 * np.sin(x * .7), '+1', 'be'), (lambda t, v, x, y, z: near(x % 2.6, 1.3, .45) & (x > 1) & (x < 9) & (np.abs(v) < .5), 0, None)))], o, B, 48))
    pl = lambda P_, th=1.0: (lambda q: np.maximum(poly2(P_, q), np.abs(q[:, 2]) - th) * .85)
    p.append(([(pl([(-6, 7), (-9, 20), (-1, 14), (6, 7)]), 'sk', ink((lambda x, y, z: x < -5.5 + (y - 7) * -.1, '-1', None))), (pl([(-31, w * 5), (-42, 13 + w * 8), (-37, w * 7 + 1), (-41, -9 + w * 8), (-31, w * 5 - 2)]), 'sk')], o, B, 52)); p.append(([(pl([(4, -3), (-6, -16), (-3, -4)], 1.2), 'sk', a5((al, '-1', None)))], o + B @ V(0, 0, 6), B @ rx(-.5), 26))
    if P['op'] > .3:
        J = B @ rz(-P['op'] * .55); p.append(([(loft([(5, -4, 0, 3, 4), (14, -5, 0, 2.6, 4), (21, -4.6, 0, 1.2, 2.4)], 12), 'be')], o, J, 30)); p.append(([(ell((13, -2.6, 0), (7, 3.4, 4.2)), 'mo', a5((al, 1, None)))], o, B, 24))
        T = [(cone(V(11 + i * 3, -.4 + i * .5, 4.6 - i * .5), V(12 + i * 3, -4 + i * .5, 4.4 - i * .5), 1.1, .2), 'th') for i in range(5)] + [(cone(J.T @ B @ V(10 + i * 2.8, -7.4, 4), J.T @ B @ V(10.6 + i * 2.8, -4, 4), 1.0, .2), 'th') for i in range(0)]; p.append((T, o, B, 34)); p.append(([(cone(V(9 + i * 2.8, -3.4, 3.6 - i * .3), V(9.4 + i * 2.8, .4, 3.4 - i * .3), 1.0, .2), 'th') for i in range(5)], o, J, 34))
    return shot(ground(p), [(o + B @ V(15.5, 4.4, 6), [(0, 0, '#ffdc60'), (1, 0, '#0a1020')])])
SHARK = [dict(x=-6, y=2, a=1.0, w=.2, op=0), dict(x=-3, y=16, a=.75, w=-.4, op=1), dict(x=0, y=25, a=.25, w=.3, op=1.1), dict(x=4, y=22, a=-.35, w=.6, op=.9), dict(x=8, y=8, a=-.9, w=.2, op=0), dict(x=11, y=-6, a=-1.15, w=-.3, op=0)]
def fin(P):
    setup(40, 32, 20, 26, {'sk': ['#141c30', '#2a3c58', '#48647e', '#7494a4', '#b0ccd0'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=.2, pitch=.14, rim=('sk',)); s_ = P['s']
    pl = lambda P_, th=1.0: (lambda q: np.maximum(poly2(P_, q), np.abs(q[:, 2]) - th) * .85); p = [([(pl([(-7, -3), (-9 - s_, 16), (-2, 11), (5, 4), (8, -3)]), 'sk', ink((lambda x, y, z: x < -4, '-1', None), (lambda x, y, z: near(y, 9, .8) & (x < -3), 0, None)))], O0, G0, 26), ([(ell((0, -.6, 1), (12, 1.6, 4)), 'fo', ink((lambda x, y, z: np.sin(x * 1.3 + s_ * 3) > 0, 1, None))), (ell((-13, -.8, 1), (5, 1.2, 3)), 'fo', a5((al, 1, None)))], O0, G0, 24)]; return shot(ground(p))
FIN = [dict(s=0), dict(s=1.2), dict(s=2.2), dict(s=.8)]
# ── 물의 말: 물결로 빚은 말 · 갈기와 꼬리는 거품
def horse(P):
    setup(92, 72, 44, 62, {'wa': WA, 'wb': ['#08142a', '#0e2848', '#18486c', '#2c7898', '#6cc0c8'], 'fo': FO, 'gl': ['#4cd4e8', '#b4fcff', '#ffffff', '#ffffff', '#ffffff']}, outline=OUT, yaw=.3, pitch=.12, rim=('wa',), z=.95)
    t = P['t'] * TAU; bob = 2.4 * sin(t); o = V(0, 24 + bob, 0); B = rz(.10 + .10 * cos(t)); p = []; wv = lambda x, y, z: np.sin(x * .55 - y * .5 - t * 1.0)
    st = ((lambda x, y, z: wv(x, y, z) > .72, '+1', None), (lambda x, y, z: wv(x, y, z) < -.6, '-1', None))
    b = loft([(-34, -10, 0, 1.6, 2), (-26, -6, 0, 5, 5), (-16, -1.4, 0, 8.4, 7.6), (-4, -1, 0, 7.6, 7), (8, 1, 0, 8.8, 7.4), (14, 7, 0, 7.2, 5.6), (19, 15, 0, 5.2, 4), (22, 21, 0, 4.0, 3.2)], 30); p.append(([(b, 'wa', ink(*st))], o, B, 48))
    h = loft([(17, 24, 0, 3.6, 3.2), (22, 25, 0, 4.4, 3.6), (28, 20.6, 0, 3.2, 2.8), (33, 16.4, 0, 2.6, 2.5), (35, 14.6, 0, 1.6, 2)], 16); p.append(([(h, 'wa', ink((lambda x, y, z: near(x, 33.6, .8) & near(y, 17.6, .8), 0, None))), (cone(V(18.5, 28, 1.6), V(17, 33.5, 2), 1.7, .3), 'wa')], o, B, 48))
    for x0, ln, k in ((9, 1, 0), (6, -1, 1.1), (-17, 1, 2.3), (-20, -1, 3.3)):
        a = t + k; u, d = V(x0, -5, ln * 3), None; kn = u + V(5.5 * cos(a) + (2 if x0 > 0 else -1), -7.5, 0); ft = kn + V(-5.5 - 5 * sin(a) if cos(a) < .3 else 4 - 3 * sin(a), -8 + 3 * max(0, cos(a)), 0); p.append(([(lock([u, kn], 3.8, 2.4), 'wa' if ln > 0 else 'wb'), (lock([kn, ft], 2.4, 1.6), 'wa' if ln > 0 else 'wb'), (ell(ft + V(.6, -.8, 0), (2.6, 1.8, 2.2)), 'fo', a5((al, 1 if ln > 0 else 0, None)))], o, B, 40))
    M_ = [lock([V(20 - i * 2.6, 27.5 - i * 3.9, 0), V(13 - i * 3.2, 30 - i * 3.6 + 1.6 * sin(t + i), 1), V(6 - i * 3.0, 27 - i * 3.6 + 2.4 * sin(t + i + 1), 1)], 2.8, .5) for i in range(5)] + [lock([V(-31, -6, 0), V(-40, -2 + 2 * sin(t), 0), V(-46, -9 + 3 * sin(t + 1), 0)], 3.4, .6), lock([V(-31, -7, 1), V(-39, -11, 1), V(-44, -17 + 2 * sin(t + 2), 1)], 2.8, .5)]
    p.append(([(f, 'fo', ink((lambda x, y, z: np.sin(x * .9 + y * 1.2) > .2, 1, None), (lambda x, y, z: np.sin(x * .9 + y * 1.2) < -.7, 0, None))) for f in M_], o, B, 56)); return shot(ground(p), [(o + B @ V(23.6, 25.6, 5), [(0, 0, '#ffffff'), (1, 0, '#b4fcff')])])
HORSE = [dict(t=i / 6) for i in range(6)]
# ── 크라켄 촉수: 솟아 휘청이다 옆으로 내려친다
def tent(P):
    setup(150, 116, 40, 102, {'sk': ['#200c28', '#461a44', '#7a2c58', '#b04c6c', '#e48c90'], 'su': ['#7c4058', '#b87080', '#e8a8a0', '#fcd8c4', '#ffffff'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=0, pitch=.14, rim=('sk',)); pts = [(*q, 0) for q in P['q']]; n = len(pts)
    rows = [(x, y, z, 9.5 * (1 - i / (n - 1)) ** .8 + 1.4, 9 * (1 - i / (n - 1)) ** .8 + 1.4) for i, (x, y, z) in enumerate(pts)]; b = loft(rows, 40); sd = P.get('sd', -1)
    p = [([(b, 'sk', lm(b, (lambda t, v, x, y, z: v * sd > .42, '+1', 'su'), (lambda t, v, x, y, z: (v * sd > .50) & (np.sin(t * 60) > .1), 0, 'sk'), (lambda t, v, x, y, z: (v * sd < .1) & (np.sin(t * 22 + np.sin(z)) > .7), '-1', None), (lambda t, v, x, y, z: near(v * sd, -.3, .1) & (np.sin(t * 30) > .3), '+1', None)))], O0, G0, 120)]
    p.append(([(lock([(-13, 0, 3), (-10, 5, 6), (-15, 9, 6)], 3.4, .6), 'fo', a5((lambda x, y, z: y < 4, 0, None))), (lock([(12, 0, 4), (10, 4, 7), (15, 8, 7)], 3.4, .6), 'fo', a5((lambda x, y, z: y < 4, 0, None))), (ell((0, 0, 8), (12, 3, 5)), 'fo', a5((lambda x, y, z: y < 1.4, 1, None)))], O0, G0, 28)); return shot(ground(p))
TENT = [dict(q=[(0, -20), (0, -4), (1, 8), (3, 16), (7, 20)]), dict(q=[(0, -14), (-1, 12), (-2, 30), (2, 44), (10, 48), (14, 42)]), dict(q=[(0, -10), (-4, 18), (-12, 42), (-14, 64), (-4, 78), (10, 78), (15, 69)]), dict(q=[(0, -10), (-6, 18), (-18, 40), (-26, 62), (-22, 80), (-8, 86), (2, 78)]),
    dict(q=[(0, -10), (2, 16), (10, 40), (28, 58), (50, 60), (70, 48), (84, 30)], sd=-1), dict(q=[(0, -10), (4, 10), (18, 20), (38, 14), (60, 6), (82, 4), (100, 7)], sd=-1), dict(q=[(0, -12), (4, 8), (18, 15), (38, 9), (60, 5), (82, 5), (99, 14)], sd=-1), dict(q=[(0, -20), (2, 6), (10, 14), (24, 10), (38, 2), (52, -6), (60, -14)], sd=-1)]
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
SHIP = [dict(ph=i * TAU / 4) for i in range(4)]
# ── 진주조개: 다물고 → 벌리고 → 쏜다
def clam(P):
    setup(56, 48, 28, 40, {'sh': ['#2c2440', '#54406c', '#8c6c98', '#c8a4bc', '#f4dce0'], 'in': ['#7c3c5c', '#bc6c80', '#eca8a4', '#fcd8c8', '#ffffff'], 'pe': ['#8c9cc0', '#c0d0e4', '#ecf4fc', '#ffffff', '#ffffff'], 'wa': WA, 'fo': FO}, outline=OUT, yaw=.35, pitch=.24, rim=('sh',)); op = P['op']; p = []; rib = lambda x, y, z: np.sin(np.arctan2(x, z + 11) * 17)
    up = lambda s_: (lambda q: np.maximum(np.maximum(ell((0, 0, 0), (17 + .9, 9.5, 14))(q), -(q[:, 1] * s_ + .3)), -ell((0, 0, 0), (14.5, 7, 11.5))(q)))
    for s_, a in ((-1, 0), (1, -op)): p.append(([(up(s_), 'sh', ink((lambda x, y, z: rib(x, y, z) < -.4, '-1', None), (lambda x, y, z: rib(x, y, z) > .8, '+1', None), (lambda x, y, z: (x / 14.7) ** 2 + (y / 7.2) ** 2 + (z / 11.7) ** 2 < 1, 1, 'in')))], V(0, 8.5, -10) + rx(a) @ V(0, 0, 10), rx(a), 24))
    p.append(([(ell((0, 5.6, 0), (12, 3, 9)), 'in', ink((lambda x, y, z: np.sin(x * 1.2) > .4, '-1', None)))], O0, G0, 18))
    if P['pe']: p.append(([(ell((0, 10.4, 1), (4.6, 4.6, 4.6)), 'pe', a5((lambda x, y, z: np.hypot(x + 1.4, y - 12) < 1.6, 3, None)))], O0, G0, 18))
    p.append(([(ell((-16, .6, 6), (4, 2, 3)), 'fo', a5((al, 1, None))), (ell((15, .6, 7), (5, 2, 3)), 'fo', a5((al, 1, None)))], O0, G0, 26)); return shot(ground(p))
CLAM = [dict(op=.02, pe=0), dict(op=.45, pe=1), dict(op=1.0, pe=1), dict(op=1.15, pe=0), dict(op=.5, pe=0)]
def fly(P):
    setup(34, 26, 17, 14, {'sk': ['#16305c', '#2c60a0', '#58a0d0', '#a4dcec', '#ffffff'], 'wi': ['#5ca8c8', '#98d8e4', '#d4f8f4', '#ffffff', '#ffffff']}, outline=OUT, yaw=.2, pitch=.2, rim=('sk',)); w = P['w']; b = loft([(-10, 0, 0, .9, .8), (-5, 0, 0, 2.4, 2), (3, 0, 0, 3.2, 2.6), (9, .4, 0, 1.2, 1.2)], 14)
    p = [([(b, 'sk', lm(b, (lambda t, v, x, y, z: v < -.3, 4, None))), (lambda q: np.maximum(poly2([(-9, 0), (-14, 5), (-12, 0), (-14, -5)], q), np.abs(q[:, 2]) - .8), 'sk')], O0, G0, 18)]
    for s_ in (1, -1): p.append(([(sheet_([(V(4, 1, s_ * 1.5), V(-3, 1 + 9 * w, s_ * 9), V(-6, .5 + 3 * w, s_ * 6))], .55), 'wi', ink((lambda x, y, z: np.sin(x * 2) > .4, '-1', None)))], O0, G0, 18))
    return shot(p, [(V(6, 1, 3), [(0, 0, '#0a1020')])])
FLY = [dict(w=w) for w in (.9, .3, -.3, .3)]
def trident(P):
    setup(84, 84, 42, 42, {'br': ['#33201c', '#64402a', '#9c6c36', '#d0a04c', '#f6dc8c'], 'gl': ['#1c8cb0', '#4cd4e8', '#b4fcff', '#ffffff', '#ffffff']}, outline=OUT, yaw=0, pitch=0, rim=('br',), z=.8); a = P['i'] / 16 * TAU
    tr = [(cap((0, -31, 0), (0, 26, 0), 1.3, 1.3), 'br', ink((lambda x, y, z: np.sin(y * .8) > .8, '-2', None))), (cap((-5.8, 27, 0), (5.8, 27, 0), 1.7, 1.7), 'br'), (gem((0, 23.4, 0), 3.0, 3.6), 'br', ink((lambda x, y, z: np.hypot(x, y - 23.4) < 1.5, 2, 'gl')))]
    for x in (-6.2, 0, 6.2): tr += [(lock([(x, 27, 0), (x * 1.18, 33, 0), (x * 1.0, 40 + (4 if not x else 0), 0)], 2.0, .4), 'br', ink((lambda x_, y, z: y > 31, 2, 'gl'), (lambda x_, y, z: y > 35, 3, 'gl')))]
    Q = rz(-(pi / 2 + a)); Q = np.array([[cos(a), sin(a), 0], [-sin(a), cos(a), 0], [0, 0, 1]]) @ rz(-pi / 2) ; c = Q @ V(0, 6, 0); p = [(tr, -c, Q, 52)]; return shot(p)      # i/16 바퀴 = 화면에서 시계 방향 (canvas 각도)
TRI = [dict(i=i) for i in range(16)]

# ── 물 자체: 해일 조각 curl · 물줄기 jet · 큰 물기둥 spout · 물보라 왕관 crown
WP = {'wa': WA, 'fo': FO}
def curl(P):
    setup(84, 68, 38, 58, WP, outline=WA[1], yaw=0, pitch=.42, rim=('wa',)); t = P['t']; b = sin(t); p = []; K = [(-32, 0), (-24, 9 + b), (-15, 21 + b), (-6, 33 + b), (5, 40 + b), (16, 39 + b), (24, 32 + b), (25, 25 + b), (19, 28 + b), (12, 27 + b), (7, 19), (7, 8), (12, 0)]
    f = lambda q: np.maximum(poly2(K, q), np.abs(q[:, 2]) - 9) * .8; st = lambda x, y, z: np.sin((x * .35 - y * .42) + np.sin(z * .4) * .5 + t * 2)
    p.append(([(f, 'wa', ink((lambda x, y, z: st(x, y, z) > .72, '+1', None), (lambda x, y, z: st(x, y, z) < -.5, '-1', None), (lambda x, y, z: (x > 5) & (y < 28 + b) & (x < 22), 1, None), (lambda x, y, z: (y > 34 + b + np.sin(x * .9 + z * .6 + t) * 2) & (x > -6), 2, 'fo'), (lambda x, y, z: (x > 19) & (y > 22), 3, 'fo'), (lambda x, y, z: y < 2.4 + np.sin(x * .8 + t) * 1.2, 1, 'fo')))], O0, G0, 60))
    g = np.random.RandomState(int(t * 10)); p.append(([(ell((26 + g.uniform(-3, 5), 22 - i * 5 + g.uniform(-2, 2), g.uniform(-8, 8)), (1.6, 1.8, 1.6)), 'fo', ink((al, 3, None))) for i in range(4)] + [(ell((14 + i * 4, 1, g.uniform(-6, 8)), (3, 1.8, 3)), 'fo', ink((al, 2, None))) for i in range(3)], O0, G0, 60)); return shot(ground(p))
CURL = [dict(t=i * TAU / 4) for i in range(4)]
def jet(P):
    setup(56, 96, 28, 86, WP, outline=OUT, yaw=.3, pitch=.2, rim=('wa',)); h, w, fo, k = P['h'], P['w'], P['f'], P['k']; p = []; tw = lambda x, y, z: np.sin(np.arctan2(x, z) * 2 + y * .22 + k * 1.4)
    if h > 2:
        f = lambda q: (np.hypot(q[:, 0], q[:, 2]) - np.interp(q[:, 1], [0, h * .3, h * .8, h], [w * 1.5, w, w * .8, w * .5]) - tw(q[:, 0], q[:, 1], q[:, 2]) * 1.0) * .7; f2 = lambda q: np.maximum(f(q), np.maximum(-q[:, 1], q[:, 1] - h))
        p.append(([(f2, 'wa', ink((lambda x, y, z: tw(x, y, z) > .55, '+1', None), (lambda x, y, z: tw(x, y, z) > .9, 2, 'fo'), (lambda x, y, z: tw(x, y, z) < -.6, '-1', None)))], O0, G0, h + 14))
        p.append(([(lock([(0, h - 4, 0), (sx * 5, h + 4 * fo, cz * 3), (sx * (9 + 4 * fo), h - 3 * fo, cz * 5), (sx * (11 + 5 * fo), h - 12 * fo, cz * 6)], 3.8, .8), 'fo', ink((lambda x, y, z: y < h - 2, 1, None))) for sx, cz in ((-1, .6), (1, .8), (-.4, 1.4), (.5, -.8))] + [(ell((0, h + 1, 0), (5, 4, 5)), 'fo', ink((al, 3, None)))], O0, G0, h + 30))
    g = np.random.RandomState(P['k'] + 3); R_ = P['s']; p.append(([(lock([(cos(a) * R_ * .5, 0, sin(a) * R_ * .5), (cos(a) * R_ * .9, 5 * P['c'], sin(a) * R_ * .9), (cos(a) * R_ * 1.25, 6.5 * P['c'], sin(a) * R_ * 1.25)], 2.6, .6), 'fo', ink((lambda x, y, z: y < 2.2, 0, None))) for a in [i / 9 * TAU + g.uniform(0, .4) for i in range(9)]], O0, G0, 34))
    if P.get('d'): p.append(([(ell((g.uniform(-15, 15), g.uniform(8, P['d']), g.uniform(-8, 8)), (1.5, 1.9, 1.5)), 'fo', ink((al, 2, None))) for i in range(9)], O0, G0, 90))
    return shot(ground(p))
JET = [dict(h=12, w=6, f=.2, k=0, s=9, c=1), dict(h=44, w=7, f=.4, k=1, s=12, c=1.4), dict(h=64, w=7, f=1.0, k=2, s=14, c=1.2), dict(h=62, w=6, f=1.6, k=3, s=16, c=.8), dict(h=40, w=5, f=1.9, k=4, s=17, c=.5, d=66), dict(h=14, w=4, f=1.4, k=5, s=17, c=.3, d=48), dict(h=0, w=3, f=1, k=6, s=17, c=.15, d=20)]
def spout(P):
    setup(150, 170, 75, 152, WP, outline=OUT, yaw=.3, pitch=.24, rim=('wa',)); h, k = P['h'], P['k']; p = []; tw = lambda x, y, z: np.sin(np.arctan2(x, z) * 3 + y * .13 + k * 1.5); prof = lambda y: np.interp(y, [0, 10, h * .45, h * .85, h], [30, 19, 13, 21, 26 + P['o']])
    f = lambda q: np.maximum((np.hypot(q[:, 0], q[:, 2]) - prof(q[:, 1]) - tw(q[:, 0], q[:, 1], q[:, 2]) * 2.2) * .55, np.maximum(-q[:, 1], (q[:, 1] - h - np.sin(np.arctan2(q[:, 0], q[:, 2]) * 7 + k) * 5) * .6))
    p.append(([(f, 'wa', ink((lambda x, y, z: tw(x, y, z) > .5, '+1', None), (lambda x, y, z: tw(x, y, z) > .86, 1, 'fo'), (lambda x, y, z: tw(x, y, z) < -.55, '-1', None), (lambda x, y, z: y > h - 7 + np.sin(np.arctan2(x, z) * 7 + k) * 5, 2, 'fo')))], O0, G0, h + 34)); g = np.random.RandomState(k + 9)
    p.append(([(lock([(cos(a) * 22, h - 8, sin(a) * 22), (cos(a) * (32 + P['o']), h + 6, sin(a) * (32 + P['o'])), (cos(a) * (42 + P['o'] * 1.6), h - 4 - P['o'], sin(a) * (42 + P['o'] * 1.6))], 5, 1), 'fo', ink((lambda x, y, z: y < h - 2, 1, None))) for a in [i / 9 * TAU + g.uniform(0, .5) for i in range(9)]], O0, G0, h + 60))
    p.append(([(lock([(cos(a) * 24, 0, sin(a) * 24), (cos(a) * 38, 13 * P['c'], sin(a) * 38), (cos(a) * 52, 14 * P['c'], sin(a) * 52)], 6.4, 1), 'fo', ink((lambda x, y, z: y < 5, 0, None))) for a in [i / 13 * TAU + g.uniform(0, .3) for i in range(13)]], O0, G0, 70)); return shot(ground(p))
SPOUT = [dict(h=46, k=0, o=-6, c=1), dict(h=92, k=1, o=0, c=1.4), dict(h=108, k=2, o=6, c=1.2), dict(h=98, k=3, o=12, c=.8), dict(h=62, k=4, o=16, c=.5), dict(h=26, k=5, o=16, c=.25)]
def crown(P):
    setup(190, 112, 95, 74, WP, outline=OUT, yaw=.2, pitch=.5, rim=('wa',)); r, h, k = P['r'], P['h'], P['k']; p = []; g = np.random.RandomState(4); n = 17; S1, S2 = [], []
    for i in range(n):
        a = i / n * TAU + g.uniform(-.1, .1); q = g.uniform(.65, 1.25) * h; d = V(cos(a), 0, sin(a)); pts = [d * r * .82, d * r + V(0, q * .5, 0), d * (r + 5 + k * 2) + V(0, q * .92, 0), d * (r + 10 + k * 3.4) + V(0, q * (1.0 - .09 * k), 0)]; S1.append((lock(pts, 6.6 - k * .7, 1.2), 'wa', ink((lambda x, y, z, q=q: y > q * .62, 2, 'fo'), (lambda x, y, z: np.sin(np.arctan2(x, z) * 24) > .3, '+1', None)))); S2.append((ell(d * (r + 14 + k * 5) + V(0, q * (1.25 - .2 * k), 0), (1.8, 2, 1.8)), 'fo', ink((al, 3, None))))
    p.append((S1, O0, G0, r + h + 40)); p.append((S2, O0, G0, r + h + 60)); p.append(([(lambda q: np.maximum(np.abs(np.hypot(q[:, 0], q[:, 2]) - r) - 4, np.abs(q[:, 1]) - 1.6) * .8, 'fo', ink((al, 1, None)))], O0, G0, r + 20)); return shot(ground(p))
CROWN = [dict(r=16, h=16, k=0), dict(r=24, h=34, k=1), dict(r=31, h=42, k=2), dict(r=37, h=38, k=3), dict(r=42, h=24, k=4), dict(r=46, h=10, k=5)]
SETS = dict(curl=(curl, CURL), jet=(jet, JET), spout=(spout, SPOUT), crown=(crown, CROWN), maw=(maw, MAW), shark=(shark, SHARK), fin=(fin, FIN), horse=(horse, HORSE), tent=(tent, TENT), ship=(ship, SHIP), clam=(clam, CLAM), fly=(fly, FLY), trident=(trident, TRI))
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
