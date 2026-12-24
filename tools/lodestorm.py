"""70층 주인 뇌철 군주 (lodestorm · 2026-12-22 사용자: 「전기력과 자기력을 자유자재로 다루는 보스」 · 외형은 맡김)
자력으로 떠 있는 갑옷: 말굽자석 뿔(빨강 N · 파랑 S) · 가슴의 번개 핵 · 구리 코일 허리 · 몸과 떨어진 두 손(왼손 빨강 · 오른손 파랑). 다리는 없다.
조각마다 작은 3D 모양(SDF)을 만들어 빛을 셈하고, 재질마다 네댓 색으로 끊어 게임 크기 1:1 도트로 찍는다 → 장면이 바뀌어도 모양이 흔들리지 않는다.
  python3 tools/lodestorm.py        → public/assets/custom/lodestorm.png · tools/sprites/lodestorm.json · 목록 다시 만들기
고친 그림 art/edit/u_lodestorm.png 이 있으면 그것을 쓴다."""
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
W, H, SS = 92, 84, 3
NOINK = set()                # 선을 긋지 않는 조각 쌍 {(작은 번호, 큰 번호)}
INK2 = None                  # 조각 사이 선 색 (없으면 바깥 외곽선과 같다)
Z = 1.0                      # 모형 크기 (줄여도 도트는 1:1)
CX, FOOT = 44, 79            # 몸 가운데 · 발밑 줄
YAW, PITCH = 0.62, 0.20
INK = (24, 20, 34)
PAL = {
    'iron': ['#262838', '#3f4560', '#66708e', '#9ba8c2', '#e0eaf4'],
    'dark': ['#1c1a2a', '#2a2a40', '#3f4560', '#66708e', '#9ba8c2'],
    'cop':  ['#542a22', '#8e4a2c', '#c87e40', '#f2bc70', '#ffe8b8'],
    'red':  ['#5c1428', '#a0242f', '#dc4a3c', '#ff8a68', '#ffd0b0'],
    'blue': ['#18245c', '#2648a4', '#3f86e4', '#80c4ff', '#d8f2ff'],
    'glow': ['#e89a20', '#ffd040', '#ffee90', '#fffbd8', '#ffffff'],
    'tip':  ['#4c5470', '#7884a0', '#a8b6cc', '#dce6f2', '#ffffff'],
    'dead': ['#262838', '#3f4560', '#4c5470', '#66708e', '#9ba8c2'],
    'hot':  ['#6a1a1c', '#b8381c', '#f0701c', '#ffb040', '#ffee90'],
}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
PAL = {k: [rgb(c) for c in v] for k, v in PAL.items()}
MATS = list(PAL)
RIM = ('iron', 'dark', 'cop', 'red', 'blue', 'dead', 'hot')   # 윗가장자리를 한 단 밝힐 재질 (다른 보스는 boss3d.setup이 바꾼다)
LIGHT = np.array([-0.45, 0.72, 0.53]); LIGHT = LIGHT / np.linalg.norm(LIGHT)

def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
L2 = lambda *a: np.sqrt(sum(x * x for x in a))
# ── 모양 (p: (N,3) → 거리)
def sph(c, r):
    c = np.array(c, float); return lambda p: L2(*(p - c).T) - r
def ell(c, r):
    c, r = np.array(c, float), np.array(r, float)
    def f(p): q = (p - c) / r; k = L2(*q.T); return (k - 1) * r.min()
    return f
def box(c, b, rd=0.0, taper=0.0):       # taper: 아래로 갈수록 좁아진다
    c, b = np.array(c, float), np.array(b, float)
    def f(p):
        q = p - c
        k = 1 - taper * np.clip((b[1] - q[:, 1]) / (2 * b[1]), 0, 1) if taper else np.ones(len(q))
        d = np.stack([np.abs(q[:, 0]) / k - b[0], np.abs(q[:, 1]) - b[1], np.abs(q[:, 2]) / k - b[2]], 1) + rd
        return (L2(*np.maximum(d, 0).T) + np.minimum(d.max(1), 0) - rd) * (1 - taper * 0.6)
    return f
def cap(a, b, r, r2=None):
    a, b = np.array(a, float), np.array(b, float); ab = b - a; r2 = r if r2 is None else r2
    def f(p): h = np.clip((p - a) @ ab / (ab @ ab), 0, 1); return (L2(*(p - a - h[:, None] * ab).T) - (r + (r2 - r) * h)) * 0.85
    return f
def tor(c, R, r):                       # 눕힌 고리 (y축 둘레)
    c = np.array(c, float); return lambda p: L2(L2(p[:, 0] - c[0], p[:, 2] - c[2]) - R, p[:, 1] - c[1]) - r
def ringz(c, R, r):                     # 앞을 보는 고리
    c = np.array(c, float); return lambda p: L2(L2(p[:, 0] - c[0], p[:, 1] - c[1]) - R, p[:, 2] - c[2]) - r
def shell(c, r, cut):                   # 어깨 갑옷: 윗쪽 반 껍질
    s = ell(c, r); return lambda p: np.maximum(s(p), cut - p[:, 1] + c[1])
def arcU(c, R, r, a0, a1):              # xy 평면의 활 (a0~a1) — 말굽
    c = np.array(c, float); mid, half = (a0 + a1) / 2, (a1 - a0) / 2
    def f(p):
        q = p - c; a = np.arctan2(q[:, 1], q[:, 0]) - mid; a = np.arctan2(np.sin(a), np.cos(a)); a = np.clip(a, -half, half) + mid
        return L2(q[:, 0] - np.cos(a) * R, q[:, 1] - np.sin(a) * R, q[:, 2]) - r
    return f

# ── 새김: 조각 자기 좌표 p에서 (색 단, 재질)을 바꾼다 — 판 이음새 · 못 · 감은 줄 · 긁힌 자국. 부피가 아니라 무늬로 채운다
def ink(*rules):
    """rules: (조건 함수, 색 단 바꾸기 '+1' '-1' 또는 정한 단 0~4, 재질 이름 또는 None)"""
    def f(p, tn, mi):
        x, y, z = p.T
        for cond, t, mt in rules:
            w = cond(x, y, z)
            tn = np.where(w, np.clip(tn + int(t), 0, 4) if isinstance(t, str) else t, tn)
            if mt: mi = np.where(w, MATS.index(mt), mi)
        return tn, mi
    return f
near = lambda v, c, r=0.55: np.abs(v - c) < r
dot = lambda x, y, cx, cy, r=0.85: (np.abs(x - cx) < r) & (np.abs(y - cy) < r)

