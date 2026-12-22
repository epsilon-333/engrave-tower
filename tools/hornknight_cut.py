# 뿔 기사 사용자 시트 (art/source/sheet_horn_knight.png · 4×4 · 어두운 바탕) → horn_knight.png (u_hornKnight)  ·  python3 tools/hornknight_cut.py (2026-12-13)
# 줄: 서기(첫 줄 넉 장) · 달리기(둘째 줄) · 공격(셋째 줄) · 회전 베기(넷째 줄)
# 바탕이 어두운 그라데이션이라: 도트로 먼저 줄인 뒤 가장자리에서 「옆 도트와 색이 비슷한 곳」을 따라 바탕을 지운다 (외곽선에서 멈추고, 지워진 외곽선은 edge_outline이 다시 그린다) · 흰 바람 자국은 지운다
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from boss_cut import dot_size
from sprites import meta_path, build_manifest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = np.array(Image.open(os.path.join(ROOT, 'art', 'source', 'sheet_horn_knight.png')).convert('RGB')).astype(float)
H, W = A.shape[:2]; CH, CW = H // 4, W // 4
M.is_bg = lambda c: False
cells = [A[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] for r in range(4) for c in range(4)]
d = float(np.median([dot_size(c) for c in cells[:4]])); print('dot', round(d, 2))
d = 5.0  # 시트가 부드럽게 늘린 그림이라 dot_size가 크게 잡힌다 · 외곽선 두께로 맞춘 값
def bgmask(c):  # 바탕 = 가장자리에서 「부드럽게 이어지는 곳」 (원본 해상도에서 · 옆 칸과 거의 같은 색)
    L = c.sum(2); g = np.zeros_like(L)
    g[1:] = np.maximum(g[1:], abs(L[1:] - L[:-1])); g[:-1] = np.maximum(g[:-1], abs(L[1:] - L[:-1]))
    g[:, 1:] = np.maximum(g[:, 1:], abs(L[:, 1:] - L[:, :-1])); g[:, :-1] = np.maximum(g[:, :-1], abs(L[:, 1:] - L[:, :-1]))
    ok = g < 9; m = np.zeros_like(ok); m[0], m[-1], m[:, 0], m[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    while True:
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ok
        if (n == m).all(): return m
        m = n
frames = []
for i, c in enumerate(cells):
    bg = bgmask(c); c = c.copy(); c[bg] = (255, 255, 255)
    if i < 12:  # 회전 베기(넷째 줄)는 흰 회전 이펙트를 남긴다 (2026-12-14 사용자)
        white = (c.min(2) > 120) & (c.max(2) - c.min(2) < 70); c[white] = (255, 255, 255)  # 흰 바람 자국
    M.is_bg = lambda q: min(q) > 254 if i >= 12 else min(q) > 230
    f, _ = M.cut_cell(c, d); f = f.copy(); M.clean(f); frames.append(f)
M.quantize(frames, 14)
def thin(f):  # 바람 자국이 남긴 가는 줄: 둘레(8칸)에 몸이 둘 이하인 칸을 몇 번 깎는다
    for _ in range(4):
        px = f.load(); w, h = f.size
        cut = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] and sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3]) <= 2]
        for k in cut: px[k] = (0, 0, 0, 0)
for i, f in enumerate(frames):
    if i < 12: thin(f)
    M.clean(f); M.edge_outline(f)
