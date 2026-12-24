"""55층 폭풍 새 동작 (stormHarpy · u_stormBird3 · 2026-12-22): 사용자가 고른 천둥매(시안 1번 · tools/boss_sky.py bA)의 색 · 볏 · 부리 · 리본 꼬리 그대로 · 몸을 내 쪽으로 돌려 날개를 활짝 편다
날개는 어깨 · 팔꿈치가 화면 안에서 위아래로 꺾인다(l1 l2 왼쪽 · r1 r2 오른쪽 · 라디안 · 0 = 수평) · fo 깃을 모으는 몫 · zap 번개가 도는 깃.   python3 tools/boss_bird.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_sky import loft, lm, feather, ang
PAL = {'fe': ['#0b0e1e', '#161c36', '#26304f', '#3c4a70', '#5d6f98'], 'st': ['#141a30', '#222c4a', '#374668', '#566a90', '#8398b8'], 'el': ['#1e4480', '#3f9be0', '#8fe0ff', '#eaffff', '#ffffff'], 'bk': ['#4a2c18', '#8c5820', '#cc8c2c', '#f0c050', '#fff0a8'], 'wh': ['#454f70', '#7484a8', '#a8bcd4', '#d8e4f0', '#ffffff']}
W_, H_, CX_, FT_ = 176, 148, 88, 122
def SET(): setup(W_, H_, CX_, FT_, PAL, outline=(8, 9, 20), yaw=.18, pitch=.04, rim=(), z=.78)
SET()
BASE = dict(t=0., x=0., y=0., ro=0., yw=0., le=0., l1=.55, l2=.30, r1=.55, r2=.30, fo=0., wz=0., hd=(0., 0., 0.), mo=0., zap=0, tl=0., ts=1., lg=0., lu=0., cl=0., ey=1, wl=1., gd=0, cr=0.)
al = lambda *a: a[0] > -999
def rig(P):
    B = ry(P['yw']) @ rz(P['ro']) @ rx(P['le']); o = V(P['x'], 36 + P['y'], 0); at = lambda *v: o + B @ V(*v); hd = P['hd']; HR = B @ rz(hd[0]) @ ry(-.50 + hd[1]) @ rx(hd[2]); H = at(1.2, 15.2, 2.6)
    return B, o, at, H, HR
def build(P):
    B, o, at, H, HR = rig(P); p = []; t = P['t']; z = P['zap']; T = lambda k: int(np.clip(k, 0, 4))
    # 날개: 어깨 → 팔꿈치 → 손목 · 첫째 깃 여덟(손목에서 부챗살) · 둘째 깃 여섯 · 덮깃 두 겹
    for s, a1, a2, dk in ((-1, P['l1'], P['l2'], 0), (1, P['r1'], P['r2'], 0)):
        wz = P['wz']; D_ = lambda a: V(s * cos(a), sin(a), 0); sh = V(s * 5.6, 8.6, -1.4); el = sh + D_(a1 + .30) * 12 * (1 - .25 * P['fo']); wr = el + D_(a2) * 12.5 * (1 - .3 * P['fo']); fo = P['fo']; F = []; ln = 26 * P['wl']
        for i in range(8):      # 첫째 깃: 위에서 아래로 부챗살
            k = i / 7; a = a2 + .42 - (1.75 - 1.15 * fo) * k - .10 * sin(t + i * .5) * (1 - fo); l = ln * (.80 + .34 * sin(min(1, k * 1.15 + .22) * 3.0) ** 1) * (1 - .10 * k); b = wr + (el - wr) * k * .34 + V(0, 0, -1.6 - .22 * i)
            F.append(feather(b, D_(a), l, 2.35, 'fe', T((1 if i % 2 else 2) - dk), 'el', bend=-.10 * s, z=.6))
        for i in range(6):      # 둘째 깃
            k = (i + .5) / 6; a = a2 - 1.32 + .55 * fo - .16 * k; b = wr + (el - wr) * (.35 + k * .65) + (sh - el) * max(0, k - .55) * .9 + V(0, 0, -2.9 - .12 * i); F.append(feather(b, D_(a), ln * (.70 - .10 * k) * (1 - .2 * fo), 2.5, 'fe', T((1 if i % 2 else 2) - dk), None, bend=-.08 * s, z=.6))
        for i in range(7):      # 큰 덮깃
            k = i / 6; a = a2 - .12 - (1.35 - .8 * fo) * k; b = wr + (el - wr) * k * .95 + V(0, 0, -.6); F.append(feather(b, D_(a), ln * (.46 - .06 * k), 2.1, 'st', T((2 if i % 2 else 1) - dk), None, bend=-.06 * s, z=.7))
        for i in range(4): k = (i + .5) / 4; F.append(feather(el + (sh - el) * k + V(0, 0, -.7), D_(a1 - 1.35 - .15 * k), ln * .42, 2.3, 'st', T((2 if i % 2 else 1) - dk), None, bend=-.05 * s, z=.7))
        for i in range(6): k = i / 5; F.append(feather(wr + (el - wr) * k * 1.1 + V(0, 0, .5), D_(a2 - .35 - 1.0 * k), ln * .25, 1.7, 'st', T((3 if i % 2 else 2) - dk), None, z=.7))
        F += [(cap(sh, el, 3.2, 2.5), 'st', ink((al, 3 - dk, None), (lambda x, y, z_: np.sin(x * 1.5 + y) > .5, 2 - dk, None))), (cap(el, wr, 2.5, 1.5), 'st', ink((al, 3 - dk, None), (lambda x, y, z_: np.sin(x * 1.7 - y) > .6, 2 - dk, None))), (cone(tuple(wr), tuple(wr + D_(a2 + .75) * 5), 1.1, .3), 'bk', ink((al, 2, None)))]
        if z: F = [(f, m, (lambda q, tn, mi, g=g: (lambda a_, b_: (np.where(b_ == L.MATS.index('el'), np.clip(a_ + 1, 0, 4), a_), b_))(*g(q, tn, mi)))) for f, m, g in F]
        p.append((F, o, B @ ry(-s * wz), 72))
    # 꼬리: 부채깃 다섯 + 번개가 도는 긴 리본 둘
    ta = -pi / 2 + P['tl']; TL = [feather((0, -4, -4.4 - .2 * abs(i - 2)), ang(ta + (i - 2) * .27 * P['ts']), 23 - abs(i - 2) * 2.2, 2.5, 'fe', 1 + (i % 2), None) for i in range(5)]
    for s, l in ((-1, 34), (1, 31)):
        e = [(s * 2 + cos(ta + s * .10) * l * k + s * 4.4 * k * sin(k * 4.0 + t * 1.0 + s) + P['tl'] * 5 * k * k, -5 + sin(ta + s * .10) * l * k, -5.6, (.8 + 1.5 * sin(min(1, k * 1.2) * 3.14) ** .7 * (k > .05)) * (1 - k ** 5) + .15, .6) for k in np.linspace(0, 1, 9)]; R9 = loft(e); TL.append((R9, 'st', lm(R9, (lambda k, v, x, y, z_: al(x), 1, None), (lambda k, v, x, y, z_: v > .1, 2, None), (lambda k, v, x, y, z_: (np.abs(v) < .4) & (k > .3), 1 + z, 'el'), (lambda k, v, x, y, z_: k > .84, 2 + z, 'el'))))
    p.append((TL, o, B, 60))
    # 다리: 허벅지 깃 · 금빛 정강이 · 크게 벌린 갈고리 발톱 (lu 들어 올림 · lg 앞으로 · cl 움켜쥠)
    for s in (-1, 1):
        k0 = V(s * 3.4, -4.2, 1.4); kn = k0 + V(s * (2.8 + P['lu'] * 1.2), -4.6 + P['lu'] * 5, 1 + 5 * P['lg'] + 3 * P['lu']); ft = kn + V(s * .6, -4.6 + P['lu'] * 2.4, 1 + 4.0 * P['lg'] + 2 * P['lu'])
        Cc = [(cap(k0, kn, 3.7, 1.7), 'st', ink((al, 1, None), (lambda x, y, z_: np.sin(y * 1.9 + x) > .2, 2, None))), (cap(kn, ft, 1.35, 1.2), 'bk', ink((al, 1, None), (lambda x, y, z_: np.sin(y * 3) > .3, 2, None)))]
        for a in (-.75, 0., .75, 3.14):
            d = V(sin(a) * 1.0, -.55 - .5 * P['cl'], cos(a) * .85 * (1 - .4 * P['cl'])); e1 = ft + V(d[0] * 5.0, d[1] * 2.6, d[2] * 3); e2 = e1 + V(d[0] * 1.6 * (1 - P['cl'] * 2), -3.2, d[2] * 1.4 * (1 - P['cl'])); Cc += [(cap(ft, e1, 1.4, 1.1), 'bk', ink((al, 2, None), (lambda x, y, z_: np.sin(x * 2.6) > .5, 3, None))), (cone(tuple(e1), tuple(e2), 1.0, .2), 'wh', ink((al, 3, None)))]
        p.append((Cc, o, B, 30))
    # 몸통: 짙은 어깨 · 흰 가슴 비늘깃 · 번개 무늬
    ch = lambda x, y: x - 1.3 * np.sin(y * .95)
    p.append(([(loft([(0, -8.5, -.6, 1.8, 2.4), (0, -4, 0, 4.8, 4.6), (0, 4, .4, 7.6, 6.2), (0, 10, .6, 6.2, 5.2), (.4, 14, 1.2, 4.2, 4.0)]), 'st', ink((al, 2, None), (lambda x, y, z_: (np.abs(x) < 5.0 - .10 * np.abs(y - 4)) & (z_ > 0), 2, 'wh'), (lambda x, y, z_: (np.abs(x) < 4.6) & (z_ > 0) & (np.sin(y * 1.9 + np.cos(x * 1.9) * 1.6) > .55), 1, 'wh'), (lambda x, y, z_: (np.abs(x) < 3.4) & (z_ > 0) & (np.sin(y * 1.9 + np.cos(x * 1.9) * 1.6) < -.7), 3, 'wh'), (lambda x, y, z_: (z_ > 0) & (np.abs(ch(x, y)) < .85) & (y > -5) & (y < 9), 1 + z, 'el'), (lambda x, y, z_: (z_ > 0) & (np.abs(x) >= 5.0) & (np.sin(y * 1.5) > .3), 1, None)))], o, B, 24))
    # 목 갈기: 가슴을 덮는 날선 깃 두 겹
    N = []
    for j, (r, y0, l, tn) in enumerate(((5.4, 12.0, 8.4, 1), (4.4, 14.0, 6.8, 2))):
        for i in range(9): a = -pi / 2 + (i - 4) * .40; q = 3.4 - abs(i - 4) * .5; N.append(feather((cos(a) * r * .8 + .3, y0 + sin(a) * 1.4 + 1.2, q + j * .7), ang(a + (i - 4) * .06), l * (1 - .05 * abs(i - 4)) * (1 + .3 * P['cr']), 1.7, 'st', tn + (i % 2), None, z=.8))
    p.append((N, o, B, 34))
    # 머리: 매서운 눈썹뼈 · 짧고 깊게 휜 부리 · 뒤로 뻗은 번개 볏 (제 자리에서 +x 를 본다)
    K = 1.22; mo = P['mo']; h0 = len(p); h = []
    for i in range(4): h.append(feather((-1.2 - i * .7, 3.4 - i * 1.4, .4 * i - .6), ang(2.50 + .24 * i - .30 * P['cr'] + .05 * sin(t + i)), 13.6 - 1.7 * i, 1.7, 'st', 2 + (i % 2), 'el', bend=.10, z=.7))
    h.append((ell((0, .4, 0), (5.2, 4.7, 4.2)), 'st', ink((al, 2, None), (lambda x, y, z_: y > 2.6, 3, None), (lambda x, y, z_: (y < -.6 - .3 * x) & (x > -3), 2, 'wh'), (lambda x, y, z_: (y < -2.4), 1, 'wh'))))
    for s in (1, -1): h.append((lock([(5.4, 1.7, s * 1.6), (2.6, 3.0, s * 3.6), (-1.6, 4.2, s * 4.0)], 1.25, .5), 'st', ink((al, 1, None))))
    p.append((h, H, HR, 26))
    up_ = HR @ rz(mo * .30); p.append(([(lock([(3.6, .6, 0), (7.4, 1.0, 0), (10.2, -.6, 0), (10.6, -4.4, 0)], 2.7, .35), 'bk', ink((al, 2, None), (lambda x, y, z_: y > .9, 3, None), (lambda x, y, z_: (x < 5.0), 1, None), (lambda x, y, z_: np.hypot(x - 6.2, y - .9) < .7, 0, None), (lambda x, y, z_: y < -3.2, 1, None)))], H, up_, 20))
    dn_ = HR @ rz(-mo * .75); p.append(([(lock([(3.0, -1.7, 0), (6.4, -2.2, 0), (8.6, -2.8, 0)], 1.5, .4), 'bk', ink((al, 1, None))), *([(ell((4.6, -1.0, 0), (2.4, .8, 1.2)), 'el', ink((al, 2, None)))] if mo > .3 else [])], H, dn_, 18))
    p[h0:] = grow(p[h0:], K)
    if P['gd']: p = [([(lambda q, f=x[0], R=R, c=c: np.maximum(f(q), -(c + q @ R.T)[:, 1]), *x[1:]) for x in S_], c, R, r) for S_, c, R, r in p]
    return p
def render(P):
    im, pt = L.down(*L.march(build(P))); B, o, at, H, HR = rig(P)
    if (HR @ V(0, 0, 1))[2] > .1:
        e = H + HR @ (V(3.0, 1.5, 4.2) * 1.22)
        stamp(im, pt, {6, 7, 8, 9}, e, [(0, 0, '#ffffff'), (1, 0, '#ffe46a'), (-1, 0, '#f0c050'), (-1, 1, '#0b0e1e'), (0, 1, '#0b0e1e'), (1, -1, '#0b0e1e'), (2, 0, '#0b0e1e'), (-2, 1, '#0b0e1e'), (0, -1, '#0b0e1e')] if P['ey'] else [(-1, 0, '#0b0e1e'), (0, 0, '#0b0e1e'), (1, 0, '#0b0e1e')], True)
    return im
def tip(P): B, o, at, H, HR = rig(P); return H + HR @ (V(10, -2, 0) * 1.22)
def frames():
    A, beat = {}, {}; w = lambda i, n=8, o=0.: sin((i / n + o) * TAU)
    def q(**k):
        if 'a1' in k: k['l1'] = k['r1'] = k.pop('a1')
        if 'a2' in k: k['l2'] = k['r2'] = k.pop('a2')
        return {**BASE, **k}
    def go(k, pre, act):
        L_ = []; [L_.extend([f[0]] * f[1]) if isinstance(f, tuple) else L_.append(f) for f in act]; A[k] = [{**f, 't': f['t'] or i * .9} for i, f in enumerate([*pre, *L_])]; beat[k] = len(pre)
    # 날갯짓: 내려칠 때 몸이 솟고 · 손목이 반 박자 늦게 따라온다
    fl = lambda i, amp=1., **k: q(**{**dict(t=i / 8 * TAU, a1=.30 + .62 * amp * w(i, 8, .25), a2=.12 + .78 * amp * w(i, 8, .10), y=2.6 * amp * -w(i, 8, .12), tl=.05 * w(i, 8), lu=.1, fo=.10 - .10 * w(i, 8, .10), hd=(-.03 * w(i, 8), 0, 0)), **k})
    A['idle'] = [fl(i, .86) for i in range(8)]
    A['run'] = [fl(i, 1.0, ro=-.16, le=.20, tl=-.34 + .06 * w(i, 8), lu=.5, lg=-.6, hd=(.14, .1, 0)) for i in range(8)]
    UP = dict(a1=1.15, a2=1.15, y=2, lu=.3, tl=0.); DN = dict(a1=-.55, a2=-.95, y=5, lu=.1)
    # 직선 돌진: 날개를 높이 모았다 → 뒤로 접고 창처럼 꽂힌다
    G_ = lambda i: q(ro=-.95, yw=.10, le=.15, l1=.15, l2=-.55, r1=1.2, r2=1.75, fo=.85, wl=1.05, tl=-.05 + .06 * (-1) ** i, ts=.4, lu=.9, lg=-.8, cl=.8, hd=(.72, .10, 0), y=-2 + (i % 2), zap=1, t=i * 1.4, cr=-.4)
    co = q(a1=1.0, a2=.8, y=4, ro=.20, le=-.14, lu=.6, cl=.6, hd=(-.20, 0, .1), cr=.6); co2 = q(a1=1.25, a2=1.2, y=6, ro=.30, le=-.2, lu=.9, cl=.9, hd=(-.30, 0, .1), zap=1, fo=.2, cr=1)
    go('dash', [co, co2, co2], [G_(i) for i in range(4)]); A['glide'] = [G_(i) for i in range(4)]
    # 깃털 부채꼴: 오른 날개를 젖혔다 앞으로 쓸어 던진다
    go('fan', [q(ro=.10, yw=-.25, l1=.2, l2=0, r1=1.2, r2=1.7, y=1), q(ro=.18, yw=-.5, l1=.1, l2=-.3, r1=1.35, r2=2.1, y=2, zap=1, cr=.6)], [q(ro=-.12, yw=.35, l1=.7, l2=.8, r1=.0, r2=-.5, y=1, zap=1, wl=1.12), q(ro=-.16, yw=.45, l1=.8, l2=.9, r1=-.5, r2=-1.1, zap=1, wl=1.06), q(l1=.5, l2=.4, r1=-.2, r2=-.4)])
    # 회오리: 날개를 엇갈려 휘저어 감는다
    go('twister', [q(l1=1.1, l2=1.3, r1=-.3, r2=-.7, ro=-.14, yw=-.3), q(l1=-.3, l2=-.7, r1=1.1, r2=1.3, ro=.14, yw=.3)], [q(l1=1.2, l2=1.5, r1=-.4, r2=-.9, ro=-.2, yw=-.45, zap=1, y=3), q(l1=-.4, l2=-.9, r1=1.2, r2=1.5, ro=.2, yw=.45, zap=1, y=3), q()])
    # 돌풍: 날개를 등 뒤로 다 젖혔다 한꺼번에 앞으로
    go('gust', [q(a1=.9, a2=.9, wz=-.4, le=-.12, y=2, lu=.4), q(a1=1.1, a2=1.2, wz=-.75, le=-.26, y=4, lu=.7, hd=(-.1, 0, 0), cr=.7, zap=1), q(a1=1.1, a2=1.25, wz=-.8, le=-.28, y=4, lu=.7, hd=(-.1, 0, 0), cr=.7, zap=1)], [q(a1=.15, a2=-.2, wz=.65, le=.28, y=0, wl=1.2, zap=1, hd=(.05, 0, -.1), mo=.4), q(a1=-.35, a2=-.8, wz=.8, le=.32, y=-1, wl=1.12, hd=(.05, 0, -.1)), q(a1=.9, a2=.8, wz=-.4, le=-.05, y=2), q(a1=.05, a2=-.3, wz=.6, le=.22, wl=1.15), q()])
    # 덮치기: 웅크렸다 솟구치고(0~2) → 하늘에서 발톱부터 떨어져(3 · 4) → 내리찍는다(5 · 6)
    A['dive'] = [q(**{**DN, 'y': -8, 'lu': .8}, le=.22, hd=(-.1, 0, .3), cl=.4), q(a1=1.25, a2=1.45, y=0, le=-.3, hd=(.6, 0, -.2), wl=1.1, cr=.8, zap=1), q(a1=-.6, a2=-1.1, y=8, le=-.34, hd=(.7, 0, -.2), ts=.5, lu=.2, zap=1), q(a1=1.35, a2=1.5, y=0, fo=.55, le=-.18, hd=(-.5, 0, .3), lu=.4, lg=1.1, cl=-.4, ts=.6, zap=1, mo=.5), q(a1=1.4, a2=1.55, y=0, fo=.6, le=-.2, hd=(-.5, 0, .3), lu=.4, lg=1.1, cl=-.4, ts=.5, zap=1, mo=.5, t=1), q(gd=1, a1=-.05, a2=-.65, y=-14, le=.26, hd=(-.1, 0, 0), lu=.9, cl=.9, ts=1.5, zap=1, wl=1.05), q(gd=1, a1=.25, a2=-.35, y=-15, le=.2, hd=(-.1, 0, .1), lu=.8, cl=.8, ts=1.3)]
    # 박힘: 부리째 땅에 꽂혀 꽁지를 하늘로 들고 버둥댄다(0~5 되풀이) → 쑥 뽑혀 나온다(6 · 7)
    ST = lambda i, k: q(gd=1, ro=-2.05 + .10 * k, x=-5, y=-13 - 2 * (k < 0), l1=.75 + .55 * k, l2=.95 + .75 * k, r1=.55 - .5 * k, r2=.55 - .8 * k, lu=.9 + .5 * k, lg=.5 - .8 * k, cl=-.3 + .7 * (k > 0), tl=.25 * k, ts=1.3, hd=(.05 * k, 0, 0), ey=0, t=i * 1.1)
    A['stuck'] = [*[ST(i, k) for i, k in enumerate((-1, -.2, .8, 1, .1, -.8))], q(gd=1, ro=-.9, x=-3, y=-6, a1=1.3, a2=1.5, lu=1, cl=.5, hd=(.5, 0, -.2), mo=.8, ey=0, cr=1), q(ro=.35, y=2, a1=.9, a2=.6, le=-.2, lu=.8, hd=(.3, 0, 0), mo=.5, ey=0, cr=1)]
    # 내려앉기: 날개로 바람을 받아 멈추고(0 · 1) → 발을 딛고 접는다(2) → 접은 날개로 가슴이 오르내린다(3~6 되풀이)
    SIT = lambda i: q(gd=1, y=-17.5 + .9 * sin(i / 4 * TAU), a1=-.86 + .05 * sin(i / 4 * TAU), a2=-1.62, fo=.95, wl=.92, wz=.30, ts=.7, tl=.10, hd=(-.22 - .06 * sin(i / 4 * TAU), 0, .12), mo=.35 + .25 * (i % 2), cr=-.3, t=i * .5)
    A['rest'] = [q(a1=1.1, a2=.8, y=-5, le=-.34, lu=.2, lg=1.1, cl=-.4, ts=1.6, hd=(-.1, 0, .2), wl=1.1), q(gd=1, a1=1.15, a2=1.35, y=-13, le=-.12, lu=.3, lg=.6, ts=1.4, hd=(-.2, 0, .2)), q(gd=1, a1=.1, a2=-.9, y=-18, le=.16, fo=.5, lu=.5, ts=1.1, hd=(-.3, 0, .3)), *[SIT(i) for i in range(4)]]
    # 비틀: 날개를 땅에 늘어뜨리고 고개를 휘휘 돈다
    A['dazed'] = [q(gd=1, y=-20 + .6 * sin(i / 6 * TAU), ro=.10 * sin(i / 6 * TAU), le=.30, l1=-.28 + .06 * sin(i), l2=-.66, r1=-.34 - .06 * sin(i), r2=-.72, wz=.25, ts=1.4, tl=.2, lu=.9, cl=.5, hd=(-.45 + .30 * sin(i / 6 * TAU), .35 * cos(i / 6 * TAU), .25), mo=.5, ey=0, cr=-.8, t=i * .7) for i in range(6)]
    # 낚아채 오르기: 두 발에 움켜쥐고 크게 퍼덕인다(0~5 되풀이) → 놓는다(6)
    A['snatch'] = [*[q(t=i / 6 * TAU, a1=.35 + .85 * w(i, 6, .25), a2=.2 + 1.0 * w(i, 6, .10), y=4 - 2.6 * w(i, 6, .12), le=-.10, lu=-.1, lg=.2, cl=.9, hd=(-.5, 0, .4), zap=i % 2, wl=1.08, cr=.5) for i in range(6)], q(a1=1.1, a2=1.2, y=7, le=-.2, lu=.5, lg=.5, cl=-.5, hd=(-.4, 0, .3), mo=.8, zap=1, cr=1)]
    # 가로지르기: 몸을 앞으로 눕히고 두 날개를 끝까지 편다
    A['soar'] = [q(ro=-.62, yw=.12, le=.2, l1=.62 + .06 * w(i, 4), l2=.42 + .10 * w(i, 4, .1), r1=.62 + .06 * w(i, 4), r2=.30 + .10 * w(i, 4, .1), wl=1.24, y=-1 + (i % 2), tl=-.25, ts=.7, lu=1, lg=-.7, cl=.8, hd=(.46, .1, 0), zap=1, mo=.5, t=i * 1.3) for i in range(4)]
    # 천둥 울음: 부리를 하늘로 들어 벼락을 부르고(준비) → 맞은 번개를 땅으로 내지른다
    go('screech', [q(a1=-.2, a2=-.8, le=.16, hd=(-.25, 0, .3), y=-6, lu=.5), q(a1=.75, a2=1.0, le=-.16, hd=(.45, 0, -.3), mo=.3, y=1, cr=.6), q(a1=1.0, a2=1.4, le=-.26, hd=(.85, 0, -.2), mo=1, y=4, cr=1), q(a1=1.05, a2=1.45, le=-.28, hd=(.88, 0, -.2), mo=1, y=5, cr=1.2, zap=1)], [q(gd=1, a1=-.15, a2=-.6, y=-13, le=.40, hd=(-.05, .1, .1), mo=1, lu=.8, cl=.7, ts=1.5, zap=1, wl=1.18, cr=1.5), q(gd=1, a1=.05, a2=-.35, y=-12, le=.36, hd=(0, .1, .1), mo=.9, lu=.8, cl=.7, ts=1.5, zap=1, wl=1.12, cr=1.3), q(gd=1, a1=-.05, a2=-.5, y=-12, le=.38, hd=(-.03, .1, .1), mo=.95, lu=.8, cl=.7, ts=1.4, zap=1, wl=1.14, cr=1.4), q(a1=.5, a2=.4, y=-3, mo=.2)])
    # 융단 깃: 몸을 눕혀 방을 가로지르며 아래로 깃을 떨군다
    A['carpet'] = [q(ro=-.42, yw=.15, le=.3, l1=.55 + .10 * w(i, 6), l2=.75 + .16 * w(i, 6, .1), r1=.5 + .10 * w(i, 6), r2=.30 + .16 * w(i, 6, .1), y=3, tl=-.5, lu=1, cl=.9, hd=(.3, .1, .1), zap=i % 2, wl=1.08, t=i) for i in range(6)]
    # 나를 돌며 쏘기
    A['circle'] = [fl(i, 1.1, ro=-.10 + .06 * w(i, 8), yw=.2, zap=i % 2, lu=.6, hd=(0, .2, 0)) for i in range(8)]
    # 폭풍의 눈: 제자리에서 팽이처럼 돌다 활짝 편다
    A['eye'] = [q(**{**DN, 'y': -2}, zap=1), *[q(yw=i * TAU / 6, a1=.35, a2=.25, y=i, zap=i % 2, ts=1.4) for i in range(1, 7)], q(a1=.9, a2=1.0, y=8, le=-.24, hd=(.5, 0, -.2), mo=.9, zap=1, wl=1.2, cr=1), q(a1=.7, a2=.6, y=7, le=-.2, hd=(.4, 0, -.2), mo=.5, zap=1, wl=1.12, cr=1), q(a1=.5, a2=.3, y=3)]
    A['hit'] = [q(ro=.22, l1=.9, l2=1.3, r1=.1, r2=-.5, hd=(.4, -.3, 0), mo=.8, y=1, ey=0), q(a1=.4, a2=.1)]
    # 쓰러짐: 번개가 꺼지며 활개가 꺾이고 → 떨어져 → 날개를 덮고 엎드린다
    A['death'] = [q(ro=.25, l1=1.1, l2=1.6, r1=-.1, r2=-.8, hd=(.6, 0, 0), mo=1, y=3, zap=1, ey=0), q(ro=.05, a1=1.2, a2=1.5, hd=(-.3, 0, .3), y=-2, ey=0, lu=.5), q(gd=1, ro=-.1, a1=.7, a2=.2, hd=(-.5, 0, .4), y=-14, le=.4, ey=0, lu=1, cl=.8), q(gd=1, ro=-.16, l1=.15, l2=-.35, r1=.05, r2=-.4, hd=(-.8, 0, .5), y=-22, le=.7, ey=0, lu=1.2, cl=.9, ts=1.4), q(gd=1, ro=-.18, l1=.05, l2=-.30, r1=-.05, r2=-.3, hd=(-.95, 0, .5), y=-25, le=.85, ey=0, lu=1.2, cl=.9, ts=1.4, cr=-.5)]
    return A, beat
A, beat = frames()
if __name__ == '__main__': print(beat); main(render, A, 'stormBird3', 'u_stormBird3', tip=tip)
