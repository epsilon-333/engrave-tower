"""10층 이끼 골렘 동작 (mossLord · u_mossGolem3): 깨진 돌조각을 나무뿌리가 힘줄처럼 묶은 깡마른 바위 거인 · 이끼 망토 · 꽃 핀 가지 뿔 · 그늘 속 눈빛
  python3 tools/boss_golem.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(184, 152, 88, 130, {
    'st': ['#2a2526', '#4d443f', '#7c6e60', '#ae9b82', '#dfceae'], 'dk': ['#181517', '#2a2526', '#423a37', '#5e534b', '#807264'], 'mo': ['#172a24', '#26432d', '#426a36', '#739246', '#b0c468'],
    'pk': ['#8a3658', '#c4587e', '#ee8ca8', '#ffc0cc', '#fff2f0'], 'wd': ['#1f1518', '#3a2826', '#5c4236', '#86654e', '#b08e6c'], 'gl': ['#e08a28', '#ffc040', '#ffe890', '#fffbe0', '#ffffff'],
}, outline=(12, 11, 15), yaw=0.62, pitch=0.12, rim=('st', 'mo', 'pk', 'wd'))
D = dict(hip=31.0, hw=5.4, sh=(13.5, 19.0), neck=19.5, arm=(15.0, 17.0), leg=(15.6, 15.0), ank=2.4)
M = Moves(D, {'cp': (0, 5, -15)}, lean=.26, L=(-1.95, -.02, .02), R=(1.5, .04, .36), F=(-.24, .26, 1), heavy=1.3)
def sh(a, b, r, seed, m='st', top=None, **k):
    f, q = shard(a, b, r, seed, **k); return (f, m, q if top is None else then(q, ink((lambda x, y, z: y + np.sin(x * .9 + seed) * 1.2 + np.sin(z * 1.1) > top, 1, 'mo'), (lambda x, y, z: y + np.sin(x * .9 + seed) * 1.2 + np.sin(z * 1.1) > top + 1.3, 2, 'mo'), (lambda x, y, z: (y + np.sin(x * .9 + seed) * 1.2 + np.sin(z * 1.1) > top + 2.6) & (x < 1), 3, 'mo'))))
def root(h, r, n=3, tw=1.6, w=1.1, seed=0):      # 두 돌 사이를 꼬며 잇는 뿌리 다발 (y 0 → h)
    S = []
    for i in range(n): S.append(lock([V(cos(seed + i / n * TAU + tw * t / 5) * r, h * t / 5, sin(seed + i / n * TAU + tw * t / 5) * r) for t in range(6)], w, w * .85))
    return [(lambda p: np.min(np.stack([s(p) for s in S], 1), 1), 'wd', ink((lambda x, y, z: np.sin(y * 1.6 + x * 2 + z) > .55, 1, None)))]
def build(P):
    R = Rig(D, P); R.HR = R.B @ ry(-.28) @ euler(P['head']); p = []; g = P['lit']; ph = P['ph']; cp = V(*P['cp']); B = lambda s, r=26, o=(0, 0, 0): p.append((s, R.T(o), R.B, r))
    # 허리: 꼬인 뿌리 + 등뼈 같은 돌판
    B(root(12, 2.7, 5, 2.2, 1.45), 16, (0, -2, 0)); B([sh((-1, 1.5, 3.2), (.6, 6.5, 3.6), 2.6, 5, 'dk', flat=.6), sh((.4, 5.6, 3.4), (-.8, 10, 4.2), 3.0, 6, flat=.6)], 14)
    B([sh((-6.8, -1.6, 0), (6.8, -2.6, 0), 3.6, 9, 'dk'), sh((0, 1, 3), (.6, -8.6, 4.0), 3.0, 10, flat=.6), sh((-5.4, .6, 2), (-7.2, -7, 2.2), 2.6, 11, flat=.7), sh((5.4, .4, 2), (7.4, -6.4, 2), 2.5, 12, flat=.7)], 14)
    # 가슴: 비스듬히 겹친 돌판 · 틈으로 불빛
    B([(sph((0.4, 13.4, 2.0), 4.4), 'gl', ink((lambda x, y, z: x > -99, min(3, g), None)))], 18)
    B([sh((-1.2, 9.4, 4.2), (-10.6, 17.6, 3.6), 5.0, 20, flat=.8)], 24); B([sh((1.8, 9.8, 4.2), (10.2, 17.2, 3.4), 4.5, 21, flat=.8)], 24); B([sh((-2.2, 15.8, 4.4), (-9.6, 21.8, .4), 4.2, 22, top=20.4)], 26); B([sh((2.6, 16.2, 4.0), (9.4, 21.0, .4), 3.8, 23)], 26); B([sh((-9.6, 17, -3.6), (9.0, 17.6, -3.6), 6.0, 24, 'dk')], 26)
    for i, (x, y, z, dx, dy, r) in enumerate(((-9, 18, -4, -6.5, 16.5, 3.4), (-4.2, 20, -5, -2.8, 13.0, 2.9), (7.4, 18, -4, 5.4, 11.0, 2.8), (-12, 16, -3, -8.0, 9.0, 2.6))): B([sh((x, y, z), (x + dx, y + dy, z - 3), r, 30 + i, top=y + dy * .62, tip=.8)], 38)   # 어깨 뒤로 솟은 돌날
    # 이끼 망토: 길고 갈가리 찢겼다
    rows = []
    for j in range(7):
        t = j / 6; row = []
        for i in range(11):
            u = i / 10 * 2 - 1; hem = ((i * 7 % 5) * 2.3 - 4.5) * (j == 6) + ((i * 7 % 5) * .9) * (j == 5); row.append(V(u * (11.5 + 4.5 * t) - 2.5 * t + cp[0] * t * t, 20.0 - 35 * t + hem + cp[1] * t * t * 1.5 - abs(u) * 2.2 * (1 - t), -5.0 + abs(u) * 2.6 * (1 - t) - 2 * t + cp[2] * t ** 1.4 + sin(ph + t * 4 + u * 2.8) * 1.8 * t))
        rows.append(row)
    p.append(([(cloth(rows, .8), 'mo', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: np.sin(x * 1.3 + np.sin(y * .5)) > .35, 2, None), (lambda x, y, z: np.sin(x * 1.3 + np.sin(y * .5)) < -.7, 0, None), (lambda x, y, z: np.sin(x * 2.1 + y * 1.3) * np.sin(y * .9 - x) > .62, 3, None), (lambda x, y, z: (np.sin(x * 1.7 + 2) * np.sin(y * .83 + x * .3) > .88), 2, 'pk')))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * .8) @ rx(P['lean'] * .45), 54))
    # 머리: 앞으로 뾰족한 돌 가면 · 처마 같은 이마 · 그늘 속 눈
    HP = R.T((1.0, 18.8, 6.6)); Hd = lambda s, r=20: p.append((s, HP, R.HR, r))
    Hd([sh((0, 1, -1), (0, 10.0, 1.0), 4.3, 50, 'dk', n=6)]); Hd([sh((0, 9.6, -3.6), (0, 7.2, 9.4), 4.5, 52, flat=.62, tip=.7, top=9.6)]); Hd([sh((0, 4.4, 4.8), (.2, -4.2, 6.6), 3.2, 53, tip=.8, n=6)]); Hd([sh((-3.9, 6.6, 1.6), (-3.6, -1.8, 4.0), 2.0, 54, tip=.8), sh((3.9, 6.6, 1.6), (3.6, -1.6, 4.0), 2.0, 55, tip=.8)])
    # 가지 뿔: 뒤로 휘며 갈라지고 꽃이 폈다
    for sx in (-1, 1):
        q = lambda x, y, z: V(sx * x, y, z); br = [lock([q(2.6, 9, 0), q(6.6, 13.6, -1.6), q(9.0, 19.4, -2.2), q(8.0, 25.6, -1.0)], 1.6, .6), lock([q(6.6, 13.6, -1.6), q(11.8, 15.2, .8), q(14.6, 19.0, 1.6)], 1.15, .5), lock([q(9.0, 19.4, -2.2), q(13.2, 22.6, -2.6), q(14.4, 26.6, -2)], .95, .45), lock([q(8.6, 17.6, -2), q(5.4, 21.0, 1.0), q(4.6, 24.0, 1.8)], .85, .4)]
        p.append(([(lambda k, br=br: np.min(np.stack([s(k) for s in br], 1), 1), 'wd', ink((lambda x, y, z: np.sin(y * 1.5 + x) > .6, 1, None)))], HP, R.HR, 34))
        g_ = np.random.RandomState(7 if sx < 0 else 23); C = []      # 꽃: 가지를 따라 작은 꽃잎 뭉치가 흩어져 핀다
        for (x, y, z), n, sp in (((8.4, 25.4, -1), 6, 2.6), ((14.4, 19.4, 1.4), 4, 1.9), ((14.2, 26.4, -2), 4 if sx < 0 else 2, 1.8), ((4.8, 23.6, 1.6), 3, 1.4), ((9.6, 20.6, -1.8), 3, 1.8), ((7.0, 14.6, -1), 2, 1.2), ((12.4, 22.8, -2), 2, 1.2)):
            for _ in range(n): o = g_.normal(size=3) * sp * V(1, .7, .6); C.append((q(x + o[0], y + o[1], z + o[2]), g_.uniform(.8, 1.55), g_.uniform(0, 6)))
        fl = [(lambda k, c=c, r=r, w=w: (np.linalg.norm((k - c) * V(1, 1.35, 1), axis=1) - r * (1 + .3 * np.sin(np.arctan2(k[:, 1] - c[1], k[:, 0] - c[0]) * 5 + w))) * .7, 'pk', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z, c=c: (y - c[1]) - (x - c[0]) * .6 > .35, 3, None), (lambda x, y, z, c=c, w=w: (w > 4) & (y > c[1]), 4, None), (lambda x, y, z, c=c: (y - c[1]) - (x - c[0]) * .5 < -.75, 1, None))) for c, r, w in C]
        p.append((fl, HP, R.HR, 36))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; sd = 100 if sx < 0 else 140; bg = 1.22 if sx < 0 else 1.0; F0, F = frame(s, e, fr), frame(e, h, fr); A = lambda S_, o, Q, r=22: p.append((S_, o, Q, r))
        A([sh((-sx * 2, 4.6, 0), (sx * 5.0, -3.2, 1.4), 4.8 * bg, sd, top=2.4 if sx < 0 else 3.4), sh((sx * 2, 3.6, -1), (sx * 7.4, 6.6, -2.4), 2.4 * bg, sd + 1, tip=.9)], s, R.B, 16)      # 어깨
        A(root(15, 1.5, 3, 2.6, 1.15, sx), s, F0, 18); A([sh((0, 2.6, 1.6), (sx * .8, 12.0, 1.0), 2.9 * bg, sd + 2)], s, F0, 18)
        A(root(8, 1.4, 3, 2, 1.15, sx + 1), e, F, 14); A([sh((sx * .8, -3.6, -1.6), (sx * 1.4, 13.4, .4), 4.3 * bg, sd + 3, tip=.75), sh((-sx * 1.8, 2.4, 2.0), (-sx * 1.2, 14.6, 1.6), 3.2 * bg, sd + 4, tip=.7)], e, F, 24)   # 팔뚝: 팔꿈치 뒤로 날이 솟는다
        H = e + F @ V(0, 15.4, .4); A([sh((0, -2, 0), (0, 4.4, .6), 3.7 * bg, sd + 5)], H, F, 12)
        for i, (x, l) in enumerate(((-3.1, 6.6), (0, 7.8), (3.0, 6.4))): A([sh((x * bg, 2.2, 1.2), (x * 1.25 * bg, 2.2 + l * bg, 3.6 + abs(x) * .1), 1.75 * bg, sd + 6 + i, tip=.95, n=5, rough=.15)], H, F, 15)   # 돌 발톱 셋
        A([sh((-sx * 3.0 * bg, 0, 1.4), (-sx * 5.4 * bg, 5.2 * bg, 4.2), 1.5 * bg, sd + 9, tip=.95, n=5, rough=.15)], H, F, 13)
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1); Q1, Q2 = frame(a, kn, kf), frame(kn, f, kf); L1, L2_ = np.linalg.norm(kn - a), np.linalg.norm(f - kn)
        A(root(L1, 1.5, 3, 2, 1.2, sx), a, Q1, 20); A([sh((sx * .6, -1, 1.0), (0, L1 * .86, 1.2), 3.9, sd + 12, tip=.5), sh((-sx * 1.4, 3, -1.6), (-sx * .8, L1 * .8, -1.4), 2.6, sd + 13, 'dk')], a, Q1, 20)
        A(root(L2_, 1.2, 3, 2, 1.1, sx), kn, Q2, 19); A([sh((0, -3.4, 2.4), (0, L2_ * .92, .8), 3.1, sd + 14, tip=.75, top=None), sh((0, 1, -1.8), (.4, L2_ * .7, -1.4), 2.4, sd + 15, 'dk')], kn, Q2, 20)
        A([sh((-1.8, .6, -2.4), (-2.6, -1.1, 6.8), 2.3, sd + 16, tip=.8), sh((1.8, .6, -2.4), (2.8, -1.1, 6.4), 2.3, sd + 17, tip=.8), sh((0, 1.6, -3.4), (0, .8, 2.6), 2.6, sd + 18)], f, FR, 13)
    it = P.get('item')
    if it: r = it['r']; p.append(([sh((-r, -r * .4, 0), (r, r * .5, 0), r * .95, 4, top=r * .55)], R.T(it['at']), R.B @ rz(it.get('o', 0)), r * 2.2))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); e = P['eye']; HP = R.T((1.0, 18.8, 6.6))
    if e is not None and (R.HR @ V(0, 0, 1)) @ L.VIEW[2] > .1:
        for sx in (-1, 1):
            q = HP + R.HR @ V(sx * 2.5, 4.6, 5.4); d = {0: [(0, 0, '#8a4a20')], 1: [(0, 0, '#ffe08a'), (sx, -1, '#f0a030')], 2: [(0, 0, '#ffffff'), (sx, -1, '#ffe890'), (-sx, 0, '#ffc040'), (0, 1, '#f0a030')]}[e]; x, y = scr(q); stamp(img, part, None, q, d, True)
    return img
def frames():
    M.idle(); M.run(lean=.12, arm=.35)
    rk = lambda y, r=8, **k: dict(item=dict(at=(0, y, 4), r=r, **k))
    M.smash1('punch', 1); M.hurl('throw', w2=rk(40)); M.sky('meteor'); M.rush('charge'); M.leap('jump'); M.smash('scatter'); M.stomp('stomp'); M.sweep('slab', -1, y=.6)
    M.go('butt', [M.p(lean=.4), M.p(pel=(0, -4, -4), lean=.15, head=(-.2, 0, 0), eye=2, L=(-1.4, .5, -.3), R=(1.4, .5, -.3))], [M.p(pel=(0, -3.5, 6), lean=.95, head=(-.1, 0, 0), eye=2, F=(-.65, .55, 1), L=(-1.5, .4, -.5), R=(1.5, .4, -.5)), M.p(pel=(0, -3.5, 5), lean=.85, head=(-.1, 0, 0), F=(-.65, .55, 1), L=(-1.5, .4, -.4), R=(1.5, .4, -.4))])
    M.curl('shell'); M.roar('roar'); M.kneel('repair', -1); M.hit(); M.death(pel=-7.5, lie=1.15); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'mossGolem3', 'u_mossGolem3')
