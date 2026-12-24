"""20층 슬라임 왕 동작 (climbQueen · u_slimeKing3 · 갈라진 작은 몸 u_slimeHalf3 · 2026-12-22): 생김새는 사용자 시트(art/source/sheet_slime_king.webp) 그대로 —
초록 반구 · 왼쪽 위 빛 · 아래로 흘러내린 짙은 치마 · 세로로 긴 눈 · 보랏빛 보석이 박힌 금관. 몸은 녹여 붙인 한 덩이라 어디로든 늘어난다.
python3 tools/boss_slime.py [half] [보기.png [줄,줄]]"""
import sys, os
HALF = 'half' in sys.argv or os.environ.get('HALF') == '1'
if 'half' in sys.argv: sys.argv.remove('half'); os.environ['HALF'] = '1'
from boss_deep import *
PAL = {'gr': ['#1c4030', '#2c6a3a', '#54a03c', '#86cc4c', '#d0f088'], 'go': ['#6a3c1c', '#b0702c', '#e0a84c', '#f8d888', '#fff6d0'], 'je': ['#3a1850', '#6c3490', '#a860d0', '#f0c8ff', '#ffffff'], 'ey': ['#0e2420', '#173430', '#1f4a3c', '#ffffff', '#ffffff']}
W_, H_, CX_, FT_ = 132, 112, 66, 92; ZZ = .66 if HALF else 1.0
def SET(): setup(W_, H_, CX_, FT_, PAL, outline=(16, 32, 20), yaw=.30, pitch=.20, rim=(), z=ZZ)
SET(); al = lambda *a: a[0] > -999
# w 반너비 · h 키 · ln 기울기 · up 떠오름 · arms [(점 …, 굵기0, 굵기1)] · mo 입 벌림 · em 눈 (1 보통 · 0 감음 · 2 부릅뜸 · -1 찡그림) · cr 관 (0이면 없음) · ct 관 기울기 · cu 관이 뜬 높이 · ft 바닥에 퍼진 몫 · ball 공처럼 · ro 구른 각 · dr 방울 · wb 출렁임
BASE = dict(t=0., x=0., w=23., h=27., ln=0., up=0., arms=(), mo=0., em=1, cr=1, ct=0., cu=0., ft=1., ball=0., ro=0., dr=4, wb=0., yw=0., fx=0., fy=0., two=0.)
def body(P, cx=0., K=1.):
    w, h, t = P['w'] * K, P['h'] * K, P['t']; B = P['ball']; prims = []; L_ = P['ln']; sx = lambda y: L_ * np.clip(y / h, 0, 1.3) ** 1.6 * 10
    cy = h * (.44 + .06 * B); ry_ = h - cy
    def dome(p):
        q = p - V(cx, 0, 0); x = q[:, 0] - sx(q[:, 1]); y = q[:, 1] - cy; a = np.arctan2(q[:, 2], x); wv = 1 + .030 * np.sin(a * 3 + t * 1.0 + q[:, 1] * .25) + .05 * P['wb'] * np.sin(q[:, 1] * .55 + t * 2.0); dn = np.where(y < 0, cy if B > .5 else cy * 1.22, ry_)
        k = np.sqrt((x / (w * wv)) ** 2 + (y / dn) ** 2 + (q[:, 2] / (w * .74)) ** 2); return (k - 1) * min(w * .74, ry_, h * .5) * .9
    prims.append(dome)
    if P['ft'] > .05:
        for i in range(11):
            a = i / 11 * TAU + .3; r = w * (.70 + .17 * P['ft'] + .06 * sin(i * 2.7)); s = (3.0 + 1.5 * sin(i * 3.9 + t * .7)) * K * (.6 + .4 * P['ft']); prims.append(lambda p, c=V(cx + r * cos(a), s * .30, r * sin(a) * .72), s=s: (np.sqrt((((p - c) / np.array([1.35, .85, 1.2])) ** 2).sum(1)) - s) * .8)
    for pts, r0, r1 in P['arms']: prims.append(lock([V(cx, 0, 0) + V(*q) * K for q in pts], r0 * K, r1 * K))
    def f(p):
        p = p[:] if P['up'] == 0 else p - V(0, P['up'], 0); d = np.stack([g(p) for g in prims], 1); m = d.min(1); kk = 2.4; d = m - np.log(np.exp(np.clip(-(d - m[:, None]) * 2 / kk, -60, 0)).sum(1)) * kk / 2; return d if B > .5 else np.maximum(d, -(p[:, 1]) - .2)
    ex = P['fx'] * K; mo = P['mo']; em = P['em']; eyh = h * (.60 if not B else .56) + P['fy']; g1, g2 = L.MATS.index('gr'), L.MATS.index('ey')
    def mark(p, tn, mi):
        if P['up']: p = p - V(0, P['up'], 0)
        x = p[:, 0] - cx - sx(p[:, 1]); y, z = p[:, 1], p[:, 2]
        if B: c_, s_ = cos(P['ro']), sin(P['ro']); y0 = y - cy; X = x * c_ + y0 * s_; Y = -x * s_ + y0 * c_ + cy; x, y = X, Y
        u, v = x / w, y / h; fr = z > 0; dp = .36 + .07 * np.sin(x * .62 / K + 1) + .06 * np.sin(x * 1.35 / K + t * .4) + .05 * np.sin(np.arctan2(z, x) * 6); t_ = np.where(v < dp, 1, 2); t_ = np.where((v >= dp) & (v < dp + .045), 3, t_)
        t_ = np.where((v > .80 - .10 * np.abs(u)) & (u < .55), 3, t_); t_ = np.where(v < .07, 0, t_)
        t_ = np.where((((u + .50) / .24) ** 2 + ((v - .74) / .115) ** 2 < 1) & fr, 4, t_)      # 왼쪽 위 빛
        for i in range(5): bx = (sin(i * 2.4) * .62); by = ((t * .06 * (1 + i % 2) + i * .23) % 1) * .8 + .08; r2 = np.hypot((u - bx) * w, (v - by) * h) / K; t_ = np.where((r2 < 1.5) & fr & (t_ < 4), np.minimum(t_ + 1, 3), t_)   # 속에서 떠오르는 거품
        if P['arms']:      # 뽑아낸 팔: 위 · 왼쪽 밝고 아래 짙다 · 끝에 빛 한 점
            q0 = p - V(cx, 0, 0); D0 = dome(p) if not B else np.full(len(p), 9.)
            for pts, r0, r1 in P['arms']:
                Z = [np.array(a, float) * K for a in pts]; best = np.full(len(p), 1e9); off = np.zeros(len(p)); ox = np.zeros(len(p)); en = np.zeros(len(p))
                for i in range(len(Z) - 1):
                    b = Z[i + 1] - Z[i]; hh_ = np.clip(((q0 - Z[i]) @ b) / max(1e-6, b @ b), 0, 1); c = Z[i] + hh_[:, None] * b; r_ = (r0 + (r1 - r0) * (i + hh_) / (len(Z) - 1)) * K; dd = np.sqrt(((q0 - c) ** 2).sum(1)) - r_; w_ = dd < best; best = np.where(w_, dd, best); off = np.where(w_, (q0[:, 1] - c[:, 1]) / r_, off); ox = np.where(w_, (q0[:, 0] - c[:, 0]) / r_, ox); en = np.where(w_, (i + hh_) / (len(Z) - 1), en)
                on = (best < D0 + .6) & (D0 > .4); s_ = off - .7 * ox; ta = np.where(s_ > .55, 3, np.where(s_ < -.75, 1, 2)); ta = np.where((s_ > .75) & (en > .72) & (en < .97), 4, ta); t_ = np.where(on, ta, t_)
        mi = np.full(len(p), g1)
        if em is not None:
            for s, o in ((-1, -4.6), (1, 5.2)):
                X, Y = (x - ex) / K - o - 2.0, (y - eyh) / K; hh = {1: 3.5, 2: 4.3, 0: .7, -1: 2.1}[em]; e = (np.abs(X) < (1.9 if em != 0 else 2.6)) & (np.abs(Y + (0 if em != -1 else -.35 * s * X)) < hh) & fr; t_ = np.where(e, 0, t_); mi = np.where(e, g2, mi)
        if mo > 0:
            X, Y = (x - ex) / K - 2.2, (y - (eyh - (6.6 + 3.6 * mo) * K)) / K; a_, b_ = 4.2 + 5.0 * mo, 1.0 + 6.6 * mo; k = (X / a_) ** 2 + (Y / b_) ** 2; tooth = Y > b_ * (.58 - .30 * np.abs(np.sin(X * .85 + .4))); m = (k < 1) & fr & (~tooth | (mo < .25)); t_ = np.where(m, np.where(k < .5, 0, 1), t_); mi = np.where(m, g2, mi); t_ = np.where((k < 1.25) & (k >= 1) & fr & (mi == g1), 1, t_)
        return t_, mi
    return ([(f, 'gr', mark)], V(P['x'], 0, 0), G0, max(w * 1.6, h * 1.3) + 30 + max([np.abs(np.array(a[0])).max() for a in P['arms']] or [0]))
