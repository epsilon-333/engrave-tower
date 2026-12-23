"""처음 몬스터 그림을 모양 · 자세 · 색 그대로 두고 다듬기만 한다 (2026-12-23 사용자: 「다 처음이 낫네. 다듬기만 해서 줘봐. 외곽선 두께 같은 거 통일」)
 1) 외곽선 색은 플레이어와 같은 #222222  2) 두께는 한 칸: 겹친 줄 · 계단마다 붙은 군더더기 칸을 걷고, 색이 바깥에 드러난 곳은 한 칸 두른다
 3) 거의 같은 색은 하나로  4) 혼자 튀는 칸은 둘레 색으로 (눈 · 이빨 · 빛은 그대로)"""
import numpy as np
from collections import Counter
from PIL import Image
INK = (34, 34, 34); N4 = ((1, 0), (-1, 0), (0, 1), (0, -1)); N8 = N4 + ((1, 1), (1, -1), (-1, 1), (-1, -1))
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
def dist(a, b): m = (a[0] + b[0]) / 2; r, g, l = a[0] - b[0], a[1] - b[1], a[2] - b[2]; return ((2 + m / 256) * r * r + 4 * g * g + (2 + (255 - m) / 256) * l * l) ** .5
def merge(frames, near=34, dark=27):
    """모든 장면의 색을 세어 거의 같은 색을 많이 쓰인 쪽으로 · 거의 검은색은 외곽선 색으로"""
    c = Counter(v for g in frames for v in g.values()); mp = {}; keep = []
    for v, n in c.most_common():
        if lum(v) < dark: mp[v] = INK; continue
        k = next((q for q in keep if dist(q, v) < near), None); mp[v] = k or v
        if not k: keep.append(v)
    return mp
def ring(g):      # 색이 바깥에 드러난 칸만 한 칸 두른다
    g = dict(g)
    for q in [(x + a, y + b) for (x, y), v in list(g.items()) if v != INK for a, b in N4 if (x + a, y + b) not in g]: g[q] = INK
    return g
SHIFT = []
def attach(g, fix=None):      # 몸에서 떨어져 뜬 무기는 외곽선이 맞닿을 때까지 몸 쪽으로 (세로로 긴 조각만)
    left = set(g); C = []
    while left:
        st = [left.pop()]; c = set(st)
        while st:
            x, y = st.pop()
            for a, b in N8:
                q = (x + a, y + b)
                if q in left: left.discard(q); c.add(q); st.append(q)
        C.append(c)
    C.sort(key=len); body = C.pop()
    for c in C:
        xs = [q[0] for q in c]; ys = [q[1] for q in c]
        if len(c) < 8 or max(ys) - min(ys) < 2 * (max(xs) - min(xs)) - 1: continue
        d = -1 if min(xs) > max(q[0] for q in body if min(ys) <= q[1] <= max(ys)) else 1; k = 0
        while k < 4 and not any((x + d * (k + 1), y) in body for x, y in c): k += 1
        k = k + 1 if fix is None else fix; SHIFT.append(k); new = {(x + d * k, y): g.pop((x, y)) for x, y in c}; g.update({q: v for q, v in new.items() if not (q in g and v == INK)})
    return g
def line(g):
    D = lambda q: g.get(q) == INK; C = lambda q: q in g and g[q] != INK; g = dict(g)
    for _ in range(3):      # 겹친 외곽선 걷기
        rm = []
        for (x, y), v in g.items():
            if v != INK or not any((x + a, y + b) not in g for a, b in N4) or any(C((x + a, y + b)) for a, b in N4): continue
            if any(D((x + a, y)) and D((x, y + b)) and D((x + a, y + b)) for a in (1, -1) for b in (1, -1)): rm.append((x, y)); continue
            for a in (1, -1):
                for b in (1, -1):
                    q = (x + a, y + b)
                    if C(q) and D((x + a, y)) and D((x, y + b)):      # 모서리 칸: 곧은 변이 길면 네모 모서리로 두고, 계단이면 걷는다
                        run = lambda t: next((i for i in range(1, 9) if t(i)), 9)
                        h = run(lambda i: not C((q[0] + a * i, q[1])) or C((q[0] + a * i, q[1] - b))); w = run(lambda i: not C((q[0], q[1] + b * i)) or C((q[0] - a, q[1] + b * i)))
                        if min(h, w) <= 2 or h + w < 8: rm.append((x, y))
        if not rm: break
        for q in rm: g.pop(q, None)
    for q in [(x + a, y + b) for (x, y), v in list(g.items()) if v != INK for a, b in N4 if (x + a, y + b) not in g]: g[q] = INK
    return g
def fill(g, big=10):      # 구멍: 몸에 갇힌 작은 빈칸 · 한 칸 너비로 파인 홈을 외곽선 색으로 메운다
    g = dict(g); xs = [q[0] for q in g]; ys = [q[1] for q in g]; X0, X1, Y0, Y1 = min(xs) - 1, max(xs) + 1, min(ys) - 1, max(ys) + 1
    for _ in range(4):
        add = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1) if (x, y) not in g and sum((x + a, y + b) in g for a, b in N4) >= 3]
        for q in add: g[q] = INK
        if not add: break
    left = {(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)} - set(g)
    while left:
        st = [left.pop()]; c = set(st)
        while st:
            x, y = st.pop()
            for a, b in N4:
                q = (x + a, y + b)
                if q in left: left.discard(q); c.add(q); st.append(q)
        if len(c) <= big and (X0, Y0) not in c:
            for q in c: g[q] = INK
    return g
def orphan(g, lim=150):
    o = dict(g)
    for (x, y), v in g.items():
        if v == INK: continue
        nb = [g.get((x + a, y + b)) for a, b in N8]
        if v in nb: continue
        q = Counter(c for c in (g.get((x + a, y + b)) for a, b in N4) if c and c != INK).most_common(1)
        if q and dist(q[0][0], v) < lim and lum(v) < 200: o[x, y] = q[0][0]
    return o
def polish(anims, near=34, light=False):
    """{줄: [그림]} → 다듬은 {줄: [그림]} (둘레에 두 칸 여유) · light: 0x72 바탕이라 이미 한 칸인 그림은 드러난 무기만 두른다"""
    G = {k: [{(x + 2, y + 2): tuple(int(v) for v in a[y, x, :3]) for y, x in zip(*np.nonzero(a[..., 3] > 127))} for a in map(np.asarray, l)] for k, l in anims.items()}; mp = merge([g for l in G.values() for g in l], near); out = {}; SHIFT.clear()
    if light:      # 무기를 옮기는 칸 수는 모든 장면에서 같게
        for l in G.values():
            for g in l: attach(ring(g))
    fix = min(SHIFT) if SHIFT else None
    for k, l in G.items():
        out[k] = []
        for im, g in zip(anims[k], l):
            g = attach(ring(g), fix) if light else fill(line(fill(orphan({q: mp[v] for q, v in g.items()})))); r = np.zeros((im.height + 4, im.width + 4, 4), np.uint8)
            for (x, y), v in g.items(): r[y, x] = (*v, 255)
            out[k].append(Image.fromarray(r))
    return out
