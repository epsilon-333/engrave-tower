# UI 테두리 도트 그림 (2026-12-05 · 「나무 판 · 놋쇠 모서리」 시안 ui-proposal-pixel.html 2번)
# CSS border-image 9조각으로 쓴다: 한 도트 = 화면 2칸(border-image-width = 조각 × 2)
# python3 tools/uiframes.py → public/assets/ui/*.png
from PIL import Image
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'ui')
INK, W0, W1, W2, HI, SH = (26, 17, 10, 255), (106, 68, 40, 255), (94, 60, 34, 255), (115, 74, 44, 255), (154, 106, 62, 255), (62, 40, 20, 255)
B, BH, BS, RV = (200, 144, 46, 255), (240, 200, 96, 255), (138, 92, 28, 255), (255, 240, 176, 255)
IN = (30, 22, 14, 242)

def frame(n, thin):
    im = Image.new('RGBA', (n, n), IN); p = im.load()
    for i in range(n):
        p[i, 0] = p[i, n - 1] = p[0, i] = p[n - 1, i] = INK
    band = [1] if thin else [1, 2]
    for k in band:
        for i in range(1, n - 1):
            c = W1 if (i // 2) % 2 else W2
            p[i, k] = HI if k == 1 else c; p[i, n - 1 - k] = SH if k == 1 else c
            p[k, i] = c if k > 1 else W0; p[n - 1 - k, i] = c if k > 1 else W0
    d = band[-1] + 1
    for i in range(d, n - d):
        p[i, d] = p[i, n - 1 - d] = p[d, i] = p[n - 1 - d, i] = INK
    if thin:  # 꺾쇠: 모서리마다 놋쇠 L
        L = 4
        for (cx, cy, sx, sy) in [(0, 0, 1, 1), (n - 1, 0, -1, 1), (0, n - 1, 1, -1), (n - 1, n - 1, -1, -1)]:
            for t in range(L):
                p[cx + sx * t, cy] = B; p[cx, cy + sy * t] = B
                if t: p[cx + sx * t, cy + sy] = BS; p[cx + sx, cy + sy * t] = BS
            p[cx, cy] = BH
    else:  # 놋쇠 쇠붙이 + 못
        for (cx, cy) in [(0, 0), (n - 6, 0), (0, n - 6), (n - 6, n - 6)]:
            for y in range(6):
                for x in range(6):
                    edge = x in (0, 5) or y in (0, 5)
                    p[cx + x, cy + y] = INK if edge else (BH if y == 1 else BS if y == 4 else B)
            p[cx + 2, cy + 2] = p[cx + 3, cy + 2] = p[cx + 2, cy + 3] = RV; p[cx + 3, cy + 3] = BS
    return im

def slot(n, inner, rim=(94, 60, 34, 255), hi=(138, 92, 52, 255)):
    im = Image.new('RGBA', (n, n), inner); p = im.load()
    for i in range(n):
        p[i, 0] = p[i, n - 1] = p[0, i] = p[n - 1, i] = INK
    for i in range(1, n - 1):
        p[i, 1] = hi; p[i, n - 2] = rim; p[1, i] = rim; p[n - 2, i] = rim
    return im

def button(n, face, hi, sh):
    im = Image.new('RGBA', (n, n), face); p = im.load()
    for i in range(n):
        p[i, 0] = p[i, n - 1] = p[0, i] = p[n - 1, i] = INK
    p[0, 0] = p[n - 1, 0] = p[0, n - 1] = p[n - 1, n - 1] = (0, 0, 0, 0)  # 모서리 한 칸 깎기
    for i in range(1, n - 1):
        p[i, 1] = hi; p[i, n - 2] = sh
    return im

os.makedirs(OUT, exist_ok=True)
frame(16, False).save(os.path.join(OUT, 'frame.png'))
frame(10, True).save(os.path.join(OUT, 'frame_thin.png'))
slot(6, (34, 24, 18, 255)).save(os.path.join(OUT, 'slot.png'))
button(6, (74, 50, 32, 255), (122, 84, 52, 255), (46, 30, 18, 255)).save(os.path.join(OUT, 'btn.png'))
button(6, (200, 144, 46, 255), (240, 200, 96, 255), (138, 92, 28, 255)).save(os.path.join(OUT, 'btn_on.png'))
button(6, (150, 52, 40, 255), (200, 96, 72, 255), (96, 30, 22, 255)).save(os.path.join(OUT, 'btn_danger.png'))
print('ok')
