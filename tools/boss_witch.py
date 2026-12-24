"""15층 늪 마녀 수장 동작 (bogHag · u_witch3): 사용자 그림(서기 첫 장면)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 (tools/boss_puff.py)
모자(눈알 · 이끼 · 얼굴) · 모자 끝 · 옷 · 망토 자락 둘 · 지팡이 머리(독 구슬) · 초록 손은 그림 그대로, 소매 · 자루 · 발은 색만 맞춰 잇는다.
  python3 tools/boss_witch.py [보기.png [줄,줄 [배]]]"""
from boss_puff import *
setup(116, 100, 54, 80, {'dk': ['#1f1d29', '#372f3c', '#4a3c4e', '#4a3c4e', '#5c4c60'], 'pu': ['#4a3c4e', '#664971', '#785781', '#9b749f', '#b48cb8'], 'gr': ['#5a6446', '#7e8d61', '#97ae72', '#b6d787', '#dcf4b0'], 'wd': ['#4a443e', '#656155', '#89776e', '#a08c80', '#ae9d8f'],
    'bn': ['#89776e', '#ae9d8f', '#ccb9a8', '#e5d4c2', '#f6ecde'], 'ey': ['#1f1d29'] * 5}, outline=(20, 14, 18), yaw=.52, pitch=.10, rim=())
D = dict(hip=8.4, hw=3.4, sh=(6.0, 5.4), neck=6.6, arm=(7.6, 7.6), leg=(4.4, 4.4), ank=1.2)
RL, RR, RS = (-9.6, 6.9, 3.2), (8.4, 11.0, 13.5), (-.16, 1, 0)
M = Moves(D, {'st': RS, 'cp': (0, 0, 0), 'cl': 0.0, 'hl': RL, 'hr': RR}, lean=.05, F=(-.25, .25, 0)); _p = M.p
M.p = lambda *a, **k: {**_p(*a, **k), **{q: k.get(q, d) for q, d in (('hl', RL), ('hr', RR))}}
_h = dict(a='1f1d29', c='4a3c4e', d='785781', e='372f3c', f='664971', g='89776e', h='656155', i='7e8d61', j='97ae72', k='9b749f', l='e5d4c2', m='ccb9a8', n='b6d787', o='ae9d8f')
_c = dict(a=('dk', 0), e=('dk', 1), c=('dk', 2), f=('pu', 1), d=('pu', 2), k=('pu', 3), g=('wd', 2), h=('wd', 1), i=('gr', 1), j=('gr', 2), n=('gr', 3), l=('bn', 3), m=('bn', 2), o=('bn', 1))
SRC = grid('boss_bogHag_motion.png', (0, 0, 46, 46), {L.rgb('#' + v): _c[k] for k, v in _h.items()}); AT = (21.0, 45.0)
def lab(x, y):
    t = SRC[y][x]
    if x <= 12 and y <= 23 and not (y >= 20 and x >= 11): return 'A' if y <= 19 or t[0] != 'dk' and x <= 8 or y <= 20 else None
    if x >= 29 and y <= 18: return 'T'
    if x >= 34 and 20 <= y <= 30: return 'G'
    if x >= 28 and 24 <= y <= 26: return None
    if y <= 24 or y <= 29 and 13 <= x <= 28 and not (y >= 27 and x == 13): return 'H' if 13 <= x <= 29 else None
    if x >= 29 and y >= 30 or x >= 32: return 'W'
    if x <= 10 and y >= 35 and t[0] == 'pu': return 'V'
    if x >= 12 and y <= 42 and not (t[0] == 'wd' and x <= 14): return 'B'
