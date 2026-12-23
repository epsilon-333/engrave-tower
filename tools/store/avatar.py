# 채널 프로필 그림: 게임 캐릭터 얼굴 하나를 크게 · 배경은 단색 (동그랗게 잘린다 · 1000×1000).  python3 tools/store/avatar.py <나올 폴더>
import sys, os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/public/assets/'; OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); N = 1000
def cut(f, x, y, w, h): return Image.open(R + f).convert('RGBA').crop((x, y, x + w, y + h))
P = { # 이름: (그림, 배수, 얼굴 가운데 칸 x · y, 배경색)
  'dragon': (cut('custom/dragonkin.png', 0, 0, 34, 28), 50, None, '#f6c945'),
  'knight': (cut('0x72/sheet.png', 128, 100, 16, 28), 48, None, '#4a2f7a'),
  'undead': (cut('0x72/sheet.png', 0, 0, 1, 1), 50, None, '#f0a030'),
  'king': (cut('custom/eclipseKing3.png', 0, 0, 196, 168), 18, None, '#2b8a86'),
}
for l in open(R + '0x72/tile_list.txt'):
  a = l.split()
  if a and a[0] in ('necromancer_idle_anim_f0', 'necromancer_anim_f0'): P['undead'] = (cut('0x72/sheet.png', *map(int, a[1:5])), 58, None, '#f0a030')
C = { 'dragon': (0.47, 0.34), 'knight': (0.5, 0.36), 'undead': (0.54, 0.42), 'king': (0.5, 0.33) } # 몸 상자에서 가운데에 둘 자리
def make(n):
  im, z, _, bg = P[n]; im = im.crop(im.getbbox()); im = im.crop((4, 0, im.width, im.height)) if n == 'dragon' else im; cx, cy = im.width * C[n][0], im.height * C[n][1]
  o = Image.new('RGBA', (N, N), bg); f = Image.new('RGBA', (N, N)); f.paste(im.resize((im.width * z, im.height * z), Image.NEAREST), (round(N / 2 - cx * z), round(N / 2 - cy * z))); o.alpha_composite(f); return o.convert('RGB')
o = Image.new('RGB', (len(P) * 460 + 20, 700), (32, 32, 32))
for i, n in enumerate(P):
  im = make(n); im.save(f'{OUT}/ARCHE_profile_{n}.png')
  for s, x, y in ((420, i * 460 + 30, 30), (120, i * 460 + 70, 490), (48, i * 460 + 250, 526)):
    m = Image.new('L', (s * 4, s * 4)); ImageDraw.Draw(m).ellipse((0, 0, s * 4, s * 4), fill=255); o.paste(im.resize((s, s), Image.LANCZOS), (x, y), m.resize((s, s)))
o.save(OUT + '/check.png')
