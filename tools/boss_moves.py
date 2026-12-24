"""사람 꼴 보스의 기술 동작 모음 (tools/boss3d.py의 Rig 자세로). 기술마다 어느 동작을 쓸지 · 덧붙일 것(지팡이 각도 · 빛)만 보스 파일에서 정한다.
손 자리는 몸 크기에 맞춘 단위: L/R = (어깨 너비의 몇 배, 어깨 높이의 몇 배, 팔 길이의 몇 배 앞) · 발 F = (왼발, 오른발, 벌림)"""
from boss3d import *
def flesh(prims, k=2.2, extra=(), wd=2.6, den=1.35, sm_=.8, nost=(), seam=None):   # seam: 실밥 대신 그 재질의 어두운 골만 (갑옷 · 돌 · 옷)
    """prims: (거리, 재질, 임자). 녹여 붙인 한 덩이 + 임자가 다르면 꿰맨 자국 · 같으면 근육 골"""
    F = [q[0] for q in prims]; mt = np.array([L.MATS.index(q[1]) for q in prims]); ow = np.array([q[2] for q in prims]); th = L.MATS.index('th' if seam is None else L.MATS[0] if seam == 'own' else seam)
    def dist(p): d = np.stack([f(p) for f in F], 1); m = d.min(1); return m - np.log(np.exp(np.clip(-(d - m[:, None]) * 2 / k, -60, 0)).sum(1)) * k / 2
    e2 = ink(*extra) if extra else None
    def mark(p, tn, mi):
        d = np.stack([f(p) for f in F], 1); a = d.argmin(1); n = np.arange(len(a)); d0 = d[n, a]; mi = mt[a].copy(); tn = tn.copy()
        same = np.where((ow[None] == ow[a][:, None]) & (np.arange(len(F))[None] != a[:, None]), d, 1e9).min(1) - d0; oth = np.where(ow[None] != ow[a][:, None], d, 1e9).min(1) - d0
        tn = np.where(same < .75, np.maximum(tn - 1, 0), tn)
        if e2: tn, mi = e2(p, tn, mi)
        u = p[:, 0] * .8 + p[:, 1] * .75 + p[:, 2] * .5; ns = np.isin(mt[a], [L.MATS.index(q) for q in nost]); st = (oth < wd) & (np.sin(u * den) > .80) & ~ns; sm = oth < sm_
        fg = np.array([q[2] == 9 for q in prims])[a]; tn = np.where(fg & (same < 1.0), 0, tn)
        if seam is None: tn = np.where(st, 2, tn); mi = np.where(st, th, mi)
        tn = np.where(sm, 0, tn); mi = np.where(sm, th, mi) if seam != 'own' else mi; return tn, mi
    return (dist, prims[0][1], mark)
def loc(f, o, R): o = np.array(o, float); return lambda p: f((p - o) @ R)
def fist(H0, F, sx, s, cu, m, ow=9, thin=1.0):
    """손 하나: 손바닥 · 손가락 넷 · 엄지 (cu 0 편 손 · 1 주먹) → flesh에 넣을 조각들"""
    W = lambda f: loc(f, H0, F); P_ = [(W(ell((0, 2.4 * s, 0), (4.7 * s * thin, 3.8 * s, 2.7 * s))), m, ow)]
    for i in range(4):
        x = (i - 1.5) * 2.85 * s * thin; a1 = V(x, 4.6 * s, -1.2 * s); a2 = a1 + V(x * .16 * (1 - cu), (3.7 - 1.5 * cu) * s, (.6 + 2.6 * cu) * s); a3 = a2 + V(x * .1 * (1 - cu), (3.2 - 5.4 * cu) * s, (1.0 + 1.8 * cu) * s); P_.append((W(lock([a1, a2, a3], 1.7 * s * thin, 1.45 * s * thin)), m, ow))
    P_.append((W(lock([V(-sx * 3.6 * s * thin, 1.6 * s, 1.4), V(-sx * (5.4 - 1.4 * cu) * s * thin, 4.4 * s, 2.8 * s), V(-sx * (5.0 - 4.0 * cu) * s * thin, 6.4 * s, (3.4 + 1.2 * cu) * s)], 1.8 * s * thin, 1.3 * s * thin)), m, ow)); return P_
