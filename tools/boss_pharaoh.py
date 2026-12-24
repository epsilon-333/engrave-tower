"""90층 파라오 동작 (starReader · u_pharaoh3 · 2026-12-22): 기본 모습은 tools/boss_deep.py 90 (사용자 확정) 그대로 · 두 손에 갈고리와 도리깨를 쥐었다
2026-12-24 기술마다 윤곽이 다른 준비 자세 · 왕좌에 앉아 쉬는 자세(rest) · 등장(roar) · 도리깨 끝 · 왼손 · 가면 · 오른손 자리(pts)
땅에 닿지 않고 떠 있다 · 금날개(wa 들기 · wo 펼침 · wz 앞으로)가 몸짓을 따라 접히고 펼쳐진다 · 3단계에는 금 가면이 벌어진다(mo).   python3 tools/boss_pharaoh.py [보기.png [줄,줄]]"""
from boss_deep import *
from boss_puff import Poser
def SET(): setup(170, 150, 85, 122, {'gd': ['#40200e', '#80481a', '#c08028', '#f0bc48', '#fff0a0'], 'bu': ['#0c1238', '#162a68', '#24509c', '#4488c8', '#90d0ec'], 'wr': ['#2e2632', '#5c4c4c', '#90806a', '#c4b28c', '#ece0b8'], 'dk': ['#07060e', '#121020', '#221c30', '#382e44', '#564860'], 'rd': ['#3c0c1c', '#701c28', '#b03830', '#e06c44', '#f8b070'], 'gl': ['#0c6c60', '#28d49c', '#a8ffd8', '#ffffff', '#ffffff']}, outline=(12, 7, 16), yaw=.24, pitch=.10, rim=('gd', 'bu', 'wr'), z=.92)
SET()
D = dict(hip=26, hw=4, sh=(10.8, 16.0), neck=19.4, arm=(9.4, 9.8), leg=(10, 10), ank=2)
X_ = dict(hl=(-13.4, 3.4, 9.0), hr=(17.6, 6.4, 8.4), el=(-1.3, -.8, -.2), er=(1.3, -.8, -.2), ck=(.52, .9, 0), fk=(-.62, .72, .1))      # 갈고리는 곁에 세워 들고 도리깨는 비스듬히
OPEN = dict(el=(-1.2, -.7, -.3), er=(1.2, -.7, -.3))
M = Moves(D, {**X_, 'wa': 0., 'wo': 1., 'wz': 0., 'wl': 1., 'cp': -4.4, 'cz': 0., 'lg': 1., 'fs': 0., 'mo': 0., 'ey': 1, 'tp': 0}, lean=.04)
q = Poser(M, 4, X_)
def build(P):
    R = Rig(D, P); p = []; ph = P['ph']
    # 날개: 어깨 뒤에서 펴 내린 깃 세 겹 (파랑 → 금 → 청록 끝)
    for sx in (-1, 1):
        w = []
        for i in range(7):
            a = (1.02 - i * .27) * P['wo'] + P['wa'] + .04 * sin(ph + i * .7); L_ = (25 - abs(i - 2) * 1.5) * P['wl']; d = V(sx * cos(a), sin(a), 0); n = V(-d[1], d[0], 0) * sx; b = V(sx * 5.5, 12.0 - i * .7, -5.6 - i * .28); d = ry(-sx * P['wz']) @ d
            F = loft([(*b, 2.6, .8), (*(b + d * L_ * .45), 3.2, .8), (*(b + d * L_ * .82 - n * .8), 2.7, .7), (*(b + d * L_ - n * 2.2), .7, .4)], 12)
            w.append((F, 'gd', lm(F, (lambda t, v, x, y, z: t < .80, '-1', 'bu'), (lambda t, v, x, y, z: near(t, .50, .04), 1, 'gd'), (lambda t, v, x, y, z: t < .46, 0, 'bu'), (lambda t, v, x, y, z: near(v, .1, .22) & (t > .5) & (t < .78), 2, 'bu'), (lambda t, v, x, y, z, sx=sx: v * sx < -.55, '-2', None))))
        p.append((w, R.T(O0), R.B, 44))
    # 관처럼 좁아지는 아랫몸: 금 앞치마 · 붕대 · 해진 자락
    for q, (x, z, L_) in enumerate(((-4.6, 0, 27), (4.4, 1, 24), (0, 2.6, 30), (-7.0, -2, 19), (7.2, -2, 20))): p.append(([(lock([(x * .8, 0, z), (x * 1.0, -L_ * .4, z - .6), (x * .7 + P['cp'] * .5 + 1.2 * sin(ph + q), -L_ * .76, z - 3 + P['cz'] * .5), (x * .5 + P['cp'] + 2.4 * sin(ph + q * .8 - .8), -L_ * P['lg'], z - 6 + P['cz'])], 5.2 if q < 3 else 3.6, .5), 'wr', ink((lambda x_, y, z_, q=q: np.sin(y * 1.45 + x_ * .6 + q) > .52, '-2', None)))], R.T(O0), R.G, 40))
    p.append(([(skirt(13, 7.0, 9.6, (0, 0), 0, 4, .4, .82), 'gd', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 13) > .25, '-1', None), (lambda x, y, z: y < -10.8, 2, 'bu'))), (box((0, -8, 7.6), (3.3, 9.4, 1.0), .5), 'bu', ink((lambda x, y, z: np.abs(x) > 2.4, 3, 'gd'), (lambda x, y, z: (np.sin(y * 1.5) > .5) & (np.abs(x) < 2.4), 2, 'gd'), (lambda x, y, z: y < -16, 2, 'gd'))), (tor((0, .4, 0), 7.0, 1.9), 'gd'), (ell((0, .4, 7.6), (3.0, 2.6, 1.6)), 'gl', ink((lambda x, y, z: z > -9, 0, None), (lambda x, y, z: y > .8, 1, None)))], R.T((0, 1, 0)), R.G, 24))
    p.append(([(ell((0, 9.6, 0), (9.4, 8.6, 6.2)), 'wr', ink((lambda x, y, z: np.sin(y * 1.5 + x * .5) > .4, '-2', None)))], R.T(O0), R.B, 20))
    p.append(([(lambda q: np.maximum((np.hypot(q[:, 0] / 1.22, q[:, 2]) - (5.4 + np.clip(19.4 - q[:, 1], 0, 9) * .98)) * .6, np.maximum(q[:, 1] - 19.4, 12.6 - q[:, 1] + .10 * np.abs(q[:, 0]))), 'gd', ink((lambda x, y, z: near(y + .12 * np.abs(x), 17.8, .55), 2, 'bu'), (lambda x, y, z: near(y + .12 * np.abs(x), 15.8, .6), 1, 'gd'), (lambda x, y, z: near(y + .12 * np.abs(x), 14.4, .3), 0, None), (lambda x, y, z: (y + .12 * np.abs(x) < 14.0) & (np.sin(np.arctan2(x, z) * 16) > .3), 1, 'gd')))], R.T(O0), R.B, 26))
    # 팔 엇갈림 + 갈고리 · 도리깨
    for k, sx in (('r', 1), ('l', -1)):
        s_, e, h = R.arm[k]; Fu, Ff = frame(s_, e, R.front), frame(e, h, R.front); l1, l2 = np.linalg.norm(e - s_), np.linalg.norm(h - e); bn = ink((lambda x, y, z: np.sin(y * 1.7 + x) > .45, '-2', None))
        p.append(([(cap((0, 0, 0), (0, l1, 0), 3.8, 3.2), 'wr', bn), (ell((0, 1.4, 0), (5.0, 4.2, 4.8)), 'gd', ink((lambda x, y, z: near(y, 3.6, .7), 2, 'bu')))], s_, Fu, 16)); p.append(([(cap((0, 0, 0), (0, l2, 0), 3.2, 2.7), 'wr', bn), (cap((0, l2 * .45, 0), (0, l2 * .82, 0), 3.6, 3.3), 'gd', ink((lambda x, y, z, l2=l2: near(y, l2 * .62, .7), 2, 'bu')))], e, Ff, 16)); p.append(([(ell((0, 1.6, 0), (2.9, 3.0, 2.9)), 'dk', ink((lambda x, y, z: z < 90, '+1', None), (lambda x, y, z: near(np.sin(x * 2.4), 1, .2), 0, None)))], h, Ff, 7))
    # 갈고리(오른손) · 도리깨(왼손): 손에서 몸통 자리의 쪽으로
    for k, key in (('r', 'ck'), ('l', 'fk')):
        dv = P[key]
        if np.linalg.norm(dv) < .3: continue
        h = R.arm[k][2]; d = R.B @ V(*dv); d = d / np.linalg.norm(d); Q = frame(O0, d, L.VIEW.T @ V(0, 0, 1)); st = ink((lambda x, y, z: np.sin(y * 1.5) > .1, 1, 'bu'))
        if k == 'r': p.append(([(cap((0, -6, 0), (0, 13, 0), 1.35, 1.35), 'gd', st), (lock([(0, 12, 0), (0, 18, 0), (3.4, 21.4, 0), (7.4, 19.4, 0), (7.6, 15.6, 0)], 1.7, 1.2), 'gd', st)], h + V(0, 0, 2.4), Q, 26))
        else:
            sw = P['fs']; p.append(([(cap((0, -5, 0), (0, 13, 0), 1.35, 1.35), 'gd', st), (ell((0, 14, 0), (2, 1.6, 1.6)), 'gd')], h + V(0, 0, 2.4), Q, 22)); T_ = h + V(0, 0, 2.4) + Q @ V(0, 14, 0)
            for i in range(3):
                e = V((i - 1) * 3.2 + sw * 9, -11 + abs(sw) * 5, .6); p.append(([(lock([O0, e * .5 + V(sw * 1.6 + (i - 1) * .8, .6, 0), e], 1.1, 1.0), 'bu', ink((lambda x, y, z: np.sin(y * 2.2 + x) > .1, 3, 'gd'))), (cone(tuple(e * 1.2), tuple(e * .94), 1.9, 1.1), 'gd', ink((lambda x, y, z: z < 99, 3, None)))], T_, G0, 18))
    # 두건과 가면
    HR = R.HR; N = R.neck; h0 = len(p)
    nem = puffy([(0, 14.4), (5.2, 13.2), (7.4, 9.6), (9.6, 3), (13.0, -5.6), (7.0, -7.6), (4.4, -1.6), (-4.4, -1.6), (-7.0, -7.6), (-13.0, -5.6), (-9.6, 3), (-7.4, 9.6), (-5.2, 13.2)], 5.2, 5)
    p.append(([(nem, 'gd', ink((lambda x, y, z: np.sin((y + np.abs(x) * .42) * .98 + 1.2) > .52, 1, 'bu'), (lambda x, y, z: z < -2, 0, 'bu'), (lambda x, y, z: near(y + x * x * .045, 10.2, .9) & (np.abs(x) < 6) & (z > 0), 3, 'gd')))], N, HR, 26))
    ck = lambda x, y: x + .7 * np.sin(y * 1.9) - .24 * (y - 4)      # 가면이 깨진 금
    p.append(([(ell((0, 4.4, 3.4), (5.3, 6.4, 4.6)), 'gd', ink((lambda x, y, z: (z > 2) & near(y - .10 * np.abs(x), 5.0, 1.0) & (np.abs(x) > 1.0) & (np.abs(x) < 4.6), 0, 'dk'), (lambda x, y, z: (z > 2) & near(y, 7.2, .45) & (np.abs(x) > .8) & (np.abs(x) < 4.4), 1, 'bu'), (lambda x, y, z: (z > 2) & near(y, 1.2, .5) & (np.abs(x) < 1.7), 0, None), (lambda x, y, z: (ck(x, y) > 1.9 - P['mo'] * 7) & (y < 8.4) & (z > 0), 0, 'dk'), (lambda x, y, z: (ck(x, y) > 1.9 - P['mo'] * 7) & (np.hypot(x - .4, (y - 3.4) * .8) < P['mo'] * 3.6 - .4) & (z > 0), 1, 'gl'), (lambda x, y, z: (ck(x, y) > 1.9 - P['mo'] * 7) & (np.hypot(x - .4, (y - 3.4) * .8) < P['mo'] * 2.0 - .4) & (z > 0), 3, 'gl'), (lambda x, y, z: near(ck(x, y), 1.6 - P['mo'] * 7, .4) & (y < 8.4) & (z > 0), 4, 'gd'))), (box((0, 3.8, 7.0), (.9, 2.0, 1.0), .4), 'gd', ink((lambda x, y, z: z > -9, 3, None))), (lock([(0, -1.6, 6.4), (0, -5.0, 7.2), (0, -9.0, 8.6)], 1.25, 1.1), 'bu', ink((lambda x, y, z: np.sin(y * 1.5) > .5, 2, 'gd')))], N, HR, 18))
    p.append(([(lock([(0, 10.6, 5.0), (0, 13.4, 6.8), (0, 16.0, 5.6), (0, 18.0, 6.6), (0, 17.6, 8.4)], 1.0, 1.0), 'gd'), (ell((0, 15.8, 5.8), (2.0, 2.0, .9)), 'gd', ink((lambda x, y, z: near(x, 0, .6), 1, 'rd')))], N, HR, 26)); p[h0:] = grow(p[h0:], 1.24)
    return p, R
