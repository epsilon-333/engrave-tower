"""잡몹: 처음 그림을 다듬어 그대로 입체로 옮기고 움직임을 뽑는다 (2026-12-23 사용자: 얼음 오우거를 보고 「이 과정을 모든 몬스터에게 다 해. 하나하나 정성스럽게」)
  바탕 그림은 art/source/first_mobs.png (처음 그림 · 다듬은 판). 새로 그리지 않는다.
  mob(이름, 바탕, 부위들, 동작 함수, …)  부위 = P(어디(다각형 · 상자 · 함수), at=관절, up=어미, z=앞뒤, …)  — 부위는 적힌 차례로 임자를 정하고 남은 칸은 'B'
  눈은 따로 떼어 다 찍은 뒤에 점으로 찍는다(언제나 같은 크기 · 얼굴 안) · 명암은 부위에 붙어 다닌다(kl 0) · 윤곽은 한 칸
  python3 mob_xxx.py 보기.png 이름,이름 [배]  ·  python3 mob_xxx.py all  (저장)"""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import lodestorm as L
from boss_puff import *
from boss3d import setup, scr
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); _J = json.load(open(ROOT + '/art/source/first_mobs.json')); _X = np.asarray(Image.open(ROOT + '/art/source/first_mobs.png').convert('RGBA')).astype(int)
INK_ = (34, 34, 34); N4 = ((0, 1), (1, 0), (0, -1), (-1, 0)); N8 = N4 + ((1, 1), (1, -1), (-1, 1), (-1, -1)); MOBS = {}
rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) if isinstance(c, str) else tuple(int(v) for v in c)
def src(k): x, y, w, h = _J[k]; a = _X[y:y + h, x:x + w]; return [[tuple(int(v) for v in a[r, c, :3]) if a[r, c, 3] > 127 else None for c in range(w)] for r in range(h)]
def inside(poly, x, y):      # 다각형 안인가 (칸 가운데)
    if callable(poly): return poly(x, y)
    if isinstance(poly[0], list): return any(inside(p, x, y) for p in poly)
    if len(poly) == 4 and not isinstance(poly[0], tuple): return poly[0] <= x <= poly[2] and poly[1] <= y <= poly[3]
    c = False; j = len(poly) - 1
    for i in range(len(poly)):
        (a, b), (p, q) = poly[i], poly[j]
        if (b > y) != (q > y) and x < (p - a) * (y - b) / (q - b) + a: c = not c
        j = i
    return c
