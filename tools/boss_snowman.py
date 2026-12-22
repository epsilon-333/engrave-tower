"""35층 서리 눈사람 동작 (frostOgre · u_snowman3) — 2026-12-22 사용자가 고른 모습: 낡은 중절모 · 그늘진 얼굴에 푸른 눈 · 긴 남색 목도리 · 검은 나뭇가지 팔 · 눈덩이 셋을 쌓은 몸
  (얼음 뿔 · 이빨 · 단추는 「징그럽고 촌스럽다」고 했으니 넣지 않는다)
  python3 tools/boss_snowman.py [보기.png [줄,줄]]   (공용 틀 tools/boss3d.py)"""
from boss3d import *
setup(128, 112, 64, 96, {
    'snow': ['#4c5684', '#7f8cbc', '#b7c3e2', '#e3eaf8', '#ffffff'], 'navy': ['#12132c', '#1f2350', '#30387a', '#4a56a0', '#7080c4'],
    'dark': ['#08080f', '#12121e', '#1e1f30', '#30324a', '#4a4e6c'], 'wood': ['#17100f', '#2a1d1b', '#433029', '#5f473a', '#7d6250'],
}, outline=(14, 12, 26), yaw=0.62, pitch=0.16)
B0 = dict(p=(0, 0, 0), rot=(0, 0, 0), sq=1.0, hd=(0, 0, 0), hr=(0, 0, 0), hsq=1.0, tip=0.0, L=(-17, 11, 9), R=(27, 32, 10), fl=(-6, 0, 2), fr=(6, 0, 2), tail=0.0, eye=1, item=None, mouth=0, melt=0.0, w=1.0)
def pose(**k): return {**B0, **k}
def sn(r, h, k=0, *more):   # 눈 덩이: 거의 다 밝은 한 색 · 오른쪽 아래로 두 단
    d = lambda x, y, z: (x * .62 - z * .12) / r - y * .78 / h
    return ink((lambda x, y, z: x > -999, 3, None), (lambda x, y, z: d(x, y, z) > .22 + k, 2, None), (lambda x, y, z: d(x, y, z) > .68 + k, 1, None), *more)
