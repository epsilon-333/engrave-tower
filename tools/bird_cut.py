# 폭풍 새 (55층 · 사용자 시트 art/source/sheet_storm_bird2.webp · 4×4: 날기 8 · 돌진 4 · 맞음 2 · 쓰러짐 2) → boss_stormBird_motion.png (b_stormBird)  ·  python tools/bird_cut.py  (2026-12-22)
# boss_cut.py로는 몸의 짙은 남색이 배경(22,25,51)과 가까워 배경으로 빠지고 얼룩졌다 → 원본 해상도에서 칸 가장자리부터 「배경색과 아주 가까운 곳」만 지우고,
# 도트 6칸마다 가장 많은 색 · 모든 장면이 같은 팔레트(12색) · 겉 한 겹 외곽선 · 장면 사이 튀는 점은 boss_cut.steady로
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from boss_cut import steady
from sprites import build_manifest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = np.array(Image.open(os.path.join(ROOT, 'art', 'source', 'sheet_storm_bird2.webp')).convert('RGB')).astype(int)
H, W = A.shape[:2]; CH, CW = H // 4, W // 4; D = 5.8; BG = np.array([17, 22, 45])
ROWS = {'idle': [(r, i) for r in (0, 1) for i in range(4)], 'run': [(r, i) for r in (0, 1) for i in range(4)],  # 날기 여덟 (2026-12-22 사용자 새 시트)
        'dash': [(2, i) for i in range(3)], 'attack': [(2, i) for i in range(3)], 'skill': [(r, i) for r in (0, 1) for i in range(4)], 'death': [(3, 2), (3, 3)]}  # 맞음 장면(넷째 줄 앞 둘)은 쓰지 않는다 (사용자) · 돌진 넷째 장은 바람 덩이가 몸에 엉겨 뺀다
OL = (14, 12, 30, 255)


