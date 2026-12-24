"""전갈 채찍꾼이 부리는 것들 (render/whipperfx.js · 2026-12-24): 채찍 마디 seg · 침 stg(열여섯 쪽) · 털어 낸 침 dart(열여섯 쪽) · 모래 위로 내놓은 꼬리 끝 fin · 거대 전갈의 집게 claw(솟기 → 다물기) · 꼬리 tail(내리꽂기)
python3 tools/fx_whipper.py [보기.png 이름,이름]"""
from fx_sea import *
CH = ['#240c1a', '#541a26', '#8c3028', '#c85c30', '#f4a04c']; GL = ['#c8581c', '#ff9a2c', '#ffdc74', '#fffbe0', '#ffffff']; SD = ['#4a2c20', '#7c5030', '#b07c44', '#d8a860', '#f4d890']; OU = (12, 7, 14); al = lambda x, y, z: z < 999
def seg(P):      # 마디 하나: 겹친 껍질 (긴 쪽이 채찍 방향)
    setup(16, 16, 8, 8, {'ch': CH}, outline=OU, yaw=0, pitch=0, z=.76); return shot([([(ell(O0, (3.9, 2.9, 2.4)), 'ch', ink((lambda x, y, z: x < -1.8, 0, None), (lambda x, y, z: (y > .9) & (x > -1.8), 3, None), (lambda x, y, z: (y > 1.2) & (x > .4), 4, None)))], O0, rz(-P['a']), 7)])