def P(where, at, up='B', z=0, th=3.5, r=1.6, thin=0, soft=1, w=1, grow=None, src=None, dark=0, plant=0, layer=0, reach=99): return dict(reach=reach, plant=plant, layer=layer, where=where, at=at, up=up, z=z, th=th, r=r, thin=thin, soft=soft, w=w, grow=grow, src=src, dark=dark)
class Mob:
    def __init__(s, img, body, parts, eyes=None, recolor=None, noink=(), edit=None):
        """eyes = dict(p=부위, box=[(x, y, w, h)…], shut=감았을 때 줄 색) · recolor(색) → 색 · edit(그림칸) 몇 칸 손질"""
        G = src(img); G = edit(G) or G if edit else G; H, W = len(G), len(G[0]); s.eye = None; at = body['at']; s.AT = body.get('foot') or (at[0], H)
        out = lambda x, y: not (0 <= x < W and 0 <= y < H) or G[y][x] is None
        order = list(parts); own = [[None if out(x, y) else next((k for k in order if parts[k]['src'] is None and inside(parts[k]['where'], x, y)), 'B') for x in range(W)] for y in range(H)]
        lay = {}
        for k in order:      # 무기: 제 그림판으로 떼어 낸다 (몸과 맞닿은 외곽선은 양쪽 다 걷는다)
            if not parts[k].get('layer') or parts[k]['src']: continue
            on = lambda x, y: 0 <= x < W and 0 <= y < H and own[y][x] == k; lay[k] = [[G[y][x] if on(x, y) and not (G[y][x] == INK_ and not all(on(x + i, y + j) for i, j in N4)) else None for x in range(W)] for y in range(H)]
        if lay: G = [[None if own[y][x] in lay else G[y][x] for x in range(W)] for y in range(H)]; own = [[None if v in lay else v for v in l] for l in own]
        g = [r[:] for r in G]
        if eyes:
            px = {}; bx = eyes['box']; k0 = eyes['p']
            for a, b, w, h in bx:
                for y in range(b, b + h):
                    for x in range(a, a + w): px[x, y] = G[y][x]
            face = rgb(eyes['face']) if 'face' in eyes else max([(INK_, 0)] + list(_count(G[y + j][x + i] for (x, y) in px for i, j in N8 if (x + i, y + j) not in px and not out(x + i, y + j) and G[y + j][x + i] != INK_).items()), key=lambda t: t[1])[0]
            for (x, y) in px: g[y][x] = face; own[y][x] = k0
            ax, ay = bx[0][0], bx[0][1]; ln = rgb(eyes.get('shut', INK_)); sh = {}
            for a, b, w, h in bx:
                yy = b + h - 1 - (h > 2)
                for x in range(a, a + max(w, eyes.get('sw', min(2, w + 1)))): sh[x - ax, yy - ay] = ln
            bxs = [(a + w / 2, b + h / 2, {(x + .5 - a - w / 2, y + .5 - b - h / 2): px[x, y] for x in range(a, a + w) for y in range(b, b + h)}, {(x + .5 - a - w / 2, b + h - .5 - (h > 2) - b - h / 2): ln for x in range(a, a + eyes.get('sw', w))}) for a, b, w, h in bx]
            s.eye = (k0, bxs, eyes.get('free', 0))
        eyec = set() if not eyes else set(px)
        A = [r[:] for r in own]      # 외곽선: 바깥에 닿은 것 · 부위 사이의 것은 걷는다 (다시 그린다)
        for y in range(H):
            for x in range(W):
                if G[y][x] == INK_ and (x, y) not in eyec:
                    if any(out(x + i, y + j) for i, j in N4) and not body.get('keepink'): g[y][x] = None; continue
                    nb = {own[y + j][x + i] for i, j in N4 if not out(x + i, y + j) and G[y + j][x + i] != INK_}
                    if len(nb) > 1 or nb and own[y][x] not in nb: g[y][x] = None
                elif recolor and g[y][x]: g[y][x] = rgb(recolor(g[y][x]))
        T = {'B': body, **parts}; grids = {}
        for k, l in lay.items(): grids[k] = ([[c and (rgb(recolor(c)) if recolor and c != INK_ else c) for c in q] for q in l], [[k if c else '.' for c in q] for q in l])
        for k, d in parts.items():
            if d['src']:      # 다른 그림에서 가져온 부위 (무기): src=(그림, 옮길 x, y)
                q = d['src']; Q = [[c and (rgb(recolor(c)) if recolor and c != INK_ else c) for c in l] for l in src(q[0])]; g2 = [[None] * W for _ in range(H)]; a2 = [['.'] * W for _ in range(H)]; qo = lambda x, y: not (0 <= x < len(Q[0]) and 0 <= y < len(Q)) or Q[y][x] is None
                pad = max(0, len(Q[0]) + q[1] - W, 0); g2 = [[None] * (W + pad) for _ in range(H)]; a2 = [['.'] * (W + pad) for _ in range(H)]
                for y in range(len(Q)):
                    for x in range(len(Q[0])):
                        if Q[y][x] and inside(d['where'], x, y) and not (Q[y][x] == INK_ and any(qo(x + i, y + j) for i, j in N4)) and 0 <= y + q[2] < H and 0 <= x + q[1] < W + pad: g2[y + q[2]][x + q[1]] = tuple(int(v * d['dark']) for v in Q[y][x]) if d['dark'] and Q[y][x] != INK_ else Q[y][x]; a2[y + q[2]][x + q[1]] = k
                grids[k] = (g2, a2)
        pal = sorted({c for G_ in [g] + [q[0] for q in grids.values()] for r in G_ for c in r if c}); s.pal = pal; ix = {c: i for i, c in enumerate(pal)}
        cell = lambda G_: [[c and (f'x{ix[c] // 8}', ix[c] % 8) for c in r] for r in G_]
        todo = order[:]; s.names = ['B']
        while todo: q = next(k for k in todo if T[k].get('up', 'B') in s.names); todo.remove(q); s.names.append(q)      # 어미부터
        s.T = T; s.n = max(W, H); s.g = cell(g); LAB = label(s.g, lambda x, y: own[y][x]); tree = {}
        for k in s.names:
            d = T[k]; ext = list(d.get('grow') or []); q = dict(at=d['at'], dep=(d.get('z', 0), d.get('th', 5)), soft=d.get('soft', 1), w=d.get('w', 1), dark=0)
            if k != 'B': q['up'] = d['up']; ext.append((*d['at'], d['r'], d['r']))
            if k in grids: q['grid'], q['lab'] = cell(grids[k][0]), grids[k][1]
            for j, e in parts.items():
                if e['up'] == k and not e['src'] and not e['thin']: ext.append((*e['at'], e['r'], e['r']))      # 관절 자리는 어미도 채워 둔다 (돌려도 구멍이 안 난다)
            q['ext'] = ext or None; tree[k] = q
        s.layers = [k for k in s.names if T[k].get('layer')]; s.args = (s.g, LAB, s.AT, tree); s.noink = [(s.names.index(a), s.names.index(b)) for a, b in noink]; s.thin = [i for i, k in enumerate(s.names) if T[k].get('thin')]; s.PP = None
        s.shine = {tuple(c) for c in map(rgb, body.get('keep', []))}; s.LAB = LAB
    def ready(s):
        R = s.n; W = R * 2 + 44; H = R + 60; setup(W, H, W // 2, R + 34, {f'x{j}': [('#%02x%02x%02x' % c) for c in (s.pal[j * 8:j * 8 + 8] + s.pal[-1:] * 8)[:8]] for j in range((len(s.pal) + 7) // 8)}, outline=INK_, yaw=0, pitch=0, rim=()); L.NOINK = {tuple(sorted(q)) for q in s.noink}
        if not s.PP:
            s.PP = Puppet(*s.args)
            for v in s.PP.P.values(): v.kl = 0; v.kz = 0
        return s
    def plant(s, ps, k, fall):      # 땅을 딛는 부위(plant)는 몸이 움직여도 제자리: 자세에 적은 값 = 땅에서 잰 값
        for q in s.names:
            if q + '_' in k: ab = k[q + '_']; ps.pop(q + '_', None)
            elif s.T[q].get('plant') and not fall: ab = k.get(q, ())
            else: continue
            ab = tuple(ab) + (0,) * (6 - len(ab)); d = s.args[3]; at, u = d[q]['at'], d[q]['up']; J = s.PP.joints(ps); hp = V(at[0] - s.AT[0], s.AT[1] - at[1], 0); hu = V(d[u]['at'][0] - s.AT[0], s.AT[1] - d[u]['at'][1], 0); o, Q = J[u]; o = o + Q @ (hp - hu); e = sum(ps[v][2] for v in s.chain(u))
            e2 = s.T[q].get('reach', 99); dx = hp[0] + ab[0] - o[0]; dx = max(-e2, min(e2, dx))      # 다리는 몸에서 이만큼까지만 벌어진다 (떨어지지 않게)
            ps[q] = (dx if q + '_' not in k else hp[0] + ab[0] - o[0], hp[1] + ab[1] - o[1], ab[2] - e, ab[3], ab[4], ab[5])
    def chain(s, q):
        l = [q]
        while s.args[3][l[-1]].get('up'): l.append(s.args[3][l[-1]]['up'])
        return l
    def render(s, k):
        s.ready(); PP = s.PP; k = dict(k); eye = k.pop('eye', 1); sx, sy = k.pop('sq', (1, 1)); hide = k.pop('hide', ()); fx = k.pop('fx', None); fall = k.pop('fall', 0); gnd = k.pop('gnd', None); gone = k.pop('gone', 0); legs = k.pop('legs', None)
        if gnd is not None: b = list(k.get('B', (0, 0))) + [0] * 6; k['B'] = (b[0], b[1] + 16, *b[2:6])      # 넉넉히 띄워 찍고 → 가장 낮은 칸을 땅에 맞춘다
        ps = PP.pose(**k); s.plant(ps, k, fall)
        p, J = PP.parts(ps); GONE = ([(lambda v: np.full(len(v), 9.), 'x0')], V(0, -500, 0), I3, 1); square = lambda Q: min(abs(np.arctan2(Q[1, 0], Q[0, 0]) - t * pi / 2) for t in (-2, -1, 0, 1, 2)) < .03
        def take(show):      # 무기(layer)는 몸과 따로 찍어 겹친다 — 몸과 주먹 사이가 메워져 없던 팔이 생기지 않게
            q = [v if (s.names[i] in s.layers) == show and s.names[i] not in hide else GONE for i, v in enumerate(p)]
            return tidy(*L.down(*L.march(ground(q))), s.thin + [i for i, q in enumerate(s.names) if square(J[q][1])], s.shine)
        im, part = take(False); im, part = plug(im, part, s.T['B'].get('fill', 3), s.T['B'].get('dark'))
        if legs: im, part = s.walk(im, part, legs, k.get('B', (0, 0)))
        if (sx, sy) != (1, 1): im, part = squash(im, part, sx, sy)
        if fx: im, part = flow(im, part, fx)
        if s.eye and eye:
            k0, bxs, free = s.eye; o, Q = J[k0]; o0, Q0 = PP.J0[k0]; M = Q @ Q0.T; rz = np.arctan2(M[1, 0], M[0, 0]); t = int(round(rz / (pi / 2))); near = abs(rz - t * pi / 2) < .4; c, d = (1, 0, -1, 0)[t % 4], (0, 1, 0, -1)[t % 4]; px = {}; X0 = None      # 눈은 언제나 반듯하게: 얼굴이 누우면 눈도 눕는다
            for cx, cy, a, b in bxs:
                q = V(cx - s.AT[0], s.AT[1] - cy, 0); e = o + M @ (q - V(o0[0], o0[1], 0)); u, v = scr(V(e[0] * sx, e[1] * sy, 0))
                if fx: a_, b_ = fx(np.array([u - L.CX]), np.array([L.FOOT - v])); u += float(np.rint(a_)[0] if np.ndim(a_) else a_); v -= float(np.rint(b_)[0] if np.ndim(b_) else b_)
                if X0 is None: X0 = (u, v, cx, cy)
                elif near: i, j = cx - X0[2], cy - X0[3]; u, v = X0[0] + c * i + d * j, X0[1] - d * i + c * j
                for (i, j), col in (b if eye == 2 else a).items(): px[int(np.floor(u + c * i + d * j + 1e-6)), int(np.floor(v - d * i + c * j + 1e-6))] = col
            eyes(im, part, s.names.index(k0), 0, 0, px, 8 if free else 3)
        if gnd is not None: d = L.FOOT - gnd - 1 - np.nonzero((im[..., 3] > 0).any(1))[0].max() + 1; im = np.roll(im, d, 0); part = np.roll(part, d, 0)
        if gone: im = fade(im, part, gone)
        if s.layers and any(k not in hide for k in s.layers):
            w, wp = take(True)
            if gnd is not None: w = np.roll(w, L.FOOT - 1 - np.nonzero((w[..., 3] > 0).any(1))[0].max(), 0)      # 놓친 물건도 땅에
            back = ps[s.layers[0]][5] < 0; on = w[..., 3] > 0; on = on & (im[..., 3] == 0) if back else on; im = np.where(on[..., None], w, im)
        return im
def _walk(s, im, part, legs, B):
    """다리: 엉덩이 · 어깨는 몸에 붙은 채 발만 내딛고 무릎이 굽는다 (조각째 밀면 몸에서 끊긴다). legs = [(부위, 뒤로 물린 칸(안쪽 다리), 발 x, 발 높이, 무릎, 발 줄 수)]"""
    H, W = part.shape; on = part >= 0; far = np.zeros_like(on); near = np.zeros_like(on); col = np.zeros((H, W, 3), int); col[on] = im[on][:, :3]; bx, by = int(B[0]), int(B[1]); X0 = L.CX - s.AT[0]; Y0 = L.FOOT - s.AT[1]
    for back in (1, 0):
        for k, off, dx, up, knee, fr in legs:
            if bool(off) != bool(back): continue
            c = s.leg[k]; vs = [tuple(v) for v in c.values()]; mid = max(set(vs), key=vs.count)      # 안쪽 다리는 그늘이라 밝은 점이 없다
            if back: c = {q: (mid if sum(v) > sum(mid) else v) for q, v in c.items()}
            ys = sorted({y for x, y in c}); y0, y1 = ys[0], ys[-1]; n = y1 - y0 + 1; top = y0 - by; bot = y1 - up; m = max(1, bot - top + 1); f = min(fr, m)
            for r in range(m):
                sr = y1 - (m - 1 - r) if r >= m - f else y0 + int(r * (n - f) / max(1, m - f)); t = 1 if r >= m - f else r / max(1, m - f); x_ = int(round(bx * (1 - t) + dx * t + knee * np.sin(np.pi * t))) + off
                for (x, y), v in c.items():
                    if y != sr: continue
                    u, w = int(Y0 + top + r), int(X0 + x + x_)
                    if back:
                        if on[u, w]: continue
                        far[u, w] = True; col[u, w] = [int(q * .66) for q in v]
                    else: near[u, w] = True; far[u, w] = False; col[u, w] = v
    sh = lambda m, a, b: np.roll(np.roll(m, a, 0), b, 1); body = on | near; far &= ~body; edge = far & np.logical_or.reduce([sh(body, a, b) for a, b in N4]); allm = body | far
    out = np.zeros_like(im); out[allm, :3] = col[allm]; out[allm, 3] = 255; out[edge] = (*INK_, 255); out[np.logical_or.reduce([sh(allm, a, b) for a, b in N4]) & ~allm] = (*INK_, 255); pt = np.where(on, part, np.where(allm, 0, -1)); return out, pt
Mob.walk = _walk
def _count(it):
    c = {}
    for v in it: c[v] = c.get(v, 0) + 1
    return c
def tidy(img, part, thin, shine):
    """바깥 외곽선을 걷고 → 혹(2×2 덩이에 못 드는 칸 · 가는 부위는 그대로) 깎기 · 파인 칸 메우기 · 외톨이 점 → 외곽선 한 겹"""
    on = part >= 0; sh = lambda m, a, b: np.roll(np.roll(m, a, 0), b, 1); th = np.isin(part, thin); q = np.zeros(on.shape, bool)
    for c in (0, -1):
        for d in (0, -1): q |= sh(on & sh(on, 1, 0) & sh(on, 0, 1) & sh(on, 1, 1), c, d)
    on &= q | th; out = np.where(on[..., None], img, 0).astype(np.uint8); pt = np.where(on, part, -1)
    for y, x in zip(*np.nonzero(~on & (sum(sh(on, a, b).astype(int) for a, b in N4) >= 3))):
        a, b = next((a, b) for a, b in N4 if on[y - a, x - b]); out[y, x], pt[y, x], on[y, x] = out[y - a, x - b], pt[y - a, x - b], True
    # 부위 하나에서 떨어져 나온 외톨이 덩이(넷 이하)는 지운다
    seen = np.zeros(on.shape, bool)
    for y0, x0 in zip(*np.nonzero(on)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; g = []; seen[y0, x0] = True
        while st:
            y, x = st.pop(); g.append((y, x))
            for a, b in N8:
                u = (y + a, x + b)
                if on[u] and not seen[u]: seen[u] = True; st.append(u)
        if len(g) <= 3:
            for u in g: on[u] = False; out[u] = 0; pt[u] = -1
    ol = on & (out[..., :3] != np.array(INK_)).any(-1); out[np.logical_or.reduce([sh(ol, a, b) for a, b in N4]) & ~on] = (*INK_, 255); return out, pt
def squash(im, pt, sx, sy):      # 납작 · 길쭉 (물렁한 몸): 외곽선 안쪽만 늘이고 다시 두른다
    H, W = pt.shape; ys, xs = np.mgrid[0:H, 0:W]; F = L.FOOT; u = np.clip(np.floor((xs + .5 - L.CX) / sx + L.CX), 0, W - 1).astype(int); top = F - np.nonzero((pt >= 0).any(1))[0].min() if sy < 0 else 0; v = np.clip(np.floor(F - ((F - ys - .5) / sy + top)), 0, H - 1).astype(int); p = pt[v, u]; o = np.where((p >= 0)[..., None], im[v, u], 0).astype(np.uint8); on = p >= 0
    o[np.logical_or.reduce([np.roll(np.roll(on, a, 0), b, 1) for a, b in N4]) & ~on] = (*INK_, 255); return o, p
def plug(im, pt, n, dark=None):      # 부위가 벌어지며 뚫린 작은 구멍(배경이 비치는 곳)을 먹색으로 메운다
    air = im[..., 3] == 0; H, W = air.shape; seen = ~air; im = im.copy()
    for y0, x0 in zip(*np.nonzero(air)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; g = []; seen[y0, x0] = True; edge = False
        while st:
            y, x = st.pop(); g.append((y, x))
            for a, b in N4:
                u = (y + a, x + b)
                if not (0 <= u[0] < H and 0 <= u[1] < W): edge = True
                elif not seen[u]: seen[u] = True; st.append(u)
        if not edge and len(g) <= n:
            for u in g: im[u] = (*INK_, 255)
    if dark:      # 고개를 떨구면 드러나는 몸 속은 새까만 구멍이 아니라 그늘진 바위로 (둘레 여덟 칸이 모두 먹색인 칸)
        k = (im[..., :3] == INK_).all(2) & (im[..., 3] > 0); s8 = np.logical_and.reduce([np.roll(np.roll(k, a, 0), b, 1) for a in (-1, 0, 1) for b in (-1, 0, 1)]); q = np.logical_or.reduce([np.roll(np.roll(s8, a, 0), b, 1) for a, b in ((0, 0), *N4)]) & k; im[q] = (*dark, 255)
    return im, pt
def fade(im, pt, t):      # 스러진다 (혼 · 불 · 바람): 덩이째 떨어져 나가 위로 흩어진다 (눌러 찌그러뜨리지 않는다)
    H, W = pt.shape; ys, xs = np.nonzero(pt >= 0); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); g = np.random.RandomState(7).rand(H // 4 + 2, W // 4 + 2); o = np.zeros_like(im); cx = (x0 + x1) / 2
    for y, x in zip(ys, xs):
        a, b = (y + (x // 4 % 2) * 2) // 4, x // 4; n = .65 * g[a, b] + .35 * (y1 - y) / max(1, y1 - y0)      # 위쪽 덩이부터
        if n > 1.02 - t: continue
        k = max(0, n - (.72 - t)) / .3; up = int(round(k * 5)); sx = int(round(k * 2 * np.sign(b * 4 + 2 - cx)))
        if 0 <= y - up and 0 <= x + sx < W: o[y - up, x + sx] = im[y, x]
    on = o[..., 3] > 0; q = sum(np.roll(np.roll(on, a, 0), b, 1).astype(int) for a, b in N4); on &= q >= 2; o[~on] = 0
    o[np.logical_or.reduce([np.roll(np.roll(on, a, 0), b, 1) for a, b in N4]) & ~on] = (*INK_, 255); return o
def flow(im, pt, fx):      # 출렁임: fx(x, y) → (옆으로, 위로) 몇 칸 옮길지 (x는 몸 가운데에서 · y는 발밑에서 위로) — 줄째 옮겨 도트가 깨지지 않는다
    H, W = pt.shape; ys, xs = np.mgrid[0:H, 0:W]; a, b = fx(xs + .5 - L.CX, L.FOOT - ys - .5); a = np.rint(np.broadcast_to(a, pt.shape)).astype(int); b = np.rint(np.broadcast_to(b, pt.shape)).astype(int); u, v = np.clip(xs - a, 0, W - 1), np.clip(ys + b, 0, H - 1); p = pt[v, u]; o = np.where((p >= 0)[..., None], im[v, u], 0).astype(np.uint8); on = p >= 0
    o[np.logical_or.reduce([np.roll(np.roll(on, a, 0), b, 1) for a, b in N4]) & ~on] = (*INK_, 255); return o, p
def css(f):      # 화면 색 바꾸기(CSS filter)와 같은 셈 — 색만 다른 형제 몬스터용
    import re
    ops = [(n, float(v.replace('deg', ''))) for n, v in re.findall(r'([a-z-]+)\(([^)]+)\)', f)]
    def go(c):
        v = np.array(c, float) / 255
        for n, a in ops:
            if n == 'brightness': v = v * a
            elif n == 'contrast': v = (v - .5) * a + .5
            else:
                if n == 'hue-rotate': t = a * pi / 180; C, Z = cos(t), sin(t); M = np.array([[.213, .715, .072]] * 3) + C * np.array([[.787, -.715, -.072], [-.213, .285, -.072], [-.213, -.715, .928]]) + Z * np.array([[-.213, -.715, .928], [.143, .14, -.283], [-.787, .715, .072]])
                elif n == 'saturate': M = np.array([[.213, .715, .072]] * 3) * (1 - a) + np.eye(3) * a
                elif n == 'grayscale': M = np.array([[.2126, .7152, .0722]] * 3) * a + np.eye(3) * (1 - a)
                elif n == 'sepia': M = np.array([[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]]) * a + np.eye(3) * (1 - a)
                v = M @ v
            v = np.clip(v, 0, 1)
        return tuple(int(round(q * 255)) for q in v)
    return go
def eyes(img, part, H, x, y, px, lim=3):      # 눈: 모두 얼굴 안에 온전히 들어올 때까지 안쪽으로 옮긴다
    x, y = int(round(x)), int(round(y)); h, w = part.shape
    ok = lambda X, Y: sum(1 for a, b in px if 0 <= Y + b < h and 0 <= X + a < w and part[Y + b, X + a] == H)
    n = len(px); c = [(-(ok(x + a, y + b) == n), abs(a) + abs(b) * 1.5, a, b) for a in range(-lim, lim + 1) for b in range(-2, 3) if ok(x + a, y + b) == n]
    if not c: return
    _, _, a, b = min(c)
    for (i, j), col in px.items(): img[y + b + j, x + a + i] = (*col, 255)
def fallback(a=pi / 2, x=(-2, -3, -5, -5), eye=2, mid=.45, **k):      # 통째로 넘어간다 (a: pi/2 뒤로 눕기 · pi 뒤집혀 배를 보이기) — 누르지 않는다. k[부위] = 다섯 장면 값
    l = [dict(B=(x[0], 0)), dict(B=(x[1], 2, a * mid * .5), gnd=3), dict(B=(x[2], 0, a * (mid + .3)), gnd=2), dict(B=(x[3], 0, a), gnd=1), dict(B=(x[3], 0, a), gnd=0)]
    for i, d in enumerate(l):
        d['eye'] = eye; d.update({p: v[i] for p, v in k.items()})
        if i: d['fall'] = 1
    return l
def mob(name, m, anims, **art): MOBS[name] = (m, anims, art)
def _one(a):
    n, k, i = a; m, A, _ = MOBS[n]; return m.render(A[k][i])
ROWS = ('idle', 'run', 'attack', 'hit', 'death')
def shoot(names, pool):
    out = {}; job = [(n, k, i) for n in names for k in ROWS for i in range(len(MOBS[n][1][k]))]
    for j, im in zip(job, pool.map(_one, job, chunksize=4)): out.setdefault(j[0], {}).setdefault(j[1], []).append(im)
    return out
def crop(rows):      # 모든 장면에 맞는 가장 작은 칸 (몸 가운데는 칸 가운데)
    al = np.logical_or.reduce([im[..., 3] > 0 for l in rows.values() for im in l]); ys, xs = np.nonzero(al); W = al.shape[1]; cx = W // 2; F = al.shape[0] - 26; w = max(cx - xs.min(), xs.max() + 1 - cx) + 1; y0, y1 = ys.min() - 1, max(ys.max() + 2, 0)
    return {k: [im[y0:y1, cx - w:cx + w] for im in l] for k, l in rows.items()}, y1
def run():
    a = sys.argv[1:]
    if a and a[0].endswith('.png'):
        names = a[1].split(',') if len(a) > 1 and a[1] != 'all' else list(MOBS); z = int(a[2]) if len(a) > 2 else 3
        with Pool(4) as pool: R = shoot(names, pool)
        strips = []
        for n in names:
            r, _ = crop(R[n]); l1 = r['idle'][:1] + r['idle'][4:5] + r['run'] + r['hit'][:1]; l2 = r['attack'] + r['death']; h = l1[0].shape[0]; X = 1; col = []
            for a_, b_ in zip(l1, l2): xs = np.nonzero((a_[..., 3] > 0).any(0) | (b_[..., 3] > 0).any(0))[0]; col.append((X, xs.min(), xs.max() + 1)); X += xs.max() + 4 - xs.min()
            s = Image.new('RGBA', (X, h * 2), (104, 112, 132, 255))
            for j, l in enumerate((l1, l2)):
                for (x, lo, hi), im in zip(col, l): f = Image.fromarray(im[:, lo:hi]); s.paste(f, (x, j * h), f)
            strips.append(s)
        o = Image.new('RGBA', (max(s.width for s in strips), sum(s.height + 2 for s in strips)), (60, 64, 80, 255)); y = 0
        for s in strips: o.paste(s, (0, y)); y += s.height + 2
        o.resize((o.width * z, o.height * z), 0).save(a[0]); print(o.size, names); return
    names = list(MOBS) if not a or a[0] == 'all' else a[0].split(',')
    with Pool(4) as pool: R = shoot(names, pool)
    for n in names:
        r, y1 = crop(R[n]); h, w = r['idle'][0].shape[:2]; N = max(len(l) for l in r.values()); s = Image.new('RGBA', (w * N, h * len(ROWS)))
        for j, k in enumerate(ROWS):
            for i, im in enumerate(r[k]): s.paste(Image.fromarray(im), (i * w, j * h))
        foot = MOBS[n][0].n + 34; ed = f'{ROOT}/art/edit/u_f3{n}.png'
        if os.path.exists(ed): s = Image.open(ed).convert('RGBA')
        s.save(f'{ROOT}/public/assets/custom/f3_{n}.png', optimize=True); art = {'fy': int(y1 - foot), **MOBS[n][2]}
        json.dump({f'u_f3{n}': {'img': f'f3_{n}.png', 'w': w, 'h': h, 'art': art, 'anims': {k: {'row': j, 'n': len(r[k])} for j, k in enumerate(ROWS)}}}, open(f'{ROOT}/tools/sprites/f3_{n}.json', 'w'), ensure_ascii=False); print(n, (w, h), art)
