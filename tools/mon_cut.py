# 사용자가 준 몬스터 시트(art/source/sheet_monsters_v1.webp · 8줄 × 2묶음 × 4장)에서 고른 몬스터만 도트 한 칸씩 딴다
#   2026-12-12 사용자: 버섯 · 박쥐만 쓴다 + 작은 고블린을 황금색으로 바꿔 보물 고블린에
#   python3 tools/mon_cut.py [--preview 미리보기.png]
#   결과: public/assets/custom/mons_v1.png + tools/sprites/user_mons.json(u_<id>) → sprites.json
import json, os, sys
import colorsys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
sys.path.insert(0, HERE)
from sprites import meta_path, build_manifest
from boss_cut import grid_fit, dot_size

SRC = os.path.join(ROOT, 'art', 'source', 'sheet_monsters_v1.webp')
# 몬스터 → (줄, 묶음 0 왼쪽 / 1 오른쪽)
PICK = {'shroom': (3, 0), 'bat': (0, 1)}
# 한 몬스터의 동작 시트 (배경 투명 · 줄마다 4장 · 얼음 오우거 공격은 앞 두 장만: 휘두르는 두 장은 쓰지 않는다 · 사용자): 줄 → 동작 이름 · 쓸 장 (2026-12-12 사용자: 얼음 오우거)
FULL = {
  # 2026-12-12 사용자 새 시트: 서기 · 내려치기 · 얼음 던지기 · 맞음+쓰러짐 (걷기 줄이 없어 서기를 걷기로)
  'iceGolem': ('sheet_ice_ogre_v2.webp', [(0, 'idle', [0, 1, 2, 3]), (0, 'run', [0, 1, 2, 3]), (1, 'attack', [0, 1, 2, 3]), (3, 'death', [1, 2, 3])], 7.2),  # 맞음 · 던지기 그림은 쓰지 않는다 (사용자)
  # 2026-12-12 사용자 시트: 바위 골렘 · 덩굴 정령(식인꽃) — 서기 · 공격 · 던지기/쏘기 · 쓰러짐 (맞음은 쓰러짐 첫 장)
  # 2026-12-12 사용자: 미궁의 군주 = 미노타우로스 (던지기 · 맞음은 쓰지 않는다)
  'labyrinthLord': ('sheet_minotaur.webp', [(0, 'idle', [1, 2, 1, 2]), (0, 'run', [1, 2, 1, 2]), (1, 'attack', [0, 1, 2, 3]), (3, 'death', [1, 2, 3])], 8.4),
  'rockGolem': ('sheet_stone_golem.webp', [(0, 'idle', [0, 1, 2, 3]), (0, 'run', [0, 1, 2, 3]), (1, 'attack', [0, 1, 2, 3]), (2, 'cast', [0, 1, 2, 3]), (3, 'hit', [0]), (3, 'death', [0, 1, 2, 3])], 7.2),
  'vineSpirit': ('sheet_maneater.webp', [(0, 'idle', [0, 1, 2, 3]), (0, 'run', [0, 1, 2, 3]), (1, 'attack', [0, 1, 2, 3]), (2, 'cast', [0, 1, 2, 3]), (3, 'hit', [0]), (3, 'death', [0, 1, 2, 3])], 7.2),
}
OUTLINE = (20, 14, 18)


