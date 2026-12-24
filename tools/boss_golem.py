"""10층 이끼 골렘 동작 (mossLord · u_mossGolem3): 사용자 그림(서기 첫 장면)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 → 서 있으면 원래 그림과 똑같고, 움직이면 부위가 제 관절로 돈다
  python3 tools/boss_golem.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
from PIL import Image as _I
ST = ['#3b3836', '#504a43', '#63564f', '#776859', '#8e7c6c', '#9e8a78', '#b39c86', '#c2ab91']
setup(100, 84, 48, 68, {'st': ST, 'dk': ['#232126', '#2f2c2e', '#3b3836', '#504a43', '#63564f'], 'mo': ['#3f4a34', '#4f5d38', '#637343', '#82994d', '#96ad5c'], 'pk': ['#a85868', '#c86c7c', '#df828c', '#f0a4a8', '#f8c4c0']}, outline=(20, 14, 18), yaw=.52, pitch=.10, rim=())
L.INK2 = (35, 33, 38)
D = dict(hip=12.0, hw=5.6, sh=(13.0, 13.4), neck=14.0, arm=(7.0, 8.6), leg=(5.4, 5.6), ank=2.0)
M = Moves(D, {}, lean=.10, L=(-1.24, -.10, .14), R=(1.20, -.06, .02), F=(-.12, .12, 0), heavy=1.5)
# ── 원래 그림 → 부위
_im = np.array(_I.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/assets/custom/boss_mossLord_motion.png')).convert('RGBA'))[13:47, 6:46].astype(int); GH, GW = 34, 40; CX0, FT0 = 20.5, 33.0      # 그림의 몸 가운데 열 · 발밑 줄
_hex = {(35, 33, 38): ('dk', 0), (99, 115, 67): ('mo', 2), (130, 153, 77): ('mo', 3), (223, 130, 140): ('pk', 2), (59, 56, 54): ('st', 0), (80, 74, 67): ('st', 1), (99, 86, 79): ('st', 2), (119, 104, 93): ('st', 3), (142, 124, 108): ('st', 4), (158, 138, 120): ('st', 5), (179, 156, 134): ('st', 6), (194, 171, 145): ('st', 7)}
SRC = [[_hex.get(tuple(_im[y, x, :3])) if _im[y, x, 3] else None for x in range(GW)] for y in range(GH)]
for y in (6, 7, 8): SRC[y][23] = SRC[y][22]; SRC[y][26] = SRC[y][25]      # 눈은 따로 찍는다
def lab(x, y):
    if x >= 30 and y <= 14 or (x >= 29 and y in (13, 14)): return 'R'
    if x >= 28 and 15 <= y <= 25 and not (y > 22 and x < 29): return 'Q'
    fx = {**{i: 21 for i in range(1, 8)}, 8: 19, 9: 18, 10: 18, 11: 18, 12: 18, 13: 18, 14: 19, 15: 22, 16: 22}
    if y in fx and fx[y] <= x <= 29: return 'F'
    sr = {3: 10, 4: 12, 5: 13, 6: 15, 7: 15, 8: 15, 9: 16, 10: 16, 11: 14, 12: 14, 13: 13}
    if y == 13 and x <= 8 or 14 <= y <= 28 and x <= (10 if y < 17 else 12 if y < 26 else 9) and SRC[y][x] != ('dk', 0): return 'L'
    if y in sr and x <= sr[y]: return 'S'
    if y <= 10: return 'H'
    if x >= 23 and y >= 23: return 'J' if y < 29 else 'K'
    if y >= 26 and 9 < x <= 19 and SRC[y][x] != ('dk', 0): return 'G' if y < 28 else 'E'
    if y >= 22 and 12 <= x <= 19 and SRC[y][x] != ('dk', 0) and not (y == 22 and x < 15): return 'G' if y < 28 else 'E'
    return 'B'
LAB = [[lab(x, y) if SRC[y][x] else '.' for x in range(GW)] for y in range(GH)]
for k in set(sum(LAB, [])) - {'.'}:      # 떨어져 나온 자투리는 버린다 (움직일 때 떠다니는 점이 된다)
    todo = {(x, y) for y in range(GH) for x in range(GW) if LAB[y][x] == k}; G_ = []
    while todo:
        st = [todo.pop()]; g = []
        while st:
            x, y = st.pop(); g.append((x, y))
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in todo: todo.discard(q); st.append(q)
        G_.append(g)
    for g in sorted(G_, key=len)[:-1]:
        for x, y in g: LAB[y][x] = '.'
# 가려진 자리까지 넓힌 몫 (열, 줄, 반너비, 반높이) · 깊이 가운데 · 앞뒤 두께
EXT = {'S': (9.5, 9.5, 5, 4.5), 'H': (18, 9, 7.5, 6.5), 'B': (19.5, 14.5, 7, 9), 'R': (32, 8.5, 3.8, 5.0), 'Q': (34, 20, 4.5, 4.5), 'G': (15.5, 23, 3.4, 4.0), 'E': (14, 28.5, 3.2, 2.6), 'J': (25.6, 24, 2.0, 4.0), 'K': (25.5, 29.5, 1.8, 1.8), 'F': (24, 9, 4, 6), 'L': (6.5, 20, 5, 6)}
DEP = {'S': (5.0, 5.4), 'H': (-1.0, 5.6), 'B': (-1.0, 4.8), 'R': (-6.0, 4.6), 'Q': (-6.0, 5.2), 'G': (3.4, 3.6), 'E': (4.0, 4.4), 'J': (-3.4, 3.4), 'K': (-3.0, 4.0), 'F': (4.0, 4.6), 'L': (8.5, 6.0)}
class Part:
    def __init__(s, k):
        n, pad = 3, 6; ys, xs = np.mgrid[0:(GH + pad * 2) * n, 0:(GW + pad * 2) * n]; X, Y = (xs + .5) / n - pad, (ys + .5) / n - pad; own = np.array([[LAB[y][x] == k for x in range(GW)] for y in range(GH)]); a, b, rx_, ry_ = EXT[k]
        ix, iy = np.floor(X).astype(int), np.floor(Y).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < GW) & (iy < GH); m = np.zeros(X.shape, bool); m[ok] = own[iy[ok], ix[ok]]; m |= ((X - a - .5) / rx_) ** 2 + ((Y - b - .5) / ry_) ** 2 < 1
        e = np.zeros_like(m); e[1:-1, 1:-1] = m[1:-1, 1:-1] & ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:]); q = np.stack([X[e], Y[e]], 1); d = np.sqrt(((X[..., None] - q[:, 0]) ** 2 + (Y[..., None] - q[:, 1]) ** 2).min(-1)); s.d = np.where(m, -d - .17, d - .17); s.n, s.pad = n, pad
        for _ in range(2): s.d[1:-1, 1:-1] = (s.d[1:-1, 1:-1] * 4 + s.d[:-2, 1:-1] + s.d[2:, 1:-1] + s.d[1:-1, :-2] + s.d[1:-1, 2:]) / 8
        s.zc, s.D = DEP[k]; s.r = min(s.D * .92, max(1.5, -s.d.min() * .95)); s.c = V(X[m].mean(), Y[m].mean()); O = [(x, y) for y in range(GH) for x in range(GW) if LAB[y][x] == k]; oa = np.array(O) + .5
        s.tx = [[SRC[O[j][1]][O[j][0]] for x in range(GW) for j in [((oa - (x + .5, y + .5)) ** 2).sum(1).argmin()]] for y in range(GH)]; s.ti = np.array([[t[1] for t in r] for r in s.tx]); s.mk = np.array([[L.MATS.index(t[0]) for t in r] for r in s.tx])
    def sd(s, X, Y):
        h, w = s.d.shape; a = np.clip((X + s.pad) * s.n - .5, 0, w - 1.01); b = np.clip((Y + s.pad) * s.n - .5, 0, h - 1.01); i, j = a.astype(int), b.astype(int); a -= i; b -= j; d = s.d
        return (d[j, i] * (1 - a) + d[j, i + 1] * a) * (1 - b) + (d[j + 1, i] * (1 - a) + d[j + 1, i + 1] * a) * b
    def f(s, v): a = s.sd(v[:, 0] + CX0, FT0 - v[:, 1]) + s.r; b = np.abs(v[:, 2] - s.zc) - (s.D - s.r); return (np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - s.r) * .9
    def shape(s, pos0, rot0, rot):      # 서 있을 때의 관절 자리로 되돌려 그림 위에서 읽는다
        A = L.VIEW @ rot0; t = L.VIEW @ pos0; to = lambda p: p @ A.T + t; Rn = L.VIEW @ rot
        lit = lambda G: np.clip(G @ L.LIGHT * .78 + np.clip((G[:, 1] + 1) / 2, 0, 1) * .3, 0, 1.1)
        def mark(p, tn, mi):
            v = to(p); G = np.stack([s.f(v + I3[a] * .3) - s.f(v - I3[a] * .3) for a in range(3)], 1); G /= np.maximum(np.linalg.norm(G, axis=1), 1e-6)[:, None]; dl = lit(G @ A @ Rn.T) - lit(G)      # 돌아가서 빛을 더/덜 받은 만큼만 색을 옮긴다
            x, y = v[:, 0] + CX0, FT0 - v[:, 1]; bk = np.maximum(0, s.zc - v[:, 2]) * .8; q = np.stack([x, y], 1) - s.c; r = np.maximum(np.linalg.norm(q, axis=1), 1e-3); g = np.maximum(r - bk, -r) / r; x, y = s.c[0] + q[:, 0] * g, s.c[1] + q[:, 1] * g
            i, j = np.clip(np.floor(x), 0, GW - 1).astype(int), np.clip(np.floor(y), 0, GH - 1).astype(int); T, K = s.ti[j, i], s.mk[j, i]; st = K == L.MATS.index('st'); sh = np.where(st, np.round(dl * 5), np.round(dl * 1.8)).astype(int); return np.clip(T + sh, 0, np.where(st, 7, 4)), K
        return (lambda p: s.f(to(p)), 'st', mark)
PT = {k: Part(k) for k in EXT}; NAMES_ = list('BHJKRQFSGEL')
nz = lambda x, y, z, s=0: np.sin(x * .75 + s) + np.sin(z * .8 + y * .5 + s * 2)
def rock(r):
    f, k = slab((0, 0, 0), (r * 1.1, r, r), 4, 16, (.66, .84)); return (f, 'st', then(lambda p, tn, mi: (tn + 2, mi), lambda p, tn, mi: (np.clip(tn * 2 - 2, 0, 7), mi), ink((lambda x, y, z: y + nz(x, y, z) * .9 > r * .5, 2, 'mo'), (lambda x, y, z: y + nz(x, y, z) * .9 > r * .7, 3, 'mo'))))
def joints(P):
    R = Rig(D, P); R.HR = R.B @ euler(V(*P['head']) * .5); J = {'B': (R.T((0, 0, 0)), R.B), 'H': (R.T((0, 8, 0)), R.B), 'F': (R.T((1, 10, 0)), R.HR)}
    for k, S, U, W, E in (('l', 'S', 'L', 'G', 'E'), ('r', 'R', 'Q', 'J', 'K')):
        s, e, h = R.arm[k]; F0 = frame(s, e, R.front); sh = R.B.copy(); J[S] = (s, sh); J[U] = (e, frame(e, h, R.front)); J['u' + k] = (s, F0, np.linalg.norm(e - s)); a, kn, f, FR = R.leg[k]; J[W] = (a, frame(a, kn, R.G @ ry(P['twist'] * .5) @ V(0, 0, 1))); J[E] = (f, FR)
    return R, J
_J0 = None
def rest():
    global _J0
    if _J0 is None: _J0 = joints(M.p(ph=0.0))[1]
    return _J0
def build(P):
    R, J = joints(P); J0 = rest(); p = []
    for n in NAMES_:
        o, Q = J[n][:2]; o0, Q0 = J0[n][:2]; s = PT[n]; c = np.array([s.c[0] - CX0, FT0 - s.c[1], s.zc]); cw = Q0.T @ (L.VIEW.T @ c - o0)      # 조각 가운데를 기준점으로
        p.append(([s.shape(o0 + Q0 @ cw, Q0, Q)], o + Q @ cw, Q, 14))
    for k, sx in (('l', -1), ('r', 1)): o, Q, l = J['u' + k]; p.append(([(cap((0, 1.5, 0), (0, l + 1.0, 0), 2.5, 2.6), 'dk', ink((lambda x, y, z: x > -99, 0, None), (lambda x, y, z: (np.sin(x * 1.1 + y * .9) > .3) & (z > 0), 2, None)))], o - L.VIEW.T @ V(-sx * 1.2, 0, 3.2), Q, l + 6))      # 위팔: 어두운 돌
    it = P.get('item')
    if it: p.append(([rock(it['r'])], R.T(it['at']), R.B @ euler((it.get('o', 0), 0, .4)), it['r'] * 2))
    return p, R, J
_i = {n: i for i, n in enumerate(NAMES_)}; L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('BH', 'BF', 'HF', 'HS', 'BS', 'SL', 'BL', 'BG', 'BJ', 'GE', 'JK', 'LG', 'HR', 'RQ', 'BQ', 'BR', 'FS')}
EYE = V(24.5 + .5 - CX0, FT0 - 7.5, 8.4)
def render(P):
    parts, R, J = build(P); img, part = L.down(*L.march(parts)); e = P['eye']; o, Q = J['F']; o0, Q0 = rest()['F']; q = o + Q @ (Q0.T @ (L.VIEW.T @ EYE - o0))
    if e is not None and (Q @ Q0.T @ L.VIEW.T @ V(0, 0, 1)) @ L.VIEW[2] > .35: stamp(img, part, {_i['F']}, q, [(dx, dy, '#232126') for dx in (-1, 2) for dy in ((-1, 0, 1) if e else (1,))])      # 세로로 긴 검은 눈 둘 · 사이 2칸
    return img
def frames():
    M.idle(); M.run(lean=.12, arm=.35)
    rk = lambda y, r=6.5, **k: dict(item=dict(at=(0, y, 3), r=r, **k))
    M.smash1('punch', 1); M.hurl('throw', w2=rk(30)); M.sky('meteor'); M.rush('charge'); M.leap('jump'); M.smash('scatter'); M.stomp('stomp'); M.sweep('slab', -1, y=.6)
    for q in M.A['slab']: q['twist'] = max(-.55, min(.42, q['twist'])); q['head'] = (q['head'][0], max(-.5, min(.3, q['head'][1])), q['head'][2])      # 등이 보일 만큼 돌지 않는다 (얼굴이 사라지고 속이 비쳤다)
    M.go('butt', [M.p(lean=.4), M.p(pel=(0, -4, -4), lean=.15, head=(-.2, 0, 0), eye=2, L=(-1.4, .5, -.3), R=(1.4, .5, -.3))], [M.p(pel=(0, -3.5, 6), lean=.95, head=(-.1, 0, 0), eye=2, F=(-.65, .55, 1), L=(-1.5, .4, -.5), R=(1.5, .4, -.5)), M.p(pel=(0, -3.5, 5), lean=.85, head=(-.1, 0, 0), F=(-.65, .55, 1), L=(-1.5, .4, -.4), R=(1.5, .4, -.4))])
    M.curl('shell'); M.roar('roar'); M.kneel('repair', -1)
    # 새 기술 (2026-12-22): 두 팔을 활짝 벌렸다 맞부딪친다 · 등 뒤의 돌창을 팔을 휘둘러 하나씩 보낸다 · 두 팔을 땅에 박아 앞으로 밀어 올린다
    M.go('clap', [M.p(lean=.05, L=(-1.4, .7, .3), R=(1.4, .7, .3)), M.p(pel=(0, .5, -1), lean=-.25, head=(-.2, 0, 0), eye=2, L=(-1.95, .95, -.2), R=(1.95, .95, -.2))], [M.p(pel=(0, -3, 4), lean=.5, head=(-.3, 0, 0), eye=2, F=(-.35, .4, 1), L=(-.18, .8, 1.0), R=(.18, .8, 1.0)), M.p(pel=(0, -3, 4), lean=.55, head=(-.35, 0, 0), eye=2, F=(-.35, .4, 1), L=(-.14, .75, 1.0), R=(.14, .75, 1.0)), M.p(pel=(0, -2, 2), lean=.35, F=(-.35, .4, 1), L=(-.7, .6, .8), R=(.7, .6, .8))], beat=3)
    M.go('spear', [M.p(lean=0, R=(1.2, 1.2, .1)), M.p(pel=(0, .5, -2), twist=.6, lean=-.2, head=(-.15, -.5, 0), eye=2, F=(.1, -.3, 0), L=(-.7, .8, .6), R=(1.1, 1.9, -.4))], [M.p(pel=(0, -2, 4), twist=-.5, lean=.45, head=(-.25, .4, 0), eye=2, F=(-.5, .5, 0), L=(-1.3, .4, -.3), R=(.5, 1.05, 1.0)), M.p(pel=(0, -2, 4), twist=-.3, lean=.3, head=(-.2, .3, 0), eye=2, F=(-.5, .5, 0), L=(-1.2, .5, 0), R=(.9, 1.7, .3)), M.p(pel=(0, -2.4, 4), twist=-.6, lean=.5, head=(-.25, .5, 0), eye=2, F=(-.5, .5, 0), L=(-1.3, .4, -.3), R=(.4, .9, 1.0))], beat=3)
    M.go('heave', [M.p(pel=(0, -4, 0), lean=.6, L=(-.9, .1, .6), R=(.9, .1, .6)), M.p(pel=(0, -6.5, -2), lean=1.0, head=(-.5, 0, 0), eye=2, F=(.15, -.3, 1), L=(-.8, .05, .85), R=(.8, .05, .85))], [M.p(pel=(0, -2, 5), lean=.35, head=(-.35, 0, 0), eye=2, F=(-.6, .6, 1), L=(-.6, 1.3, .95), R=(.6, 1.3, .95)), M.p(pel=(0, -1, 4), lean=.1, head=(-.3, 0, 0), eye=2, F=(-.6, .6, 1), L=(-.8, 1.8, .4), R=(.8, 1.8, .4)), M.p(pel=(0, -2, 3), lean=.3, F=(-.5, .5, 1), L=(-1.1, .7, .5), R=(1.1, .7, .5))], beat=3)
    M.rest(y=-3.4, lean=.55, L=(-1.05, -.1, .62), R=(1.05, -.1, .62)); M.daze(y=-5.2); M.stuck(side=1)
    M.hit(); M.death(pel=-5, lie=1.15); return M.A
A = frames()
def tip(P): R, J = joints(P); it = P.get('item'); return R.T(it['at']) if it else lead(R)
if __name__ == '__main__': M.art(); main(render, A, 'mossGolem3', 'u_mossGolem3', tip=tip)