# ── 조각들 (자기 자리 0,0,0 둘레 · 앞은 +z)
HORN = ink((lambda x, y, z: near(np.arctan2(y - 14, x), -math.pi * 0.80, 0.075) | near(np.arctan2(y - 14, x), -math.pi * 0.20, 0.075), 1, None),   # 뿔에 파인 홈 두 줄
           (lambda x, y, z: near(np.arctan2(y - 14, x), -math.pi * 0.66, 0.075) | near(np.arctan2(y - 14, x), -math.pi * 0.34, 0.075), 1, None),
           (lambda x, y, z: near(np.arctan2(y - 14, x), -math.pi * 0.5, 0.16), 2, 'cop'))                                                           # 두 극 사이 구리 띠
def helm(o):
    eye = o.get('eye', 'glow')
    return [
        (box((0, 0, 0), (5.6, 6.2, 5.2), 0.8, 0.34), 'iron', ink((lambda x, y, z: (z > 2) & (y < -2.4) & (near(np.abs(x), 2.3, 0.5)), 0, None),     # 숨구멍 세로 틈
                                                                  (lambda x, y, z: (z < 3) & near(y, -1.4, 0.5), 0, None))),                          # 옆 이음새
        (box((0, 3.2, 1.2), (6.3, 1.5, 5.8), 0.4), 'cop', ink((lambda x, y, z: near(np.abs(x), 3.4, 0.6), 1, None))),                               # 이마 띠
        (box((0, 0.1, 4.7), (4.9, 2.1, 0.9), 0.3), 'dark', ink((lambda x, y, z: z > -9, 0, None))),                                                 # 눈구멍 그늘
        (box((0, -2.2, 5.0), (0.9, 4.4, 1.3), 0.4), 'iron'),       # 콧대
        (box((-2.6, 0.2, 5.2), (1.5, 1.3, 0.9), 0.3), eye), (box((2.6, 0.2, 5.2), (1.5, 1.3, 0.9), 0.3), eye),
        # 말굽자석 뿔: 이마에서 U자로 벌어져 올라간다 · 왼쪽 빨강 · 오른쪽 파랑 · 끝은 쇠
        (arcU((0, 14.0, 0), 9.0, 2.9, math.pi, 1.5 * math.pi), 'red', HORN), (arcU((0, 14.0, 0), 9.0, 2.9, 1.5 * math.pi, 2 * math.pi), 'blue', HORN),
        (cap((-9, 14, 0), (-8.6, 15.6, 0), 2.9), 'red'), (cap((9, 14, 0), (8.6, 15.6, 0), 2.9), 'blue'),
        (box((-8.4, 19.4, 0), (3.0, 1.9, 3.0), 0.6), 'tip', ink((lambda x, y, z: y < 18.3, 1, None))), (box((8.4, 19.4, 0), (3.0, 1.9, 3.0), 0.6), 'tip', ink((lambda x, y, z: y < 18.3, 1, None))),
    ]
def chest(o):
    core = o.get('core', 'glow'); r = lambda x, y: L2(x, y - 0.6)
    return [
        (box((0, 0, 0), (10.5, 7.8, 6.0), 0.8, 0.42), 'iron', ink(
            (lambda x, y, z: (y < -3.2) & (z > 2), 1, None),                                    # 아래 배판은 어두운 한 단 (새까맣게 뭉개지지 않게)
            (lambda x, y, z: near(y, -3.0, 0.5), 0, None),                                      # 가슴판과 배판 사이
            (lambda x, y, z: (y < -3.4) & (near(np.abs(x), 1.6, 0.45)), 0, None),               # 배판 세로 틈
            (lambda x, y, z: (z > 3) & near(np.abs(x) * 0.6 + y, 6.4, 0.45), 3, None),          # 쇄골 빗금 (밝은 날)
            (lambda x, y, z: (z > 3) & dot(np.abs(x), y, 7.4, -1.4), 3, 'cop'),                 # 못
            (lambda x, y, z: (z < 3) & near(y, 0.6, 0.5), 0, None), (lambda x, y, z: (z < 3) & near(y, 2.8, 0.5), 0, None))),   # 옆구리 바람구멍
        (box((0, 6.6, -0.2), (7.2, 1.8, 5.2), 0.5), 'dark'),       # 목 둘레
        (ell((0, 0.6, 5.6), (5.2, 5.2, 1.2)), 'cop', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: near(np.abs(x), np.abs(y - 0.6), 0.6), 0, None))),   # 구리 테 · 죄는 이 넷
        (ell((0, 0.6, 6.4), (3.6, 3.6, 0.9)), core, ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: near(x + (y - 0.6) * 0.45 - np.where(y > 0.6, 1.1, -1.1), 0, 0.95) | (near(y, 0.6, 0.6) & (np.abs(x) < 1.9)), 3, None))),   # 구슬이 아니라 번개 무늬
        (box((-7.4, 3.0, 5.4), (1.5, 2.2, 0.9), 0.3), 'red'), (box((7.4, 3.0, 5.4), (1.5, 2.2, 0.9), 0.3), 'blue'),
    ]
def coil(o):  # 구리 코일 허리: 아래로 좁아지는 고리 다섯 · 가운데 쇠심 · 끝은 뾰족한 추
    c = 'hot' if o.get('hot') else 'cop'
    L = [(cap((0, 4, 0), (0, -11, 0), 2.6, 1.2), 'dark')]
    for i in range(5): L.append((tor((0, 3.2 - i * 2.9, 0), 4.9 - i * 0.65, 1.15), c))
    L.append((cap((0, -11.5, 0), (0, -17.5, 0), 2.6, 0.3), 'iron')); return L
def pauldron(side, o):  # 각진 판 세 겹: 색 판 · 쇠판 · 구리 테 두른 아랫단
    m = 'red' if side < 0 else 'blue'
    return [(box((0, 0.6, 0), (5.2, 2.6, 4.8), 0.5), 'iron', ink((lambda x, y, z: near(y, -1.4, 0.5), 0, None), (lambda x, y, z: dot(np.abs(x), y, 3.4, 0.5, 0.75) & (z > 3), 3, 'cop'), (lambda x, y, z: dot(np.abs(z), y, 2.6, 0.5, 0.75), 3, 'cop'))),
            (box((side * 0.8, -3.4, 0), (4.2, 1.9, 3.9), 0.4), 'dark', ink((lambda x, y, z: y < -4.2, 2, 'cop'))),
            (box((0, 4.0, 0), (5.8, 1.4, 5.3), 0.4), m, ink((lambda x, y, z: y < 3.3, '-1', None), (lambda x, y, z: near(x, 0, 0.6), 1, None))),
            (box((side * 2.2, 6.2, 0), (1.9, 1.6, 3.0), 0.4), 'tip', ink((lambda x, y, z: y < 5.8, 1, None)))]      # 위에 솟은 쇠 이
