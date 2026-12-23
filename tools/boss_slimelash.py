"""20층 슬라임 왕 휩쓸기 (u_slimeLash · 갈라진 몸 u_slimeLashHalf · 2026-12-23 사용자: 「아직도 위에 있는 느낌 · 새로 3d로 휩쓰는 거 만들고 2d로 전환」)
몸과 촉수가 한 덩이: 몸 살이 쏠려 늘어나 땅을 훑고 다시 빨려 든다. 촉수 자리는 보는 좌표(가로 · 세로 · 깊이)로 잡아 게임의 땅 원근(0.62)과 맞춘다. 땅 그림자도 같이 굽는다.
python3 tools/boss_slimelash.py [half] [보기.png [줄,줄]]   — 시간은 sim/slime.js SL.lash (wind · sweep · after)와 같아야 한다"""
import boss_slime as S
from boss_slime import *
W2, H2, C2, F2 = (204, 156, 102, 92) if HALF else (290, 212, 145, 122)
setup(W2, H2, C2, F2, PAL, outline=(16, 32, 20), yaw=.30, pitch=.20, rim=(), z=ZZ)
WIND, SWEEP, AFTER, LAG, LEN, A0, A1, GY = .55, .5, .5, .12, 118. * (.75 / .66 if HALF else 1), -1.6, 1.0, .62
ss = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1., max(0., u)))
def limb(t):
    """마디마다 (보는 가로, 보는 세로, 깊이, 굵기, 땅 가로, 땅 세로, 높이)"""
    grow = ss(t / (WIND * .62) + .06); go = ss((t - WIND * .9) / (SWEEP * .45)); over = max(0., t - WIND - SWEEP); pull = ss((over - .12) / (AFTER - .14)); cock = grow * (1 - go)
    L_ = LEN * (.10 + .66 * grow + .30 * go - .06 * ss(over / .1)) * (1 - pull) ** 1.15; N = 34; X = Y = 0.; out = []; ang = lambda q: A0 + (A1 - A0) * ss((q - WIND) / SWEEP)
    for i in range(N + 1):
        v = i / N; a = ang(t - v * LAG) - 1.9 * cock * v ** 1.5 + .16 * v * sin(v * 6 - t * 14) * (.4 + .6 * cock)
        r = (2.9 + 10.8 * (1 - v) ** 1.5) * (.55 + .45 * grow) * (1 + .22 * pull) + 1.5 * exp_(-((v - (1 - pull)) / .16) ** 2) * ss((pull - .1) / .3) * 2 + .7 * sin(v * 15 - t * 16) * (1 - v)
        r *= 1 + .5 * exp_(-over * 16) * (over > 0) * v ** 4
        r *= 1 - .7 * ss((pull - .6) / .4); h = r * .86 + cock * 26 * v ** 1.2 + 9 * go * (1 - ss(over / .05 if over else 0)) * v * (1 - .3 * v)
        out.append((X, -Y * GY + h - 1.2, 0.8 * Y - 3 * (1 - v), max(.6, r), X, Y * GY, h - r * .86)); X += cos(a) * L_ / N; Y += sin(a) * L_ / N
    return np.array(out), ang(t - LAG * .3), grow, go, pull, L_