def crown(P, cx=0., K=1.):
    y = P['h'] * K + P['up'] + P['cu'] - 2.0 * K; x = P['x'] + cx + P['ln'] * 10; k = K * 1.0; R0 = 8.6; band = lambda q: np.maximum(np.maximum(np.hypot(q[:, 0], q[:, 2]) - R0 - q[:, 1] * .20, R0 - 2.4 - np.hypot(q[:, 0], q[:, 2]) + q[:, 1] * .2), np.abs(q[:, 1] - 1.9) - 2.5) * .9
    C = [(band, 'go', ink((al, 2, None), (lambda x, y, z: y < .5, 1, None), (lambda x, y, z: (y > 3.0) & (x < 3), 3, None), (lambda x, y, z: z < -2, 0, None)))]
    for i in range(6): a = pi / 2 + .30 + i * TAU / 6; X, Z = (R0 + .2) * cos(a), (R0 + .2) * sin(a); hh = 5.0 if i == 0 else 3.8; dk = Z < -1; C += [(cone((X, 3, Z), (X * 1.12, 3 + hh, Z * 1.12), 3.0, .8), 'go', ink((al, 0 if dk else 2, None), (lambda x, y, z, X=X, dk=dk: (x < X - .3) & (not dk), 3, None))), (ell((X * 1.14, 3.8 + hh, Z * 1.14), (1.75 + .4 * (i == 0),) * 3), 'go', ink((al, 1 if dk else 3, None), (lambda x, y, z, h=hh, dk=dk: (y < 3.4 + h) & (not dk), 2, None)))]
    C.append((ell(((R0 + 2.9) * cos(pi / 2 + .30), 2.7, (R0 + 2.9) * sin(pi / 2 + .30)), (2.6, 2.7, 1.7)), 'je', ink((al, 1, None), (lambda x, y, z: (y > 3.0) & (x < -3.4), 3, None), (lambda x, y, z: y < 1.2, 0, None))))
    return grow([(C, O0, G0, 18)], k)[0][0], V(x, y, 0), rz(P['ct'] - P['ln'] * .55), 20 * k
