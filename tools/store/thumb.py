# 상점 썸네일: 타이틀 그림(종족 여덟) + 100층 일식의 왕(게임 도트 그대로 정수 배) + ARCHE 글자.  python3 tools/store/thumb.py <나올 폴더>
import sys, os, cv2, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/public/assets/'; OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
base = Image.open(R + 'title_bg.webp').convert('RGB'); A = np.asarray(base).copy()
LX, LY, LX1, LY1 = 660, 95, 1310, 335
c = A[LY:LY1, LX:LX1].astype(float); logo = Image.fromarray(np.dstack([c, np.clip((c.max(2) - 95) / 70, 0, 1) * 255]).astype('uint8'))
logo = logo.crop(logo.getbbox())
def clean():  # 원래 글자 지우기: 글자 자리만 둘레 숲으로 메운다
  m = np.zeros(A.shape[:2], 'uint8'); m[LY:LY1, LX:LX1] = (c.max(2) > 62) * 255; m = cv2.dilate(m, np.ones((19, 19), 'uint8'))
  s = cv2.inpaint(A, m, 9, cv2.INPAINT_TELEA); b = cv2.GaussianBlur(s, (0, 0), 14); k = cv2.GaussianBlur(m, (0, 0), 9)[..., None] / 255.
  return (s * (1 - k) + b * k)
BG = clean(); H, W = BG.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
def spr(f, x, y, w, h, z): i = Image.open(R + 'custom/' + f).convert('RGBA').crop((x, y, x + w, y + h)); i = i.crop(i.getbbox()); return i.resize((i.width * z, i.height * z), Image.NEAREST)
def glow(im, x, y, r, col, a): d = np.exp(-(((xx - x) / r) ** 2 + ((yy - y) / r) ** 2)); return im + d[..., None] * np.array(col) * a
def scene(kx=1500, ky=900, z=8, dark=0.62):
  im = BG.copy(); d = np.clip(1 - np.exp(-(((xx - 600) / 620) ** 2 + ((yy - 900) / 260) ** 2)) * 1.0, 0, 1)
  im = im * (1 - (1 - dark) * d)[..., None]
  sy = ky - 78 * z * 0.8
  im = glow(im, kx, sy, 640, (150, 52, 16), 0.75); im = glow(im, kx, sy, 330, (255, 120, 30), 0.55); im = glow(im, kx, ky, 330, (110, 40, 10), 0.35)
  im = im * (1 - 0.6 * np.exp(-(((xx - kx) / 260) ** 2 + ((yy - ky + 4) / 34) ** 2)))[..., None]
  im = Image.fromarray(np.clip(im, 0, 255).astype('uint8')).convert('RGBA')
  sun = spr('fxecl_bsun.png', 300, 0, 150, 150, z); T = int(sy - sun.height / 2); cut = max(0, -T)
  sun = sun.crop((0, cut, sun.width, min(sun.height, ky - 6 * z - T)))  # 발밑으로는 불꽃이 나오지 않는다
  im.alpha_composite(sun, (int(kx - sun.width / 2), T + cut))
  king = spr('eclipseKing3.png', 0, 0, 196, 168, z); im.alpha_composite(king, (int(kx - king.width / 2), ky - king.height))
  return im
def put_logo(im, cx, y, w):
  l = logo.resize((w, round(logo.height * w / logo.width)), Image.LANCZOS); a = l.split()[3]; P = 40
  sh = Image.new('L', (l.width + 2 * P, l.height + 2 * P)); sh.paste(a, (P, P)); s = cv2.GaussianBlur(cv2.dilate(np.asarray(sh), np.ones((9, 9), 'uint8')), (0, 0), 9)
  im.alpha_composite(Image.fromarray(np.dstack([np.full(s.shape, 8), np.full(s.shape, 6), np.full(s.shape, 20), np.clip(s * 1.0, 0, 235)]).astype('uint8')), (int(cx - w / 2 - P), max(0, y - P))) ; im.alpha_composite(l, (int(cx - w / 2), y)); return im
if __name__ == '__main__':
  im = put_logo(scene(), 560, 170, 900).convert('RGB'); im.resize((1920, 1080), Image.LANCZOS).save(OUT + '/ARCHE_thumbnail_1920x1080.png'); im.resize((1280, 720), Image.LANCZOS).save(OUT + '/ARCHE_thumbnail_1280x720.png')
  im.resize((320, 180), Image.LANCZOS).save(OUT + '/small.png')
