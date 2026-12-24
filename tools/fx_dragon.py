"""해룡이 부리는 것들 (render/seadragonfx.js): 여의주 orb · 헤엄치는 머리 hd — 몸통은 게임이 머리가 지나온 길을 따라 그린다 (render/serpent.js)
python3 tools/fx_dragon.py [보기.png 이름]"""
from fx_sea import *
from boss_dragon import PAL
OUTD = (8, 9, 20)
def orb(P):
    setup(44, 44, 22, 38, {'gl': ['#1c6cb0', '#3cb0e8', '#9cecff', '#e8ffff', '#ffffff'], 'fn': PAL['fn'], 'co': PAL['co']}, outline=OUTD, yaw=0, pitch=0, rim=('gl',), z=1.0); t = P['t']; p = [([(ell((0, 15, 0), (8, 8, 8)), 'gl', ink((lambda x, y, z: np.sin(np.arctan2(y - 15, x) * 2 + np.hypot(x, y - 15) * .9 - t) > .5, '+1', None), (lambda x, y, z: np.hypot(x + 3, y - 18) < 2, 4, None)))], O0, G0, 20)]
    p.append(([(lock([(cos(a) * 9, 15 + sin(a) * 9, 0), (cos(a + .5) * 13, 15 + sin(a + .5) * 13, 0), (cos(a + 1.1) * 15.5, 15 + sin(a + 1.1) * 15.5, 0)], 2.4, .3), 'fn', ink((lambda x, y, z: np.hypot(x, y - 15) > 12.4, '+1', None))) for a in [t + i * TAU / 4 for i in range(4)]], V(0, 0, -3), G0, 30)); return shot(p)
