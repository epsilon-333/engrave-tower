"""하늘 고래의 새끼 calf (render/whalefx.js) — 물 · 구름 · 떨어지는 땅은 그쪽에서 칸마다 셈해 그린다
보스와 같은 방법(모형 → 1:1 도트) · python3 tools/fx_whale.py [보기.png 이름]"""
import boss_whale as W
from boss_whale import *
from fx_sea import run
OUT = (12, 12, 20)
def calf(P):      # 어미를 닮은 새끼: 작은 몸 · 큰 머리
    setup(56, 50, 28, 40, PAL, outline=OUT, yaw=0, pitch=0, rim=(), z=.50); t = P['t']; Q = {**BASE, 't': t, 'tb': 1.1 * sin(t), 'hb': .3 * sin(t + .6), 'fa': -.3 + .5 * sin(t + 2), 'fb': -.3, 'fk': .4 * sin(t - .6), 'cw': .5, 'sq': .84, 'y': -3}
    im, pt = L.down(*L.march(build(Q))); G, up, S, at = body(Q); stamp(im, pt, {3}, at(15.5, 3.0, 8), [(0, 0, '#f4ffff'), (0, 1, '#f4ffff'), (1, 0, '#0c0c16'), (1, 1, '#0c0c16'), (0, -1, '#141a30'), (1, -1, '#141a30')], True); return im
T_ = lambda n: [dict(t=i / n * TAU) for i in range(n)]
SETS = {'calf': (calf, T_(6))}
if __name__ == '__main__': run(SETS, 'fxwhale', 'sw')