def crook(R, P): d = R.B @ V(*P['ck']); n = np.linalg.norm(d); return R.arm['r'][2] + (d / n * 20 if n > .3 else V(0, 0, 0))
def lash(R, P):      # 도리깨 끝: 자루 끝에서 늘어진 가운데 줄
    d = R.B @ V(*P['fk']); n = np.linalg.norm(d); h = R.arm['l'][2]
    if n < .3: return h
    sw = P['fs']; return h + V(0, 0, 2.4) + frame(O0, d / n, L.VIEW.T @ V(0, 0, 1)) @ V(0, 14, 0) + V(sw * 9, -11 + abs(sw) * 5, .6) * 1.2
mask = lambda R: R.neck + R.HR @ (V(0, 5, 8) * 1.24)
def tip(P): R = Rig(D, P); return (crook(R, P), lash(R, P), mask(R), R.arm['l'][2])[int(round(P.get('tp', 0)))]      # 기술마다 힘이 모이는 자리 (tp 0 갈고리 · 1 도리깨 · 2 가면 · 3 왼손)
def pts(P): R = Rig(D, P); return [lash(R, P), R.arm['l'][2], mask(R), R.arm['r'][2]]
def render(P):
    p, R = build(P); im, pt = L.down(*L.march(p)); N, HR, K = R.neck, R.HR, 1.24
    if (L.VIEW @ (HR @ V(0, 0, 1)))[2] > .25:
        a, b = ('#a8ffd8', '#28d49c') if P['ey'] else ('#80481a', '#40200e')
        stamp(im, pt, {0}, N + HR @ (V(-2.7, 5.0, 8) * K), [(0, 0, a), (-1, 0, b)], True)
        if P['mo'] < .3: stamp(im, pt, {0}, N + HR @ (V(3.0, 5.0, 8) * K), [(0, 0, '#ffffff'), (1, 0, a), (0, 1, b), (1, -1, b)] if P['ey'] else [(0, 0, '#0c6c60')], True)
    return im
