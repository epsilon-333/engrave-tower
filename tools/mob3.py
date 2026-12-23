"""새 구역 잡몹 공용 틀 (2026-12-22 사용자: 「일반몬스터도 보스몬스터 한 방식으로 퀄리티 좋게 · 새로운 컨셉에 맞는 잡몹도」)
보스와 같은 방법(작은 모형 → 1:1 도트)으로 찍는다. 몹마다: 칸 · 색 · 자세를 받아 조각을 돌려주는 함수 · 줄(서기 8 · 걷기 6 · 공격 6(앞 둘은 준비) · 맞음 2 · 쓰러짐 5).
  python3 tools/mob_sea.py            모두 저장 (m3_<이름>.png · u_m3<이름>)
  python3 tools/mob_sea.py 이름[,이름] 보기.png [배율]"""
import sys, json, os
from boss_deep import *
from boss_deep import O0, G0
HERE = os.path.dirname(os.path.abspath(__file__))
# ── 모난 재료 (2026-12-23 사용자: 「퀄리티 떨어지는 원인이 곡선이 너무 많아」): 플레이어 그림은 네모난 머리 · 곧은 옆선이다 → 공 · 통 대신 모서리를 친 네모 덩이로
def oct_(d, a=1.42, b=1.95): d = np.abs(d); x, y, z = d.T; return np.maximum.reduce([x, y, z, (x + y) / a, (x + z) / a, (y + z) / a, (x + y + z) / b])
def ell(c, r):
    c, r = np.array(c, float), np.array(r, float) * .94; m = r.min(); return lambda p: (oct_((p - c) / r) - 1) * m * .8
def sph(c, r): return ell(c, (r, r, r))
def cap(a, b, r, r2=None):
    a, b = np.array(a, float), np.array(b, float); ab = b - a; r2 = r if r2 is None else r2; n = max(1e-9, ab @ ab)
    def f(p): h = np.clip((p - a) @ ab / n, 0, 1); return (oct_(p - a - h[:, None] * ab) - (r + (r2 - r) * h) * .94) * .7
    return f
import boss3d, boss_moves, boss_sky, boss_deep
for m_ in (L, boss3d, boss_moves, boss_sky, boss_deep):
    for k_ in ('ell', 'sph', 'cap'):
        if hasattr(m_, k_): setattr(m_, k_, globals()[k_])