def bgmask(c):  # 가장자리에서 이어진 배경색 (원본 해상도)
    ok = np.abs(c - BG).sum(2) < 16
    m = np.zeros_like(ok); m[0], m[-1], m[:, 0], m[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    while True:
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ok
        if (n == m).all(): return m
        m = n


def body_px(r, c):
    cell = A[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW]; return cell[~bgmask(cell)]


RCS = sorted({rc for v in ROWS.values() for rc in v})
rng = np.random.default_rng(1)
pix = np.concatenate([body_px(*rc) for rc in RCS]); pix = pix[rng.choice(len(pix), min(len(pix), 60000), replace=False)].astype(float)
# 팔레트 8색 (k-평균 · 밝기로 처음 값) + 부리 주황 · 흰 눈은 따로 박아 둔다 → 원본의 넓은 면을 그대로 · 얼룩 없이
L = pix @ [0.3, 0.59, 0.11]; cen = np.array([pix[np.argsort(L)[int(q * (len(L) - 1))]] for q in np.linspace(0.02, 0.98, 8)], float)
for _ in range(30):
    lab = ((pix[:, None] - cen[None]) ** 2).sum(2).argmin(1)
    cen = np.array([pix[lab == i].mean(0) if (lab == i).any() else cen[i] for i in range(len(cen))])
cen = cen[np.argsort(cen @ [0.3, 0.59, 0.11])].round().astype(np.uint8); CF = cen.astype(float)  # 어두운 → 밝은 순


def sample(r, c):
    cell = A[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW]; bg = bgmask(cell)
    nh, nw = int(CH // D), int(CW // D); q = np.zeros((nh, nw), int); al = np.zeros((nh, nw), bool)
    for j in range(nh):
        for i in range(nw):
            ys, xs = slice(int(j * D) + 1, int((j + 1) * D) - 1), slice(int(i * D) + 1, int((i + 1) * D) - 1)
            b = cell[ys, xs].reshape(-1, 3).astype(float); m = ~bg[ys, xs].reshape(-1)
            if m.mean() < 0.5: continue
            k = ((b[m][:, None] - CF[None]) ** 2).sum(2).argmin(1)
            al[j, i] = True; q[j, i] = np.bincount(k, minlength=len(cen)).argmax()  # 칸 안에서 가장 많은 팔레트 색
            if q[j, i] >= len(cen) - 3 and (k <= 1).mean() >= 0.12: q[j, i] = 0  # 흰 얼굴 속 눈처럼 밝은 칸 안의 작은 짙은 점은 짙은 쪽이 이긴다
    # 이펙트 조각 · 떨어진 점: 가장 큰 덩어리와 그에 붙은 것만 (8방향)
    lab = np.zeros(al.shape, int); k = 0; sizes = {}
    for y0 in range(nh):
        for x0 in range(nw):
            if al[y0, x0] and not lab[y0, x0]:
                k += 1; st = [(y0, x0)]; lab[y0, x0] = k; s = 0
                while st:
                    y, x = st.pop(); s += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = y + dy, x + dx
                            if 0 <= yy < nh and 0 <= xx < nw and al[yy, xx] and not lab[yy, xx]: lab[yy, xx] = k; st.append((yy, xx))
                sizes[k] = s
    big = max(sizes, key=sizes.get); keep = [q for q, s in sizes.items() if q == big or s >= max(5, 0.08 * sizes[big])]
    al &= np.isin(lab, keep)
    return q, al


cells = {rc: sample(*rc) for rc in RCS}
LIMB = 4


def drop_bits(im, lim=None):
    global LIMB
    if lim: LIMB = lim
    px = im.load(); w, h = im.size
    a = np.array(im)[..., 3] > 0  # 몸에서 떨어진 1~4칸 조각 (8방향) 지우기
    seen = np.zeros_like(a)
    for y0 in range(h):
        for x0 in range(w):
            if a[y0, x0] and not seen[y0, x0]:
                st = [(y0, x0)]; seen[y0, x0] = True; grp = []
                while st:
                    y, x = st.pop(); grp.append((x, y))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = y + dy, x + dx
                            if 0 <= yy < h and 0 <= xx < w and a[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
                if len(grp) <= LIMB:
                    for g in grp: px[g] = (0, 0, 0, 0)
    return im


# 얼굴 틀 하나 (2026-12-22 사용자: 머리는 원본처럼 파랑 · 흰 것은 볏 줄 · 앞얼굴 · 부리 / 눈은 원본처럼 파란 머리 위 짙은 칸 가로 1 · 세로 2 + 왼쪽 위 흰 반짝임)
# 원본 머리 모양을 보고 칸을 맞춘 틀 · 숫자 = 팔레트 (0 외곽선 · 1~8 어두운 → 밝은) · 장면마다 부리 끝을 찾아 그 자리에 박는다
HEAD = ['00.............', '020..00........', '0280.0230......', '.0880.05330....', '.08880055530...', '..0888555550...', '.05588855550...', '055558885550...', '055580568850...', '055550568880...', '.0555558884880.', '..0055558888880', '....000018880..', '........00880..', '..........00...']
HT = np.array([[-1 if ch == '.' else int(ch) for ch in r] for r in HEAD]); HTIP = max((x + y, x, y) for (y, x), v in np.ndenumerate(HT) if v == 8)[1:]


def to_idx(im, pal):
    a = np.array(im); o = np.full(a.shape[:2], -1)
    for i, c in enumerate(pal): o[(a[..., 3] > 0) & np.all(a[..., :3] == c, 2)] = i
    return o


def from_idx(o, pal):
    a = np.zeros(o.shape + (4,), np.uint8)
    for i, c in enumerate(pal): a[o == i] = (*c, 255)
    return Image.fromarray(a, 'RGBA').copy()


def beak_tip(f):  # 오른쪽 아래로 가장 먼 흰 칸 (날개 · 다리는 왼쪽 아래라 y - x로 거른다)
    h, w = f.shape; c = [(x + y, x, y) for y in range(2, h - 10) for x in range(w // 2, w) if f[y, x] == 8 and y - x < -20]
    return max(c)[1:] if c else None


def stamp_head(f, tp=None):
    """부리 끝 자리에 얼굴 틀을 박는다: 틀 둘레에 삐져나온 예전 머리(흰 볏 · 짙은 볏 · 얼굴)를 먼저 비우고 (뒤 날개 6 · 7은 남긴다)"""
    tp = tp or beak_tip(f)
    if tp is None: return f
    f = f.copy(); h, w = f.shape; ox, oy = tp[0] - HTIP[0], tp[1] - HTIP[1]
    th, tw = HT.shape; cleared = set()
    for y in range(max(0, oy - 2), min(h, oy + th)):
        for x in range(max(0, ox - 1), min(w, ox + tw + 2)):
            yy, xx = y - oy, x - ox
            if 0 <= yy < th and 0 <= xx < tw and HT[yy, xx] >= 0: continue
            near = any(0 <= yy + a < th and 0 <= xx + b < tw and HT[yy + a, xx + b] >= 0 for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2))
            if near and f[y, x] in (0, 1, 2, 8) and y < oy + th - 2: f[y, x] = -1; cleared.add((y, x))
    for (y, x), v in np.ndenumerate(HT):
        if v >= 0 and 0 <= oy + y < h and 0 <= ox + x < w: f[oy + y, ox + x] = v
    for _ in range(2):  # 비운 칸이 몸 안쪽이면 몸 색으로
        for (y, x) in cleared:
            if f[y, x] != -1: continue
            nb = [f[y + a, x + b] for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and 0 <= y + a < h and 0 <= x + b < w]
            body = [v for v in nb if v > 0]
            if sum(v >= 0 for v in nb) >= 6 and body: f[y, x] = max(set(body), key=body.count)
    return outline_idx(f)


def outline_idx(f):
    h, w = f.shape; g = f.copy()
    for y in range(h):
        for x in range(w):
            if f[y, x] > 0 and any(not (0 <= y + a < h and 0 <= x + b < w) or f[y + a, x + b] == -1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): g[y, x] = 0
    return g


def wing_dots(f, keep=()):  # 밝은 날개 · 얼굴 안의 검은 점 (둘레 여덟 칸 중 여섯 이상이 밝은 색) → 둘레 색
    h, w = f.shape; g = f.copy()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if f[y, x] not in (0, 1, 2) or (y, x) in keep: continue  # (눈은 틀이 나중에 다시 찍는다)
            nb = [f[y + a, x + b] for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
            lit = [v for v in nb if v >= 5]
            if len(lit) >= 6: g[y, x] = max(set(lit), key=lit.count)
    return g


def to_image(rc):
    q, al = cells[rc]; h, w = al.shape; o = np.zeros((h, w, 4), np.uint8)
    # 외톨이 색 정리: 둘레 8칸에 같은 색이 하나도 없는 점은 둘레에서 가장 많은 색으로 (두 번)
    for _ in range(2):
        nq = q.copy()
        for y in range(h):
            for x in range(w):
                if not al[y, x]: continue
                nb = [q[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= y + dy < h and 0 <= x + dx < w and al[y + dy, x + dx]]
                if nb and nb.count(q[y, x]) < 2 and q[y, x] > 0: nq[y, x] = max(set(nb), key=nb.count)  # 같은 색 이웃이 하나 이하면 (부리 · 발 · 눈은 그대로)
        q = nq
    o[..., :3] = cen[q]; o[..., 3] = al * 255
    im = Image.fromarray(o, 'RGBA').copy(); px = im.load()
    for y in range(h):
        for x in range(w):
            if al[y, x] and any(not (0 <= x + dx < w and 0 <= y + dy < h) or not al[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = OL
    drop_bits(im)
    bb = im.getbbox(); return im.crop(bb)


ims = {rc: to_image(rc) for rc in cells}
FW = max(i.width for i in ims.values()) + 2; FH = max(i.height for i in ims.values()) + 2
frames = {}
for name, rcs in ROWS.items():
    fl = []
    for rc in rcs:
        im = ims[rc]; f = Image.new('RGBA', (FW, FH)); f.alpha_composite(im, ((FW - im.width) // 2, FH - 1 - im.height)); fl.append(f)
    frames[name] = fl
steady(frames)
for fl in frames.values():
    for f in fl: drop_bits(f)  # steady가 앞 장면에서 옮겨 온 외톨이 점까지
PAL = [tuple(OL[:3])] + [tuple(int(v) for v in c) for c in cen]
PADK = 6  # 맞춰 옮겨도 날개 끝이 잘리지 않게 둘레 여유 (마지막에 모든 장면을 겹친 테두리로 다시 자른다)
for name in frames:
    fl = []
    for f in frames[name]:
        g = Image.new('RGBA', (FW + 2 * PADK, FH + 2 * PADK)); g.alpha_composite(f, (PADK, PADK)); fl.append(g)
    frames[name] = fl


def head_row(fl):  # 날기 · 돌진: 검은 점 지우기 → 부리 끝에 얼굴 틀 → 부리 끝을 첫 장면 자리로 (걷기 · 서기 둠칫둠칫 · 2026-12-22 사용자)
    idx = [wing_dots(to_idx(f, PAL)) for f in fl]; tips = [beak_tip(i) for i in idx]
    if None in tips: return fl
    out = []; tx, ty = tips[0]
    for i, tp in zip(idx, tips):
        g = from_idx(stamp_head(i, tp), PAL); out.append(g.transform(g.size, Image.AFFINE, (1, 0, tp[0] - tx, 0, 1, tp[1] - ty)))
    return out
if not os.environ.get('NOHEAD'):
    for name in ('idle', 'run', 'dash'):
        frames[name] = head_row(frames[name])
        for f in frames[name]: drop_bits(f, 8)  # 틀 밖에 남은 예전 볏 조각
    LIMB = 4
from bird_fly import fly_frames, dash_frames, death_frames  # 모든 장면 = 원본 도트(4.8)대로 섬세하게 · 같은 12색 (2026-12-22 사용자: 다 섬세하게)
fine = fly_frames(); dash = dash_frames(); dead = death_frames(); fw, fh = fine[0].size
GW, GH = 140, 80  # 넉넉한 판에 놓고 아래에서 모든 장면의 겹친 테두리로 자른다
def pad(f, ox, oy): g = Image.new('RGBA', (GW, GH)); g.alpha_composite(f, (ox, oy)); return g
bx, by = (GW - fw) // 2, (GH - fh) // 2
frames['idle'] = [pad(f, bx, by) for f in fine]; frames['run'] = [f.copy() for f in frames['idle']]
frames['skill'] = [f.copy() for f in frames['idle']]  # 기술 = 날기 그대로
frames['dash'] = [pad(f, bx + 48 - ex, by + 19 - ey) for f, (ex, ey) in dash]  # 눈을 날기 눈 자리(48, 19)에 — 돌진으로 바뀌어도 머리가 튀지 않게
frames['attack'] = [f.copy() for f in frames['dash']]  # 공격 = 돌진 그대로
fb = max(f.getbbox()[3] for f in frames['idle']); fc = sum((f.getbbox()[0] + f.getbbox()[2]) / 2 for f in frames['idle']) / len(fine)
frames['death'] = [pad(f, int(fc - f.width / 2), fb - f.getbbox()[3]) for f in dead]  # 쓰러짐은 날기 발끝 줄에 눕힌다
order = ['idle', 'run', 'attack', 'skill', 'death', 'dash']
bbs = [f.getbbox() for n in order for f in frames[n] if f.getbbox()]
X0, Y0, X1, Y1 = min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs)
for n in order: frames[n] = [f.crop((X0, Y0, X1, Y1 + 1)) for f in frames[n]]
FW, FH = X1 - X0, Y1 + 1 - Y0
sh = Image.new('RGBA', (FW * max(len(frames[n]) for n in order), FH * len(order)))
for r, n in enumerate(order):
    for i, f in enumerate(frames[n]): sh.alpha_composite(f, (i * FW, r * FH))
dst = os.path.join(ROOT, 'public', 'assets', 'custom', 'boss_stormBird_motion.png'); sh.save(dst)
jp = os.path.join(ROOT, 'tools', 'sprites', 'boss_pixel.json'); d = json.load(open(jp, encoding='utf-8'))
d['b_stormBird'] = {'img': 'boss_stormBird_motion.png', 'w': FW, 'h': FH, 'y0': 0, 'anims': {n: {'row': r, 'n': len(frames[n])} for r, n in enumerate(order)}}
json.dump(d, open(jp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
build_manifest(os.path.dirname(dst)); print('stormBird', FW, FH)
