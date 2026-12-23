"""사령술사가 부리는 것들 (render/necrofx.js · 2026-12-22): 무덤 손 hnd(솟기 → 움켜쥐기) · 갈비뼈 rib · 뼈 창 lnc(열여섯 쪽) · 망령 gho · 망자 병사 sol · 혼불 해골 sku · 솟는 뼈 창 spk · 큰 원혼 bsk(입 벌림)
python3 tools/fx_necro.py [보기.png 이름,이름]"""
from fx_sea import *
BO = ['#3a2e2a', '#7c6a56', '#b8a684', '#e4d8b4', '#fffbe4']; SO = ['#0c3038', '#14646a', '#2cb4a4', '#84f0d4', '#f0fff4']; VI = ['#160a28', '#34185c', '#6430a4', '#a868e8', '#ecd0ff']; IR = ['#16141e', '#2c2a38', '#4a4a5c', '#767c8c', '#b4bcc4']; DK = ['#050810', '#081018', '#0c1c24', '#143038', '#1c4448']; OU = (10, 8, 16)
PAL = {'bo': BO, 'so': SO, 'vi': VI, 'ir': IR, 'dk': DK}
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
knuck = lambda P_, r: [(ell(p, (r, r, r)), 'bo') for p in P_]
def hnd(P):      # 땅에서 솟는 커다란 해골 손: u 솟음 · c 움켜쥠
    u, c = P['u'], P['c']; S_(52, 60, 26, 52, yaw=.35, pitch=.12, z=.8); y0 = -46 * (1 - u); p = []; o = V(0, y0, 0)
    p.append(([(lock([(-2.6, -12, 0), (-2.0, 8, 0), (-2.6, 20, 0)], 2.6, 2.0), 'bo'), (lock([(2.8, -12, 0), (2.4, 8, 0), (2.8, 20, 0)], 2.2, 1.8), 'bo', ink((al, '-1', None)))] + knuck([(-2.6, 21, 0), (2.8, 21, 0)], 3.0), o, G0, 74))
    p.append(([(puffy([(-6, 21), (-8, 31), (-6, 34), (7, 33), (7, 28), (5, 21)], 2.6, 2), 'bo', ink((lambda x, y, z: near(np.sin(x * 1.5), -1, .5) & (y > 23), '-1', None)))], o, G0, 74))
    for i, (x, l, sp) in enumerate(((-6.4, 17, -.28), (-2.2, 21, -.08), (2.4, 20, .10), (6.6, 15, .30))):
        a = sp * (1 - c * .6); b = c * 1.9; q0 = V(x, 32, 0); q1 = q0 + V(sin(a) * l * .42, cos(a) * l * .42 * (1 - c * .3), l * .30 * c); q2 = q1 + V(sin(a) * l * .34, cos(a) * l * .34 * cos(b * .8), l * .34 * sin(b * .8)); q3 = q2 + V(sin(a) * l * .34, l * .34 * cos(b * 1.4), l * .34 * sin(b * 1.4) * .7)
        p.append(([(lock([q0, q1], 1.9, 1.5), 'bo'), (lock([q1, q2], 1.7, 1.3), 'bo'), (lock([q2, q3], 1.6, .4), 'bo')] + knuck([q1], 2.3) + knuck([q2], 2.0), o, G0, 74))
    t0 = V(-7, 24, 2); t1 = V(-14 + c * 3, 29, 4 + c * 4); t2 = V(-16 + c * 10, 36 + c * 1, 5 + c * 7); p.append(([(lock([t0, t1], 2.1, 1.6), 'bo'), (lock([t1, t2], 1.8, .4), 'bo')] + knuck([t1], 2.4), o, G0, 74))
    im = shot(p); return im
def rib(P):      # 우리의 갈비뼈: 밑이 굵고 안으로 굽는다 · 끝이 뾰족
    k = P['k']; S_(40, 64, 20, 58); return shot([([(lock([(0, -4, 0), (-3 - k, 12, 0), (-4 - k, 28, 0), (2, 42, 0), (12, 51, 0)], 4.4, .5), 'bo', ink((lambda x, y, z: (np.sin(y * .75 + x * .2) > .86) & (y < 40), '-1', None), (lambda x, y, z: y < 5, 1, None))), (ell((-3.4 - k, 18, 0), (4.6, 3, 4)), 'bo')], O0, G0, 60)])