def plate(o): return [(box((0, 0, 0), (3.3, 6.0, 1.3), 0.6, 0.55), 'iron', ink((lambda x, y, z: near(x, 0, 0.5) & (y < 2.4) & (y > -4), 0, None), (lambda x, y, z: y < -4.4, 2, 'cop'), (lambda x, y, z: near(y, 2.6, 0.5), 3, None))), (box((0, 4.7, 0.5), (3.5, 1.1, 1.4), 0.4), 'cop')]
def hand(side, curl, o):  # 큰 손: 손바닥 앞은 +z · 손끝은 +y · curl 0 편 손 → 1 주먹
    m = 'red' if side < 0 else 'blue'
    L = [(box((0, 0, 0), (4.3, 4.0, 2.4), 0.5), m, ink((lambda x, y, z: near(y, 2.7, 0.5), 1, None), (lambda x, y, z: (np.maximum(np.abs(x), np.abs(y + 0.4)) < 1.9), 0, 'dark'), (lambda x, y, z: (np.maximum(np.abs(x), np.abs(y + 0.4)) < 1.0), 2, 'glow' if not o.get('hot') and o.get('core') != 'dead' else 'dead'))),   # 손바닥 · 손등의 번개 창
         (box((0, -5.2, 0), (3.6, 1.9, 2.7), 0.4), 'cop', ink((lambda x, y, z: near(y, -4.6, 0.45) | near(y, -6.2, 0.45), 0, None))),   # 감은 구리줄
         (box((0, -7.6, 0), (4.3, 0.9, 3.3), 0.3), 'iron')]
    for i in range(4):
        x = -3.3 + i * 2.2; a, b = curl * 1.5, curl * 3.0; l1, l2 = 3.6, 3.2 - abs(i - 1.4) * 0.35
        p0 = np.array([x, 3.6, 0.2]); p1 = p0 + np.array([(i - 1.5) * 0.45 * (1 - curl), math.cos(a) * l1, math.sin(a) * l1]); p2 = p1 + np.array([(i - 1.5) * 0.3 * (1 - curl), math.cos(b) * l2, math.sin(b) * l2])
        L += [(cap(p0, p1, 1.25), 'iron'), (cap(p1, p2, 1.15, 0.8), 'dark')]
    t = -side; q0 = np.array([t * 4.2, -0.6, 1.0]); q1 = q0 + np.array([t * (2.8 - 2.4 * curl), 2.4, 1.0 + 1.8 * curl]); L.append((cap(q0, q1, 1.4, 1.0), 'iron'))
    return L

VIEW = rx(PITCH) @ ry(YAW)
def march(parts):
    n = SS; hs = ((np.arange(W * n) + 0.5) / n - CX) / Z; vs = (FOOT - (np.arange(H * n) + 0.5) / n) / Z
    depth = np.full((H * n, W * n), -1e9); pid = np.full((H * n, W * n), -1, int); tone = np.zeros((H * n, W * n), int); mat = np.zeros((H * n, W * n), int)
    for k, (shapes, pos, rot, rad) in enumerate(parts):
        ctr = VIEW @ np.array(pos, float); R = VIEW @ rot           # 보는 좌표 = R·p + ctr
        x0, x1 = np.searchsorted(hs, [ctr[0] - rad, ctr[0] + rad]); y0, y1 = np.searchsorted(-vs, [-(ctr[1] + rad), -(ctr[1] - rad)])
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(hs[x0:x1], vs[y0:y1]); N = X.size
        o = np.stack([X.ravel() - ctr[0], Y.ravel() - ctr[1], np.full(N, float(rad))], 1) @ R; d = np.array([0, 0, -1.0]) @ R
        t = np.zeros(N); alive = np.ones(N, bool); hit = np.zeros(N, bool)
        F = lambda p: np.stack([s[0](p) for s in shapes], 1)
        for _ in range(70):
            ix = np.nonzero(alive)[0]
            if not len(ix): break
            v = F(o[ix] + t[ix, None] * d).min(1); h = v < 0.03; hit[ix[h]] = True; t[ix] += np.maximum(v, 0.02) * 0.9
            alive[ix[h]] = False; alive[ix[t[ix] > rad * 2]] = False
        ix = np.nonzero(hit)[0]
        if not len(ix): continue
        P = o[ix] + t[ix, None] * d; m = F(P).argmin(1); e = 0.12
        G = np.stack([F(P + np.eye(3)[a] * e).min(1) - F(P - np.eye(3)[a] * e).min(1) for a in range(3)], 1); G /= np.maximum(L2(*G.T), 1e-6)[:, None]; G = G @ R.T
        lit = G @ LIGHT; half = LIGHT + np.array([0, 0, 1.0]); half /= np.linalg.norm(half); sp = np.clip(G @ half, 0, 1) ** 26
        ao = np.clip((G[:, 1] + 1) / 2, 0, 1)
        # 각진 면마다 한 단 (2026-12-22 사용자: 구체처럼 튀면 안 되고 · 밋밋해도 안 된다): 반짝이 없이 면을 뚜렷이 가르고, 나머지는 새김(ink)으로 채운다
        tn = np.digitize(lit * 0.78 + ao * 0.3 - 0.02, [0.06, 0.40, 0.84])
        mi = np.array([MATS.index(s[1]) for s in shapes])[m]
        gl = np.isin(mi, [MATS.index('glow')]); tn = np.where(gl, 2, tn)  # 눈은 한 색 (장면마다 깜박이지 않게)
        for j, s in enumerate(shapes):
            if len(s) > 2:
                w = m == j
                if w.any(): tn[w], mi[w] = s[2](P[w], tn[w], mi[w])
        yy, xx = np.unravel_index(ix, X.shape); yy += y0; xx += x0; z = rad - t[ix] + ctr[2]
        w = z > depth[yy, xx]; yy, xx = yy[w], xx[w]; depth[yy, xx] = z[w]; pid[yy, xx] = k; tone[yy, xx] = tn[w]; mat[yy, xx] = mi[w]
    return depth, pid, mat, tone