def build(P):
    p = []; Q = P['two']
    if Q > 0:      # 둘로 갈라지는 중: 두 덩이 사이에 끈적한 실이 늘어진다
        d = 4 + 24 * Q; p.append(body({**P, 'arms': (([(0, 9, 0), (d, 6 - 3 * Q, 0), (d * 2, 9, 0)], 5.5 * (1 - Q * .8), 5.5 * (1 - Q * .8)), ([(0, 15, 2), (d, 13 - 5 * Q, 2), (d * 2, 15, 2)], 3.4 * (1 - Q * .85), 3.4 * (1 - Q * .85))) if Q < .95 else ()}, -d, .80 - .06 * Q)); p.append(body({**P, 'arms': (), 't': P['t'] + 1}, d, .80 - .06 * Q)); p += [crown(P, -d, .74), crown({**P, 'ct': -.15}, d, .74)]
    else: p.append(body(P)); p += [crown(P)] if P['cr'] else []
    g = np.random.RandomState(5)      # 둘레에 튀는 방울
    for i in range(P['dr']): s = (-1) ** i; k = (P['t'] * .10 + i * .37) % 1; X = s * (P['w'] + 3 + 5 * g.uniform(0, 1)); y = 4 + 24 * k; r = 1.5 + 1.2 * g.uniform(0, 1); p.append(([(ell((0, 0, 0), (r, r * 1.1, r)), 'gr', ink((al, 2, None), (lambda x, y, z: (y > .3) & (x < .3), 3, None)))], V(P['x'] + X, y + P['up'] * .6, 4), G0, 6))
    return p
