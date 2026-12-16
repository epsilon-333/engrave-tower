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

def bgmask(c):  # 가장자리에서 부드럽게 이어지는 곳 = 바탕
    L = c.sum(2); g = np.zeros_like(L)
    g[1:] = np.maximum(g[1:], abs(L[1:] - L[:-1])); g[:-1] = np.maximum(g[:-1], abs(L[1:] - L[:-1]))
    g[:, 1:] = np.maximum(g[:, 1:], abs(L[:, 1:] - L[:, :-1])); g[:, :-1] = np.maximum(g[:, :-1], abs(L[:, 1:] - L[:, :-1]))
    ok = g < 12; m = np.zeros_like(ok); m[0], m[-1], m[:, 0], m[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    while True:
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ok
        if (n == m).all(): return m
        m = n

def build(pid, src, d, ncol, names, anims):
    im = Image.open(os.path.join(ROOT, 'art', 'source', src))
    al = np.array(im.convert('RGBA'))[:, :, 3] if im.mode == 'RGBA' else None  # 얼음 여왕 시트는 바탕이 투명
    A = np.array(im.convert('RGB')).astype(float)
    H, W = A.shape[:2]; CH, CW = H // 4, W // 4
    frames = []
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
        M.clean(f); frames.append(f)
    M.quantize(frames, ncol)
    for f in frames: M.clean(f); M.tidy(f, 2); M.edge_outline(f)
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

AN = {'idle': {'row': 0, 'n': 4}, 'run': {'row': 0, 'n': 4}, 'attack': {'row': 1, 'n': 4}, 'skill': {'row': 2, 'n': 4}, 'hit': {'row': 3, 'n': 1}, 'death': {'row': 3, 'n': 3, 'col': 1}}
build('u_snowman', 'sheet_snowman.webp', 9.2, 12, None, AN)
build('u_iceQueen', 'sheet_ice_queen.webp', 8.6, 14, None, AN)
build_manifest(OUT)
