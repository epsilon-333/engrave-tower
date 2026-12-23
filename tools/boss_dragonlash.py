"""75층 해룡 꼬리 (2026-12-23 사용자: 「새로 3d로 휩쓰는 거 만들고 2d로 전환」 · 「용도」)
u_seaLash  몸째 한 장: 꼬리가 물을 가르며 뒤에서 앞으로 훑는다 (wind · sweep · after — sim/seadragon.js C.whip과 같은 시간)
u_seaTail  물에서 솟아 내려치는 꼬리만 (down · up = 아래로 · 위로 기운 쪽 — C.tail의 up · stay와 같은 시간)
꼬리는 물 높이에서 잘리고 물거품 · 물속 그늘까지 같이 굽는다.   python3 tools/boss_dragonlash.py [tail] [보기.png [줄,줄]]"""
import sys, os
ONLY = 'tail' in sys.argv or os.environ.get('SEATAIL') == '1'
if 'tail' in sys.argv: sys.argv.remove('tail'); os.environ['SEATAIL'] = '1'
import boss_dragon as D
from boss_dragon import *
from boss3d import lerp
P2 = {**PAL, 'fo': ['#3a94a0', '#8cd0d0', '#d8f4ec', '#ffffff', '#ffffff']}; GY, ZZ = .62, .80; OUT = (8, 9, 20)
W2, H2, C2, F2 = (176, 184, 40, 130) if ONLY else (252, 186, 124, 104)
def SET(*a, **k): setup(W2, H2, C2, F2, P2, outline=OUT, yaw=0, pitch=0, rim=('sk', 'fn'), z=ZZ)
D.setup = SET; SET(); ex = math.exp
ss = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1., max(0., u)))
def tube(Q, t, L_, fin=1.):
    """Q: 마디마다 (가로, 세로, 깊이, 굵기, 땅 세로) → 물 높이에서 잘린 비늘 꼬리 · 등지느러미 · 꼬리지느러미"""
    A_, B_ = Q[:-1], Q[1:]; n = len(A_)
    def near_(q):
        best = np.full(len(q), 1e9); vv = np.zeros(len(q)); o = np.zeros((len(q), 3)); gd = np.zeros(len(q))
        for i in range(n):
            c0, d = A_[i, :3], B_[i, :3] - A_[i, :3]; u = np.clip((q - c0) @ d / max(1e-6, d @ d), 0, 1); r = A_[i, 3] + (B_[i, 3] - A_[i, 3]) * u; w_ = q - c0 - u[:, None] * d; k = L2(*w_.T) - r; m = k < best
            best = np.where(m, k, best); vv = np.where(m, (i + u) / n, vv); o = np.where(m[:, None], w_ / np.maximum(L2(*w_.T), 1e-6)[:, None], o); gd = np.where(m, A_[i, 4] + (B_[i, 4] - A_[i, 4]) * u, gd)
        return best, vv, o, q[:, 1] + gd      # 거리 · 어디쯤 · 바깥쪽 · 물에서 높이
    T_ = Q[1:] - Q[:-1]; side = lambda i: (lambda d: np.array([-d[1], d[0]]) / (np.hypot(d[0], d[1]) + 1e-6))(T_[min(i, n - 1)])
    def f(q): k, _, _, h = near_(q); return np.maximum(k, -h) * .85
    def mark(q, tn, mi):
        k, v, o, h = near_(q); i = np.minimum((v * n).astype(int), n - 1); N_ = np.array([side(j) for j in range(n)])[i]; s = o[:, 0] * N_[:, 0] + o[:, 1] * N_[:, 1]; al_ = v * L_      # s: 등(+1) ~ 배(-1)
        t_ = np.where(s > .55, 3, 2); t_ = np.where((np.sin(al_ * .85) * np.cos(s * 6 + np.floor(al_ * .85 / pi) * 1.6) > .5) & (s > -.4), 1, t_); m = np.full(len(q), L.MATS.index('sk'))
        b = s < -.48; m = np.where(b, L.MATS.index('bl'), m); t_ = np.where(b, np.where(np.sin(al_ * 1.1) > .6, 1, 3), t_); t_ = np.where(near(s + .48, 0, .07), 0, t_)
        w_ = h < 1.5 + .7 * np.sin(q[:, 0] * .5 + t * 20); m = np.where(w_, L.MATS.index('fo'), m); t_ = np.where(w_, np.where(h < .7, 1, 2), t_); return t_, m
    S_ = [(f, 'sk', mark)]; F_ = []
    for j in range(3, n - 2, 3):
        r = Q[j, 3]; N_ = side(j); d = T_[j, :2] / (np.hypot(*T_[j, :2]) + 1e-6); hh = (4 + r * .95) * fin * (1 if j % 2 else .75); c = Q[j, :3]
        if c[1] + Q[j, 4] < r * .1: continue
        F_.append((lock([c + V(*(N_ * r * .7), 0), c + V(*(N_ * (r + hh * .55) - d * 1.4), 0), c + V(*(N_ * (r + hh) - d * 5), 0)], 2.3, .3), 'fn', ink((lambda x, y, z, j=j: np.sin(x * 1.1 + y * .9 + j) > .6, '-1', None))))
    e = Q[-1]; a = math.atan2(T_[-1][1], T_[-1][0])
    E_ = [(lock([(0, 0, 0), (7, m * 5, 0), (19 - 5 * (m == 0), m * 12, 0)], 3.6, .4), 'fn', ink((lambda x_, y_, z_: np.sin(x_ * .9 - abs(y_)) > .6, '-1', None), (lambda x_, y_, z_: x_ > 14, '+1', None))) for m in (-1, 0, 1)] if e[3] > 1.2 else []
    cy = float(-e[4]); E_ = [(lambda p, g=x[0], R=rz(a), o=e[:3]: np.maximum(g(p), -((p @ R.T + o)[:, 1] - cy)), *x[1:]) for x in E_]
    return ([(S_, O0, G0, 170)] + ([(F_, V(0, 0, -1), G0, 170)] if F_ else []) + ([(E_, e[:3] + V(0, 0, 1), rz(a), 26)] if E_ else []))
