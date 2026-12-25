"""일식의 왕이 부리는 것들 (render/eclipsefx.js · 2026-12-25 다시): 왕관의 칼날 sw(열여섯 쪽) · 땅에 꽂히는 검은 해의 조각 shard(세 모양 × 달아오른 것 · 식은 것)
왕의 해 · 달 · 불길 · 터짐은 크기가 매번 달라 게임이 칸마다 셈해 그린다 (render/eclfire.js)      python3 tools/fx_eclipse.py [보기.png 이름,이름]"""
from fx_sea import *
from boss_moves import shard as chip, then
FL = ['#8c2414', '#e05c18', '#ffa830', '#ffe488', '#ffffff']; HD = ['#05040a', '#120e20', '#221a3a', '#3e3060', '#6e5a94']; GD = ['#321a0c', '#744818', '#c08830', '#f4cc64', '#fff8cc']; OU = (10, 4, 8); al = lambda x, y, z: z < 999
def sw(P):      # 왕관의 칼날: 넓은 금빛 날 · 가운데 불씨 (오른쪽을 겨눈 것부터 시계 쪽으로)
    setup(64, 64, 32, 32, {'gd': GD, 'fl': FL}, outline=OU, yaw=0, pitch=0, z=1.0)
    bl = lambda q: np.maximum(np.abs(q[:, 1]) - np.interp(q[:, 0], [-8, 4, 14, 26], [3.6, 4.6, 3.0, .2]), np.maximum(np.abs(q[:, 2]) - 1.4, np.maximum(-8 - q[:, 0], q[:, 0] - 26))) * .8
    return shot([([(bl, 'gd', ink((lambda x, y, z: y > .3, 3, None), (lambda x, y, z: y <= .3, 1, None), (lambda x, y, z: np.abs(y) < .8 - x * .02, 4, None), (lambda x, y, z: x > 20, 4, None))), (lock([(-8, 0, 0), (-10, 6, 0), (-6, 10, 0)], 2.0, .4), 'gd'), (lock([(-8, 0, 0), (-10, -6, 0), (-6, -10, 0)], 2.0, .4), 'gd'), (cap((-8, 0, 0), (-18, 0, 0), 1.4, 1.1), 'gd', ink((al, 1, None))), (gem((-9, 0, 2), 2.6, 2.6), 'fl', ink((al, 2, None)))], O0, rz(-P['a']), 30)])
def shard(P):      # 검은 해의 조각: 비스듬히 박힌 흑요석 기둥과 곁의 작은 조각 · 깨진 자리로 속불이 샌다
    i, k = P['i'], P['k']; setup(72, 84, 36, 70, {'hd': HD, 'fl': FL}, outline=OU, yaw=.35, pitch=.22, rim=('hd',), z=1.0); p = []; hot = 1 if k else 0
    vein = lambda s: (lambda x, y, z: near(x * .8 + np.sin(y * .34 + s) * 1.9 + np.sin(y * .9 + s * 2) * .8, .4, .75 if hot else .45))
    for j, (x, z, h, r, t) in enumerate((((0, 0, 50, 7.6, .13), (-10, 3, 25, 5.0, -.32), (10, 4, 18, 4.4, .42)), ((0, 0, 44, 8.4, -.17), (11, 2, 28, 4.8, .26), (-9, 5, 15, 4.2, -.50)), ((0, 0, 54, 6.8, -.05), (-9, -2, 32, 4.6, -.22), (9, 5, 20, 5.0, .36)))[i]):
        f, mark = chip((0, -7, 0), (0, h, 0), r, seed=31 + i * 7 + j * 3, n=6, tip=.9, flat=.8, rough=.3)
        p.append(([(f, 'hd', then(mark, ink((lambda x, y, z: np.sin(x * .7 + i) * np.sin(y * .33 + z * .4) > .72, '-1', None), (vein(i + j), 2 if hot else 0, 'fl'), (lambda x, y, z, v=vein(i + j): v(x, y, z) & (y < 16), 3 if hot else 1, 'fl'))))], V(x, 0, z), rz(-t), h * .6 + 12))
    for j in range(5): t = (j / 4 - .5) * 2; r = 2.2 + ((i + j * 3) % 3) * .8; p.append(([(rock(O0, (r * 1.3, r, r), .66, 90 + i * 9 + j), 'hd')], V(t * 17, r * .55, 9 - (j % 2) * 4), G0, r * 2))
    return shot(ground(p))
SETS = {'sw': (sw, [dict(a=i / 16 * TAU) for i in range(16)]), 'shard': (shard, [dict(i=i, k=k) for i in range(3) for k in (1, 0)])}
if __name__ == '__main__': run(SETS, 'fxecl', 'fe')
