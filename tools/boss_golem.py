"""10층 이끼 골렘 동작 (mossLord · u_mossGolem3): 원래 사용자 그림 그대로의 생김새 · 크기를 입체로 (판 같은 긴 얼굴 · 이끼 낀 등 · 상자 같은 큰 주먹 · 어깨 꽃)
  python3 tools/boss_golem.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(100, 84, 48, 68, {
    'st': ['#3b3836', '#635650', '#8e7c6c', '#c2ab91', '#d2bda2'], 'dk': ['#232126', '#3b3836', '#504a43', '#635650', '#776859'], 'mo': ['#3f4a34', '#4f5d38', '#637343', '#82994d', '#96ad5c'], 'pk': ['#a85868', '#c86c7c', '#df828c', '#f0a4a8', '#f8c4c0'],
}, outline=(20, 14, 18), yaw=.52, pitch=.10, rim=())
L.INK2 = (35, 33, 38)
D = dict(hip=14.6, hw=4.9, sh=(11.2, 13.0), neck=13.0, arm=(8.0, 9.0), leg=(6.6, 6.2), ank=2.0)
M = Moves(D, {}, lean=.14, L=(-1.26, -.12, .10), R=(1.50, -.06, .02), F=(-.2, .25, 1), heavy=1.5)
nz = lambda x, y, z, s=0: np.sin(x * .75 + s) + np.sin(z * .8 + y * .5 + s * 2)
def moss(f, s): return ink((lambda x, y, z: f(x, y, z) + nz(x, y, z, s) * .9 > 0, 2, 'mo'), (lambda x, y, z: (f(x, y, z) + nz(x, y, z, s) * .9 > .9) & (np.sin(x * .55 + s) + np.sin(y * .5 + z * .4) > -.4), 3, 'mo'))
def S_(c, b, seed, m='st', mo=None, n=10, cut=(.66, .88), rot=None, lit=0):      # lit: 색을 한 단 밝게(+) · 어둡게(-)
    f, k = slab(c, b, seed, n, cut, rot)
    def spot(q, tn, mi): v = np.sin(q[:, 0] * .8 + seed) + np.sin(q[:, 1] * .7 + seed * 2) + np.sin(q[:, 2] * .8 + seed * 3); return np.clip(tn + lit + (v > 1.5) * 1 - (v < -1.6) * 1, 0, 3 + (lit > 0)), mi      # 칠한 듯한 얼룩
    return (f, m, then(k, spot) if mo is None else then(k, spot, moss(mo, seed)))
def build(P):
    R = Rig(D, P); p = []; B = lambda s, o=(0, 0, 0), r=20: p.append((s, R.T(o), R.B, r)); R.HR = R.B @ euler(V(*P['head']) * .55)
    # 몸통: 어두운 속 · 배 · 이끼 낀 등
    B([S_((0, 5.5, -.5), (6.4, 7.0, 5.0), 40, 'dk')]); B([S_((.6, 1.8, 2.6), (5.0, 4.6, 4.4), 33, mo=lambda x, y, z: -y - 1.6 - np.abs(x) * .5, rot=rz(.08))], r=12)
    B([S_((-3.0, 13.6, -2.2), (6.4, 5.4, 5.4), 24, n=12, cut=(.60, .84), mo=lambda x, y, z: 2.6 - np.abs(y - 15.2) - np.abs(x + 1.4) * .32, rot=rz(.12))], r=22)
    # 얼굴: 가슴까지 내려오는 길쭉한 돌판 · 앞으로 나온 턱
    p.append(([S_((0, 2.6, 0), (4.7, 5.6, 3.8), 57, mo=lambda x, y, z: y - 2.6 - (x + 4.6) * 2.4, n=6, cut=(.78, .93), lit=1), S_((-.5, -3.6, 1.2), (5.0, 3.7, 4.2), 62, n=6, cut=(.78, .93), rot=rz(-.16) @ rx(-.25), lit=1)], R.T((2.6, 12.0, 5.6)), R.HR, 12))
    p.append(([(sph((0, 0, 0), 1.9), 'pk', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: y > .7, 3, None)))], R.T((-5.0, 19.6, -1.0)), R.B, 4))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; sd = 71 if sx < 0 else 83; F0, F = frame(s, e, fr), frame(e, h, fr); u = e + F @ V(0, 6.0, .2); g = 1.0 if sx < 0 else .92
        p.append(([S_((0, .4, 0), (5.8 * g, 5.2 * g, 5.4 * g), sd, mo=lambda x, y, z: 1.5 - np.abs(y - 2.6 + x * .5) - np.maximum(0, -x - 2) * .5, n=13, cut=(.60, .82), rot=rz(sx * -.35))], s, R.B, 11)); p.append(([S_((0, 4.6, 0), (3.6, 5.2, 3.8), sd + 1, 'dk')], s, F0, 11))
        up = F.T @ R.B @ V(0, 1, 0)      # 이끼는 언제나 위쪽에
        p.append(([S_((0, 1.0, .4), (5.8 * g, 7.0 * g, 5.6 * g), sd + 3, n=10, cut=(.66, .88), mo=lambda x, y, z, up=up, g=g, sx=sx: (x * up[0] + (y - 1) * up[1] + z * up[2]) - (4.2 if sx < 0 else 6.6) * g)], u, F, 14))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1); Q1, Q2 = frame(a, kn, kf), frame(kn, f, kf); m = 'st' if sx < 0 else 'dk'
        p.append(([S_((0, 2.4, 0), (3.6, 4.0, 3.6), sd + 10, m, mo=(lambda x, y, z: 1.0 - y) if sx < 0 else None)], a, Q1, 8)); p.append(([S_((0, 2.6, 0), (3.5, 4.0, 3.5), sd + 11, m)], kn, Q2, 8)); p.append(([S_((0, -.1, 1.2), (3.8, 2.1, 4.2), sd + 13, m, n=5, cut=(.82, .95))], f, FR, 8))
    it = P.get('item')
    if it: r = it['r']; p.append(([S_((0, 0, 0), (r * 1.15, r, r), 4, mo=lambda x, y, z: y - r * .55, rot=euler((it.get('o', 0), 0, .4)))], R.T(it['at']), R.B, r * 2))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); e = P['eye']; HP = R.T((2.6, 12.0, 5.6))
    if e is not None and (R.HR @ V(0, 0, 1)) @ L.VIEW[2] > .1:      # 세로로 긴 검은 눈 둘 · 사이 2칸
        x, y = scr(HP + R.HR @ V(.4, 2.2, 3.8)); q = HP + R.HR @ V(.4, 2.2, 3.8); K = '#232126'
        stamp(img, part, None, q, [(dx, dy, K) for dx in (-1, 2) for dy in ((-1, 0, 1) if e else (1,))] + ([(dx, -2, K) for dx in (0, 1)] and []), True)
    return img
def frames():
    M.idle(); M.run(lean=.12, arm=.35)
    rk = lambda y, r=6.5, **k: dict(item=dict(at=(0, y, 3), r=r, **k))
    M.smash1('punch', 1); M.hurl('throw', w2=rk(30)); M.sky('meteor'); M.rush('charge'); M.leap('jump'); M.smash('scatter'); M.stomp('stomp'); M.sweep('slab', -1, y=.6)
    M.go('butt', [M.p(lean=.4), M.p(pel=(0, -4, -4), lean=.15, head=(-.2, 0, 0), eye=2, L=(-1.4, .5, -.3), R=(1.4, .5, -.3))], [M.p(pel=(0, -3.5, 6), lean=.95, head=(-.1, 0, 0), eye=2, F=(-.65, .55, 1), L=(-1.5, .4, -.5), R=(1.5, .4, -.5)), M.p(pel=(0, -3.5, 5), lean=.85, head=(-.1, 0, 0), F=(-.65, .55, 1), L=(-1.5, .4, -.4), R=(1.5, .4, -.4))])
    M.curl('shell'); M.roar('roar'); M.kneel('repair', -1); M.hit(); M.death(pel=-5, lie=1.15); return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'mossGolem3', 'u_mossGolem3')
