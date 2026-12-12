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
# 한 몬스터의 동작 시트 (배경 투명 · 줄마다 4장): 줄 → 동작 이름 · 쓸 장 (2026-12-12 사용자: 얼음 오우거)
FULL = {
  'iceGolem': ('sheet_ice_ogre.webp', [('idle', [0, 1, 2, 3]), ('run', [0, 1, 2, 3]), ('attack', [0, 1, 2, 3]), ('hit', [0, 1]), ('death', [0, 1, 2, 3])]),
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


def is_bg(c):  # 바둑판 배경: 밝은 회색 · 흰색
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
    for mid, (fn, spec) in FULL.items():
        S = np.array(Image.open(os.path.join(ROOT, 'art', 'source', fn)).convert('RGBA')).astype(float)
        A2 = S[..., :3] * (S[..., 3:] / 255) + 255 * (1 - S[..., 3:] / 255)  # 투명 → 흰 바탕 (is_bg가 지운다)
        fg2 = S[..., 3] > 128
        rows2 = runs(fg2.any(1), 20)
        cells = []
        for (y0, y1), (anim, pick) in zip(rows2, spec):
            cols = sorted(sorted(runs(fg2[y0:y1].any(0), 4), key=lambda c: c[0] - c[1])[:4])  # 가장 넓은 넷 (맞을 때 「!」 줄은 몸에 붙지 않는다)
            for i in pick:
                x0, x1 = cols[i]; cells.append((anim, A2[max(0, y0 - 4):y1 + 4, max(0, x0 - 4):x1 + 4]))
        d0 = float(np.median([dot_size(c) for _, c in cells]))
        fl = [cut_cell(c, d0)[0] for _, c in cells]
        quantize(fl, 12)
        for f in fl: clean(f); unhalo(f)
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
    dst = os.path.join(ROOT, 'public', 'assets', 'custom', 'mons_v1.png'); sheet.save(dst)
    json.dump(meta, open(meta_path('user_mons'), 'w'), ensure_ascii=False, indent=1)
    build_manifest(os.path.dirname(dst))
    if preview:
        s = 8; big = Image.new('RGBA', (sheet.width * s, sheet.height * s), (60, 60, 72, 255))
        big.alpha_composite(sheet.resize((sheet.width * s, sheet.height * s), Image.NEAREST)); big.save(preview)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None)