BARK = ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z: np.sin(x * 1.7 + y * 2.1) > .55, 1, None), (lambda x, y, z: near(np.sin(x * 1.1 - y * 1.6 + 2), 1, .1), 3, None))
def many(S): return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)
def build(P):
    q = P['sq']; w = P['w'] / math.sqrt(max(q, .5)); hs = P['hsq']; R = euler(P['rot']); up = V(*P['p']); piv = V(0, 9, 0); T = lambda v: R @ (V(*v) - piv) + piv + up; parts = []
    h1, h2, h3 = 11.6 * q, 8.8 * (0.35 * hs + 0.65 * q), 7.8 * hs; y1 = h1 - .4; y2 = y1 + h1 * .72 + h2 * .62; y3 = y2 + h2 * .66 + h3 * .72; hd = V(*P['hd'])
    parts.append(([(ell((0, 0, 0), (14.4 * w, h1, 13 * w)), 'snow', sn(14.4, h1))], T((0, y1, 0)), R, 26))
    c2 = V(.8, y2, .8) + hd * .4; parts.append(([(ell((0, 0, 0), (10.6 * w, h2, 9.8 * w)), 'snow', sn(10.6, h2))], T(c2), R, 20))
    HR = R @ ry(-.16) @ euler(P['hr']); HP = T(V(1.6, y3, 2.6) + hd)
    parts.append(([(ell((0, 0, 0), (8.6, h3, 8.4)), 'snow', sn(8.6, h3, -.05, (lambda x, y, z: (y > -2.4 * hs) & (z > .5), 0, 'dark')))], HP, HR, 16))   # 챙 그늘에 묻힌 얼굴
    M = HR @ rx(.10 + P['tip'] * .10) @ rz(.12 + P['tip'] * .16); B = HP + HR @ V(0, 4.6 * hs + max(0, abs(P['tip']) - .5) * 1.6, -.6)
    parts.append(([(lambda p: np.maximum(np.hypot(p[:, 0], p[:, 2]) - 12.4, np.abs(p[:, 1]) - .9), 'dark', ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z: y > .5, 3, None))),
        (lambda p: np.maximum(np.hypot(p[:, 0], p[:, 2]) - (7 + p[:, 1] * .10), np.abs(p[:, 1] - 6) - 6.4), 'dark', ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z: x > 2.4, 1, None), (lambda x, y, z: near(x, -4, .9), 3, None), (lambda x, y, z: (y > .6) & (y < 3.6), 2, 'navy'), (lambda x, y, z: (y > .6) & (y < 3.6) & (x > 2.4), 1, 'navy'), (lambda x, y, z: (y > 12) & (np.hypot(x, z) < 6.6), 1, None)))], B, M, 24))
    # 목도리: 두른 띠 · 바람에 날리는 자락 둘
    ys = y2 + h2 * .74; SC = T(V(1.2, ys, 1.6) + hd * .7)
    parts.append(([(tor((0, 0, 0), 7.6, 3.1), 'navy', ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z: y < -.8, 1, None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 5 + y * .5), .95, .06), 1, None)))], SC, R @ euler([a * .4 for a in P['hr']]), 14))
    a = P['tail']; RT = R if P['rot'][0] < 1 else R @ rx(-.9); lie = max(.35, min(1, q * 1.3))
    for (y0, L_, dy, wd, ph) in ((0, 26, 5, 2.9, .4), (-2, 18, -3, 2.3, 2.0)):
        rows = []
        for i in range(8):
            t = i / 7; c = V(-6.5 - L_ * t, y0 + (dy * t + sin(t * 5 + ph + a) * 2.8 * t) * lie - (1 - lie) * 7 * t, -4 - L_ * .35 * t); W_ = wd * (.75 + .6 * t); e = i == 7
            rows.append([c + V(0, W_, 0), c + V(-3 * e, W_ * .35, 0), c + V(3 * e, 0, 0), c + V(-4 * e, -W_ * .5, 0), c + V(e, -W_, 0)])
        parts.append(([(cloth(rows, .7), 'navy', ink((lambda x, y, z: x > -999, 2, None), (lambda x, y, z, f=ph + a: np.sin(x * .42 - f) > .35, 1, None), (lambda x, y, z, f=ph + a: np.sin(x * .42 - f) < -.85, 3, None)))], SC, RT, 44))
    # 나뭇가지 팔: 어깨 → 꺾인 마디 → 손가락 셋 + 잔가지
    for sx, h in ((-1, P['L']), (1, P['R'])):
        if h[1] > 32 and P['rot'][0] < .8 and abs(h[0]) < 24: h = (sx * max(23, abs(h[0]) * 1.5), h[1] + 2, h[2] + 3)   # 치켜든 팔은 모자 옆으로 벌린다
        s0 = V(sx * 9.6 * w + .8, y2 + h2 * .2, 1.5); e, h = ik(s0, V(*h), 14.5, 15, V(sx * 1.0, -.7, -.3)); u = (h - e) / np.linalg.norm(h - e); fr = frame((0, 0, 0), u)
        F = [lock([h, h + fr @ V(x * .5, 2.6, z), h + fr @ V(x, 5.6 - abs(x) * .35, z + 1.6)], 1.15, .4) for x, z in ((-3.4, .3), (.3, 1.0), (3.6, .3))]
        parts.append(([(many([cap(s0, e, 1.9, 1.6), cap(e, h, 1.6, 1.25), lock([s0 + (e - s0) * .75, s0 + (e - s0) * .75 + V(sx * 1.5, 3.8, -.6)], .8, .35)] + F), 'wood', BARK)], T((0, 0, 0)), R, 66))
    it = P['item']
    for o in (it if isinstance(it, list) else [it] if it else []):
        r = o['r']; k = o.get('o', 0); at = o['at']; at = (math.copysign(25, at[0]) if at[0] else 0, 47 if at[0] else 66, at[2] + 3) if at[1] > 40 else at; parts.append(([(rock((0, 0, 0), (r, r, r), .74, 5, euler((k, 0, k * .4))), 'snow', sn(r, r))], T(at) if not o.get('world') else V(*o['at']), I3, r * 2 + 2))
    return parts, HP, HR, hs
