"""5층 가면 족장 동작 (climbChief · u_chief3): 사용자 그림(서기 첫 장면)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 (tools/boss_puff.py)
머리(두건 · 해골 가면) · 붉은 깃 · 뿔 둘 · 몸 · 망토 · 뼈도끼는 그림 그대로, 팔 · 다리 · 지팡이 자루 · 붉은 띠는 색만 맞춰 잇는다.
  python3 tools/boss_mask.py [보기.png [줄,줄 [배]]]"""
from boss_puff import *
setup(96, 84, 46, 64, {'hd': ['#291e1e', '#4c3433', '#674645', '#70534f', '#835e59'], 'rd': ['#6a2836', '#973e47', '#c14848', '#db6e5b', '#f09a78'], 'bn': ['#b47870', '#c09b8f', '#efdecd', '#efdecd', '#fff6ea'],
    'sk': ['#8a5048', '#b47870', '#e1aa90', '#e1aa90', '#f0c4a8'], 'ey': ['#291e1e'] * 5, 'wd': ['#4c3433', '#674645', '#835e59', '#835e59', '#a07a70'], 'vo': ['#5a1ea0', '#8a3ce0', '#c070ff', '#ecc0ff', '#ffffff']}, outline=(20, 14, 18), yaw=.52, pitch=.10, rim=())
D = dict(hip=5.6, hw=2.6, sh=(5.6, 5.2), neck=4.6, arm=(6.6, 6.6), leg=(3.6, 3.6), ank=1.0)
M = Moves(D, {'st': (.10, 1, .20), 'cp': (0, 0, 0)}, lean=.06, L=(-.92, -.30, .42), R=(.78, .66, .66), F=(-.45, .10, 0))
_c = dict(b=('bn', 2), c=('hd', 0), d=('hd', 1), e=('hd', 3), f=('rd', 2), g=('hd', 2), h=('rd', 1), i=('rd', 3), j=('wd', 2), k=('sk', 2), l=('bn', 0), m=('bn', 1)); _h = dict(b='efdecd', c='291e1e', d='4c3433', e='70534f', f='c14848', g='674645', h='973e47', i='db6e5b', j='835e59', k='e1aa90', l='b47870', m='c09b8f')
SRC = grid('boss_climbChief_motion.png', (0, 0, 36, 31), {L.rgb('#' + v): _c[k] for k, v in _h.items()}); AT = (16.0, 30.0)
def lab(x, y):
    t = SRC[y][x]
    if x >= 25 and y <= 14 and t[0] in ('bn', 'hd'): return 'A'
    if y <= 10 and x <= 16 and x >= 11 and t[0] in ('rd', 'bn') or (y == 11 and x == 13): return 'P'
    if x <= 11 and y <= 15 and t[0] == 'bn': return 'X'
    if x in (22, 23) and 10 <= y <= 14 and t[0] == 'bn': return 'Y'
    if y <= 20: return 'H' if 8 <= x <= 21 else '.'
    if t[0] == 'rd' or x <= 9: return 'C'
    if y <= 27 and x <= 22 and t[0] != 'sk': return 'B'
LAB = label(SRC, lab)
for y in range(13, 21):
    for x in range(13, 22):
        if LAB[y][x] == 'H' and SRC[y][x] == ('hd', 0): SRC[y][x] = ('ey', 2)      # 눈구멍 · 이 사이는 빛을 받지 않는다
EXT = {'H': (15, 14.5, 6.6, 6.0), 'P': (14.5, 10, 1.8, 1.8), 'X': (11, 14, 2.0, 1.6), 'Y': (22, 13.5, 1.6, 1.4), 'A': None, 'B': [(17, 22.5, 4.6, 3.0), (16, 25.0, 4.6, 2.4)], 'C': [(11.5, 21.8, 3.0, 1.6), (9, 25, 3.0, 3.0)]}
DEP = {'H': (1.4, 6.6), 'P': (5.4, 1.7), 'X': (6.0, 1.9), 'Y': (3.4, 1.7), 'A': (0, 1.5), 'B': (0, 4.2), 'C': (3.4, 3.4)}
_J0 = None
def joints(P):
    R = Rig(D, P); R.HR = R.B @ euler(P['head']); t = R.arm['r'][2]; st = R.B @ V(*P['st']); return R, {'H': (R.neck, R.HR), 'B': (R.T((0, 0, 0)), R.B), 'C': (R.T((0, 5.0, -1.5)), R.B), 'S': (t, frame((0, 0, 0), st, R.B @ V(.5, 0, .85)))}
