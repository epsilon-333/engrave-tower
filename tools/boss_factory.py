"""70층 공장관리자 동작 (shardQueen · u_factory3): 사용자 그림(서기 첫 장면)의 안전모 · 등짐 진 몸통은 그 윤곽과 색 그대로 부풀리고 (tools/boss_puff.py)
가려진 팔다리 · 렌치 · 로켓 주먹은 같은 색으로 잇는다.   python3 tools/boss_factory.py [보기.png [줄,줄 [배]]]"""
from boss_puff import *
setup(112, 84, 50, 66, {'dk': ['#0e0a1b', '#281e3b', '#403154', '#513d70', '#6a5290'], 'sh': ['#513d70', '#7a6289', '#a58aaa', '#caaaaa', '#dcc4c8'], 'or': ['#8a5959', '#ad716d', '#c7906e', '#dcab86', '#f0c8a0'], 'st': ['#403154', '#7a6289', '#a58aaa', '#caaaaa', '#ecdce0'],
    'el': ['#513d70', '#724fb0', '#a47dda', '#cdb0f4', '#f4eaff']}, outline=(20, 14, 18), yaw=1.12, pitch=.06, rim=())
D = dict(hip=10.2, hw=1.8, sh=(3.8, 9.6), neck=9.6, arm=(6.2, 6.2), leg=(5.3, 5.3), ank=1.0)
RL, RR, RS = (-4.8, -1.4, 3.0), (4.4, -1.0, 5.0), (0, -.45, 1)
M = Moves(D, {'st': RS, 'hl': RL, 'hr': RR}, lean=.2, F=(-.32, .30, 0)); _p = M.p
M.p = lambda *a, **k: {**_p(*a, **k), **{q: k.get(q, d) for q, d in (('hl', RL), ('hr', RR))}, 'fl': k.get('fl', (-2.0, 0, -4.2)), 'fr': k.get('fr', (2.0, 0, 3.6))}
_h = dict(b='0e0a1b', c='281e3b', d='403154', g='513d70', h='7a6289', e='a58aaa', k='caaaaa', f='c7906e', i='8a5959', j='ad716d')
_c = dict(b=('dk', 0), c=('dk', 1), d=('dk', 2), g=('dk', 3), h=('sh', 1), e=('sh', 2), k=('sh', 3), f=('or', 2), i=('or', 0), j=('or', 1))
SRC = grid('boss_factoryBoss_motion.png', (0, 0, 59, 35), {L.rgb('#' + v): _c[k] for k, v in _h.items()}); AT = (30.0, 32.4)
def lab(x, y):
    if x >= 34 and y <= 13 or x >= 33 and y <= 9: return 'H'
    if y <= 21 and x <= 35: return 'T'
LAB = label(SRC, lab)
EXT = {'H': (37, 9, 3.4, 4.0), 'T': [(28, 19, 4.2, 3.4), (31.5, 13, 3.4, 4)]}; DEP = {'H': (0, 5.2), 'T': (0, 4.2)}
ORD = list('TH'); PT = {k: Puff(SRC, LAB, k, AT, EXT[k], DEP[k]) for k in ORD}; _J0 = None
def joints(P):
    R = Rig(D, P); R.HR = R.B @ euler(P['head']); hl = R.arm['l'][2]; st = R.B @ V(*P['st']); st = st / np.linalg.norm(st)
    for _ in range(24):      # 렌치가 땅을 뚫지 않게 끝을 든다
        if hl[1] + st[1] * 14.5 > .8 or P.get('gd'): break
        st = st + V(0, .08, .02); st /= np.linalg.norm(st)
    return R, {'T': (R.T((0, 0, 0)), R.B), 'H': (R.T((0, 9.6, 1.0)), R.HR), 'S': (hl, frame((0, 0, 0), st, R.B @ V(-1, 0, .15)))}
