"""40층 얼음 여왕 동작 (climbWitch · u_iceQueen3 · 2026-12-22 사용자: 「딴 보스도 모션 입체로 하고 다시 하는 방식으로 다양하게」)
생김새는 사용자 시트(art/source/sheet_ice_queen.webp) 그대로: 얼음 결정 왕관 · 긴 흰 머리 · 남색 드레스에 흰 자락 · 가슴 보석.
뇌철 군주(tools/lodestorm.py)와 같은 방법: 조각마다 작은 3D 모양 → 재질마다 몇 색으로 끊어 1:1 도트.
  python3 tools/ice_queen.py [보기.png 줄,줄 배]   → public/assets/custom/iceQueen3.png · tools/sprites/iceQueen3.json
고친 그림 art/edit/u_iceQueen3.png 이 있으면 그것을 쓴다. 예전 그림(u_iceQueen)과 원본 시트는 건드리지 않는다."""
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import lodestorm as L
from lodestorm import rx, ry, rz, ell, box, cap, ink, near, L2
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, CX, FOOT = 92, 80, 48, 75
L.W, L.H, L.CX, L.FOOT, L.INK = W, H, CX, FOOT, (22, 16, 34)
rgb = L.rgb
PAL = {  # 사용자 그림의 색
    'hair': ['#6a6eac', '#a0a4dc', '#c8ccf4', '#e0e4fd', '#f4f5ff'],
    'skin': ['#a4aae0', '#c0c4f0', '#d8dcfc', '#e8ebff', '#f4f5ff'],
    'gown': ['#1a1e48', '#22285a', '#2e3468', '#3c4076', '#5a5c98'],
    'silk': ['#5a5c98', '#8488dc', '#a4aae0', '#d8dcfc', '#eef0ff'],
    'cape': ['#3c4076', '#5a5c98', '#7276b4', '#8488dc', '#a4aae0'],
    'ice':  ['#5a5c98', '#8488dc', '#a4c4f4', '#d8ecff', '#ffffff'],
}
PAL = {k: [rgb(c) for c in v] for k, v in PAL.items()}
L.PAL.clear(); L.PAL.update(PAL); L.MATS[:] = list(PAL) + ['glow', 'iron', 'dark', 'cop', 'red', 'blue', 'dead', 'hot']
for k in L.MATS[len(PAL):]: L.PAL[k] = PAL['ice']
VIEW = L.VIEW

def gem(c, r, h, h2=None):  # 길쭉한 결정: 위아래가 뾰족한 여섯모
    c = np.array(c, float); h2 = h if h2 is None else h2
    def f(p):
        q = p - c; hh = np.where(q[:, 1] > 0, h, h2); rad = np.maximum(np.abs(q[:, 0]), np.abs(q[:, 0]) * 0.5 + np.abs(q[:, 2]) * 0.866)
        return (rad / r + np.abs(q[:, 1]) / hh - 1) * r * 0.75
    return f
def skirt(yt, yb, rt, rb, n, rip, ph, dx=0.0, dz=0.0, hem=1.0, half=None, inner=0.0, pw=1.5):
    """치마 · 망토: 위에서 아래로 퍼지는 천 (주름 n · 끌리는 쪽 dx,dz · 단은 물결) · half면 등 쪽 반만"""
    def f(p):
        x, y, z = p.T; h = np.clip((y - yb) / (yt - yb), 0, 1); k = (1 - h)
        X, Z = x - dx * k ** 1.7, z - dz * k ** 1.7; th = np.arctan2(X, Z)
        R = (rt + (rb - rt) * k ** pw) * (1 + rip * k * np.sin(n * th + ph)); d = (L2(X, Z) - R)
        if inner: d = np.maximum(d, -(L2(X, Z) - R + inner))
        d = np.maximum(d, np.maximum(y - yt, yb + hem * np.sin(n * th * 0.5 + ph) - y))
        if half is not None: d = np.maximum(d, Z - half)
        return d * 0.6
    return f
def lock(pts, r0, r1):  # 머리 다발: 점을 따라 가늘어진다
    pts = [np.array(p, float) for p in pts]; n = len(pts) - 1; S = []
    for i in range(n): S.append(cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n))
    return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)

I3 = np.eye(3)
def pose(**k):
    P = dict(y=0.0, lean=0.0, roll=0.0, twist=0.0, neck=I3, hem=0.0, dx=0.0, dz=-2.0, ph=0.0, flare=0.0, wind=0.5, lift=0.0, hl=(-7.5, 12, 4), hr=(7.5, 12, 4), el=None, er=None, eye=1, item=None, cape=0.0, crown=None, low=0.0, glow=0, head=None)
    P.update(k); return P