MOBS = {}
def mob(name, pal, W=72, H=64, foot=54, outline=(14, 16, 24), yaw=.55, pitch=.16, rim=None, z=1.0, idle=8, run=6):
    def deco(fn): MOBS[name] = dict(fn=fn, mod=sys._getframe(1).f_globals.get('__name__'), set=lambda: setup(W, H, W // 2, foot, pal, outline=outline, yaw=yaw, pitch=pitch, rim=tuple(rim if rim is not None else pal), z=z), W=W, H=H, foot=foot, idle=idle, run=run); return fn
    return deco
def poses(m):      # 자세 = dict(k 줄, u 0~1, t 되풀이 각)
    A = {'idle': [dict(k='idle', u=i / m['idle'], t=i / m['idle'] * TAU) for i in range(m['idle'])], 'run': [dict(k='run', u=i / m['run'], t=i / m['run'] * TAU) for i in range(m['run'])]}
    A['attack'] = [dict(k='attack', u=u, t=0.) for u in (.5, 1., 1.5, 2., 2.5, 3.)]      # 0→1 준비 · 1.5 치는 순간 · 2 뻗은 끝 · 3 거두기
    A['hit'] = [dict(k='hit', u=u, t=0.) for u in (0, 1)]; A['death'] = [dict(k='death', u=u, t=0.) for u in (.15, .4, .65, .85, 1.)]; return A
def W_(P): return min(1, P['u']) if P['k'] == 'attack' and P['u'] <= 1 else 0.      # 준비가 얼마나 찼나
def S_(P):      # 치기가 얼마나 뻗었나
    if P['k'] != 'attack' or P['u'] <= 1: return 0.
    return {1.5: 1., 2.: .92, 2.5: .55, 3.: .2}[P['u']]
def D_(P): return P['u'] if P['k'] == 'death' else 0.
def eyes(img, part, dots, ids=None):      # 눈: (모형 자리, [(dx,dy,색)])
    for q, D in dots: stamp(img, part, ids or range(999), q, D)
E2 = lambda c, h='#ffffff': [(0, 0, c), (0, -1, h)]
# ── 사람 꼴 잡몹: 짧은 다리 · 큰 머리 (키 약 28). 무기는 dir(손에서 뻗는 쪽)으로 준다
MD = dict(hip=9.0, hw=2.8, sh=(5.6, 8.2), neck=10.2, arm=(5.0, 5.0), leg=(4.4, 4.4), ank=1.0)
def man(P, style, D=MD, floaty=0, lean=.12, step=4.6, both=False):
    """(Rig, 오른손 무기 방향, 왼손 무기 방향). style: thrust 찌르기 · smash 내려치기 · cast 지팡이 들기 · slash 쌍칼 베기"""
    t, k, u = P['t'], P['k'], P['u']; hp = D['hip']; b = sin(t); q = {**STAND, 'pel': (0, -.5 + .45 * b - (0 if not floaty else -floaty - 1.2 * b), 0), 'lean': lean + .02 * b, 'fl': (-3.2, 0, 1.0), 'fr': (3.2, 0, -1.0), 'hl': (-7.0, 3.0 + .3 * b, 4.0), 'hr': (7.2, 3.2 + .3 * b, 3.4)}
    dr = {'thrust': V(.10, .96, .28), 'smash': V(.15, .9, .35), 'cast': V(0, 1, .04), 'slash': V(.35, .55, .75), 'bow': V(.12, .95, .28)}[style]; dl = V(-.35, .55, .75)
    if k == 'run':
        q = walk({**q, 'lean': lean + .16}, 6, step, 2.8, .8, 2.4, sway=.05)[int(round(u * 6)) % 6]
        if floaty: q['pel'] = (0, floaty + 1.2 * b, 0); q['lean'] = lean + .28
    X = lambda **e: q.update(e)
    if k == 'attack':
        i = [.5, 1., 1.5, 2., 2.5, 3.].index(u); f0 = floaty; pl = lambda y, z: (0, y + f0, z)
        if style == 'thrust':
            H = [((8.4, 5.0, -1), pl(-1.2, -1), -.1, .1, V(.75, .30, .65)), ((8.0, 5.6, -5.0), pl(-2.0, -2.6), -.35, .04, V(.95, .12, .36)), ((3.4, 5.2, 9.6), pl(-2.0, 4.6), .62, .34, V(.02, .06, 1)), ((3.6, 5.0, 9.6), pl(-2.0, 4.6), .60, .36, V(.02, .04, 1)), ((5.4, 4.4, 6.6), pl(-1.4, 2.4), .4, .26, V(0, .38, .92)), ((6.6, 3.6, 4.4), pl(-.8, .8), 0, .16, V(.06, .8, .6))]
            h, pel, tw, ln, dr = H[i]; X(hr=h, pel=pel, twist=tw, lean=ln, hl=(-7.0, 4.0, 5.0 - 6 * (i in (2, 3))), fl=(-3.4, 0, 1 - 2 * (i < 2) + 5 * (i in (2, 3)) + 2 * (i == 4)), fr=(3.4, 0, -1.4 - 3.4 * (i in (1, 2, 3))))
        elif style == 'smash':
            H = [((6.4, 11, 0), pl(0, -.6), 0, 0., V(.2, .95, -.25)), ((5.6, 15.0, -3.0), pl(.7, -1.6), .3, -.22, V(.05, .62, -.78)), ((3.0, 1.2, 9.0), pl(-3.0, 3.6), .75, .62, V(0, -.12, .98)), ((3.0, .6, 9.0), pl(-3.2, 3.6), .75, .66, V(0, -.16, .97)), ((4.6, 2.0, 7.4), pl(-2.0, 2.0), .45, .45, V(0, .3, .95)), ((6.4, 3.0, 4.6), pl(-1.0, .8), 0, .25, V(.1, .7, .7))]
            h, pel, tw, ln, dr = H[i]; X(hr=h, pel=pel, twist=tw, lean=ln, hl=(-7.4, 5 - 3 * (i in (2, 3)), 3 - 5 * (i in (2, 3))), head=(-.3 * (i in (2, 3, 4)), 0, 0), fl=(-3.8, 0, 1 + 3.6 * (i in (2, 3)) + 1.6 * (i == 4)), fr=(3.8, 0, -1 - 2.4 * (i in (2, 3))))
        elif style == 'cast':
            H = [((6.6, 7.0, 4.0), pl(-.6, -.6), 0, .16, V(0, 1, -.1)), ((5.6, 12.4, 1.0), pl(.8, -1.4), .1, -.16, V(0, .98, -.2)), ((3.6, 8.4, 8.6), pl(-1.2, 2.4), .55, .28, V(-.02, .55, .84)), ((3.6, 8.0, 8.6), pl(-1.2, 2.4), .55, .28, V(-.02, .5, .86)), ((5.0, 6.0, 6.4), pl(-.8, 1.0), .3, .2, V(0, .85, .5)), ((6.6, 4.0, 4.4), pl(-.5, 0), 0, .14, V(0, .97, .2))]
            h, pel, tw, ln, dr = H[i]; X(hr=h, pel=pel, twist=tw, lean=ln, hl=[(-6.6, 5, 5), (-8.6, 11, 1), (-5.6, 7.6, 8.4), (-6, 7.0, 8.4), (-6.8, 5, 6), (-7, 3.4, 4.4)][i])
        elif style == 'bow':      # 오른손이 활(앞으로) · 왼손이 시위
            H = [((5.0, 7.6, 7.4), (-1.0, 7.4, 5.0), .5, .06), ((3.8, 8.6, 10.0), (-4.6, 8.4, .4), .75, -.06), ((3.6, 8.4, 10.4), (-7.4, 8.8, -2.4), .75, -.02), ((3.8, 8.0, 10.0), (-8.0, 8.0, -2.6), .7, 0), ((5.0, 6.4, 7.6), (-6.4, 5, 2), .4, .06), ((6.6, 4.4, 5.0), (-7, 3.4, 4), .1, .1)]
            h, hl, tw, ln = H[i]; dr = V(0, 1, .05) if i < 5 else dr; X(hr=h, hl=hl, twist=tw, lean=ln, pel=pl(-.8, -.6), fl=(-3.6, 0, 2.6), fr=(3.6, 0, -2.4))
        else:
            H = [((8.4, 7, -1), (-8.4, 7, -1), pl(-1.6, -1), 0, .25, V(.5, .8, -.3), V(-.5, .8, -.3)), ((9.0, 10, -3.6), (-9.0, 10, -3.6), pl(-2.6, -2.6), .25, .36, V(.35, .75, -.55), V(-.35, .75, -.55)), ((-2.6, 4.4, 8.6), (3.0, 6.6, 8.6), pl(-2.2, 4.8), .6, .44, V(-.8, -.1, .6), V(.8, .25, .55)), ((-5.4, 3.4, 6.6), (6.0, 6.0, 6.6), pl(-2.4, 4.8), .75, .46, V(-.95, -.25, .2), V(.95, .1, .2)), ((3.4, 3.4, 6.6), (-3.4, 4, 6.6), pl(-1.6, 2.4), .4, .34, V(-.2, .3, .9), V(.2, .3, .9)), ((6.6, 3.2, 4.4), (-6.6, 3.2, 4.4), pl(-1, 1), 0, .2, V(.3, .5, .8), V(-.3, .5, .8))]
            h, hl, pel, tw, ln, dr, dl = H[i]; X(hr=h, hl=hl, pel=pel, twist=tw, lean=ln, fl=(-3.6, 0, 1 + 3.4 * (i in (2, 3))), fr=(3.6, 0, -1.4 - 2.6 * (i in (1, 2, 3))))
    if both and k == 'attack': h = q['hr']; X(hl=(-h[0], h[1], h[2]))
    if k == 'attack' and D is not MD: K_ = max(1, D['sh'][1] / 8.8); X(hr=tuple(v * K_ for v in q['hr']), hl=tuple(v * K_ for v in q['hl']))
    if k == 'hit': X(pel=(0, -1 + floaty, -2.2), lean=-.24, roll=.12, head=(-.3, .2, .15), hl=(-8.6, 7, 1), hr=(8.6, 7.6, 1)); dr = V(.55, .8, -.1)
    if k == 'death': d = u; X(fall=(-1.45 * d ** 1.4, 0, .12 * d, 0, 2.4 * d, 4 * d), pel=(0, -1.4 * (1 - d) - .6 + floaty * (1 - d), 0), lean=-.15, head=(-.3 * d, 0, .2 * d), hl=(-8.8, 7, 1.4), hr=(8.8, 6.4, 1.4)); dr = V(.8, .6 * (1 - d) + .15, .2); dl = V(-.8, .3, .2)
    if k == 'attack': q['twist'] = q.get('twist', 0) * .3; q['lean'] = min(q.get('lean', 0), .34)      # 칠 때도 얼굴이 보이게 (몸이 옆으로 돌아가면 모형 티가 난다)
    R = Rig(D, q); R.q = q; HEAD.clear(); bigger(R, D); wd = lambda v: R.B @ (v / np.linalg.norm(v)); return R, wd(dr), wd(dl)
HEAD = []
def bigger(R, D):      # 플레이어처럼 머리를 크게 (작은 사람 꼴만): 처음 부른 머리 자리를 적어 두고 shape()가 그 자리의 조각을 키운다
    if D['hip'] + D['neck'] > 22.5: return
    H0 = R.H
    def H(q): c = H0(q); HEAD.append(c) if not HEAD else 0; return c
    R.H = H
HK = 1.24
def shape(n, P):      # 한 자세의 조각 · 눈
    HEAD.clear(); r = MOBS[n]['fn'](P); p, dots = r if isinstance(r, tuple) else (r, [])
    if not HEAD or MOBS[n].get('hk') == 1: return p, dots
    C = HEAD[0]; up = V(0, .9, 0); o = []
    for e in p:
        d = np.asarray(e[1], float) - C
        if d @ d < .01: o.append(grow([e], HK)[0]); o[-1] = (o[-1][0], o[-1][1] + up, *o[-1][2:])
        else: o.append(e)
    return o, [(C + (np.asarray(q, float) - C) * HK + up, D) if np.linalg.norm(np.asarray(q, float) - C) < 9 else (q, D) for q, D in dots]
def limb2(p, R, am, lm_, r=(1.9, 1.6), l=(2.2, 1.7), hand=None, foot=None, arms='lr', legs='lr', ex=()):      # 팔 · 다리 · 손 · 발
    for k in arms:
        s, e, h = R.arm[k]; p.append(([(cap(s, e, *r), am, ink(*ex)), (cap(e, h, r[1], r[1] * .9), am, ink(*ex)), (sph(h, 1.95), hand or am)], O0, G0, 60))
    for k in legs:
        a, kn, f, FR = R.leg[k]; p.append(([(cap(a, kn, *l), lm_, ink(*ex)), (cap(kn, f, l[1], l[1] * .85), lm_, ink(*ex))], O0, G0, 60)); p.append(([(box((0, -.1, 1.0), (1.7, 1.2, 2.6), .5), foot or lm_)], f, FR, 7))
def bow(p, P, R, d, m, st, L_=9.6, tip=None, arrow=None):      # 활: 오른손에 쥐고 당기면 시위가 왼손까지 온다
    h, hl = R.arm['r'][2], R.arm['l'][2]; dn = P['k'] == 'attack' and P['u'] in (.5, 1.); d = d / np.linalg.norm(d); f = R.front - d * (R.front @ d); f = f / np.linalg.norm(f); b = 2.6 + (2.0 if P['u'] == 1. and dn else 0)
    pt = [h - f * (b * (abs(y) / L_) ** 2 * 1.8) + d * y * (1 - .06 * (b - 2.6)) for y in (-L_, -L_ * .72, -L_ * .36, 0, L_ * .36, L_ * .72, L_)]; p.append(([(lock(pt[3:], 1.05, .5), m), (lock(pt[3::-1], 1.05, .5), m), (cap(pt[2] * .4 + pt[3] * .6, pt[4] * .4 + pt[3] * .6, 1.3, 1.3), tip or m)], O0, G0, 60))
    c = hl if dn else (pt[0] + pt[-1]) / 2; p.append(([(cap(pt[0], c, .32, .32), st), (cap(c, pt[-1], .32, .32), st)], O0, G0, 60))
    if arrow and dn: v = h - hl; v = v / np.linalg.norm(v); e = h + v * 4.4; p.append(([(cap(hl, e, .45, .45), arrow), (cone(e, e + v * 3.0, 1.3, .15), arrow)], O0, G0, 60))
def pole(p, h, d, a, b, r, m, extra=(), front=(0, 0, 1)): rod(p, h, d, a, b, r, m, extra, front, (), 40)
_M = None
# ── 납작한 도트로 (2026-12-23 사용자: 「입체 같은 것들도 많이 보이고 · 평면처럼 · 그림체도 맞춰서」)
#  모형은 자세를 잡는 데만 쓰고 명암은 버린다: 부위마다 색 하나 + 아래로 숨는 면만 한 단 어둡게 · 밝은 테는 몸 윗윤곽에만
#  부위 사이는 검은 선 대신 그 부위의 짙은 색 · 외톨이 점과 두 칸짜리 얼룩은 둘레 색으로 메운다 (0x72 주인공과 같은 문법)
CUT, TOP = .34, .86      # 면마다 한 단: 옆 · 아랫면 어둡게 · 윗면 밝게 (그늘은 윤곽선이 아니라 면을 따른다)
def march_flat(parts):
    old = np.digitize; np.digitize = lambda v, b, *a: old(v, [CUT, TOP]) + 1; 
    try: return L.march_raw(parts)
    finally: np.digitize = old
L.march_raw = L.march; L.march = march_flat
def flat(depth, pid, mat, tone):
    H, W, n = L.H, L.W, L.SS; B = lambda a: a.reshape(H, n, W, n).transpose(0, 2, 1, 3).reshape(H, W, n * n); P, M, T, D = B(pid), B(mat), B(tone), B(depth); on = (P >= 0).sum(2) >= 5; part = np.full((H, W), -1); mt = np.zeros((H, W), int); tn = np.zeros((H, W), int); dz = np.full((H, W), -1e9)
    for y, x in zip(*np.nonzero(on)):
        p = P[y, x]; pm = np.bincount(p[p >= 0]).argmax(); w = p == pm; k = np.bincount(M[y, x][w] * 10 + T[y, x][w]).argmax(); part[y, x], mt[y, x], tn[y, x], dz[y, x] = pm, k // 10, k % 10, D[y, x][w].max()
    key = np.where(on, mt * 10 + tn, -1); N4 = ((0, 1), (1, 0), (0, -1), (-1, 0))
    for _ in range(3):      # 작은 얼룩 메우기: 같은 색으로 이어진 덩이가 두 칸 이하면 (빛나는 것은 남긴다)
        seen = np.zeros((H, W), bool); ch = False
        for y0, x0 in zip(*np.nonzero(on)):
            if seen[y0, x0]: continue
            st = [(y0, x0)]; seen[y0, x0] = True; C = []; nb = {}
            while st:
                y, x = st.pop(); C.append((y, x))
                for a, b in N4:
                    q = (y + a, x + b)
                    if not (0 <= q[0] < H and 0 <= q[1] < W) or key[q] < 0: continue
                    if key[q] == key[y0, x0]:
                        if not seen[q]: seen[q] = True; st.append(q)
                    else: nb[key[q]] = nb.get(key[q], 0) + (2 if part[q] == part[y, x] else 1)
            if len(C) <= 2 and nb and L.MATS[key[y0, x0] // 10] not in ('gl', 'glow', 'ey'):
                k = max(nb, key=nb.get); ch = True
                for q in C: key[q] = k
        if not ch: break
    mt, tn = np.where(on, key // 10, 0), np.where(on, key % 10, 0); img = np.zeros((H, W, 4), np.uint8); col = lambda m, t: (*L.PAL[L.MATS[m]][int(max(0, min(4, t)))], 255)
    for y, x in zip(*np.nonzero(on)): img[y, x] = col(mt[y, x], tn[y, x] + (1 if y and not on[y - 1, x] and tn[y, x] == 2 and L.MATS[mt[y, x]] in L.RIM else 0))
    out = img.copy()
    for y in range(H):
        for x in range(W):
            nb = [(y + a, x + b) for a, b in N4 if 0 <= y + a < H and 0 <= x + b < W]
            if not on[y, x]:
                if any(on[q] for q in nb): out[y, x] = (*L.INK, 255)
            elif any(on[q] and part[q] != part[y, x] and dz[q] > dz[y, x] + .6 and (min(part[q], part[y, x]), max(part[q], part[y, x])) not in L.NOINK for q in nb): out[y, x] = col(mt[y, x], 0)
    return out, part
def one(a):
    n, P = a; m = MOBS[n]; m['set'](); p, dots = shape(n, P)
    img, part = flat(*L.march(p)); eyes(img, part, dots); return img
def main():
    a = sys.argv[1:]; names = a[0].split(',') if a else [n for n in MOBS if MOBS[n]['mod'] == '__main__']; pv = a[1] if len(a) > 1 else None; out = []
    with Pool(4) as pool:
        for n in names:
            m = MOBS[n]; A = poses(m); flat = [(k, i, P) for k, l in A.items() for i, P in enumerate(l)]; ims = pool.map(one, [(n, f[2]) for f in flat], chunksize=2); rows = {k: r for r, k in enumerate(A)}; N = max(len(l) for l in A.values()); sh = Image.new('RGBA', (m['W'] * N, m['H'] * len(A)))
            for (k, i, _), im in zip(flat, ims):
                f = Image.fromarray(im); b = f.getbbox()
                if b and (b[0] == 0 or b[1] == 0 or b[2] == m['W'] or b[3] == m['H']): print('칸 끝에 닿음', n, k, i, b)
                sh.paste(f, (i * m['W'], rows[k] * m['H']))
            out.append(sh)
            if pv: continue
            f, base = f'm3_{n}', f'u_m3{n}'; ed = os.path.join(HERE, '..', 'art', 'edit', f'{base}.png')
            if os.path.exists(ed): sh = Image.open(ed).convert('RGBA')
            sh.save(os.path.join(HERE, '..', 'public', 'assets', 'custom', f'{f}.png'), optimize=True)
            json.dump({base: {'img': f'{f}.png', 'w': m['W'], 'h': m['H'], 'anims': {k: {'row': rows[k], 'n': len(l)} for k, l in A.items()}}}, open(os.path.join(HERE, 'sprites', f'{f}.json'), 'w'), ensure_ascii=False); print(base, sh.size)
    if pv:
        z = int(a[2]) if len(a) > 2 else 3; w = sum(s.width for s in out); h = max(s.height for s in out); bg = Image.new('RGBA', (w, h), (78, 92, 100, 255)); x = 0
        for s in out: bg.alpha_composite(s, (x, 0)); x += s.width
        bg.resize((w * z, h * z), 0).save(pv); print(bg.size)