def rest():
    global _J0
    if _J0 is None: _J0 = joints(M.p(ph=0.0))[1]
    return _J0
PT = {k: Puff(SRC, LAB, k, AT, EXT[k], DEP[k]) for k in EXT}
PT['A'].zc = 0; ORD = list('HPXYBCA')
def staff_z():      # 도끼머리의 깊이는 지팡이가 지나는 자리로
    o, Q = rest()['S']; v = L.VIEW @ (o + Q @ V(0, 9, 0)); PT['A'].zc = v[2]; PT['A'].w = V(*PT['A'].w[:2], v[2])
def build(P):
    R, J = joints(P); J0 = rest(); p = []; ph = P['ph']; cp = P['cp']; hop = lambda k: {'P': 'H', 'X': 'H', 'Y': 'H', 'A': 'S'}.get(k, k)
    for k in ORD:
        a, b = J0[hop(k)], J[hop(k)]
        if k == 'C':      # 망토: 어깨에서 멀수록 뒤 · 위로 날리고 물결친다
            Q = R.B @ rx(cp[2]) @ rz(cp[0]); b = (b[0], Q); top = L.VIEW @ J0['C'][0]
            def wv(v, ph=ph, s=cp[1]): u = np.maximum(0, np.hypot(v[:, 0] - top[0], v[:, 1] - top[1]) - 3); w = v.copy(); w[:, 1] -= np.sin(ph - u * .55) * u * .05 * (1 + s); w[:, 1] += np.sin(-u * .55) * u * .05 * 0; w[:, 2] -= np.cos(ph - u * .5) * u * .06; return w
            p.append(PT[k].part(a, b, wv if ph or cp[1] else None)); continue
        p.append(PT[k].part(a, b))
    fr = R.front
    for k, sx in (('l', -1), ('r', 1)):      # 팔 · 손 · 다리 · 발
        s, e, h = R.arm[k]; n1, n2 = np.linalg.norm(e - s), np.linalg.norm(h - e)
        p.append(([(cap((0, .4, 0), (0, n1, 0), 1.5, 1.35), 'hd', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: z + x > 1.4, 2, None)))], s, frame(s, e, fr), n1 + 3))
        p.append(([(cap((0, 0, 0), (0, n2 - .8, 0), 1.35, 1.1), 'hd', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: z + x > 1.2, 2, None), (lambda x, y, z: y > n2 - 2.0, 3, None))), (ell((0, n2, 0), (1.2, 1.55, 1.2)), 'sk', ink((lambda x, y, z: x > -99, 2, None)))], e, frame(e, h, fr), n2 + 3))
        a, kn, f, FR = R.leg[k]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1)
        p.append(([(cap((0, 0, 0), (0, np.linalg.norm(kn - a), 0), 1.9, 1.7), 'hd', ink((lambda x, y, z: x > -99, 1, None)))], a, frame(a, kn, kf), 7)); p.append(([(cap((0, 0, 0), (0, np.linalg.norm(f - kn), 0), 1.6, 1.5), 'hd', ink((lambda x, y, z: x > -99, 1, None)))], kn, frame(kn, f, kf), 7))
        p.append(([(cap((0, .2, -.4), (0, 0, 1.7), 1.45, 1.3), 'hd', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: y < -.4, 1, None)))], f, FR, 5))
    o, Q = J['S']; g = P['lit']; p.append(([(cap((0, -8.0, 0), (0, 9.0, 0), .62, .62), 'wd', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: (y > 5.2) & (y < 8), 1, 'rd')))], o, Q, 13))
    t = o + Q @ V(0, 8.0, 0) + R.front * 1.2; sw = V(*P.get('rb', (0, 0, 0))); X = L.VIEW[0]; w = lambda q: X * sin(ph + q) * .8
    p.append(([(lock([X * 1.9, X * 2.3 + V(0, -4, 0) + w(0) * .5 + sw * .5, X * 3.2 + V(0, -8.0, 0) + w(1) + sw], .75, .6), 'rd', ink((lambda x, y, z: x > -99, 2, None)))], t, I3, 14)); return p, R, J
