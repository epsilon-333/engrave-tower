"""개발 과정 영상 그림 장면: python3 tools/devlog/boards.py <찍은 폴더> <옛 그림 폴더> <나올 폴더> [장면,…]
세로 영상용은 VERT=1 (1080×1920 · 이름 끝에 _v). 버린 그림과 지금 그림을 게임 바닥 위에 세워 보여 준다 (60fps mkv). 옛 그림 폴더: flat/m3_*.png(65ef162) · golem_pick.png · moss_golem.png(버린 골렘 시안) · 3dcaaba_*.png/json(다리가 떨어지던 늑대 · 납작해지던 골렘)"""
import sys, json, subprocess, os
import numpy as np
from PIL import Image
CAP, OLD, OUT = sys.argv[1:4]; WANT = sys.argv[4].split(',') if len(sys.argv) > 4 else None
A = 'public/assets/custom/'; VERT = bool(os.environ.get('VERT')); W, H = (1080, 1920) if VERT else (1920, 1080)
def still(n):
    p = f'{OUT}/{n}_{os.getpid()}.png'; subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{CAP}/{n}.mkv', '-frames:v', '1', p], check=True); im = Image.open(p).convert('RGB'); os.remove(p); return im.crop((656, 0, 1264, 1080)).resize((W, H), 0) if VERT else im
def dark(im, k):  # 가장자리로 갈수록 어둡게: 가운데 그림이 보이게
    a = np.asarray(im).astype(float); y, x = np.mgrid[0:H, 0:W]; v = 1 - .55 * np.clip(np.hypot((x - W / 2) / W, (y - H / 2) / H) * 1.5, 0, 1); return Image.fromarray((a * k * v[..., None]).astype('uint8')).convert('RGBA')
def frames(png, js, an):
    d = list(js.values())[0]; r = d['anims'][an]; im = Image.open(png).convert('RGBA'); y0 = d.get('y0', 0) + r['row'] * d['h']; return [im.crop((i * d['w'], y0, (i + 1) * d['w'], y0 + d['h'])) for i in range(r['n'])]
def now(n, an): return frames(f'{A}f3_{n}.png', json.load(open(f'tools/sprites/f3_{n}.json')), an)
def was(n, an): return frames(f'{OLD}/3dcaaba_{n}.png', json.load(open(f'{OLD}/3dcaaba_{n}.json')), an)
def flat(n, an): im = Image.open(f'{OLD}/flat/m3_{n}.png').convert('RGBA'); w, h = 80, 72; r, k = {'idle': (0, 8), 'run': (1, 6), 'attack': (2, 6)}[an]; w = im.width // 8; h = im.height // 5; return [im.crop((i * w, r * h, i * w + w, r * h + h)) for i in range(k)]
def trim(fr): # 모든 장면에 같은 칸
    b = [f.getbbox() for f in fr if f.getbbox()]; x0, y0, x1, y1 = min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b); return [f.crop((x0, y0, x1, y1)) for f in fr]
def big(fr, z): return [f.resize((f.width * z, f.height * z), 0) for f in fr]
def key(im, box, z): # 회청색 바탕의 시안 → 투명 · 도트 한 칸 크기로 되돌린다
    c = im.crop(box).convert('RGB'); a = np.asarray(c).astype(int); bg = a[2, 2]; m = np.abs(a - bg).sum(2) > 12; o = np.dstack([a, m * 255]).astype('uint8'); return trim([Image.fromarray(o)])[0]