bb = [f.getbbox() for f in frames]
FW = max(b[2] - b[0] for b in bb) + 2; FH = max(b[3] - b[1] for b in bb) + 2
names = ['idle', 'run', 'attack', 'spin']
sh = Image.new('RGBA', (FW * 4, FH * 4))
for i, f in enumerate(frames):
    c = f.crop(f.getbbox()); r, k = divmod(i, 4)
    sh.alpha_composite(c, (k * FW + (FW - c.width) // 2, r * FH + FH - c.height))
ed = os.path.join(ROOT, 'art', 'edit', 'u_hornKnight.png'); whole = False
if os.path.exists(ed):  # 사용자가 고친 그림: 서기 · 달리기 · 공격 줄은 그것을 · 회전 베기는 이펙트를 남긴 새로 자른 것 (2026-12-14)
    E = Image.open(ed).convert('RGBA'); ew, eh = E.width // 4, E.height // 4
    for i in range(16 if E.size == sh.size else 12):
        r, k = divmod(i, 4); c = E.crop((k * ew, r * eh, (k + 1) * ew, (r + 1) * eh)); bx = c.getbbox()
        sh.paste((0, 0, 0, 0), (k * FW, r * FH, (k + 1) * FW, (r + 1) * FH))
        if bx: c = c.crop(bx); sh.alpha_composite(c, (k * FW + (FW - c.width) // 2, r * FH + FH - c.height))
    whole = E.size == sh.size  # 열여섯 장 모두 고친 그림 = 이미 어둡게 · 흐리게 · 금까지 한 것 (2026-12-14 사용자)
    print('고친 그림을 쓴다')
# 몸통을 어둑하게 (2026-12-14 사용자: 퀄리티 좋아 보이게) — 잿빛 보라 몸만 · 아래로 갈수록 더 어둡게 · 밝은 반사광은 살린다
def soften(sh):  # 몸 안쪽 검은 선(외곽선 색)을 둘레 색에 녹여 흐리게 — 바깥 외곽선은 그대로
    px = sh.load(); w, h = sh.size; ol = (20, 14, 18)
    isol = lambda p: p[3] and abs(p[0] - ol[0]) + abs(p[1] - ol[1]) + abs(p[2] - ol[2]) < 18
    todo = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            p = px[x, y]
            if not isol(p): continue
            nb = [px[x + dx, y + dy] for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h]
            if any(not q[3] for q in nb if abs(q[0]) >= 0) and any(not px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1))): continue  # 바깥 외곽선
            col = [q for q in nb if q[3] and not isol(q)]
            if len(col) < 3: continue
            r = sum(q[0] for q in col) / len(col); g = sum(q[1] for q in col) / len(col); b = sum(q[2] for q in col) / len(col)
            todo.append((x, y, (int(r * 0.62), int(g * 0.6), int(b * 0.62), 255)))
    for x, y, c in todo: px[x, y] = c
    return sh


def darken(sh, FW, FH):
    px = sh.load()
    for r in range(4):
        for k in range(4):
            box = sh.crop((k*FW, r*FH, (k+1)*FW, (r+1)*FH)).getbbox()
            if not box: continue
            y0, y1 = box[1], box[3]
            for y in range(y0, y1):
                t = (y - y0) / max(1, y1 - y0 - 1)  # 0 머리 → 1 발
                for x in range(box[0], box[2]):
                    R, G, B, A = px[k*FW + x, r*FH + y]
                    if not A or R > 140 or abs(R - B) > 10 or R < 40: continue  # 몸통(잿빛 보라)만 · 외곽선 · 망토 · 눈 · 이펙트는 그대로
                    f = 0.86 - 0.22 * t  # 위는 조금 · 아래로 갈수록 더 어둡게
                    if R >= 110: f += 0.08  # 밝은 반사광은 살린다
                    px[k*FW + x, r*FH + y] = (int(R*f), int(G*f*0.97), int(B*f), A)
    return sh
if not whole: sh = darken(sh, FW, FH); sh = soften(sh)  # 몸 안쪽 검은 선을 흐리게
K = 1.3  # 30층 뿔 기사 크기 줄이기 (2026-12-22 사용자) — 고친 그림을 장면마다 K배 작게 · 색은 원래 그림 색으로만 · 겉 한 겹은 외곽선
def shrink_sheet(sh, FW, FH, K):
    A0 = np.array(sh); pal = np.unique(A0[A0[..., 3] > 0][:, :3], axis=0).astype(float)
    nFW, nFH = int(np.ceil(FW / K)), int(np.ceil(FH / K)); out = Image.new('RGBA', (nFW * 4, nFH * 4))
    for r in range(4):
        for k in range(4):
            A = A0[r * FH:(r + 1) * FH, k * FW:(k + 1) * FW].astype(float); o = np.zeros((nFH, nFW, 4), np.uint8)
            for j in range(nFH):
                for i in range(nFW):
                    b = A[int(j * K):max(int(j * K) + 1, int((j + 1) * K)), int(i * K):max(int(i * K) + 1, int((i + 1) * K))].reshape(-1, 4)
                    a = b[:, 3] > 0
                    if not len(b) or a.mean() < 0.45: continue
                    c = b[a, :3]; dk = c.sum(1) < 120  # 눈 · 짙은 선: 짙은 쪽이 이긴다
                    m = c[dk].mean(0) if dk.mean() >= 0.3 else c[~dk].mean(0) if (~dk).any() else c.mean(0)
                    o[j, i, :3] = pal[((pal - m) ** 2).sum(1).argmin()]; o[j, i, 3] = 255
            f = Image.fromarray(o, 'RGBA').copy(); px = f.load()
            edge = [(x, y) for y in range(nFH) for x in range(nFW) if px[x, y][3] and any(not (0 <= x + dx < nFW and 0 <= y + dy < nFH) or not px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
            for q in edge: px[q] = (20, 14, 18, 255)
            out.alpha_composite(f, (k * nFW, r * nFH))
    return out, nFW, nFH
sh, FW, FH = shrink_sheet(sh, FW, FH, K)
dst = os.path.join(ROOT, 'public', 'assets', 'custom', 'horn_knight.png'); sh.save(dst)
json.dump({'u_hornKnight': {'img': 'horn_knight.png', 'w': FW, 'h': FH, 'anims': {**{n: {'row': r, 'n': 4} for r, n in enumerate(names)}, 'run': {'row': 0, 'n': 4}, 'skill': {'row': 3, 'n': 4}}}}, open(meta_path('horn_knight'), 'w'), ensure_ascii=False, indent=1)  # 걷기 = 서기 넉 장 (사용자)
build_manifest(os.path.dirname(dst)); print('hornKnight', FW, FH)