_i = {n: i for i, n in enumerate(ORD)}; N = len(ORD); L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('HB', 'HC', 'BC', 'HP')}; AL, HL, TL, SL, FL, AR, HR_, TR, SR, FR_, ST, RB = range(N, N + 12)
L.NOINK |= {tuple(sorted(q)) for q in ((AL, HL), (AR, HR_), (TL, SL), (TR, SR), (SL, FL), (SR, FR_), (TL, _i['B']), (TR, _i['B']), (AR, _i['B']), (AL, _i['B']), (ST, _i['A']), (AL, _i['H']), (AR, _i['H']), (AL, _i['C']), (ST, RB), (_i['A'], RB))}
EYE = [V(15 + .5 - AT[0], AT[1] - 16.5, 8), V(20 + .5 - AT[0], AT[1] - 17.5, 8)]
staff_z()
def render(P):
    parts, R, J = build(P); img, part = L.down(*L.march(parts)); o, Q = J['H']; o0, Q0 = rest()['H']
    if P['eye'] == 2 and (Q @ Q0.T @ L.VIEW.T @ V(0, 0, 1)) @ L.VIEW[2] > .5:
        for e in EYE: stamp(img, part, {_i['H']}, o + Q @ (Q0.T @ (L.VIEW.T @ e - o0)), [(0, 0, '#c070ff')])      # 기술을 쓸 때 눈구멍 속 보라 불빛
    return img
