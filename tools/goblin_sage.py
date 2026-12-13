"""고블린 대주술사 (던전 우두머리 dgGoblinSage · 2026-12-12 사용자: 좀비 같은 뒤틀린 주술사)
새로 그리지 않는다: 고블린 주술사(people.py m_goblinShaman) 그림에 덧붙인다 —
살은 썩은 잿빛 초록 · 수염 · 옷은 때 묻은 잿빛 · 모자는 어둡게 · 한쪽 눈은 꿰매고 한쪽은 초록빛 · 지팡이 끝에 작은 해골.
python3 tools/goblin_sage.py → public/assets/custom/goblin_sage.png · tools/sprites/goblin_sage.json (u_goblinSage)"""
import json, os
from PIL import Image
from sprites import OUT, meta_path, build_manifest

W, H, ROW0 = 26, 32, 417  # people.png 안의 m_goblinShaman (idle · run · work)
OL = (34, 34, 34)
REC = {(97, 140, 59): (104, 124, 82), (122, 176, 74): (150, 170, 116),  # 살
       (253, 247, 237): (184, 176, 156),  # 수염 · 옷
       (79, 55, 31): (56, 40, 44), (106, 74, 42): (78, 56, 60), (124, 81, 37): (92, 64, 66), (138, 90, 50): (104, 74, 76)}  # 모자
SKIN = {(104, 124, 82), (150, 170, 116)}
GLOW, PALE, BONE, BONE_D, STITCH = (150, 240, 90), (220, 255, 170), (226, 216, 186), (150, 140, 116), (150, 40, 50)

def px(im, x, y): return im.getpixel((x, y)) if 0 <= x < W and 0 <= y < H else (0, 0, 0, 0)
def put(im, x, y, c):
    if 0 <= x < W and 0 <= y < H: im.putpixel((x, y), c + (255,))

def fix(f):
    im = f.copy()
    for y in range(H):
        for x in range(W):
            p = im.getpixel((x, y))
            if p[3] and p[:3] in REC: put(im, x, y, REC[p[:3]])
    # 눈: 살 사이에 낀 짙은 칸 (왼쪽에서부터 둘)
    eyes = sorted({x for y in range(H) for x in range(W) if px(im, x, y)[:3] == OL and px(im, x, y)[3]
                   and px(im, x - 1, y)[:3] in SKIN and px(im, x + 1, y)[:3] in SKIN})
    for i, ex in enumerate(eyes[:2]):
        ys = [y for y in range(H) if px(im, ex, y)[:3] == OL and px(im, ex - 1, y)[:3] in SKIN and px(im, ex + 1, y)[:3] in SKIN]
        y0 = min(ys)
        if i == len(eyes[:2]) - 1:  # 앞쪽 눈 = 초록빛 (가로 1 · 세로 2)
            put(im, ex, y0, PALE); put(im, ex, y0 + 1, GLOW)
        else:  # 뒤쪽 눈 = 꿰맴
            for yy in (y0, y0 + 1): put(im, ex, yy, STITCH)
            if px(im, ex - 1, y0 + 1)[:3] in SKIN: put(im, ex - 1, y0 + 1, STITCH)
    # 지팡이 끝 해골: 맨 위 빛 칸 위에
    tips = [(x, y) for y in range(H) for x in range(W) if px(im, x, y)[:3] == (155, 225, 93)]
    if tips:
        tx, ty = min(tips, key=lambda t: t[1])
        for x, y, _ in [(x, y, 0) for x, y in tips]: put(im, x, y, GLOW)
        skull = ['.ooo.', 'obbbo', 'ogbgo', 'obbbo', '.oBo.']
        for dy, row in enumerate(skull):
            for dx, ch in enumerate(row):
                c = {'o': OL, 'b': BONE, 'B': BONE_D, 'g': GLOW}.get(ch)
                if c: put(im, tx - 2 + dx, ty - 4 + dy, c)
        put(im, tx, ty - 5, PALE)
    return im

src = Image.open(os.path.join(OUT, 'people.png')).convert('RGBA')
out = Image.new('RGBA', (W * 4, H * 3))
for r in range(3):
    for i in range(4):
        out.paste(fix(src.crop((i * W, (ROW0 + r) * H, (i + 1) * W, (ROW0 + r + 1) * H))), (i * W, r * H))
ed = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'edit', 'u_goblinSage.png')  # 도트 편집기로 고친 그림이 있으면 그것을 쓴다
if os.path.exists(ed) and Image.open(ed).size == out.size: out = Image.open(ed).convert('RGBA'); print('u_goblinSage 고친 그림을 쓴다')
out.save(os.path.join(OUT, 'goblin_sage.png'))
json.dump({'u_goblinSage': {'img': 'goblin_sage.png', 'w': W, 'h': H, 'y0': 0, 'anims': {'idle': {'row': 0, 'n': 4}, 'run': {'row': 1, 'n': 4}, 'work': {'row': 2, 'n': 4}}}},
          open(meta_path('goblin_sage'), 'w'), indent=1)
build_manifest()