def lnc(P):      # 뼈 창: 등뼈 자루 · 갈라진 창끝 · 보라 문양
    S_(76, 76, 38, 38); p = [(lock([(-30, 0, 0), (12, 0, 0)], 2.0, 2.2), 'bo', ink((lambda x, y, z: np.sin(x * 1.3) > .3, 1, None)))]
    p += [(ell((-22 + i * 7, 0, 0), (2.4, 4.0, 3)), 'bo') for i in range(5)] + [(puffy([(10, 0), (13, 7.4), (18, 4.6), (35, 0), (18, -4.6), (13, -7.4)], 2, 2), 'bo', ink((lambda x, y, z: near(y, 0, .6) & (x > 14), 3, 'vi'), (lambda x, y, z: y < -1, '-1', None)))] + [(lock([(-26, 0, 0), (-34, s * 5, 0)], 1.8, .3), 'bo') for s in (1, -1)]
    return shot([(p, O0, rz(-P['a']), 60)])
def gho(P):      # 망령: 두건 쓴 혼 · 두 손을 뻗고 오른쪽으로 난다 · 자락이 찢겨 흐른다
    t = P['t'] * TAU; S_(54, 44, 31, 29, yaw=.25, z=.72); p = []; wv = lambda i, d: sin(t + i * 1.7) * d
    for i in range(5): y = 10 - i * 4.4; p.append(([(lock([(-2, y, 0), (-14, y - 1 + wv(i, 1.6), 0), (-27 - (i % 2) * 7, y - 2 + wv(i + 1, 4), 0)], 5.4 - i * .3, .3), 'so', ink((lambda x, y_, z: x < -17, '-1', None), (lambda x, y_, z: np.sin(x * .5 + y_ * .9) > .7, '-1', None)))], V(0, 0, (i % 2) * 2 - 1), G0, 60))
    p.append(([(loft([(-9, -8, 0, 5, 5), (-4, 0, 0, 8.4, 7), (2, 9, 0, 8, 7), (6, 17, 0, 5, 5)], 20), 'so', ink((lambda x, y, z: np.sin(x * .8 - y * .6) > .75, '-1', None)))], O0, G0, 40))
    p.append(([(ell((6, 17, 0), (9, 9.4, 8)), 'so'), (lock([(1, 24, 0), (-6, 27, 0), (-13, 24 + wv(2, 1.4), 0)], 4.4, .3), 'so')], O0, G0, 30)); p.append(([(ell((10, 16, 2.4), (6, 6.6, 6)), 'dk', ink((al, 0, None)))], O0, G0, 24))
    for s in (1, -1): p.append(([(lock([(3, 8, s * 5), (12, 6 + wv(s, 1.2), s * 6), (20, 9 + wv(s, 2), s * 5)], 2.6, 1.5), 'so', ink((al, '+0' if s > 0 else '-1', None)))] + [(lock([(20, 9 + wv(s, 2), s * 5), (25, 9 + wv(s, 2) + d, s * 5), (27.6, 6 + wv(s, 2) + d, s * 5)], 1.1, .3), 'bo') for d in (3, 0, -3)], O0, G0, 30))
    return shot(p, [(V(10, 17, 9), [(0, 0, '#ffffff'), (0, 1, '#84f0d4'), (3, 0, '#ffffff'), (3, 1, '#84f0d4')])])
def sol(P):      # 망자 병사: 투구 · 방패 · 창을 앞으로 · 다리는 혼불로 흩어진다
    t = P['t'] * TAU; S_(80, 60, 32, 50, yaw=.3); b = abs(sin(t)) * 1.6; o = V(0, b, 0); p = []
    for i in range(4): s = sin(t + i * 1.57); p.append(([(lock([(-1 + i, 14, 0), (-3 + s * 6, 6, 0), (-10 + s * 7, -b + .6, 0)], 4.2, .4), 'so', ink((lambda x, y, z: y < 6, '-1', None)))], V(0, 0, i * 2 - 3), G0, 30))
    p.append(([(loft([(0, 12, 0, 6, 5), (0, 20, 0, 7, 6), (1, 27, 0, 7.4, 6), (1, 30, 0, 3, 3)], 20), 'ir', ink((lambda x, y, z: near(y % 4, 0, .8) & (y < 24), '-1', None), (lambda x, y, z: y < 15, 2, 'so')))], o, G0, 40))
    p.append(([(lock([(-6, 28, -4), (-14, 20 + sin(t) * 2, -4), (-24, 14 + sin(t + 1) * 3, -4)], 5, .4), 'vi'), (ell((2, 35, 0), (5, 5.6, 5)), 'bo'), (ell((1, 38, 0), (6, 4.6, 6)), 'ir', ink((lambda x, y, z: y < 36.6, 1, None))), (lock([(-1, 42, 0), (-6, 47, 0), (-13, 44 + sin(t), 0)], 2.6, .4), 'vi', ink((al, '+1', None)))], o, G0, 40))
    p.append(([(lock([(-10, 21, 6), (32, 24, 6)], 1.1, 1.1), 'ir'), (puffy([(30, 24), (33, 27.4), (44, 24.6), (33, 21.2)], 1.4, 2), 'bo'), (lock([(-2, 27, 5), (3, 22, 7), (9, 22.6, 7)], 2.4, 1.8), 'ir')], o, G0, 50))
    p.append(([(puffy([(1, 10), (10, 13), (12, 24), (4, 27), (-2, 22)], 2, 2), 'ir', ink((lambda x, y, z: np.hypot(x - 5, y - 19) < 2.6, 3, 'so')))], o + V(2, -3, 9), G0, 20)); return shot(p, [(o + V(5, 35, 6), [(0, 0, '#84f0d4'), (2, 0, '#84f0d4')])])
