"""보스 동작 그림 공용 틀 (2026-12-22 사용자: 「나머지 보스도 다하고 … 모션도 다 다듬어」)
tools/lodestorm.py의 모형 → 도트 방법을 빌려, 보스마다 뼈대(관절) · 조각 모양 · 기술마다 자세만 적으면 시트를 찍는다.
  setup(칸, 색) · Rig(사람 꼴 뼈대) · bone(두 점 사이 조각) · seq(자세 사이를 이어 장면을 늘린다) · main(시트 저장 / 보기)
자세의 자리: x 왼(-) 오른(+) · y 위 · z 앞(바라보는 쪽)."""
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import lodestorm as L
from lodestorm import rx, ry, rz, sph, ell, box, cap, tor, ringz, ink, near, dot, L2
HERE = os.path.dirname(os.path.abspath(__file__))
I3 = np.eye(3); V = lambda *a: np.array(a, float); sin, cos, pi, TAU = math.sin, math.cos, math.pi, math.tau

def setup(w, h, cx, foot, pal, outline=(24, 20, 34), yaw=0.8, pitch=0.18, rim=None, glow=(), z=1.0):
    L.W, L.H, L.CX, L.FOOT, L.INK, L.Z = w, h, cx, foot, outline, z; L.VIEW = rx(pitch) @ ry(yaw)
    P = {k: [L.rgb(c) for c in v] for k, v in pal.items()}; P.setdefault('glow', P[next(iter(P))])
    L.PAL.clear(); L.PAL.update(P); L.MATS[:] = list(P); L.RIM = tuple(rim if rim is not None else [k for k in P if k != 'glow'])
def euler(r): return ry(r[1]) @ rx(r[0]) @ rz(r[2])

# ── 모양 더하기
def gem(c, r, h, h2=None):      # 위아래가 뾰족한 결정
    c = np.array(c, float); h2 = h if h2 is None else h2
    def f(p):
        q = p - c; hh = np.where(q[:, 1] > 0, h, h2); rad = np.maximum(np.abs(q[:, 0]), np.abs(q[:, 0]) * 0.5 + np.abs(q[:, 2]) * 0.866)
        return (rad / r + np.abs(q[:, 1]) / hh - 1) * min(r, h, h2) * 0.7
    return f
def cone(a, b, r, r2=0.2): return cap(a, b, r, r2)
def lock(pts, r0, r1):          # 점을 따라 가늘어지는 줄기 (머리 · 꼬리 · 뿔)
    pts = [np.array(p, float) for p in pts]; n = len(pts) - 1; S = [cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n) for i in range(n)]
    return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)
def rock(c, b, cut=0.62, seed=0, rot=None):   # 모를 여기저기 깎은 돌덩이
    c, b = np.array(c, float), np.array(b, float); g = np.random.RandomState(seed); N = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1): n = V(sx, sy, sz) * g.uniform(0.6, 1.2, 3); N.append(n / np.linalg.norm(n))
    N = np.array(N); D = (np.abs(N) @ b) * (cut + g.uniform(-0.05, 0.08, len(N))); M = I3 if rot is None else rot
    def f(p):
        q = (p - c) @ M; d = np.maximum(np.max(np.abs(q) - b, 1), np.max(q @ N.T - D, 1)); return d * 0.9
    return f
def sheet_(pts, th=0.7):        # 삼각형 몇 장으로 이은 얇은 천 · 날개 (pts: 삼각형 목록)
    T = [tuple(np.array(v, float) for v in t) for t in pts]
    def tri(p, a, b, c):
        ba, cb, ac = b - a, c - b, a - c; pa, pb, pc = p - a, p - b, p - c; n = np.cross(ba, ac); nn = max(n @ n, 1e-9)
        ins = (np.sign((np.cross(ba, n) * pa).sum(1)) + np.sign((np.cross(cb, n) * pb).sum(1)) + np.sign((np.cross(ac, n) * pc).sum(1))) < 2.0
        def seg(q, e): t = np.clip((q @ e) / max(e @ e, 1e-9), 0, 1); w = e * t[:, None] - q; return (w * w).sum(1)
        return np.sqrt(np.where(ins, np.minimum(np.minimum(seg(pa, ba), seg(pb, cb)), seg(pc, ac)), (pa @ n) ** 2 / nn))
    return lambda p: np.min(np.stack([tri(p, *t) for t in T], 1), 1) - th
def cloth(rows, th=0.7):        # 점 격자(줄마다 점 여럿)를 천 한 장으로
    t = []
    for a, b in zip(rows, rows[1:]):
        for i in range(len(a) - 1): t += [(a[i], a[i + 1], b[i]), (a[i + 1], b[i + 1], b[i])]
    return sheet_(t, th)

# ── 뼈대
def ik(a, b, l1, l2, pole):     # 두 마디 팔 · 다리의 꺾인 자리 (pole 쪽으로 굽는다)
    a, b = np.array(a, float), np.array(b, float); v = b - a; d = max(1e-3, np.linalg.norm(v)); u = v / d
    if d > (l1 + l2) * 0.995: b = a + u * (l1 + l2) * 0.995; d = (l1 + l2) * 0.995
    x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0.0, l1 * l1 - x * x)); q = np.array(pole, float); q = q - u * (q @ u); q = q / max(1e-6, np.linalg.norm(q)); return a + u * x + q * h, b
