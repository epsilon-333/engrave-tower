"""가시 슬라임 (2026-12-12 사용자): 0x72 「swampy」(이끼 늪괴, CC0)를 보라색으로 바꾸고 머리에 가시를 붙인다.
python3 tools/spike_slime.py → public/assets/custom/spike_slime.png · tools/sprites/spike_slime.json (u_spikeSlime)"""
import json, os
from PIL import Image
from sprites import OUT, meta_path, build_manifest

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, '..', 'public', 'assets', '0x72', 'sheet.png')
PAD = 4  # 가시가 들어갈 위쪽 여백
OL = (34, 34, 34, 255)
COL = {(151, 218, 63): (196, 132, 236), (73, 167, 144): (138, 74, 196), (65, 112, 137): (82, 40, 126)}
SP_HI, SP_MID = (246, 222, 255, 255), (176, 108, 226, 255)

def spike_up(im, x, y):  # (x, y) = 머리 윗선 칸, 위로 세 칸 가시
    for dy, row in enumerate(['.o.', 'oHo', 'oMo']):
        for dx, ch in enumerate(row):
            p = (x - 1 + dx, y - 3 + dy)
            if ch == 'o' and im.getpixel(p)[3] == 0: im.putpixel(p, OL)
            elif ch == 'H': im.putpixel(p, SP_HI)
            elif ch == 'M': im.putpixel(p, SP_MID)
    im.putpixel((x, y), SP_MID)

def spike_side(im, x, y, d):  # 옆으로 두 칸
    for k, c in ((1, SP_MID), (2, SP_HI)):
        im.putpixel((x + d * k, y), c)
        for yy in (y - 1, y + 1):
            if im.getpixel((x + d * k, yy))[3] == 0: im.putpixel((x + d * k, yy), OL)
    if im.getpixel((x + d * 3, y))[3] == 0: im.putpixel((x + d * 3, y), OL)

def frame(src, f):
    c = src.crop((432 + 16 * f, 112, 448 + 16 * f, 128))
    im = Image.new('RGBA', (16, 16 + PAD))
    im.paste(c, (0, PAD))
    for y in range(im.height):
        for x in range(16):
            p = im.getpixel((x, y))
            if p[3] and p[:3] in COL: im.putpixel((x, y), COL[p[:3]] + (255,))
    top = min(y for y in range(im.height) for x in range(16) if im.getpixel((x, y))[3])
    for x in (5, 8, 11): spike_up(im, x, top)
    head = [x for x in range(16) if im.getpixel((x, top + 3))[3]]
    spike_side(im, head[0], top + 3, -1); spike_side(im, head[-1], top + 3, 1)
    return im

src = Image.open(SHEET).convert('RGBA')
fr = [frame(src, f) for f in range(4)]
w, h = 22, 16 + PAD  # 옆 가시 자리까지
out = Image.new('RGBA', (w * 4, h * 2))
for r in range(2):
    for i, im in enumerate(fr if r == 0 else fr[1:] + fr[:1]):
        out.paste(im, (i * w + 3, r * h))
ed = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'edit', 'u_spikeSlime.png')  # 도트 편집기로 고친 그림이 있으면 그것을 쓴다
if os.path.exists(ed) and Image.open(ed).size == out.size: out = Image.open(ed).convert('RGBA'); print('u_spikeSlime 고친 그림을 쓴다')
out.save(os.path.join(OUT, 'spike_slime.png'))
json.dump({'u_spikeSlime': {'img': 'spike_slime.png', 'w': w, 'h': h, 'y0': 0, 'anims': {'idle': {'row': 0, 'n': 4}, 'run': {'row': 1, 'n': 4}}}},
          open(meta_path('spike_slime'), 'w'), indent=1)
build_manifest()
