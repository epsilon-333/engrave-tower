# 채널 프로필 그림 (동그랗게 잘려도 되는 정사각형 1000).  python3 tools/store/avatar.py <나올 폴더>
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from thumb import *
N = 1000; yy, xx = np.mgrid[0:N, 0:N].astype(float)
def back(z=2.0, x=560, y=0):  # 타이틀 그림의 숲을 어둡게 · 가운데서 주황빛
  im = np.asarray(Image.fromarray(np.clip(BG, 0, 255).astype('uint8')).crop((x, y, x + int(N / z * 1.6), y + int(N / z * 1.6))).resize((N, N), Image.LANCZOS)).astype(float) * 0.5
  d = np.exp(-(((xx - 500) / 470) ** 2 + ((yy - 480) / 470) ** 2))[..., None]
  return Image.fromarray(np.clip(im + d * np.array((120, 42, 14)), 0, 255).astype('uint8')).convert('RGBA')
def sun(im, z, cy): s = spr('fxecl_bsun.png', 300, 0, 150, 150, z); f = Image.new('RGBA', im.size); f.paste(s, (500 - s.width // 2, cy - s.height // 2)); im.alpha_composite(f)
def king():
  im = back(); sun(im, 7, 470); k = spr('eclipseKing3.png', 0, 0, 196, 168, 11); f = Image.new('RGBA', im.size); f.paste(k, (500 - k.width // 2, 235)); im.alpha_composite(f); return im
def letter():
  im = back(); sun(im, 7, 500); a = logo.crop((0, 0, 192, logo.height)); a = np.asarray(a).copy()
  n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype('uint8')); big = 1 + st[1:, 4].argmax(); keep = cv2.dilate((lab == big).astype('uint8'), np.ones((3, 3), 'uint8')); a[..., 3] = a[..., 3] * keep
  l = Image.fromarray(a); l = l.crop(l.getbbox()); w = 390; l = l.resize((w, round(l.height * w / l.width)), Image.LANCZOS); im.alpha_composite(l, (500 - w // 2, 492 - l.height // 2)); return im
o = Image.new('RGB', (1640, 1000), (32, 32, 32))
for i, (n, f) in enumerate((('king', king), ('letter', letter))):
  im = f().convert('RGB'); im.save(f'{OUT}/ARCHE_profile_{n}.png')
  for s, x, y in ((640, i * 820 + 80, 40), (160, i * 820 + 180, 740), (48, i * 820 + 420, 800)):
    m = Image.new('L', (s * 4, s * 4)); __import__('PIL.ImageDraw', fromlist=['x']).Draw(m).ellipse((0, 0, s * 4, s * 4), fill=255); o.paste(im.resize((s, s), Image.LANCZOS), (x, y), m.resize((s, s)))
o.save(OUT + '/check.png')
