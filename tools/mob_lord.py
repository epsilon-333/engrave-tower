"""사용자 시트로 쓰던 셋을 같은 그림체로 (2026-12-23 사용자: 「내가 준 것도 다 너가 한 방식으로 · 그림체 통일」): 미궁의 군주 · 늪의 거인 · 고블린 대주술사 (공용 틀 tools/mob3.py)"""
from mobfam import *
from mob_cave import EY, MO
from mob_rift import HN, IR
BR = ['#2c1820', '#5c3434', '#8c5448', '#b87860', '#e0a888']; CR = ['#7c6450', '#b89c78', '#ecdcb0', '#fff8dc', '#ffffff']
OD_ = dict(hip=9.4, hw=3.8, sh=(8.0, 9.6), neck=10.0, arm=(6.2, 6.0), leg=(4.8, 4.6), ank=1.4)
@mob('Minotaur', {'fu': BR, 'mn': ['#1c1018', '#3c2430', '#543440', '#7c5058', '#a87c78'], 'ho': CR, 'ir': ['#3c4458', '#7c889c', '#c4ccd4', '#f0f4f4', '#ffffff'], 'le': ['#3c1418', '#782428', '#b43c34', '#dc6c4c', '#f8b080'], 'go': ['#7c4c14', '#c0841c', '#f4c040', '#fff08c', '#ffffff'], **EY}, W=148, H=120, foot=94, yaw=.58, pitch=.14, outline=(20, 10, 16), z=1.42)
def minotaur(P):      # 미궁의 군주: 큰 뿔의 황소 거한 · 짙은 갈기 · 초승달 도끼
    R, dr, _ = man(P, 'smash', OD_, lean=.22, step=4.8); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B
    limb2(p, R, 'fu', 'fu', hand='mn', foot='mn', r=(3.5, 3.0), l=(3.4, 2.5))
    p.append(([(ell((0, 7.0, -.2), (8.2, 6.2, 6.0)), 'fu', ink((lambda x, y, z: (z > 2) & near(x, 0, .5) & (y < 9) & (y > 3), 1, None), (lambda x, y, z: (z > 2) & near(y, 4.6 + .05 * x * x, .5), 1, None))), (ell((0, 1.6, .4), (6.0, 5.0, 5.0)), 'fu', ink((lambda x, y, z: near(y, .4, 1.1), 1, 'le'), (lambda x, y, z: near(y, .4, 1.1) & (np.abs(x) < 1.4) & (z > 0), 2, 'go')))], R.pel, B, 17))
    p.append(([(box((0, -3.4, 4.0), (3.0, 3.4, .7), .4), 'le', ink((lambda x, y, z: y < -5.2, 2, 'go')))], R.pel, B, 13))
    p.append(([(lambda q: np.maximum(ell((0, 9.4, -1.6), (8.8, 5.6, 6.0))(q), 6.6 + 1.5 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 7) - q[:, 1]), 'mn')], R.pel, B, 20))
    H, C = R.HR @ rx(-.10), R.H((0, 3.0, 3.4)); mo = .2 + .9 * w + .6 * hit_(P)
    p.append(([(ell((0, .8, 0), (5.2, 4.8, 5.0)), 'fu'), (lambda q: np.maximum(ell((0, 1.6, -.6), (5.8, 5.6, 5.6))(q), 3.6 + .9 * np.sin(q[:, 0] * 1.7) - q[:, 1]), 'mn'), *[(ell((sx * 6.2, 1.2, -.6), (2.6, 1.3, 1.2)), 'fu') for sx in (-1, 1)]], C, H, 13))
    p.append(([(ell((0, -2.4, 4.2), (3.9, 2.9, 3.4)), 'ho', ink((lambda x, y, z: (np.abs(np.abs(x) - 1.7) < .7) & near(y, -1.4, .7) & (z > 5), 0, 'mo'), (lambda x, y, z: near(y, -3.9, .3 + .5 * mo) & (z > 4), 0, 'mo')))], C, H, 13))
    p.append(([(lambda q: np.maximum(np.abs(np.hypot(q[:, 0], q[:, 1] + 4.2) - 1.2) - .35, np.abs(q[:, 2] - 7.4) - .5), 'go')], C, H, 12))
    for sx in (-1, 1): p.append(([(lock([(sx * 3.4, 4.0, 0), (sx * 7.4, 4.6, .4), (sx * 10.4, 7.4, 1.4), (sx * 10.6, 11.6, 2.4)], 2.2, .35), 'ho', ink((lambda x, y, z: np.abs(x) < 4.8, 1, None)))], C, H, 19))
    top = 12.5; f = lambda q: np.maximum(np.maximum(np.hypot(q[:, 0] - 1.0, q[:, 1] - top) - 7.6, 6.0 - np.hypot(q[:, 0] + 3.2, q[:, 1] - top)), np.maximum(np.abs(q[:, 2]) - .9, -q[:, 0] - .2)) * .85
    pole(p, R.arm['r'][2], dr, -7, top + 3, 1.1, 'mn', [(f, 'ir', ink((lambda x, y, z: np.hypot(x - 1.0, y - top) > 5.9, 3, None))), (box((1.6, top, 0), (2.6, 1.6, 1.1), .3), 'go')], R.front)
    return p, [(C + H @ V(sx * 2.3, .9, 4.6), [(0, 0, '#ffcc30'), (0, -1, '#ffcc30'), (sx, -1, '#2c1018')] if d < .5 else [(0, 0, '#3c1418'), (1, 0, '#3c1418')]) for sx in (-1, 1)]

