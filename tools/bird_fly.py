"""폭풍 새 날기 (2026-12-22 사용자: 원본이랑 최대한 비슷하게 · 디테일 살려 섬세하게)
원본 시트 첫 줄 넉 장만 쓴다 — 칸마다 새 자리가 달라서 눈 자리로 맞춘 뒤(둘째 줄은 크기 · 머리가 달라 섞으면 튄다)
원본 도트(약 4.8)대로 칸마다 가운데값 · 12색 · 눈(가로 1 · 세로 2 + 왼쪽 반짝임) · 콧구멍을 찍는다. 되풀이는 1 2 3 4 3 2"""
import os, cv2, numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D, NC, CW, CH, P = 4.8, 12, 384, 256, 40
BG = np.array([17, 22, 45.])
EYE = [(268, 110), (250, 110), (239, 110), (234, 121)]  # 장면마다 원본의 눈 자리 (cv2 맞춤으로 잰 값)
ORDER = [0, 1, 2, 3, 2, 1]


def bgmask(c):
    ok = np.abs(c - BG).sum(2) < 18; m = np.zeros_like(ok)
    m[0], m[-1], m[:, 0], m[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    while True:
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ok
        if (n == m).all(): return m
        m = n


def fly_frames():
    im = np.array(Image.open(os.path.join(ROOT, 'art', 'source', 'sheet_storm_bird2.webp')).convert('RGB')).astype(float)
    F = []
    for k, (ex, ey) in enumerate(EYE):
        g = np.zeros((CH + 2 * P, CW + 2 * P, 3)) + BG; dx, dy = EYE[0][0] - ex, EYE[0][1] - ey
        g[P + dy:P + dy + CH, P + dx:P + dx + CW] = im[0:CH, k * CW:(k + 1) * CW]; F.append(g)
    M = [~bgmask(f) for f in F]
    ys, xs = np.nonzero(np.any(M, 0)); x0, y0, x1, y1 = xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8
    w, h = int((x1 - x0) / D) + 1, int((y1 - y0) / D) + 1
    small, alpha = [], []
    for f, m in zip(F, M):
        cs = np.zeros((h, w, 3)); a = np.zeros((h, w), bool)
        for j in range(h):
            for i in range(w):
                ya, yb, xa, xb = y0 + int(j * D), y0 + int((j + 1) * D), x0 + int(i * D), x0 + int((i + 1) * D)
                b = f[ya:yb, xa:xb].reshape(-1, 3); mb = m[ya:yb, xa:xb].reshape(-1)
                a[j, i] = mb.mean() >= 0.5
                if mb.any(): cs[j, i] = np.median(b[mb], 0)
        small.append(cs); alpha.append(a)
    pix = np.concatenate([s[a] for s, a in zip(small, alpha)])
    L = pix @ [.3, .59, .11]; cen = np.array([pix[np.argsort(L)[int(q * (len(L) - 1))]] for q in np.linspace(0.01, 0.99, NC)])
    for _ in range(40):
        lab = ((pix[:, None] - cen[None]) ** 2).sum(2).argmin(1)
        cen = np.array([pix[lab == i].mean(0) if (lab == i).any() else cen[i] for i in range(NC)])
    cen = cen[np.argsort(cen @ [.3, .59, .11])].round().astype(np.uint8)
    global PALC; PALC = cen
    out = []
    for s, a in zip(small, alpha):
        q = ((s.reshape(-1, 3)[:, None] - cen[None].astype(float)) ** 2).sum(2).argmin(1).reshape(a.shape); q[~a] = -1
        q[18, 48] = q[19, 48] = 0; q[19, 47] = NC - 1; q[20, 51] = 2  # 눈 · 반짝임 · 콧구멍 (원본을 8배로 보고 찍은 자리)
        rgba = np.zeros((h, w, 4), np.uint8); rgba[q >= 0, :3] = cen[q[q >= 0]]; rgba[q >= 0, 3] = 255
        out.append(Image.fromarray(rgba, 'RGBA').copy())
    # 부리 길이 통일 (2026-12-22 사용자): 원본은 날개를 내릴수록 부리가 길게 늘어진다 → 장면마다 제 부리를 눈에서 첫 장면 길이까지만 남긴다
    # (첫 장면 부리를 덮어씌우면 목 · 턱이 떨어진다 · 사용자) — 부리 쪽(눈 오른쪽 아래)의 흰 칸 · 그 음영 칸을 깎고, 깎인 끝에 외곽선을 다시 두른다
    EX, EY, LEN = 48, 18.5, 6.6
    for k in range(1, len(out)):
        a = np.array(out[k]); h, w = a.shape[:2]; op = a[..., 3] > 0
        lum = a[..., :3].astype(int) @ [3, 6, 1] // 10; dark = op & (lum < 40)
        beakq = lambda x, y: x >= 50 and y >= 20 and (y - 19) >= 0.4 * (x - 48)
        for y in range(h):
            for x in range(w):
                if op[y, x] and lum[y, x] >= 40 and beakq(x, y) and np.hypot(x - EX, y - EY) > LEN: a[y, x] = 0
        for _ in range(2):  # 깎인 부리에 매달린 외곽선 · 짙은 칸은 버린다
            op = a[..., 3] > 0
            for y in range(1, h - 1):
                for x in range(1, w - 1):
                    if op[y, x] and dark[y, x] and beakq(x, y) and np.hypot(x - EX, y - EY) > LEN - 1:
                        if not any(op[y + j, x + i] and not dark[y + j, x + i] for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j): a[y, x] = 0
        op = a[..., 3] > 0; OLc = a[dark][0] if dark.any() else np.array([14, 12, 30, 255])
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if not op[y, x] and beakq(x, y) and any(op[y + j, x + i] and lum[y + j, x + i] >= 40 for j, i in ((0, 1), (0, -1), (1, 0), (-1, 0))): a[y, x] = OLc
        out[k] = Image.fromarray(a, 'RGBA').copy()
    # 턱 밑 깃털 덩이 (2026-12-22 사용자): 장면마다 붙었다 떨어졌다 해서 모든 장면에서 뗀다 — 턱 외곽선(23줄) 아래 · 목 외곽선(47열) 오른쪽
    for k in range(len(out)):
        a = np.array(out[k]); lum = a[..., :3].astype(int) @ [3, 6, 1] // 10
        R = (slice(24, 28), slice(48, 54)); r = a[R]; r[(r[..., 3] > 0) & (lum[R] >= 40)] = 0
        for _ in range(2):
            op = a[..., 3] > 0; lum = a[..., :3].astype(int) @ [3, 6, 1] // 10
            for y in range(24, 28):
                for x in range(48, 55):
                    if op[y, x] and lum[y, x] < 40 and not any(op[y + j, x + i] and lum[y + j, x + i] >= 40 for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j): a[y, x] = 0
        if k == 1:  # 둘째 장면은 덩이가 목 외곽선 밖(47열)까지 번져 있다 — 손으로 (외곽선은 46열이 맡는다)
            for x, y in ((47, 25), (47, 26), (47, 27), (48, 27), (48, 24)): a[y, x] = 0
        out[k] = Image.fromarray(a, 'RGBA').copy()
    return [out[k] for k in ORDER]



PALC = None  # 날기에서 뽑은 12색 — 돌진 · 쓰러짐도 같은 색으로


def cell_fine(r, c, keep=0.08, conn=8):
    """한 칸을 같은 도트 · 같은 12색으로: 몸에서 떨어진 바람 줄 · 흩날리는 조각은 버린다 (가장 큰 덩이의 keep 배보다 작은 것)"""
    if PALC is None: fly_frames()
    im = np.array(Image.open(os.path.join(ROOT, 'art', 'source', 'sheet_storm_bird2.webp')).convert('RGB')).astype(float)
    f = im[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW]; m = ~bgmask(f)
    ys, xs = np.nonzero(m); x0, y0 = xs.min() - 6, ys.min() - 6; w, h = int((xs.max() + 6 - x0) / D) + 1, int((ys.max() + 6 - y0) / D) + 1
    q = np.full((h, w), -1)
    for j in range(h):
        for i in range(w):
            ya, yb, xa, xb = max(0, y0 + int(j * D)), y0 + int((j + 1) * D), max(0, x0 + int(i * D)), x0 + int((i + 1) * D)
            mb = m[ya:yb, xa:xb].reshape(-1)
            if mb.size and mb.mean() >= 0.5:
                v = np.median(f[ya:yb, xa:xb].reshape(-1, 3)[mb], 0); q[j, i] = ((PALC.astype(float) - v) ** 2).sum(1).argmin()
    n, lab, st, _ = cv2.connectedComponentsWithStats((q >= 0).astype(np.uint8), connectivity=conn)
    if n > 1:
        big = st[1:, cv2.CC_STAT_AREA].max()
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] < big * keep: q[lab == i] = -1
    global ORIG; ORIG = (x0, y0)  # 원본 칸 좌표 → 도트: ((sx - x0) / D, (sy - y0) / D)
    return q