def build(P):
    up = np.array([0, P['y'], 0.0]); lw = P['low']; waist, neck = 20.0 - lw, 27.0 - lw * 1.1
    B0 = ry(P['twist']) @ rz(P['roll'] * 0.3) @ rx(P['lean'] * 0.25)          # 치마는 조금만 · 허리 위만 숙인다 (치맛단이 땅에 묻히지 않게)
    B = ry(P['twist']) @ rz(P['roll']) @ rx(P['lean']); piv = np.array([0, waist, 0.0]); bu = up + B0 @ piv - B @ piv
    T = lambda q: B @ np.array(q, float) + bu
    ph, fl = P['ph'], P['flare']; parts = []
    # 드레스: 남색 · 앞에 흰 자락 두 줄
    n = 7
    strip = ink((lambda x, y, z: (y < waist - 1.5) & (np.sin(n * np.arctan2(x - P['dx'] * 0.6, z - P['dz'] * 0.6) + ph) > 0.62), 3, 'silk'),
                (lambda x, y, z: (np.sin(n * np.arctan2(x - P['dx'] * 0.6, z - P['dz'] * 0.6) + ph) < -0.55), 0, None))
    parts.append(([(skirt(waist, 0.6, 2.7, 10.0 + fl * 3 + lw * 0.45, n, 0.15, ph, P['dx'], P['dz'], 0.9), 'gown', strip)], up, B0, 34))
    # 몸통 · 보석
    parts.append(([(cap((0, waist - 0.5, 0), (0, neck - 2.6, 0.2), 2.5, 3.3), 'gown'), (cap((0, neck - 2, 0), (0, neck + 2, 0.3), 1.5), 'skin'), (gem((0, neck - 3.0, 3.2), 1.6, 2.4), 'ice'), (cap((-3.4, neck - 1.2, 0.2), (3.4, neck - 1.2, 0.2), 1.3), 'silk')], bu, B, 34))
    # 망토: 등 뒤로 퍼진 연보라 천
    parts.append(([(skirt(neck - 0.8, 0.9 + P['cape'] * 3, 4.0, 11.5 + fl * 4 + P['cape'] * 3, 5, 0.12, ph + 1.3, P['dx'] * 1.6, P['dz'] * 1.5 - 2, 2.4, half=-1.2, inner=1.4), 'cape', ink((lambda x, y, z: np.sin(5 * np.arctan2(x, z) + ph + 1.3) > 0.5, '+1', None), (lambda x, y, z: np.sin(5 * np.arctan2(x, z) + ph + 1.3) < -0.6, 0, None)))], bu, ry(P['twist']) @ rz(P['roll']) @ rx(P['lean'] * 0.35), 40))
    # 머리: 얼굴 · 앞머리 가르마
    hc = np.array([0, neck + 6.6, 0.8]); R = B @ ry(-0.22) @ rx(-0.10) @ P['neck']; HP = T(hc) if P['head'] is None else np.array(P['head'], float)   # 턱을 살짝 든다
    part = lambda x: 3.6 - np.abs(x - 1.0) * 0.95                            # 가르마에서 양옆으로 내려오는 앞머리 끝
    jaw = lambda p: np.maximum(ell((0, 0, 0), (5.7, 6.2, 5.6))(p), (np.abs(p[:, 0]) * 0.72 - p[:, 1] * 0.62 - 5.2) * 0.8)   # 갸름한 턱
    face = ink((lambda x, y, z: (z > 0.6) & (y < part(x)) & (np.abs(x - 0.2) < 4.7), 3, 'skin'), (lambda x, y, z: (z > 0.6) & near(y, part(x) + 0.1, 0.55) & (np.abs(x - 0.2) < 4.8), 0, 'hair'),
               (lambda x, y, z: (y > part(x) + 0.7) & near(np.sin(x * 1.3 + y * 0.4), 0.95, 0.12), 2, 'hair'))
    parts.append(([(jaw, 'hair', face)], HP, R, 10))
    # 왕관: 가운데가 높이 솟은 결정 · 양옆으로 작아진다
    G = lambda x, y, z, r, h, a: ((lambda p, g=gem((0, 0, 0), r, h, h * 0.5), M=rz(a), c=np.array([x, y, z], float): g((p - c) @ M)), 'ice', FAC)
    cr = [G(0, 7.6, 2.6, 1.9, 8.2, 0), G(-3.4, 6.6, 1.8, 1.5, 5.6, 0.16), G(3.4, 6.6, 1.8, 1.5, 5.6, -0.16), G(-5.4, 4.8, -0.8, 1.2, 4.0, 0.34), G(5.4, 4.8, -0.8, 1.2, 4.0, -0.34)]
    cr.append((lambda p: L2(L2(p[:, 0], p[:, 2] + 0.2) - 4.9, p[:, 1] - 4.2) - 0.8, 'ice'))
    if P['crown']: parts.append((cr, np.array(P['crown'][0], float) - rz(P['crown'][1]) @ np.array([0, 6, 0]), rz(P['crown'][1]), 18))
    else: parts.append((cr, HP, R, 18))
    # 머리카락: 뒤로 흐르는 네 다발 · 귀 앞 두 다발
    wv, lf = P['wind'], P['lift']; HR = ry(P['twist'] - 0.15)      # 머리카락은 바람을 따른다 (고개 숙임을 따라 돌지 않는다)
    def flow(x, y, z, ln, k, side):
        pts = [np.array([x, y, z], float)]
        for i in range(1, 7):
            t = i / 6; s = math.sin(ph + k + t * 4.6) * 2.4 * t; fall = ln * t * (1.0 - wv * 0.62) * (1 + 0.25 * t)
            pts.append(np.array([x * (1 + t * 0.3) - side * t * ln, max(y - fall + lf * ln * t * 1.5 + s * (0.4 + wv * 0.6), 2.0 - HP[1]), z - ln * t * (0.25 + wv * 0.75)]))
        return pts
    hair2 = ink((lambda x, y, z: near(np.sin(y * 0.55 + z * 0.4 + x * 0.8), 0.95, 0.1), 1, None))
    parts.append(([(lock(flow(-3.0, 1.4, -2.4, 25, 0.0, 0.22), 3.8, 0.8), 'hair', hair2), (lock(flow(-0.6, 0.0, -3.2, 28, 1.0, 0.12), 4.2, 0.7), 'hair', hair2), (lock(flow(2.2, 1.0, -3.0, 22, 1.8, 0.02), 3.4, 0.7), 'hair', hair2)], HP, HR, 42))
    parts.append(([(lock(flow(-3.6, 2.6, -1.8, 20, 2.9, 0.34), 2.3, 0.6), 'hair', hair2)], HP, HR, 42))
    parts.append(([(lock([(-5.0, 1.8, 1.4), (-5.5, -2.0, 1.8), (-4.9, -6.4 + lf * 2, 2.6 - wv), (-5.4, -10.5 + lf * 5, 3.0 - wv * 4)], 1.4, 0.6), 'hair')], HP, R, 16))
    # 팔: 넓은 소매 · 작은 손
    for sx, h in ((-1, P['hl']), (1, P['hr'])):
        if h is None: continue
        a = np.array([sx * 3.6, neck - 1.6, 0.2]); b = np.array(h, float) - [0, lw, 0]; v = b - a; ln = np.linalg.norm(v); v = v / ln; m = a + v * ln * 0.78
        el = np.array(P['el' if sx < 0 else 'er'], float) - [0, lw, 0] if P['el' if sx < 0 else 'er'] else (a + b) / 2 + np.array([sx * 1.4, -1.6, -1.0])
        sl = 0.25 if lw > 5 else 1.0; u = (b - el) / np.linalg.norm(b - el); wr = b - u * 1.6
        parts.append(([(cap(a, el, 1.45, 1.5), 'cape'), (cap(el, wr, 1.5, 1.9), 'cape'), (lock([wr, wr + np.array([sx * 0.4, -2.6, -0.8]) * sl, wr + np.array([sx * 0.8, -5.4, -1.6 - P['wind'] * 1.6]) * sl], 1.7, 0.7), 'cape', ink((lambda x, y, z: near(np.sin(x * 2 + z), 0.9, 0.2), 4, None)))], bu, B, 44))
        parts.append(([(cap(b - u * 0.6, b + u * 0.4, 1.3), 'skin'), (cap(b, b + u * 2.2, 0.95, 0.7), 'skin')], bu, B, 44))
    it = P['item']
    for it in (it if isinstance(it, list) else [it] if it else []):
        c = T(np.array(it['at'], float)); q = it.get('rot', I3)
        if it['k'] == 'lance': parts.append(([(gem((0, 0, 0), 1.7 * it['s'], 11 * it['s'], 6 * it['s']), 'ice', FAC)], c, B @ q, 14))
        if it['k'] == 'chunk': s = it['s']; parts.append(([(gem((0, 0, 0), 6.2 * s, 7.2 * s, 6.0 * s), 'ice', FAC), (gem((-3.4 * s, 0.6 * s, 1.5), 3.4 * s, 6.4 * s, 4 * s), 'ice', FAC), (gem((3.6 * s, -0.6 * s, 1), 3.2 * s, 6.8 * s, 3.4 * s), 'ice', FAC)], c, B @ q, 14))
        if it['k'] == 'star':
            s = it['s']; parts.append(([(gem((0, 0, 0), 1.3 * s, 5 * s), 'ice'), (lambda p, g=gem((0, 0, 0), 1.3 * s, 5 * s): g(p[:, [1, 0, 2]]), 'ice')], c, VIEW.T, 10))
        if it['k'] == 'wall':
            s = it['s']; parts.append(([(gem((x, h / 2 - 6, z), 2.3, h * s, 7), 'ice', FAC) for x, h, z in ((-7, 9, 0), (-2.6, 14, 1), (2.2, 11, 0.4), (6.8, 13, 0))], c, B @ q, 20))
    return parts, HP, R