@mob('SwampGiant', {'mu': ['#1c241c', '#38442c', '#5c6c3c', '#88984c', '#c0c874'], 'mo_': ['#24401c', '#447024', '#74a430', '#acd048', '#e4f48c'], 'ba': ['#201818', '#403428', '#64543c', '#8c7854', '#bca87c'], 'fl': ['#7c3468', '#c45890', '#f490b4', '#ffd0dc', '#ffffff'], 'gl': ['#6c8c10', '#b8dc30', '#f4fc90', '#ffffff', '#ffffff'], **EY}, W=152, H=112, foot=88, yaw=.55, pitch=.15, outline=(14, 18, 14), z=1.22)
def sgiant(P):      # 늪의 거인: 이끼 더미를 뒤집어쓴 진흙 거구 · 바닥까지 늘어진 두 팔 · 어둠 속 두 눈
    t, w, s, d = P['t'], W_(P), S_(P), D_(P); run = run_(P); D = dict(hip=11.0, hw=4.2, sh=(9.6, 10.0), neck=11.4, arm=(6.4, 6.6), leg=(5.6, 5.4), ank=1.6); q = {**STAND, 'pel': (0, -.6 + .5 * sin(t) + (.7 * sin(2 * t) if run else 0), 0), 'lean': .22, 'fl': (-5.4, 0, .8), 'fr': (4.8, 0, -.8), 'hl': (-15.0, -2.4 + .5 * sin(t), 5), 'hr': (15.0, -2.4 + .5 * sin(t + 1), 5)}; a = t
    if run: q.update(fl=(-4.8, max(0, sin(a)) * 2.8, 4.2 * cos(a)), fr=(4.8, max(0, -sin(a)) * 2.8, -4.2 * cos(a)), hl=(-15, -2.4 + max(0, -sin(a)) * 2, 6 - 5 * cos(a)), hr=(15, -2.4 + max(0, sin(a)) * 2, 6 + 5 * cos(a)))
    if P['k'] == 'attack': h, ln, py = [((9, 9, 2), .24, -.6), ((7.0, 18.0, -3.4), -.18, 1.2), ((4.6, -6.4, 15.0), .86, -2.4), ((4.8, -7.4, 14.6), .88, -2.8), ((8.4, -5, 11), .66, -1.4), ((11.8, -8, 7), .48, -.8)][[.5, 1., 1.5, 2., 2.5, 3.].index(P['u'])]; q.update(hr=h, hl=(-h[0], h[1], h[2]), lean=ln, pel=(0, py, -1.4 * w + 3.4 * s), fl=(-5.4, 0, 1 + 3 * s), fr=(5.4, 0, -1 - 2 * s))
    if hit_(P): q.update(lean=.08, pel=(0, -1, -2), hl=(-13, -1, 2), hr=(13, 0, 2), roll=.10)
    if d: q.update(fall=(1.2 * d ** 1.4, 0, .10 * d, 0, 1.0 * d, -2 * d), pel=(0, -1.6, 0), hl=(-12, -7 + 6 * d, 5), hr=(12, -7 + 6 * d, 5))
    R = Rig(D, q); p = []; B = R.B; lump = lambda c, b, sd: (lambda Q, c=np.array(c, float): ell(c, b)(Q) + .7 * np.sin(Q[:, 0] * 1.0 + sd) * np.sin(Q[:, 1] * 1.1 + sd * 2))
    for k, sx in (('l', -1), ('r', 1)):
        A, kn, f, FR = R.leg[k]; p.append(([(cap(A, kn, 3.1, 2.6), 'ba', ink((al, '-1', None))), (cap(kn, f, 2.7, 2.6), 'ba')], O0, G0, 60)); p.append(([(box((0, -.2, 1.0), (3.0, 1.7, 3.6), .8), 'ba')], f, FR, 9))
        S_1, e, h = R.arm[k]; p.append(([(cap(S_1, e, 2.7, 2.2), 'mu', ink((al, '-1', None))), (cap(e, h, 2.8, 3.6), 'mu', ink((lambda x, y, z, h=h, e=e: np.sin((np.stack([x, y, z], 1) - e) @ ((h - e) / np.linalg.norm(h - e)) * 1.1) > .82, '-1', None)))], O0, G0, 60)); p.append(([(rock((0, 0, 0), (4.4, 4.0, 4.4), .74, 11 + sx), 'ba', ink((lambda x, y, z: y > 2.6, 2, 'mo_')))], h, frame(e, h, B @ V(0, 0, 1)), 9))
        p.append(([(lump((sx * 1.0, 1.2, -.2), (4.8, 3.6, 4.8), 3 + sx), 'mo_')], S_1, B, 9)); p.append(([(lock([(sx * 2.6, -1, z), (sx * 3.4 + .5 * sin(t + z), -4.6, z), (sx * 3.0 + .9 * sin(t + z), -8.2 - z * .4, z)], 1.5, .4), 'mo_') for z in (-2.4, 1.8)], S_1, B, 13))
    p.append(([(ell((0, 6.4, -.4), (7.0, 6.6, 5.6)), 'mu', ink((lambda x, y, z: (z > 2) & (np.abs(np.sin(x * .7 + np.sin(y * .7))) < .10), 0, None))), (ell((0, 1.0, .4), (5.2, 4.4, 4.6)), 'ba'), (lump((0, 10.6, -3.0), (7.6, 4.6, 5.0), 1), 'mo_', ink((lambda x, y, z: np.sin(x * .9) * np.sin(y * 1.3 + z) > .62, '+1', None)))], R.pel, B, 21))
    H, C = R.HR @ rx(-.05), R.H((0, 2.6, 3.2)); mo = .3 + .8 * w + .5 * hit_(P)
    p.append(([(ell((0, 0, 0), (5.4, 5.0, 4.8)), 'ba', ink((lambda x, y, z: (z > 1) & (y < 2.6), 0, None), (lambda x, y, z: (z > 2) & near(y, -3.0, .4 + .5 * mo) & (np.abs(x) < 3), 0, 'mo')))], C, H, 9))
    p.append(([(lambda Q: np.maximum(ell((0, 1.8, -.4), (7.0, 5.6, 6.4))(Q), 1.6 + 1.2 * np.sin(Q[:, 0] * 1.5 + .6) - Q[:, 1]), 'mo_'), *[(lock([(x, 2.4, 4.6), (x * 1.1 + .4 * sin(t + x), -1.2, 5.6), (x * 1.1 + .7 * sin(t + x), -3.6 - l, 5.4)], 1.2, .4), 'mo_') for x, l in ((-4.4, 1.6), (4.6, .8))], (lock([(1, 6, -1), (2.0, 9.6, -1.4), (4.6 + .6 * sin(t), 11.8, -1)], .7, .4), 'mo_'), (sph((5.0 + .6 * sin(t), 12.2, -1), 1.7), 'fl')], C, H, 16))
    return p, [(C + H @ V(sx * 2.4, .1, 4.9), [(0, 0, '#f4fc90'), (0, -1, '#ffffff'), (1, 0, '#d0e840'), (1, -1, '#f4fc90')] if d < .5 else [(0, 0, '#84943c')]) for sx in (-1, 1)]