def to_rgba(q):
    rgba = np.zeros(q.shape + (4,), np.uint8); rgba[q >= 0, :3] = PALC[q[q >= 0]]; rgba[q >= 0, 3] = 255
    return Image.fromarray(rgba, 'RGBA').copy()



def unstreak(q, xmax):
    """돌진 뒤에 끌리는 바람 줄 떼기: 몸 꼬리 쪽(xmax 왼쪽)에서 세로로 세 칸 이하인 가는 줄 → 가장 큰 덩이만"""
    q = q.copy(); h, w = q.shape; op = q >= 0; run = np.zeros(q.shape, int)
    for x in range(w):
        y = 0
        while y < h:
            if op[y, x]:
                e = y
                while e < h and op[e, x]: e += 1
                run[y:e, x] = e - y; y = e
            else: y += 1
    q[(run <= 3) & op & (np.arange(w)[None, :] < xmax)] = -1
    n, lab, st, _ = cv2.connectedComponentsWithStats((q >= 0).astype(np.uint8), connectivity=8)
    big = st[1:, cv2.CC_STAT_AREA].argmax() + 1; q[(lab != big) & (q >= 0)] = -1
    return q



DASH_FACE = [(53, 12, 57, 14), (57, 16, 61, 17), (57, 15, 61, 16)]  # 돌진: 눈 열 · 반짝임 줄 · 콧구멍 (원본을 5배로 보고 잰 자리)
DASH_TAIL = (22, 24, 30)  # 바람 줄을 떼는 꼬리 쪽 경계 열 · 넷째 장면은 바람이 몸에 엉켜 쓰지 않는다


