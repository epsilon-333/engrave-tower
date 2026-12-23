"""원래 도트 그림을 부위로 나눠 그 윤곽 · 색 그대로 부풀리는 입체 (2026-12-22 사용자: 「걍 똑같이 3d만들어봐」)
  G = grid(원본 시트, 자를 상자, 색 → (재질, 단))  ·  LAB = label(G, 부위 고르는 함수)  ·  Puff(G, LAB, 부위, …).shape(…)
서 있으면 원래 그림과 똑같고, 부위가 관절로 돌면 돌아간 만큼만 빛이 달라진다."""
from boss_moves import *
def grid(file, box_, pal):
    im = np.array(Image.open(os.path.join(HERE, '../public/assets/custom', file)).convert('RGBA').crop(box_)).astype(int); return [[pal.get(tuple(im[y, x, :3])) if im[y, x, 3] else None for x in range(im.shape[1])] for y in range(im.shape[0])]
def label(G, lab):
    H, W = len(G), len(G[0]); A = [[(lab(x, y) or '.') if G[y][x] else '.' for x in range(W)] for y in range(H)]
    for k in set(sum(A, [])) - {'.'}:      # 떨어져 나온 자투리는 버린다 (움직일 때 떠다니는 점이 된다)
        todo = {(x, y) for y in range(H) for x in range(W) if A[y][x] == k}; gs = []
        while todo:
            st = [todo.pop()]; g = []
            while st:
                x, y = st.pop(); g.append((x, y))
                for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1), (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1)):
                    if q in todo: todo.discard(q); st.append(q)
            gs.append(g)
        for g in sorted(gs, key=len)[:-1]:
            for x, y in g: A[y][x] = '.'
    return A
