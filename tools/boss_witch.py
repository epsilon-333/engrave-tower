"""15층 늪 마녀 동작 (bogHag · u_witch3): 길게 휘어 늘어진 뾰족모자 · 모자에 박힌 외눈 · 초록 구슬 나무 지팡이 · 갈고리 손   python3 tools/boss_witch.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
from boss_necro import many_
setup(124, 108, 60, 92, {
    'pu': ['#2a1c38', '#42305a', '#604880', '#8264a0', '#ac8cc0'], 'dk': ['#121018', '#1e1a28', '#302a3c', '#463e52', '#645a6c'], 'gr': ['#2c4020', '#4a6430', '#708c44', '#9cb860', '#ccdc8c'],
    'or': ['#2c7a20', '#4cb030', '#86e04c', '#d0ff90', '#ffffff'], 'wd': ['#2a2020', '#4a3a34', '#6c584c', '#8e7864', '#b09a80'], 'ey': ['#8a7468', '#c8b4a0', '#f0e4d0', '#fffaf0', '#ffffff'],
}, outline=(14, 10, 20), yaw=.66, pitch=.16, rim=('pu', 'gr', 'wd'))
D = dict(hip=13.0, hw=3.4, sh=(7.4, 10.5), neck=11.0, arm=(7.6, 8.0), leg=(6.4, 6.2), ank=1.6)
M = Moves(D, {'st': (.1, 1, .1), 'cp': (0, 0, -5)}, lean=.3, L=(-1.4, .45, .75), R=(1.7, .6, .5), F=(-.2, .25, 0), step=.4)
def build(P):
    R = Rig(D, P); R.HR = R.B @ ry(-0.42) @ euler(P['head']); p = []; ph = P['ph']; g = P['lit']; cp = V(*P['cp']); mv = ((P['fl'][2] + P['fr'][2]) * .3, 0); hem = max(4, R.pel[1] - .4)
    p.append(([(skirt(hem, 4.8, 9.2, (0, mv[0]), ph, 6, 4.4), 'pu', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 6 + ph) > .5, 1, None), (lambda x, y, z: near(x, -.4, 2.2 - y * .06) & (z > 0), 1, 'dk'), (lambda x, y, z: (np.hypot(x - 5, y + 6) < 2) & (z > 0), 2, 'gr'), (lambda x, y, z: (np.hypot(x + 6, y + 9) < 1.7), 1, 'gr'), (lambda x, y, z: y < -hem + 1.6, 1, 'gr')))], R.T((0, 1.4, 0)), R.G @ ry(P['twist'] * .5), 26))
    for k, sx in (('l', -1), ('r', 1)): a, kn, f, FR = R.leg[k]; p.append(([(cap((0, .2, -.6), (0, 0, 3.0), 2.2, 2.0), 'dk')], f, FR, 7))
    p.append(([(ell((0, 6.4, 0), (6.6, 6.6, 5.6)), 'dk', ink((lambda x, y, z: near(np.abs(x) + y * .4, 5.4, .6) & (z > 0), 2, 'gr'))), (tor((0, 1.2, 0), 4.8, 1.2), 'wd'), (tor((0, 9.6, .4), 5.4, 2.4), 'pu', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 6 + y) > .6, 1, None)))], R.T((0, 0, 0)), R.B, 16))
    # 얼굴은 모자 그늘 · 매부리코 · 초록 눈
    p.append(([(ell((0, 3.6, .8), (5.0, 5.2, 5.0)), 'dk', ink((lambda x, y, z: x > -99, 0, None))), (lock([(0, 3.4, 5), (0, 2.4, 8.2), (0, .6, 9.2)], 1.5, .5), 'gr'), (lock([(0, -.4, 4), (0, -1.6, 6.4)], 1.8, .6), 'gr')], R.neck, R.HR, 14))
    HR = R.HR @ rz(-.08) @ rx(-.05); B = R.H((0, 6.6, 0)); s1 = sin(ph + .5) * 1.6
    p.append(([(lambda q: np.maximum((np.hypot(q[:, 0], q[:, 2]) - 12.4 - np.sin(np.arctan2(q[:, 0], q[:, 2]) * 5) * 1.1) * .8, np.abs(q[:, 1] + np.hypot(q[:, 0], q[:, 2]) * .10 - .6 + np.sin(np.arctan2(q[:, 0], q[:, 2]) * 3 + 1) * .5) - 1.0), 'pu', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .8, 1, None), (lambda x, y, z: np.hypot(x, z) > 11.6, 3, None), (lambda x, y, z: (np.hypot(x + 7, z - 5) < 2.4), 2, 'gr')))], B, HR, 17))
    hat = [(0, 1, 0), (0, 7, -.6), (0, 13, -2.4), (.4, 18.6, -1.0), (1.4, 21.6, 4.0 + s1 * .5), (2.0, 20.0, 9.4 + s1), (2.2, 14.6, 12.0 + s1 * 1.4)]; r = [8.0, 6.4, 5.0, 3.9, 3.0, 2.1, 1.0]
    S_ = [cap(hat[i], hat[i + 1], r[i], r[i + 1]) for i in range(6)]
    p.append(([(many_(S_), 'pu', ink((lambda x, y, z: near(y, 2.4, 1.3) & (z < 9.5), 2, 'gr'), (lambda x, y, z: near(y, 2.4, 1.3) & (z < 9.5) & (np.sin(x * 1.2) > .3), 1, 'gr'), (lambda x, y, z: (z > 10.4) & (y < 17.5), 2, 'gr'), (lambda x, y, z: near(np.sin(y * .8 + x * .3 + z * .2), 1, .06), 1, None))),
              (ell((1.0, 7.0, 5.6), (4.4, 4.4, 3.0)), 'ey', ink((lambda x, y, z: np.hypot(x - 1.0, y - 7) > 3.6, 1, None)))], B, HR, 34))
    rows = []
    for j in range(5):
        t = j / 4; row = []
        for i in range(7):
            u = i / 6 * 2 - 1; row.append(V(u * (6.4 + 6.5 * t) + cp[0] * t * t, 10 - 18.5 * t + cp[1] * t * t * 1.3 + ((3.4 if i % 2 else -1.8) if j == 4 else 0), -3.6 - 3 * t + cp[2] * t ** 1.3 + sin(ph + t * 4 + u * 2.4) * 1.5 * t))
        rows.append(row)
    p.append(([(cloth(rows, .8), 'pu', ink((lambda x, y, z: np.sin(x * .9) > .4, 1, None), (lambda x, y, z: (np.sin(x * .55 + y * .4) > .75), 1, 'gr')))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * .8) @ rx(P['lean'] * .5), 42))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; F = frame(e, h, fr)
        p.append(([(cap((0, 0, 0), (0, 7.6, 0), 2.6, 2.4), 'pu')], s, frame(s, e, fr), 12))
        p.append(([(lambda q: np.maximum((np.hypot(q[:, 0], q[:, 2] + np.clip(q[:, 1], 0, 8) * .3) - (2.1 + np.clip(q[:, 1], 0, 6) * .36)) * .8, np.maximum(-q[:, 1] - 1, q[:, 1] - 4.8 + np.sin(np.arctan2(q[:, 0], q[:, 2]) * 4) * .9)), 'pu', ink((lambda x, y, z: y > 3.8, 3, None))), (cap((0, 3, 0), (0, 7, 0), 1.3, 1.4), 'gr')], e, F, 12))
        p.append(([(many_([cap((0, -1, 0), (0, .6, 0), 1.5, 1.7)] + [lock([(d * .9, .8, .4), (d * 2.0, 3.6, .6), (d * 1.9, 5.4, 3.0)], 1.0, .35) for d in (-1.2, 0, 1.2)]), 'gr', ink((lambda x, y, z: y > 4.2, 0, None)))], h, F, 9))
    G = R.arm['r'][2]; Q = frame((0, 0, 0), R.B @ V(*P['st']), R.front)
    tw = [lock([(0, 11, 0), (a * 3.8, 14, 0), (a * 5.4, 18.4, 0), (a * 3.8, 22.6, .4), (a * 1.0, 24.4, .8)], 1.7, .5) for a in (-1, 1)] + [lock([(0, 11, 0), (0, 14, -3.8), (0, 19, -4.8), (0, 22.6, -3)], 1.5, .4), lock([(2.6, 13, 0), (5.6, 13.4, 0), (7.4, 16, 0)], .9, .3)]
    p.append(([(many_([lock([(0, -14, 0), (.8, -6, 0), (-.5, 2, 0), (.3, 11, 0)], 1.1, 1.6)] + tw), 'wd', ink((lambda x, y, z: np.sin(y * .9 + x) > .6, 1, None))), (sph((0, 18.2, 0), 4.0 + g * .6), 'or', ink((lambda x, y, z: x > -99, 2 if not g else 3, None), (lambda x, y, z: (x > .8) | (y < 16.4), 1 if not g else 2, None), (lambda x, y, z: np.hypot(x + 1.4, y - 19.8) < 1.2, 4, None)))], G, Q, 30))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if (f @ L.VIEW[2]) > .1 and P['eye'] is not None:
        HR = R.HR @ rz(-.08) @ rx(-.05); q = R.H((0, 6.6, 0)) + HR @ V(1.0, 7, 8.6); K = '#1a1020'; e = P['eye']
        d = [(0, y, K) for y in (-1, 0, 1)] + [(1, y, K) for y in (-1, 0, 1)] + ([(0, 0, '#9cff50'), (1, 0, '#9cff50')] if e == 2 else []) if e else [(x, 0, K) for x in range(-2, 4)]
        stamp(img, part, None, q, d, True); c = '#e8ff90' if e == 2 else '#8cc850'
        if e: 
            for sx in (-1, 1): stamp(img, part, None, R.H((sx * 2.0, 4.0, 5.6)), [(0, 0, c), (1 if sx < 0 else -1, 0, c)], False or True)
    return img
def frames():
    M.idle(cp=(0, 0, -6)); M.run(lean=.12, cp=(0, 3, -10), arm=.2); U_ = dict(st=(.1, 1, -.2), lit=1, cp=(0, 1, -6)); C_ = dict(st=(.1, 1, .15), lit=1, cp=(0, 9, -9)); F_ = dict(st=(0, .5, 1), lit=1, cp=(0, 6, -11))
    M.sweep('melee', 1, y=.65, w=dict(st=(.6, .7, -.6), cp=(3, 1, -7)), k=dict(st=(-.1, .3, 1), cp=(-5, 5, -10))); M.kneel('bind', -1, w=U_, k=C_); M.smash1('swamp', 1, w=U_, k=C_); M.sky('roots', -1, w=U_, k=dict(st=(.3, 1, 0), lit=1, cp=(0, 9, -9)))
    M.breath('spray', w=dict(st=(.3, 1, 0)), k=dict(st=(.5, 1, 0), lit=1, cp=(0, 6, -11))); M.spin('circle', w=U_, k=dict(st=(.7, .6, 0), lit=1, cp=(-5, 8, -9))); M.point('orbs', 1, w=U_, k=F_); M.push('orbFan', w=U_, k=F_); M.roar('ring', w=U_, k=dict(st=(.6, .9, 0), lit=1, cp=(0, 11, -9))); M.smash('wave', w=U_, k=C_)
    M.A['rise'] = seq(M.p(pel=(0, -6, 0), lean=.8, eye=0), (M.p(pel=(0, 0, 0), lean=-.1, eye=2, lit=1, L=(-1.6, 1.5, .2), R=(1.6, 1.4, .2), cp=(0, 8, -8)), 1), M.p()); M.hit(st=(.5, 1, .2)); M.death(pel=-7.5, lie=1.2, st=(.7, .3, .8), cp=(0, 0, -3)); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'witch3', 'u_witch3')
