"""슬라임 왕이 부리는 것들 (render/slimefx.js · 2026-12-22): 슬라임공 bal · 관 쓴 큰 덩이 big · 움켜쥐는 젤리 손 fst · 도는 금관 krn · 밀려오는 젤리 물결 wav · 분수 gys · 작은 관 krs
python3 tools/fx_slime.py [보기.png 이름]"""
from boss_slime import *
from fx_sea import run
OUT = (16, 32, 20)
def ST(w, h, cx, ft, pitch=.14, yaw=0.): setup(w, h, cx, ft, PAL, outline=OUT, yaw=yaw, pitch=pitch, rim=(), z=1.0)
def goo(f, hl=(-.4, .5), rad=8., cy=0., drip=None):      # 젤리 결: 위 밝고 아래 짙고 왼쪽 위에 빛
    def mk(p, tn, mi):
        u, v = p[:, 0] / rad, (p[:, 1] - cy) / rad; t = np.where(v < -.35 + .12 * np.sin(p[:, 0] * 1.1), 1, 2); t = np.where((v > .45) | (u + v * .6 < -.85), 3, t); t = np.where((np.hypot((u - hl[0]) / .30, (v - hl[1]) / .22) < 1) & (p[:, 2] > 0), 4, t); return t, np.full(len(p), L.MATS.index('gr'))
    return (f, 'gr', mk)
def bal(P): ST(30, 30, 15, 22); s = P['s']; return L.down(*L.march([([goo(ell((0, 7, 0), (7.4 * (1 + s), 7.4 * (1 - s), 7.4)), rad=7.4, cy=7)], O0, G0, 18), *[([goo(ell((0, 0, 0), (1.8, 1.8, 1.8)), rad=1.8)], V(9.5 * cos(P['a'] + i * 3.1), 7 + 9 * sin(P['a'] + i * 3.1), 0), G0, 5) for i in range(2)]]))[0]
def big(P):      # 거대 슬라임공: 속에 작은 슬라임 눈 셋이 비친다
    ST(54, 54, 27, 42); s = P['s']; f = ell((0, 15, 0), (15 * (1 + s), 15 * (1 - s), 15)); b = goo(f, rad=15, cy=15)
    def mk(p, tn, mi):
        t, m = b[2](p, tn, mi); fr = p[:, 2] > 0
        for x, y, r in ((-5, 10, 4.6), (5.4, 13, 4.4), (0, 20, 4.0)):
            X, Y = p[:, 0] - x, p[:, 1] - y; k = np.hypot(X, Y); t = np.where((k < r) & fr, 1, t); t = np.where((k < r - 1.1) & fr, 2, t); e = (np.abs(np.abs(X) - 1.5) < .8) & (np.abs(Y) < 1.3) & fr; t = np.where(e, 0, t); m = np.where(e, L.MATS.index('ey'), m)
        return t, m
    return L.down(*L.march([([(f, 'gr', mk)], O0, G0, 32)]))[0]
def fst(P):      # 점액 손: 마디진 긴 손가락이 갈고리로 굽고 손목에서 점액이 흘러내린다 (u 솟은 몫 · g 움켜쥔 몫)
    ST(72, 76, 36, 64, .18); u, g = P['u'], P['g']; h = 21 * u; arm = [lock([(1, -5, 0), (-1, h * .45, 0), (0, h, 0)], 12, 6.6)]; TP = []; LN = []
    if u > .3:
        arm.append(ell((0, h + 5, 0), (10.5, 9, 5.6)))
        for i, (a, l, r) in enumerate(((2.42, 25, 3.5), (1.90, 31, 3.6), (1.52, 33, 3.7), (1.14, 30, 3.5), (.12, 22, 4.0))):
            b = V(9.4 * cos(a), h + (8 + 4 * sin(a) if i < 4 else 1), 0); k = l * min(1, u); q = a + (.18 if i < 2 else -.16 if i < 4 else .55); d = V(cos(q), sin(q), .1); m = b + d * k * .46; e = m + V(cos(a) * .35 * (1 - 3.4 * g), .92 * (1 - 1.75 * g), .55 + 1.0 * g) * k * .34; c = e + V(-cos(a) * (.55 + g * .5), .35 - 1.35 * g, .75) * k * .24
            arm += [cap(b, m, r, r * .86), sph(m, r * 1.08), cap(m, e, r * .86, r * .68), cap(e, c, r * .66, .7)]; TP.append(c); LN.append((b, m, e))
    F = [(lambda p, c=V(15 * cos(i / 9 * TAU), 1, 12 * sin(i / 9 * TAU)), s=3.6 + sin(i * 2.6): (np.sqrt((((p - c) / np.array([1.35, .8, 1.1])) ** 2).sum(1)) - s) * .8) for i in range(9)]
    if u > .5: F += [lock([(x, h * .75, 6), (x * 1.12, h * .75 - l, 8)], 2.4, 1.5) for x, l in ((-6, 9), (0, 13), (6, 7))]      # 흘러내리는 점액
    al_ = arm + F
    def f(p): d = np.stack([q(p) for q in al_], 1); m = d.min(1); return np.maximum(m - np.log(np.exp(np.clip(-(d - m[:, None]) * 2 / 1.0, -60, 0)).sum(1)) * .5, -p[:, 1] - 1)
    def mk(p, tn, mi):
        x, y, z = p.T; t = np.where(y < 6 + 3 * np.sin(x * .8), 1, 2); t = np.where(x > 4 + 1.6 * np.sin(y * .5), 1, t); t = np.where((x < -5 + np.sin(y * .6)) & (y > 7) & (y < h + 9), 3, t)
        if TP:
            pal_ = (np.hypot(x / 7.4, (y - h - 5) / 6.6) < 1) & (z > 0); t = np.where(pal_, 1, t); t = np.where(pal_ & (near(y, h + 7 + x * .25, .7) | near(x, -3.4 + (y - h) * .18, .6)), 0, t)
            for b, m, e in LN: t = np.where(np.sqrt(((p - m) ** 2).sum(1)) < 3.4, 3, t); t = np.where((np.sqrt(((p - m) ** 2).sum(1)) < 4.6) & (y < m[1] - 2.6), 0, t)
            d = np.min(np.stack([np.sqrt(((p - e) ** 2).sum(1)) for e in TP], 1), 1); t = np.where(d < 3.6, 4, t)
        return t, np.full(len(p), L.MATS.index('gr'))
    return L.down(*L.march([([(f, 'gr', mk)], O0, G0, 80)]))[0]