class Puff:
    """k 부위 · at (몸 가운데 열, 발밑 줄) · ext 가려진 자리까지 넓힌 몫 (열, 줄, 반너비, 반높이) 하나나 여럿 · dep (깊이 가운데, 앞뒤 반두께)"""
    def __init__(s, G, LAB, k, at, ext, dep, soft=2):
        s.kl = 5      # 돌아갔을 때 명암이 옮겨 가는 세기 (작을수록 납작)
        n, pad = 3, 6; GH, GW = len(G), len(G[0]); s.CX0, s.FT0 = at; s.GH, s.GW = GH, GW; ys, xs = np.mgrid[0:(GH + pad * 2) * n, 0:(GW + pad * 2) * n]; X, Y = (xs + .5) / n - pad, (ys + .5) / n - pad; own = np.array([[LAB[y][x] == k for x in range(GW)] for y in range(GH)])
        ix, iy = np.floor(X).astype(int), np.floor(Y).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < GW) & (iy < GH); m = np.zeros(X.shape, bool); m[ok] = own[iy[ok], ix[ok]]
        for a, b, rx_, ry_ in ([] if not ext else [ext] if not isinstance(ext, list) else ext): m |= ((X - a - .5) / rx_) ** 2 + ((Y - b - .5) / ry_) ** 2 < 1
        e = np.zeros_like(m); e[1:-1, 1:-1] = m[1:-1, 1:-1] & ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:]); q = np.stack([X[e], Y[e]], 1); d = np.sqrt(((X[..., None] - q[:, 0]) ** 2 + (Y[..., None] - q[:, 1]) ** 2).min(-1)); s.d = np.where(m, -d - .17, d - .17); s.n, s.pad = n, pad
        for _ in range(soft): s.d[1:-1, 1:-1] = (s.d[1:-1, 1:-1] * 4 + s.d[:-2, 1:-1] + s.d[2:, 1:-1] + s.d[1:-1, :-2] + s.d[1:-1, 2:]) / 8
        s.zc, s.D = dep; s.r = min(s.D * .92, max(min(1.5, s.D * .9), -s.d.min() * .95)); s.c = V(X[m].mean(), Y[m].mean()); O = [(x, y) for y in range(GH) for x in range(GW) if LAB[y][x] == k]; oa = np.array(O) + .5
        tx = [[G[O[j][1]][O[j][0]] for x in range(GW) for j in [((oa - (x + .5, y + .5)) ** 2).sum(1).argmin()]] for y in range(GH)]; s.ti = np.array([[t[1] for t in r] for r in tx]); s.mk = np.array([[L.MATS.index(t[0]) for t in r] for r in tx]); s.rad = np.hypot(X[m] - s.c[0], Y[m] - s.c[1]).max() + s.D * .6
        s.ln = np.array([len(L.PAL[m_]) for m_ in L.MATS]); s.w = V(s.c[0] - s.CX0, s.FT0 - s.c[1], s.zc)
    def sd(s, X, Y):
        h, w = s.d.shape; a = np.clip((X + s.pad) * s.n - .5, 0, w - 1.01); b = np.clip((Y + s.pad) * s.n - .5, 0, h - 1.01); i, j = a.astype(int), b.astype(int); a -= i; b -= j; d = s.d
        return (d[j, i] * (1 - a) + d[j, i + 1] * a) * (1 - b) + (d[j + 1, i] * (1 - a) + d[j + 1, i + 1] * a) * b
    def f(s, v): a = s.sd(v[:, 0] + s.CX0, s.FT0 - v[:, 1]) + s.r; b = np.abs(v[:, 2] - s.zc) - (s.D - s.r); return (np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - s.r) * .9
    def part(s, rest, now, warp=None, sh=None):      # rest (자리, 돌림) 서 있을 때 · now 지금 → march에 넣을 조각 · warp(보는 자리 v) 천처럼 휜 만큼 되돌리기
        o0, Q0 = rest[:2]; o, Q = now[:2]; cw = Q0.T @ (L.VIEW.T @ s.w - o0); A = L.VIEW @ Q0; t = L.VIEW @ (o0 + Q0 @ cw); W_ = warp or (lambda v: v); to = lambda p: W_(p @ A.T + t); Rn = L.VIEW @ Q; slow = .7 if warp else 1
        lit = lambda G: np.clip(G @ L.LIGHT * .78 + np.clip((G[:, 1] + 1) / 2, 0, 1) * .3, 0, 1.1)
        def mark(p, tn, mi):
            v = to(p); G = np.stack([s.f(v + I3[a] * .3) - s.f(v - I3[a] * .3) for a in range(3)], 1); G /= np.maximum(np.linalg.norm(G, axis=1), 1e-6)[:, None]; dl = lit(G @ A @ Rn.T) - lit(G)      # 돌아가서 빛을 더/덜 받은 만큼만 색을 옮긴다
            x, y = v[:, 0] + s.CX0, s.FT0 - v[:, 1]; bk = np.maximum(0, s.zc - v[:, 2]) * .8; q = np.stack([x, y], 1) - s.c; r = np.maximum(np.linalg.norm(q, axis=1), 1e-3); g = np.maximum(r - bk, -r) / r; x, y = s.c[0] + q[:, 0] * g, s.c[1] + q[:, 1] * g
            i, j = np.clip(np.floor(x), 0, s.GW - 1).astype(int), np.clip(np.floor(y), 0, s.GH - 1).astype(int); T, K = s.ti[j, i], s.mk[j, i]; ln = s.ln[K]; return np.clip(T + np.round(dl * np.where(ln > 6, s.kl, 1.8)).astype(int), 0, ln - 1), K
        return ([(lambda p: s.f(to(p)) * slow, L.MATS[0], mark)], o + Q @ cw, Q, sh or s.rad + (5 if warp else 1))
def ground(parts):      # 땅 밑으로 내려간 자리는 잘라 낸다 (가라앉기 · 솟기 · 쓰러짐)
    out = []
    for sh, o, Q, r in parts:
        o = np.array(o, float); w = lambda f, o=o, Q=Q: (lambda p: np.maximum(f(p), -(o[1] + p @ Q[1]) - .3)); out.append(([(w(s[0]), *s[1:]) for s in sh], o, Q, r))
    return out