LAB = label(SRC, lab)
EXT = {'H': [(20, 20, 6.5, 6.0), (20.5, 26, 6, 3)], 'T': (28.5, 8, 1.8, 1.6), 'A': None, 'G': (34, 25, 1.4, 1.2), 'B': [(20, 31, 6.0, 4.0), (21, 38, 8, 4)], 'W': [(29, 31, 2.4, 2.4), (30, 35, 3, 3)], 'V': [(11, 34, 2.4, 3.0)]}
DEP = {'H': (1.0, 7.2), 'T': (0.0, 1.8), 'A': (0, 3.0), 'G': (0, 1.7), 'B': (0, 5.6), 'W': (-3.0, 2.2), 'V': (-3.0, 1.8)}
ORD = list('HTBWVAG'); PT = {k: Puff(SRC, LAB, k, AT, EXT[k], DEP[k]) for k in ORD}; HANG = V(28.0 - AT[0], AT[1] - 8.0, 0)
_J0 = None
def joints(P):
    R = Rig(D, P); R.HR = R.B @ euler(P['head']); hl, hr = R.arm['l'][2], R.arm['r'][2]; e = R.arm['r'][1]; J = {'H': (R.neck, R.HR), 'B': (R.T((0, 0, 0)), R.G @ ry(P['twist'] * .8) @ rz(P['roll'] * .6) @ rx(P['lean'] * .45)), 'S': (hl, frame((0, 0, 0), R.B @ V(*P['st']), R.B @ V(.5, 0, .85)))}
    J['G'] = (hr, frame(e, hr, R.B @ V(0, 1, .2)) @ rx(P['cl'])); s = J['B'][1]; c = P['cp']; J['W'] = (R.T((4.5, 5.0, -2)), s @ rz(.35 * c[0]) @ rx(.25 * c[1])); J['V'] = (R.T((-4.5, 5.0, -2)), s @ rz(-.35 * c[0]) @ rx(.25 * c[1])); return R, J
def rest():
    global _J0
    if _J0 is None: _J0 = joints(M.p(ph=0.0))[1]; h = _J0['H']; _J0['T'] = (L.VIEW.T @ HANG, h[1]); _J0['A'] = _J0['S']
    return _J0
for k, j, w in (('A', 'S', (0, 13, 0)), ('G', 'G', (0, 3, 0))): o_, Q_ = rest()[j]; z_ = (L.VIEW @ (o_ + Q_ @ V(*w)))[2]; PT[k].zc = z_; PT[k].w = V(*PT[k].w[:2], z_)      # 깊이는 손 · 자루가 지나는 자리로
def flap(v, ph, top, amp): u = np.maximum(0, top - v[:, 1]); w = v.copy(); w[:, 0] -= np.sin(ph - u * .45) * u * .05 * amp; w[:, 2] -= np.cos(ph - u * .4) * u * .06 * amp; return w
def build(P):
    R, J = joints(P); J0 = rest(); p = []; ph = P['ph']; h0, H = J0['H'], J['H']; J['A'] = J['S']; J['T'] = (H[0] + H[1] @ (h0[1].T @ (J0['T'][0] - h0[0])), H[1] @ rz(sin(ph) * .10 - P['cp'][1] * .10))
    for k in ORD:
        wp = (lambda v, ph=ph, a=1 + P['cp'][1]: flap(v, ph, 13.5, a)) if k in 'WV' and (ph or P['cp'][1]) else None; q = PT[k].part(J0[k], J[k], wp)
        if k == 'A' and P['lit']: f, m, mk = q[0][0]; G_ = L.MATS.index('gr'); q = ([(f, m, then(mk, lambda p, tn, mi: (np.where(mi == G_, np.minimum(tn + 1, 4), tn), mi)))], *q[1:])      # 독 구슬이 밝아진다
        p.append(q)
    fr = R.front
    for k, sx in (('l', -1), ('r', 1)):      # 소매 · 손
        s, e, h = R.arm[k]; n1, n2 = np.linalg.norm(e - s), np.linalg.norm(h - e)
        p.append(([(cap((0, 0, 0), (0, n1, 0), 2.0, 2.0), 'pu', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: z > .8, 2, None)))], s, frame(s, e, fr), n1 + 3))
        p.append(([(cap((0, 0, 0), (0, n2 - 1.6, 0), 1.9, 2.3 if sx < 0 else 1.9), 'pu', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: z < -.6, 1, None), (lambda x, y, z: y > n2 - 1.4, 1, 'dk'))), *([(ell((0, n2, 0), (1.5, 1.9, 1.5)), 'bn', ink((lambda x, y, z: x > -99, 2, None)))] if sx < 0 else [(cap((0, n2 - 2, 0), (0, n2 + .6, 0), 1.2, 1.2), 'gr', ink((lambda x, y, z: x > -99, 1, None)))])], e, frame(e, h, fr), n2 + 4))
        a, kn, f, FR = R.leg[k]; kf = R.G @ V(0, 0, 1); p.append(([(cap((0, 0, 0), (0, np.linalg.norm(f - kn), 0), 1.7, 1.6), 'dk', ink((lambda x, y, z: x > -99, 1, None)))], kn, frame(kn, f, kf), 8))
        p.append(([(cap((0, .3, -.6), (0, 0, 2.2), 1.7, 1.5), 'wd', ink((lambda x, y, z: x > -99, 2 if sx < 0 else 1, None)))], f, FR, 6))
    o, Q = J['S']; p.append(([(lock([(0, -12.5, 0), (.5, -5, 0), (-.3, 2, 0), (0, 9.6, 0)], .9, 1.2), 'wd', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: np.sin(y * .9 + x * 2) > .5, 1, None)))], o, Q, 16))
    return ground(p) if P.get('gd') else p, R, J
