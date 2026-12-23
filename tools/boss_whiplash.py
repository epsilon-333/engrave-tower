"""85층 전갈 채찍꾼 가로 후려치기 (u_whipLash · 2026-12-23 사용자: 「채찍도」): 손에서 이어진 마디 채찍이 몸째 한 장 — 땅을 쓸고 되감긴다 · 땅 그림자까지 같이 굽는다
줄: wind(당김) · fwd(뒤→앞 · 다음 것을 당김) · rev(앞→뒤 · 당김) · endF · endR(거둠) — 시간은 sim/whipper.js C.lash와 같아야 한다.   python3 tools/boss_whiplash.py [보기.png [줄,줄]]"""
import boss_whipper as B
from boss_whipper import *
from boss3d import lerp
W2, H2, C2, F2 = 316, 226, 158, 132; GY, ZZ = .62, .80; PW = dict(L.PAL)
L.W, L.H, L.CX, L.FOOT = W2, H2, C2, F2
WIND, NEXT, END, RR, A0, A1, LG = .55, .5, .55, 156., -1.5, 1.3, .06
ss = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1., max(0., u)))
B.frames(); K_ = B.M.A['lash']; BK, CK, HK = {**K_[2], 'wh': 0}, {**K_[3], 'wh': 0}, {**K_[5], 'wh': 0}
def sw(q, a, b): return a + (b - a) * ss((q + .06) / .17)      # 맞는 순간(0) 바로 앞에서 떠나 휙
def whip_(row, t, h):
    """마디마다 (보는 가로, 세로, 깊이, 굵기, 땅 세로)"""
    N = 64; out = []; rv = row in ('rev', 'endR'); a, b = (A1, A0) if rv else (A0, A1); s_ = 1 if b > a else -1
    if row == 'wind': g = ss(t / .38); go = ss((t - WIND + .06) / .17); R_ = RR * (.42 + .22 * g + .36 * go); lift = 34 * g * (1 - go) + 6 * (1 - g); curl = -2.4 * (1 - go) * (.35 + .65 * g); ang = lambda v: sw(t - WIND - v * LG, A0 - .15 * g, A1)
    else:
        nx = ss((t - .22) / .22) if row in ('fwd', 'rev') else 0.; bk = ss((t - .20) / .30) if row[:3] == 'end' else 0.; R_ = RR * (1 - .36 * nx * (1 - ss((t - NEXT + .06) / .17)) - .80 * bk); lift = 26 * nx; curl = s_ * 2.2 * nx + s_ * 1.4 * bk
        ang = lambda v: sw(t - v * LG, a, b) + s_ * .10 * sin(t * 20 - v * 5) * v * ex_(-t * 6) - s_ * .5 * bk
    for i in range(N + 1):
        v = i / N; q = ang(v) + curl * v ** 1.5; d = R_ * v; m = min(1., v * 2.7); k = (1 - m) ** 1.7; X, Y = h[0] * (1 - m) + cos(q) * d, sin(q) * d * GY; r = 2.7 - .9 * v
        wv = 2.6 * sin(v * 16 - t * 26) * v * (1 - v) * 2; out.append((X, h[1] * k - Y + r * .8 * (1 - k) + lift * v * (1.2 - .4 * v) + max(0, wv) * .4, h[2] * (1 - m) + .8 * sin(q) * d, r, Y))
    return np.array(out)
