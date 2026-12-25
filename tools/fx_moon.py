"""달의 기사가 부리는 것들 (render/moonfx.js · 2026-12-22): 커다란 달 moon(0 온전 · 1~3 금이 벌어진다) · 달 조각 rock(여섯) · 구르는 바위 boul(여덟) · 들리는 돌판 heap(세 모양 × 넷) · 도는 도끼 axe(열둘)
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
def rock_(P):      # 달돌 여섯: 길쭉한 것 · 납작한 것 · 모난 것 (주사위처럼 고르지 않게)
    i = P['i']; setup(28, 28, 14, 23, {'mo': MO, 'gl': GL}, outline=OU, yaw=.4, pitch=.25, rim=('mo',), z=1.0); w, h, d, q = ((6.4, 3.9, 4.6, .3), (3.7, 5.6, 4.0, -.35), (5.0, 3.2, 5.2, .9), (4.4, 4.6, 3.4, -.8), (7.0, 3.4, 4.2, -.15), (3.0, 3.4, 3.0, .5))[i]
    return shot([([(rock((0, 0, 0), (w, h, d), .58, 11 + i * 7), 'mo', ink((lambda x, y, z: np.sin(x * .8 + i) * np.sin(y * .9 + z * .5) > .68, '-1', None), (lambda x, y, z: near(x + np.sin(y * .8 + i) * 1.4, 1, .35) if i % 2 == 0 else x > 99, 1, 'gl')))], V(0, h * .95, 0), rz(q) @ ry(i), 16)])
def boul(P):      # 구르는 바위: 여덟 장이면 한 바퀴
    k = P['k']; setup(52, 52, 26, 42, {'mo': MO, 'gl': GL}, outline=OU, yaw=.35, pitch=.22, rim=('mo',), z=1.0); r = 13
    cr = lambda x, y, z: np.sin(x * .55 + 1) * np.sin(y * .5 + z * .45) > .66
    return shot([([(rock(O0, (r * 1.08, r * .94, r), .72, 29), 'mo', ink((cr, '-1', None), (lambda x, y, z: near(x + np.sin(y * .7) * 1.6, 1, .55), 1, 'gl'), (lambda x, y, z: near(y - x * .4 + np.sin(x * .6) * 1.4, -3, .5) & (x < 2), 1, 'gl')))], V(0, r * .92, 0), rz(-k / 8 * TAU) @ ry(.5), r * 2.2)])
def heap(P):      # 갈라진 땅에서 들리는 돌판: 바닥이 깨져 바깥으로 젖혀진다 (세 모양 × 솟는다 · 다 솟음 · 기운다 · 가라앉는다)
    h, a, i = P['h'], P['a'], P['i']; setup(76, 60, 38, 46, {'mo': MO, 'gl': GL}, outline=OU, yaw=.25, pitch=.42, rim=('mo',), z=1.0); p = []; n = 3 + (i > 0)
    for j in range(n):
        u = (j - (n - 1) / 2) / ((n - 1) / 2); sd = 71 + i * 17 + j * 5; w = 6.5 + ((i * 7 + j * 5) % 4); H = 12.5 + ((i * 5 + j * 3) % 5) - abs(u) * 4
        Q = ry(u * .7 + (.5 if j % 2 else -.4)) @ rz(-u * (.28 + a)) @ rx(-.10 - a * .8 * (1 if j % 2 else -1)); lit = lambda x, y, z, H=H: near(x + np.sin(y * .5) * 1.6, .5, .55) & (y < 5)
        p.append(([(rock(O0, (w, H, 3.6), .60, sd), 'mo', ink((lambda x, y, z: z > 2.0, 2, None), (lambda x, y, z: np.sin(x * 1.1 + 1) * np.sin(y * .8) > .72, '-1', None), (lit, 1, 'gl')))], V(u * 15, h + 2 - abs(u) * 2, (-4 if j % 2 else 4)), Q, 24))
    for j in range(5): t = (j / 4 - .5) * 2; r = 2 + ((i + j * 3) % 3) * .7; p.append(([(rock(O0, (r * 1.3, r, r), .66, 90 + i * 9 + j), 'mo')], V(t * 25, r * .6 - max(0, -h - 6) * .3, 7 - (j % 2) * 5), G0, r * 2))
    return shot(ground(p))
def axe(P):
    a = P['a']; setup(96, 96, 48, 48, {'mo': MO, 'gd': GD, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=.80)
    cres = lambda q: np.maximum(np.hypot(q[:, 0] - 3, q[:, 1] - 25) - 14.6, np.maximum(13.6 - np.hypot(q[:, 0] + 3.4, q[:, 1] - 27.4), np.abs(q[:, 2]) - 1.3)) * .9
    return shot([([(cap((0, -30, 0), (0, 30, 0), 1.5, 1.5), 'gd', ink((lambda x, y, z: np.sin(y * .7) > .82, '-2', None))), (cres, 'mo', ink((al, 2, None), (lambda x, y, z: np.hypot(x - 3, y - 25) > 12.4, 4, None), (lambda x, y, z: np.hypot(x + 3.4, y - 27.4) < 15, 1, 'gl'))), (gem((0, 27, 1), 2.4, 3.8), 'gl', ink((al, 2, None))), (cone((0, 30, 0), (0, 37, 0), 1.6, .3), 'gd')], O0 - rz(-a) @ V(1, 6, 0), rz(-a), 60)])
SETS = {'moon': (moon, [dict(k=i) for i in range(4)]), 'rock': (rock_, [dict(i=i) for i in range(6)]), 'boul': (boul, [dict(k=i) for i in range(8)]), 'heap': (heap, [dict(h=h, a=a, i=i) for i in range(3) for h, a in ((-7, .05), (4, .18), (1, .34), (-7, .46))]), 'axe': (axe, [dict(a=i / 12 * TAU) for i in range(12)])}
if __name__ == '__main__': run(SETS, 'fxmoon', 'fm')