def sku(P):      # 혼불 해골: 이를 딱딱거리며 오른쪽으로 · 뒤로 불꽃 갈기
    t = P['t'] * TAU; S_(42, 34, 25, 18, yaw=.75, pitch=.1, z=.82); m = .5 + .5 * sin(t); p = []
    for i in range(6): a = 2.0 + i * .42; l = 11 + 4 * sin(t + i * 2.1) + (6 if i in (2, 3) else 0); p.append(([(lock([(cos(a) * 4, sin(a) * 4 + 1, 0), (cos(a) * (6 + l * .5) - 2, sin(a) * (6 + l * .3) + 2, 0), (cos(a) * l - 7, sin(a) * l * .6 + 3, 0)], 4.6, .3), 'so', ink((lambda x, y, z: np.hypot(x, y) < 11, '+1', None)))], V(0, 0, -3), G0, 30))
    p.append(([(ell((0, 2, 0), (8.4, 7.6, 7.6)), 'bo'), (ell((1, -3, 1.6), (5, 3.4, 5.4)), 'bo'), (ell((-3.1, 1.2, 6), (2.5, 2.6, 2.8)), 'dk', ink((al, 0, None))), (ell((3.1, 1.2, 6), (2.5, 2.6, 2.8)), 'dk', ink((al, 0, None))), (ell((0, -6.4 - m * 2.6, 2), (4.4, 1.9, 4.6)), 'bo', ink((al, '-1', None)))], O0, G0, 24)); return shot(p, [(V(-3.1, 1.6, 8.6), [(0, 0, '#f0fff4')]), (V(3.1, 1.6, 8.6), [(0, 0, '#f0fff4')])])
def spk(P):      # 땅에서 솟구치는 뼈 창 다발
    S_(56, 76, 28, 66); p = []
    for i, (x, h, l, z) in enumerate(((0, 60, .04, 0), (-9, 46, -.20, 3), (9, 49, .20, 3), (-4, 38, -.10, 6), (5, 34, .13, 6), (-15, 30, -.36, 1), (15, 32, .38, 1))): p.append(([(lock([(x * .5, -4, 0), (x + l * h * .3, h * .5, 0), (x + l * h * .8, h, 0)], 3.8 - i * .2, .3), 'bo', ink((lambda x_, y, z_: near(y % 9, 4, .8), '-1', None), (lambda x_, y, z_, h=h: y > h * .82, '+1', None), (lambda x_, y, z_: y < 6, 1, None)))], V(0, 0, z), G0, 60))
    return shot(p)
