"""달의 기사가 부리는 것들 (render/moonfx.js · 2026-12-22): 커다란 달 moon(0 온전 · 1~3 금이 벌어진다) · 달 조각 rock(여섯 모양) · 솟는 돌판 slab · 도는 도끼 axe(열둘) · 맞물리는 초승달 jaw
python3 tools/fx_moon.py [보기.png 이름,이름]"""
from fx_sea import *
import fx_sea
MO = ['#2c2c48', '#545878', '#8c94ac', '#c4ccd4', '#fbfbf0']; GL = ['#2c5cb0', '#64b4f4', '#c8f0ff', '#ffffff', '#ffffff']; GD = ['#3c2418', '#7c5428', '#bc8c3c', '#eccc70', '#fff6c8']; OU = (8, 7, 20); al = lambda x, y, z: z < 999
def moon(P):
    k = P['k']; setup(132, 132, 66, 66, {'mo': MO, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=1.0); r = 56
    CR = [(-20, 18, 13), (18, 26, 9), (24, -6, 15), (-12, -22, 17), (-38, -4, 8), (6, 2, 6), (10, -40, 9), (-30, 38, 6), (40, 18, 6), (-2, 44, 5)]
    n = lambda x, y: np.sin(x * .16 + np.sin(y * .13) * 2) + np.sin(y * .19 + x * .07 + 1)
    rules = [(al, 3, None), (lambda x, y, z: n(x, y) > .7, 2, None), (lambda x, y, z: x * .62 - y * .78 > 22 + n(x, y) * 3, 2, None), (lambda x, y, z: x * .62 - y * .78 > 37 + n(x, y) * 3, 1, None), (lambda x, y, z: -x * .62 + y * .78 > 40 + n(x, y) * 2, 4, None)]
    for a, b, c in CR: rules += [(lambda x, y, z, a=a, b=b, c=c: np.hypot(x - a, y - b) + n(x * 3, y * 3) * .5 < c, 2, None), (lambda x, y, z, a=a, b=b, c=c: (np.hypot(x - a, y - b) + n(x * 3, y * 3) * .5 < c * .86) & (np.hypot(x - a - c * .22, y - b + c * .22) < c * .8), 1, None), (lambda x, y, z, a=a, b=b, c=c: near(np.hypot(x - a, y - b), c, .7) & ((x - a) - (y - b) > c * .5), 4, None)]
    ck = lambda x, y, z, w: (np.abs(x * .9 + y * .3 + 5 * np.sin(y * .16) + 2 * np.sin(y * .5)) < w) | ((np.abs(y - x * .35 + 6 * np.sin(x * .14) + 2 * np.sin(x * .45) - 6) < w * .9)) | ((np.abs(y + x * 1.2 + 5 * np.sin(x * .2) + 24) < w * .7) & (x < 4))
    if k: rules += [(lambda x, y, z: ck(x, y, z, .8 + k * 1.1), 0, 'gl'), (lambda x, y, z: ck(x, y, z, k * .95), 2, 'gl')]
    return shot([([(ell(O0, (r, r, r)), 'mo', ink(*rules))], O0, G0, 62)])
def rock_(P):
    i = P['i']; big = i >= 3; setup(48 if big else 28, 48 if big else 28, 24 if big else 14, 40 if big else 23, {'mo': MO, 'gl': GL}, outline=OU, yaw=.4, pitch=.25, rim=('mo',), z=1.0); r = 10 if big else 6
    cr = lambda x, y, z: np.sin(x * .7 + i) * np.sin(y * .6 + z * .5) > .7
    return shot([([(rock((0, 0, 0), (r * (1.0 + .12 * (i % 2)), r * .92, r), .70, 11 + i * 7), 'mo', ink((cr, '-1', None), (lambda x, y, z: near(x + np.sin(y * .8 + i) * 1.4, 1, .5 if big else .35), 1, 'gl')))], V(0, r * .9, 0), rz(i * .7) @ ry(i), r * 2.2)])
def slab(P):
    h, a, i = P['h'], P['a'], P['i']; setup(60, 64, 30, 52, {'mo': MO, 'gl': GL}, outline=OU, yaw=.5, pitch=.35, rim=('mo',), z=1.0)
    Q = ry(.4 + i * .9) @ rz(a) @ rx(.12); f = rock((0, 6, 0), (11.5, 20, 5.0), .62, 51 + i * 13); f2 = rock((9, 2, 5), (6, 11, 4), .62, 57 + i * 13)
    return shot(ground([([(f, 'mo', ink((lambda x, y, z: near(x + np.sin(y * .5) * 2 + 1, 0, .7), 1, 'gl'), (lambda x, y, z: y < -h + 5, '-1', None))), (f2, 'mo', ink((lambda x, y, z: y < -h + 4, '-1', None)))], V(0, h, 0), Q, 40)]))
def axe(P):
    a = P['a']; setup(96, 96, 48, 48, {'mo': MO, 'gd': GD, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=.80)
    cres = lambda q: np.maximum(np.hypot(q[:, 0] - 3, q[:, 1] - 25) - 14.6, np.maximum(13.6 - np.hypot(q[:, 0] + 3.4, q[:, 1] - 27.4), np.abs(q[:, 2]) - 1.3)) * .9
    return shot([([(cap((0, -30, 0), (0, 30, 0), 1.5, 1.5), 'gd', ink((lambda x, y, z: np.sin(y * .7) > .82, '-2', None))), (cres, 'mo', ink((al, 2, None), (lambda x, y, z: np.hypot(x - 3, y - 25) > 12.4, 4, None), (lambda x, y, z: np.hypot(x + 3.4, y - 27.4) < 15, 1, 'gl'))), (gem((0, 27, 1), 2.4, 3.8), 'gl', ink((al, 2, None))), (cone((0, 30, 0), (0, 37, 0), 1.6, .3), 'gd')], O0 - rz(-a) @ V(1, 6, 0), rz(-a), 60)])
def jaw(P):      # 땅에서 솟아 안쪽으로 맞물리는 초승달 날 (왼쪽 것 · 오른쪽은 뒤집는다)
    h, a = P['h'], P['a']; setup(88, 84, 28, 74, {'mo': MO, 'gl': GL}, outline=OU, yaw=.25, pitch=.2, rim=('mo',), z=1.0); r = 34
    f = lambda q: np.maximum(np.hypot(q[:, 0] - 20, q[:, 1] - 26) - r, np.maximum(r - 3.5 - np.hypot(q[:, 0] - 31, q[:, 1] - 26), np.abs(q[:, 2]) - 3.2 + np.abs(q[:, 1] - 26) * .05)) * .85
    ed = lambda x, y, z: np.hypot(x - 31, y - 26)
    return shot(ground([([(f, 'mo', ink((lambda x, y, z: ed(x, y, z) < r - .6, 4, None), (lambda x, y, z: near(np.hypot(x - 20, y - 26), r - 2, 1.0), '-1', None), (lambda x, y, z: near(np.sin(y * .34 + x * .2), 1, .06) & (ed(x, y, z) > r), 1, 'gl'), (lambda x, y, z: near(ed(x, y, z), r + 2.4, .7), 1, 'gl')))], V(0, h, 0), rz(a), 90)]))
SETS = {'moon': (moon, [dict(k=i) for i in range(4)]), 'rock': (rock_, [dict(i=i) for i in range(3)]), 'boul': (rock_, [dict(i=i) for i in range(3, 9)]), 'slab': (slab, [dict(h=h, a=a, i=i) for i in range(2) for h, a in ((-14, .1), (2, .16), (13, .22), (9, .26), (-6, .32))]), 'axe': (axe, [dict(a=i / 12 * TAU) for i in range(12)]), 'jaw': (jaw, [dict(h=h, a=a) for h, a in ((-46, .5), (-20, .42), (0, .30), (2, -.10), (0, -.42), (0, -.44))])}
if __name__ == '__main__': run(SETS, 'fxmoon', 'fm')