def down(depth, pid, mat, tone):  # 3×3 표본 → 한 칸: 반 넘게 덮이면 칠하고 가장 많은 (조각 · 재질 · 단)
    img = np.zeros((H, W, 4), np.uint8); part = np.full((H, W), -1); dz = np.full((H, W), -1e9); n = SS
    for y in range(H):
        for x in range(W):
            p = pid[y * n:y * n + n, x * n:x * n + n].ravel(); ok = p >= 0
            if ok.sum() < 5: continue
            key = (p * 1000 + mat[y * n:y * n + n, x * n:x * n + n].ravel() * 10 + tone[y * n:y * n + n, x * n:x * n + n].ravel())[ok]
            pm = np.bincount(p[ok]).argmax(); key = key[key // 1000 == pm]; u, c = np.unique(key, return_counts=True); k = u[c.argmax()]
            img[y, x] = (*PAL[MATS[(k % 1000) // 10]][k % 10], 255); part[y, x] = pm; dz[y, x] = depth[y * n:y * n + n, x * n:x * n + n].ravel()[ok].max()
    for y in range(1, H):  # 윗가장자리 한 칸만 밝게 (도트 그림의 테 빛 · 부피가 아니라 윤곽을 살린다)
        for x in range(W):
            if part[y, x] >= 0 and part[y - 1, x] != part[y, x] and (part[y - 1, x] < 0 or dz[y - 1, x] < dz[y, x]) and part[min(H - 1, y + 2), x] == part[y, x]:
                c = tuple(img[y, x, :3])
                for m in RIM:
                    if c in PAL[m][:4]: img[y, x, :3] = PAL[m][PAL[m].index(c) + 1]; break
    out = img.copy()
    for y in range(H):
        for x in range(W):
            nb = [(y + a, x + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if 0 <= y + a < H and 0 <= x + b < W]
            if part[y, x] < 0:
                if any(part[q] >= 0 for q in nb): out[y, x] = (*INK, 255)        # 바깥 외곽선
            elif any(part[q] >= 0 and part[q] != part[y, x] and dz[q] > dz[y, x] + 0.6 and (min(part[q], part[y, x]), max(part[q], part[y, x])) not in NOINK for q in nb): out[y, x] = (*(INK2 or INK), 255)  # 앞 조각 둘레: 뒤 조각 쪽에
    return out, part

# ── 전기: 조각 사이를 잇는 도트 번개
def zig(px, a, b, seed, wob=2.6, bright=True):
    r = np.random.RandomState(seed); a, b = np.array(a, float), np.array(b, float); L = max(1, np.linalg.norm(b - a)); n = max(2, int(L / 4)); nx = np.array([-(b - a)[1], (b - a)[0]]) / L
    pts = [a + (b - a) * i / n + nx * (0 if i in (0, n) else r.uniform(-wob, wob)) for i in range(n + 1)]
    cells = []
    for p, q in zip(pts, pts[1:]):
        m = int(max(abs(q - p)) + 1)
        for i in range(m): c = p + (q - p) * i / m; cells.append((int(round(c[0])), int(round(c[1]))))
    for x, y in cells:
        for ax, ay in ((1, 0), (0, 1)):
            if 0 <= x + ax < W and 0 <= y + ay < H and px[y + ay, x + ax, 3] == 0: px[y + ay, x + ax] = (*PAL['glow'][0], 255)
    for x, y in cells:
        if 0 <= x < W and 0 <= y < H: px[y, x] = (*(PAL['glow'][3] if bright else PAL['glow'][1]), 255)
def scr(p): v = VIEW @ np.array(p, float); return (v[0] + CX, FOOT - v[1])

I3 = np.eye(3)
def pose(**k):
    """조각의 자리 · 각 (몸 좌표: x 왼(-) 오른(+) · y 위 · z 앞)"""
    P = dict(y=0.0, lean=0.0, roll=0.0, helm=(0, 47, 1), helmR=I3, chest=(0, 32.5, 0), coil=(0, 20, 0), coilR=I3,
             pl=(-15.5, 37.5, 0), pr=(15.5, 37.5, 0), plR=rz(0.22), prR=rz(-0.22), spread=0.0,
             hl=(-20, 21, 7), hr=(20, 21, 7), hlR=rx(0.5) @ rz(2.9), hrR=rx(0.5) @ rz(-2.9), cl=0.55, cr=0.55, tass=0.0, drop=0.0, noR=False, noL=False, sway=0.0, o={}, arcs=2, seed=1, horn=False, rail=0.0, tip='C', pz=0.0)
    P.update(k); return P
def render(P):
    o = P['o']; LEAN = rz(P['roll']) @ rx(P['lean']); base = np.array([0, 20, 0.0]); up = np.array([0, P['y'], 0.0])
    T = lambda q, hang=1.0: LEAN @ (np.array(q, float) - base) + base + up * hang
    s = P['spread']; parts = [
        (chest(o), T(P['chest']), LEAN, 17), (helm(o), T(np.array(P['helm']) + [0, s * 3, 0], 1.15), LEAN @ P['helmR'], 25), (coil(o), T(P['coil'], 0.85), LEAN @ P['coilR'], 21),
        (pauldron(-1, o), T(np.array(P['pl']) + [-s * 4, s * 2, 0], 1.3), LEAN @ P['plR'], 14), (pauldron(1, o), T(np.array(P['pr']) + [s * 4, s * 2, 0], 1.3), LEAN @ P['prR'], 14),
        (hand(-1, P['cl'], o), np.array(P['hl'], float) + up * 0.6, P['hlR'], 15), (hand(1, P['cr'], o), np.array(P['hr'], float) + up * 0.6, P['hrR'], 15)]
    for i, a in enumerate((-0.95, 0.0, 0.95)):  # 허리 둘레의 판 셋
        if P['drop'] and i != 1: k = P['drop']; parts.append((plate(o), np.array([(i - 1) * 15 * k, 18.5 * (1 - k) + 2.5, 8 + 8 * k]), rz((i - 1) * 0.5 * k) @ rx(-1.45 * k), 9)); continue
        R = ry(a) @ rx(-0.28 - P['tass'] - 0.05 * math.sin(P['sway'] + i * 2)); parts.append((plate(o), T(ry(a) @ np.array([0, 18.5 - s, 8.2 + s * 2 + P['tass'] * 6]), 0.7), LEAN @ R, 9))
    if P['noR'] or P['noL']: parts = [q for j, q in enumerate(parts) if not (j == 6 and P['noR']) and not (j == 5 and P['noL'])]
    img, part = down(*march(parts))
    # 눈: 게임의 다른 그림처럼 또렷하게 — 투구 눈구멍의 가장 밝은 칸
    if P['arcs']:  # 어깨 → 손
        for sd, a, b in ((1, P['pl'], P['hl']), (2, P['pr'], P['hr'])):
            if not (sd == 2 and P['noR']) and not (sd == 1 and P['noL']):
                A, B = scr(T(np.array(a) + [0, -2, 0], 1.3)), scr(np.array(b, float) + up * 0.6); v = np.array(B) - A; L = np.linalg.norm(v)
                if L > 13: v = v / L; zig(img, np.array(A) + v * 6, np.array(B) - v * 7, P['seed'] * 7 + sd)
    if P['horn']:  # 뿔 끝에서 끝으로
        R = LEAN @ P['helmR']; c = T(np.array(P['helm']) + [0, s * 3, 0], 1.15); zig(img, scr(R @ np.array([-8.4, 21, 0]) + c), scr(R @ np.array([8.4, 21, 0]) + c), P['seed'] * 3, 3.2)
    return img

def anchors(P):
    """장면마다 손 · 뿔 · 가슴의 자리 (화면 칸): L 빨간 손 · R 파란 손 · H 두 뿔 사이 · C 가슴 핵 — 이펙트가 여기서 난다"""
    LEAN = rz(P['roll']) @ rx(P['lean']); base = np.array([0, 20, 0.0]); up = np.array([0, P['y'], 0.0]); T = lambda q, h=1.0: LEAN @ (np.array(q, float) - base) + base + up * h
    A = {'L': scr(np.array(P['hl'], float) + up * .6), 'R': scr(np.array(P['hr'], float) + up * .6), 'H': scr(LEAN @ P['helmR'] @ np.array([0, 20.0, 0]) + T(np.array(P['helm']) + [0, P['spread'] * 3, 0], 1.15)), 'C': scr(T(np.array(P['chest']) + [0, .6, 7]))}
    A['B'] = tuple((np.array(A['L']) + A['R']) / 2); return A

def frames():
    sn = lambda i, n, ph=0: math.sin((i / n + ph) * math.tau); A = {}; pF = lambda sd: ry(0.1 * sd) @ rx(-0.25)   # pF: 손바닥을 앞으로
    L_, R_ = pF(-1), pF(1); fist = lambda a: rx(a); n = 6
    A['idle'] = [pose(y=1.6 * sn(i, n), sway=i / n * math.tau, hl=(-21, 20 + 1.6 * sn(i, n, -.2), 7), hr=(21, 20 + 1.6 * sn(i, n, -.3), 7), arcs=2 if i % 3 != 2 else 0, seed=i + 1, horn=i == 1) for i in range(n)]
    A['run'] = [pose(y=1.4 * sn(i, n), lean=0.24, tass=-0.25, sway=i / n * math.tau, hl=(-20, 21 + 1.8 * sn(i, n, -.2), -1), hr=(20, 21 + 1.8 * sn(i, n, .3), -1), coilR=rx(0.35), arcs=2 if i % 3 != 1 else 0, seed=i + 11) for i in range(n)]
    # 손바닥 밀기 → 되당기기 → 방전: 빨간 손을 뒤로 당겼다가 내지르고 · 파란 손을 뻗어 움켜쥐고 끌어와 · 두 손을 맞부딪친다
    A['palm'] = [pose(lean=-0.06, roll=0.05, hl=(-23, 37, -6), hlR=L_, cl=0.35, hr=(17, 22, 12), cr=1, tip='L', seed=201), pose(lean=-0.18, roll=0.1, y=-1, hl=(-26, 43, -14), hlR=L_, cl=0.15, hr=(15, 23, 14), cr=1, tip='L', seed=202, horn=True),
                 pose(lean=0.4, y=-1, roll=-0.08, hl=(-6, 33, 50), hlR=ry(0.5) @ L_, cl=0, hr=(19, 30, -16), cr=1, tip='L', seed=203, horn=True), pose(lean=0.3, y=-0.6, roll=-0.05, hl=(-6, 32, 45), hlR=ry(0.5) @ L_, cl=0.05, hr=(20, 28, -12), cr=1, tip='L', seed=204),
                 pose(lean=0.26, hl=(-21, 26, 0), cl=0.6, hr=(5, 35, 46), hrR=ry(0.4) @ R_, cr=0, tip='R', seed=205, horn=True), pose(lean=0.12, hl=(-21, 28, -3), cl=0.7, hr=(9, 33, 32), hrR=ry(0.3) @ R_, cr=0.6, tip='R', seed=206), pose(lean=-0.2, hl=(-23, 34, -4), cl=0.8, hr=(17, 32, 0), hrR=R_, cr=1, tip='R', seed=207, horn=True),
                 pose(lean=0.3, y=-1.5, hl=(-6, 27, 23), hr=(6, 27, 23), hlR=ry(1.2), hrR=ry(-1.2), cl=0.1, cr=0.1, tip='B', seed=208, horn=True), pose(lean=0.12, spread=0.4, hl=(-17, 29, 16), hr=(17, 29, 16), hlR=L_, hrR=R_, cl=0.2, cr=0.2, tip='B', seed=209)]
    # 손뼉: 가슴 앞에 모은 두 손을 양옆으로 날려 보낸다 → 손 없이 버틴다 → 짝 → 손이 돌아온다
    A['clap'] = [pose(lean=0.06, hl=(-10, 30, 19), hr=(10, 30, 19), hlR=ry(1.2), hrR=ry(-1.2), cl=0.2, cr=0.2, tip='B', seed=211), pose(lean=0.16, y=-1.6, hl=(-5.5, 29, 20), hr=(5.5, 29, 20), hlR=ry(1.2), hrR=ry(-1.2), cl=0.1, cr=0.1, tip='B', seed=212, horn=True),
                 pose(lean=-0.12, y=1.5, spread=0.9, hl=(-33, 36, 5), hr=(33, 36, 5), hlR=rz(0.7) @ L_, hrR=rz(-0.7) @ R_, cl=0, cr=0, tip='C', seed=213, horn=True),
                 pose(lean=0.1, y=1.2, spread=0.55, noL=True, noR=True, tip='H', seed=214, horn=True), pose(lean=0.13, y=0.4, spread=0.45, noL=True, noR=True, tip='H', seed=217, horn=True),
                 pose(lean=0.34, y=-2.5, spread=-0.1, noL=True, noR=True, tip='H', seed=215, horn=True), pose(lean=0.02, spread=0.3, hl=(-29, 28, 5), hr=(29, 28, 5), cl=0.2, cr=0.2, tip='C', seed=216)]
    # 척력: 온몸의 조각을 바짝 움츠렸다가 → 한꺼번에 튕겨 벌린다
    A['push'] = [pose(lean=0.16, y=-1.5, hl=(-7, 30, 16), hr=(8, 26, 17), hlR=rz(-0.8) @ fist(1.2), hrR=rz(0.8) @ fist(1.2), cl=1, cr=1, tip='C', seed=221), pose(lean=0.3, y=-3.4, spread=-0.25, helm=(0, 45.5, 2), hl=(3, 30, 18), hr=(-3, 25.5, 19), hlR=rz(-1.0) @ fist(1.2), hrR=rz(1.0) @ fist(1.2), cl=1, cr=1, tip='C', seed=222, horn=True),
                 pose(lean=-0.14, y=3.4, spread=2.3, hl=(-35, 41, 3), hr=(35, 41, 3), hlR=rz(0.8) @ L_, hrR=rz(-0.8) @ R_, cl=0, cr=0, tip='C', seed=223, horn=True), pose(lean=-0.1, y=3, spread=1.9, hl=(-34, 40, 3), hr=(34, 40, 3), hlR=rz(0.75) @ L_, hrR=rz(-0.75) @ R_, cl=0, cr=0, tip='C', seed=224, horn=True),
                 pose(lean=-0.02, y=1.6, spread=0.7, hl=(-27, 30, 5), hr=(27, 30, 5), hlR=rz(0.4) @ L_, hrR=rz(-0.4) @ R_, cl=0.2, cr=0.2, seed=225)]
    # 인력: 두 손을 앞으로 뻗어 줄을 감듯 번갈아 끌어온다 → 두 주먹을 가슴에 모아 → 터뜨린다
    A['pull'] = [pose(lean=0.12, hl=(-14, 30, 22), hr=(14, 31, 22), hlR=L_, hrR=R_, cl=0, cr=0, tip='R', seed=41), pose(lean=0.24, hl=(-13, 31, 27), hr=(13, 32, 28), hlR=L_, hrR=R_, cl=0, cr=0, tip='R', seed=42, horn=True),
                 pose(lean=0.08, hl=(-14, 31, 25), hr=(17, 29, 9), hlR=L_, hrR=R_, cl=0.1, cr=1, tip='R', seed=43), pose(lean=-0.04, hl=(-15, 30, 19), hr=(18, 29, 5), hlR=L_, hrR=R_, cl=0.5, cr=1, tip='R', seed=44, horn=True), pose(lean=0.08, hl=(-17, 29, 9), hr=(14, 31, 25), hlR=L_, hrR=R_, cl=1, cr=0.1, tip='R', seed=45), pose(lean=-0.04, hl=(-18, 29, 5), hr=(15, 30, 19), hlR=L_, hrR=R_, cl=1, cr=0.5, tip='R', seed=46, horn=True),
                 pose(lean=0.2, y=-2.4, spread=-0.2, hl=(-8, 29, 17), hr=(8, 29, 17), hlR=fist(1.2), hrR=fist(1.2), cl=1, cr=1, tip='C', seed=47, horn=True), pose(lean=-0.2, y=2.6, spread=1.2, hl=(-29, 46, 2), hr=(29, 46, 2), hlR=rz(0.5) @ L_, hrR=rz(-0.5) @ R_, cl=0, cr=0, tip='C', seed=48, horn=True), pose(lean=-0.06, y=1.2, spread=0.6, hl=(-26, 34, 4), hr=(26, 34, 4), hlR=rz(0.3) @ L_, hrR=rz(-0.3) @ R_, cl=0.2, cr=0.2, seed=49)]
    # 쇳조각: 바닥의 고철을 두 손으로 훑어 올려 → 어깨 너머로 젖혔다 → 내던지고 → 파란 손으로 줄을 잡듯 버티다 → 홱 잡아챈다
    A['scrap'] = [pose(y=-2, lean=0.24, hl=(-18, 9, 15), hr=(18, 9, 15), hlR=rx(-0.9), hrR=rx(-0.9), cl=0.35, cr=0.35, tip='B', seed=231), pose(lean=0.02, hl=(-21, 27, 11), hr=(21, 27, 11), hlR=rx(-0.9), hrR=rx(-0.9), cl=0.4, cr=0.4, spread=0.2, tip='B', seed=232), pose(y=1.5, lean=-0.22, hl=(-21, 45, -9), hr=(21, 45, -9), hlR=L_, hrR=R_, cl=0.35, cr=0.35, spread=0.4, tip='R', seed=233, horn=True),
                  pose(y=-1, lean=0.34, hl=(-12, 33, 29), hr=(12, 33, 29), hlR=L_, hrR=R_, cl=0, cr=0, tip='B', seed=234, horn=True), pose(lean=0.1, hl=(-22, 24, 2), cl=0.7, hr=(15, 38, 21), hrR=R_, cr=0.3, tip='R', seed=235), pose(lean=0.12, y=0.5, hl=(-22, 24, 2), cl=0.7, hr=(15, 39, 20), hrR=R_, cr=0.42, tip='R', seed=236, horn=True),
                  pose(lean=-0.26, roll=0.06, hl=(-20, 26, 10), cl=0.8, hr=(22, 38, -11), hrR=R_, cr=1, tip='R', seed=237, horn=True), pose(lean=-0.1, hl=(-21, 23, 7), cl=0.7, hr=(22, 32, -4), hrR=R_, cr=0.9, tip='R', seed=238)]
    # 두 자석: 두 손을 땅까지 내렸다가 → 무거운 것을 끌어 올리듯 머리 위로 → 내리꽂는다
    A['poles'] = [pose(y=-2, lean=0.2, hl=(-17, 8, 14), hr=(17, 8, 14), hlR=rx(-0.6), hrR=rx(-0.6), cl=0.4, cr=0.4, tip='B', seed=101), pose(y=0, lean=0.04, hl=(-19, 28, 12), hr=(19, 28, 12), hlR=rx(-0.9), hrR=rx(-0.9), cl=0.5, cr=0.5, spread=0.4, tip='B', seed=102),
                  pose(y=3, lean=-0.14, hl=(-15, 56, 5), hr=(15, 56, 5), hlR=L_, hrR=R_, cl=0.2, cr=0.2, spread=0.9, horn=True, tip='R', seed=103), pose(y=3.4, lean=-0.16, hl=(-14, 58, 4), hr=(14, 58, 4), hlR=L_, hrR=R_, cl=0.2, cr=0.2, spread=1.1, horn=True, tip='R', seed=104),
                  pose(y=-2.6, lean=0.3, hl=(-19, 11, 17), hr=(19, 11, 17), cl=1, cr=1, seed=105, horn=True), pose(y=-1.6, lean=0.18, hl=(-20, 14, 14), hr=(20, 14, 14), cl=1, cr=1, seed=106)]
    # 피뢰침: 한 손을 허리에 대고 다른 손을 하늘로 치켜든다 → 아래로 내리긋는다 → 지휘하듯 이쪽저쪽 가리킨다
    pt = lambda a: rz(a) @ L_
    A['rods'] = [pose(roll=0.03, lean=-0.02, hl=(-14, 21, 10), cl=1, hr=(15, 44, 6), hrR=R_, cr=0.6, tip='R', seed=241), pose(roll=0.07, lean=-0.14, y=1.5, hl=(-15, 21, 9), cl=1, hr=(11, 61, 3), hrR=R_, cr=0.1, spread=0.5, tip='R', seed=242, horn=True), pose(roll=0.07, lean=-0.16, y=2.2, hl=(-15, 21, 9), cl=1, hr=(11, 63, 3), hrR=R_, cr=0.1, spread=0.6, tip='R', seed=243, horn=True),
                 pose(lean=0.32, y=-2, hl=(-17, 23, 4), cl=1, hr=(17, 12, 22), hrR=rx(1.1), cr=0.1, tip='R', seed=244, horn=True), pose(lean=0.12, hl=(-17, 23, 5), cl=1, hr=(28, 32, 9), hrR=rz(-1.3), cr=0, tip='R', seed=245, horn=True), pose(lean=0.06, hl=(-17, 23, 5), cl=1, hr=(2, 33, 25), hrR=rz(1.2) @ R_, cr=0, tip='R', seed=246, horn=True)]
    # 전자기포: 두 손을 위아래 나란히 앞으로 (레일) · 손 사이에 번개가 모인다
    rl = rx(math.pi / 2)
    A['rail'] = [pose(lean=-0.02, hl=(-13, 32, 13), hr=(13, 25, 15), hlR=rl, hrR=rl, cl=0.3, cr=0.3, arcs=0, seed=50, rail=0.05, tip='B'), pose(lean=-0.04, hl=(-11, 34, 17), hr=(11, 24, 20), hlR=rl, hrR=rl, cl=0.1, cr=0.1, arcs=0, seed=51, rail=0.35, tip='B'), pose(lean=-0.08, hl=(-8, 34, 20), hr=(8, 24, 23), hlR=rl, hrR=rl, cl=0, cr=0, arcs=0, seed=52, rail=0.7, horn=True, tip='B'), pose(lean=-0.1, y=-1, hl=(-8, 34, 20), hr=(8, 24, 23), hlR=rl, hrR=rl, cl=0, cr=0, arcs=0, seed=53, rail=1, horn=True, tip='B'),
                 pose(lean=-0.36, y=-1, spread=0.3, hl=(-12, 38, 8), hr=(12, 26, 10), hlR=rx(1.1), hrR=rx(1.1), cl=0.2, cr=0.2, arcs=0, seed=54, tip='B', horn=True), pose(lean=-0.22, y=-1, hl=(-13, 35, 11), hr=(13, 25, 13), hlR=rx(1.2), hrR=rx(1.2), cl=0.3, cr=0.3, arcs=0, seed=55, tip='B')]
    # 제 몸 튕기기: 줄을 당기듯 몸을 뒤로 젖힌다 → 두 주먹을 앞세워 길게 누워 난다 → 벽에 철썩 들러붙어 → 손으로 밀며 떼어 낸다
    fly = dict(helm=(0, 47, 0), helmR=rx(-0.42), tass=-0.7, hlR=fist(1.35), hrR=fist(1.35), cl=1, cr=1)
    A['sling'] = [pose(lean=-0.2, hl=(-12, 33, 22), hr=(12, 33, 22), hlR=L_, hrR=R_, cl=0.7, cr=0.7, tip='B', seed=251), pose(lean=-0.42, y=-1, hl=(-11, 34, 24), hr=(11, 34, 24), hlR=L_, hrR=R_, cl=0.9, cr=0.9, coilR=rx(-0.3), tip='B', seed=252, horn=True),
                  pose(lean=0.62, y=1, hl=(-10, 34, 44), hr=(10, 34, 44), coilR=rx(0.75), arcs=2, seed=253, horn=True, tip='B', **fly), pose(lean=0.68, y=1.6, hl=(-9, 35, 45), hr=(11, 33, 43), coilR=rx(0.95), arcs=2, seed=254, tip='B', **fly),
                  pose(lean=0.3, y=1, spread=-0.35, helm=(0, 45, 5), helmR=rx(0.2), hl=(-19, 48, 17), hr=(19, 46, 17), hlR=L_, hrR=R_, cl=0, cr=0, seed=255, horn=True, tip='C'), pose(lean=0.22, y=0.4, spread=-0.2, helm=(0, 46, 3), hl=(-19, 44, 18), hr=(19, 43, 18), hlR=L_, hrR=R_, cl=0, cr=0, coilR=rx(0.3) @ rz(0.15), seed=256, tip='C'), pose(lean=0.1, y=0, helm=(0, 46.5, 1), roll=0.05, hl=(-19, 43, 18), hr=(19, 43, 18), hlR=L_, hrR=R_, cl=0.1, cr=0.1, coilR=rx(0.1) @ rz(-0.15), seed=257, tip='C'),
                  pose(lean=-0.34, y=1, spread=0.6, hl=(-24, 34, 3), hr=(24, 34, 3), cl=0.3, cr=0.3, coilR=rx(0.5), seed=258, tip='C')]
    # 고철 폭풍: 두 손이 서로 반대편에서 몸 둘레를 돈다
    A['storm'] = [pose(y=0.6 * sn(i, 8), spread=0.5, hl=(-25 * math.cos(i / 8 * math.tau), 33 + 5 * sn(i, 8), 4 + 17 * math.sin(i / 8 * math.tau)), hr=(25 * math.cos(i / 8 * math.tau), 33 - 5 * sn(i, 8), 4 - 17 * math.sin(i / 8 * math.tau)), hlR=L_, hrR=R_, cl=0.1, cr=0.1, horn=i % 3 == 0, sway=i / 8 * math.tau, seed=110 + i, tip='H') for i in range(8)]
    # 과열: 자력이 풀려 조각이 축 늘어진다 (빈틈) → 부르르 떨다가 → 조각이 도로 들러붙는다
    lo = {'core': 'hot', 'hot': True, 'eye': 'dead'}; sag = lambda j=0.0, **k: pose(**{**dict(y=-4, lean=0.32, roll=j * .05, o=lo, helm=(0, 45, 3), helmR=rx(0.25 + j * .06), pl=(-15, 34 + j * .5, 1), pr=(15, 34 - j * .5, 1), hl=(-20, 7.5, 10), hr=(20, 7.5, 10), hlR=rx(1.2) @ rz(2.9), hrR=rx(1.2) @ rz(-2.9), cl=0.3, cr=0.3, arcs=0, seed=62), **k})
    A['over'] = [pose(y=-2, lean=0.16, o=lo, hl=(-20, 13, 9), hr=(20, 13, 9), cl=0.4, cr=0.4, arcs=0, seed=61), sag(), sag(1), sag(-1, y=-4.4), pose(y=-2.6, lean=0.18, o={'core': 'hot', 'eye': 'glow'}, hl=(-20, 13, 9), hr=(20, 13, 9), cl=0.5, cr=0.5, arcs=2, seed=63), pose(y=0, lean=0.02, spread=0.3, hl=(-22, 19, 7), hr=(22, 19, 7), cl=0.8, cr=0.8, arcs=2, horn=True, seed=64)]
    # 숨 고르기: 낮게 가라앉아 두 손을 늘어뜨리고 천천히 오르내린다
    A['rest'] = [pose(y=-3 + 1.0 * sn(i, 4), lean=0.16 + 0.02 * sn(i, 4), helmR=rx(0.12), hl=(-19, 14 + sn(i, 4, -.15), 10), hr=(19, 14 + sn(i, 4, -.25), 10), cl=0.45, cr=0.45, arcs=0 if i % 2 else 2, sway=i / 4 * math.tau, seed=261 + i) for i in range(4)]
    # 비틀: 조각이 따로 논다 — 투구가 기울고 두 손이 허우적댄다
    A['dazed'] = [pose(y=-2 + sn(i, 4, .25), lean=0.1, roll=0.12 * sn(i, 4), o={'eye': 'dead', 'core': 'hot'}, helm=(1.5 * sn(i, 4), 46, 1), helmR=rz(-0.25 * sn(i, 4)) @ rx(0.1), coilR=rz(0.2 * sn(i, 4, .1)), hl=(-23, 17 + 5 * sn(i, 4, .1), 8), hr=(23, 17 - 5 * sn(i, 4, .1), 8), cl=0.3, cr=0.3, arcs=0, seed=271 + i) for i in range(4)]
    A['hit'] = [pose(y=0.5, lean=-0.26, roll=0.08, spread=0.6, helmR=rx(-0.15), hl=(-24, 27, -3), hr=(24, 30, -5), cl=0.2, cr=0.2, arcs=0, seed=71)]
    # 쓰러짐: 번개 핵이 꺼지고 자력이 풀려 조각이 와르르 떨어진다
    off = {'core': 'dead', 'eye': 'dead'}
    def fall(k, o): m = lambda a, b: a + (b - a) * k; e = k * k; f = lambda a, b: a + (b - a) * e; return pose(o=o, arcs=0, seed=80,
        y=0, lean=m(-0.1, 0.0), drop=e, helm=(f(0, 13), f(47, 8.5), f(1, 9)), helmR=rz(-1.25 * k) @ rx(0.3 * k), chest=(0, f(32.5, 10), 0), coil=(f(0, -10), f(20, 6), f(0, -9)), coilR=rz(1.45 * k),
        pl=(f(-15.5, -20), f(37.5, 4), f(0, 1)), pr=(f(15.5, 22), f(37.5, 4), f(0, -9)), plR=rz(0.22 + 0.5 * k), prR=rz(-0.22 - 0.4 * k), hl=(f(-20, -14), f(21, 5), f(7, 12)), hr=(f(20, 24), f(21, 5), f(7, 5)), hlR=rx(0.5 + 1.1 * k) @ rz(2.9), hrR=rx(0.5 + 1.1 * k) @ rz(-2.9), cl=0.35, cr=0.35)
    A['death'] = [pose(o={'core': 'glow'}, spread=1.4, y=2, lean=-0.15, hl=(-27, 30, 2), hr=(27, 30, 2), cl=0, cr=0, horn=True, seed=78), fall(0.45, {'core': 'hot', 'eye': 'dead'}), fall(0.75, off), fall(1.0, off), fall(1.0, off)]
    return A
def railfx(img, P):
    if P['rail']:
        a, b = scr(np.array(P['hl'], float) + [0, 0, 6]), scr(np.array(P['hr'], float) + [0, 0, 6]); m = (np.array(a) + b) / 2 + [2, 0]
        r = 1.2 + P['rail'] * 2.6
        for y in range(H):
            for x in range(W):
                d = math.hypot(x - m[0], y - m[1])
                if d <= r + 0.6: img[y, x] = (*PAL['glow'][3 if d < r * 0.5 else 2 if d < r * 0.85 else 1], 255)
        zig(img, a, m, P['seed'], 1.6); zig(img, m, b, P['seed'] + 9, 1.6)
    return img
def one(P): return railfx(render(P), P)

rel = lambda q: [int(round(q[0] - W / 2)), int(round(q[1] - H))]
if __name__ == '__main__':
    A = frames(); pv = sys.argv[1] if len(sys.argv) > 1 else None
    if pv: A = {k: A[k] for k in sys.argv[2].split(',')}
    flat = [(k, i, P) for k, L in A.items() for i, P in enumerate(L)]
    with Pool(4) as pool: ims = pool.map(one, [f[2] for f in flat], chunksize=1)
    N = max(len(L) for L in A.values()); rows = {k: r for r, k in enumerate(A)}
    sheet = Image.new('RGBA', (W * N, H * len(A)))
    for (k, i, _), im in zip(flat, ims): sheet.paste(Image.fromarray(im), (i * W, rows[k] * H))
    if pv: bg = Image.new('RGBA', sheet.size, (104, 112, 132, 255)); bg.alpha_composite(sheet); bg.resize((sheet.width * 2, sheet.height * 2), 0).save(pv); sys.exit()
    ed = os.path.join(HERE, '..', 'art', 'edit', 'u_lodestorm.png')
    if os.path.exists(ed): sheet = Image.open(ed).convert('RGBA')
    bot = sheet.getbbox(); print('여백', bot, '색', len(set(c for c in sheet.get_flattened_data() if c[3])))
    out = os.path.join(HERE, '..', 'public', 'assets', 'custom', 'lodestorm.png'); sheet.save(out)
    json.dump({'u_lodestorm': {'img': 'lodestorm.png', 'w': W, 'h': H, 'anims': {k: {'row': rows[k], 'n': len(L), 'tip': [rel(anchors(P)[P['tip']]) for P in L], 'pts': [rel(anchors(P)['L']) + rel(anchors(P)['R']) + rel(anchors(P)['H']) + rel(anchors(P)['C']) for P in L]} for k, L in A.items()}}}, open(os.path.join(HERE, 'sprites', 'lodestorm.json'), 'w'), ensure_ascii=False)
    import sprites; sprites.build_manifest()