def render(P): return L.down(*L.march(build(P)))[0]
def tip(P): # 관의 보석 (치기 직전 번쩍이는 자리)
    if not P['cr']: return V(P['x'] + P['ln'] * 10, P['h'] + P['up'], 6)
    return V(P['x'] + P['ln'] * 10, P['h'] + P['up'] + P['cu'] - 2, 0) + rz(P['ct'] - P['ln'] * .55) @ V(-3.4, 2.7, 11)
def frames():
    A, beat = {}, {}; w = lambda i, n=8, o=0.: sin((i / n + o) * TAU); q = lambda **k: {**BASE, **k}
    def go(k, pre, act): A[k] = [{**f, 't': f['t'] or i * 1.1} for i, f in enumerate([*pre, *act])]; beat[k] = len(pre)
    arm = lambda s, *pts, r0=4.6, r1=2.6: ([(s * 14, 9, 6), *pts], r0, r1)
    LA = lambda a=0.: arm(-1, (-23, 8 + a * .5, 8), (-28, 11 + a, 9), r0=4.4, r1=2.4); RA = lambda a=0.: arm(1, (22, 8 + a * .5, 9), (27, 10 + a, 10), r0=4.4, r1=2.4)
    A['idle'] = [q(t=i / 8 * TAU, w=23 + .9 * w(i), h=27 - 1.6 * w(i), arms=(LA(2 * w(i, 8, .2)), RA(2 * w(i, 8, .45))), wb=.4, cu=max(0, -.8 * w(i))) for i in range(8)]
    # 걷기: 납작해졌다 앞으로 밀려 나간다
    A['run'] = [q(t=i / 8 * TAU, w=23.5 + 2.6 * w(i), h=26.5 - 4.0 * w(i), ln=.42 * w(i, 8, .30), wb=.7, arms=(LA(3 * w(i, 8, .2)), RA(3 * w(i, 8, .5))), up=0, cu=max(0, 1.6 * w(i, 8, .55)), ct=-.08 * w(i, 8, .3)) for i in range(8)]
    FL = q(w=30, h=17, em=-1, ft=1.4, wb=.6)
    # 내려치기: 두 팔을 치켜들고 부풀었다 → 앞으로 엎어지듯 내려친다
    up2 = (([(-13, 14, 6), (-20, 27, 8), (-15, 38, 9)], 5.4, 5.0), ([(13, 14, 6), (21, 27, 8), (17, 39, 9)], 5.4, 5.6)); go('slam', [q(w=22, h=30, ln=-.3, arms=(LA(8), RA(10)), em=2), q(w=20.5, h=33, ln=-.55, arms=up2, em=2, mo=.5, cu=1), q(w=20.5, h=33.5, ln=-.6, arms=up2, em=2, mo=.6, cu=1)], [q(w=27, h=22, ln=.9, arms=(([(8, 10, 10), (24, 11, 12), (37, 3.5, 12)], 6.5, 5.6), ([(6, 10, -4), (24, 13, -2), (38, 4, 0)], 5.6, 5)), em=-1, mo=.9, cu=5, ct=-.3, ft=1.3), q(w=29, h=19, ln=.8, arms=(([(8, 8, 10), (24, 5, 12), (40, 2.6, 12)], 6, 4.6), ([(6, 9, -4), (24, 6, -2), (40, 3, 0)], 5.4, 4.4)), em=-1, mo=.7, cu=1, ct=-.2, ft=1.4), q(w=26, h=24, ln=.2, em=1)])
    # 슬라임공: 뺨을 부풀려 머금었다 뱉는다
    go('ball', [q(w=25, h=27, em=-1, fy=1, arms=(LA(), RA())), q(w=27, h=28, em=0, fy=2, ln=-.35, wb=.5)], [q(w=20, h=28, ln=.55, mo=1.0, em=2, fx=1), q(w=22, h=27, ln=.3, mo=.7, em=2), q(mo=.2)])
    # 거대 슬라임공: 머리 위로 덩이를 밀어 올려 떼어 던진다
    big = lambda y, r: ([(0, 22, 0), (0, y, 0)], 7, r); go('big', [q(w=24, h=25, em=-1), q(w=25, h=22, em=2, cr=0, arms=(big(34, 9), LA(6), RA(6))), q(w=25, h=20, em=2, cr=0, arms=(big(40, 12), LA(10), RA(10)), mo=.3)], [q(w=22, h=25, ln=.8, mo=.8, em=2, arms=(([(4, 20, 4), (20, 28, 6), (34, 26, 7)], 6, 3),)), q(w=25, h=22, ln=.4, em=1), q()])
    # 하늘로 뿜기: 분수처럼 위로 쏘아 올린다
    go('rain', [q(**{**FL, 't': 0}), q(**{**FL, 'h': 14, 'w': 32, 't': 0})], [q(w=18, h=38, cu=9, ct=.2, em=2, mo=.9, ft=.6), q(w=19, h=35, cu=6, ct=-.2, em=2, mo=.8, ft=.7), q(w=18.5, h=37, cu=9, ct=.15, em=2, mo=.9, ft=.6), q(w=24, h=25, cu=0)])
    # 땅으로 녹아들기 → (숨음) → 솟기
    A['sink'] = [q(w=24, h=25, em=-1, wb=1.4), q(w=28, h=18, em=0, wb=1.6, ft=1.5), q(w=33, h=11, em=None, ft=1.8, wb=1, dr=6), q(w=36, h=6, em=None, ft=2, cu=0, dr=6)]
    A['rise'] = [q(w=34, h=7, em=None, ft=2, dr=6), q(w=20, h=30, em=2, wb=1.5, up=0, mo=.6), q(w=16, h=42, em=2, mo=1, cu=6, ft=.5, wb=1), q(w=26, h=22, em=-1, wb=1), q()]
    # 부풀었다 터지기
    A['puff'] = [q(w=24, h=27, em=-1), q(w=27, h=31, em=0, ft=.7), q(w=30, h=35, em=0, ft=.5, arms=(LA(6),)), q(w=33, h=39, em=2, ft=.4), q(w=35, h=42, em=2, ft=.3, wb=.5), q(w=36, h=43, em=2, ft=.3, wb=1.2), q(w=34, h=11, em=0, ft=2.4, cu=16, ct=.5, dr=8, wb=1.6), q(w=30, h=16, em=0, ft=1.8, cu=4, ct=.2, wb=1), q(w=26, h=23, em=1)]
    # 채찍 팔: 한 팔을 길게 뽑아 휩쓴다 (팔은 게임이 이어 그린다)
    go('lash', [q(ln=-.35, w=24, h=25, em=-1, arms=(LA(3),)), q(ln=-.85, w=24, h=28, em=2, arms=(LA(6),), cu=.6)], [q(ln=.1, w=25, h=26, em=2, mo=.5, arms=(LA(6),), wb=.6), q(ln=.8, w=27, h=23.5, em=2, mo=.6, arms=(LA(8),), wb=.8, cu=1.5, ct=.1), q(ln=.6, w=26, h=24, em=2, mo=.3, arms=(LA(4),), wb=.8), q(ln=.2, w=24, h=26, em=1, arms=(LA(2),), wb=.5), q(arms=(LA(), RA()))])
    # 삼키기: 입을 쩍 벌리고 빨아들인다 → 꿀꺽 → 뱉기
    MW = lambda i: q(w=26 + w(i, 4), h=33 - w(i, 4), ln=.25, em=2, fy=6, mo=1.75 + .12 * w(i, 4), arms=(LA(4 * w(i, 4)), RA(4 * w(i, 4))), t=i * 1.6, wb=.6); go('gulp', [q(w=22, h=30, ln=-.3, em=0), q(w=24, h=32, ln=-.2, em=2, mo=.8, fy=3)], [MW(i) for i in range(4)]); A['spit'] = [q(w=30, h=30, em=0, fy=3, wb=.6), q(w=31, h=28, em=-1, fy=3, wb=1.4), q(w=30, h=31, em=0, fy=3, wb=1.4), q(w=19, h=30, ln=.8, mo=1.4, em=2), q(w=23, h=26, ln=.3, mo=.5), q()]
    # 통통 뛰기 (웅크림 → 쭉 → 뜸 → 납작): 뜨는 높이는 게임이 준다
    A['bounce'] = [q(w=29, h=17, em=-1, ft=1.3), q(w=18, h=36, em=2, ft=.4, cu=1), q(w=21, h=29, em=2, ft=0, ball=.6, cu=4, mo=.4), q(w=19, h=33, em=-1, ft=0, ball=.6, cu=7), q(w=33, h=13, em=0, ft=1.8, cu=8, ct=.2, dr=8, wb=1)]
    # 왕관 던지기: 관을 팔로 벗어 휙
    go('toss', [q(cu=5, arms=(([(12, 13, 6), (18, 26, 8), (10, 33, 8)], 5, 3.4), LA()), em=1), q(cu=10, ln=-.6, ct=.5, arms=(([(12, 13, 6), (14, 30, 8), (-2, 38, 6)], 5.2, 3.6), LA(4)), em=2)], [q(cr=0, ln=.8, mo=.6, em=2, arms=(([(13, 13, 6), (26, 20, 8), (36, 21, 9)], 5.4, 3.2), LA(6))), q(cr=0, ln=.4, em=1, arms=(([(13, 13, 6), (24, 16, 8), (32, 14, 9)], 5, 3),)), q(cr=0, em=1, arms=(LA(), RA(6))), q(cr=0, em=2, arms=(LA(5), RA(12)), h=28)]); A['bald'] = [q(t=i / 4 * TAU, cr=0, em=2, h=27 + w(i, 4), arms=(LA(5 + 4 * w(i, 4)), RA(9 - 4 * w(i, 4)))) for i in range(4)]
    # 점액 파도: 몸을 뒤로 젖혔다 온몸으로 밀어낸다
    go('wave', [q(ln=-.6, w=22, h=30, em=-1), q(ln=-1.1, w=21, h=33, em=2, arms=(([(12, 12, 6), (6, 28, 8), (-8, 40, 8)], 6, 4), ([(-10, 12, 6), (-22, 26, 8), (-26, 36, 8)], 6, 4)))], [q(ln=1.3, w=30, h=20, mo=.8, em=2, ft=1.8, arms=(([(12, 7, 9), (28, 6, 12), (40, 4, 12)], 7, 5),), cu=2), q(ln=.9, w=31, h=18, mo=.5, ft=1.8), q(ln=.2, w=26, h=24)])
    # 땅속 주먹: 두 팔을 땅에 박는다
    dn = (([(-13, 12, 8), (-25, 14, 10), (-28, 1, 11)], 6, 6), ([(13, 12, 8), (25, 14, 10), (29, 1, 11)], 6, 6)); go('fist', [q(arms=up2, w=21, h=31, em=2)], [q(arms=dn, w=25, h=22, em=-1, cu=3, ct=.1), q(arms=dn, w=26, h=21, em=-1, wb=1.4, t=2), q(arms=dn, w=25, h=22, em=-1, wb=1.4, t=4), q(arms=dn, w=26, h=21, em=-1, wb=1.4, t=6), q()])
    # 웅덩이 모으기: 몸을 흔들어 털었다 두 팔을 가운데로 모은다
    go('pools', [q(ln=.7, wb=1.6, arms=(LA(10), RA(4)), em=0), q(ln=-.7, wb=1.6, arms=(LA(4), RA(10)), em=0), q(ln=.7, wb=1.6, arms=(LA(10), RA(4)), em=0)], [q(arms=(([(-13, 12, 6), (-26, 18, 9), (-32, 26, 10)], 5.4, 4), ([(13, 12, 6), (26, 18, 9), (32, 26, 10)], 5.4, 4)), em=2, mo=.6), q(arms=(([(-13, 12, 8), (-14, 14, 16), (-4, 14, 20)], 5.4, 4.6), ([(13, 12, 8), (15, 14, 16), (6, 14, 20)], 5.4, 4.6)), em=-1, w=21, h=29), q()])
    # 팽이: 옆으로 납작 늘어나 돈다
    A['spin'] = [q(w=20, h=30, em=-1, wb=.5), *[q(yw=1, w=27 + 2 * w(i, 6), h=21, em=2 if i in (0, 5) else None if i in (2, 3) else 2, fx=(0, 11, 0, 0, -16, -7)[i], ln=.25 * w(i, 6), t=i * 1.05, ft=1.2, cu=2, ct=.12 * w(i, 6), arms=(([(-14, 9, 5), (-30, 10 + 3 * w(i, 6), 3), (-40, 7, 0)], 4.6, 2.2), ([(14, 9, 5), (30, 10 - 3 * w(i, 6), 3), (40, 7, 0)], 4.6, 2.2)), dr=8) for i in range(6)]]
    # 왕의 부름: 팔을 들어 관을 번쩍 → 내린다
    go('call', [q(w=24, h=24, em=-1)], [q(w=20, h=33, em=2, mo=.9, cu=3, arms=(([(-13, 14, 6), (-24, 26, 8), (-26, 36, 9)], 5, 3.4), ([(13, 14, 6), (24, 26, 8), (26, 36, 9)], 5, 3.4))), q(w=21, h=31, em=2, mo=.7, cu=1, arms=(([(-13, 14, 6), (-26, 23, 8), (-31, 32, 9)], 5, 3.4), ([(13, 14, 6), (26, 23, 8), (31, 32, 9)], 5, 3.4))), q(w=20, h=33, em=2, mo=.9, cu=3, arms=(([(-13, 14, 6), (-24, 26, 8), (-26, 36, 9)], 5, 3.4), ([(13, 14, 6), (24, 26, 8), (26, 36, 9)], 5, 3.4))), q()])
    # 구르기: 공이 되어 구른다 (관은 위에 떠 있다)
    A['curl'] = [q(w=26, h=22, em=-1), q(w=22, h=30, em=0, ft=.3, ball=.6), q(w=19.5, h=38, em=0, ft=0, ball=1, cu=1, ro=-.3)]
    A['roll'] = [q(w=19.5, h=38, ft=0, ball=1, ro=-i / 8 * TAU, em=2, mo=.4, cu=2 + 1.4 * abs(w(i, 8)), ct=.1 * w(i, 8), dr=6, t=i) for i in range(8)]
    A['dazed'] = [q(w=33 + w(i, 4), h=13 - .8 * w(i, 4), em=0, mo=.35, ft=1.8, ct=.35, cu=0, t=i * 1.5, fx=2 * w(i, 4), wb=.8) for i in range(4)]
    A['rest'] = [q(w=32 + 1.3 * w(i, 6), h=14.5 - 1.3 * w(i, 6), em=(0, 0, -1, -1, 0, 0)[i], mo=.18 + .16 * max(0, w(i, 6)), ft=1.9, ct=.16, cu=0, t=i * 1.05, wb=.7, dr=5) for i in range(6)]    # 철퍼덕 퍼져 숨을 고른다
    A['split'] = [q(w=25, h=25, em=0, wb=1.6), q(two=.25, em=-1, dr=0), q(two=.55, em=0, dr=0), q(two=.98, em=2, dr=0, mo=.4)]
    A['hit'] = [q(w=20, h=30, ln=-.7, em=0, cu=3, ct=.2, wb=1.4), q(w=25, h=24, ln=.2, em=-1)]
    # 쓰러짐: 부르르 → 녹아내려 → 웅덩이와 관만 남는다
    A['death'] = [q(w=22, h=31, em=2, mo=.8, wb=1.8, cu=4, ct=.2), q(w=28, h=21, em=0, mo=.5, wb=1.6, ft=1.6), q(w=34, h=13, em=0, ft=2, ct=.25, dr=6), q(w=38, h=7.5, em=None, ft=2.2, ct=.4, dr=4), q(w=40, h=4.6, em=None, ft=2.4, ct=.55, cu=.8, dr=0)]
    return A, beat
A, beat = frames()
if __name__ == '__main__': print(beat); main(render, A, 'slimeHalf3' if HALF else 'slimeKing3', 'u_slimeHalf3' if HALF else 'u_slimeKing3', tip=tip)