def bsk(P):      # 커다란 원혼: 금 간 이마 · 찢어 올라간 눈구멍 · 도드라진 광대 · 어긋난 이빨 (둘레 불꽃은 necrofx.js) · o 입 · f 타오름 · c 보라(1)
    o, t, m = P['o'], P['f'] * TAU, 'vi' if P['c'] else 'so'; S_(104, 104, 52, 60, yaw=.0, pitch=-.06); p = []; ax = np.abs
    CR = [(-9, -8), (-13, -3), (-21, 1), (-22, 8), (-25, 17), (-23, 27), (-16, 35), (-6, 39), (7, 39), (17, 35), (23, 27), (25, 17), (22, 8), (21, 1), (13, -3), (9, -8)]
    crk = lambda x, y: near(x - 7 - 2.4 * np.sin(y * .55) - (y - 30) * .4, 0, .8) & (y > 19) | near(y - 27 - (x - 8) * .7 - np.sin(x * 1.3), 0, .8) & (x > 8) & (x < 17)
    p.append(([(puffy(CR, 13, 5), m, ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: y > 27 + ax(x + 4) * .28 + 1.6 * np.sin(x * .7), 3, None), (lambda x, y, z: (ax(x) > 17 + .8 * np.sin(y)) | (y < 3) & (ax(x) > 8), 1, None), (lambda x, y, z: (ax(ax(x) - 15) < 6) & near(y, 3.4 + ax(x) * .06, 1.5), 4, None), (lambda x, y, z: near(y, 22.4 - (12 - ax(x)) * .42, 1.4) & (ax(x) < 21) & (ax(x) > 2.6), 4, None), (lambda x, y, z: crk(x, y), 0, 'dk'), (lambda x, y, z: (np.sin(x * .5 + y * .9 + t) > .9) & (y > 24), 1, None)))], O0, G0, 46))
    p.append(([(puffy([(s * 3.4, 9), (s * 3.6, 13), (s * 9, 17), (s * 18.4, 20.6), (s * 19.4, 13), (s * 15.4, 6.6), (s * 8, 5.4)], 4, 1), 'dk', ink((lambda x, y, z: x > -99, 0, None), (lambda x, y, z, s=s: np.hypot((x - s * 10.4) * .8, (y - 11.4) * 1.15 - ax(x - s * 10.4) * .15) < 3.5, 2, m), (lambda x, y, z, s=s: np.hypot(x - s * 10, y - 11.4) < 1.9, 4, m))) for s in (1, -1)] + [(puffy([(-4, -1.6), (-2.4, 4), (-.4, 6), (.4, 6), (2.4, 4), (4, -1.6), (1, .4), (-1, .4)], 3, 1), 'dk', ink((al, 0, None)))], V(0, 0, 12), G0, 26))
    dy = -o * 15; J = [(-15, dy - 3), (-14, dy - 11), (-9, dy - 18), (-3, dy - 21), (3, dy - 21), (9, dy - 18), (14, dy - 11), (15, dy - 3), (11, dy - 6), (9, dy - 11), (-9, dy - 11), (-11, dy - 6)]
    if o > .2: p.append(([(puffy([(-12, -4), (-11, dy - 11), (11, dy - 11), (12, -4)], 3, 1), 'dk', ink((lambda x, y, z: x > -99, 0, None), (lambda x, y, z: np.sin(y * .5 + np.sin(x * .5 + t) * 1.6) > .72, 0, m)))], V(0, 0, -3), G0, 60))
    p.append(([(puffy(J, 7, 3), m, ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (y < dy - 15) | (ax(x) > 12.4), 1, None), (lambda x, y, z: near(x, 0, .6) & (y < dy - 15), 0, None)))], V(0, 0, 2), G0, 60))
    for i, x in enumerate((-10, -6.4, -2.4, 2, 6, 10)): l = (8, 5, 6.4, 4.6, 5.6, 8)[i] * (.72 if o < .2 else 1); p.append(([(cone((x, -5.6, 11), (x * .97, -6 - l, 11), 2.3, .7), m, ink((lambda x_, y, z: x > -99, 4, None), (lambda x_, y, z, x=x: x_ > x + .7, 2, None)))], O0, G0, 60))
    for i, x in enumerate((-8, -4.2, 0, 4.2, 8)): l = (6.4, 4, 5, 4, 6.4)[i] * (.55 if o < .2 else 1); p.append(([(cone((x, dy - 12, 9), (x, dy - 11 + l, 9), 2.1, .7), m, ink((lambda x_, y, z: x_ > -99, 3, None)))], O0, G0, 60))
    return shot(p)
A16 = [dict(a=i / 16 * TAU) for i in range(16)]
SETS = {'hnd': (hnd, [dict(u=u, c=c) for u, c in ((.3, .2), (.7, 0), (1, 0), (1, .45), (.96, 1))]), 'rib': (rib, [dict(k=0), dict(k=2)]), 'lnc': (lnc, A16), 'gho': (gho, [dict(t=i / 6) for i in range(6)]), 'sol': (sol, [dict(t=i / 4) for i in range(4)]), 'sku': (sku, [dict(t=i / 4) for i in range(4)]), 'spk': (spk, [dict()]), 'bsk': (bsk, [dict(o=o, f=i * .17, c=c) for c in (0, 1) for i, o in enumerate((0, .5, 1, 1))])}
if __name__ == '__main__': run(SETS, 'fxnecro', 'nm')
