# 서리 회랑 보스 시트 둘 (2026-12-16 사용자) → 도트 · 편집기 · 게임 목록  ·  python3 tools/frost_cut.py
#   눈사람 (35층 수호자 frostOgre 자리) art/source/sheet_snowman.webp · 4×4 · 어두운 바탕 → u_snowman
#     줄: 서기 · 던지기(눈덩이) · 내려찍기(눈 터짐) · 맞음 1 + 쓰러짐 3
#   얼음 여왕 (40층 주인 climbWitch 자리) art/source/sheet_ice_queen.webp · 4×4 · 흰 바탕 → u_iceQueen
#     줄: 서기 · 주문(손 뻗기) · 망토 펼치기 · 맞음 1 + 쓰러짐 3
# 이펙트(눈덩이 · 눈 터짐 · 눈가루)는 떼어 낸다 (가장 큰 덩어리만) — 게임이 따로 그린다 · art/edit/<id>.png가 있으면 그것을 쓴다
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import mon_cut as M
from sprites import meta_path, build_manifest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'assets', 'custom')

NAT = []  # 원래 도트 크기 그림 (얼굴 자리를 볼 때)

def bgmask(c):  # 가장자리에서 부드럽게 이어지는 곳 = 바탕
    L = c.sum(2); g = np.zeros_like(L)
    g[1:] = np.maximum(g[1:], abs(L[1:] - L[:-1])); g[:-1] = np.maximum(g[:-1], abs(L[1:] - L[:-1]))
    g[:, 1:] = np.maximum(g[:, 1:], abs(L[:, 1:] - L[:, :-1])); g[:, :-1] = np.maximum(g[:, :-1], abs(L[:, 1:] - L[:, :-1]))
    ok = g < 12; m = np.zeros_like(ok); m[0], m[-1], m[:, 0], m[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    while True:
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ok
        if (n == m).all(): return m
        m = n

def features(A, lightT=165, darkT=150):  # 밝은 몸 안에 갇힌 작은 짙은 덩어리 = 눈 · 눈썹 · 단추 (줄이면 사라지는 것)
    import cv2
    a = A[:, :, 3] > 0; m = A[:, :, :3].mean(2); light = a & (m > lightT); dark = a & (m < darkT)
    n, lab = cv2.connectedComponents(dark.astype(np.uint8), connectivity=4); keep = np.zeros_like(dark)
    for k in range(1, n):
        p = lab == k; ys, xs = np.nonzero(p)
        if not 2 <= p.sum() <= 30 or np.ptp(xs) > 6 or np.ptp(ys) > 6: continue
        ring = (cv2.dilate(p.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=2) > 0) & ~p
        if (light & ring).sum() / ring.sum() >= 0.7: keep |= p
    return keep

def shrink(f, s):  # 원래 도트 크기로 자른 그림을 s배 작게: 칸마다 넓이 평균 · 반 넘게 덮인 칸만 · 얼굴 같은 작은 짙은 것은 짙은 쪽이 이긴다
    A = np.array(f).astype(float); h, w = A.shape[:2]; F = features(A)
    nw, nh = int(np.ceil(w / s)), int(np.ceil(h / s)); out = np.zeros((nh, nw, 4), np.uint8)
    for j in range(nh):
        for i in range(nw):
            b = A[int(j * s):max(int(j * s) + 1, int((j + 1) * s)), int(i * s):max(int(i * s) + 1, int((i + 1) * s))].reshape(-1, 4)
            a = b[:, 3] > 0
            if a.mean() < 0.45: continue
            fb = F[int(j * s):max(int(j * s) + 1, int((j + 1) * s)), int(i * s):max(int(i * s) + 1, int((i + 1) * s))].reshape(-1)
            if fb.sum() >= max(1, 0.3 * len(fb)): out[j, i, :3] = b[fb, :3].mean(0)
            else: out[j, i, :3] = b[a & ~fb, :3].mean(0) if (a & ~fb).any() else b[a, :3].mean(0)
            out[j, i, 3] = 255
    return Image.fromarray(out, 'RGBA').copy()

def build(pid, src, d, ncol, s, anims, eyes=None, tp=1):
    im = Image.open(os.path.join(ROOT, 'art', 'source', src))
    al = np.array(im.convert('RGBA'))[:, :, 3] if im.mode == 'RGBA' else None  # 얼음 여왕 시트는 바탕이 투명
    A = np.array(im.convert('RGB')).astype(float)
    H, W = A.shape[:2]; CH, CW = H // 4, W // 4
    frames = []; NAT.clear()
    for i in range(16):
        r, k = divmod(i, 4); c = A[r * CH:(r + 1) * CH, k * CW:(k + 1) * CW].copy()
        if al is not None: c[al[r * CH:(r + 1) * CH, k * CW:(k + 1) * CW] < 128] = (255, 0, 255)
        else: c[bgmask(c)] = (255, 0, 255)
        M.is_bg = lambda q: q[0] > 240 and q[1] < 20 and q[2] > 240
        f, _ = M.cut_cell(c, d); f = f.copy()
        px = f.load()  # 자홍 바탕 찌꺼기
        for y in range(f.height):
            for x in range(f.width):
                p = px[x, y]
                if p[3] and p[0] > p[1] + 35 and p[2] > p[1] + 35: px[x, y] = (0, 0, 0, 0)
        M.clean(f); NAT.append(f.copy()); f = shrink(f, s); M.clean(f); frames.append(f)
    M.quantize(frames, ncol)
    for f in frames: M.clean(f); M.tidy(f, tp); M.edge_outline(f)
    if eyes: eyes(frames)
    bb = [f.getbbox() for f in frames]
    FW = max(b[2] - b[0] for b in bb) + 2; FH = max(b[3] - b[1] for b in bb) + 2
    sh = Image.new('RGBA', (FW * 4, FH * 4))
    for i, f in enumerate(frames):
        c = f.crop(f.getbbox()); r, k = divmod(i, 4)
        sh.alpha_composite(c, (k * FW + (FW - c.width) // 2, r * FH + FH - c.height))
    ed = os.path.join(ROOT, 'art', 'edit', pid + '.png')
    if os.path.exists(ed):  # 사용자가 고친 그림을 덮어쓰지 않는다
        E = Image.open(ed).convert('RGBA')
        if E.size == sh.size: sh = E; print(pid, '고친 그림을 쓴다')
    img = pid[2:] + '.png'
    sh.save(os.path.join(OUT, img))
    json.dump({pid: {'img': img, 'w': FW, 'h': FH, 'anims': anims}}, open(meta_path(pid[2:]), 'w'), ensure_ascii=False, indent=1)
    print(pid, FW, FH)
    sh.resize((sh.width * 5, sh.height * 5), Image.NEAREST).save('/tmp/claude-0/s/471429781511/scratchpad/' + pid + '.png')

def face_at(i, s):  # 원래 그림의 얼굴(눈 + 눈썹 덩어리) 가운데 → 줄인 그림의 왼눈 자리
    import cv2
    A = np.array(NAT[i]).astype(float); F = features(A)
    n, lab = cv2.connectedComponents(F.astype(np.uint8), connectivity=4)
    best = max(range(1, n), key=lambda k: (lab == k).sum(), default=None)
    if best is None or (lab == best).sum() < 12: return None
    ys, xs = np.nonzero(lab == best)
    return int(round(xs.mean() / s)), int(round(ys.mean() / s)) - 1

def stamp_face(f, lx, ly, gap=3, col=None, angry=True):
    """얼굴 (2026-12-16 사용자: 얼굴은 어디 갔냐): 줄이며 뭉개진 얼굴 칸을 둘레 얼굴색으로 지우고 눈 둘 (가로 1 · 세로 2 · 사이 2칸)"""
    px = f.load(); w, h = f.size; col = col or M.OUTLINE
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    edge = lambda x, y: any(not on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    lite = [px[x, y][:3] for y in range(ly - 3, ly + 4) for x in range(lx - 3, lx + gap + 4) if on(x, y) and sum(px[x, y][:3]) > 560]
    skin = max(set(lite), key=lite.count) if lite else (220, 225, 250)
    for y in range(ly - 2, ly + 3):
        for x in range(lx - 3, lx + gap + 4):
            if on(x, y) and not edge(x, y) and sum(px[x, y][:3]) < 330: px[x, y] = skin + (255,)
    for x in range(lx + 1, lx + gap):  # 두 눈 사이는 얼굴색
        for y in (ly, ly + 1):
            if on(x, y) and not edge(x, y): px[x, y] = skin + (255,)
    for x in (lx, lx + gap):
        for y in ((ly + 1,) if angry == 'shut' else (ly, ly + 1)):  # 감은 눈은 한 칸
            if on(x, y) and not edge(x, y): px[x, y] = col + (255,)
    if angry is True:  # 성난 눈썹: 바깥 위 한 칸 (안쪽으로 내려온다)
        for x in (lx - 1, lx + gap + 1):
            if on(x, ly - 1) and not edge(x, ly - 1): px[x, ly - 1] = col + (255,)

def faces(frames, s, fix, tag=''):
    for i, f in enumerate(frames):
        at = fix.get(i, 'auto')
        if at == 'auto': at = face_at(i, s)
        if at and len(at) == 2:  # 오른눈이 머리 가장자리에 붙으면 한 칸씩 안으로
            px = f.load(); lx, ly = at
            for _ in range(3):
                if all(px[lx + q, y][3] and sum(px[lx + q, y][:3]) > 560 for y in (ly, ly + 1) for q in (4, 5)): break  # 오른눈 바깥에 얼굴색 두 칸 (가장자리 그늘에 묻히지 않게)
                lx -= 1
            at = (lx, ly)
        if at: stamp_face(f, at[0], at[1], angry=at[2] if len(at) > 2 else True)
    dbg(frames, tag)

def dbg(frames, tag):  # 장면마다 칸 번호를 매긴 큰 그림 (얼굴 자리 고칠 때 · 스크래치)
    from PIL import ImageDraw
    p = os.environ.get('FROST_DBG')
    if not p: return
    z = 12; ims = []
    for i, f in enumerate(frames):
        x0, y0, x1, y1 = f.getbbox(); x0 -= 1; y0 -= 1; c = f.crop((x0, y0, x1 + 1, y1 + 1))
        im = Image.new('RGB', (c.width * z + 20, c.height * z + 20), (60, 66, 84)); big = c.resize((c.width * z, c.height * z), Image.NEAREST)
        im.paste(big, (20, 20), big); d = ImageDraw.Draw(im)
        for x in range(c.width + 1):
            d.line([(20 + x * z, 20), (20 + x * z, im.height)], fill=(90, 96, 60) if (x0 + x) % 5 else (230, 220, 60))
            if (x0 + x) % 5 == 0: d.text((22 + x * z, 4), str(x0 + x), fill=(255, 255, 0))
        for y in range(c.height + 1):
            d.line([(20, 20 + y * z), (im.width, 20 + y * z)], fill=(90, 96, 60) if (y0 + y) % 5 else (230, 220, 60))
            if (y0 + y) % 5 == 0: d.text((2, 22 + y * z), str(y0 + y), fill=(255, 255, 0))
        d.text((im.width - 24, 4), '#' + str(i), fill=(255, 120, 120)); ims.append(im)
    for g in range(4):
        row = ims[g * 4:g * 4 + 4]; out = Image.new('RGB', (sum(i.width for i in row) + 30, max(i.height for i in row)))
        x = 0
        for im in row: out.paste(im, (x, 0)); x += im.width + 10
        out.save(p + tag + '_' + str(g) + '.png')

SNOW_FACE = {10: (23, 17), 12: (30, 13, False), 13: (29, 18), 14: (25, 22), 15: (27, 23, False)}  # 장면 → 왼눈 (x, y[, 성난 눈썹]) · None = 얼굴 안 보임 (자동이 틀린 장면만)

QUEEN_FACE = {0: (27, 12, False), 1: (27, 12, False), 2: (27, 12, False), 3: (25, 12, False), 4: (22, 12, False), 5: (25, 12, False), 6: (24, 12, False), 7: (23, 12, False),
              8: (22, 12, False), 9: (25, 12, False), 10: (23, 12, False), 11: (24, 11, False), 12: (22, 12, 'shut'), 13: (28, 16, 'shut'), 14: (27, 18, 'shut'), 15: (29, 20, 'shut')}  # 장면을 하나씩 원래 그림과 맞대 보고 정한 자리

AN = {'idle': {'row': 0, 'n': 4}, 'run': {'row': 0, 'n': 4}, 'attack': {'row': 1, 'n': 4}, 'skill': {'row': 2, 'n': 4}, 'hit': {'row': 3, 'n': 1}, 'death': {'row': 3, 'n': 3, 'col': 1}}
build('u_snowman', 'sheet_snowman.webp', 4.0, 10, 2.0, AN, lambda fr: faces(fr, 2.0, SNOW_FACE, 'snow'), 2)
AQ = {k: {'row': 0, 'n': 4} for k in AN}; AQ['hit'] = {'row': 0, 'n': 1}  # 얼음 여왕은 첫째 줄만 (2026-12-22 사용자)
build('u_iceQueen', 'sheet_ice_queen.webp', 3.6, 9, 2.4, AQ, lambda fr: faces(fr, 2.4, QUEEN_FACE, 'queen'), 3)
build_manifest(OUT)
