"""몬스터 그림체 재기 (2026-12-23 사용자: 「색 교차가 너무 많아도 · 면이 너무 많아도 이상하다 · 플레이어 그림체에 맞춰」)
  python3 tools/monstyle.py 폴더   플레이어 · 모든 잡몹 서기 첫 장면을 나란히 붙이고 두 숫자를 낸다
  교차 = 안쪽 칸에서 이웃과 색이 다른 비율 (높으면 지저분) · 빈 면 = 3×3이 한 색인 칸의 비율 (높으면 밋밋)"""
import sys, json, glob, os
import numpy as np
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); C = f'{R}/public/assets/custom'
def met(im):
    a = np.asarray(im.convert('RGBA')).astype(int); on = a[..., 3] > 128; k = np.where(on, a[..., 0] * 65536 + a[..., 1] * 256 + a[..., 2], -1); ink = on & (a[..., :3].sum(2) < 110)
    b = on & ~ink; d = n = 0
    for ax in (0, 1):
        A = np.take(k, range(k.shape[ax] - 1), ax); B = np.take(k, range(1, k.shape[ax]), ax); m = np.take(b, range(k.shape[ax] - 1), ax) & np.take(b, range(1, k.shape[ax]), ax); d += (A != B)[m].sum(); n += m.sum()
    f = 0
    for y, x in zip(*np.nonzero(b[1:-1, 1:-1])): f += (k[y:y + 3, x:x + 3] == k[y + 1, x + 1]).all()
    return d / max(1, n), f / max(1, b.sum()), len(np.unique(k[b])), int(on.any(1).sum())
def players():
    A = Image.open(f'{R}/public/assets/0x72/sheet.png').convert('RGBA')
    for l in open(f'{R}/public/assets/0x72/tile_list.txt'):
        t = l.split()
        if len(t) >= 5 and t[0].endswith('_f0') and 'idle' in t[0] and t[0].split('_idle')[0] in ('elf_m', 'orc_warrior', 'lizard_m', 'knight_m', 'wizzard_m', 'elf_f', 'knight_f', 'ogre', 'big_demon', 'orc_shaman', 'masked_orc', 'chort', 'wogol'): x, y, w, h = map(int, t[1:5]); yield t[0], A.crop((x, y, x + w, y + h))
def mobs():
    for f in sorted(glob.glob(f'{R}/tools/sprites/m3_*.json')):
        for b, d in json.load(open(f)).items():
            s = Image.open(f'{C}/{d["img"]}').convert('RGBA'); g = lambda a, i: s.crop((i * d['w'], d['anims'][a]['row'] * d['h'], (i + 1) * d['w'], (d['anims'][a]['row'] + 1) * d['h'])); yield b[4:], g('idle', 0), g('attack', 2)
def sheet(items, out, Z=4, cols=8):
    W, H = 104, 74; im = Image.new('RGBA', (cols * W, -(-len(items) // cols) * H), (92, 112, 84, 255)); pl = [p for _, p in players()]
    for i, (n, a, b) in enumerate(items):
        x, y = i % cols * W, i // cols * H; q = pl[i % len(pl)]
        for j, s in enumerate((q, a, b)):
            if s is None: continue
            bb = s.getbbox(); s = s.crop(bb); im.alpha_composite(s, (max(0, x + (0, 22, 60)[j]), max(0, y + H - 6 - s.height)))
    im = im.resize((im.width * Z // 2, im.height * Z // 2), 0); d = ImageDraw.Draw(im)
    for i, (n, *_) in enumerate(items): d.text((i % cols * W * Z // 2 + 3, i // cols * H * Z // 2 + 2), n, fill='white')
    im.convert('RGB').save(out)
if __name__ == '__main__':
    out = sys.argv[1]; P = [met(p) for _, p in players()]
    for (n, _), m in zip(players(), P): print('플레이어', n, *(round(v, 2) for v in m))
    L = [(n, a, b, met(a)) for n, a, b in mobs()]; print('잡몹', len(L)); q = lambda i: np.percentile([m[3][i] for m in L], [5, 25, 50, 75, 95]).round(2); print('교차', q(0), '빈 면', q(1), '색', q(2), '키', q(3))
    print('지저분', [(n, round(m[0], 2)) for n, _, _, m in sorted(L, key=lambda t: -t[3][0])[:24]]); print('밋밋', [(n, round(m[1], 2)) for n, _, _, m in sorted(L, key=lambda t: -t[3][1])[:30]])
    for i in range(0, len(L), 40): sheet([l[:3] for l in L[i:i + 40]], f'{out}/s{i // 40}.png')