def shade(im, Q):      # 물속 그늘
    yy, xx = np.mgrid[0:H2, 0:W2]; sh = np.zeros((H2, W2), bool)
    for x, y, z, r, gy in Q:
        h = y + gy + r
        if h > 0: k = max(.35, 1 - max(0, y + gy) / 60); sh |= ((xx - (C2 + x * ZZ)) / (r * 1.25 * ZZ * k + 1)) ** 2 + ((yy - (F2 + gy * ZZ + 1.6)) / (r * .75 * ZZ * k + 1)) ** 2 < 1
    e = sh & (im[..., 3] == 0); im[e] = (8, 28, 44, 112); return im
# ── 훑기
WIND, SWEEP, AFTER, LAG, LEN, A0, A1 = .6, .5, .5, .13, 116., -1.75, 1.0
def lash(t):
    grow = ss(t / (WIND * .75) + .05); go = ss((t - WIND * .85) / (SWEEP * .5)); over = max(0., t - WIND - SWEEP); pull = ss((over - .08) / (AFTER - .12)); cock = grow * (1 - go); L_ = LEN * (.25 + .5 * grow + .25 * go); N = 38; X, Y = 3., -9.; out = []
    for i in range(N + 1):
        v = i / N; q = t - v * LAG; a = A0 + (A1 - A0) * ss((q - WIND) / SWEEP) - 1.5 * cock * v ** 1.4 + .28 * v * sin(v * 7 - t * 10) * (1 - .4 * go); r = (8.6 - 5.6 * v ** 1.1) * (.7 + .3 * grow)
        h = r * .35 - (r * 1.9) * max(0., 1 - v / .30) ** 1.5 + cock * 24 * v ** 1.3 + 5 * go * v * (1 - ss(over / .06)) + 2.2 * sin(v * 9 - t * 12) * v * (1 - cock) - (1 - grow) * r * 2 * (1 - v) - pull * (r * 2.8 + 8 * v)
        out.append((X, -Y * GY + h, .8 * Y, r, Y * GY)); X += cos(a) * L_ / N; Y += sin(a) * L_ / N
    return np.array(out), L_
K0 = dict(h=(12, 40), ha=0., s=(-2.5, 5.), jo=.35, l2=0., er=0., bl=0., x=0.); K1 = dict(h=(-2, 45), ha=.32, s=(-5., 9.), jo=.2, l2=4., er=.6, bl=.2, x=2.); K2 = dict(h=(22, 32), ha=-.3, s=(-1., 7.), jo=1., l2=-5., er=.7, bl=.8, x=-1.)
def P_(t):
    b = ss((t - WIND * .9) / .22); k = lerp(lerp(K0, K1, ss(t / (WIND * .7))), K2, b); k = lerp(k, K0, ss((t - WIND - SWEEP * .9) / AFTER)); return {**BASE, **k, 'T': t, 't': t * 6, 'tail': 0}
def render2(P):
    Q, L_ = lash(P['T']); m0 = L.march
    def m(p): return m0(p + tube(Q, P['T'], L_))
    L.march = m
    try: im = D.render(P)
    finally: L.march = m0
    return shade(im, Q)
# ── 내려치기
UP, STAY, TILT = .85, .5, .38
def slam(t, sg):
    rise = ss(t / (UP * .55)); hit = UP - .02; over = max(0., t - UP); sink = ss((over - .12) / (STAY - .12)); L_ = 120. * (.12 + .88 * rise); N = 38; X = Z_ = 0.; H_ = -6.; out = []; ca, sa = cos(sg * TILT), sin(sg * TILT)
    for i in range(N + 1):
        v = i / N; q = t - v * .07; d = min(1., max(0., (q - (hit - .24)) / .17)) ** 1.8; ck = ss((t - UP * .30) / (UP * .4)); E = (1.45 + .75 * ck * v + .25 * sin(v * 5 - t * 7) * v) * (1 - d) - .10 * d * (1 - v)
        r = 8.2 - 5.0 * v ** 1.1; h = H_ + ex(-over * 9) * (over > 0) * 5 * abs(sin(over * 20)) * v; h = max(h, r * .35 - r * 1.9 * max(0., 1 - v / .22) ** 1.5) if d > .3 else h; h -= sink * (r * 2.6 + 9 * v)
        out.append((X * ca, -X * sa * GY + h, 4 * sg * v, r, X * sa * GY)); X += cos(E) * L_ / N; H_ += sin(E) * L_ / N
    return np.array(out), L_
def render3(P): Q, L_ = slam(P['T'], P['sg']); return shade(L.down(*L.march(tube(Q, P['T'], L_, 1.15)))[0], Q)
if ONLY: A2 = {k: [dict(T=(i + .5) / 24 * (UP + STAY), sg=s) for i in range(24)] for k, s in (('down', 1), ('up', -1))}
else: A2 = {'wind': [P_(WIND * (i + .5) / 9) for i in range(9)], 'sweep': [P_(WIND + SWEEP * (i + .5) / 15) for i in range(15)], 'after': [P_(WIND + SWEEP + AFTER * (i + .5) / 9) for i in range(9)]}
if __name__ == '__main__': main(render3 if ONLY else render2, A2, 'seaTail' if ONLY else 'seaLash', 'u_seaTail' if ONLY else 'u_seaLash')