FAC = ink((lambda x, y, z: (x > 0.25), 1, None), (lambda x, y, z: (x <= 0.25) & (x > -0.55), 4, None))  # 결정: 왼 면은 밝게 · 오른 면은 어둡게 · 모서리에 흰 줄

def render(P):
    parts, HP, R = build(P)
    img, part = L.down(*L.march(parts))
    if P['eye'] is not None:  # 도도한 눈: 바깥이 치켜 올라간 짙은 속눈썹 · 반쯤 내리깐 푸른 눈동자 · 작은 입 (점 눈은 인형 같다 · 2026-12-22 사용자)
        c = VIEW @ (HP + R @ np.array([0.7, -0.6, 5.6])); x, y = int(round(c[0] + CX - 0.5)), int(round(FOOT - c[1] - 0.5)); ink_, iris = (30, 30, 74), {1: (74, 98, 190), 2: (90, 214, 255), 0: None}[P['eye']]
        dots = [(-3, -1, ink_), (-2, 0, ink_), (-1, 0, ink_), (2, 0, ink_), (3, -1, ink_), (1, 4, (122, 118, 180))] if iris else [(-3, 0, ink_), (-2, 1, ink_), (-1, 1, ink_), (2, 1, ink_), (3, 0, ink_)]
        if iris: dots += [(-1, 1, iris), (2, 1, iris)] + ([(-2, 1, iris)] if P['eye'] == 2 else [])
        for dx, dy, col in dots:
            if 0 <= y + dy < H and 0 <= x + dx < W and part[y + dy, x + dx] == 3: img[y + dy, x + dx] = (*col, 255)
    return img

