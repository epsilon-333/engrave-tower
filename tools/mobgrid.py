"""칸에 직접 찍는 잡몹 (2026-12-23 사용자: 「깔끔하지가 못하다 · 눈도 못생기고 형체도 어색 · 몸 부위 구별도 어렵다」)
플레이어 그림(0x72) 문법: 네모난 큰 머리 · 눈 2칸 · 부위마다 색 하나 + 뒤쪽 그늘 하나(+ 빛 하나) · 겉에만 외곽선 한 겹 · 겹치는 부위 사이는 외곽선 색 한 줄.
부위(글자 그림)를 칸 단위로만 옮겨 움직인다 → 장면마다 모양이 흔들리지 않는다."""
import numpy as np
from PIL import Image
INK = (34, 34, 34)
N4 = ((0, 1), (1, 0), (0, -1), (-1, 0))
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
class Cv:
    def __init__(s, W=64, H=48, pal={}): s.W, s.H, s.a = W, H, np.zeros((H, W, 4), np.uint8); s.pal = {'#': INK, **{k: hx(v) for k, v in pal.items()}}
    def put(s, cells, sep=True):      # cells {(x,y): 글자} · sep: 앞에 온 부위 둘레에 외곽선 한 줄
        if sep:
            for (x, y) in cells:
                for a, b in N4:
                    q = (x + a, y + b)
                    if q not in cells and 0 <= q[0] < s.W and 0 <= q[1] < s.H and s.a[q[1], q[0], 3]: s.a[q[1], q[0]] = (*INK, 255)
        for (x, y), c in cells.items():
            if 0 <= x < s.W and 0 <= y < s.H: s.a[y, x] = (*s.pal[c], 255)
    def part(s, g, x, y, sep=True, flip=False):
        L = [r for r in g.strip('\n').split('\n')]; w = max(map(len, L)); s.put({(x + (w - 1 - i if flip else i), y + j): c for j, r in enumerate(L) for i, c in enumerate(r) if c not in '. '}, sep)
    def out(s):
        on = s.a[..., 3] > 0; p = np.pad(on, 1); nb = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]; s.a[nb & ~on] = (*INK, 255); return Image.fromarray(s.a)