_i = {n: i for i, n in enumerate(ORD)}; N = len(ORD); L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('HT', 'HB')}
AL, HL, SL, FL, AR, HR_, SR, FR_, ST = range(N, N + 9); L.NOINK |= {tuple(sorted(q)) for q in ((AL, HL), (AR, HR_), (SL, _i['B']), (SR, _i['B']), (ST, _i['A']), (HR_, _i['G']), (AR, _i['H']), (AR, _i['B']), (AL, _i['B']), (HL, _i['V']))}
def tip(P): J = joints(P)[1]; o, Q = J['S']; return o + Q @ V(0, 13.5, 0)      # 독 구슬 자리
def render(P): parts, R, J = build(P); return L.down(*L.march(parts))[0]
q = Poser(M, 4.0, {'hl': RL, 'hr': RR, 'st': RS, 'cl': 0.0, 'lit': 1, 'cp': (0, .4, 0)})
def frames():
    M.idle(); M.A['idle'] = [{**f, 'hl': (RL[0], RL[1] + .5 * sin(i * TAU / 6 - .5), RL[2]), 'hr': (RR[0], RR[1] + .8 * sin(i * TAU / 6 - .9), RR[2]), 'cl': .12 * sin(i * TAU / 6)} for i, f in enumerate(M.A['idle'])]
    M.run(lean=.12, arm=0, cp=(0, .8, 0)); M.A['run'] = [{**f, 'hl': (RL[0], RL[1] + sin(i * TAU / 4) * .8, RL[2] + cos(i * TAU / 8) * 1.5), 'hr': (RR[0], RR[1] - 1 + sin(i * TAU / 4 + 1), RR[2])} for i, f in enumerate(M.A['run'])]
    W = dict(F=(-.7, .7, 1)); go = q.go
    go('melee', [q(hl=(-11, 9, 1), st=(-.5, 1, -.1), lit=0), (q(hl=(-9, 14, 2), st=(-.75, .8, -.2), hr=(9, 6, 8), lean=-.1, y=.6), 1)], [q(hl=(0, 12, 11), st=(.45, 1, .3), hr=(10, 6, 4), lean=.16, z=1.5, **W, cp=(.5, 1, 0)), q(hl=(6, 7, 13), st=(1, .30, .35), hr=(9, 9, 0), lean=.28, z=2.5, **W, cp=(.8, 1.6, 0)), q(hl=(6, 4.5, 13), st=(1, .02, .35), hr=(9, 9, -1), lean=.3, y=-.6, z=2.5, **W, cp=(.6, 1.2, 0))])
    go('bind', [q(hr=(9, 13, 9), cl=-.4), (q(hr=(8, 19, 6), cl=-.7, lean=-.14, y=.8), 1)], [q(hr=(10, 1, 12), cl=.5, lean=.36, y=-2.6, z=1, F=(-.5, .5, 2), hl=(-10, 9, 2), cp=(.4, 1.6, 0)), q(hr=(10, .4, 12), cl=.8, lean=.36, y=-2.8, z=1, F=(-.5, .5, 2), hl=(-10, 9, 2), cp=(.4, 1, 0))])
    go('swamp', [q(hl=(-8, 11, 6), st=(-.05, 1, 0)), (q(hl=(-6, 17, 7), st=(0, 1, 0), hr=(6, 15, 9), lean=-.12, y=1.2, cl=-.4), 1)], [q(hl=(-9, 7.6, 8), st=(-.02, 1, .05), hr=(11, 8, 6), lean=.24, y=-1.6, F=(-.5, .5, 2), cp=(1, 2, 0)), q(hl=(-9, 7.4, 8), st=(-.02, 1, .05), hr=(12, 9, 5), lean=.2, y=-1.2, F=(-.5, .5, 2), cp=(.8, 1.4, 0))])
    go('roots', [q(hr=(9, 4, 12), cl=.6, lean=.25, y=-1.4), (q(hr=(9, 0, 11), cl=1.0, lean=.38, y=-2.6, F=(-.5, .5, 2)), 1)], [q(hr=(9, 17, 9), cl=-.6, hl=(-11, 12, 3), st=(-.35, 1, 0), lean=-.16, y=1.4, cp=(.8, 1.8, 0)), q(hr=(9, 19, 7), cl=-.9, hl=(-11, 13, 3), st=(-.4, 1, 0), lean=-.2, y=1.6, cp=(1, 2, 0))])
    pt = lambda i, **k: q(hl=(5, 8 + .5 * (i % 2), 13), st=(1, .42 - .1 * (i % 2), .4), hr=(10, 6, 0), lean=.26, z=2, **W, cp=(.4, 1.4 + .4 * (i % 2), 0), **k)
    go('spray', [q(hl=(-10, 6, 0), st=(-.6, .9, -.1)), q(hl=(-11, 5, -2), st=(-.8, .75, -.2), hr=(8, 7, 11), lean=-.12, z=-1.6)], [pt(0), pt(1), pt(2)])
    sw = lambda a: (cos(a) * .55, 1, sin(a) * .55)
    go('circle', [q(hl=(-8, 12, 5), st=sw(2.6)), q(hl=(-7, 15, 6), st=sw(1.0), lean=-.05, y=.6), q(hl=(-7, 16, 6), st=sw(-.6), lean=-.08, y=.9)], [q(hl=(-7, 16.4, 6), st=sw(-2.2), hr=(12, 13, 5), cl=-.5, lean=-.12, y=1.2, cp=(1, 2, 0)), q(hl=(-7, 16, 6), st=sw(-3.8), hr=(12.5, 14, 5), cl=-.6, lean=-.12, y=1.2, cp=(1, 2, 0))])
    go('orbs', [q(hl=(-9, 11, 3), st=(-.2, 1, 0)), (q(hl=(-8, 14, 1), st=(-.45, 1, -.2), hr=(8, 8, 12), lean=-.12, z=-1), 1)], [q(hl=(4, 10, 13), st=(.8, .75, .4), hr=(10, 6, 2), lean=.22, z=2, **W, cp=(.4, 1.6, 0)), q(hl=(4, 9.6, 13), st=(.85, .65, .4), hr=(10, 6, 2), lean=.2, z=2, **W, cp=(.3, 1, 0))])
    go('orbFan', [q(hl=(-11, 5, 2), st=(-.7, .8, 0)), (q(hl=(-12, 3, 1), st=(-1, .35, 0), hr=(6, 9, 13), lean=.12, y=-1), 1)], [q(hl=(-2, 11, 12), st=(.1, 1, .3), lean=.1, y=.2, z=1, cp=(.6, 1.6, 0)), q(hl=(5, 12, 12), st=(.85, .8, .3), hr=(11, 7, 1), lean=.05, y=.8, z=2, **W, cp=(.8, 2, 0)), q(hl=(5.4, 12, 12), st=(.95, .7, .3), hr=(11, 7, 0), lean=.03, y=.8, z=2, **W, cp=(.5, 1.4, 0))])
    go('ring', [q(hl=(-6, 8, 8), hr=(4, 8, 11), lean=.18, y=-1), (q(hl=(-3, 9, 11), st=(.05, 1, .1), hr=(2, 9, 12), cl=.6, lean=.3, y=-2), 1)], [q(hl=(-13, 14, 3), st=(-.45, 1, 0), hr=(13, 16, 4), cl=-.8, lean=-.18, y=2.2, up=(1.2, 1.6), cp=(1.3, 2.4, 0)), q(hl=(-13, 15, 3), st=(-.5, 1, 0), hr=(13, 17, 4), cl=-1, lean=-.2, y=2.6, up=(1.4, 1.9), cp=(1.5, 2.8, 0))])
    go('wave', [q(hl=(-8, 9, 6), hr=(6, 9, 11), lean=.2, y=-1.6), (q(hl=(-8, 10, 8), st=(-.08, 1, .15), hr=(4, 4, 11), cl=.8, lean=.42, y=-3.6, F=(-.4, .4, 2)), 2)], [q(hl=(-13, 9, 3), st=(-.6, 1, 0), hr=(14, 10, 4), cl=-.6, lean=-.1, y=1.2, F=(-.4, .4, 2), cp=(1.8, 3, 0)), q(hl=(-13.5, 8, 3), st=(-.7, .9, 0), hr=(14.5, 9, 4), cl=-.8, lean=-.06, y=.6, F=(-.4, .4, 2), cp=(2, 3.4, 0)), q(hl=(-13, 7.5, 3), st=(-.6, 1, 0), hr=(14, 8, 4), cl=-.6, lean=-.04, y=.2, F=(-.4, .4, 2), cp=(1.4, 2.4, 0))])
    # ── 2026-12-22 더한 셋 ── 휘젓기(가마솥) · 바늘 꽂기(저주 인형) · 빗자루 타기(지팡이에 걸터앉는다)
    stir = lambda a: q(hl=(-3 + 5 * cos(a), 11 + sin(a), 12 + 3 * sin(a)), st=(.35 * cos(a + 1), 1, -.3 + .3 * sin(a + 1)), hr=(4 + 5 * cos(a), 8, 12 + 3 * sin(a)), lean=.22 + .05 * sin(a), ro=.05 * cos(a), cp=(.5, 1.2, 0), ph=a)
    M.A['stir'] = [stir(i / 8 * TAU) for i in range(8)]
    go('stab', [q(hl=(-10, 8, 2), st=(-.3, 1, 0), hr=(6, 9, 13), cl=.3), (q(hl=(-11, 7, 0), st=(-.4, 1, 0), hr=(9, 21, 6), cl=.9, lean=-.16, y=.8, cp=(.6, 1.4, 0)), 1)], [q(hl=(-9, 9, 6), st=(-.2, 1, .1), hr=(5, 7, 15), cl=1, lean=.3, y=-1, head=(.1, .05, .1), cp=(1, 2, 0)), q(hl=(-9, 9, 6), st=(-.2, 1, .1), hr=(5, 6.4, 15), cl=1, lean=.28, y=-1, head=(.1, .05, -.08), cp=(.8, 1.6, 0))])
    ride = lambda a: q(hl=(5, 4, 9), st=(1, .16 + .05 * sin(a), .22), hr=(9, 5, 9), cl=.8, lean=.42, ro=.04 * sin(a), y=4 + .8 * sin(a), F=(-.9, -.6, 1.5), up=(1.4, 1.9), cp=(1.6, 3.2, 0), ph=a * 2)
    M.A['broom'] = [q(hl=(-4, 6, 9), st=(.5, .8, .2), hr=(6, 5, 11), lean=.3, y=-2.4, F=(-.5, .5, 2)), q(hl=(2, 5, 10), st=(.9, .4, .2), hr=(8, 5, 10), cl=.6, lean=.4, y=1.5, up=(.8, 1.0), cp=(.8, 2, 0)), *[ride(i / 4 * TAU) for i in range(4)]]
    M.A['hit'] = [q(hl=(-11, 10, 0), st=(-.45, 1, -.1), hr=(13, 14, 5), cl=-.8, lean=-.2, ro=.10, z=-1.5, head=(-.12, .1, .12), lit=0, cp=(.8, 1.6, 0)), *[q(hl=(-9, 5, 5), st=(-.3, 1, .1), hr=(9, 2, 9), cl=.6, lean=.24, ro=r, y=-1.4, head=(.05, 0, -r * 2.2), lit=0, ph=i + 1.0) for i, r in enumerate((-.1, .08, 0))]]
    # ── 2026-12-24 ── 지팡이에 두 손을 얹고 기대어 숨을 고른다 · 크게 비틀거린다
    M.A['rest'] = [q(hl=(9.5, 8 + .6 * sin(a), 9), st=(.30, 1, -.05), hr=(12, 4.5 + .6 * sin(a), 8.5), cl=.8, lean=.34 + .05 * sin(a), y=-2.6 - .7 * sin(a), z=.5, head=(.02 + .12 * sin(a + .5), 0, .10), lit=0, cp=(.1, .5 + .3 * sin(a), 0), F=(-.5, .2, 1), ph=a) for a in (i / 6 * TAU for i in range(6))]
    M.A['dazed'] = [q(hl=(-11, 6, 3), st=(-.55 + .12 * sin(a), 1, .05), hr=(11, 2.5, 5), cl=.3, lean=.10 + .06 * cos(a), ro=.13 * sin(a), x=1.4 * sin(a), y=-1.8, head=(.12 * cos(a), .3 * sin(a), .30 * sin(a + .7)), lit=0, cp=(.3 + .3 * sin(a), .8, 0), F=(-.3, .35, 2), ph=a) for a in (i / 6 * TAU for i in range(6))]
    dn = lambda y, **k: q(gd=1, y=y, lit=0, F=(-.3, .3, 1), **k)
    M.A['death'] = [q(hl=(-12, 13, 0), st=(-.4, 1, 0), hr=(13, 17, 4), cl=-1, lean=-.24, z=-1, head=(-.2, .1, .1), cp=(1, 2, 0)), dn(-3, hl=(-9, 8, 5), st=(-.1, 1, .1), hr=(8, 3, 10), cl=.6, lean=.3, head=(.05, 0, .12), cp=(1, 1, 0)), dn(-7, hl=(-6, 6, 8), st=(.5, 1, .2), hr=(11, 5, 7), lean=.2, head=(0, 0, .10), cp=(1.8, 1, 0)), dn(-11, hl=(2, 6, 12), st=(1, .4, .2), hr=(12, 7, 6), lean=.12, head=(0, 0, -.05), cp=(2.4, .6, 0)), dn(-13.4, hl=(2, 7.4, 12), st=(1, .02, .15), hr=(12, 9, 5), cl=.4, lean=.1, head=(.02, 0, -.16), cp=(2.8, .4, 0)), dn(-13.6, hl=(2, 7.4, 12), st=(1, 0, .15), hr=(12, 9, 5), cl=.6, lean=.1, head=(.02, 0, -.20), cp=(2.8, .3, 0))]
    M.A['rise'] = [dn(-26, hl=(-6, 10, 6), hr=(5, 12, 8)), dn(-15, hl=(-7, 14, 5), hr=(7, 17, 7), cl=-.6, cp=(.4, 1, 0)), dn(-6, hl=(-10, 15, 3), st=(-.3, 1, 0), hr=(11, 18, 5), cl=-.9, lean=-.1, cp=(1, 2, 0)), q(hl=(-12, 14, 3), st=(-.4, 1, 0), hr=(12, 17, 4), cl=-1, lean=-.16, y=1.4, cp=(1.3, 2.4, 0)), M.p()]
    return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'witch3', 'u_witch3', tip=tip)