def frames():
    s = lambda i, n, p=0: math.sin((i / n + p) * math.tau); A = {}; T = math.tau; n = 6
    # 도도하게: 몸은 꼿꼿이 · 턱은 들고 · 손짓 하나로 부린다 (두 팔을 허둥대지 않는다)
    hip = dict(hl=(-4.6, 19.5, 3.4), el=(-9.0, 21.5, -0.6))                       # 한 손은 허리에
    A['idle'] = [pose(y=0.4 * s(i, n), ph=i / n * T, wind=0.22 + 0.05 * s(i, n), hr=(8.2, 25.5 + 0.4 * s(i, n), 6.5), er=(6.4, 20.4, 1.5), item=dict(k='star', at=(8.6, 30.5 + 0.8 * s(i, n, .2), 7), s=0.62), dz=-3, **hip) for i in range(n)]
    A['run'] = [pose(y=1.6 + 0.6 * s(i, n), lean=0.10, roll=0.05 * s(i, n), ph=i / n * T, wind=0.8, dz=-7.5, dx=0.8 * s(i, n), hl=(-13.4, 20 + 1.2 * s(i, n, .1), -5), el=(-8.6, 21.4, -2.4), hr=(12.4, 18.4 - 1.2 * s(i, n, .1), 5), er=(8.2, 19.8, 1.6), cape=0.5, neck=rx(-0.06)) for i in range(n)]   # 스케이트 타듯 미끄러진다: 한 팔은 뒤로 흘리고 한 팔은 앞으로
    # 얼음벽 밀치기: 손등을 어깨까지 가져갔다가 → 귀찮다는 듯 바깥으로 뿌린다
    A['wall'] = [pose(twist=0.1, hr=(1.5, 25, 6), er=(6.5, 21.5, 4), ph=0.4, wind=0.25, **hip), pose(twist=0.22, lean=-0.06, hr=(-3.4, 28, 5.6), er=(4.5, 23, 6), ph=0.8, wind=0.2, flare=0.2, eye=2, **hip),
                 pose(twist=-0.12, lean=0.04, hr=(14.5, 26.5, 9), er=(9.5, 24, 5), ph=1.7, wind=0.85, dz=-6, flare=0.7, cape=1.2, eye=2, **hip), pose(twist=-0.1, hr=(15, 24.5, 7.5), er=(9.6, 23, 4), ph=2.6, wind=0.7, dz=-5, flare=0.4, cape=0.6, **hip), pose(hr=(11, 21, 7), ph=3.3, wind=0.4, **hip)]
    # 얼음 가시: 손바닥을 아래로 내렸다가 → 손끝으로 천천히 들어 올린다 (땅에서 가시가 솟는다)
    A['spikes'] = [pose(hr=(10, 19, 7), ph=0.3, **hip), pose(lean=0.07, hr=(10.5, 13, 9), er=(7, 18, 3), ph=1, flare=0.3, eye=2, neck=rx(0.12), **hip), pose(lean=0.08, hr=(10.5, 12, 9), er=(7, 17.6, 3), ph=1.5, flare=0.5, eye=2, neck=rx(0.14), **hip),
                   pose(y=1.2, lean=-0.08, hr=(13, 35, 6), er=(9.5, 28, 3), ph=2.4, lift=0.35, wind=0.4, flare=0.5, eye=2, cape=0.8, neck=rx(-0.08), **hip), pose(y=0.8, lean=-0.05, hr=(12.6, 33, 6), er=(9.4, 26.5, 3), ph=3.2, lift=0.18, wind=0.35, flare=0.3, **hip)]
    # 얼음 창: 손을 입가로 거뒀다가 → 손가락으로 가리킨다 (곁에 뜬 창은 게임이 그린다 · render/queenfx.js qnSpear)
    A['lance'] = [pose(hr=(4, 27, 7), er=(7.5, 22, 3), ph=0.4, **hip), pose(hr=(3, 30, 7), er=(7.5, 25, 3), ph=1, eye=2, **hip), pose(twist=0.10, lean=-0.06, hr=(1.8, 32, 7), er=(7.5, 27, 3), ph=1.5, eye=2, wind=0.2, **hip),
                  pose(twist=-0.15, lean=0.06, hr=(10, 26.5, 16), er=(8, 25, 8), ph=2.6, wind=0.8, dz=-5, cape=0.8, eye=2, **hip), pose(twist=-0.1, hr=(10, 24.5, 14.5), er=(8, 23, 7), ph=3.4, wind=0.6, dz=-4, **hip)]
    # 얼음 덩어리: 손바닥 위에서 얼음이 커진다 → 손목으로 톡 넘긴다
    A['chunk'] = [pose(hr=(10, 24, 6), er=(7, 20, 1), ph=0.3, item=dict(k='chunk', at=(10.5, 30, 6.5), s=0.35), **hip), pose(hr=(11.5, 27, 5), er=(8, 21.5, 1), ph=0.9, item=dict(k='chunk', at=(12, 36, 5), s=0.68), eye=2, **hip), pose(y=0.5, lean=-0.06, hr=(12, 29.5, 4), er=(9, 23, 1), ph=1.5, item=dict(k='chunk', at=(12.5, 41, 4), s=1.0), eye=2, flare=0.3, **hip),
                  pose(twist=-0.15, lean=0.08, hr=(10, 21, 15), er=(8.5, 23, 7), ph=2.6, wind=0.8, dz=-5, cape=0.8, flare=0.5, eye=2, **hip), pose(twist=-0.1, hr=(10, 18, 12), er=(8.5, 21, 5), ph=3.3, wind=0.55, dz=-4, **hip)]
    # 얼음 혜성: 떠올라 한 손가락으로 하늘을 가리키고 (머리카락이 떠오른다) → 손을 내리긋는다
    A['comet'] = [pose(y=1.2, hr=(9.5, 31, 5), er=(8.5, 24.5, 1), ph=0.3, lift=0.12, **hip), pose(y=3, lean=-0.05, hr=(10.4, 38, 3), er=(9.0, 30, 1), ph=1, lift=0.4, wind=0.3, flare=0.4, cape=0.8, item=dict(k='star', at=(11, 44, 3), s=0.7), eye=2, hl=(-9, 18, 1)), pose(y=4.4, lean=-0.07, hr=(10.6, 39.5, 3), er=(9.2, 31, 1), ph=1.7, lift=0.55, wind=0.3, flare=0.7, cape=1.3, item=dict(k='star', at=(11.2, 47, 3), s=1.15), eye=2, hl=(-10.5, 20, 0)),
                  pose(y=1.8, lean=0.07, hr=(11, 16, 11), er=(9, 22, 5), ph=2.8, lift=0.12, wind=0.7, dz=-4, cape=0.8, eye=2, **hip), pose(y=0.4, hr=(10.6, 15, 9), er=(8.8, 20, 4), ph=3.5, wind=0.45, **hip)]
    # ── 2026-12-22 더한 다섯 줄 ──
    # 서리 왈츠: 치맛자락을 잡고 인사 → 한 손을 들고 빙글빙글 (얼음 날이 된 치마)
    A['waltz'] = [pose(lean=0.16, neck=rx(0.22), hl=(-11, 14, 3), hr=(11, 14, 3), ph=0.2, flare=0.5, wind=0.2), pose(y=1.2, twist=-0.4, hl=(-9, 20, 4), hr=(6, 34, 3), er=(8, 27, 1), ph=0.9, flare=0.6, wind=0.3, eye=2)] + [pose(y=2.2 + 0.5 * s(i, 8, .1), twist=i / 8 * T, hl=(-13, 20, 3), hr=(5.4, 38, 1), er=(7.6, 30, 0), ph=1 + i / 8 * T * 2, flare=2.0, cape=1.8, wind=0.75, lift=0.15, dz=0, eye=2 if i in (0, 1, 7) else None) for i in range(8)]
    # 서리 부채: 두 팔을 가슴 앞에 모았다가 → 한쪽으로 크게 펼친다
    A['fan'] = [pose(hl=(-1, 26, 7), hr=(3, 25, 7.5), er=(7.5, 21, 3), ph=0.4, wind=0.2, twist=0.2), pose(twist=0.45, lean=-0.05, hl=(-4, 29, 6), hr=(-2, 27, 8), er=(5.5, 23, 6), ph=0.9, wind=0.15, flare=0.3, eye=2), pose(twist=-0.35, lean=0.08, hl=(6, 26, 13), hr=(15.4, 27, 8), er=(10, 25, 4), ph=1.8, wind=1.0, dz=-8, flare=0.9, cape=1.8, eye=2), pose(twist=-0.3, lean=0.06, hl=(6.4, 25, 13), hr=(15.8, 28, 7), er=(10, 25, 3), ph=2.6, wind=1.0, dz=-8, flare=0.8, cape=1.6, eye=2), pose(twist=-0.12, hl=(-6, 19, 4), hr=(12, 23, 7), ph=3.4, wind=0.6, dz=-5, cape=0.6)]
    # 맞물리는 얼음벽: 두 팔을 양옆으로 벌렸다가 → 손뼉 치듯 모은다
    A['crush'] = [pose(hl=(-11, 22, 4), hr=(11, 22, 4), ph=0.4), pose(y=0.8, lean=-0.06, hl=(-15.4, 28, 2), hr=(15.4, 28, 2), el=(-9.6, 25, 0), er=(9.6, 25, 0), ph=1, flare=0.5, cape=1.0, wind=0.3, eye=2, lift=0.12), pose(y=1.2, lean=-0.09, hl=(-16, 30, 1), hr=(16, 30, 1), el=(-10, 26, -1), er=(10, 26, -1), ph=1.6, flare=0.7, cape=1.4, wind=0.3, eye=2, lift=0.2), pose(lean=0.1, hl=(-1.2, 24, 12), hr=(1.6, 24, 12), el=(-7, 22, 6), er=(7, 22, 6), ph=2.6, flare=0.8, wind=0.7, dz=-5, eye=2), pose(lean=0.05, hl=(-1.4, 22, 11), hr=(1.8, 22, 11), el=(-7, 20, 5), er=(7, 20, 5), ph=3.3, flare=0.4, wind=0.5, dz=-4)]
    # 숨 멎는 추위: 고개를 젖히고 두 팔을 펼쳐 떠오른다 (머리카락 · 망토가 솟는다)
    A['zero'] = [pose(hl=(-5, 25, 7), hr=(5, 25, 7), ph=0.3, eye=0, neck=rx(0.15)), pose(y=1.4, hl=(-10, 24, 5), hr=(10, 24, 5), ph=0.9, lift=0.2, flare=0.4, eye=0)] + [pose(y=4.4 + 0.8 * s(i, 4), lean=-0.1, neck=rx(-0.14), hl=(-14.6, 31 + s(i, 4), 3), hr=(14.6, 31 + s(i, 4), 3), el=(-9.4, 26, 0), er=(9.4, 26, 0), ph=1.6 + i / 4 * T, lift=0.5, wind=0.3, flare=1.1, cape=2.0, eye=2, item=dict(k='star', at=(0, 33, 10), s=0.5 + 0.12 * (i % 2))) for i in range(4)]
    # 장미 · 백조: 손바닥 위에 꽃을 피워 → 후 불어 보낸다
    A['bloom'] = [pose(hr=(5, 24, 8), er=(7.6, 20, 3), ph=0.3, item=dict(k='chunk', at=(5.6, 27.4, 9), s=0.22), **hip), pose(hr=(4.4, 28, 8.4), er=(7.6, 23, 3), ph=0.9, neck=rx(0.12), item=dict(k='chunk', at=(5, 32, 9.4), s=0.36), eye=2, **hip), pose(lean=0.05, hr=(4.4, 28.4, 9.4), er=(7.6, 23.4, 4), ph=1.5, neck=rx(0.1), item=dict(k='chunk', at=(5, 32.6, 10.4), s=0.44), eye=0, **hip), pose(lean=0.1, twist=-0.1, hr=(8, 27, 13.4), er=(8.4, 23.6, 6), ph=2.4, wind=0.8, dz=-5, cape=0.6, eye=2, **hip), pose(lean=0.04, hr=(8.4, 25, 12), er=(8.4, 22, 5), ph=3.2, wind=0.5, dz=-4, **hip)]
    # 순간이동: 등을 돌리며 망토로 몸을 감싼다 → 가늘어진다
    A['blink'] = [pose(twist=0.6, hl=(-2, 24, 5), hr=(6, 25, 5), ph=0.6, wind=0.2, eye=1), pose(twist=1.8, y=0.6, hl=(-2.4, 25, 4.5), hr=(2.4, 25, 4.5), ph=1.6, wind=0.15, dx=3, flare=0.4, cape=0.6, eye=None), pose(twist=3.3, y=1.4, hl=(-2, 26, 4), hr=(2, 26, 4), ph=2.8, wind=0.1, dx=3, flare=-0.8, cape=0.4, eye=None), pose(twist=5.0, y=2.6, hl=(-1.6, 27, 3), hr=(1.6, 27, 3), ph=4, wind=0.0, dx=1, flare=-2.4, lift=0.2, eye=None)]
    # ── 2026-12-24 더한 셋 ──
    # 창의 원무: 손가락 하나를 높이 들어 빙글 돌린다 → 주먹을 움켜쥐며 끌어내린다
    st = lambda x, y, z, k: dict(k='star', at=(x, y, z), s=k)
    A['ring'] = [pose(hr=(8, 30, 6), er=(8, 23.6, 2), ph=0.3, **hip), pose(y=0.6, hr=(12.4, 37, 2), er=(9.6, 28.6, 1), ph=0.8, eye=2, item=st(13, 42, 2, .6), wind=0.3, **hip), pose(y=1.0, twist=0.10, hr=(5.4, 38.6, 6), er=(8.6, 29.4, 2.6), ph=1.3, eye=2, item=st(5.6, 44, 6, .8), wind=0.35, lift=0.1, **hip),
                 pose(y=1.2, twist=-0.06, hr=(9.4, 39.4, -1.4), er=(9.4, 30, -.4), ph=1.9, eye=2, item=st(9.8, 45, -1.4, 1.0), wind=0.4, lift=0.18, flare=0.3, **hip), pose(lean=0.09, twist=0.06, hr=(4.0, 25.6, 9.6), er=(8.6, 22, 4), ph=2.7, wind=0.7, dz=-4, cape=0.8, flare=0.5, eye=2, **hip), pose(lean=0.05, hr=(4.4, 24.6, 9), er=(8.6, 21, 3.6), ph=3.3, wind=0.5, dz=-3, **hip)]
    # 숨 고르기: 귀찮다는 듯 머리를 쓸어 넘기고 턱을 치켜든다
    A['rest'] = [pose(hr=(6.4, 30, 5), er=(9, 24.4, 2), neck=rz(0.06), ph=0.3, wind=0.2, **hip), pose(hr=(4.6, 33.4, 3.4), er=(9.6, 28, 1), neck=rz(0.16) @ rx(0.1), eye=0, ph=0.7, wind=0.15, **hip), pose(twist=-0.12, hr=(-1.5, 36.5, -2), er=(8.6, 31, 0), neck=ry(0.18) @ rz(-0.05), eye=0, ph=1.4, lift=0.16, wind=0.62, **hip),
                 pose(twist=-0.18, lean=-0.06, hr=(12.8, 34, -4), er=(9.6, 28.6, -2), neck=ry(0.14) @ rx(-0.16), eye=0, ph=2.2, lift=0.24, wind=0.95, cape=0.4, **hip), pose(twist=-0.10, lean=-0.05, hr=(14.4, 27, 0), er=(9.8, 23.6, 0), neck=rx(-0.18), eye=0, ph=3.0, lift=0.12, wind=0.78, cape=0.2, **hip), pose(lean=-0.03, hr=(11.4, 22, 4.6), er=(8.4, 20.4, 1.4), neck=rx(-0.14), eye=1, ph=3.8, lift=0.04, wind=0.42, **hip)]
    # 왈츠 끝의 인사: 두 손으로 치맛자락을 넓게 펼쳐 쥐고 깊이 무릎을 굽힌다 (가장 큰 빈틈)
    sk = lambda y, w=14.2, z=3.4: dict(hl=(-w, y, z), hr=(w, y, z), el=(-8.6, y + 5.6, 0.4), er=(8.6, y + 5.6, 0.4))
    A['bow'] = [pose(y=1.0, flare=1.5, cape=1.3, wind=0.5, lift=0.12, ph=0.4, dz=0, **sk(22)), pose(y=0.4, lean=0.05, flare=1.3, cape=0.8, wind=0.35, ph=1.1, dz=-1, **sk(17.6))] + \
               [pose(low=l, y=0.3 * l, lean=le, neck=rx(nk), flare=1.3, wind=0.2, ph=1.6 + i * .5, dz=-1, eye=0, **sk(19.4 + l * .1, 14.8)) for i, (l, le, nk) in enumerate(((4, .16, .22), (7.2, .27, .42), (7.6, .29, .46), (7.2, .28, .43), (3.6, .12, .12)))] + [pose(lean=0.02, flare=0.5, wind=0.24, ph=4.4, eye=1, **sk(17, 12.4, 3.6))]
    A['hit'] = [pose(lean=-0.16, roll=0.08, hl=(-9, 23, 5), hr=(2, 31, 7), er=(7.5, 25, 4), ph=0.8, wind=0.15, lift=0.2, neck=ry(-0.35), eye=0, dz=1), pose(lean=-0.1, roll=0.05, hl=(-8.4, 20, 4), hr=(1.6, 30, 7), er=(7.4, 24, 4), ph=1.4, wind=0.2, lift=0.1, neck=ry(-0.25), eye=0)]
    A['death'] = [pose(lean=-0.18, y=0.6, hl=(-10, 24, 4), hr=(1.6, 23.5, 6.5), er=(7.5, 21, 3), ph=0.6, lift=0.25, wind=0.2, neck=rx(-0.15), eye=0, flare=0.3), pose(y=0.6, low=7, lean=0.12, hl=(-8, 17, 6), hr=(1.4, 23.5, 6.5), er=(7, 21, 4), ph=1.6, neck=rx(0.2), eye=0, flare=0.8, wind=0.2),
                  pose(y=2.4, low=13, lean=0.25, hl=(-8, 17, 7), hr=(3, 21, 7), ph=2.2, neck=rx(0.35), eye=0, flare=1.2, wind=0.2, crown=((15, 14, 8), -0.7)),
                  pose(y=3.4, low=16.6, lean=0.4, hl=(-8, 21, 8), hr=(8, 21, 9), head=(5, 9.4, 9), ph=2.8, neck=rx(0.1), eye=0, flare=1.4, wind=0.7, crown=((22, 8, 8), -1.7)), pose(y=3.2, low=17.2, lean=0.45, hl=(-9, 21, 7), hr=(9, 21, 9), head=(6, 8.8, 10), ph=3.2, neck=rx(0.05) @ rz(-0.3), eye=0, flare=1.6, wind=0.78, crown=((23, 7.4, 8), -1.9))]
    return A

def tip(P):      # 번쩍이는 자리 · 쏘는 것이 나오는 자리: 손끝 (손 위에 띄운 것이 있으면 그것)
    lw = P['low']; piv = np.array([0, 20.0 - lw, 0.0]); up = np.array([0, P['y'], 0.0]); B0 = ry(P['twist']) @ rz(P['roll'] * 0.3) @ rx(P['lean'] * 0.25); B = ry(P['twist']) @ rz(P['roll']) @ rx(P['lean']); bu = up + B0 @ piv - B @ piv
    it = P['item'] if isinstance(P['item'], dict) else None; q = np.array(it['at'] if it else P['hr'] or P['hl'], float)
    return B @ (q if it else q - [0, lw, 0]) + bu
if __name__ == '__main__':
    from boss3d import main
    main(render, frames(), 'iceQueen3', 'u_iceQueen3', tip=tip)