def rest():
    global _J0
    if _J0 is None: _J0 = joints(M.p(ph=0.0))[1]
    return _J0
al = lambda t, m=None: ink((lambda x, y, z: x > -99, t, m))
def build(P):
    R, J = joints(P); J0 = rest(); p = [PT[k].part(J0[k], J[k]) for k in ORD]; fr = R.front; lit = P['lit']
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; n1, n2 = np.linalg.norm(e - s), np.linalg.norm(h - e); far = sx > 0
        p.append(([(cap((0, 0, 0), (0, n1, 0), 2.1, 1.8), 'sh', ink((lambda x, y, z: x > -99, 1 if far else 2, None), (lambda x, y, z: z < -.5, 0 if far else 1, None)))], s, frame(s, e, fr), n1 + 3))      # 셔츠 소매
        fist = [(cap((0, n2 - 3.6, 0), (0, n2 - .6, 0), 2.2, 2.4), 'dk', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z: z < -.6, 2, None), (lambda x, y, z: np.abs(y - n2 + 2.6) < .5, 2, 'el'))), (ell((0, n2 + .8, 0), (2.5, 2.4, 2.5)), 'dk', ink((lambda x, y, z: x > -99, 4, None), (lambda x, y, z: z < 0, 2, None), (lambda x, y, z: np.sin(z * 2.6) > .8, 1, None)))] if P['fs'] else [(cap((0, n2 - 3.6, 0), (0, n2 - 1.4, 0), 2.2, 2.1), 'dk', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: y > n2 - 1.2, 3, 'el')))]      # 먼 손: 날아가는 로켓 주먹
        p.append(([(cap((0, 0, 0), (0, n2 - 1.2, 0), 1.7, 1.5), 'sh' if not far else 'dk', al(2)), *(fist if far else [(ell((0, n2, 0), (1.8, 1.9, 1.8)), 'dk', al(2))])], e, frame(e, h, fr), n2 + 5))
        a, kn, f, FR = R.leg[k]; kf = R.G @ V(0, 0, 1); q1, q2 = np.linalg.norm(kn - a), np.linalg.norm(f - kn); t = 1 if far else 2
        p.append(([(cap((0, 0, 0), (0, q1, 0), 2.6, 2.1), 'dk', ink((lambda x, y, z: x > -99, t, None), (lambda x, y, z: z < -.8, t - 1, None), (lambda x, y, z: (z > 1.0) & (y > 2), t + 1, None)))], a, frame(a, kn, kf), q1 + 4))
        p.append(([(cap((0, 0, 0), (0, q2, 0), 2.0, 1.8), 'dk', ink((lambda x, y, z: x > -99, t, None), (lambda x, y, z: z < -.7, t - 1, None)))], kn, frame(kn, f, kf), q2 + 3)); p.append(([(cap((0, .4, -.8), (0, .1, 2.4), 1.7, 1.5), 'dk', ink((lambda x, y, z: x > -99, t + 1, None), (lambda x, y, z: y < -.4, 0, None)))], f, FR, 6))
    o, Q = J['S']; jaw = lambda q: np.maximum(np.maximum(np.hypot(q[:, 0], q[:, 1] - 11.4) - 3.7, np.abs(q[:, 2]) - 1.1), -np.maximum(np.abs(q[:, 0]) - 1.25, 10.6 - q[:, 1])) * .85
    w = [(cap((0, -3, 0), (0, 9, 0), .95, 1.05), 'st', ink((lambda x, y, z: x > -99, 1, None), (lambda x, y, z: x > .1, 2, None), (lambda x, y, z: y < -.5, 1, 'dk'))), (jaw, 'st', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: np.hypot(x, y - 11.4) > 2.9, 3, None), (lambda x, y, z: x < -1.6, 1, None)))]
    if lit: w.append((ell((0, 12.6, 0), (1.1, 1.7, 1.2)), 'el', ink((lambda x, y, z: x > -99, 3, None), (lambda x, y, z: y > 13, 4, None))))      # 렌치 아가리에 전기
    p.append((w, o, Q, 18)); return (ground(p) if P.get('gd') else p), R, J