@mob('GoblinSage', {'ho': ['#1c1420', '#342838', '#544050', '#7c6070', '#ac9098'], 'mk': ['#6c5c58', '#a08c80', '#d8c8b0', '#f8f0d8', '#ffffff'], 'sk': ['#1c3c18', '#34702c', '#5ca03c', '#98d058', '#dcf498'], 'ro': ['#443830', '#74604c', '#a89070', '#d4bc94', '#f4e8c8'], 'wo': ['#3c2418', '#6c4428', '#a06c3c', '#d0a064', '#f4d8a0'], 'fi': ['#3c7c10', '#7ccc28', '#c8f860', '#f4ffb8', '#ffffff'], 'fe': ['#6c1c28', '#b43438', '#e86848', '#fcb080', '#ffe8c0'], **EY}, W=116, H=100, foot=80, yaw=.52, pitch=.13, outline=(16, 12, 18), z=1.24)
def gsage(P):      # 고블린 대주술사: 깃 꽂은 검은 두건 · 뼈빛 가면 · 초록 불 등롱 지팡이
    R, dr, _ = man(P, 'cast', lean=.12, step=4.0); t, w, s, d = P['t'], W_(P), S_(P), D_(P); p = []; B = R.B; limb2(p, R, 'ho', 'sk', hand='sk', foot='sk', r=(2.4, 2.4)); robe(P, R, p, 'ro', (2, 'wo'), (2, 'wo'), h=9.0, r1=6.0)
    p.append(([(lambda q: np.maximum(ell((0, 6.2, -.8), (7.2, 5.8, 5.8))(q), 3.2 + 1.2 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 6) - q[:, 1]), 'ho'), *[(sph((x, 7.0 - abs(x) * .1, 5.0 - abs(x) * .35), 1.0), 'mk') for x in (-3, -1, 1, 3)]], R.pel, B, 14))
    H, C = R.HR @ rx(-.12), R.H((0, 3.6, .8))
    p.append(([(ell((0, 0, 0), (5.0, 5.0, 4.6)), 'sk')], C, H, 9)); ears(p, C, H, 'sk', 8.0, .6, 2.4)
    p.append(([(lambda q: np.maximum(ell((0, -.4, .7), (4.9, 5.4, 5.0))(q), 1.2 - q[:, 2]), 'mk', ink((lambda x, y, z: (np.abs(np.abs(x) - 2.0) < 1.25) & near(y, .3, 1.3), 0, 'mo'), (lambda x, y, z: near(y, -3.2, .5 + .5 * w) & (np.abs(x) < 2.0), 0, 'mo'), (lambda x, y, z: near(x, 0, .5) & (y > 1.8), 1, 'fe')))], C, H, 11))
    p.append(([(lambda q: np.maximum(ell((0, 1.4, -.8), (6.3, 6.0, 6.0))(q), 2.0 + .10 * q[:, 0] ** 2 * -.4 - .35 * (q[:, 2] < 0) * -q[:, 2] - q[:, 1]), 'ho', ink((lambda x, y, z: (y < 3.0) & (z > 1), 3, None))), (lock([(0, 6.0, -1.0), (-.8, 9.0, -3.0), (-3.0 + .5 * sin(t), 9.6, -5.6)], 2.6, .5), 'ho'), *[(lock([(sx, 6.0, -1.4), (sx * 1.5 + 1.0, 11.0, -2.6), (sx * 2.2 + 2.4 + .5 * sin(t + sx), 14.6 - abs(sx) * .8, -4.2)], 1.6, .4), 'fe' if sx else 'mk') for sx in (-1.4, 0, 1.4)]], C, H, 17))
    g = 1 + .35 * w; f = .5 * sin(t * 2); pole(p, R.arm['r'][2], dr, -10, 9.6, .95, 'wo', [(lock([(0, 9, 0), (-2.6, 12, 0), (-1.8, 15.6, 0), (1.4, 16.4, 0)], .9, .7), 'wo'), (ell((1.4, 12.4, 0), (2.7 * g, 2.9 * g, 2.6 * g)), 'fi', ink((lambda x, y, z: np.hypot(x - 1.4, y - 12.0) < 1.7 * g, 3, None))), (lock([(1.4, 14, 0), (1.8 + f, 17 + 2 * w, 0), (1.0 - f, 19 + 3 * w, 0)], 1.4 * g, .2), 'fi')], R.front)
    if w > .6 or s > .5: p.append(([(lock([(0, 1.4, .6), (.4, 3.8, .8), (0, 6.4, .4)], 2.2, .3), 'fi', ink((lambda x, y, z: np.abs(x) < 1, 3, None)))], R.arm['l'][2], G0, 9))
    c = '#c8f860' if d < .5 else '#3c2c30'; return p, [(C + H @ V(sx * 2.0, .3, 5.6), [(0, 0, c), (0, -1, c)]) for sx in (-1, 1)]
if __name__ == '__main__': main()