def frames():
    al, ll = M.al, M.ll
    def q(hr, st, hl=(-5.4, -1, 5), lean=.1, y=0, z=0, x=0, F=(-.3, .3, 0), head=None, eye=2, tw=0.0, ro=0.0, up=(0, 0), cp=(0, 1, .2), **k):      # 손 자리는 골반에서 잰 칸 · 지팡이는 언제나 머리에 가리지 않게
        h = head if head is not None else (-lean * .7, 0, 0); return {**M.p(F=F, lean=lean, twist=tw, roll=ro, head=h, eye=eye, st=st, cp=cp, **k), 'hr': hr, 'hl': hl, 'pel': (x, y, z), 'fl': (-3.4 - F[2], up[0], F[0] * ll), 'fr': (3.4 + F[2], up[1], F[1] * ll)}
    def go(name, wind, hit, back=1): fr = seq(M.p(), *wind, *hit, (M.p(ph=len(wind + hit) * 1.1), back)); fr = fr[1:]; [f.update(ph=i * 1.1) for i, f in enumerate(fr[:-1])]; return M.add(name, fr, sum(1 + (w[1] if isinstance(w, tuple) else 0) for w in wind))
    M.idle(); M.run(lean=.16, cp=(0, 1, .30), arm=.2)
    lo = lambda **k: q((8, 2, 5), (.35, 1, .1), lean=.38, y=-1.2, **k); wide = dict(F=(-.8, .8, 1))
    # 휘두르기: 머리 위로 넘겨 들었다가 오른쪽으로 크게 후려친다
    go('swing', [q((8, 9, 4), (-.1, 1, -.1), y=-.4), (q((6, 14, 3), (-.75, .75, -.1), hl=(-8, 5, 4), lean=-.14, y=.8, z=-1), 1)], [q((9, 11, 6), (.75, .75, .3), hl=(-9, 6, 1), lean=.15, y=.4, z=1, **wide, cp=(0, 2, .5)), q((9.5, 4, 8), (1, -.12, .5), hl=(-9, 4, -2), lean=.32, y=-.6, z=2.4, **wide, cp=(0, 2, .7)), q((8.4, 2.4, 8.5), (.95, -.25, .5), hl=(-8, 3, -2), lean=.36, y=-.8, z=2.4, **wide, cp=(0, 2, .5))])
    go('roar', [lo(), (q((5, 3, 7), (.25, 1, .2), hl=(-3, 3, 7), lean=.55, y=-1.8, head=(.1, 0, 0)), 1)], [q((12, 9, 3), (.45, 1, 0), hl=(-12, 9, 3), lean=-.18, y=1, head=(-.28, 0, 0), F=(-.4, .4, 2), cp=(0, 3, .7)), q((12.4, 10, 3), (.55, 1, 0), hl=(-12.4, 10, 3), lean=-.22, y=1.3, head=(-.34, .1, .05), F=(-.4, .4, 2), cp=(0, 3, .9)), q((12, 9, 3), (.45, 1, 0), hl=(-12, 9, 3), lean=-.2, y=1.1, head=(-.3, -.1, -.05), F=(-.4, .4, 2), cp=(0, 3, .7))])
    air = dict(F=(-.5, .1, 0), up=(3.4, 4.6)); land = dict(F=(-.6, .6, 2))
    def jump(name, st): go(name, [lo(), (q((8, 1, 4), (.6, .8, -.3), hl=(-7, 0, -2), lean=.5, y=-2.2, F=(-.4, .4, 1)), 0)], [q((7, 13, 4), st, hl=(-8, 11, 4), lean=-.05, y=4.2, **air, cp=(0, 3, .5)), q((7, 14, 4), st, hl=(-9, 11, 3), lean=-.2, y=5, **air, cp=(0, 3, .9)), q((9, 10, 7), (.8, .6, .4), hl=(-9, 11, 1), lean=.2, y=3.6, **air, cp=(0, 3, 1.1)), q((8, 2, 9), (1, .02, .45), hl=(-8, 1, 5), lean=.5, y=-2, z=1, **land, cp=(0, 2, .8)), q((8, 2.4, 9), (1, .06, .45), hl=(-8, 1, 5), lean=.42, y=-1.7, z=1, **land, cp=(0, 1, .4))])
    jump('hop', (-.5, .9, -.2)); jump('jumps3', (.15, 1, -.1))
    W = [lo(), q((6, 3, 2), (.75, .15, .8), hl=(-6, 3, -2), lean=.5, y=-1.6, z=-2, F=(-.7, .5, 0)), q((5, 3, 0), (.75, .1, .8), hl=(-6, 3, -3), lean=.55, y=-1.8, z=-2.6, F=(-.7, .5, 0))]
    R_ = [{**f, 'ph': i * 1.2, 'eye': 2, 'hr': (7, 3.4 + sin(i * 2.1) * .5, 8), 'hl': (-7, 4, -4)} for i, f in enumerate(walk(q((7, 3, 8), (.9, .02, .75), lean=.44, y=-.4, z=2, cp=(0, 3, .75)), 6, ll * .75, ll * .5, .8, 0, sway=.05))]
    M.add('charge', seq(*W, *R_, q((8, 5, 5), (.4, 1, .2), lean=.2, eye=1), M.p()), 3)
    go('curse', [q((8, 8, 5), (.1, 1, 0), hl=(-5, 5, 6)), (q((7.5, 13, 4), (.05, 1, -.1), hl=(-4, 7, 7), lean=-.12, y=.7), 1)], [q((9.5, 7, 9), (.95, .28, .7), hl=(-10, 6, -1), lean=.28, z=1.6, **wide, cp=(0, 2, .6)), q((9.5, 7, 9), (.95, .25, .7), hl=(-10, 6.4, -1), lean=.26, z=1.6, **wide, cp=(0, 2, .5))])
    go('voidfire', [q((8, 8, 3), (-.15, 1, -.2), lean=0), q((7.4, 10, 1), (-.45, 1, -.3), hl=(-6, 4, 5), lean=-.1, z=-1)], [q((9, 6, 9), (1, .32, .45), hl=(-8, 3, 0), lean=.25, z=1.6, F=(-.6, .6, 0), cp=(0, 2, .5)), q((9, 6, 9), (1, .27, .45), hl=(-8, 3, 0), lean=.22, z=1.4, F=(-.6, .6, 0), cp=(0, 1, .4))])
    go('ring', [q((8, 9, 6), (.05, 1, 0), hl=(-2, 6, 8)), (q((7, 14, 6), (.05, 1, 0), hl=(-6, 13, 5), lean=-.15, y=1.2), 1)], [q((8.5, 2.5, 7.5), (.10, 1, .05), hl=(-2, 1, 9), lean=.34, y=-1.8, **land, cp=(0, 3, .9)), q((8.5, 2.8, 7.5), (.10, 1, .05), hl=(-2, 1, 9), lean=.3, y=-1.5, **land, cp=(0, 2, .6))])
    go('summon', [q((8, 9, 4), (.1, 1, 0), hl=(-6, 2, 6), lean=.2, y=-.6), q((8.5, 14, 3), (.15, 1, 0), hl=(-9, 5, 5), lean=-.12, y=.9, cp=(0, 2, .4)), q((9, 14.5, 3), (.4, 1, 0), hl=(-10, 8, 4), lean=-.16, y=1.1, cp=(0, 2, .5))], [q((9, 14.5, 3), (-.05, 1, 0), hl=(-10.5, 12, 4), lean=-.2, y=1.3, cp=(0, 3, .7)), q((9, 14.5, 3), (.35, 1, 0), hl=(-10.5, 12.5, 4), lean=-.2, y=1.3, cp=(0, 3, .7))])
    go('sacrifice', [q((8, 2, 7), (1, .12, 0), hl=(-5, 1, 7), lean=.3, y=-1), (q((7, 13.5, 4), (1, .12, -.1), hl=(-7, 13, 4), lean=-.14, y=1, cp=(0, 2, .4)), 1)], [q((7, 14.4, 4), (1, .1, -.1), hl=(-7, 14, 4), lean=-.2, y=1.6, F=(-.4, .4, 2), cp=(0, 3, .9)), q((7, 14, 4), (1, .14, -.1), hl=(-7, 13.6, 4), lean=-.18, y=1.3, F=(-.4, .4, 2), cp=(0, 3, .7))])
    # 새 기술 (2026-12-22): 가면 부르기(두 팔을 하늘로) · 말뚝(지팡이를 거꾸로 땅에 꽂는다) · 매복(손가락 휘파람 → 지팡이로 가리킨다) · 불춤(발을 구르며 돈다)
    go('mawcall', [q((8, 4, 7), (.3, 1, .2), hl=(-7, 4, 7), lean=.42, y=-1.6), (q((8, 14, 3), (.5, 1, 0), hl=(-9, 14, 3), lean=-.18, y=1.2, head=(-.3, 0, 0), cp=(0, 3, .7)), 1)], [q((9, 9, 8), (.9, .5, .5), hl=(-9, 9, 8), lean=.3, z=1.5, **wide, cp=(0, 2, .6)), q((9, 8, 8.4), (.92, .4, .5), hl=(-9, 8, 8.4), lean=.34, z=1.6, **wide, cp=(0, 2, .5)), q((8.6, 8, 7), (.6, .8, .4), hl=(-8, 5, 5), lean=.16)])
    go('plant', [q((8, 12, 4), (.1, 1, 0), hl=(5, 9, 6), lean=-.05, y=.4), (q((6, 15, 5), (.02, 1, 0), hl=(1, 12, 6), lean=-.2, y=1.6, F=(-.2, .2, 1), cp=(0, 3, .6)), 1)], [q((6, 3, 8), (.04, 1, .06), hl=(1, 1, 8.4), lean=.55, y=-2.6, **land, cp=(0, 3, .9)), q((6, 3.2, 8), (.04, 1, .06), hl=(1, 1.2, 8.4), lean=.5, y=-2.4, **land, cp=(0, 2, .7)), q((7, 6, 7), (.05, 1, .1), hl=(-3, 3, 7), lean=.3, y=-1.2)])
    go('point', [q((8, 7, 4), (.1, 1, 0), hl=(-1, 11, 6), lean=-.05, head=(-.12, 0, 0)), (q((8, 7, 3), (.1, 1, 0), hl=(1, 12.4, 6), lean=-.14, head=(-.22, 0, 0), y=.5), 1)], [q((10, 9, 9), (1, .15, .6), hl=(-9, 5, -1), lean=.25, z=1.6, **wide, cp=(0, 2, .6)), q((10, 9.4, 9), (1, .2, .6), hl=(-9, 5, -1), lean=.22, z=1.6, **wide, cp=(0, 2, .5)), q((9, 9, 6), (.5, .8, .4), hl=(-7, 4, 4), lean=.1)])
    go('dance', [q((9, 13, 3), (.5, 1, 0), hl=(-10, 5, 3), lean=.1, ro=.12, y=.8, up=(5, 0), cp=(0, 2, .5)), q((9, 6, 6), (.7, .8, .3), hl=(-9, 13, 3), lean=.2, ro=-.12, y=-1, cp=(0, 2, .6)), q((9, 13, 3), (.5, 1, 0), hl=(-10, 5, 3), lean=.1, ro=.12, y=.8, up=(0, 5), cp=(0, 2, .5)), q((9, 6, 6), (.7, .8, .3), hl=(-9, 13, 3), lean=.2, ro=-.12, y=-1, cp=(0, 2, .6)), q((9, 14, 4), (.3, 1, 0), hl=(-9, 14, 4), lean=-.15, y=1.4, cp=(0, 3, .7))], [q((10, 5, 8), (1, .2, .4), hl=(-10, 5, 8), lean=.45, y=-1.8, **land, cp=(0, 3, .9)), q((10, 6, 8), (1, .25, .4), hl=(-10, 6, 8), lean=.4, y=-1.4, **land, cp=(0, 2, .7))])
    M.A['hit'] = [q((11, 9, 1), (.6, 1, -.2), hl=(-10, 8, 3), lean=-.2, ro=.12, z=-1.5, head=(-.2, .1, .15), eye=0, cp=(0, 2, .5)), *[q((8, 3, 5), (.3, 1, .15), hl=(-6, 0, 5), lean=.3, ro=r, y=-1, head=(.02, 0, -r * 2.2), eye=0, ph=i + 1.0) for i, r in enumerate((-.1, .08, 0))]]
    fl = lambda a, fx, fy, **k: q(eye=0, fall=(0, 0, a, fx, fy, 0), **k)
    M.A['death'] = seq(q((12, 10, 2), (.7, .8, 0), hl=(-11, 10, 2), lean=-.25, y=.6, z=-1, head=(-.3, 0, .1), cp=(0, 3, .8)), q((8, 5, 6), (.12, 1, .1), hl=(-3, 1, 7), lean=.42, y=-2.4, head=(.05, 0, .1), eye=0, F=(-.6, .5, 0)), fl(.5, 1, 0, hr=(9, 4, 6), st=(.8, .9, .1), hl=(-6, 0, 6), lean=.3, y=-2.4, head=(0, 0, .15)), fl(1.05, 6, 3, hr=(8, 1, 6), st=(1, .1, .1), hl=(-4, 3, 7), lean=.2, y=-2.4, head=(0, 0, .25)), fl(1.25, 7, 3.6, hr=(4, -3, 8), st=(-.6, -.8, .1), hl=(-3, 4, 7), lean=.2, y=-2.4, head=(0, 0, .3)), fl(1.28, 7, 3.4, hr=(4, -3.2, 8), st=(-.55, -.8, .1), hl=(-3, 4, 7), lean=.2, y=-2.4, head=(0, 0, .3)))
    return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'chief3', 'u_chief3')