def render(P):
    parts, HP, HR, hs = build(P); img, part = L.down(*L.march(parts)); e = P['eye']; f = HR @ V(0, 0, 1); v = L.VIEW @ f
    if e is not None and v[2] > .15:
        q = HP + HR @ V(0, .3 * hs, 8.2); W_, C, D, K = '#ffffff', '#6ad6ff', '#1f66b8', '#08080f'; X = lambda p: [(x - 1 if x < 0 else x + (1 if v[0] < .75 else 0), y, c) for x, y, c in p]
        d = {1: [(-2, 1, W_), (-3, 1, C), (-3, 0, C), (-4, 0, C), (-4, -1, D), (-2, 2, D), (1, 1, W_), (2, 1, C), (2, 0, C), (3, 0, C), (3, -1, D), (1, 2, D)],   # 안으로 기운 푸른 눈
             0: [(-4, 1, D), (-3, 1, C), (-2, 1, D), (1, 1, D), (2, 1, C), (3, 1, D)], 2: [(-4, 0, C), (-3, 1, C), (-4, 2, C), (3, 0, C), (2, 1, C), (3, 2, C)]}[e]
        d = X(d)
        if P['mouth'] == 1: d += [(-1, 4, K), (0, 4, K), (1, 4, K), (-1, 5, K), (0, 5, C), (1, 5, K)]
        stamp(img, part, {2}, q, d)
    return img