def stg(P):
    setup(28, 28, 14, 14, {'ch': CH, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=.84); return shot([([(ell((-3, 0, 0), (4.4, 3.9, 3)), 'ch', ink((lambda x, y, z: y > 1.4, 3, None))), (lock([(-.4, 0, 0), (5, 2.4, 0), (9.4, -1.2, 0)], 2.3, .3), 'gl', ink((al, 1, None), (lambda x, y, z: x > 4, 2, None), (lambda x, y, z: x > 7, 3, None)))], O0, rz(-P['a']), 14)])
def dart(P):      # 털어 낸 침: 껍질 밑동 + 가늘고 긴 바늘
    setup(28, 28, 14, 14, {'ch': CH, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=.92); return shot([([(ell((-5.4, 0, 0), (3.2, 2.7, 2.4)), 'ch', ink((lambda x, y, z: y > .8, 3, None))), (cone((-3.4, 0, 0), (9.6, 0, 0), 2.0, .35), 'gl', ink((al, 1, None), (lambda x, y, z: y > .5, 2, None), (lambda x, y, z: x > 5.5, 3, None), (lambda x, y, z: y < -.8, 0, None)))], O0, rz(-P['a']), 14)])
def fin(P):      # 모래 위로 내놓은 꼬리 끝 (오른쪽으로 간다 · 고개를 까딱인다)
    b = P['b']; setup(36, 40, 16, 34, {'ch': CH, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=1.0); s = lambda y: y > 2 - 1e-6
    im = shot([([(lock([(-5, -8, 0), (-7, 4, 0), (-4 + b * .4, 12, 0)], 4.6, 3.8), 'ch', ink((lambda x, y, z: near(np.sin(y * .8), 1, .22), 0, None), (lambda x, y, z: x < -6.5, 3, None)))], O0, G0, 30), ([(ell((-1.6 + b * .7, 16.4, 0), (4.9, 4.5, 4)), 'ch', ink((lambda x, y, z: (y > 1.8) & (x < 1.4), 3, None), (lambda x, y, z: (y > 3.2) & (x < -.6), 4, None), (lambda x, y, z: y < -1.6, 1, None))), (lock([(1.4 + b * .8, 17.6, 0), (8.4 + b, 20, 0), (13 + b * 1.4, 13.4 - b, 0)], 2.9, .3), 'gl', ink((al, 1, None), (lambda x, y, z: x > 7, 2, None), (lambda x, y, z: x > 10.6, 3, None)))], O0, G0, 30)]); im[35:] = 0; return im
def claw(P):      # 거대한 집게: 모래에서 비스듬히 솟아 (o 벌림) → 다문다 (오른쪽에서 왼쪽으로 문다면 뒤집어 쓴다)
    u, o = P['u'], P['o']; setup(110, 104, 40, 88, {'ch': CH, 'gl': GL, 'sd': SD}, outline=OU, yaw=0, pitch=.12, z=1.0); H = -52 * (1 - u); bmp_ = lambda x, y, z: np.sin(x * .55) * np.sin(y * .6 + 1) > .62
    p = [([(lock([(-10, -20, 0), (-13, 6, 0), (-6, 24, 0)], 8.5, 7.5), 'ch', ink((lambda x, y, z: np.sin(y * .62) > .72, 0, None), (lambda x, y, z: x < -14, 3, None)))], V(0, H, 0), G0, 50),
         ([(ell((0, 0, 0), (13, 12, 9)), 'ch', ink((bmp_, 3, None), (lambda x, y, z: x + y < -13, 1, None))), (lock([(2, 6, 0), (14, 17, 0), (28, 16, 0), (39, 6, 0)], 9.0, .8), 'ch', ink((lambda x, y, z: near(np.sin(x * .9), 1, .16) & (y < 12), 0, None), (bmp_, 3, None), (lambda x, y, z: x > 34, 4, None)))], V(0, 34 + H, 0), rz(.2 + o * .55), 44),
         ([(lock([(4, -5, 0), (15, -10, 0), (27, -7, 0), (36, 2, 0)], 6.4, .7), 'ch', ink((lambda x, y, z: near(np.sin(x * .9), 1, .16) & (y > -6), 0, None), (lambda x, y, z: x > 31, 4, None)))], V(0, 34 + H, 2), rz(.2 - o * .5), 44)]
    p = [([(cut_(s[0], k[1]), *s[1:]) for s in k[0]], *k[1:]) if 0 else k for k in p]; im = shot(p); im[89:] = 0; return im
def tail(P):      # 거대한 꼬리: 휘어 겨누었다 (k 0) → 내리꽂는다 (k 1)
    u, k = P['u'], P['k']; setup(120, 150, 34, 134, {'ch': CH, 'gl': GL}, outline=OU, yaw=0, pitch=0, z=1.0); H = -96 * (1 - u); A = [(-8, -20), (-16, 24), (-10, 60), (12, 88), (38, 92), (50, 78)]; B = [(-8, -20), (-10, 20), (2, 48), (24, 58), (44, 44), (52, 24)]
    W = [V(a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k + H, 0) for a, b in zip(A, B)]; F = loft([(*q, 9.4 - i * .8, 8 - i * .6) for i, q in enumerate(W)], 22); d = W[-1] - W[-2]; a = np.arctan2(d[1], d[0])
    im = shot([([(F, 'ch', lm(F, (lambda t, v, x, y, z: np.sin(t * 52) > .62, 0, None), (lambda t, v, x, y, z: (v < -.35) & (np.sin(t * 52) <= .62), 3, None), (lambda t, v, x, y, z: (v < -.75) & (np.sin(t * 52) <= .2), 4, None)))], O0, G0, 170), ([(ell((4, 0, 0), (9, 8, 7)), 'ch', ink((lambda x, y, z: y > 3, 3, None), (lambda x, y, z: y < -5, 1, None))), (lock([(10, 0, 0), (20, 3, 0), (30, -5, 0)], 4.6, .4), 'gl', ink((al, 1, None), (lambda x, y, z: x > 17, 2, None), (lambda x, y, z: x > 24, 3, None)))], W[-1], rz(a), 36)]); im[135:] = 0; return im
A16 = [dict(a=i / 16 * TAU) for i in range(16)]
SETS = {'seg': (seg, A16[:8]), 'stg': (stg, A16), 'dart': (dart, A16), 'fin': (fin, [dict(b=b) for b in (0, 1, 1.6, .8, 0, -.7)]), 'claw': (claw, [dict(u=u, o=o) for u, o in ((.3, .3), (.7, .7), (1, 1.1), (1, 1.2), (1, .3), (1, -.12), (1, -.05))]), 'tail': (tail, [dict(u=u, k=k) for u, k in ((.35, 0), (.75, 0), (1, 0), (1, -.12), (1, .6), (1, 1), (1, .97))])}
if __name__ == '__main__': run(SETS, 'fxwhip', 'fw')
