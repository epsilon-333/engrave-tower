"""가시 슬라임 (2026-12-12 사용자): 0x72 「swampy」(이끼 늪괴, CC0)를 보라색으로 바꾸고 머리에 가시를 붙인다.
python3 tools/spike_slime.py → public/assets/custom/spike_slime.png · tools/sprites/spike_slime.json (u_spikeSlime)"""
import json, os
from PIL import Image
from sprites import OUT, meta_path, build_manifest

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, '..', 'public', 'assets', '0x72', 'sheet.png')
OL = (34, 34, 34, 255)
COL = {(151, 218, 63): (196, 132, 236), (73, 167, 144): (138, 74, 196), (65, 112, 137): (82, 40, 126)}
SP_HI, SP_MID, SP_LO = (246, 222, 255, 255), (196, 132, 236, 255), (138, 74, 196, 255)

# 2026-12-22: 가시 사이가 검게 뭉치던 것을 떼어 놓고(가운데는 높게 · 양옆은 바깥으로), 옆 가시는 위로 휜다.
# 걷기는 통통 튀는 뜀(hop) · 공격(attack)은 납작 웅크렸다가 가시를 세우며 솟는다. 뜬 높이는 렌더러가 준다.
W, H, UP = 28, 26, 10  # 한 장 크기 · 몸 위 여백 (긴 가시 자리)
OX = 6                 # 몸(16칸)이 놓이는 왼쪽 여백

def put(im, x, y, c, over=False):
    if 0 <= x < im.width and 0 <= y < im.height and (over or im.getpixel((x, y))[3] == 0): im.putpixel((x, y), c)

def spike(im, pts, base=()):  # pts = 뿌리에서 끝까지의 칸 · base = 밑동을 굵게 하는 칸. 끝 한 칸만 밝게 · 둘레는 짙은 선
    al = list(pts) + list(base)
    for x, y in al:
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            if (x + dx, y + dy) not in al: put(im, x + dx, y + dy, OL)
    for x, y in base: im.putpixel((x, y), SP_LO)
    for n, (x, y) in enumerate(pts): im.putpixel((x, y), SP_HI if n >= len(pts) - (2 if len(pts) > 4 else 1) else SP_MID)

def body(src, f):  # 이끼 늪괴 한 장을 보라로 · 빈 줄은 버린 16칸 줄 목록
    c = src.crop((432 + 16 * f, 112, 448 + 16 * f, 128))
    rows = [[c.getpixel((x, y)) for x in range(16)] for y in range(16)]
    rows = [[(COL[p[:3]] + (255,)) if p[3] and p[:3] in COL else p for p in r] for r in rows]
    return [r for r in rows if any(p[3] for p in r)]

def widen(r):  # 가운데에서 갈라 양옆으로 한 칸씩 (18칸)
    return r[:5] + [r[5]] + r[5:11] + [r[10]] + r[11:]

def frame(rows, ext=0, wide=0):  # rows = 몸 줄(위 → 아래) · ext = 가시 더 길게 · wide = 아래 몇 줄을 넓게
    im = Image.new('RGBA', (W, H)); top = H - len(rows)
    for i, r in enumerate(rows):
        w2 = i >= len(rows) - wide
        for x, p in enumerate(widen(r) if w2 else r):
            if p[3]: im.putpixel((OX + x - (1 if w2 else 0), top + i), p)
    head = [x for x in range(W) if im.getpixel((x, top + 2))[3]]; a, b = head[0], head[-1]; m = (a + b) // 2
    spike(im, [(m, top - n) for n in range(4 + ext)], [(m - 1, top), (m + 1, top), (m - 1, top - 1)] + ([(m - 1, top - 2)] if ext > 1 else []))
    for e, d in ((a, -1), (b, 1)):  # 양옆 가시는 바깥으로 눕고 · 옆구리 가시는 위로 휜다
        spike(im, [(e - d, top), (e, top - 1)] + [(e + d * n, top - 1 - n) for n in range(1, 1 + ext)], [(e - d, top - 1), (e, top)] if d < 0 else [(e, top), (e - d, top - 1)])
        spike(im, [(e + d, top + 4), (e + 2 * d, top + 3)] + [(e + d * (2 + n), top + 3 - n) for n in range(1, 1 + ext)], [(e + d, top + 3), (e + d, top + 5)])
    return im

def drop(rows, *idx): return [r for i, r in enumerate(rows) if i not in {n % len(rows) for n in idx}]

src = Image.open(SHEET).convert('RGBA')
B = [body(src, f) for f in range(4)]
low, tall = min(B, key=len), max(B, key=len)
flat = drop(low, -5, -7)                       # 납작: 목을 두 줄 줄이고 아래를 넓게
long_ = tall[:-6] + [tall[-7]] + tall[-6:]     # 쭉 늘어난 몸
air = tall[:-1] + [[(0, 0, 0, 0)] * 2 + r[2:14] + [(0, 0, 0, 0)] * 2 for r in tall[-1:]]  # 뜬 몸: 바닥 끝이 오므라든다
idle = [frame(b) for b in B]
rowsets = {'idle': idle, 'run': idle[1:] + idle[:1],
  'hop': [frame(flat, 0, 5), frame(low), frame(long_), frame(air), frame(tall), frame(flat, 0, 5)],
  'attack': [frame(flat, 0, 5), frame(low, 1), frame(long_, 2), frame(tall, 1)]}
out = Image.new('RGBA', (W * 6, H * len(rowsets)))
for r, fr in enumerate(rowsets.values()):
    for i, im in enumerate(fr): out.paste(im, (i * W, r * H))
ed = os.path.join(HERE, '..', 'art', 'edit', 'u_spikeSlime.png')  # 도트 편집기로 고친 그림이 있으면 그것을 쓴다
if os.path.exists(ed) and Image.open(ed).size == out.size: out = Image.open(ed).convert('RGBA'); print('u_spikeSlime 고친 그림을 쓴다')
out.save(os.path.join(OUT, 'spike_slime.png'))
json.dump({'u_spikeSlime': {'img': 'spike_slime.png', 'w': W, 'h': H, 'y0': 0, 'anims': {k: {'row': r, 'n': len(v)} for r, (k, v) in enumerate(rowsets.items())}}},
          open(meta_path('spike_slime'), 'w'), indent=1)
build_manifest()
