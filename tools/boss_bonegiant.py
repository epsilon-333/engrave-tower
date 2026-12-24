"""50층 뼈 거인 (사령술사가 부하와 시체를 한데 뭉쳐 세운다 · boneGiant · u_boneGiant · 2026-12-24): 두 사람 키 · 뿔 달린 큰 해골 · 어깨에 박힌 해골 둘 · 갈비뼈 속 혼불 · 땅에 끌리는 뼈 주먹
python3 tools/boss_bonegiant.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(144, 126, 66, 98, {
    'bn': ['#4a4050', '#8c8088', '#c4b8b4', '#ece2d4', '#fffaf0'], 'od': ['#3a3030', '#6e5e58', '#a08e7e', '#c8b89c', '#e8dcc0'], 'so': ['#0c3038', '#14646a', '#2cb4a4', '#84f0d4', '#f0fff4'], 'dk': ['#0a0812', '#120e1e', '#211a34', '#33284c', '#4a3a68'], 'ro': ['#120e1e', '#211a34', '#33284c', '#4a3a68', '#6e5a8c'],
}, outline=(10, 7, 18), yaw=.62, pitch=.14, rim=('bn', 'od'))
D = dict(hip=21.0, hw=6.4, sh=(15.5, 19.0), neck=22.0, arm=(15.0, 16.0), leg=(10.6, 10.0), ank=2.4)
M = Moves(D, {}, lean=.34, L=(-1.35, -.55, .30), R=(1.35, -.50, .38), F=(-.3, .35, 1), heavy=1.5)
al = lambda x, y, z: x > -99
def bone_(a, b, r, m='bn', kn=1.5):      # 뼈 하나: 가는 몸통 · 두 끝이 둥글게 불거진다
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / max(1e-6, np.linalg.norm(b - a)); n = V(-d[1], d[0], 0) if abs(d[2]) < .9 else V(1, 0, 0); n = n / max(1e-6, np.linalg.norm(n))
    return [(cap(tuple(a), tuple(b), r, r), m), *[(ell(tuple(q + n * s * r * .55), (r * kn * .85,) * 3), m) for q in (a, b) for s in (-1, 1)]]
def skull(o, Q, s, horn=0, jaw=0.0, eye=1):      # 해골: 이마 · 광대 · 눈구멍 · 이빨
    ek = lambda x, y, z: (z > 0) & (np.hypot((np.abs(x) - 2.5 * s), (y - 4.6 * s) * .92) < 1.75 * s)
    P_ = [([(ell((0, 6.2 * s, -.6 * s), (5.6 * s, 5.2 * s, 5.9 * s)), 'bn'), (box((0, 2.6 * s, 2.4 * s), (4.0 * s, 2.6 * s, 3.2 * s), 1.2 * s), 'bn'), (ell((-3.6 * s, 3.0 * s, 2.6 * s), (1.9 * s, 1.3 * s, 2.2 * s)), 'bn'), (ell((3.6 * s, 3.0 * s, 2.6 * s), (1.9 * s, 1.3 * s, 2.2 * s)), 'bn')], o, Q, 15 * s)]
    mk = ink((ek, 0, 'dk'), (lambda x, y, z: ek(x, y, z) & (np.hypot(np.abs(x) - 2.5 * s, y - 4.6 * s) < .8 * s), 3 if eye else 1, 'so' if eye else 'dk'), (lambda x, y, z: (z > 3 * s) & (np.abs(x) < .7 * s) & near(y, 2.8 * s, .9 * s), 0, 'dk'), (lambda x, y, z: (z > 3 * s) & (y < 1.4 * s) & (np.sin(x * 3.0 / s) > .55), 0, 'dk'), (lambda x, y, z: near(x - 1.4 * s - np.sin(y * 1.1) * .5, 0, .35) & (y > 7 * s), 1, None))
    P_[0] = ([(f, m, mk) for f, m in P_[0][0]], o, Q, 15 * s)
    P_.append(([(box((0, -.4 * s - jaw, 2.8 * s), (3.3 * s, 1.5 * s, 2.7 * s), .9 * s), 'od', ink((lambda x, y, z: (y > .2 * s - jaw) & (z > 2 * s), 3, 'bn'), (lambda x, y, z: (y > .2 * s - jaw) & (z > 2 * s) & (np.sin(x * 3.0 / s) > .55), 0, 'dk')))], o, Q, 11 * s))
    if horn: P_.append(([(lock([(q * 4.2 * s, 8.4 * s, 0), (q * 9 * s, 10.4 * s, -1 * s), (q * 11.4 * s, 15.5 * s, .4 * s), (q * 9.4 * s, 20 * s, 2.4 * s)], 2.5 * s, .35), 'od', ink((lambda x, y, z: np.sin(y * 1.9 + np.abs(x) * .7) > .6, 1, None))) for q in (-1, 1)], o, Q, 24 * s))
    return P_
def build(P):
    R = Rig(D, P); p = []; ph = P['ph']; br = sin(ph) * .5; B = R.B; of = P.get('off')
    # 갈비뼈 통: 어두운 속 · 혼불 심장 · 고리처럼 두른 갈비 다섯 · 등뼈 가시
    p.append(([(ell((0, 8.4, -.6), (8.2, 8.4, 6.4)), 'dk', ink((al, 0, None), (lambda x, y, z: (z > 0) & (np.hypot(x * .9, (y - 9.5) * .75) < 4.6 + br + np.sin(np.arctan2(y - 9.5, x) * 5 + ph) * .7), 1 if of else 2, 'so'), (lambda x, y, z: (z > 0) & (np.hypot(x * .9, (y - 9) * .8) < 2.6 + br), 1 if of else 3, 'so')))], R.T((0, 0, 0)), B, 16))
    for i, (y, w, d) in enumerate(((16.4, 10.4, 7.6), (13.0, 11.6, 8.8), (9.6, 11.2, 9.0), (6.4, 9.6, 8.2), (3.6, 7.4, 6.8))):
        f = lambda q, w=w, d=d: L2(np.hypot(q[:, 0] / w, q[:, 2] / d) * min(w, d) - min(w, d), q[:, 1] + np.abs(q[:, 0]) * .22 - 1.2) - (1.28 - i * .06)
        gap = lambda q, f=f, i=i: np.maximum(f(q), np.where((q[:, 2] > 0), 1.4 + (i > 2) * 1.6 - np.abs(q[:, 0]), -9)); p.append(([(gap, 'bn', ink((lambda x, y, z: z < -1, 1, None)))], R.T((0, y, 0)), B, w + 4))
    p.append(([(cap((0, 1, -5.4), (0, 19, -5.8), 2.1), 'od', ink((lambda x, y, z: np.sin(y * 1.9) > .3, 1, None))), (cap((0, 5.5, 8.2), (0, 16.4, 7.4), 1.5, 1.9), 'bn')], R.T((0, 0, 0)), B, 22))
    for y, h, a in ((17, 9.5, .30), (13, 8.0, .12), (8.6, 6.4, -.05)): p.append(([(lock([(0, 0, 0), (0, h * .45, -h * .55), (0, h, -h * .7)], 1.9, .3), 'od')], R.T((0, y, -6)), B @ rx(-a), 13))
    # 골반 · 찢긴 수의
    p.append(([(ell((-4.2, .4, 0), (4.6, 3.4, 4.4)), 'bn'), (ell((4.2, .4, 0), (4.6, 3.4, 4.4)), 'bn'), (ell((0, -1.2, 1.6), (3.0, 2.6, 3.2)), 'od')], R.T((0, -.6, 0)), B, 12))
    for i, (x, w, h) in enumerate(((-4.4, 3.0, 9), (.6, 3.2, 12), (5.2, 2.7, 8))):
        s_ = sin(ph + i) * .12; f = lambda q, w=w, h=h, i=i: np.maximum(np.maximum(np.abs(q[:, 0]) - w, np.abs(q[:, 2] - np.sin(q[:, 0] * 1.3) * .5) - .8), np.maximum(q[:, 1] - .6, -q[:, 1] - h + np.abs(np.sin(q[:, 0] * 1.7 + i)) * 3)) * .75
        p.append(([(f, 'ro', ink((lambda x, y, z: np.sin(x * 1.5 + 1) > .6, 1, None)))], R.T((x, -1.4, 5.0 - abs(x) * .2)), R.G @ ry(P['twist'] * .7) @ rx(-.08 + s_), h + 3))
    # 머리
    for q in skull(R.neck + B @ V(0, -1.4, 3.2), R.HR, 1.16, 1, 2.6 if P['mouth'] else .2, 0 if of else 1): p.append(q)
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front; F1, F2 = frame(s, e, fr), frame(e, h, fr); l1, l2 = np.linalg.norm(e - s), np.linalg.norm(h - e)
        for q in skull(s + B @ V(sx * 1.2, -1.6, -.5), B @ ry(sx * .55) @ rz(-sx * .22), .92, 0, .2, 0 if of else 1): p.append(q)      # 어깨에 박힌 해골
        p.append((bone_((0, 2, 0), (0, l1 - 1, 0), 2.5), s, F1, l1 + 6)); p.append(([(ell((0, 0, 0), (2.9, 2.9, 2.9)), 'so', ink((al, 1 if of else 3, None)))], e, F2, 4))
        p.append((bone_((-1.9, 1, 0), (-1.5, l2 - 1, 0), 1.8) + bone_((2.0, 1, .6), (1.6, l2 - 1, .6), 1.6, 'od'), e, F2, l2 + 5))
        cu = P.get('cu', .55); p.append(([(rock((0, 3.6, 0), (6.6, 4.6, 4.2), .72, 5 + sx), 'bn', ink((lambda x, y, z: np.sin(x * 1.25) > .75, 1, None))), (cap((0, -1, 0), (0, 2, 0), 3.4), 'od')], h, F2, 11))
        for i in range(4):      # 손가락 넷 · 엄지: 마디마다 불거진 굵은 뼈 (조각을 나눠 사이에 선이 선다)
            x = (i - 1.5) * 3.7; a1 = V(x, 6.8, .6); a2 = a1 + V(x * .14, 5.0 - 2.0 * cu, 1.2 + 3.4 * cu); a3 = a2 + V(x * .05, 4.2 - 6.4 * cu, 1.6 + 1.6 * cu); p.append(([(cap(tuple(a1), tuple(a2), 1.55, 1.4), 'bn'), (lock([a2, a3, a3 + (a3 - a2) * .35], 1.45, .5), 'bn'), (ell(tuple(a1), (2.1, 2.1, 2.1)), 'bn'), (ell(tuple(a2), (1.95, 1.95, 1.95)), 'bn')], h, F2, 20))
        b1 = V(-sx * 5.4, 2.6, 1.4); b2 = b1 + V(-sx * 3.0, 3.4, 2.2); b3 = b2 + V(sx * 1.6 * cu, 3.4, 1.8); p.append(([(cap(tuple(b1), tuple(b2), 1.7, 1.5), 'bn'), (lock([b2, b3, b3 + (b3 - b2) * .4], 1.5, .5), 'bn'), (ell(tuple(b2), (2.0, 2.0, 2.0)), 'bn')], h, F2, 18))
        p.append(([(lock([(q * 2.6, 2.2, -2.4), (q * 3.4, 5.4, -5.4)], 1.5, .3), 'od') for q in (-1, 0, 1)], h, F2, 9))
    for k, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1); Q1, Q2 = frame(a, kn, kf), frame(kn, f, kf); lk = np.linalg.norm(kn - a); ls = np.linalg.norm(f - kn)
        p.append((bone_((0, 0, 0), (0, lk, 0), 2.7), a, Q1, lk + 6)); p.append((bone_((-1.4, 0, 0), (-1.0, ls, 0), 1.9) + bone_((1.7, 0, 0), (1.3, ls, 0), 1.6, 'od'), kn, Q2, ls + 5))
        p.append(([(ell((0, .2, .8), (3.4, 2.4, 4.0)), 'bn')] + [(lock([((i - 1) * 2.2, .4, 3), ((i - 1) * 2.9, -.6, 7.2)], 1.5, .8), 'bn') for i in range(3)], f, FR, 10))
    return p, R
def scatter(parts, t):      # 뼈가 와르르 무너진다 (t 0 선 모습 → 1 바닥에 쌓인 더미) · 거꾸로 넘기면 날아 모여 맞춰진다
    g = np.random.RandomState(11); out = []
    for i, (S, o, Q, rad) in enumerate(parts):
        a = g.uniform(0, TAU); d = g.uniform(2, 17); ax = g.normal(size=3); ax /= np.linalg.norm(ax); lag = min(1, max(0, t * 1.35 - .35 * (o[1] / 60))); q = lag * lag; h = g.uniform(1.5, 5.5) + max(0, 9 - d) * .55
        th = g.uniform(.7, 1.9) * lag; K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); W = I3 + sin(th) * K + (1 - cos(th)) * (K @ K); up = sin(lag * pi) * g.uniform(0, 7)
        out.append((S, V(o[0] * (1 - .55 * q) + cos(a) * d * q, o[1] * (1 - q) + h * q + up, o[2] * (1 - .55 * q) + sin(a) * d * q * .8), W @ Q, rad))
    return out
def render(P):
    parts, R = build(P); return L.down(*L.march(scatter(parts, P['heap']) if P.get('heap') else parts))[0]
def tip(P): R = Rig(D, P); return (R.arm['l'][2] + R.arm['r'][2]) / 2
def frames():
    P = M.p; M.idle(n=6); M.run(n=8, lean=.1, arm=.5)
    W = [P(pel=(0, -4, 0), lean=.55, L=(-1.0, .1, .6), R=(1.0, .1, .6)), P(pel=(0, 1.5, -2), lean=-.3, head=(-.3, 0, 0), mouth=1, L=(-.75, 2.0, -.1), R=(.75, 2.0, -.1), F=(-.3, .3, 2))]
    G = dict(F=(-.55, .5, 3)); K = P(pel=(0, -7, 4), lean=.95, head=(-.6, 0, 0), mouth=1, L=(-.6, .1, .98), R=(.6, .1, .98), **G); K2 = P(pel=(0, -6.6, 4), lean=.92, head=(-.55, .1, 0), mouth=1, L=(-.62, .08, .98), R=(.62, .08, .98), **G)
    M.A['attack'] = [W[0], W[1], K, K2, {**K, 'mouth': 0}, P(pel=(0, -3.5, 1), lean=.55, L=(-1.1, -.2, .6), R=(1.1, -.2, .6))]
    M.A['stuck'] = [P(pel=(0, -6.4 + 1.2 * q, 4 - 1.5 * q), lean=.92 - .16 * q, head=(-.5 + .12 * q, .12 * (i % 2), 0), L=(-.62, .08, .98), R=(.62, .08, .98), ph=i, **G) for i, q in enumerate((0, .5, 1, .4))]
    M.A['hit'] = [P(pel=(0, -2, -3), lean=-.2, roll=.12, head=(-.3, .3, .2), mouth=1, L=(-1.6, .3, .2), R=(1.6, .5, .2)), P(pel=(0, -5, 0), lean=.6, roll=-.08, head=(.4, 0, .1), L=(-1.2, -.4, .5), R=(1.2, -.4, .5))]
    dn = P(pel=(0, -5, 0), lean=.5, head=(.4, 0, .1), L=(-1.3, -.4, .4), R=(1.2, -.4, .5), off=1)
    M.A['death'] = [P(pel=(0, -1, -3), lean=-.35, head=(-.4, 0, .1), mouth=1, L=(-1.7, .8, .2), R=(1.6, .9, .2), off=1), *[{**dn, 'heap': f} for f in (.3, .55, .8, .95, 1)]]
    up = P(pel=(0, 0, 0), lean=.1, L=(-1.4, .1, .3), R=(1.4, .1, .3)); M.A['rise'] = [*[{**up, 'heap': f} for f in (1, .82, .62, .42, .2)], P(pel=(0, 1, -1), lean=-.3, head=(-.45, 0, 0), mouth=1, L=(-1.8, .7, .1), R=(1.8, .7, .1), F=(-.3, .3, 3)), P(pel=(0, 1, -1), lean=-.34, head=(-.5, .1, 0), mouth=1, L=(-1.85, .8, .1), R=(1.85, .8, .1), F=(-.3, .3, 3))]
    return M.A
A = frames()
if __name__ == '__main__': main(render, A, 'boneGiant', 'u_boneGiant', tip=tip)