def krn(P):      # 날아가는 관: 눕혀 돈다
    ST(40, 34, 20, 18, .55, P['a']); S_, c, R, r = crown({**BASE, 'h': 0, 'cu': 0, 'x': 0}); return L.down(*L.march([(S_, V(0, -3, 0), G0, 24)]))[0]
def krs(P): ST(20, 16, 10, 12, .2, .3); S_, c, R, r = crown({**BASE}); return L.down(*L.march(grow([(S_, O0, rz(P['a']), 14)], .55)))[0]
def wav(P):      # 젤리 물결 한 토막: 앞으로 말리는 마루 · 흘러내린 자락
    ST(64, 60, 32, 48, .16); t = P['t']; h = 25 + 2 * sin(t); al_ = [lock([(-20, 2, 0), (-15, 10, 0), (-9, h * .72, 0), (0, h, 0), (9, h * .93, 0), (13, h * .66, 0)], 7.5, 2.6), ell((-6, 5, 0), (17, 9, 9)), ell((7, 1, 1), (12, 5, 9))] + [ell((-18 + 9 * i, 0, 7), (4.6, 2.6 + .8 * sin(t + i), 4)) for i in range(5)]
    def f(p): d = np.stack([g(p) for g in al_], 1); m = d.min(1); return np.maximum(m - np.log(np.exp(np.clip(-(d - m[:, None]) * 2 / 3, -60, 0)).sum(1)) * 1.5, -p[:, 1] - 1)
    def mk(p, tn, mi): x, y, z = p.T; s = np.sin(x * .32 - y * .26 + t); t_ = np.where(y < 7 + 2.4 * np.sin(x * .8 + t), 1, 2); t_ = np.where((s > .55) & (y > 7), 3, t_); t_ = np.where(y > h + .5 + x * .05, 3, t_); t_ = np.where((np.hypot((x + 5) / 4.5, (y - h * .93) / 1.7) < 1), 4, t_); t_ = np.where((x > 6) & (y < h * .7) & (y > 6), 1, t_); return t_, np.full(len(p), L.MATS.index('gr'))
    p = [([(f, 'gr', mk)], O0, G0, 60)]; p += [([goo(ell((0, 0, 0), (2, 2, 2)), rad=2)], V(17 + 3 * i, h + 3 - 5 * i + 2 * sin(t + i * 2), 2), G0, 5) for i in range(2)]; return L.down(*L.march(p))[0]
def gys(P):      # 젤리 분수: 굵은 줄기가 솟아 버섯처럼 벌어진다
    ST(72, 92, 36, 82, .16); u, t = P['u'], P['t']; h = 62 * u; al_ = [lock([(0, -3, 0), (2 * sin(t), h * .5, 0), (0, h, 0)], 11, 5.5)] + [lock([(0, h, 0), (s * 11 * u, h + 5, z), (s * 21 * u, h - 4 - 5 * u, z)], 5, 2.6) for s, z in ((-1, 3), (1, 3), (-.55, 9), (.6, 9))] + [ell((17 * cos(i / 8 * TAU), 0, 13 * sin(i / 8 * TAU)), (5.5, 3, 4.5)) for i in range(8)]
    def f(p): d = np.stack([g(p) for g in al_], 1); m = d.min(1); return np.maximum(m - np.log(np.exp(np.clip(-(d - m[:, None]) * 2 / 2, -60, 0)).sum(1)), -p[:, 1] - 1)
    def mk(p, tn, mi): x, y, z = p.T; t_ = np.where(np.sin(x * .8 + np.sin(y * .16 - t * 2) * 2) > .3, 3, 2); t_ = np.where(y < 8 + 3 * np.sin(x + t), 1, t_); t_ = np.where((x > 4) & (y < h - 5), 1, t_); t_ = np.where((np.abs(x + 3) < 1.1) & (np.sin(y * .22 - t * 2) > .1) & (z > 0), 4, t_); return t_, np.full(len(p), L.MATS.index('gr'))
    p = [([(f, 'gr', mk)], O0, G0, 100)]; p += [([goo(ell((0, 0, 0), (2.4, 2.4, 2.4)), rad=2.4)], V((-1) ** i * (14 + 4 * i), h - 8 + 5 * sin(t + i), 4), G0, 6) for i in range(4)]; return L.down(*L.march(p))[0]