ORB = [dict(t=i * TAU / 16) for i in range(4)]
# ── 헤엄치는 머리 (몸은 게임이 지나온 길을 따라 이어 그린다 · render/serpent.js): 16방향 × 머리 숙임 다섯 (내리꽂기 -2 … 솟구치기 2)
HPIT = (-1.15, -.55, 0., .55, 1.15)
def head3(H, HB, t, jo, K):      # 사방에서 봐도 입체인 머리: 뿔 둘 · 수염 둘 · 목을 빙 두른 갈기
    p = []; add = lambda S_, pos=(0, 0, 0), rot=G0, rad=34: p.append((S_, V(*pos), rot, rad)); Z2 = (1, -1)
    SK = loft([(-6, .6, 0, 5.4, 5.6), (-1, 2.6, 0, 6.8, 7.0), (4, 3.2, 0, 6.4, 6.8), (9, 2.4, 0, 4.6, 5.6), (14, 2.0, 0, 3.9, 5.0), (19, 2.6, 0, 3.9, 4.8), (22, 2.2, 0, 2.4, 3.4)], 24); up = lambda q: np.maximum(SK(q), .5 - 7 * np.clip((6.5 - q[:, 0]) / 3, 0, 1) - q[:, 1])
    for z in Z2:
        gk = [(lambda x, y, z_: y > 13, 3, None), (lambda x, y, z_: near(np.sin(x * 1.4 + y * 1.1), 1, .1), '-1', None)]; add([(lock([(0, 6.4, 3.2 * z), (-4.4, 10.4, 5.2 * z), (-6.4, 14.4, 6.6 * z), (-12.6, 18.4, 8.4 * z)], 2.0, .6), 'co', ink(*gk)), (lock([(-5, 11.4, 5.6 * z), (-10.4, 11.8, 7.4 * z), (-13.4, 10.6, 8 * z)], 1.4, .5), 'co', ink(*gk)), (lock([(-6.4, 14.4, 6.6 * z), (-3.6, 18.2, 7.2 * z), (-4.4, 21, 7.6 * z)], 1.3, .5), 'co', ink(*gk))])
        add([(lock([(18.6, 2.2, 4.4 * z), (21.6, .8, 9 * z), (14, -1.4, 13 * z), (3, -.4 + 1.6 * sin(t + z), 14.6 * z), (-8, 2 + 2.4 * sin(t + z + .8), 13 * z)], 1.0, .5), 'co', ink((al, 3, None)))], rad=54)
        add([(lock([(1.4, 7.6, 5.0 * z), (6, 7.4, 5.6 * z), (10.6, 5.6, 4.6 * z)], 1.7, .8), 'fn', ink((lambda x, y, z_: x > 8, '+1', None))), (ell((20.2, 5.0, 2.7 * z), (2.4, 2.0, 1.9)), 'sk', ink((lambda x, y, z_, z=z: np.hypot(x - 21.4, y - 5.4) < 1.0, 0, None)))])
        add([(cone((17.4, .8, 3.7 * z), (17.8, -3.4, 4.0 * z), 1.15, .25), 'co', ink((al, 4, None))), (cone((12.4, .8, 4.3 * z), (12.6, -1.9, 4.5 * z), 1.05, .25), 'co', ink((al, 4, None)))])
    n = 11; add([(lock([(-3.4, 1 + cos(f) * 5.4, sin(f) * 5.6), (-9 - i % 2, 1 + cos(f) * 9.6, sin(f) * 9.8), (-15 - (i % 2) * 3, 1 + cos(f) * 10.4 + sin(t + i) * .8, sin(f) * 10.6), (-19.5 - (i % 3) * 2, 1 + cos(f) * 8.6 + sin(t + i - .7) * 1.6, sin(f) * 9)], 3.3, .3), 'fn', ink((lambda x, y, z, i=i: near(np.sin(x * .7 + y * 1.3 + i), 1, .25), '-1', None), (lambda x, y, z: x > -4.6, '-1', None))) for i in range(n) for f in (i / n * TAU + .15,)], rad=40)
    J = rz(.10 - jo * .6); JW = loft([(-1, -.6, 0, 3.2, 5.0), (6, -1.9, 0, 2.6, 4.9), (13, -1.7, 0, 2.1, 4.2), (18.4, -.9, 0, 1.3, 2.8)], 18); add([(JW, 'bl', ink((lambda x, y, z: near(np.sin(x * 1.1), 1, .12), '-1', None))), *[(cone((x, .2, 3.4 * z), (x + .5, 3.2, 3.5 * z), 1.0, .25), 'co', ink((al, 4, None))) for z in Z2 for x in (15.4,)]], (1.5, -2.2, 0), J, 30)
    if jo > .25: add([(ell((8, -1.6 - jo * 1.6, 0), (7.4, 1.4 + jo * 2.2, 3.8)), 'mo', ink((lambda x, y, z: x < 6, 2, None)))])
    add([(up, 'sk', ink((lambda x, y, z: (y < 1.9) & (x > 7), 2, 'bl'), (lambda x, y, z: near(y - 2.1, 0, .5) & (x > 7), 0, None), (lambda x, y, z: (np.abs(z) < 1.3) & (y > 4) & (x < 15), 3, None), (lambda x, y, z: (np.hypot((x - 5.8) * .8, y - 4.4) < 2.1) & (np.abs(z) > 3), 0, None), (lambda x, y, z: (np.sin(x * 1.9) * np.cos(z * 1.7) > .55) & (y > 4) & (np.abs(z) > 1.6), '-1', None)))])
    return [(S_, H + HB @ pos, HB @ rot, rad) for S_, pos, rot, rad in grow(p, K)]
def hd(P):
    setup(80, 80, 40, 42, PAL, outline=OUTD, yaw=0, pitch=.62, rim=('sk', 'fn'), z=.80); K = 1.0; HB = ry(-P['a']) @ rz(P['p']); H = HB @ V(0, -1, 0); E = []
    for s in (1, -1):
        if (L.VIEW @ HB @ V(.35, .3, s))[2] > .22: E.append((H + HB @ V(6 * K, 4.7 * K, 6.4 * s * K), [(0, 0, '#ffffff'), (1 if cos(P['a']) >= 0 else -1, 0, '#3cd0d0'), (0, -1, '#08101c'), (1 if cos(P['a']) >= 0 else -1, -1, '#08101c')]))
    return shot(head3(H, HB, P['t'], P['jo'], K), E)
HD = [dict(a=i / 16 * TAU, p=q, t=i * .7, jo=o) for q, o in zip(HPIT, (.2, .3, .35, .95, 1.25)) for i in range(16)]
SETD = dict(orb=(orb, ORB), hd=(hd, HD))
if __name__ == '__main__': run(SETD, 'fxdrg', 'fd')