def frames():      # 기술마다 윤곽이 다르다: 도리깨 = 한 팔을 높이 · 글자 = 갈고리로 머리 위에 긋기 · 오벨리스크 = 길고 좁게 · 피라미드 = 날개를 세모로 · 관 = 활짝 벌렸다 가슴에 엇갈려 닫기 · 미라 = 깊이 숙였다 떠받치기 · 저주 = 가리키기 · 눈 = 엇갈려 떠받들기 · 배 = 높이 솟기 · 날개 = 뒤로 젖히기
    n = 6; w = lambda i, o=0, n=6: sin((i / n + o) * TAU); go = q.go; O = lambda **k: q(**{**OPEN, **k}); KEEP = dict(hr=(17.6, 6.4, 8.4)); LEFT = dict(hl=(-13, 3.4, 9), fk=(-.62, .72, .1))
    M.A['idle'] = [q(y=1.6 * w(i), ph=i / n * TAU, wa=.05 * w(i, .2), head=(.02, -.04, 0)) for i in range(n)]
    M.A['run'] = [q(y=1.2 * w(i), lean=.20, ph=i / n * TAU, wa=-.10 + .08 * w(i), wo=.82, wz=-.35, cp=-13, cz=-5, head=(-.12, .1, 0)) for i in range(n)]
    # 도리깨: 왼팔을 끝까지 치켜들어 머리 위에서 한 번 돌리고 → 앞으로 내리찍는다
    H = O(tw=.35, hl=(-17, 33, 2), fk=(-.65, .75, .1), fs=-1.5, **KEEP, lean=-.12, y=4, wa=.3, head=(-.08, -.25, 0), tp=1); H2 = O(tw=.2, hl=(-13, 35, 4), fk=(.55, .85, .1), fs=1.7, **KEEP, lean=-.16, y=5, wa=.4, tp=1); E_ = O(tw=-.62, hl=(3, 6, 19), fk=(.9, -.3, .35), fs=1.3, hr=(20, 9, 2), lean=.42, y=-6, wa=-.4, cp=-11, head=(-.25, .35, 0), tp=1)
    go('flail', [(H, 1), H2, H], [E_, {**E_, 'fs': .3}, q(y=-1)])
    # 그림글자: 갈고리 끝을 붓 삼아 머리 위에 왼쪽부터 오른쪽으로 긋고 → 앞으로 뻗어 살려 보낸다
    def W_(u, ph): a = 2.62 - u * 2.1; return O(tw=-.3 + u * .55, hr=(9 + 17 * cos(a), 17 + 17 * sin(a), 9), ck=(cos(a) * .9, sin(a), .15), **LEFT, lean=-.04, y=3 + 2 * sin(u * pi), wa=.12, ph=ph, head=(-.22, .35 - u * .6, 0))
    E_ = O(tw=.42, hr=(17, 15, 17), ck=(.97, .12, .35), **LEFT, lean=.24, y=-1, wa=-.12, cp=-9, head=(-.1, -.2, 0))
    go('glyph', [(W_(-.12, 0), 1)], [W_(0, 1), W_(.33, 2), W_(.67, 3), W_(1, 4), E_, {**E_, 'ph': 2}, q()])
    # 오벨리스크: 두 지팡이를 머리 위로 나란히 · 날개를 접어 몸이 기둥처럼 길고 좁다 → 땅에 찧는다
    H = O(hr=(8, 35, 5), hl=(-8, 35, 5), ck=(.02, 1, 0), fk=(-.02, 1, 0), lean=-.03, y=9, wa=.42, wo=.3, wl=.95, head=(-.12, 0, 0), lg=1.2, cp=0); E_ = O(hr=(15, 2, 13), hl=(-15, 2, 13), ck=(.08, 1, .05), fk=(-.08, 1, .05), fs=1.1, lean=.34, y=-9, wa=-.05, wo=1.25, wl=1.1, lg=.7, head=(.1, 0, 0))
    go('obel', [(H, 1), H], [E_, {**E_, 'fs': -.6}, {**E_, 'fs': .2, 'y': -7}, q(y=-1)])
    # 피라미드: 한 손바닥을 하늘로 · 날개는 양쪽으로 비스듬히 내려 세모 → 손바닥으로 내리누른다
    H = O(hr=(17, 33, 4), ck=(0, 0, 0), hl=(-17, -2, 8), fk=(-.75, -.6, .2), tw=-.12, lean=-.08, y=6, wa=-.62, wo=.95, wl=1.18, head=(-.38, .1, .12)); E_ = O(hr=(13, -1, 17), ck=(0, 0, 0), hl=(-20, 11, 2), fk=(-.75, .6, .0), tw=.3, lean=.46, y=-9, wa=.42, wo=1.0, wl=1.05, head=(-.12, 0, 0), cp=-7)
    go('pyra', [(H, 1), H], [E_, {**E_, 'ph': 2, 'y': -8}, q(y=-1)])
    # 관 가두기: 두 팔 · 날개를 활짝 벌렸다 → 끌어당기고 → 가슴 위에 갈고리와 도리깨를 엇갈려 닫는다 (날개도 감싼다)
    H = O(hr=(29, 17, 4), hl=(-29, 17, 4), ck=(.05, 1, 0), fk=(-.05, 1, 0), lean=-.06, y=4, wa=.16, wo=1.32, wl=1.16, head=(-.1, 0, 0)); G1 = O(hr=(20, 14, 14), hl=(-20, 14, 14), ck=(.2, .95, .2), fk=(-.2, .95, .2), lean=.18, y=1, wa=.04, wo=1.2, wz=.35, head=(.05, 0, 0)); G2 = {**G1, 'hr': (17, 12, 12), 'hl': (-17, 12, 12), 'lean': .02, 'y': 2, 'ph': 2}; X = q(hr=(-6.4, 12.4, 9.4), hl=(6.4, 14.4, 8.8), el=(-1.3, -.8, .2), er=(1.3, -.8, .2), ck=(-.62, .8, 0), fk=(.62, .8, 0), lean=.04, y=-2, wa=-.42, wo=.55, wz=1.05, head=(.14, 0, 0))
    go('coffin', [(H, 1), H], [H, G1, G2, X, {**X, 'ph': 2}, q(y=-.5)])
    # 미라 부르기: 두 지팡이를 땅에 늘어뜨리고 깊이 숙였다가 → 두 손으로 천천히 떠받쳐 올린다
    H = O(hr=(14, -5, 12), hl=(-14, -5, 12), ck=(.45, -.85, .4), fk=(-.45, -.85, .4), fs=.2, lean=.52, y=-6, wa=-.8, wo=.7, head=(.3, 0, 0)); E_ = O(hr=(22, 15, 14), hl=(-22, 15, 14), ck=(.95, .3, .1), fk=(-.95, .3, .1), lean=-.12, y=5, wa=.1, wo=1.15, head=(-.28, 0, 0))
    go('mummy', [(H, 1), H], [(E_, 1), E_, {**E_, 'ph': 3, 'y': 6}])
    # 태양의 저주: 갈고리 끝으로 나를 가리킨다
    H = O(tw=-.4, hr=(15, 26, -2), ck=(.1, 1, -.1), **LEFT, lean=-.08, wa=.2, head=(0, .25, 0)); E_ = O(tw=.42, hr=(19, 15, 16), ck=(1, .02, .2), **LEFT, lean=.14, wa=-.05, wo=.85, head=(-.05, -.2, 0), cp=-8)
    go('curse', [(H, 1)], [E_, {**E_, 'ph': 2}, {**E_, 'ph': 4}])
    # 라의 눈: 두 지팡이를 머리 위에서 엇갈려 해를 떠받든다
    H = q(lean=.2, y=-3, head=(.35, 0, 0), wa=-.35, wo=.8); E_ = O(hr=(8, 33, 6), hl=(-8, 33, 6), ck=(-.62, .8, 0), fk=(.62, .8, 0), lean=-.18, y=6, wa=.12, wo=1.25, wl=1.12, head=(-.5, 0, 0))
    go('ray', [(H, 1), (E_, 1)], [E_, {**E_, 'ph': 2, 'y': 7}, {**E_, 'ph': 4, 'y': 5.4}])
    # 금날개: 날개를 머리 위까지 뒤로 다 젖혔다 → 앞으로 크게 친다
    H = q(lean=-.2, y=5, wa=.85, wo=.95, wz=-.75, wl=1.25, hr=(19, 2, 2), hl=(-19, 2, 2), ck=(.7, -.6, 0), fk=(-.7, -.6, 0), head=(-.16, 0, 0)); E_ = q(lean=.34, y=-3, wa=-.05, wo=1.0, wz=1.05, wl=1.3, hr=(17, 3, 0), hl=(-17, 3, 0), ck=(.8, -.4, -.4), fk=(-.8, -.4, -.4), head=(-.05, 0, 0), cz=-10)
    go('wing', [(H, 1), H], [E_, {**E_, 'wa': -.3, 'wz': .8}, q(y=-1, wa=.1)])
    # 태양의 배: 움츠렸다 → 하늘로 높이 솟으며 두 팔과 날개를 치켜든다
    H = q(lean=.34, y=-7, wa=-.7, wo=.6, head=(.4, 0, 0), lg=.8); E_ = O(hr=(17, 32, 3), hl=(-17, 32, 3), ck=(.45, .9, 0), fk=(-.45, .9, 0), lean=-.2, y=15, wa=.75, wo=1.1, wl=1.18, head=(-.5, 0, 0), lg=1.3)
    go('boat', [(H, 1), H], [(E_, 1), {**E_, 'ph': 2, 'y': 16}, {**E_, 'ph': 4, 'y': 14}])
    # 가면의 시선: 가면을 숙였다가 → 벌어지며 속에서 빛이 샌다
    H = q(lean=.36, y=-4, head=(.5, 0, 0), wa=-.5, wo=.7, tp=2); E_ = O(hr=(20, 5, 3), hl=(-20, 5, 3), ck=(.6, -.75, 0), fk=(-.6, -.75, 0), lean=.02, y=6, wa=.32, wo=1.25, wl=1.1, head=(-.12, 0, 0), mo=1, tp=2)
    go('gaze', [(H, 1), H], [{**E_, 'mo': .6}, E_, {**E_, 'ph': 2, 'y': 7}, {**E_, 'ph': 4, 'y': 5}, {**E_, 'mo': .4}])
    # 숨 고르기: 왕좌에 앉아 턱을 괸다 (왕좌는 fx_pharaoh.py thr · 발끝은 앞으로)
    M.A['rest'] = [q(hr=(9.0, 17.6, 10.4), er=(1.2, -1.0, .3), ck=(0, 0, 0), hl=(-17, 5, 8), el=(-1.2, -.4, -.5), fk=(-.25, .95, .1), lean=-.14 + .015 * w(i, .1, 4), y=-7 + .5 * w(i, 0, 4), z=2, wa=-.62, wo=.36, wz=-.5, wl=.72, cp=3, cz=13, lg=.62, head=(.16 + .02 * w(i, .1, 4), -.12, -.24), ph=i / 4 * TAU) for i in range(4)]
    # 등장 · 단계 전환: 가슴에 엇갈렸던 팔을 풀며 날개를 활짝 편다
    E_ = O(hr=(26, 22, 4), hl=(-26, 22, 4), ck=(.35, .95, 0), fk=(-.35, .95, 0), lean=-.18, y=9, wa=.34, wo=1.35, wl=1.22, head=(-.35, 0, 0), lg=1.15)
    M.A['roar'] = seq(X, {**X, 'y': 0, 'head': (.05, 0, 0)}, (G1, 1), (E_, 1), {**E_, 'ph': 2, 'y': 10}, {**E_, 'ph': 4, 'y': 8.6}, {**E_, 'ph': 4, 'y': 8.6}, {**E_, 'ph': 4, 'y': 8.6})
    # 빈틈: 떠 있던 몸이 내려앉고 날개가 처진다
    K_ = lambda **k: O(**{**dict(hr=(12, -3, 10), hl=(-10, 0, 11), ck=(.7, -.6, .3), fk=(-.5, -.8, .2), lean=.36, y=-14, wa=-.75, wo=.62, lg=.55, cp=-6, ey=0, head=(.45, 0, 0)), **k})
    M.A['dazed'] = [K_(y=-14 - .6 * w(i, 0, 4), ph=i / 4 * TAU, head=(.45 + .05 * w(i, 0, 4), 0, .04 * w(i, .2, 4))) for i in range(4)]
    M.A['hit'] = [q(lean=-.16, z=-2, y=1, wa=.3, head=(-.25, .2, .1), cp=5), q()]
    # 쓰러짐: 가면이 갈라지고 → 빛이 새고 → 날개가 접히며 내려앉아 → 모래로 무너진다
    M.A['death'] = [q(lean=-.2, y=3, wa=.4, head=(-.4, .1, .1), mo=.3, cp=5), O(hr=(19, 18, 3), hl=(-19, 18, 3), ck=(.8, .5, 0), fk=(-.8, .5, 0), lean=-.2, y=7, wa=.5, wo=1.25, mo=1, head=(-.5, 0, 0)), O(hr=(17, 10, 5), hl=(-17, 10, 5), ck=(0, 0, 0), fk=(0, 0, 0), lean=.0, y=-2, wa=-.2, wo=.9, mo=.8, head=(-.1, 0, 0), ey=0), K_(ck=(0, 0, 0), fk=(0, 0, 0), y=-13, lean=.12, mo=.5, head=(.1, 0, .06), ey=0, wa=-.6, wo=.6), K_(ck=(0, 0, 0), fk=(0, 0, 0), y=-17, lean=.26, lg=.4, wa=-.95, wo=.45, wl=.9, mo=.35, head=(.22, .05, .12), ey=0), K_(ck=(0, 0, 0), fk=(0, 0, 0), y=-19, lean=.34, lg=.3, wa=-1.1, wo=.32, wl=.8, mo=.3, head=(.3, .08, .2), ey=0)]
    return M.A
A = frames()
if __name__ == '__main__': print(M.beat); main(render, A, 'pharaoh3', 'u_pharaoh3', tip=tip, pts=pts)