ex_ = math.exp
def rope(Q):
    A_, B_ = Q[:-1], Q[1:]; n = len(A_); cum = np.concatenate([[0], np.cumsum(np.linalg.norm(B_[:, :2] - A_[:, :2], axis=1))]); M_ = L.VIEW.T
    def near_(p):
        q = p @ M_; best = np.full(len(q), 1e9); al_ = np.zeros(len(q)); o = np.zeros((len(q), 3))
        for i in range(n):
            c0, d = A_[i, :3], B_[i, :3] - A_[i, :3]; u = np.clip((q - c0) @ d / max(1e-6, d @ d), 0, 1); w_ = q - c0 - u[:, None] * d; k = L2(*w_.T) - (A_[i, 3] + (B_[i, 3] - A_[i, 3]) * u); m = k < best
            best = np.where(m, k, best); al_ = np.where(m, cum[i] + u * (cum[i + 1] - cum[i]), al_); o = np.where(m[:, None], w_ / np.maximum(L2(*w_.T), 1e-6)[:, None], o)
        return best, al_, o
    def f(p): k, al_, _ = near_(p); return (k + .55 * (np.sin(al_ * 1.1) > .55)) * .8      # 마디 사이가 잘록하다
    def mark(p, tn, mi): k, al_, o = near_(p); s = .86 * o[:, 1] - .4 * o[:, 0]; t_ = np.where(s > .35, 3, np.where(s < -.45, 1, 2)); t_ = np.where(np.sin(al_ * 1.1) > .55, 0, t_); return np.where((s > .75) & (t_ > 0), 4, t_), np.where(al_ < 7, L.MATS.index('dk'), mi)
    e = Q[-1, :3]; d = Q[-1] - Q[-2]; sa = atan2(d[1], d[0]) - pi / 2; fr = L.VIEW.T
    return [([(f, 'ch', mark)], O0, G0, 210), ([(ell((0, 1.4, 0), (3.6, 4.0, 3.2)), 'ch'), (lock([(-.4, 3.6, 0), (-3.0, 8.0, 0), (-8.0, 8.4, 0)], 2.0, .3), 'gl', ink((lambda x, y, z: z < 90, 1, None), (lambda x, y, z: x < -3.4, 2, None)))], fr @ e, fr @ rz(sa), 16)]
def pose(row, t):
    if row == 'wind': k = lerp(lerp(HK, BK, ss(t / .32)), CK, ss((t - WIND + .07) / .14))
    elif row == 'fwd': k = lerp(CK, {**CK, 'twist': CK['twist'] - .35, 'hl': BK['hl']}, ss((t - .18) / .24)); k = lerp(k, {**BK, 'twist': .3}, ss((t - NEXT + .07) / .14))
    elif row == 'rev': k = lerp({**BK, 'twist': .3}, BK, ss((t - .1) / .25)); k = lerp(k, CK, ss((t - NEXT + .07) / .14))
    elif row == 'endF': k = lerp(CK, HK, ss((t - .18) / .34))
    else: k = lerp({**BK, 'twist': .3}, HK, ss((t - .18) / .34))
    return {**k, 'wh': 0}
def render2(P):
    q = pose(P['row'], P['T']); p, R = B.build(q); h = L.VIEW @ R.arm['r'][2]; Q = whip_(P['row'], P['T'], h); im, pt = L.down(*L.march(p + rope(Q))); N = R.T((0, 17.4, 2.0)); HR = R.HR
    if (L.VIEW @ (HR @ V(0, 0, 1)))[2] > .1:
        for sx in (-1, 1): stamp(im, pt, {0}, N + HR @ (V(sx * 2.5, 6.4, 7.4) * 1.12), [(0, 0, '#fffbe0'), (sx, 0, '#ff9a2c')], True)
    yy, xx = np.mgrid[0:H2, 0:W2]; sh = np.zeros((H2, W2), bool)
    for x, y, z, r, gy in Q[4:]: k = max(.45, 1 - max(0, y + gy) / 60); sh |= ((xx - (C2 + x * ZZ)) / (r * 1.3 * ZZ * k + 1)) ** 2 + ((yy - (F2 + gy * ZZ + 1.4)) / (r * .6 * ZZ * k + .8)) ** 2 < 1
    e = sh & (im[..., 3] == 0); im[e] = (26, 12, 16, 96); return im
def P_(t): # 미리보기: 이어진 시간 → 줄
    return dict(row='wind', T=t) if t < WIND else dict(row='fwd', T=t - WIND) if t < WIND + NEXT else dict(row='endR', T=t - WIND - NEXT)
A2 = {k: [dict(row=k, T=(i + .5) / n * D_) for i in range(n)] for k, n, D_ in (('wind', 9, WIND), ('fwd', 13, NEXT), ('rev', 13, NEXT), ('endF', 11, END), ('endR', 11, END))}
if __name__ == '__main__': main(render2, A2, 'whipLash', 'u_whipLash')