N = len(ORD); L.NOINK |= {tuple(sorted(q)) for q in ((0, 1), (N, N + 1), (N + 2, N + 3), (N + 4, N + 5), (N + 5, N + 6), (N + 6, N + 7), (N + 7, N + 8), (N + 8, N + 9), (0, N + 2), (0, N + 7), (N + 1, N + 10))}
def tip(P): o, Q = joints(P)[1]['S']; return o + Q @ V(0, 12.8, 0)
def render(P): parts, R, J = build(P); return L.down(*L.march(parts))[0]
q = Poser(M, 2.0, {'hl': RL, 'hr': RR, 'st': RS, 'lit': 0, 'fs': 1}); M.base.update({'lit': 0, 'fs': 1})
def frames():
    M.idle(); M.A['idle'] = [{**f, 'pel': (0, -.35 - .35 * sin(i * TAU / 6), 0), 'hl': (RL[0], RL[1] + .4 * sin(i * TAU / 6 - .6), RL[2]), 'hr': (RR[0], RR[1] + .5 * sin(i * TAU / 6 - .9), RR[2])} for i, f in enumerate(M.A['idle'])]
    M.run(lean=.14, arm=0); M.A['run'] = [{**f, 'hl': (-4.8, -.6 + .5 * sin(i * TAU / 4), 2 - 3.2 * cos(i * TAU / 8)), 'hr': (4.4, 0, 3 + 4 * cos(i * TAU / 8)), 'st': (0, -.35, 1)} for i, f in enumerate(M.A['run'])]
    W = dict(F=(-.75, .75, 0)); go = q.go; at = lambda n, w, *h: (w, h)
    over, over2 = q(hl=(-5, 13, -3), st=(0, .7, -.8), hr=(4, 6, 6), lean=-.05, F=(-.5, .4, 0)), q(hl=(-4, 15.5, -4), st=(0, .3, -1), hr=(4, 5, 7), lean=-.18, z=-1.5, y=.4, F=(-.5, .4, 0))
    go('punch', [over, (over2, 1)], [q(hl=(-3, 12, 9), st=(0, .8, .8), hr=(4, 4, 1), lean=.25, z=2, y=-1, **W), q(hl=(-3, 3, 11), st=(0, -.45, 1), hr=(4, 4, -4), lean=.55, z=4, y=-2.6, **W), q(hl=(-3, 2.4, 11), st=(0, -.6, 1), hr=(4, 4, -4), lean=.56, z=4, y=-2.8, **W)])
    up, fw = q(hl=(-5, 10, -5), st=(0, .5, -1), hr=(4, 5, 7), lean=.1, tw=-.3, z=-1), dict(lean=.4, z=3, y=-1.8, **W)
    go('combo', [up], [q(hl=(-3, 7, 11), st=(0, .1, 1), hr=(4, 4, -3), tw=.35, **fw), q(hl=(-5, 3, 1), st=(0, -.4, -1), hr=(3, 7, 9), tw=-.5, **fw), q(hl=(-5, 4, -4), st=(0, -.2, -1), hr=(2, 8, 12), tw=-.6, **fw), q(hl=(-5, 1, -4), st=(0, -.7, -1), hr=(4, 4, 2), lean=.3, y=-2.4, z=2, F=(-.5, .5, 0)), q(hl=(-3, 12, 10), st=(0, 1, .4), hr=(4, 3, -4), lean=.02, y=.8, z=4, up=(1.5, 0), **W), q(hl=(-3, 13, 9), st=(0, 1, .1), hr=(4, 3, -4), lean=-.02, y=.6, z=4, **W)])
    go('rocket', [q(hr=(3.5, 5, 0), hl=(-5, 1, 5), lean=.12, tw=.3), (q(hr=(4, 6, -4), hl=(-4, 6, 8), st=(0, .6, .8), lean=.05, tw=.6, z=-2, y=-1.5, F=(-.6, .5, 0)), 1)], [q(hr=(1.5, 12, 12), hl=(-5, 1, -3), lean=.22, tw=-.35, z=3, y=-2, **W), q(fs=0, hr=(1.5, 11.6, 10), hl=(-5, 1, -3), lean=.1, tw=-.25, z=1, y=-1.8, **W), q(fs=0, hr=(1.5, 11.6, 11.4), hl=(-5, 1, -3), lean=.15, tw=-.3, z=2, y=-1.8, **W)])
    go('zap', [q(hl=(-2.5, 3, 6), hr=(2.5, 3, 7), st=(0, 1, .2), lean=.4, y=-2, head=(.1, 0, 0)), (q(hl=(-2, 2, 6), hr=(2, 2, 7), st=(0, 1, .1), lean=.6, y=-4.4, head=(.2, 0, 0), lit=1, F=(-.4, .4, 0)), 2)], [q(hl=(-6, 13, 4), hr=(6, 13, 4), st=(0, 1, -.1), lean=-.2, y=1.6, up=(1.2, 1), lit=1, head=(-.2, 0, 0)), q(hl=(-7, 14, 2), hr=(7, 13, 3), st=(0, 1, -.35), lean=-.25, y=.6, lit=1, head=(-.25, 0, 0))])
    go('lasers', [q(hl=(-4, 8, 7), st=(0, 1, .3), lean=.1, lit=1), q(hl=(-5, 14, 1), st=(0, 1, -.3), lean=-.08, y=.6, lit=1)], [q(hl=(-3, 9.6, 12), st=(0, .15, 1), hr=(4, 1, -3), lean=.22, z=2, y=-1, lit=1, **W), q(hl=(-3, 9.6, 12.2), st=(0, .02, 1), hr=(4, 1, -3), lean=.22, z=2, y=-1, lit=1, **W)])
    go('spikes', [q(up=(0, 3), F=(-.2, .5, 0), hr=(4, 4, 6), lean=.05, y=.3), q(up=(0, 6), F=(-.2, .5, 0), hr=(4, 7, 6), hl=(-5, 4, 0), lean=-.15, y=.6)], [q(F=(-.4, .6, 0), hr=(4, -1, 4), hl=(-5, 1, 6), st=(0, -.2, 1), lean=.4, y=-2.6), q(F=(-.4, .6, 0), hr=(4, 0, 5), hl=(-5, 1.6, 6), st=(0, -.15, 1), lean=.36, y=-2.2)])
    go('spin', [q(hl=(-4, 7, 6), st=(0, 1, 0), lean=.12, lit=1), (q(hl=(-3, 4, 7), st=(0, 1, 0), hr=(3, 4, 7), lean=.35, y=-3, lit=1, F=(-.5, .5, 0)), 1)], [q(hl=(-2.6, 13.6 + .6 * (i % 2), 5), st=(.35 * cos(i * TAU / 4), 1, .35 * sin(i * TAU / 4)), hr=(4, 9 + i % 2, 6), lean=-.05, y=-.8 + .4 * (i % 2), lit=1, F=(-.55, .55, 0)) for i in range(4)])
    go('drones', [q(hl=(-4, 2, 7), hr=(4, 2, 8), lean=.45, y=-2), (q(hl=(-4, 0, 7), hr=(4, 0, 8), lean=.75, y=-3.6, F=(-.5, .4, 0), head=(-.2, 0, 0)), 1)], [q(hl=(-6, 8, -5), st=(0, .2, -1), hr=(6, 9, -4), lean=.5, y=-1.6, head=(-.5, 0, 0), F=(-.5, .4, 0)), q(hl=(-6, 9, -6), st=(0, .3, -1), hr=(6, 10, -5), lean=.46, y=-1.4, head=(-.5, 0, 0), F=(-.5, .4, 0))])
    go('oil', [q(hr=(4, 2, -3), lean=.25, tw=.3), (q(hr=(5, 3, -8), hl=(-4, 6, 7), st=(0, .5, 1), lean=.4, tw=.5, y=-2.2, F=(-.4, .5, 0)), 1)], [q(hr=(3, 4, 11), hl=(-5, 0, -2), lean=.3, tw=-.25, z=2, y=-1, **W), q(hr=(3, 13, 8.6), hl=(-5, 0, -3), lean=.08, tw=-.35, z=2, y=.3, **W)])
    go('grid', [q(hl=(-3, 11, 6), hr=(1, 10, 6), st=(0, .8, -.6), lean=.0), q(hl=(-2.5, 15, 0), hr=(2, 14, 1), st=(0, .5, -1), lean=-.2, y=1.2, lit=1)], [q(hl=(-2.5, 2, 9), hr=(2, 3, 8), st=(0, -.85, .5), lean=.6, y=-4, z=2, lit=1, F=(-.55, .6, 0)), q(hl=(-2.5, 2.4, 9), hr=(2, 3.4, 8), st=(0, -.85, .5), lean=.56, y=-3.6, z=2, lit=1, F=(-.55, .6, 0))])
    go('press', [q(hr=(3, 11, 6), lean=.0, head=(-.3, 0, 0)), q(hr=(3, 16, 2), hl=(-5, 1, 1), lean=-.15, y=1, head=(-.45, 0, 0))], [q(hr=(3, 2, 7), hl=(-5, 2, 0), lean=.42, y=-2.8, F=(-.5, .45, 0)), q(hr=(3, 1, 7), hl=(-5, 2, 0), lean=.44, y=-3, F=(-.5, .45, 0))])
    go('missiles', [q(lean=.5, y=-2, hl=(-4, 0, 7), st=(0, -.6, .9), hr=(4, -1, 6)), (q(lean=.95, y=-4.4, hl=(-4, 1, 7.5), st=(.2, .9, .5), hr=(4, 1, 6), F=(-.6, .5, 0), head=(-.7, 0, 0)), 1)], [q(lean=.86, y=-3.8, z=-1.4, hl=(-4, 1, 7.5), st=(.2, .9, .5), hr=(4, 1, 6), F=(-.6, .5, 0), head=(-.65, 0, 0)), q(lean=.95, y=-4.4, hl=(-4, 1, 7.5), st=(.2, .9, .5), hr=(4, 1, 6), F=(-.6, .5, 0), head=(-.7, 0, 0))])
    go('magnet', [q(hl=(-4, 11, 2), st=(0, 1, -.4), hr=(4, 11, 3), lean=-.05), (q(hl=(-3, 15, 1), st=(0, 1, .3), hr=(3, 15, 2), lean=-.18, y=1, lit=1, head=(-.4, 0, 0)), 1)], [q(hl=(-4, 6, 9), st=(0, .5, 1), hr=(3, 5, 9), lean=.35, y=-2.2, lit=1, F=(-.5, .5, 0)), q(hl=(-4, 5, 6), st=(0, .6, 1), hr=(3, 4, 5), lean=.12, y=-2, z=-1.6, lit=1, F=(-.4, .6, 0))])
    go('shutter', [q(hl=(-3, 13, 6), hr=(3, 14, 6), st=(0, .5, -1), lean=-.05, y=.4), (q(hl=(-3, 16, 3), hr=(3, 17, 3), st=(0, .4, -1), lean=-.12, y=1.6, up=(.8, .8), head=(-.35, 0, 0)), 1)], [q(hl=(-3, 4, 7), hr=(3, 6, 7), st=(0, .6, 1), lean=.4, y=-4, F=(-.5, .5, 0)), q(hl=(-3, 1.6, 7), hr=(3, 3.4, 7), st=(0, .6, 1), lean=.5, y=-4.8, F=(-.5, .5, 0))])
    go('overload', [q(hl=(-3, 4, 7), hr=(3, 4, 8), st=(0, 1, 0), lean=.45, y=-2.6, lit=1), (q(hl=(-2, 3, 6), hr=(2, 3, 7), st=(0, 1, 0), lean=.7, y=-5, lit=1, head=(.2, 0, 0), F=(-.5, .5, 0)), 2)], [q(hl=(-7, 6 + i % 2, 3), hr=(7, 7 - i % 2, 3), st=(-.3, .5, 1), lean=-.12 - .1 * (i % 2), x=(-.6, .6, -.4, .5)[i], y=-1.4 - .7 * (i % 2), lit=1, head=(-.4 + .1 * (i % 2), 0, 0), F=(-.6, .6, 0)) for i in range(4)])
    M.A['hit'] = [q(hl=(-6, 9, -2), st=(0, .6, -1), hr=(5, 12, 5), lean=-.45, z=-2, y=-.5, head=(-.2, 0, 0), F=(-.4, .7, 0), up=(0, 2)), *[q(hl=(-4, -1.6, 5), hr=(4, 5, 8.6), lean=.6, y=-2.4, head=(.25 + h, 0, 0), ph=i + 1.0) for i, h in enumerate((0, .1, .04))]]
    # 숨 고르기: 렌치를 땅에 짚고 이마를 훔친다 · 비틀거림: 한쪽 무릎을 꿇고 고개가 흔들린다 (2026-12-24)
    M.A['rest'] = [q(hl=(-3.4, 5.4 + .4 * sin(i * TAU / 6), 8), st=(0, -1, .1), hr=(2.6, 12.6 + .7 * sin(i * TAU / 6 + .8), 6), lean=.36 + .05 * sin(i * TAU / 6), y=-2 - .7 * sin(i * TAU / 6), F=(-.35, .5, 0), head=(.1 + .1 * sin(i * TAU / 6 + .5), 0, 0), ph=i) for i in range(6)]
    M.A['dazed'] = [q(hl=(-5, -2.6, 6), st=(0, -.12, 1), hr=(3.4, 1.4, 9), lean=.52 + .05 * sin(i * TAU / 6), y=-6.4, F=(-.8, .4, 0), head=(.2, .3 * sin(i * TAU / 6), .34 * cos(i * TAU / 6)), x=.6 * cos(i * TAU / 6), ph=i) for i in range(6)]
    fl = lambda a, z, y, **k: q(fall=(a, 0, 0, 0, y, z), **k)
    M.A['death'] = [q(hl=(-6, 10, -3), st=(0, .6, -1), hr=(5, 13, 4), lean=-.5, z=-3, head=(-.3, 0, 0), F=(-.4, .7, 0), up=(0, 2)), q(hl=(-4, -2, 4), hr=(4, 4, 7), lean=.5, y=-4, F=(-.4, .5, 0), head=(.3, 0, 0)), q(hl=(-4, -3, 6), hr=(4, 2, 9), lean=.8, y=-7, F=(-.75, .3, 0), head=(.3, 0, 0)), fl(1.0, -7, 2.5, hl=(-5, 9, 7), hr=(5, 12, 6), st=(0, .9, .4), lean=.2, F=(-.3, .2, 0)), fl(1.5, -13, 3.6, hl=(-5, 14, 2), hr=(5, 15, 2), st=(0, 1, .0), lean=.05, F=(-.2, .2, 0), head=(-.1, 0, 0)), fl(1.5, -13, 3.4, hl=(-5, 13, 2), hr=(5, 15, 2), st=(0, 1, .0), lean=.05, F=(-.2, .2, 0), head=(0, 0, 0))]
    return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'factory3', 'u_factory3', tip=tip)