def edge_line(q, xmax):
    """바람 줄을 뗀 꼬리 쪽 가장자리에 외곽선 (밝은 칸이 바깥에 바로 닿아 있으면 가장 짙은 색으로)"""
    q = q.copy(); h, w = q.shape; op = q >= 0
    for y in range(h):
        for x in range(min(w, xmax + 4)):
            if op[y, x] and q[y, x] >= 3 and any(not (0 <= y + j < h and 0 <= x + i < w) or not op[y + j, x + i] for j, i in ((0, 1), (0, -1), (1, 0), (-1, 0))): q[y, x] = 0
    return q


def dash_frames():
    """돌진 석 장 · 날기와 같은 도트 · 같은 12색 → 눈 자리 (열, 줄)과 함께"""
    out = []
    for c, (ex, hy, nx, ny), xm in zip(range(3), DASH_FACE, DASH_TAIL):
        q = edge_line(unstreak(cell_fine(2, c), xm), xm)
        q[hy - 1, ex] = q[hy, ex] = 0; q[hy, ex - 1] = len(PALC) - 1; q[ny, nx] = 2
        out.append((to_rgba(q), (ex, hy)))
    return out


def death_frames():
    """쓰러짐 두 장 (흩날리는 조각은 cell_fine이 버린다)"""
    return [to_rgba(cell_fine(3, c, keep=0.25, conn=4)) for c in (2, 3)]  # 흩날린 깃털이 모서리로만 닿아 있다


if __name__ == '__main__':
    fl = fly_frames(); assert len(fl) == 6 and fl[0].getbbox(), 'empty'
    print(fl[0].size, [d[0].size for d in dash_frames()], [d.size for d in death_frames()])