def shadow(d, w): # 게임처럼 발밑 그림자
    s = Image.new('RGBA', (w, max(12, w // 6)), 0); y, x = np.mgrid[0:s.height, 0:w]; u = 6; e = ((x // u * u + 3 - w / 2) / (w / 2)) ** 2 + ((y // u * u + 3 - s.height / 2) / (s.height / 2)) ** 2 < 1; a = np.zeros((s.height, w, 4), 'uint8'); a[..., 3] = e * 90; return Image.fromarray(a)
class Sp:
    def __init__(s, fr, x, y, fps=9, t0=0, once=False, drop=0, t1=99): s.fr, s.x, s.y, s.fps, s.t0, s.once, s.drop, s.t1 = fr, x, y, fps, t0, once, drop, t1; s.sh = shadow(0, int(fr[0].width * .7))
    def put(s, im, t):
        if t < s.t0 or t >= s.t1: return
        u = t - s.t0; i = int(u * s.fps); i = min(i, len(s.fr) - 1) if s.once else i % len(s.fr); f = s.fr[i]; dy = 0
        if s.drop: k = min(1, u / .22); dy = -int((1 - k * k) * s.drop); 
        im.alpha_composite(s.sh, (s.x - s.sh.width // 2, s.y - s.sh.height // 2)); y = s.y - f.height + dy; x = s.x - f.width // 2
        if y < 0: f = f.crop((0, -y, f.width, f.height)); y = 0
        if y < H: im.alpha_composite(f, (max(0, x), y))
def film(name, secs, bg, sps):
    if WANT and name not in WANT: return
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-qp', '8', '-pix_fmt', 'yuv444p', f'{OUT}/{name}{"_v" if VERT else ""}.mkv'], stdin=subprocess.PIPE)
    for f in range(int(secs * 60)):
        im = bg.copy()
        for s in sps: s.put(im, f / 60)
        p.stdin.write(im.convert('RGB').tobytes())
    p.stdin.close(); p.wait(); print(name, secs)
CAVE, GRASS = dark(still('floor0'), .62), dark(still('grass0'), .62)
SIX = [('goblin', 'Goblin'), ('skeleton', 'Skeleton'), ('frostWolf', 'Wolf'), ('rockGolem', 'RockGolem'), ('toad', 'Toad'), ('shroom', 'Shroom'), ('bat', 'Bat'), ('poisonSpider', 'PoisonSpider')]
FJ, FI = json.load(open('art/source/first_mobs.json')), Image.open('art/source/first_mobs.png').convert('RGBA')
first = lambda n: FI.crop((FJ[n][0], FJ[n][1], FJ[n][0] + FJ[n][2], FJ[n][1] + FJ[n][3]))
AT = [(290 + i % 2 * 500, 640 + i // 2 * 230) for i in range(8)] if VERT else [(300 + i % 4 * 440, 450 + i // 4 * 400) for i in range(8)]
CX, CY = (540, 1240) if VERT else (960, 800)
film('mobs0', 5, CAVE, [Sp(big([first(n)], 10), *AT[i], t0=.15 + i * .16, drop=60) for i, (n, _) in enumerate(SIX)])
film('mobs1', 5, CAVE, [Sp(big(trim(flat(m, 'run')), 8), *AT[i], t0=i * .1, fps=8) for i, (_, m) in enumerate(SIX)])
film('mobs2', 7, CAVE, [Sp(big(trim(now(n, 'run')), 10), *AT[i], fps=10, t1=3.4) for i, (n, _) in enumerate(SIX)] + [Sp(big(trim(now(n, 'attack')), 10), *AT[i], fps=9, t0=3.4) for i, (n, _) in enumerate(SIX)])
G = Image.open('art/source/sheet_moss_golem.webp').convert('RGB')
def sheet(i): a = np.asarray(G.crop((i * 313 + 8, 8, i * 313 + 306, 306))).astype(int); m = np.abs(a - a[3, 3]).sum(2) > 40; o = np.dstack([a, m * 255]).astype('uint8'); return Image.fromarray(o)
film('golem0', 5.5, CAVE, [Sp(big(trim([sheet(i) for i in range(4)]), 3), CX, CY, fps=5)])
P = Image.open(f'{OLD}/golem_pick.png'); K = [key(P, (i * 520 + 4, 4, i * 520 + 516, 560), 1) for i in range(3)]
film('golem1', 4.5, CAVE, [Sp([k.resize((k.width * 2 // 3, k.height * 2 // 3), 0) if VERT else k], 540 if VERT else 400 + i * 560, 715 + i * 335 if VERT else 780, t0=.1 + i * .45, drop=90) for i, k in enumerate(K)])
Q = Image.open(f'{OLD}/moss_golem.png'); L = [key(Q, b, 1) for b in ((4, 4, 300, 368), (620, 4, 930, 368))]
film('golem2', 5.5, CAVE, [Sp(big([L[0]], 3 if VERT else 2), CX, CY + 60, drop=90, t0=.05)])
def arrow(z): # 떨어진 다리를 가리키는 화살표
    im = Image.new('RGBA', (9, 9), 0); [im.putpixel((x, y), (255, 200, 90, 255)) for y in range(9) for x in range(9) if (y < 4 and abs(x - 4) <= 4 - (3 - y) + 0 and y >= 0) or (y >= 4 and abs(x - 4) <= 1)]; return big([im], z)
film('oops1', 4, GRASS, [Sp(big(trim(was('frostWolf', 'run')[4:8]), 21), CX, CY - 60 if VERT else 690, fps=4), Sp(arrow(9), CX + 5, CY + 80 if VERT else 830, t0=.3)])
D = trim(was('rockGolem', 'death')); film('oops2', 5, CAVE, [Sp(big([D[0]] * 6 + D + [D[-1]] * 30, 16 if VERT else 11), CX, CY, fps=9, once=True)])
film('fixed', 4, GRASS, [Sp(big(trim(now('frostWolf', 'run')), 18 if VERT else 12), CX if VERT else 600, 760, fps=10), Sp(big(trim(now('rockGolem', 'run')), 16 if VERT else 11), CX if VERT else 1330, 1300 if VERT else 760, fps=9)])
# 나란히 비교용: 가운데 900×900 안에 넷을 크게 (edit.py의 vs가 가운데를 잘라 왼쪽 · 오른쪽에 놓는다)
FOUR = [SIX[i] for i in (1, 2, 3, 6)]; AT4 = [(CX - 225 + i % 2 * 450, 500 + i // 2 * 370) for i in range(4)]; Z4 = 11
film('vs_first', 14, CAVE, [Sp(big([first(n)], Z4), *AT4[i]) for i, (n, _) in enumerate(FOUR)])
film('vs_redo', 8, CAVE, [Sp(big(trim(flat(m, 'run')), 9), *AT4[i], fps=8, t0=.1 + i * .12, drop=60) for i, (_, m) in enumerate(FOUR)])
film('vs_now', 8, CAVE, [Sp(big(trim(now(n, 'run')), Z4), *AT4[i], fps=10, t1=2.4) for i, (n, _) in enumerate(FOUR)] + [Sp(big(trim(now(n, 'attack')), Z4), *AT4[i], fps=9, t0=2.4) for i, (n, _) in enumerate(FOUR)])
def wolf(f): return big(trim(f('frostWolf', 'run')[4:8]), 21)
film('vs_wolf0', 6, GRASS, [Sp(wolf(was), CX, 690, fps=4), Sp(arrow(9), CX + 5, 830, t0=.3)])
film('vs_wolf1', 6, GRASS, [Sp(wolf(now), CX, 690, fps=4)])