def runs(a, minw=10):
    r, s = [], None
    for i, v in enumerate(list(a) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s > minw: r.append((s, i))
            s = None
    return r


BG_MIN = 185
def is_bg(c):  # 바둑판 배경: 밝은 회색 · 흰색
    if BG_MIN > 250: return min(c) > 250
    return min(c) > 185 and max(c) - min(c) < 22


def cut_cell(A, d0):
    d, ox, oy = grid_fit(A, d0)
    nw, nh = int((A.shape[1] - ox) // d), int((A.shape[0] - oy) // d)
    im = Image.new('RGBA', (nw, nh), (0, 0, 0, 0)); px = im.load()
    for j in range(nh):
        for i in range(nw):
            cx, cy = ox + (i + 0.5) * d, oy + (j + 0.5) * d
            b = A[int(cy - d * 0.3):int(cy + d * 0.3) + 1, int(cx - d * 0.3):int(cx + d * 0.3) + 1].reshape(-1, 3)
            c = tuple(int(v) for v in np.median(b, 0))
            if not is_bg(c): px[i, j] = c + (255,)
    cut_cell.grid = (d, ox, oy)
    return im, d


def quantize(frames, n):
    cols = np.array([px[:3] for f in frames for px in f.getdata() if px[3]], float)
    P = [cols[cols.sum(1).argsort()[len(cols) // 2]]]
    while len(P) < n: P.append(cols[((cols[:, None] - np.array(P)[None]) ** 2).sum(2).min(1).argmax()])
    P = np.array(P, float)
    for _ in range(25):
        lab = ((cols[:, None] - P[None]) ** 2).sum(2).argmin(1)
        P = np.array([cols[lab == k].mean(0) if (lab == k).any() else P[k] for k in range(len(P))])
    P = P.round().astype(int)
    for f in frames:
        px = f.load()
        for y in range(f.height):
            for x in range(f.width):
                c = px[x, y]
                if c[3]:
                    k = ((P - np.array(c[:3])) ** 2).sum(1).argmin()
                    q = tuple(int(v) for v in P[k])
                    if sum(q) < 120: q = OUTLINE  # 짙은 외곽선은 우리 외곽선 색으로
                    px[x, y] = q + (255,)


def tidy(f, passes=3):
    """몸 정리 (2026-12-12 사용자 · 미궁의 군주): 몸 안의 구멍을 메우고 · 부위 안에서 엇갈리는 외톨이 색을 둘레 색으로"""
    px = f.load(); w, h = f.size
    out = {(x, y) for y in range(h) for x in range(w) if not px[x, y][3]}
    st = [k for k in out if k[0] in (0, w - 1) or k[1] in (0, h - 1)]; bg = set(st)
    while st:  # 가장자리에서 이어진 빈 칸 = 바깥
        x, y = st.pop()
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if q in out and q not in bg: bg.add(q); st.append(q)
    def nb(x, y):
        return [px[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3]]
    for _ in range(3):  # 구멍 메우기
        for k in out - bg:
            if px[k][3]: continue
            n = [c for c in nb(*k) if sum(c[:3]) > 90]
            if n: px[k] = max(set(n), key=n.count)
    dark = lambda c: sum(c[:3]) < 90
    for _ in range(passes):  # 외톨이 색: 같은 색 이웃이 하나 이하면 둘레에서 가장 많은 색으로 (외곽선은 그대로)
        ch = {}
        for y in range(h):
            for x in range(w):
                c = px[x, y]
                if not c[3] or dark(c): continue
                n = [q for q in nb(x, y) if not dark(q)]
                if len(n) >= 4 and n.count(c) <= 1:
                    m = max(set(n), key=n.count)
                    if n.count(m) >= 3: ch[x, y] = m
        for k, c in ch.items(): px[k] = c


def specks(f):  # 몸 안의 외톨이 검은 칸 (둘레 6칸 이상이 몸색) → 둘레 색
    px = f.load(); ch = {}
    for y in range(1, f.height - 1):
        for x in range(1, f.width - 1):
            c = px[x, y]
            if not c[3] or sum(c[:3]) >= 90: continue
            body = [px[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy)]
            body = [q for q in body if q[3] and sum(q[:3]) >= 90]
            if len(body) >= 6: ch[x, y] = max(set(body), key=body.count)
    for k, c in ch.items(): px[k] = c


def despur(f):  # 외곽선에 튀어나온 한 칸 가시를 지운다
    px = f.load(); w, h = f.size
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    for _ in range(2):
        for x, y in [(x, y) for y in range(h) for x in range(w) if on(x, y) and sum(on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) <= 1]: px[x, y] = (0, 0, 0, 0)


def edge_outline(f):  # 바깥 가장자리만 외곽선
    px = f.load(); w, h = f.size
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    for x, y in [(x, y) for y in range(h) for x in range(w) if on(x, y) and any(not on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]:
        px[x, y] = OUTLINE + (255,)


def polish(f):  # 살짝 다듬기 (사용자: 새로 그리지 말고): 튀는 점 · 가시 · 끊긴 외곽선
    tidy(f, 4); specks(f); despur(f); despur(f); edge_outline(f); tidy(f, 2)


def clean(f):
    """가장 큰 덩어리만 · 외톨이 점 지우기"""
    px = f.load(); w, h = f.size
    on = {(x, y) for y in range(h) for x in range(w) if px[x, y][3]}
    seen, best = set(), []
    for k in on:
        if k in seen: continue
        comp, st = [], [k]; seen.add(k)
        while st:
            c = st.pop(); comp.append(c)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (c[0] + dx, c[1] + dy)
                    if q in on and q not in seen: seen.add(q); st.append(q)
        if len(comp) > len(best): best = comp
    keep = set(best)
    for k in on - keep: px[k] = (0, 0, 0, 0)


def unhalo(f):
    """바깥 가장자리에 남은 밝은 회색 배경 찌꺼기를 지운다"""
    px = f.load(); w, h = f.size
    for _ in range(2):
        for y in range(h):
            for x in range(w):
                c = px[x, y]
                if not c[3] or c[:3] == OUTLINE: continue
                edge = any(not (0 <= x + dx < w and 0 <= y + dy < h) or not px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if edge and min(c[:3]) > 120 and max(c[:3]) - min(c[:3]) < 40: px[x, y] = (0, 0, 0, 0)


def gold(frames):
    """작은 고블린 → 황금: 초록 피부는 밝은 금 · 갈색 옷 · 몽둥이는 짙은 금 · 흰 눈 · 외곽선은 그대로"""
    for f in frames:
        px = f.load()
        for y in range(f.height):
            for x in range(f.width):
                c = px[x, y]
                if not c[3] or c[:3] == OUTLINE: continue
                r, g, b = (v / 255 for v in c[:3])
                hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
                if ss < 0.15 and ll > 0.75: continue  # 흰 눈
                green = 0.17 < hh < 0.45 and ss > 0.25
                L = ll * (1.25 if green else 0.95) + (0.08 if green else 0)
                H = 0.13 if green else 0.1
                S = 0.85 if green else 0.7
                nr, ng, nb = colorsys.hls_to_rgb(H, min(0.85, max(0.12, L)), S)
                px[x, y] = (int(nr * 255), int(ng * 255), int(nb * 255), 255)



def comps(mask):
    """4방향으로 붙은 덩어리들 (점 좌표 배열)"""
    h, w = mask.shape; seen = np.zeros_like(mask, bool); out = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; pts = []
        while st:
            cy, cx = st.pop(); pts.append((cy, cx))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; st.append((ny, nx))
        out.append(np.array(pts))
    return out


def find_eyes(C, F):
    """원본 셀(흰 바탕 RGB)에서 밝은 얼굴 안에 갇힌 작은 검은 덩어리 = 눈 (왼쪽부터)"""
    dark = (C.sum(2) < 200) & F; light = (C.mean(2) > 120) & F
    res = []
    for p in comps(dark):
        if not (20 <= len(p) <= 500): continue
        y0, x0 = p.min(0); y1, x1 = p.max(0)
        if x1 - x0 > 30 or y1 - y0 > 30: continue
        sl = (slice(max(0, y0 - 4), y1 + 5), slice(max(0, x0 - 4), x1 + 5))
        sub = dark[sl]
        if (light[sl] & ~sub).sum() / max(1, (~sub).sum()) > 0.8: res.append(p)
    return sorted(res, key=lambda p: p[:, 1].mean())


def eye_dots(p, grid, pad):
    """원본 눈 덩어리 → 도트 칸: 눈이 덮던 칸들 · 새 눈 자리 (가운데 열 · 위 칸)"""
    d, ox, oy = grid; cnt = {}
    for y, x in p:
        k = (int((x + pad - ox) // d), int((y + pad - oy) // d)); cnt[k] = cnt.get(k, 0) + 1
    old = [k for k, n in cnt.items() if n >= 0.2 * d * d]
    cx = (p[:, 1].mean() + pad - ox) / d; cy = (p[:, 0].mean() + pad - oy) / d
    return old, (int(cx), int(round(cy - 1)))


def set_eyes(f, eyes, col=None):
    """눈은 언제나 가로 1 · 세로 2 (2026-12-12 사용자): 예전 눈 칸은 둘레 얼굴 색으로 메우고 새 눈을 찍는다"""
    px = f.load(); w, h = f.size; col = col or OUTLINE
    for old, _ in eyes:
        for (x, y) in old:
            if not (0 <= x < w and 0 <= y < h) or not px[x, y][3]: continue
            near = [px[x + dx, y + dy][:3] for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2) if 0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] and sum(px[x + dx, y + dy][:3]) > 330]
            if near: px[x, y] = max(set(near), key=near.count) + (255,)
    for _, (x, y) in eyes:
        for yy in (y, y + 1):
            if 0 <= x < w and 0 <= yy < h and px[x, yy][3]: px[x, yy] = col + (255,)


def outline_fix(f):
    """박쥐: 몸 둘레 바깥 가장자리를 모두 외곽선으로 (끊긴 데 없이 1칸) · 몸에 안 붙은 외곽선 점은 지운다"""
    px = f.load(); w, h = f.size
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    edge = [(x, y) for y in range(h) for x in range(w) if on(x, y) and px[x, y][:3] != OUTLINE and any(not on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in edge: px[x, y] = OUTLINE + (255,)
    for _ in range(2):
        lone = [(x, y) for y in range(h) for x in range(w) if on(x, y) and px[x, y][:3] == OUTLINE and not any(on(x + dx, y + dy) and px[x + dx, y + dy][:3] != OUTLINE for dx in (-1, 0, 1) for dy in (-1, 0, 1))]
        for x, y in lone: px[x, y] = (0, 0, 0, 0)


def bat_eyes(f):
    """박쥐: 눈 둘 (가로 1 · 세로 2 · 위 칸 하얀 점)"""
    px = f.load(); w, h = f.size
    red = np.array([[px[x, y][3] > 0 and px[x, y][0] > 150 and px[x, y][1] < 130 for x in range(w)] for y in range(h)])
    hi = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] and min(px[x, y][:3]) > 180]
    for x, y in hi: red[y, x] = True
    if not red.any(): return
    ys, xs = np.nonzero(red); y0 = ys.min(); x0, x1 = xs.min(), xs.max()
    R, D, Wh = (230, 36, 36), (67, 50, 75), (255, 244, 236)  # 예전 눈 자리는 얼굴 색으로
    for x, y in zip(xs, ys): px[x, y] = D + (255,)  # 예전 눈은 지우고
    for ex in (x0 + 1, x0 + 3):  # 눈 = 가로 1 · 세로 2 (위는 하얀 점 · 아래 빨강) · 사이 한 칸
        if ex < w:
            px[ex, y0] = Wh + (255,)
            if y0 + 1 < h: px[ex, y0 + 1] = R + (255,)


# 버섯 (2026-12-12 사용자: 몸 · 갓의 거뭇한 얼룩 없이 · 눈 1×2): 시트 그림을 따라 손으로 그린 16×16 넉 장
SHROOM_PAL = {'O': OUTLINE, 'R': (226, 38, 44), 'D': (150, 24, 44), 'L': (244, 104, 100), 'W': (252, 244, 236), 'C': (250, 232, 210), 'S': (222, 186, 170), 'T': (170, 140, 132)}
_CAP = ['......OOOO......', '....OORWWLOO....', '...ORRRWWRRRO...', '..OWWRRRRRLWRO..', '.ORWWRRLRRRRWWO.', '.ORRRRRWWRRRRRO.', '.ODRRRRWWRRRRDO.', '..OODDDDDDDDOO..']
_BODY = ['....OTTTTTTO....', '....OSCOCOCO....', '....OSCOCOCO....', '....OSCCCCCO....']
_LEGS = {
    'a': ['....OSCCCCCO....', '....OSCOOSCO....', '....OOO..OOO....'],
    'b': ['...OSSCCCCCO....', '..OSSO..OSCO....', '..OOO...OOO.....'],
    'c': ['....OSCCCCCCO...', '....OSCO..OSCO..', '....OOO...OOOO..'],
}
def shroom_frames():
    fr = []
    for bob, legs in ((0, 'a'), (0, 'b'), (1, 'a'), (0, 'c')):
        rows = ['.' * 16] * (1 + bob) + _CAP + _BODY + _LEGS[legs]
        rows = rows[-16:] if len(rows) > 16 else rows + ['.' * 16] * (16 - len(rows))
        if bob: rows = ['.' * 16] + _CAP + _BODY[:1] + _BODY[2:] + _LEGS[legs]  # 웅크림: 몸이 한 칸 낮다
        im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); px = im.load()
        for y, r in enumerate(rows[:16]):
            for x, ch in enumerate(r):
                if ch != '.': px[x, y] = SHROOM_PAL[ch] + (255,)
        fr.append(im)
    return fr


def main(preview=None):
    A = np.array(Image.open(SRC).convert('RGB')).astype(float)
    mx, mn = A.max(2), A.min(2)
    fg = ((mx - mn) > 40) | (mx < 120)
    rows = runs(fg.any(1))
    out, meta = {}, {}
    for mid, (r, side) in PICK.items():
        y0, y1 = rows[r]
        cols = runs(fg[y0:y1].any(0))
        cols = cols[:4] if side == 0 else cols[4:8]
        cells = [A[y0 - 4:y1 + 4, x0 - 4:x1 + 4] for (x0, x1) in cols]
        d0 = float(np.median([dot_size(c) for c in cells]))  # 네 장이 같은 도트 크기 (장마다 재면 크기가 들쭉날쭉)
        fl = []
        for c in cells:
            im, d = cut_cell(c, d0)
            fl.append(im)
        quantize(fl, 11)
        for f in fl: clean(f); unhalo(f)
        if mid == 'goldGoblin': gold(fl)
        if mid == 'shroom': fl = shroom_frames()
        if mid == 'bat':
            for f in fl: outline_fix(f); bat_eyes(f)
        bbs = [f.getbbox() for f in fl]
        W = max(b[2] - b[0] for b in bbs) + 2; H = max(b[3] - b[1] for b in bbs) + 1
        frames = []
        for f, b in zip(fl, bbs):
            o = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            c = f.crop(b); o.paste(c, ((W - c.width) // 2, H - c.height))  # 발은 바닥에 · 가운데
            frames.append(o)
        out[mid] = frames
        print(mid, 'dot', round(d, 2), 'frame', W, 'x', H)
    full = {}
    for mid, (fn, spec, dot) in FULL.items():
        S = np.array(Image.open(os.path.join(ROOT, 'art', 'source', fn)).convert('RGBA')).astype(float)
        A2 = S[..., :3] * (S[..., 3:] / 255) + 255 * (1 - S[..., 3:] / 255)  # 투명 → 흰 바탕 (is_bg가 지운다)
        global BG_MIN
        BG_MIN = 185
        light = (A2.min(2) > 200) & (A2.max(2) - A2.min(2) < 25)
        if (S[..., 3] > 128).all():  # 투명 없이 밝은 바탕: 가장자리에서 이어진 밝은 곳만 바탕 (도끼날 같은 밝은 회색은 남긴다)
            bgm = np.zeros_like(light); bgm[0], bgm[-1], bgm[:, 0], bgm[:, -1] = light[0], light[-1], light[:, 0], light[:, -1]
            while True:  # 가장자리에서 밝은 칸을 따라 번진다
                g = bgm.copy(); g[1:] |= bgm[:-1]; g[:-1] |= bgm[1:]; g[:, 1:] |= bgm[:, :-1]; g[:, :-1] |= bgm[:, 1:]; g &= light
                if (g == bgm).all(): break
                bgm = g
            A2[bgm] = 255; BG_MIN = 251
            light = bgm
        fg2 = (S[..., 3] > 128) & ~light  # 투명 · 밝은 바둑판 바탕은 뺀다
        rows2 = runs(fg2.any(1), 20)
        cells, eyes_src = [], []
        for (ri, anim, pick) in spec:
            y0, y1 = rows2[ri]
            cols = sorted(sorted(runs(fg2[y0:y1].any(0), 4), key=lambda c: c[0] - c[1])[:4])  # 가장 넓은 넷 (맞을 때 「!」 줄은 몸에 붙지 않는다)
            for i in pick:
                x0, x1 = cols[i]; cells.append((anim, A2[max(0, y0 - 4):y1 + 4, max(0, x0 - 4):x1 + 4]))
                eyes_src.append((find_eyes(A2[y0:y1, x0:x1], fg2[y0:y1, x0:x1]), min(4, y0), min(4, x0)))
        d0 = dot or float(np.median([dot_size(c) for _, c in cells]))  # 도트 크기는 고정 (고르는 장이 바뀌면 재는 값도 흔들려 외곽선이 깨졌다)
        fl, grids = [], []
        for _, c in cells: fl.append(cut_cell(c, d0)[0]); grids.append(cut_cell.grid)
        quantize(fl, 9 if mid == 'labyrinthLord' else 12)  # 미궁의 군주: 부위마다 명암 2~3색만 (사용자)
        if mid == 'labyrinthLord':
            for f in fl: tidy(f)
        for f in fl: clean(f); unhalo(f); outline_fix(f)
        if mid == 'labyrinthLord':
            for f in fl: polish(f)
        for f, g, (ps, py, pxx) in ([] if mid in ('vineSpirit', 'labyrinthLord') else zip(fl, grids, eyes_src)):  # 꽃은 눈이 없다  # 눈 = 가로 1 · 세로 2
            d, ox, oy = g
            set_eyes(f, [eye_dots(p, (d, ox - pxx + 4, oy - py + 4), 4) for p in ps])
        bbs = [f.getbbox() for f in fl]
        W = max(b[2] - b[0] for b in bbs) + 2; H = max(b[3] - b[1] for b in bbs) + 1
        frames = {}
        for (anim, _), f, b in zip(cells, fl, bbs):
            o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c = f.crop(b)
            # 가운데 = 몸통: 공격 장면은 팔이 뻗어 나가도 몸이 제자리에 있게 서기 첫 장면의 왼쪽 끝을 맞춘다
            ox = (W - c.width) // 2 if anim in ('idle', 'run', 'hit', 'death') else None
            frames.setdefault(anim, []).append((o, c, b, ox))
        ref = frames['idle'][0][2]
        out2 = {}
        for anim, lst in frames.items():
            out2[anim] = []
            for o, c, b, ox in lst:
                if ox is None: ox = (W - (ref[2] - ref[0])) // 2 + (b[0] - ref[0])
                o.paste(c, (max(0, min(W - c.width, ox)), H - c.height)); out2[anim].append(o)
        full[mid] = (W, H, out2)
        print(mid, 'dot', round(d0, 2), 'frame', W, 'x', H)
    FW = max([fl[0].width for fl in out.values()] + [v[0] for v in full.values()]); y = 0
    sheet = Image.new('RGBA', (FW * 4, sum(fl[0].height * 2 for fl in out.values()) + sum(v[1] * len(v[2]) for v in full.values())), (0, 0, 0, 0))
    for mid, fl in out.items():
        w, h = fl[0].size
        for row in range(2):  # idle · run 둘 다 같은 네 장 (시트가 한 줄 동작)
            for i, f in enumerate(fl): sheet.alpha_composite(f, (i * w, y + row * h))
        meta['u_' + mid] = {'img': 'mons_v1.png', 'w': w, 'h': h, 'y0': y, 'anims': {'idle': {'row': 0, 'n': 4}, 'run': {'row': 1, 'n': 4}}}
        y += h * 2
    for mid, (w, h, an) in full.items():
        for row, (anim, fl) in enumerate(an.items()):
            for i, f in enumerate(fl): sheet.alpha_composite(f, (i * w, y + row * h))
        meta['u_' + mid] = {'img': 'mons_v1.png', 'w': w, 'h': h, 'y0': y, 'anims': {a: {'row': r, 'n': len(fl)} for r, (a, fl) in enumerate(an.items())}}
        y += h * len(an)
    for sid, m in meta.items():  # 도트 편집기(pixel.html)로 고친 그림이 있으면 그것을 쓴다 (art/edit/<id>.png)
        ed = os.path.join(ROOT, 'art', 'edit', sid + '.png')
        if not os.path.exists(ed): continue
        im = Image.open(ed).convert('RGBA')
        n = max(a['n'] for a in m['anims'].values()); rows = len(m['anims'])
        if im.size != (m['w'] * n, m['h'] * rows): print(sid, '고친 그림 크기가 달라 쓰지 않는다', im.size, (m['w'] * n, m['h'] * rows)); continue
        sheet.paste(Image.new('RGBA', im.size, (0, 0, 0, 0)), (0, m['y0'])); sheet.alpha_composite(im, (0, m['y0']))
        print(sid, '고친 그림을 쓴다')
    dst = os.path.join(ROOT, 'public', 'assets', 'custom', 'mons_v1.png'); sheet.save(dst)
    json.dump(meta, open(meta_path('user_mons'), 'w'), ensure_ascii=False, indent=1)
    build_manifest(os.path.dirname(dst))
    if preview:
        s = 8; big = Image.new('RGBA', (sheet.width * s, sheet.height * s), (60, 60, 72, 255))
        big.alpha_composite(sheet.resize((sheet.width * s, sheet.height * s), Image.NEAREST)); big.save(preview)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None)
