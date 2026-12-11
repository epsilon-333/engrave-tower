# 타이틀 · 종족 고르기 · 로그인용 「밤 숲」 테두리 (2026-12-11 · 사용자: 배경화면에 맞춰 UI)
# 숲 그림의 남보라 밤하늘 · ARCHE 글자의 연보라 · 등불 주황에서 색을 땄다. 9조각 border-image (한 도트 = 화면 2칸)
# python3 tools/uinight.py → public/assets/ui/night_*.png
from PIL import Image
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'ui')
INK = (12, 10, 22, 255)
EDGE, EDGE_HI, EDGE_SH = (92, 80, 130, 255), (176, 158, 220, 255), (52, 44, 78, 255)
LAMP, LAMP_HI = (240, 170, 72, 255), (255, 224, 150, 255)

def frame(n, fill, corner):
    im = Image.new('RGBA', (n, n), fill); p = im.load()
    for i in range(n):
        p[i, 0] = p[i, n - 1] = p[0, i] = p[n - 1, i] = INK
    for i in range(1, n - 1):
        p[i, 1] = EDGE; p[1, i] = EDGE
        p[i, n - 2] = EDGE_SH; p[n - 2, i] = EDGE_SH
    for i in range(2, n - 2):
        p[i, 2] = p[2, i] = p[i, n - 3] = p[n - 3, i] = INK
    if corner:  # 모서리마다 작은 마름모 (연보라 · 가운데 빛)
        for (cx, cy) in [(1, 1), (n - 2, 1), (1, n - 2), (n - 2, n - 2)]:
            for dx, dy in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]:
                x, y = cx + dx, cy + dy
                if 0 <= x < n and 0 <= y < n: p[x, y] = corner
            p[cx, cy] = (255, 246, 255, 255)
    return im

os.makedirs(OUT, exist_ok=True)
frame(16, (16, 16, 32, 214), EDGE_HI).save(os.path.join(OUT, 'night_frame.png'))
frame(12, (16, 16, 32, 200), None).save(os.path.join(OUT, 'night_thin.png'))
frame(12, (34, 30, 58, 230), None).save(os.path.join(OUT, 'night_btn.png'))
b = frame(12, (226, 150, 64, 255), None); q = b.load()  # 등불 빛 단추 (고를 때 · 시작)
for i in range(1, 11): q[i, 1] = LAMP_HI; q[1, i] = LAMP_HI
b.save(os.path.join(OUT, 'night_btn_on.png'))
sel = frame(12, (40, 34, 70, 235), None); s = sel.load()
for i in range(1, 11): s[i, 1] = s[1, i] = LAMP_HI; s[i, 10] = s[10, i] = LAMP
sel.save(os.path.join(OUT, 'night_sel.png'))
print('ok')
