"""10층 이끼 골렘 동작 (mossLord · u_mossGolem3): 각진 돌 · 이끼 · 어깨의 분홍 꽃 · 커다란 두 주먹   python3 tools/boss_golem.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(144, 124, 72, 104, {
    'st': ['#3a332e', '#5c5046', '#857362', '#b09a80', '#d2bc9c'], 'dk': ['#26211f', '#3a332e', '#524840', '#6e6254', '#8a7a66'],
    'mo': ['#2c4a24', '#3f6a2c', '#5c8a38', '#7ea848', '#a4c860'], 'pk': ['#8a3a56', '#c05a78', '#e88aa0', '#f8b8c4', '#ffe0e4'],
}, outline=(20, 16, 18), yaw=0.7, pitch=0.2, rim=('st',))
D = dict(hip=20.0, hw=6.6, sh=(15.5, 16.5), neck=15.5, arm=(11.5, 11.5), leg=(10.0, 9.4), ank=2.8)
M = Moves(D, {}, lean=.2, L=(-1.35, -.2, .25), R=(1.35, -.2, .25), F=(-.25, .3, 2), heavy=1.4)
def nz(x, y, z, s=0): return np.sin(x * .55 + s) + np.sin(z * .6 + y * .35 + s * 2) + np.sin(y * .8 - x * .3 + s)
def st(seed, top=99, tone=None):   # 돌결: 넓은 금 하나 · 이가 나간 자리 · 윗면의 이끼
    return ink((lambda x, y, z: near(np.sin(x * .33 + y * .21 + seed) * 4 - y * .5, 0, .28), 0, None), (lambda x, y, z: nz(x, y, z, seed) > 2.3, 1, None),
               (lambda x, y, z: y + nz(x, y, z, seed) * 1.3 > top, 2, 'mo'), (lambda x, y, z: y + nz(x, y, z, seed) * 1.3 > top + 2.4, 3, 'mo'))
def build(P):
    R = Rig(D, P); p = []; g = P['lit']
    p.append(([(rock((0, 10.0, 0), (13.0, 10.5, 10.0), .66, 3), 'st', st(1, 19.5)), (rock((0, -.5, 0), (7.4, 5.6, 6.6), .7, 8), 'dk')], R.T((0, 0, 0)), R.B, 30))
    p.append(([(rock((0, 3.4, 1.0), (7.0, 6.6, 6.6), .68, 5), 'st', ink((lambda x, y, z: (y > 5.6) & (z > 0) & (y < 7.2), 1, None), (lambda x, y, z: nz(x, y, z, 5) + (y - 3) * .8 > 6.2, 2, 'mo'), (lambda x, y, z: (y < -.4) & (z > 2) & (np.sin(x * 2.2) > .2), 0, None))), (box((0, 6.4, 6.4), (6.2, 1.5, 1.8), .6), 'st')], R.T((0, 15.6, 9.0)), R.HR, 18))
    for i, (x, y, z, r) in enumerate(((-8.5, 20.4, 2, 2.3), (-5.4, 21.4, -1, 1.7), (-10.6, 19.2, -2.4, 1.6))):   # 어깨의 꽃
        p.append(([(lambda q, r=r: np.linalg.norm(q * V(1, 1.5, 1), axis=1) - r * (1 + .28 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 5)), 'pk', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: np.hypot(x, z) < .8, 4, None), (lambda x, y, z: x > r * .4, 1, None)))], R.T((x, y, z)), R.B @ rx(.5), 5))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; sd = 11 if sx < 0 else 17
        p.append(([(rock((0, 1.0, 0), (7.2, 6.6, 7.0), .68, sd), 'st', st(sd, 5.0 if sx < 0 else 6.6))], s, R.B, 15))
        p.append(([(rock((0, 5, 0), (3.9, 6.4, 3.9), .8, sd + 1), 'dk')], s, frame(s, e, fr), 16))
        F = frame(e, h, fr); p.append(([(rock((0, 6.4, .5), (6.9, 8.6, 6.8), .72, sd + 2), 'st', st(sd + 2, 99) if sx > 0 else st(sd + 2, 13.5)), (rock((0, 12.6, 2.6), (6.0, 4.2, 5.8), .76, sd + 3), 'st', ink((lambda x, y, z: near(np.sin(x * 1.15), 1, .1) & (y > 11), 0, None)))], e, F, 24))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1)
        p.append(([(rock((0, 4, 0), (4.7, 5.4, 4.8), .76, sd + 4), 'dk')], a, frame(a, kn, kf), 14)); p.append(([(rock((0, 3.2, .6), (5.2, 5.8, 5.2), .72, sd + 5), 'st', ink((lambda x, y, z: nz(x, y, z, sd) + (3 - y) * .5 > 2.2, 2, 'mo')))], kn, frame(kn, f, kf), 14))
        p.append(([(rock((0, -.2, 1.8), (5.0, 2.9, 6.4), .78, sd + 6), 'st', ink((lambda x, y, z: (z > 5) & near(np.sin(x * 1.5), 1, .12), 0, None)))], f, FR, 13))
    it = P.get('item')
    if it: r = it['r']; p.append(([(rock((0, 0, 0), (r, r * .9, r), .7, 4, euler((it.get('o', 0), 0, .4))), 'st', st(4, r * .5))], R.T(it['at']), R.B, r * 2))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if (f @ L.VIEW[2]) > .1 and P['eye'] is not None:
        K, G = '#120e10', '#b8f060' if P['eye'] == 2 else '#6e9a3c'; e = P['eye']
        for sx in (-1, 1): x0 = -1 if sx < 0 else 0; stamp(img, part, {1}, R.T((0, 15.6, 9.0)) + R.HR @ V(sx * 3.0, 2.6, 7.4), [(x0, 1, K), (x0 + 1, 1, K)] if e == 0 else [(x0 + d, y, K) for d in (0, 1) for y in (-2, -1, 0, 1)] + [(x0 + (1 if sx < 0 else 0), -1, G), (x0 + (1 if sx < 0 else 0), 0, G)], True if e else False)
    return img
def frames():
    M.idle(); M.run(lean=.12, arm=.35)
    rk = lambda y, r=8, **k: dict(item=dict(at=(0, y, 4), r=r, **k))
    M.smash1('punch', 1); M.hurl('throw', w2=rk(40)); M.sky('meteor'); M.rush('charge'); M.leap('jump'); M.smash('scatter'); M.stomp('stomp'); M.sweep('slab', -1, y=.6)
    M.go('butt', [M.p(lean=.4), M.p(pel=(0, -4, -4), lean=.15, head=(-.2, 0, 0), eye=2, L=(-1.4, .5, -.3), R=(1.4, .5, -.3))], [M.p(pel=(0, -3.5, 6), lean=.95, head=(-.1, 0, 0), eye=2, F=(-.65, .55, 1), L=(-1.5, .4, -.5), R=(1.5, .4, -.5)), M.p(pel=(0, -3.5, 5), lean=.85, head=(-.1, 0, 0), F=(-.65, .55, 1), L=(-1.5, .4, -.4), R=(1.5, .4, -.4))])
    M.curl('shell'); M.roar('roar'); M.kneel('repair', -1); M.hit(); M.death(pel=-7.5, lie=1.15); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'mossGolem3', 'u_mossGolem3')
