"""5층 가면 족장 동작 (climbChief · u_chief3): 큰 해골 가면 · 뿔 · 붉은 볏 · 두건과 붉은 망토 · 뼈도끼 지팡이   python3 tools/boss_mask.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(116, 96, 56, 82, {
    'bn': ['#7a5a50', '#b8988a', '#e4d0ba', '#f8ecd8', '#ffffff'], 'hd': ['#2c1c1e', '#4a3030', '#6a4844', '#8a645a', '#aa8674'], 'rd': ['#5a1826', '#8c2834', '#bc3e40', '#e06050', '#f49a78'],
    'sk': ['#7a4a40', '#b0705a', '#dc9c7c', '#f0c0a0', '#ffe0c8'], 'dk': ['#160f16', '#241820', '#38262c', '#50383a', '#6c504c'], 'wd': ['#2c1a18', '#4a2e26', '#6c4838', '#8c6450', '#ac846c'], 'vo': ['#5a1ea0', '#8a3ce0', '#c070ff', '#ecc0ff', '#ffffff'],
}, outline=(20, 12, 18), yaw=.62, pitch=.17, rim=('bn', 'hd', 'rd', 'sk'))
D = dict(hip=10.5, hw=3.8, sh=(8.2, 10.0), neck=10.0, arm=(6.6, 6.6), leg=(5.6, 5.4), ank=1.8)
M = Moves(D, {'st': (.1, 1, .05), 'cp': (0, 0, -5)}, lean=.14, L=(-1.3, .3, .3), R=(1.75, .45, .5), F=(-.2, .3, .5))
def build(P):
    R = Rig(D, P); R.HR = R.B @ ry(-0.34) @ euler(P['head']); p = []; ph = P['ph']; g = P['lit']; cp = V(*P['cp'])
    p.append(([(ell((0, 5.0, 0), (7.6, 7.2, 6.4)), 'dk', ink((lambda x, y, z: (z > 0) & (np.abs(x) + np.abs(y - 4.6) < 3), 2, 'bn'), (lambda x, y, z: y < .6, 1, 'rd'))), (tor((0, .6, 0), 6.0, 1.5), 'hd', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 9) > .5, 1, None)))], R.T((0, 0, 0)), R.B, 17))
    for i, sx in enumerate((-1, 0, 1)): p.append(([(box((0, -2.8, 0), (2.4, 3.6, .8), .4, -.2), 'rd' if sx == 0 else 'hd', ink((lambda x, y, z: y < -5.2, 3, 'bn')))], R.T((sx * 3.6, .4, 4.2 - abs(sx) * .8)), R.G @ ry(P['twist'] * .7 + sx * .5) @ rx(-.15 - .2 * sin(ph + i)), 8))
    # 뼈 목걸이
    p.append(([(tor((0, 0, 0), 6.4, 1.3), 'bn', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 8) > .1, 1, None)))], R.T((0, 8.8, .6)), R.B @ rx(.25), 9))
    # 머리: 두건 + 커다란 해골 가면
    H = R.H((0, 0, 0)); jaw = 1.6 if P['mouth'] else 0
    p.append(([(ell((0, 8.0, -1.4), (10.2, 9.8, 9.2)), 'hd', ink((lambda x, y, z: near(y - x * .12, 13.4, .5), 1, None), (lambda x, y, z: near(np.sin(x * .7 + y * .2), 1, .06), 1, None))), (lock([(0, 16, -3), (0, 18.4, -7), (0, 16, -11)], 4.4, 1.2), 'hd')], H, R.HR, 26))
    mk = [(rock((0, 8.2, 5.2), (8.4, 7.2, 4.6), .80, 41), 'bn', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (x > 6.4) | (y < 2.6), 1, None), (lambda x, y, z: (y > 12.6) | (x < -6.8), 3, None), (lambda x, y, z: (z > 5) & (np.hypot((np.abs(x) - 3.5) * .95, y - 7.4) < 2.9), 0, 'dk'), (lambda x, y, z: (z > 5) & (np.abs(x) < 1.0) & near(y, 4.6, 1.1), 0, 'dk'),
              (lambda x, y, z: (z > 4) & near(y - np.abs(x) * .35, 11.6, .75), 2, 'rd'), (lambda x, y, z: (z > 4) & near(np.abs(x), 6.6, .7) & (y < 7), 2, 'rd'), (lambda x, y, z: (z > 4) & (np.abs(x) < 1.2) & (y > 12), 2, 'rd'), (lambda x, y, z: near(x + 4.4 + np.sin(y * 1.7) * .6, 0, .35) & (y > 9.5), 1, None))),
          (box((0, 1.6 - jaw, 6.8), (5.2, 2.0, 2.8), .6), 'bn', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (z > 6) & (np.sin(x * 2.1) > .5), 0, 'dk')))]
    p.append((mk, H, R.HR, 20))
    for sx in (-1, 1): p.append(([(lock([(sx * 8.0, 10.5, 2), (sx * 12.0, 11.4, 2), (sx * 14.4, 14.8, 2.6), (sx * 13.8, 19.4, 4)], 3.0, .4), 'bn', ink((lambda x, y, z: near(np.sin((np.abs(x) + y) * .9), 1, .15), 1, None)))], H, R.HR, 26))
    sw = sin(ph) * 1.2
    for i, (a, h) in enumerate(((-.5, 11), (-.1, 14), (.3, 12), (.7, 9))): p.append(([(lock([(0, 0, 0), (0, h * .5, -1 - i), (sw, h, -4 - i * 2)], 2.2, .5), 'rd', ink((lambda x, y, z, h=h: y > h * .7, 1, None), (lambda x, y, z: near(x, .2, .4), 3, None)))], R.H((0, 15.5, 1.5 - i * 2.4)), R.HR @ rx(a * .8 - .2), 16))
    rows = []
    for j in range(5):
        t = j / 4; row = []
        for i in range(7):
            u = i / 6 * 2 - 1; row.append(V(u * (7 + 5.5 * t) + cp[0] * t * t, 9.5 - 17.5 * t + cp[1] * t * t * 1.3 + ((3.0 if i % 2 else -1.4) if j == 4 else 0), -4.0 - 3 * t + cp[2] * t ** 1.3 + sin(ph + t * 4 + u * 2.4) * 1.4 * t))
        rows.append(row)
    p.append(([(cloth(rows, .8), 'rd', ink((lambda x, y, z: np.sin(x * .9) > .55, 1, None), (lambda x, y, z: near(y + np.abs(x) * .1, 4, .7), 2, 'hd')))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * .8) @ rx(P['lean'] * .5), 40))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front
        p.append(([(ell((0, 0, 0), (3.6, 3.2, 3.6)), 'hd')], s, R.B, 7)); p.append(([(cap((0, 0, 0), (0, 6.6, 0), 2.2, 2.0), 'sk')], s, frame(s, e, fr), 11))
        F = frame(e, h, fr); p.append(([(cap((0, 0, 0), (0, 5.4, 0), 2.0, 2.4), 'sk', ink((lambda x, y, z: (y > 1.4) & (y < 4.6), 2, 'bn'), (lambda x, y, z: near(np.sin(y * 2.4), 1, .3) & (y > 1.4) & (y < 4.6), 1, 'bn'))), (rock((0, 7.0, 0), (2.7, 2.6, 2.7), .84, 3), 'sk' if not (g and sx < 0) else 'vo')], e, F, 13))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1)
        p.append(([(cap((0, 0, 0), (0, np.linalg.norm(kn - a), 0), 3.0, 2.6), 'hd')], a, frame(a, kn, kf), 11)); p.append(([(cap((0, 0, 0), (0, np.linalg.norm(f - kn), 0), 2.5, 2.5), 'sk', ink((lambda x, y, z: near(y, 2.8, .8), 2, 'bn')))], kn, frame(kn, f, kf), 10)); p.append(([(cap((0, 0, -.6), (0, -.3, 2.8), 2.2, 2.2), 'sk', ink((lambda x, y, z: (z > 3.2) & (np.sin(x * 2.6) > .5), 1, None)))], f, FR, 8))
    # 뼈도끼 지팡이
    G = R.arm['r'][2]; S_ = frame((0, 0, 0), R.B @ V(*P['st']), R.front); gl = [(ell((0, 21.5, 3), (2, 2, 2)), 'vo')] if 0 else []
    ax = lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - 1.1, np.hypot(q[:, 1] - 18.6, q[:, 2] - 1.5) - 7.6), np.maximum(3.6 - np.hypot(q[:, 1] - 18.6, (q[:, 2] - 1.5) * 1.0) - 1.6, 1.8 - q[:, 2] + np.abs(q[:, 1] - 18.6) * .3))
    p.append(([(cap((0, -13, 0), (0, 21, 0), 1.0, 1.1), 'wd', ink((lambda x, y, z: near(np.sin(y * .9), 1, .15), 1, 'rd'))), (ax, 'bn', ink((lambda x, y, z: np.hypot(y - 18.6, z - 1.5) > 6.4, 4 if not g else 2, None if not g else 'vo'), (lambda x, y, z: np.sin(np.arctan2(y - 18.6, z - 1.5) * 9) > .85, 1, None))), (ell((0, 19, -1.6), (2.6, 2.6, 2.8)), 'bn', ink((lambda x, y, z: (np.hypot(y - 19.4, z + 2) < 1), 1 if g else 0, 'vo' if g else 'dk'))), (lock([(0, 20, -3), (0, 21, -6), (0, 24, -8)], 1.6, .3), 'bn'),
               *[(lock([(0, 14, -.8), (sw * .5, 10 - q, -2.4), (sw, 6.4 - q * 1.6, -3.0 - q)], .9, .6), 'rd') for q in (0, 1.6)]], G, S_, 30))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if (f @ L.VIEW[2]) > .1 and P['eye']:
        c = ('#ffffff', '#d890ff') if P['eye'] == 2 else ('#ffb060', '#d8502c')
        for sx in (-1, 1): stamp(img, part, None, R.H((sx * 3.5, 7.2, 9.4)), [(0, 0, c[0]), (1 if sx < 0 else -1, 0, c[1]), (0, 1, c[1])], True)
    return img
def frames():
    M.idle(cp=(0, 0, -6)); M.run(lean=.22, cp=(0, 3, -11), arm=.3); U_ = dict(st=(.1, 1, -.4), cp=(0, 1, -5)); C_ = dict(st=(.15, 1, 0), lit=1, cp=(0, 9, -10))
    M.sweep('swing', 1, y=.75, w=dict(st=(.7, .7, -.7), cp=(4, 1, -6)), k=dict(st=(-.1, .3, 1), cp=(-5, 5, -10)))
    M.roar('roar', w=dict(st=(.2, 1, .3)), k=dict(st=(.7, .9, 0), cp=(0, 11, -9))); M.leap('hop', w=U_, k=dict(st=(.1, .6, -.8), cp=(0, 9, -7)), Rd=(.6, .5, .9)); M.leap('jumps3', w=U_, k=dict(st=(.1, .7, -.7), cp=(0, 10, -7)), Rd=(.6, .5, .9))
    M.rush('charge', w=dict(st=(.3, .4, 1)), k=dict(st=(.3, .25, 1), cp=(0, 7, -13))); M.point('curse', 1, y=.9, w=U_, k=dict(st=(0, .5, 1), lit=1, cp=(0, 5, -10))); M.point('voidfire', -1, w=dict(st=(.2, 1, 0), lit=1), k=dict(st=(.2, 1, 0), lit=1, cp=(0, 5, -10)))
    M.smash1('ring', 1, w=dict(st=(.1, 1, -.1), lit=1), k=dict(st=(0, 1, .15), lit=1, cp=(0, 11, -8))); M.sky('summon', 1, w=dict(st=(0, 1, .1), lit=1), k=dict(st=(.2, 1, .2), lit=1, cp=(0, 7, -9))); M.sky('sacrifice', 0, w=dict(st=(.4, 1, 0), lit=1), k=dict(st=(.4, 1, .3), lit=1, cp=(0, 10, -8)))
    M.hit(st=(.5, 1, .2)); M.death(pel=-5.5, lie=1.25, st=(.7, .3, .8), cp=(0, 0, -3)); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'chief3', 'u_chief3')