def frame(a, b, front=(0, 0, 1)):   # a→b를 y축으로 하는 좌표 (z는 front 쪽)
    y = np.array(b, float) - a; y = y / max(1e-6, np.linalg.norm(y)); f = np.array(front, float); z = f - y * (f @ y)
    if np.linalg.norm(z) < 1e-3: z = V(1, 0, 0) - y * y[0]
    z = z / np.linalg.norm(z); return np.stack([np.cross(y, z), y, z], 1)
def bone(shapes, a, b, front=(0, 0, 1), rad=16): return (shapes, np.array(a, float), frame(a, b, front), rad)

class Rig:
    """사람 꼴: 발 · 골반 · 몸통 · 머리 · 손. D = dict(hip 골반 높이, hw 골반 반너비, sh (어깨 반너비, 골반에서 높이), neck 골반에서 목 높이, arm (위, 아래), leg (위, 아래))
    자세 P: pel (x,y,z)는 선 자리에서 옮김 · lean/twist/roll 몸통 · head (rx,ry,rz) · fl/fr 발(세상 자리) · ftl/ftr 발끝 (rx,ry) · hl/hr 손(몸통 자리: 골반이 0) · el/er 팔꿈치 쪽 · fall (rx,ry,rz,x,y,z) 몸 전체 넘어짐"""
    def __init__(s, D, P):
        s.D, s.P = D, P; f = P.get('fall') or (0,) * 6; s.G = rz(f[2]) @ rx(f[0]) @ ry(f[1]); s.g = V(*f[3:6]); G = lambda q: s.G @ np.array(q, float) + s.g
        pel = V(0, D['hip'], 0) + V(*P['pel']); s.pel = G(pel); s.B0 = ry(P['twist']) @ rz(P['roll']) @ rx(P['lean']); s.B = s.G @ s.B0
        s.T = lambda q: s.G @ (s.B0 @ np.array(q, float) + pel) + s.g      # 몸통 자리 → 세상
        s.neck = s.T((0, D['neck'], 0)); s.HR = s.B @ euler(P['head']); s.H = lambda q: s.neck + s.HR @ np.array(q, float)
        a1, a2 = D['arm']; l1, l2 = D['leg']; s.arm, s.leg = {}, {}
        for k, sx in (('l', -1), ('r', 1)):
            sh = V(sx * D['sh'][0], D['sh'][1], 0) + V(*(P.get('s' + k) or (0, 0, 0))); h = np.array(P['h' + k], float); pole = V(*(P.get('e' + k) or (sx * 1.0, -0.8, -0.7)))
            e, h = ik(sh, h, a1, a2, pole); s.arm[k] = (s.T(sh), s.T(e), s.T(h))
            H0 = pel + ry(P['twist'] * 0.5) @ V(sx * D['hw'], -0.5, 0); ft = np.array(P['f' + k], float); kn, ft2 = ik(H0, ft + V(0, D.get('ank', 2), 0), l1, l2, V(*(P.get('k' + k) or (sx * 0.35, 0.1, 1.0)))); t = P.get('ft' + k) or (0, sx * 0.25)
            s.leg[k] = (G(H0), G(kn), G(ft2), s.G @ ry(t[1]) @ rx(t[0]))
        s.front = s.B @ V(0, 0, 1)