exp_ = math.exp
def build2(P):
    Q, a, grow, go, pull, L_ = limb(P['T']); parts = body(P); (f0, mt, mk0) = parts[0][0]; M = L.VIEW.T; A_, B_ = Q[:-1], Q[1:]
    def near_(p):      # 가장 가까운 마디: 거리 · 어디쯤 · 가운데에서 벗어난 쪽
        q = p @ M; best = np.full(len(p), 1e9); vv = np.zeros(len(p)); o = np.zeros((len(p), 3))
        for i in range(len(A_)):
            c0, d = A_[i, :3], B_[i, :3] - A_[i, :3]; u = np.clip((q - c0) @ d / max(1e-6, d @ d), 0, 1); r = A_[i, 3] + (B_[i, 3] - A_[i, 3]) * u; w_ = q - c0 - u[:, None] * d; k = L2(*w_.T) - r; m = k < best
            best = np.where(m, k, best); vv = np.where(m, (i + u) / len(A_), vv); o = np.where(m[:, None], w_ / np.maximum(L2(*w_.T), 1e-6)[:, None], o)
        return best, vv, o
    KK = 9.0
    def f(p):
        a_, b_ = f0(p), near_(p)[0]; m = np.minimum(a_, b_); h = np.clip(1 - np.abs(a_ - b_) / KK, 0, 1); return (m - h * h * KK * .25) * .8
    def mark(p, tn, mi):
        t0, m0 = mk0(p, tn, mi); k, v, o = near_(p); D = f0(p); s = .86 * o[:, 1] - .42 * o[:, 0] + .10 * o[:, 2]; al_ = v * L_
        drip = -.30 + .16 * np.sin(al_ * .42 + 1) + .11 * np.sin(al_ * .93 + P['T'] * 6); t_ = np.where(s < drip, 1, 2); t_ = np.where((s >= drip) & (s < drip + .13) & (v > .1), 3, t_); t_ = np.where(s > .66, 3, t_); t_ = np.where(s < -.86, 0, t_)
        t_ = np.where((s > .82) & (np.sin(al_ * .21 - 1.2) > .1) & (v > .24), 4, t_)      # 젖은 빛: 끊어진 줄
        for i in range(7): c = (i * .137 + .1 + P['T'] * .35) % 1; e = ((v - c) * L_) ** 2 + ((s - .15 + .3 * sin(i * 2.3)) * 7) ** 2; t_ = np.where((e < 2.6) & (t_ == 2), 3, t_)
        on = (k < D - 1.5) ; ey = L.MATS.index('ey'); return np.where(on & (m0 != ey), t_, t0), m0
    return [([(f, mt, mark)], V(0, 0, 0), G0, 165)] + ([crown(P)] if P['cr'] else [])
def render2(P):
    im = L.down(*L.march(build2(P)))[0]; Q = limb(P['T'])[0]; yy, xx = np.mgrid[0:H2, 0:W2]; sh = np.zeros((H2, W2), bool)
    for x, y, z, r, gx, gy, h in Q[3:]: k = max(.35, 1 - h / 50); sh |= ((xx - (C2 + gx * ZZ)) / (r * 1.12 * ZZ * k + .5)) ** 2 + ((yy - (F2 + gy * ZZ + .5)) / (r * .52 * ZZ * k + .8)) ** 2 < 1      # 땅 그림자
    e = sh & (im[..., 3] == 0); im[e] = (10, 22, 14, 92); return im
def P_(t):
    _, a, grow, go, pull, L_ = limb(t); k = L_ / LEN; c = cos(a); wd = grow * (1 - go)
    return {**BASE, 'T': t, 't': t * 7, 'w': 23 - 1.2 * k + 3.5 * go * (1 - pull), 'h': 27 + 2.5 * wd - 5.5 * go * (1 - pull), 'ln': -.75 * wd + .75 * c * go * (1 - pull), 'em': -1 if t < WIND * .3 else 1 if pull > .7 else 2, 'mo': .55 * go * (1 - pull), 'fx': 3.4 * c * go * (1 - pull) - 2 * wd, 'fy': -2.0 * sin(a) * go * (1 - pull), 'cu': 1.6 + 2.2 * go * (1 - pull) * abs(sin(t * 16)), 'ct': .12 * c * go * (1 - pull), 'wb': .5 + .6 * go, 'ft': 1 + .5 * go * (1 - pull), 'dr': 0}
TW = [WIND * (i + .5) / 8 for i in range(8)]; TS = [WIND + SWEEP * (i + .5) / 15 for i in range(15)]; TA = [WIND + SWEEP + AFTER * (i + .5) / 10 for i in range(10)]
A2 = {'wind': [P_(t) for t in TW], 'sweep': [P_(t) for t in TS], 'after': [P_(t) for t in TA]}
if __name__ == '__main__': main(render2, A2, 'slimeLashHalf' if HALF else 'slimeLash', 'u_slimeLashHalf' if HALF else 'u_slimeLash')