def spl(P):      # 솟아 벌어지는 젤리 물보라: 얇은 막이 왕관처럼 솟고 끝마다 방울이 맺혀 떨어져 나간다 (F 앞쪽 반 · 뒤쪽 반을 따로)
    r, H, n, F, u, L_ = P['r'], P['H'], P['n'], P['F'], P['u'], P['r'] * 1.5 + 12; R1 = r * (.45 + .50 * u); h = H * sin(pi * min(1, u * .80 + .16)); th = 2.3 * (1 - .55 * u) + .5; ST(int(2 * L_), int(H * 1.7 + r * .9 + 16), int(L_), int(H * 1.7 + 6 + r * .30), .52)
    tips = [(i / n * TAU + .5 * sin(i * 2.3), h * (.72 + .42 * sin(i * 4.1 + 1) ** 2)) for i in range(n)]
    top = lambda a: np.max(np.stack([H_ * np.exp(-((np.arctan2(np.sin(a - b), np.cos(a - b)) * n / 2.6) ** 2)) for b, H_ in tips], 1), 1) * 1.0 + h * .20
    fl = lambda y: R1 + .55 * r * (np.clip(y, 0, 99) / max(H, 1)) ** 1.6
    def f(p): a = np.arctan2(p[:, 2], p[:, 0]); d = np.hypot(p[:, 0], p[:, 2]); y = p[:, 1]; t = top(a); q = np.maximum(np.maximum(np.abs(d - fl(y)) - th * (1.25 - .7 * np.clip(y / np.maximum(t, 1), 0, 1)), y - t), -y - 1); return np.maximum(q, -p[:, 2] if F else p[:, 2]) * .55
    def mk(p, tn, mi): a = np.arctan2(p[:, 2], p[:, 0]); y = p[:, 1]; t = top(a); d = np.hypot(p[:, 0], p[:, 2]); inn = d < fl(y); k = y / np.maximum(t, 1); c = np.where(inn if F else ~inn, 1, 2); c = np.where((np.sin(a * n * 1.5 + y * .12) > .5), np.minimum(c + 1, 3), c); c = np.where(k > .82, 4, np.where(k > .66, 3, c)); c = np.where(y < h * .10, 1, c); return c, np.full(len(p), L.MATS.index('gr'))
    p = [([(f, 'gr', mk)], O0, G0, r * 2 + H * 2)]
    for b, H_ in tips:
        if (sin(b) > 0) == F: y = H_ + 2 + 10 * u * u; R_ = float(fl(np.array([H_]))[0]) + 4 * u; s_ = 2.0 + r * .022; p.append(([goo(ell((0, 0, 0), (s_, s_ * 1.15, s_)), rad=s_)], V(R_ * cos(b), y, R_ * sin(b)), G0, 7))
    return L.down(*L.march(p))[0]
US = (.0, .2, .42, .66, .9)
SETS = {**{f'{k}{q}': (spl, [dict(r=r, H=H, n=n, F=F, u=u) for u in US]) for k, r, H, n in (('s', 16, 13, 7), ('m', 28, 21, 9), ('b', 50, 30, 13)) for q, F in (('f', True), ('b', False))}, 'bal': (bal, [dict(s=s, a=a) for s, a in ((0, .4), (.14, 1.6), (0, 2.8), (-.12, 4.2))]), 'big': (big, [dict(s=s) for s in (0, .10, 0, -.08)]), 'fst': (fst, [dict(u=u, g=g) for u, g in ((.1, 0), (.6, 0), (1.1, 0), (1.0, .45), (.95, 1), (.5, 1), (.12, 0))]), 'krn': (krn, [dict(a=i / 6 * TAU / 6 * 3) for i in range(6)]), 'krs': (krs, [dict(a=0), dict(a=.15)]), 'wav': (wav, [dict(t=i / 4 * TAU) for i in range(4)]), 'gys': (gys, [dict(u=u, t=t) for u, t in ((.25, 0), (.75, 1), (1, 2), (.96, 3.3), (1, 4.6), (.5, 5.6))])}
if __name__ == '__main__': run(SETS, 'fxslime', 'sl')