DISC = {'eye', 'mouth', 'world', 'k'}     # 섞지 않고 골라 쓰는 값
STAND = dict(pel=(0, 0, 0), lean=0.0, twist=0.0, roll=0.0, head=(0, 0, 0), fall=(0, 0, 0, 0, 0, 0), eye=1)
def lerp(a, b, t):
    if isinstance(a, dict) and isinstance(b, dict): return {k: lerp(a.get(k, b.get(k)), b.get(k, a.get(k)), t if k not in DISC else (0 if t < 0.5 else 1)) for k in {**a, **b}}
    if isinstance(a, (tuple, list)) and isinstance(b, (tuple, list)) and len(a) == len(b): return type(a)(lerp(x, y, t) for x, y in zip(a, b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool): return a + (b - a) * t
    return a if t < 0.5 else b
def seq(*keys):
    """자세 목록. (자세, n, 휨)이면 앞 자세에서 거기까지 사이 장면 n장을 더 넣는다 (휨 >1 = 처음엔 느리게 · <1 = 처음에 빠르게)"""
    out = []
    for k in keys:
        if isinstance(k, tuple):
            p, n, e = (*k, 1.0)[:3]
            for i in range(1, n + 1): out.append(lerp(out[-1 - (i - 1)], p, (i / (n + 1)) ** e))
            out.append(p)
        else: out.append(k)
    return out
def walk(base, n, step, lift, bob=1.0, arm=0.0, hw=None, sway=0.05):   # 걷기: 딛는 발은 뒤로 밀리고 · 든 발은 앞으로 넘어온다
    out = []
    for i in range(n):
        p = dict(base)
        for k, off in (('l', 0.0), ('r', 0.5)):
            t = (i / n + off) % 1; x = base['f' + k][0]; st = t < 0.55; u = t / 0.55 if st else (t - 0.55) / 0.45
            z = step * (1 - 2 * u) if st else step * (-1 + 2 * u); y = 0 if st else lift * sin(pi * u); p['f' + k] = (x, base['f' + k][1] + y, base['f' + k][2] + z); p['ft' + k] = ((-0.25 * (1 - u * 4) if u < 0.25 else 0.5 * max(0, u - 0.7) / 0.3) if st else 0.6 * (1 - u) - 0.25 * u, (base.get('ft' + k) or (0, -0.25 if k == 'l' else 0.25))[1])
        a = TAU * i / n; p['pel'] = (base['pel'][0] + sin(a + 0.6) * sway * 12, base['pel'][1] + bob * (-cos(2 * a + 0.5)), base['pel'][2]); p['roll'] = base['roll'] + sin(a + 0.6) * sway; p['twist'] = base['twist'] + cos(a) * sway * 2
        for k, sg in (('l', -1), ('r', 1)): h = base['h' + k]; p['h' + k] = (h[0], h[1] + abs(cos(a)) * arm * 0.25, h[2] + sg * cos(a) * arm)
        out.append(p)
    return out

def scr(q): v = L.VIEW @ np.array(q, float); return v[0] * L.Z + L.CX - 0.5, L.FOOT - v[1] * L.Z - 0.5
def stamp(img, part, ids, q, dots, force=False):    # 눈처럼 작은 것은 다 찍은 뒤에 점으로 (장면마다 모양이 같게)
    x, y = scr(q); x, y = int(round(x)), int(round(y))
    for dx, dy, col in dots:
        X, Y = x + dx, y + dy
        if 0 <= Y < L.H and 0 <= X < L.W and (force or part[Y, X] in ids): img[Y, X] = (*(L.rgb(col) if isinstance(col, str) else col), 255)

_R = None
def _go(a): return _R(a)
def main(render, A, file, base, extra=None, tip=None, pts=None):
    """A: 줄 이름 → 자세 목록. 인자(보기.png)를 주면 4배 미리보기만 · 두 번째 인자로 줄 이름(쉼표)을 고른다"""
    global _R; _R = render; W, H = L.W, L.H; pv = sys.argv[1] if len(sys.argv) > 1 else None
    if len(sys.argv) > 2: A = {k: A[k] for k in sys.argv[2].split(',')}
    flat = [(k, i, P) for k, l in A.items() for i, P in enumerate(l)]
    with Pool(4) as pool: ims = pool.map(_go, [f[2] for f in flat], chunksize=2)
    N = max(len(l) for l in A.values()); rows = {k: r for r, k in enumerate(A)}; sheet = Image.new('RGBA', (W * N, H * len(A)))
    for (k, i, _), im in zip(flat, ims):
        f = Image.fromarray(im); b = f.getbbox()
        if b and (b[0] == 0 or b[1] == 0 or b[2] == W or b[3] == H): print('칸 끝에 닿음', k, i, b)
        sheet.paste(f, (i * W, rows[k] * H))
    if pv:
        z = int(sys.argv[3]) if len(sys.argv) > 3 else 3; bg = Image.new('RGBA', sheet.size, (104, 112, 132, 255)); bg.alpha_composite(sheet); bg.resize((sheet.width * z, sheet.height * z), 0).save(pv); print(bg.size, {k: len(v) for k, v in A.items()}); sys.exit()
    ed = os.path.join(HERE, '..', 'art', 'edit', f'{base}.png')
    if os.path.exists(ed): sheet = Image.open(ed).convert('RGBA')
    sheet.save(os.path.join(HERE, '..', 'public', 'assets', 'custom', f'{file}.png'), optimize=True)
    J = {k: {'row': rows[k], 'n': len(l)} for k, l in A.items()}
    if tip:      # 장면마다 지팡이 끝 · 입 · 손 자리 (오른쪽을 볼 때 · 몸 가운데와 칸 바닥에서 잰 칸) — 이펙트가 여기서 나온다 (renderer bossTip)
        for k, l in A.items(): J[k]['tip'] = [[int(round(a - W / 2)), int(round(b - H))] for a, b in (scr(tip(P)) for P in l)]
    if pts:      # 그 밖의 자리 여럿 (pts(P) → 자리 목록 · renderer bossPt(e, i))
        for k, l in A.items(): J[k]['pts'] = [[v for q in pts(P) for v in (int(round(scr(q)[0] - W / 2)), int(round(scr(q)[1] - H)))] for P in l]
    json.dump({base: {'img': f'{file}.png', 'w': W, 'h': H, 'anims': J}}, open(os.path.join(HERE, 'sprites', f'{file}.json'), 'w'), ensure_ascii=False)
    import sprites; sprites.build_manifest(); print(base, {k: len(v) for k, v in A.items()}, sheet.size)