def at(o, prims): return [(lambda q, f=f, o=o: f(q + o), a, b) for f, a, b in prims]      # 세상 자리 조각을 o 둘레로
def slab(c, b, seed=0, n=7, cut=(.70, .88), rot=None):
    """깎은 바위: 상자를 아무 방향 평면으로 쳐낸다 → (거리, 새김). 새김은 면마다 색이 조금씩 다르고 · 위쪽 모서리는 밝고 · 아래쪽 모서리는 어둡다 (칠한 돌처럼)"""
    c, b = np.array(c, float), np.array(b, float); g = np.random.RandomState(seed); N = [V(*v) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
    for _ in range(n): v = g.normal(size=3); v /= np.linalg.norm(v); v = v * (1 / b); v /= np.linalg.norm(v); N.append(v)
    N = np.array(N); D = np.abs(N) @ b; D[6:] *= g.uniform(*cut, n); J = g.choice([-1, 0, 0, 0, 1], len(N)); M_ = I3 if rot is None else rot
    d_ = lambda p: ((p - c) @ M_) @ N.T - D
    def mark(p, tn, mi):
        d = d_(p); a = d.argmax(1); k = np.arange(len(a)); d0 = d[k, a]; d[k, a] = -1e9; b2 = d.argmax(1); e = d0 - d.max(1); up = (N[a] + N[b2]) @ M_[1]
        tn = np.clip(tn + J[a], 0, 3); tn = np.where((e < .55) & (up > .35), np.minimum(tn + 1, 4), tn); return np.where((e < .45) & (up < -.3), np.maximum(tn - 1, 0), tn), mi
    return (lambda p: d_(p).max(1) * .92), mark
def shard(a, b, r, seed=0, n=7, tip=.55, flat=1.0, rough=.35, front=(0, 0, 1)):
    """a→b로 길쭉하게 깨진 돌조각: 옆면마다 거리 · 기울기가 다르고 양 끝이 비스듬히 부러졌다 (tip 클수록 뾰족) · flat 앞뒤 납작 · 표면이 조금 울퉁불퉁 → (거리, 새김)"""
    a, b = np.array(a, float), np.array(b, float); c = (a + b) / 2; h = np.linalg.norm(b - a) / 2; Q = frame(a, b, front); g = np.random.RandomState(seed); N, D = [], []; o0 = g.uniform(0, TAU)
    for i in range(n): t = o0 + (i + g.uniform(-.28, .28)) / n * TAU; v = V(cos(t), g.uniform(-tip, tip) * r / h * 1.6, sin(t) / flat); v /= np.linalg.norm(v); N.append(v); D.append(r * g.uniform(.72, 1.08) * (1 if flat == 1 else math.hypot(v[0], v[2] * flat) / max(1e-6, math.hypot(v[0], v[2]))))
    for s in (-1, 1):
        for _ in range(3): v = V(g.uniform(-1, 1) * tip * 1.5, s, g.uniform(-1, 1) * tip * 1.5); v /= np.linalg.norm(v); N.append(v); D.append(h * g.uniform(.72, 1.0) * abs(v[1]) + r * .25 * (1 - abs(v[1])))
    N, D = np.array(N), np.array(D); J = g.choice([-1, 0, 0, 0, 1], len(N)); up_ = Q[1]; w = g.uniform(0, 6, 3)
    d_ = lambda p: ((p - c) @ Q) @ N.T - D
    def mark(p, tn, mi):
        d = d_(p); q = d.argmax(1); k = np.arange(len(q)); d0 = d[k, q]; d[k, q] = -1e9; q2 = d.argmax(1); e = d0 - d.max(1); up = (N[q] + N[q2]) @ up_; x, y, z = ((p - c) @ Q).T
        tn = np.clip(tn + J[q], 0, 3); tn = np.where((e < .6) & (up > .25), np.minimum(tn + 1, 4), tn); tn = np.where((e < .5) & (up < -.3), np.maximum(tn - 1, 0), tn)
        ck = np.abs(x * .8 + z * .5 + np.sin(y * 1.1 + w[0]) * .9 + np.sin(y * 2.7 + w[1]) * .4 - r * .1) < .3; return np.where(ck & (np.sin(y * .5 + w[2]) > .55) & (r > 2.6), np.maximum(tn - 2, 0), tn), mi
    f = lambda p: d_(p).max(1) * .86 - (np.sin(p[:, 0] * .75 + w[0]) + np.sin(p[:, 1] * .8 + w[1]) + np.sin(p[:, 2] * .7 + w[2])) * rough * .5
    return f, mark
def then(*fs):      # 새김 여럿을 차례로
    def f(p, tn, mi):
        for q in fs: tn, mi = q(p, tn, mi)
        return tn, mi
    return f
class Moves:
    def __init__(s, D, base, lean=0.15, step=0.5, F=(-0.25, 0.3, 0), L=(-1.3, 0.35, 0.25), R=(1.3, 0.35, 0.25), heavy=1.0):
        s.D, s.F0, s.L0, s.R0, s.lean, s.step, s.heavy = D, F, L, R, lean, step, heavy; s.al, s.ll = sum(D['arm']), sum(D['leg']); s.U = D['hip'] / 15; s.A, s.beat = {}, {}; s.base = {**STAND, 'ph': 0.0, 'lit': 0, 'mouth': 0, **base}
    def hand(s, h): return (h[0] * s.D['sh'][0], h[1] * s.D['sh'][1], h[2] * s.al)
    def feet(s, F, y=(0, 0)): w = s.D['hw'] * 1.35; return dict(fl=(-w - F[2] * s.U, y[0] * s.U, F[0] * s.ll), fr=(w + F[2] * s.U, y[1] * s.U, F[1] * s.ll))
    def p(s, L=None, R=None, F=None, up=(0, 0), pel=(0, -1, 0), **k):
        q = {**s.base, 'lean': s.lean, 'hl': s.hand(L or s.L0), 'hr': s.hand(R or s.R0), 'pel': tuple(v * s.U for v in pel), **s.feet(F or s.F0, up)}; q.update(k); return q
    def add(s, name, frames, beat): s.A[name] = frames; s.beat[name] = beat; return s
    # 왼쪽 · 오른쪽을 고르는 손질: side 1 = 오른손이 친다
    def two(s, side, near_, far): return dict(R=near_, L=(-far[0], *far[1:])) if side > 0 else dict(L=(-near_[0], *near_[1:]), R=far)
    def idle(s, n=6, amp=1.0, **e):
        w = lambda i, o=0: sin((i / n + o) * TAU); s.A['idle'] = [s.p(pel=(0, -1 - 0.7 * amp * w(i), 0), lean=s.lean + 0.03 * w(i), L=(s.L0[0], s.L0[1] + 0.05 * w(i, .2), s.L0[2]), R=(s.R0[0], s.R0[1] + 0.05 * w(i, .2), s.R0[2]), ph=i / n * TAU, **e) for i in range(n)]
    def run(s, n=8, lean=0.18, lift=0.28, arm=0.45, **e):
        b = s.p(lean=s.lean + lean, **e); s.A['run'] = [{**p, 'ph': i / n * TAU} for i, p in enumerate(walk(b, n, s.ll * s.step, s.ll * lift, 1.2 * s.U, s.al * arm, sway=0.06 * s.heavy))]
    def go(s, name, wind, hit, after=None, n=1, back=1, w={}, k={}, beat=None):   # 준비 자세들 → 치는 자세들 → 돌아오기
        W = [{**p, **w} for p in wind]; K = [{**p, **k} for p in hit]
        for i, p in enumerate(W + K): p['ph'] = i * 1.3
        fr = seq(W[0], *([(W[1], n)] if len(W) > 1 else []), *W[2:], *K, (after or s.p(ph=(len(W) + len(K)) * 1.3), back)); return s.add(name, fr, beat or len(W) + (n if len(W) > 1 else 0))
    def jab(s, name, side=1, **e):
        t = side; return s.go(name, [s.p(twist=.3 * t, **s.two(t, (1.25, .75, -.1), (.8, .7, .5))), s.p(pel=(0, -2.5, -3), twist=.95 * t, lean=.3, head=(-.1, -.8 * t, 0), eye=2, F=(.25, -.45, 0) if t > 0 else (-.45, .25, 0), **s.two(t, (1.35, .95, -.6), (.5, .8, .6)))],
            [s.p(pel=(0, -3, 5), twist=-.75 * t, lean=.42, head=(-.3, .6 * t, 0), eye=2, F=(-.55, .6, 0) if t > 0 else (.6, -.55, 0), **s.two(t, (.25, .85, 1.0), (1.2, .5, -.3))), s.p(pel=(0, -3, 5), twist=-.85 * t, lean=.45, head=(-.3, .7 * t, 0), F=(-.55, .6, 0) if t > 0 else (.6, -.55, 0), **s.two(t, (.15, .78, .95), (1.2, .5, -.3)))], **e)
    def upper(s, name, side=1, **e):
        t = side; return s.go(name, [s.p(twist=.4 * t, lean=.4, **s.two(t, (1.2, .1, 0), (.8, .7, .5))), s.p(pel=(0, -6, -2), twist=.8 * t, roll=-.15 * t, lean=.6, head=(-.3, -.6 * t, 0), eye=2, **s.two(t, (1.1, -.35, .1), (.7, .8, .5)))],
            [s.p(pel=(0, 1.5, 3), twist=-.5 * t, lean=-.2, head=(-.4, .3 * t, 0), eye=2, F=(-.4, .4, 0), up=(1.5, 0) if t > 0 else (0, 1.5), **s.two(t, (.45, 1.95, .5), (1.4, .2, -.3))), s.p(pel=(0, 1, 3), twist=-.6 * t, lean=-.16, head=(-.35, .3 * t, 0), F=(-.4, .4, 0), **s.two(t, (.4, 1.85, .45), (1.4, .2, -.3)))], **e)
    def smash(s, name, **e):      # 두 손 치켜들어 땅 찍기
        return s.go(name, [s.p(pel=(0, -3, 0), lean=.4, L=(-.9, .3, .5), R=(.9, .3, .5)), s.p(pel=(0, 1, -1), lean=-.25, head=(-.2, 0, 0), eye=2, L=(-.95, 2.0, -.05), R=(.95, 2.0, -.05)), s.p(pel=(0, 1.4, -1.5), lean=-.34, head=(-.15, 0, 0), eye=2, L=(-.9, 2.0, -.25), R=(.9, 2.0, -.25))],
            [s.p(pel=(0, -6, 3), lean=.9, head=(-.6, 0, 0), eye=2, F=(-.5, .4, 2), L=(-.7, .3, .92), R=(.7, .3, .92)), s.p(pel=(0, -5.6, 3), lean=.85, head=(-.55, 0, 0), F=(-.5, .4, 2), L=(-.75, .28, .9), R=(.75, .28, .9))], **e)
    def smash1(s, name, side=1, **e):
        t = side; return s.go(name, [s.p(twist=.2 * t, **s.two(t, (1.1, 1.3, .2), (1.2, .4, .2))), s.p(pel=(0, 1, -2), twist=.6 * t, lean=-.2, head=(-.1, -.5 * t, 0), eye=2, F=(.1, -.3, 0) if t > 0 else (-.3, .1, 0), **s.two(t, (1.0, 1.95, -.3), (.8, .7, .6)))],
            [s.p(pel=(0, -5, 3), twist=-.4 * t, lean=.8, head=(-.55, .3 * t, 0), eye=2, F=(-.55, .5, 1), **s.two(t, (.45, .35, .95), (1.3, .7, -.3))), s.p(pel=(0, -4.8, 3), twist=-.45 * t, lean=.78, head=(-.5, .3 * t, 0), F=(-.55, .5, 1), **s.two(t, (.42, .3, .92), (1.3, .6, -.3)))], **e)
    def hurl(s, name, w2={}, **e):       # 두 손으로 들어 올려 던지기
        return s.go(name, [s.p(pel=(0, -5, 1), lean=.75, head=(-.2, 0, 0), L=(-.5, .1, .7), R=(.5, .1, .7)), s.p(pel=(0, .5, -2), lean=-.25, head=(-.2, 0, 0), eye=2, L=(-.6, 1.95, -.1), R=(.6, 1.95, -.1), **w2)],
            [s.p(pel=(0, -2.5, 5), lean=.55, head=(-.35, 0, 0), eye=2, F=(-.6, .6, 0), L=(-.5, 1.15, .9), R=(.5, 1.15, .9)), s.p(pel=(0, -3, 5), lean=.65, head=(-.35, 0, 0), F=(-.6, .6, 0), L=(-.6, .6, .95), R=(.6, .6, .95))], **{'n': 2, **e})
    def sky(s, name, side=0, **e):       # 하늘로 손을 뻗었다 → 끌어내린다 (side 0 = 두 손)
        up = dict(L=(-1.1, 1.9, .1), R=(1.1, 1.9, .1)) if not side else s.two(side, (.9, 2.0, .15), (1.4, .4, -.2)); dn = dict(L=(-1.2, .5, .7), R=(1.2, .5, .7)) if not side else s.two(side, (.7, .35, .85), (1.5, .6, -.4))
        return s.go(name, [s.p(pel=(0, -2, 0), lean=.25, L=(-.8, .7, .5), R=(.8, .7, .5)), s.p(pel=(0, 1, 0), lean=-.25, head=(-.4, 0, 0), eye=2, mouth=1, **up), s.p(pel=(0, 1.3, 0), lean=-.3, head=(-.45, 0, 0), eye=2, mouth=1, **up)],
            [s.p(pel=(0, -3.5, 1), lean=.5, head=(-.4, 0, 0), eye=2, F=(-.45, .45, 1), **dn), s.p(pel=(0, -3, 1), lean=.42, head=(-.35, 0, 0), F=(-.45, .45, 1), **dn)], **e)
    def push(s, name, **e):       # 옆구리에 모아 → 앞으로 밀어낸다
        return s.go(name, [s.p(twist=.3, L=(-.3, .5, .55), R=(.8, .45, .4)), s.p(pel=(0, -3.5, -3), lean=.25, twist=.95, head=(-.1, -.8, 0), eye=2, F=(.3, -.5, 0), L=(.35, .45, .55), R=(1.1, .4, .1))],
            [s.p(pel=(0, -3.5, 4), lean=.42, head=(-.3, 0, 0), eye=2, F=(.6, -.55, 0), L=(-.35, .95, .95), R=(.35, .95, .95)), s.p(pel=(0, -3.5, 4), lean=.4, head=(-.3, 0, 0), eye=2, F=(.6, -.55, 0), L=(-.5, .95, .92), R=(.5, .95, .92))], **e)
    def point(s, name, side=1, y=1.0, **e):   # 한 손을 뻗어 가리킨다
        t = side; return s.go(name, [s.p(twist=.2 * t, **s.two(t, (.6, .9, .4), (1.3, .35, 0))), s.p(pel=(0, -.5, -1), twist=.55 * t, lean=-.05, head=(-.1, -.4 * t, 0), eye=2, **s.two(t, (.9, 1.35, .1), (1.4, .5, -.1)))],
            [s.p(pel=(0, -2, 2), twist=-.45 * t, lean=.3, head=(-.25, .35 * t, 0), eye=2, mouth=1, F=(-.4, .45, 0), **s.two(t, (.55, y, 1.0), (1.5, .6, -.35))), s.p(pel=(0, -2, 2), twist=-.42 * t, lean=.27, head=(-.22, .35 * t, 0), eye=2, F=(-.4, .45, 0), **s.two(t, (.55, y, .97), (1.5, .55, -.35)))], **e)
    def sweep(s, name, side=1, y=.7, **e):    # 가로로 크게 휘두른다
        t = side; return s.go(name, [s.p(twist=.5 * t, **s.two(t, (1.4, .8, .1), (.6, .8, .6))), s.p(pel=(0, -3, -2), twist=1.2 * t, lean=.25, head=(-.1, -.95 * t, 0), eye=2, F=(.2, -.4, 1) if t > 0 else (-.4, .2, 1), **s.two(t, (1.5, y + .15, -.5), (.2, .8, .7)))],
            [s.p(pel=(0, -3.5, 2), twist=.1 * t, lean=.42, head=(-.25, 0, 0), eye=2, F=(-.4, .5, 1), **s.two(t, (.9, y, .95), (1.2, .6, 0))), s.p(pel=(0, -3.5, 3), twist=-.9 * t, lean=.45, head=(-.25, .7 * t, 0), eye=2, F=(-.5, .5, 1), **s.two(t, (.1, y - .05, .95), (1.3, .5, -.3))), s.p(pel=(0, -3, 3), twist=-1.15 * t, lean=.4, head=(-.2, .9 * t, 0), F=(-.5, .5, 1), **s.two(t, (-.2, y - .1, .85), (1.3, .5, -.3)))], **e)
    def roar(s, name, **e):
        return s.go(name, [s.p(pel=(0, -4, 0), lean=.6, head=(.25, 0, 0), L=(-.7, .6, .5), R=(.7, .6, .5)), s.p(pel=(0, -6, 0), lean=.85, head=(.35, 0, 0), eye=2, L=(-.4, .6, .5), R=(.4, .6, .5))],
            [s.p(pel=(0, .5, 0), lean=-.32, head=(-.45, 0, 0), eye=2, mouth=1, F=(-.3, .3, 3), L=(-1.85, .8, .05), R=(1.85, .8, .05)), s.p(pel=(0, .8, 0), lean=-.38, head=(-.55, .1, 0), eye=2, mouth=1, F=(-.3, .3, 3), L=(-1.9, .9, 0), R=(1.9, .9, 0)), s.p(pel=(0, .5, 0), lean=-.34, head=(-.5, -.1, 0), eye=2, mouth=1, F=(-.3, .3, 3), L=(-1.9, .8, 0), R=(1.9, .8, 0))], **e)
    def stomp(s, name, side=1, **e):
        t = side; return s.go(name, [s.p(pel=(-1.5 * t, 0, 0), roll=.08 * t), s.p(pel=(-2.5 * t, 1, -1), lean=-.12, roll=.16 * t, eye=2, up=(0, 11) if t > 0 else (11, 0), F=(-.1, .45, 1) if t > 0 else (.45, -.1, 1), L=(-1.6, .8, 0), R=(1.6, .8, 0))],
            [s.p(pel=(1 * t, -4.5, 2), lean=.5, roll=-.08 * t, head=(-.3, 0, 0), eye=2, F=(-.35, .5, 2) if t > 0 else (.5, -.35, 2), L=(-1.5, .1, .1), R=(1.5, .1, .1)), s.p(pel=(.5 * t, -4, 2), lean=.42, head=(-.3, 0, 0), F=(-.35, .5, 2) if t > 0 else (.5, -.35, 2), L=(-1.5, .15, .1), R=(1.5, .15, .1))], **e)
    def rush(s, name, n=6, w={}, k={}, lean=.85, **e):   # 웅크렸다 → 몸을 숙이고 내달린다 (달리는 장면은 되풀이)
        R_ = [{**p, 'ph': i * 1.3, 'eye': 2, **k} for i, p in enumerate(walk(s.p(pel=(0, -3.5, 4), lean=lean, head=(-.55, 0, 0), L=(-1.2, .45, -.1), R=(1.2, .45, -.1)), n, s.ll * s.step * 1.35, s.ll * .4, 1.4 * s.U, s.al * .7, sway=.08))]
        W = [{**p, **w} for p in (s.p(pel=(0, -3, -2), lean=.5, F=(.1, -.4, 0)), s.p(pel=(0, -6, -5), lean=.8, head=(-.4, 0, 0), eye=2, F=(.25, -.6, 0), L=(-1.4, .5, -.5), R=(1.4, .5, -.5)))]; fr = seq(W[0], (W[1], 1), *R_, s.p(lean=.35), s.p()); return s.add(name, fr, 3)
    def leap(s, name, L=(-1.0, 1.9, -.1), R=(1.0, 1.9, -.1), Ld=(-.7, .2, .9), Rd=(.7, .2, .9), **e):
        t = dict(F=(-.3, .15, 0), up=(12, 15), ftl=(.7, -.2), ftr=(.5, .2)); return s.go(name, [s.p(pel=(0, -5, 0), lean=.55, L=(-1.3, .1, -.2), R=(1.3, .1, -.2)), s.p(pel=(0, -7.5, 0), lean=.75, head=(-.5, 0, 0), eye=2, L=(-1.4, .4, -.5), R=(1.4, .4, -.5), F=(-.3, .3, 2))],
            [s.p(pel=(0, 8, 0), lean=0, head=(-.2, 0, 0), eye=2, L=L, R=R, **t), s.p(pel=(0, 10, 0), lean=-.3, head=(0, 0, 0), eye=2, L=L, R=R, **t), s.p(pel=(0, 7, 0), lean=.25, eye=2, L=L, R=R, **t), s.p(pel=(0, -7, 2), lean=.85, head=(-.55, 0, 0), eye=2, F=(-.45, .45, 3), L=Ld, R=Rd), s.p(pel=(0, -6, 2), lean=.75, head=(-.5, 0, 0), F=(-.45, .45, 3), L=Ld, R=Rd)], **{'beat': 2, 'n': 0, **e})
    def kneel(s, name, side=1, **e):     # 한쪽 무릎을 꿇고 땅을 짚는다
        t = side; g = dict(F=(-.55, .45, 1), ftl=(.9, -.2)); return s.go(name, [s.p(pel=(0, 0, 0), **s.two(t, (1.0, 1.5, .1), (1.3, .4, 0))), s.p(pel=(0, .8, -1), lean=-.18, twist=.4 * t, head=(0, -.3 * t, 0), eye=2, **s.two(t, (.9, 1.95, -.1), (1.0, .7, .5)))],
            [s.p(pel=(0, -7.5, 2), lean=.75, twist=-.35 * t, head=(-.5, .3 * t, 0), eye=2, **g, **s.two(t, (.5, .05, .9), (1.5, .7, -.3))), s.p(pel=(0, -7.5, 2), lean=.72, twist=-.3 * t, head=(-.45, .3 * t, 0), eye=2, **g, **s.two(t, (.5, .03, .9), (1.5, .6, -.3)))], **e)
    def breath(s, name, w={}, k={}, **e):
        b = lambda i: s.p(pel=(0, -4, 4), lean=.6 + .04 * (i % 2), head=(-.42, .08 * (i - 1), 0), eye=2, mouth=1, F=(-.55, .5, 1), L=(-1.6, .35, -.3), R=(1.6, .35, -.3)); return s.go(name, [s.p(lean=0, mouth=1), s.p(pel=(0, 1, -2), lean=-.35, head=(-.3, 0, 0), eye=0, mouth=1, L=(-1.7, .7, -.2), R=(1.7, .7, -.2))], [b(0), b(1), b(2)], w=w, k=k, **e)
    def curl(s, name, **e):       # 몸을 웅크려 버틴다
        c = lambda i: s.p(pel=(0, -7 + .3 * (i % 2), 0), lean=1.0, head=(.5, 0, 0), eye=0, F=(-.15, .2, 0), L=(-.55, .15, .6), R=(.55, .15, .6)); return s.go(name, [s.p(pel=(0, -3, 0), lean=.5, L=(-.8, .5, .5), R=(.8, .5, .5))], [c(0), c(1), c(2), c(3)], beat=1, **e)
    def spin(s, name, n=8, turns=1, w={}, k={}, y=.75, **e):
        W_ = lambda a: {**s.p(pel=(0, -3.4, 0), lean=.18, twist=a, head=(-.1, .2, 0), eye=2, L=(-1.9, y, .1), R=(1.9, y, .1)), 'fl': (-s.D['hw'] * 1.5 * cos(a), 0, s.D['hw'] * 1.5 * sin(a)), 'fr': (s.D['hw'] * 1.5 * cos(a), 0, -s.D['hw'] * 1.5 * sin(a)), 'ftl': (0, a - .25), 'ftr': (0, a + .25), 'ph': a, **k}
        fr = seq({**s.p(twist=.5, lean=.3), **w}, ({**s.p(pel=(0, -4.5, 0), twist=1.0, lean=.38, head=(0, -.7, 0), eye=2, L=(-.3, .8, .6), R=(1.4, .8, -.4)), **w}, 1), *[W_(1.0 - TAU / n * i) for i in range(1, n * turns + 1)], s.p(pel=(0, -2.5, 0), twist=-.5, lean=.35), s.p()); return s.add(name, fr, 3)
    def hit(s, name='hit', **e): s.A[name] = [s.p(pel=(0, -2, -3), lean=-.25, roll=.13, head=(-.3, .3, .2), eye=0, L=(-1.6, .8, .2), R=(1.6, 1.0, .2), F=(-.5, .25, 0), **e), *[s.p(pel=(0, -5, -2), lean=.5, roll=r, head=(.45, 0, -r * 2), eye=0, ph=i + 1, L=(-1.2, .1, .4), R=(1.2, .1, .4), F=(-.45, .25, 0), **e) for i, r in enumerate((-.1, .08, 0))]]
    # 숨 고르기 · 크게 비틀 · 박힌 주먹 (2026-12-24: 보스마다 눈에 보이는 빈틈)
    def rest(s, name='rest', n=6, L=(-.95, .06, .75), R=(.95, .06, .75), lean=.62, y=-4.6, F=(-.3, .35, 2), **e):      # 무릎에 손을 짚고 어깨로 숨을 쉰다
        w = lambda i, o=0: sin((i / n + o) * TAU); s.A[name] = [s.p(pel=(0, y - 1.1 * w(i), 1), lean=lean + .07 * w(i), head=(.1 + .13 * w(i, .12), 0, 0), F=F, L=(L[0], L[1] + .05 * w(i), L[2]), R=(R[0], R[1] + .05 * w(i), R[2]), **{'eye': 1 if i % 3 else 0, 'mouth': 1, 'ph': i / n * TAU, **e}) for i in range(n)]
    def daze(s, name='dazed', n=6, L=(-1.15, 0, .5), R=(1.0, .15, .8), y=-7.2, lean=.55, F=(-.55, .4, 1), **e):      # 한쪽 무릎이 꺾이고 고개가 돈다
        s.A[name] = [s.p(pel=(.8 * cos(t), y, 0), lean=lean + .04 * sin(t), roll=.08 * cos(t), head=(.3, .3 * sin(t), .35 * cos(t)), F=F, L=L, R=R, **{'eye': 0, 'mouth': 1, 'ftl': (.9, -.2), 'ph': t, **e}) for t in (i / n * TAU for i in range(n))]
    def stuck(s, name='stuck', side=1, n=6, **e):      # 땅에 박힌 주먹을 뽑으려고 몸을 젖혔다 놓았다 한다
        t = side; s.A[name] = [s.p(pel=(0, -5 + 1.3 * q, 3 - 2.2 * q), twist=(-.42 + .12 * q) * t, lean=.8 - .22 * q, head=(-.45 + .1 * q, .3 * t, 0), F=(-.55, .5, 1), **{'eye': 2, 'ph': i, **s.two(t, (.43, .32 - .02 * q, .93), (1.25, .55 + .25 * q, -.3 + .5 * q)), **e}) for i, q in enumerate(max(0, sin(i / n * TAU)) for i in range(n))]
    def death(s, pel=-9.5, kn=.62, lie=1.38, **e):
        K = dict(F=(-kn, -kn + .05, 0), ftl=(1.2, -.1), ftr=(1.2, .1)); s.A['death'] = seq(s.p(pel=(0, -1, -4), lean=-.42, head=(-.5, 0, .1), eye=2, mouth=1, L=(-1.8, 1.0, .2), R=(1.7, 1.2, .2), F=(-.55, .25, 0), **e), s.p(pel=(0, pel * .62, 0), lean=.3, head=(.3, 0, 0), eye=0, ph=1, L=(-1.2, 0, .3), R=(1.2, 0, .3), **K, **e), s.p(pel=(0, pel * .7, 0), lean=.85, roll=.08, head=(.35, 0, .1), eye=0, ph=2, L=(-1.1, .4, .85), R=(.6, .6, .5), **K, **e), (s.p(pel=(0, pel, 0), lean=lie, head=(-.1, .5, 0), eye=0, ph=3, L=(-1.5, .95, .5), R=(1.5, .95, .5), **K, **e), 1), s.p(pel=(0, pel * 1.04, 0), lean=lie + .05, head=(-.1, .6, 0), eye=None, ph=3.4, L=(-1.5, .9, .45), R=(1.5, .9, .45), **K, **e))
    def art(s, extra='', as_=None): m = {k: k for k in s.beat}; m.update(as_ or {}); print('as: { ' + ', '.join(f"{k}: '{v}'" for k, v in m.items()) + ' }, beat: { ' + ', '.join(f'{k}: {v}' for k, v in s.beat.items()) + ' }')
def lead(R, by=.3):      # 앞장선 손: 더 높이 · 더 앞으로 나간 쪽 (치기 직전 번쩍임 · 이펙트가 나는 자리)
    l, r = R.arm['l'][2], R.arm['r'][2]; return l if l[1] + l[2] * by > r[1] + r[2] * by else r
def skirt(h, r0, r1, sway=(0, 0), ph=0.0, folds=7, rag=2.0, z=0.8):   # 긴 옷자락: 주름진 원뿔 · 밑단이 들쭉날쭉 (y 0 = 허리, -h = 밑단)
    def f(p):
        t = np.clip(-p[:, 1] / h, 0, 1); x = p[:, 0] - sway[0] * t * t; zz = (p[:, 2] - sway[1] * t * t) / z; a = np.arctan2(x, zz); r = r0 + (r1 - r0) * t ** .9 + np.sin(a * folds + ph) * .9 * t; return np.maximum((np.hypot(x, zz) - r) * .7, np.maximum(p[:, 1] - 1, -p[:, 1] - h + np.sin(a * folds * 1.5 + 1) * rag * .5 + rag * .5))
    return f