def frames():
    s = lambda i, n, p=0: sin((i / n + p) * TAU); A = {}
    A['idle'] = [pose(sq=1 + 0.035 * s(i, 6), hd=(0, 0.5 * s(i, 6, -.1), 0), tip=0.18 * s(i, 6, .3), tail=i / 6 * TAU, L=(-17, 11 + s(i, 6), 9), R=(27, 32 + 1.6 * s(i, 6, .1), 10)) for i in range(6)]
    run = []
    for i in range(8):   # 통통 튀며 온다: 눌렸다 → 떠올랐다 → 눌린다 (한 번은 왼쪽 · 한 번은 오른쪽으로 기운다)
        a = i / 8; h = abs(sin(a * TAU)); sd = 1 if a < 0.5 else -1; run.append(pose(p=(sd * h * 1.2, h * 5.0, 0), rot=(0.10 + 0.05 * h, 0, -0.09 * sd * h), sq=0.88 + 0.17 * h, hd=(0, 0, 0.6), hr=(0, 0, 0.05 * sd * h), tip=0.25 - 0.5 * h, tail=a * TAU * 2, L=(-17, 14 + 7 * (1 - h), 5 - 5 * sd * h), R=(26, 25 + 6 * (1 - h), 8 + 4 * sd * h)))
    A['run'] = run
    b = pose()
    # 던지기: 뒤에서 눈을 뭉쳐 → 한 발 들며 뒤로 젖히고 → 온몸으로 뿌린다
    A['throw'] = seq(pose(rot=(0, 0.3, 0), L=(-14, 11, 10), R=(-6, 12, 13), item=dict(at=(-10, 13, 14), r=3), hr=(0.25, 0, 0)), (pose(p=(0, 0, -2), rot=(-0.2, -0.75, 0.05), L=(-16, 21, 8), R=(17, 30, -10), item=dict(at=(18, 36, -11), r=6.2, o=1), fl=(-6, 5, 8), fr=(6, 0, -3), tip=-0.5, hr=(-0.05, 0.5, 0), sq=1.05), 1),
                     pose(p=(0, 0, 4), rot=(0.34, 0.85, 0), R=(6, 21, 24), L=(-15, 20, -8), fl=(-6, 0, 10), fr=(6, 2, -6), tip=0.9, tail=2, hr=(-0.1, -0.5, 0), sq=0.95, mouth=1), pose(p=(0, 0, 4), rot=(0.44, 0.95, 0), R=(2, 10, 23), L=(-15, 22, -9), fl=(-6, 0, 10), fr=(6, 3, -7), tip=0.5, tail=3, hr=(-0.2, -0.6, 0), sq=0.92), (b, 1))
    # 눈덩이 셋: 두 손을 머리 위로 → 한꺼번에 흩뿌린다
    it3 = lambda k, y: [dict(at=(x, y + (2 if x == 0 else 0), 2), r=3.6 * k + 0.6, o=x) for x in (-8, 0, 8)]
    A['fan'] = seq(pose(sq=0.88, L=(-10, 7, 12), R=(10, 7, 12), hr=(0.35, 0, 0), item=it3(0.3, 6)), (pose(sq=1.08, rot=(-0.24, 0, 0), L=(-11, 40, -2), R=(11, 40, -2), item=it3(1, 45), tip=-0.4, mouth=1, hr=(-0.1, 0, 0)), 1, 0.7),
                   pose(p=(0, 0, 5), sq=0.9, rot=(0.4, 0, 0), L=(-19, 20, 15), R=(19, 20, 15), tip=0.9, tail=2, mouth=1, hr=(-0.25, 0, 0)), pose(p=(0, 0, 5), sq=0.86, rot=(0.45, 0, 0), L=(-20, 12, 12), R=(20, 12, 12), tip=0.4, tail=3, hr=(-0.2, 0, 0)), (b, 1))
    # 배치기: 두 팔을 뒤로 젖히고 배를 뺐다가 → 배를 내밀며 부딪힌다
    A['butt'] = seq(pose(p=(0, 0, -3), rot=(0.25, 0, 0), sq=0.94, L=(-16, 18, -6), R=(16, 18, -6), hr=(-0.1, 0, 0)), (pose(p=(0, 0, -7), rot=(0.42, 0, 0), sq=0.88, L=(-17, 24, -10), R=(17, 24, -10), hr=(-0.3, 0, 0), tip=0.4, fl=(-6, 0, -2), fr=(6, 0, 5)), 1),
                    pose(p=(0, 3, 8), rot=(-0.48, 0, 0), sq=0.98, w=1.14, L=(-19, 23, -8), R=(19, 23, -8), fl=(-7, 2, 12), fr=(7, 1, 1), tip=-1.0, tail=2, mouth=1, hr=(0.35, 0, 0)), pose(p=(0, 1, 9), rot=(-0.38, 0, 0), sq=0.88, w=1.16, L=(-19, 20, -8), R=(19, 20, -8), fl=(-7, 0, 12), fr=(7, 0, 4), tip=-0.6, tail=3, hr=(0.3, 0, 0)), (b, 1))
    # 눈 내려찍기: 웅크렸다 → 뛰어올라 두 주먹을 치켜들고 → 엉덩방아처럼 납작
    A['slam'] = seq(pose(sq=0.72, L=(-15, 7, 8), R=(15, 7, 8), hr=(0.25, 0, 0)), pose(p=(0, 8, 0), sq=1.18, L=(-12, 42, 2), R=(12, 42, 2), fl=(-5, 5, 2), fr=(5, 7, 0), tip=0.3, tail=1, mouth=1), pose(p=(0, 13, 0), sq=1.08, rot=(-0.16, 0, 0), L=(-10, 42, -4), R=(10, 42, -4), fl=(-7, 12, 5), fr=(7, 14, 3), tip=-0.3, tail=2, mouth=1),
                    pose(p=(0, -0.5, 1), sq=0.56, w=1.12, rot=(0.2, 0, 0), L=(-20, 5, 10), R=(20, 5, 10), fl=(-11, 0, 6), fr=(11, 0, 6), tip=0.9, tail=3, hsq=0.86), pose(p=(0, 0, 0), sq=0.66, w=1.06, rot=(0.1, 0, 0), L=(-19, 7, 9), R=(19, 7, 9), fl=(-9, 0, 5), fr=(9, 0, 5), tip=-0.4, tail=4), (b, 2, 0.7))
    # 눈 뿜기: 크게 들이마셔 볼이 빵빵 → 앞으로 숙여 내뿜는다
    A['breath'] = seq(pose(rot=(-0.12, 0, 0), sq=1.04, hsq=1.06, mouth=1), (pose(rot=(-0.3, 0, 0), sq=1.14, w=1.08, hsq=1.1, L=(-17, 21, -5), R=(17, 21, -5), mouth=2, tip=-0.5, hr=(-0.1, 0, 0), eye=0), 1),
                      pose(p=(0, 0, 4), rot=(0.4, 0, 0), sq=0.92, hsq=0.94, hd=(0, 0, 2), hr=(-0.42, 0, 0), L=(-16, 14, -7), R=(16, 14, -7), mouth=1, tip=-0.9, tail=2), pose(p=(0, 0, 4), rot=(0.43, 0.06, 0), sq=0.88, hsq=0.92, hd=(0, 0, 2.4), hr=(-0.46, 0, 0), L=(-16, 13, -8), R=(16, 13, -8), mouth=1, tip=-1.1, tail=3), pose(p=(0, 0, 3), rot=(0.36, -0.04, 0), sq=0.84, hsq=0.92, hd=(0, 0, 2), hr=(-0.4, 0, 0), L=(-16, 12, -6), R=(16, 12, -6), mouth=1, tip=-0.7, tail=4), (b, 1))
    # 눈덩이 굴리기: 쪼그려 앞에서 뭉치며 굴려 키우고 → 두 손으로 확 민다
    A['roll'] = seq(pose(p=(0, 0, -2), sq=0.8, rot=(0.3, 0, 0), L=(-7, 6, 15), R=(7, 7, 15), item=dict(at=(0, 4, 17), r=3, world=1), hr=(0.1, 0, 0)), pose(p=(0, 0, -3), sq=0.84, rot=(0.3, 0.15, 0), L=(-7, 11, 14), R=(7, 6, 15), item=dict(at=(0, 5.5, 19), r=4.6, o=1, world=1), tip=0.3), pose(p=(0, 0, -5), sq=0.86, rot=(0.26, -0.15, 0), L=(-7, 7, 15), R=(7, 12, 14), item=dict(at=(0, 7, 19), r=6.4, o=2, world=1), tip=-0.3),
                    pose(p=(0, 1, 5), sq=1.0, rot=(0.42, 0, 0), L=(-7, 17, 21), R=(7, 17, 21), fl=(-6, 0, 9), fr=(6, 3, -8), tip=-0.8, tail=2, mouth=1, hr=(-0.2, 0, 0)), pose(p=(0, 0, 5), sq=0.94, rot=(0.38, 0, 0), L=(-7, 15, 21), R=(7, 15, 21), fl=(-6, 0, 9), fr=(6, 1, -7), tip=0.3, tail=3, hr=(-0.2, 0, 0)), (b, 1))
    # 미니 눈골렘: 발밑의 눈을 퍼 올려 → 두 팔 벌려 외친다
    A['adds'] = seq(pose(sq=0.7, rot=(0.24, 0, 0), L=(-13, 3, 14), R=(13, 3, 14), hr=(0.3, 0, 0)), pose(sq=0.74, rot=(0.24, 0, 0.1), L=(-13, 7, 14), R=(13, 2, 14), hr=(0.3, 0, 0), item=it3(0.5, 4)), (pose(p=(0, 2, 0), sq=1.16, rot=(-0.22, 0, 0), L=(-21, 36, 2), R=(21, 36, 2), mouth=1, tip=-0.5, tail=2, item=it3(0.9, 47)), 1),
                    pose(p=(0, 0, 0), sq=1.02, rot=(-0.1, 0, 0), L=(-23, 25, 4), R=(23, 25, 4), mouth=1, tip=0.5, tail=3), (b, 1))
    # 배 미끄러지기: 뒷걸음 → 몸을 던져 배로 미끄러진다 (끝까지 엎드린 채)
    dv = lambda k, **z: pose(p=(0, -1 + k, 3), rot=(1.42, 0, 0.05 * k), sq=0.96, w=1.0, L=(-23, 30, 2), R=(21, 34, 2), fl=(-6, 8 + k, -16), fr=(6, 8 - k, -16), hr=(-1.05, 0, 0), hd=(0, 0, 4), tip=-0.9 - 0.2 * k, mouth=1, **z)
    A['slide'] = seq(pose(p=(0, 0, -4), sq=0.84, rot=(-0.1, 0, 0), L=(-15, 14, -9), R=(15, 14, -9), fl=(-6, 0, 3), fr=(6, 0, -6)), (pose(p=(0, 0, -7), sq=0.78, rot=(0.1, 0, 0), L=(-15, 12, -12), R=(15, 12, -12), fl=(-6, 0, 3), fr=(6, 0, -9), tip=0.4, eye=1), 1), pose(p=(0, 9, 0), rot=(0.9, 0, 0), sq=1.05, L=(-13, 38, 6), R=(13, 38, 6), fl=(-6, 7, -9), fr=(6, 5, -12), hr=(-0.6, 0, 0), tip=-0.8, mouth=1, tail=1),
                     dv(0, tail=2), dv(1, tail=3.6), dv(0, tail=5.2), dv(-0.6, tail=6.8), (b, 1))
    # 하늘에서 눈덩이: 두 팔을 번갈아 휘저어 눈을 하늘로 퍼 던진다
    A['rain'] = seq(pose(sq=0.8, rot=(0.2, 0, 0), L=(-13, 4, 13), R=(13, 4, 13), hr=(0.2, 0, 0)), (pose(p=(0, 3, 0), sq=1.14, rot=(-0.3, 0, 0.12), L=(-15, 40, 0), R=(14, 20, 8), item=dict(at=(-14, 47, 2), r=4), hr=(-0.35, 0, 0), mouth=1, tip=-0.5, tail=1, fl=(-6, 1, 2), fr=(6, 2, 2)), 1), pose(p=(0, 3, 0), sq=1.12, rot=(-0.3, 0, -0.12), L=(-15, 22, 8), R=(14, 40, 0), item=dict(at=(13, 47, 2), r=4), hr=(-0.35, 0, 0), mouth=1, tip=-0.5, tail=2.5, fl=(-6, 2, 2), fr=(6, 1, 2)),
                    pose(sq=1.05, rot=(-0.24, 0, 0), L=(-20, 34, 4), R=(20, 34, 4), hr=(-0.3, 0, 0), mouth=1, tip=0.4, tail=4), (b, 1))
    A['hit'] = [pose(p=(0, 0, -2), rot=(-0.26, 0.1, 0.1), L=(-19, 22, 6), R=(18, 26, 4), hr=(-0.2, 0, 0.15), eye=2, tip=0.7), pose(p=(0.6, 0, -2), rot=(-0.2, 0.1, -0.06), L=(-19, 19, 6), R=(18, 22, 4), hr=(-0.1, 0, -0.18), eye=2, tip=-0.6, tail=1), pose(p=(0, 0, -1), rot=(-0.16, 0, 0.08), L=(-18, 15, 6), R=(18, 17, 5), hr=(0, 0, 0.2), eye=2, tip=0.6, tail=2), pose(p=(-0.6, 0, -1), rot=(-0.2, 0, -0.08), L=(-19, 18, 6), R=(18, 20, 4), hr=(-0.1, 0, -0.16), eye=2, tip=-0.5, tail=3)]
    # 쓰러짐: 비틀 → 주저앉아 → 녹아내린다 (목도리와 장갑이 남는다)
    A['death'] = seq(pose(p=(0, 0, -2), rot=(-0.3, 0, 0.14), L=(-19, 26, 5), R=(18, 30, 3), eye=2, mouth=1, tip=0.8), pose(rot=(0.1, 0, -0.1), sq=0.86, L=(-17, 10, 8), R=(17, 9, 8), eye=2, hr=(0.25, 0, -0.15), tip=-0.6, tail=1), pose(p=(0, -1, 0), sq=0.62, w=1.12, L=(-20, 6, 8), R=(20, 5, 8), eye=0, hr=(0.3, 0, 0.25), hsq=0.86, tip=0.9, tail=2, fl=(-10, 0, 7), fr=(11, 0, 6)),
                     pose(p=(0, -2, 0), sq=0.42, w=1.0, L=(-21, 4, 7), R=(21, 3, 8), eye=0, hr=(0.4, 0, 0.4), hsq=0.66, tip=1.3, tail=2.4, fl=(-13, 0, 8), fr=(14, 0, 6)), pose(p=(0, -2.5, 0), sq=0.28, w=0.9, L=(-22, 3, 7), R=(22, 2, 8), eye=0, hr=(0.4, 0, 0.5), hsq=0.42, tip=1.6, tail=2.6, fl=(-14, 0, 9), fr=(15, 0, 6)), pose(p=(0, -3, 0), sq=0.2, w=0.78, L=(-22, 2, 7), R=(22, 1.6, 8), eye=None, hr=(0.4, 0, 0.5), hsq=0.26, tip=1.8, tail=2.7, fl=(-14, -0.4, 9), fr=(15, -0.4, 6)))
    return A
if __name__ == '__main__': main(render, frames(), 'snowman3', 'u_snowman3')