class Poser:
    """기술마다 자세를 손으로: q(오른손, 왼손, 지팡이 쪽, …) 자리는 골반에서 잰 칸 · go(이름, 준비, 치기) → 준비 장면 수를 스스로 센다"""
    def __init__(s, M, fw, base): s.M, s.fw, s.b = M, fw, base
    def __call__(s, F=(-.3, .3, 0), up=(0, 0), head=None, tw=0.0, ro=0.0, x=0, y=0, z=0, lean=None, eye=2, **k):
        ll = s.M.ll; b = {**s.b, **k}; lean = s.M.lean if lean is None else lean
        return {**s.M.p(F=F, lean=lean, twist=tw, roll=ro, head=head if head is not None else (-lean * .7, 0, 0), eye=eye), **b, 'pel': (x, y, z), 'fl': (-s.fw - F[2], up[0], F[0] * ll), 'fr': (s.fw + F[2], up[1], F[1] * ll)}
    def go(s, name, wind, hit, back=1):
        fr = seq(s.M.p(), *wind, *hit, (s.M.p(ph=len(wind + hit) * 1.1), back))[1:]
        for i, f in enumerate(fr[:-1]): f['ph'] = i * 1.1
        return s.M.add(name, fr, sum(1 + (w[1] if isinstance(w, tuple) else 0) for w in wind))
class Puppet:
    """네 발 짐승 · 새 · 고래처럼 사람 꼴이 아닌 몸: 보는 쪽 그대로(yaw 0) 부위를 관절로 잇는다
    tree = {부위: dict(up=어미 부위, at=(관절 열, 줄), ext=…, dep=(깊이, 반두께), src=본뜬 부위, off=(x, y) 자리 옮김, dark=어둡게 단, w=어미를 따라가는 몫)}
    자세 = {부위: (x, y, 돌림 z, 돌림 y, 돌림 x, 깊이 z)} (적은 만큼만 · 나머지 0) + 그 밖의 값"""
    def __init__(s, SRC, LAB, at, tree, extra={}):
        s.t, s.AT, s.x = tree, at, extra; s.ord = list(tree); s.P = {}
        for k, d in tree.items():
            G = d.get('grid') or SRC; A = d.get('lab') or LAB; dk = d.get('dark', 0); G = [[c and (c[0], max(0, c[1] - dk)) for c in r] for r in G] if dk else G
            s.P[k] = Puff(G, A, d.get('src', k), d.get('ctr', at), d.get('ext'), d['dep'], d.get('soft', 2))
        s.J0 = s.joints(s.pose())
    def pose(s, **k): return {**{q: tuple(k.get(q, ())) + (0,) * (6 - len(k.get(q, ()))) for q in s.t}, **s.x, **{q: v for q, v in k.items() if q not in s.t}}
    def joints(s, P):
        J, E = {}, {}
        for k, d in s.t.items():
            a = P[k]; hp = np.array([d['at'][0] - s.AT[0], s.AT[1] - d['at'][1], 0.]); of = V(*d.get('off', (0, 0)), 0); w = d.get('w', 1.0); u = d.get('up')
            if u: hu = np.array([s.t[u]['at'][0] - s.AT[0], s.AT[1] - s.t[u]['at'][1], 0.]); o1, Q1 = J[u]; o = hp + ((o1 + Q1 @ (hp - hu)) - hp) * w; eu = tuple(v * w for v in E[u])
            else: o, eu = hp, (0, 0, 0)
            e = tuple(eu[i] + a[2 + i] for i in range(3)); E[k] = e; J[k] = (o + V(a[0], a[1], a[5]), rz(e[0]) @ ry(e[1]) @ rx(e[2]))
        return J
    def parts(s, P, only=None, warp=None, mark=None):
        J = s.joints(P); out = []
        for k in s.ord:
            if only and k not in only: out.append(None); continue
            d = s.t[k]; of = V(*d.get('off', (0, 0)), 0); q = s.P[k].part(s.J0[k], (J[k][0] + of, J[k][1]), warp and warp(k))
            if mark: f, m, mk = q[0][0]; q = ([(f, m, (lambda p, tn, mi, mk=mk, k=k: mark(k, *mk(p, tn, mi))))], *q[1:])
            out.append(q)
        return out, J
