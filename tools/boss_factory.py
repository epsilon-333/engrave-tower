"""70층 공장관리자 동작 (shardQueen · u_factory3): 주황 안전모 · 방독면의 보라 렌즈 · 긴 작업 외투 · 쇠사슬 주먹 · 커다란 렌치   python3 tools/boss_factory.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(132, 112, 62, 96, {
    'co': ['#16121e', '#262032', '#3a3048', '#544664', '#766688'], 'hm': ['#7a3c1c', '#b05e28', '#dc8a3c', '#f4b464', '#ffe0a4'], 'ir': ['#1e1c28', '#3a3848', '#5e5c70', '#8c8a9c', '#c4c2cc'],
    'el': ['#4a1c9c', '#7c3ce4', '#b080ff', '#e4d0ff', '#ffffff'], 'sh': ['#4c3c54', '#74607c', '#a08aa0', '#c4b0c0', '#e4d4dc'],
}, outline=(12, 9, 18), yaw=.68, pitch=.16, rim=('co', 'hm', 'ir'))
D = dict(hip=18.5, hw=4.4, sh=(11.0, 15.5), neck=16.0, arm=(9.0, 9.2), leg=(9.6, 9.0), ank=2.2)
M = Moves(D, {'st': (.2, .9, .4), 'cp': (0, 0, -3), 'wr': 1, 'off': 0}, lean=.16, L=(-1.35, -.1, .25), R=(1.45, .2, .35), F=(-.25, .3, 1))
def build(P):
    R = Rig(D, P); R.HR = R.B @ ry(-0.36) @ euler(P['head']); p = []; ph = P['ph']; g = P['lit']; cp = V(*P['cp']); E1 = 2 + min(2, g)
    p.append(([(box((0, 8.6, 0), (9.0, 8.0, 5.8), 2.0, .26), 'co', ink((lambda x, y, z: (z > 2) & near(x, 0, .5), 0, None), (lambda x, y, z: (z > 2) & (np.abs(x) > 5) & near(y - np.abs(x) * .2, 6.5, 1.6), 1, None), (lambda x, y, z: (z > 2) & near(np.abs(x) - (y - 6) * .5, 1.6, .7) & (y > 8), 2, 'sh'), (lambda x, y, z: near(x * .7 + y, 9.0, 1.0), 1, 'ir'), (lambda x, y, z: near(x * .7 + y, 9.0, .35), 3, 'ir'))),
              (box((0, .8, 0), (6.6, 2.2, 5.0), .8), 'ir', ink((lambda x, y, z: (z > 3) & (np.abs(x) < 1.8), 2, 'hm'), (lambda x, y, z: near(np.sin(x * 1.1), 1, .1), 0, None))), (box((0, 10, -6.4), (6.0, 6.6, 2.8), .8), 'ir', ink((lambda x, y, z: near(y, 10, .5) | near(np.abs(x), 3, .4), 0, None), (lambda x, y, z: (z < -8) & (np.hypot(x, y - 12) < 2), E1, 'el')))], R.T((0, 0, 0)), R.B, 24))
    for sx in (-1, 1): p.append(([(cap((0, 0, 0), (0, 7.6, -1.6), 1.7, 1.9), 'ir', ink((lambda x, y, z: y > 7, 0, None), (lambda x, y, z: near(y, 4.6, .7), 2, 'hm')))], R.T((sx * 4.0, 15.4, -6.6)), R.B @ rz(-sx * .18), 11))   # 등의 배기관
    # 외투 자락 (앞이 트였다)
    rows = []
    for j in range(5):
        t = j / 4; row = []
        for i in range(9):
            a = (i / 8 * 2 - 1) * 2.45 + pi; rr = 5.8 + 5.2 * t; row.append(V(sin(a) * rr * 1.05 + cp[0] * t * t, 1.6 - 14.5 * t + cp[1] * t * t * 1.2 + ((1.8 if i % 2 else -1) if j == 4 else 0), cos(a) * rr * .85 + cp[2] * t ** 1.3 + sin(ph + t * 3 + i) * .9 * t))
        rows.append(row)
    p.append(([(cloth(rows, .8), 'co', ink((lambda x, y, z: y < -11, 1, 'sh'), (lambda x, y, z: np.sin(np.arctan2(x, z) * 6) > .6, 1, None)))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * .5) @ rx(P['lean'] * .4), 34))
    # 방독면 + 안전모
    p.append(([(ell((0, 4.6, .2), (5.6, 5.8, 5.6)), 'co', ink((lambda x, y, z: x > -99, 1, None))), (box((0, 3.2, 4.6), (3.6, 3.2, 2.2), 1.0, .2), 'ir', ink((lambda x, y, z: near(np.sin(y * 2.2), 1, .3) & (np.abs(x) < 2.2) & (y < 3.6), 0, None))), *[(cap((sx * 3.2, 1.8, 4.6), (sx * 5.2, 1.0, 6.4), 1.9, 2.1), 'ir', ink((lambda x, y, z: z > 6.8, 1, 'hm'))) for sx in (-1, 1)],
              *[(sph((sx * 2.6, 6.0, 4.8), 2.5), 'el', ink((lambda x, y, z: x > -99, 1 if P['eye'] == 0 else E1, None), (lambda x, y, z, sx=sx: np.hypot(x - sx * 2.5 + .6, y - 6.8) < .8, 4, None))) for sx in (-1, 1)]], R.neck, R.HR, 16))
    p.append(([(lambda q: np.maximum(np.linalg.norm(q * V(1, 1.12, .92) - V(0, 0, 0), axis=1) - 8.4, -q[:, 1] - .2), 'hm', ink((lambda x, y, z: near(x, 0, 1.3), 3, None), (lambda x, y, z: near(np.abs(x), 1.9, .4), 1, None), (lambda x, y, z: (y < 1.6) & (z < 0), 1, None), (lambda x, y, z: (np.hypot(x - 4.6, y - 4) < 1.3) & (z > 0), 0, None))), (lambda q: np.maximum(np.hypot(q[:, 0], (q[:, 2] - 1.6) * .82) - 9.4, np.abs(q[:, 1]) - .8), 'hm', ink((lambda x, y, z: x > -99, 1, None))), (box((0, 3.6, 8.6), (2.4, 2.0, 1.2), .5), 'ir', ink((lambda x, y, z: (z > 9) & (np.hypot(x, y - 3.6) < 1.5), E1 + (0 if g else 1), 'el')))], R.H((0, 9.4, -.6)), R.HR @ rx(-.06), 17))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; F = frame(e, h, fr)
        p.append(([(rock((0, .8, 0), (4.8, 4.0, 4.8), .8, 51), 'ir' if sx < 0 else 'co', ink((lambda x, y, z: near(y, -.6, .45), 0, None), (lambda x, y, z: (np.hypot(x, z - 3) < 1) & (y > 2), 2, 'hm')))], s, R.B, 9)); p.append(([(cap((0, 0, 0), (0, 9, 0), 2.7, 2.5), 'co')], s, frame(s, e, fr), 14))
        if sx < 0:   # 왼팔: 쇠로 된 큰 주먹 (사슬 로켓)
            q = [(cap((0, 0, 0), (0, 6.5, 0), 3.0, 4.2), 'ir', ink((lambda x, y, z: near(y, 2.4, .5), 0, None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 3), 1, .2) & (y > 3), E1, 'el')))]
            if not P['off']: q.append((rock((0, 11.6, .4), (5.4, 5.0, 5.2), .82, 52), 'ir', ink((lambda x, y, z: near(np.sin(x * 1.3), 1, .12) & (y > 11), 0, None), (lambda x, y, z: near(y, 9.4, .7), 2, 'hm'), (lambda x, y, z: (y > 15), 3, None))))
            p.append((q, e, F, 22))
        else: p.append(([(cap((0, 0, 0), (0, 6.6, 0), 2.6, 3.0), 'co', ink((lambda x, y, z: near(y, 5.6, .8), 2, 'sh'))), (rock((0, 9.2, 0), (2.9, 2.8, 2.9), .84, 53), 'hm', ink((lambda x, y, z: x > -99, 1, None)))], e, F, 15))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1)
        p.append(([(cap((0, 0, 0), (0, np.linalg.norm(kn - a), 0), 3.6, 3.0), 'co')], a, frame(a, kn, kf), 15)); p.append(([(cap((0, 0, 0), (0, np.linalg.norm(f - kn), 0), 3.0, 3.3), 'co', ink((lambda x, y, z: y > 4.4, 1, 'ir'), (lambda x, y, z: near(y, 4.8, .5), 3, 'ir'))), (box((0, 0, 2), (2.2, 2.2, 1.4), .5), 'ir')], kn, frame(kn, f, kf), 13)); p.append(([(cap((0, 0, -.8), (0, -.4, 3.8), 2.8, 2.6), 'ir', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: z > 4.4, 3, None)))], f, FR, 10))
    if P['wr']:
        G = R.arm['r'][2]; Q = frame((0, 0, 0), R.B @ V(*P['st']), R.front)
        hd = lambda q: np.maximum(np.maximum(np.hypot(q[:, 1] - 20, q[:, 2]) - 7.6, np.abs(q[:, 0]) - 1.8), -np.maximum(np.abs(q[:, 2] - .4) - 2.9, 18.2 - q[:, 1]))
        p.append(([(box((0, 2, 0), (1.3, 13.5, 2.0), .5), 'ir', ink((lambda x, y, z: near(z, 0, .6) & (y > 0) & (y < 12), 0, None), (lambda x, y, z: y < -4, 1, 'hm'), (lambda x, y, z: near(np.sin(y * 1.6), 1, .2) & (y < -4), 0, 'hm'))), (hd, 'ir', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z: np.hypot(y - 20, z) > 6.4, 4, None), (lambda x, y, z: (y < 17) & (np.abs(z) < 2), 1, None), *([(lambda x, y, z: np.hypot(y - 20, z) < 4, 3, 'el')] if g else [])))], G, Q, 30))
    return p, R
def render(P): return L.down(*L.march(build(P)[0]))[0]
def frames():
    M.idle(cp=(0, 0, -3)); M.run(lean=.2, cp=(0, 4, -9), arm=.35); U_ = dict(st=(.1, 1, -.2), lit=1); G_ = dict(st=(.1, .9, .5), lit=2, cp=(0, 8, -8))
    M.jab('punch', -1, w=dict(cp=(0, 1, -4)), k=dict(cp=(0, 5, -9)))
    c = [M.p(pel=(0, -3, 4), twist=t, lean=.4, eye=2, st=st, ph=i, cp=(0, 5, -8), F=f, L=l, R=r, head=(-.25, -t * .7, 0)) for i, (t, l, r, st, f) in enumerate(((.7, (-.3, .85, 1), (1.4, .7, -.3), (.3, 1, -.5), (.5, -.5, 0)), (-.7, (-1.3, .7, -.2), (.2, .75, .95), (-.2, .3, 1), (-.5, .5, 0)), (.75, (-.2, .95, 1), (1.4, .8, -.3), (.3, 1, -.5), (.5, -.5, 0)), (-.9, (-1.4, .6, -.2), (0, .6, .95), (-.4, .2, 1), (-.5, .55, 0))))]
    M.A['combo'] = seq(M.p(twist=-.3, L=(-1.3, .7, -.1), eye=2), M.p(pel=(0, -3, -3), twist=-.8, lean=.3, eye=2, L=(-1.4, .9, -.5), R=(.5, .7, .6), F=(-.4, .3, 0)), *c, (M.p(), 1)); M.beat['combo'] = 2
    M.point('rocket', -1, y=.9, w=dict(lit=1), k=dict(off=1, cp=(0, 5, -8))); M.smash('zap', w=U_, k=G_); M.point('lasers', 1, y=1.0, w=U_, k=dict(st=(0, .2, 1), lit=2, cp=(0, 5, -8))); M.stomp('spikes', w=dict(lit=1), k=dict(cp=(0, 7, -7))); M.spin('spin', w=U_, k=dict(st=(.8, .3, 0), lit=2, cp=(-5, 7, -7)))
    M.sky('drones', -1, w=dict(lit=1), k=dict(lit=1, cp=(0, 6, -8))); M.sweep('oil', 1, y=.4, w=dict(st=(.5, .7, -.6)), k=dict(st=(-.1, .2, 1), cp=(-4, 4, -8))); M.kneel('grid', -1, w=dict(lit=1), k=G_); M.smash1('press', -1, w=dict(lit=1), k=dict(cp=(0, 8, -7))); M.sky('missiles', 1, w=U_, k=dict(st=(0, .4, 1), cp=(0, 7, -8)))
    M.push('magnet', w=dict(lit=1, st=(.5, 1, 0)), k=dict(st=(.6, .8, 0), lit=2, cp=(0, 5, -9))); M.kneel('shutter', 1, w=U_, k=dict(st=(0, -1, .3), cp=(0, 8, -7))); M.roar('overload', w=dict(lit=1), k=dict(st=(.6, .9, 0), lit=2, cp=(0, 11, -7))); M.hit(st=(.6, .6, .2)); M.death(pel=-10.5, lie=1.25, st=(.8, .2, .7)); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'factory3', 'u_factory3')
