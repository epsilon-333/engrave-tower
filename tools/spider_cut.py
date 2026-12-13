"""거미 (2026-12-12 사용자 그림 · art/source/sheet_spider.webp: 걷기 넉 장 · 바둑판 배경)
python3 tools/spider_cut.py → public/assets/custom/spider.png · tools/sprites/spider.json (u_spider)"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sprites import OUT, meta_path, build_manifest
from boss_cut import dot_size
from mon_cut import runs, cut_cell, quantize, clean, unhalo, OUTLINE

im = Image.open(os.path.join(HERE, '..', 'art', 'source', 'sheet_spider.webp')).convert('RGB')
im = im.resize((im.width // 2, im.height // 2), Image.NEAREST)  # 도트 크기를 재기 좋게 반으로
A = np.array(im).astype(float)
mx, mn = A.max(2), A.min(2)
fg = ((mx - mn) > 40) | (mx < 120)
rows = runs(fg.any(1)); y0, y1 = max(rows, key=lambda r: r[1] - r[0])
cols = sorted(sorted(runs(fg[y0:y1].any(0), 10), key=lambda c: c[0] - c[1])[:4])
cells = [A[max(0, y0 - 4):y1 + 4, max(0, x0 - 4):x1 + 4] for x0, x1 in cols]
d0 = float(np.median([dot_size(c) for c in cells]))
fl = [cut_cell(c, d0)[0] for c in cells]
quantize(fl, 12)
def edge_outline(f):  # 바깥 가장자리만 외곽선 (배 아래 짙은 칸은 지우지 않는다 · outline_fix는 외곽선끼리 붙은 칸을 지워 배가 잘렸다)
    px = f.load(); w, h = f.size
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    for x, y in [(x, y) for y in range(h) for x in range(w) if on(x, y) and any(not on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]:
        px[x, y] = OUTLINE + (255,)
def despur(f):  # 외곽선에 튀어나온 한 칸 가시를 지운다
    px = f.load(); w, h = f.size
    on = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    for _ in range(2):
        for x, y in [(x, y) for y in range(h) for x in range(w) if on(x, y) and sum(on(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) <= 1]: px[x, y] = (0, 0, 0, 0)
for f in fl: clean(f); unhalo(f); despur(f); edge_outline(f)
bbs = [f.getbbox() for f in fl]
W = max(b[2] - b[0] for b in bbs) + 2; H = max(b[3] - b[1] for b in bbs) + 1
frames = []
for f, b in zip(fl, bbs):
    o = Image.new('RGBA', (W, H)); c = f.crop(b); o.paste(c, ((W - c.width) // 2, H - c.height)); frames.append(o)
sheet = Image.new('RGBA', (W * 4, H * 2))
for i, f in enumerate(frames): sheet.paste(f, (i * W, H))           # 걷기
for i, k in enumerate([0, 0, 2, 2]): sheet.paste(frames[k], (i * W, 0))  # 서기: 걷기 1 · 3번째를 천천히
ed = os.path.join(HERE, '..', 'art', 'edit', 'u_spider.png')  # 도트 편집기로 고친 그림이 있으면 그것을 쓴다 (덮어쓰지 않는다)
if os.path.exists(ed) and Image.open(ed).size == sheet.size: sheet = Image.open(ed).convert('RGBA'); print('u_spider 고친 그림을 쓴다')
sheet.save(os.path.join(OUT, 'spider.png'))
json.dump({'u_spider': {'img': 'spider.png', 'w': W, 'h': H, 'y0': 0, 'anims': {'idle': {'row': 0, 'n': 4}, 'run': {'row': 1, 'n': 4}}}}, open(meta_path('spider'), 'w'), indent=1)
print('spider dot', round(d0, 2), 'frame', W, 'x', H)
build_manifest()
