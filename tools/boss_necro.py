"""50층 사령술사 동작 (engraveKing · u_necro3): 깊은 두건 · 찢긴 보라 망토 · 해골 지팡이 · 얼굴 없는 어둠 속 청록 눈   python3 tools/boss_necro.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(96, 86, 46, 73, {
    'ro': ['#120e1e', '#211a34', '#33284c', '#4a3a68', '#6e5a8c'], 'cp': ['#2a1a40', '#42285e', '#5e3c80', '#80589e', '#a882bc'], 'bn': ['#4a4050', '#8c8088', '#c4b8b4', '#ece2d4', '#fffaf0'],
    'gh': ['#0e5c5c', '#1c9c90', '#4ee0c4', '#b0fff0', '#ffffff'], 'wd': ['#14101a', '#241c2c', '#3a2e42', '#54445a', '#786480'],
}, outline=(10, 7, 18), yaw=.66, pitch=.15, rim=('ro', 'cp', 'bn'), z=.72)
D = dict(hip=21.0, hw=3.4, sh=(8.6, 14.0), neck=15.5, arm=(8.6, 8.6), leg=(9.5, 9.5), ank=1.6)
M = Moves(D, {'st': (0, 1, 0), 'cp': (0, 0, -7)}, lean=.12, L=(-1.2, .5, .5), R=(1.7, .75, .55), F=(-.15, .2, 0), step=.35)
def build(P):
    R = Rig(D, P); p = []; ph = P['ph']; g = P['lit']; cp = V(*P['cp'])
    mv = ((P['fl'][2] + P['fr'][2]) * .3, (P['fl'][0] + P['fr'][0]) * .5)
    lowG = R.G @ ry(P['twist'] * .45); hem = max(4, R.pel[1] + 1.5)
    p.append(([(skirt(hem, 4.6, 9.6, (mv[1], mv[0]), ph, 7, 3.2), 'ro', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 7 + ph) > .55, 1, None), (lambda x, y, z: near(x + .5, 0, 1.7 + np.abs(y) * .05) & (z > 0), 3, 'cp'), (lambda x, y, z: near(x + .5, 0, .8) & (z > 0), 2, 'cp'), (lambda x, y, z: near(np.abs(x + .5), 1.9 + np.abs(y) * .05, .35) & (z > 0), 2, 'bn')))], R.T((0, 1.5, 0)), lowG, 34))
    p.append(([(ell((0, 9.0, 0), (6.8, 8.0, 5.2)), 'ro', ink((lambda x, y, z: (z > 0) & near(np.abs(x), 1.9, .4), 2, 'bn'), (lambda x, y, z: (z > 0) & (np.abs(x) < 1.6), 2, 'cp'))), (tor((0, 1.4, 0), 4.6, 1.3), 'bn', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 6) > .1, 1, None)))], R.T((0, 0, 0)), R.B, 20))
    # 어깨: 갈비뼈 같은 뼈 견갑
    for sx in (-1, 1): p.append(([(ell((0, 0, 0), (4.4, 3.0, 4.4)), 'bn', ink((lambda x, y, z: near(np.sin(x * 1.6), 1, .25), 1, None))), (lock([(sx * 2, 1.0, 0), (sx * 4.6, 3.4, -.5), (sx * 5.2, 6.6, -1)], 1.5, .3), 'bn'), (lock([(sx * 1, 1.6, -2), (sx * 2.6, 4.6, -3), (sx * 2.6, 7.4, -4)], 1.3, .3), 'bn')], R.T((sx * 7.8, 14.6, 0)), R.B, 13))
    # 두건
    p.append(([(ell((0, 5.4, -.4), (6.8, 7.6, 7.2)), 'cp', ink((lambda x, y, z: (z > 1.6) & (np.hypot(x / 4.6, (y - 3.6) / 5.2) < 1), 0, 'ro'), (lambda x, y, z: (z > 1.6) & near(np.hypot(x / 4.6, (y - 3.6) / 5.2), 1.1, .12), 4, None), (lambda x, y, z: near(x, 0, .4) & (z < 1), 1, None))), (lock([(0, 11, -3), (0, 12.6, -6.5), (0, 11.4, -10)], 3.6, .8), 'cp')], R.neck, R.HR, 19))
    # 망토
    rows = []; w = 1 + abs(cp[1]) * .02
    for j in range(6):
        t = j / 5; row = []
        for i in range(8):
            u = i / 7 * 2 - 1; y = 14.5 - 30 * t + cp[1] * t * t * 1.5; z = -3.6 - 3 * t + cp[2] * t ** 1.4 * 1.2 + sin(ph + t * 4 + u * 2.6) * 1.8 * t; row.append(V(u * (7 + 7.5 * t * w) + cp[0] * t * t, y + ((4.6 if i % 2 else -2.6) if j == 5 else 0), z))
        rows.append(row)
    p.append(([(cloth(rows, .7), 'cp', ink((lambda x, y, z: np.sin(x * .9 + y * .1) > .5, 1, None), (lambda x, y, z: (np.sin(x * .9 + y * .1) < -.8), 3, None), (lambda x, y, z: (np.hypot(x - 5, y + 6) < 1.5) | (np.hypot(x + 6, y + 1) < 1.2), 0, None)))], R.T((0, 0, 0)), R.G @ ry(P['twist'] * .8) @ rx(P['lean'] * .5), 56))
    for k, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k]; fr = R.front
        p.append(([(cap((0, 0, 0), (0, 8.6, 0), 2.7, 2.6), 'ro')], s, frame(s, e, fr), 13)); F = frame(e, h, fr)
        p.append(([(lambda q: np.maximum((np.hypot(q[:, 0], q[:, 2] + np.clip(q[:, 1], 0, 8) * .28) - (2.3 + np.clip(q[:, 1], 0, 7) * .42)) * .8, np.maximum(-q[:, 1] - 1, q[:, 1] - 6.8 + np.sin(np.arctan2(q[:, 0], q[:, 2]) * 4) * .8)), 'cp', ink((lambda x, y, z: y > 5.6, 4, None), (lambda x, y, z: np.sin(x * 1.5) > .5, 1, None)))], e, F, 13))
        p.append(([(many_([cap((0, -2, 0), (0, .6, 0), 1.3, 1.5)] + [lock([(d * .8, 1, .6), (d * 1.5, 3.4, 1.0), (d * 1.5, 5.0, 2.8)], .9, .4) for d in (-1.2, 0, 1.2)]), 'bn' if not g or (sx > 0) else 'gh', ink((lambda x, y, z: x > -99, 3, None)))], h, F, 9))
    # 지팡이: 뼈를 감은 긴 자루 · 뿔 달린 해골 · 품은 혼불
    if P.get('staff', 1):
        G = R.arm['r'][2]; d = R.B @ V(*P['st']); S_ = frame((0, 0, 0), d, R.front); g2 = 1 if g else 0
        p.append(([(cap((0, -20, 0), (0, 17, 0), .95, 1.05), 'wd', ink((lambda x, y, z: np.sin(y * 1.3) > .8, 3, None))), (ell((0, 20.4, .4), (3.9, 3.7, 3.9)), 'bn', ink((lambda x, y, z: (z > 1) & (np.hypot(np.abs(x) - 1.6, y - 20.2) < 1.15), 1 + g2, 'gh'), (lambda x, y, z: (z > 1) & (np.abs(x) < .5) & (y < 19) & (y > 18), 0, None))), (box((0, 17.2, 1.4), (2.2, 1.0, 1.9), .4), 'bn', ink((lambda x, y, z: np.sin(x * 3.2) > .4, 0, None))),
                   *[(lock([(q * 3, 22, 0), (q * 6.4, 23.4, 0), (q * 6.8, 27.4, .6), (q * 4.4, 30, 1)], 1.5, .3), 'wd', ink((lambda x, y, z: x > -99, 3, None))) for q in (-1, 1)], (gem((0, 28.0 + sin(ph) * .6, .4), 2.0 + g2 * .8, 3.6 + g2 * 1.4, 2.4), 'gh', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: np.hypot(x, y - 27.4) < 1.3, 4, None)))], G, S_, 36))
    return p, R
def many_(S): return lambda p: np.min(np.stack([s(p) for s in S], 1), 1)
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if (f @ L.VIEW[2]) > .1 and P['eye']:
        c = ('#ffffff', '#5cf0d4') if P['eye'] == 2 else ('#8cfce4', '#22a898')
        for sx in (-1, 1): stamp(img, part, {4}, R.H((sx * 1.9, 4.2, 6.4)), [(0, 0, c[0]), (sx, -1, c[1]), (-sx, 0, c[0] if P['eye'] == 2 else c[1])] + ([(sx * 2, -2, c[1])] if P['eye'] == 2 else []))
    return img
def tip(P):      # 지팡이 끝 혼불 자리
    R = build(P)[1]; G = R.arm['r'][2]; return G + frame((0, 0, 0), R.B @ V(*P['st']), R.front) @ V(0, 28, .4)
def frames():
    M.idle(cp=(0, 0, -8)); M.run(lean=.2, cp=(0, 4, -13), arm=.15); up = dict(st=(0, 1, -.1), lit=1, cp=(0, 4, -8)); f_ = dict(st=(0, .75, .8), lit=1, cp=(0, 9, -13)); hz = dict(st=(-.2, .3, 1), lit=1, cp=(0, 8, -14))
    K = dict(w=up, k=f_)
    M.kneel('raise', -1, w=up, k=dict(st=(0, 1, .2), lit=1, cp=(0, 9, -9))); M.point('archers', -1, w=up, k=dict(st=(.2, 1, 0), lit=1, cp=(0, 6, -13))); M.roar('giant', w=up, k=dict(st=(.4, 1, 0), lit=1, cp=(0, 15, -12))); M.push('wraith', w=dict(st=(0, 1, -.3), lit=1), k=hz)
    M.sweep('swipe', 1, y=.6, w=dict(st=(.5, .7, -.6), cp=(4, 2, -8)), k=dict(st=(-.2, .25, 1), cp=(-6, 7, -13))); M.sky('wisp', -1, w=up, k=dict(st=(0, 1, 0), lit=1, cp=(0, 9, -11))); M.point('lance', 1, w=dict(st=(.1, .8, -.6), lit=1, cp=(0, 2, -8)), k=dict(st=(0, .12, 1), lit=1, cp=(0, 8, -15)))
    M.smash1('curse', 1, w=dict(st=(0, 1, -.2), lit=1, cp=(0, 4, -8)), k=dict(st=(0, 1, .1), lit=1, cp=(0, 11, -11))); M.sky('boom', 0, w=up, k=f_); M.point('chain', -1, y=.8, w=up, k=dict(st=(.3, 1, -.1), lit=1, cp=(0, 8, -12))); M.spin('ring', w=up, k=dict(st=(.6, .6, 0), lit=1, cp=(-6, 10, -10)))
    M.smash('hands', w=up, k=dict(st=(0, .9, .3), lit=1, cp=(0, 12, -10))); M.go('sac', [M.p(lean=-.1, L=(-1.6, 1.1, .3), R=(1.7, .9, .5), st=(.2, 1, 0)), M.p(pel=(0, .5, -1), lean=-.25, head=(-.3, 0, 0), eye=2, L=(-1.9, 1.5, .25), R=(1.8, 1.2, .35), st=(.35, 1, 0), cp=(0, 3, -8))],
        [M.p(pel=(0, -3, 0), lean=.45, head=(.3, 0, 0), eye=2, L=(-.1, .75, .6), R=(.9, .7, .6), st=(-.25, 1, .1), cp=(0, -2, -4)), M.p(pel=(0, -3.4, 0), lean=.5, head=(.35, 0, 0), eye=2, L=(0, .8, .55), R=(.8, .7, .6), st=(-.25, 1, .1), cp=(0, -2, -3)), M.p(pel=(0, .5, 0), lean=-.1, head=(-.25, 0, 0), eye=2, L=(-1.0, .9, .4), R=(1.5, .8, .5), st=(.1, 1, 0), cp=(0, 8, -9))], w=dict(lit=1), k=dict(lit=1)); M.push('cage', w=up, k=dict(st=(.2, 1, .2), lit=1, cp=(0, 10, -13))); M.sky('march', 1, w=up, k=hz)
    M.hit(st=(.4, 1, .2)); M.death(pel=-14, lie=1.3, st=(.6, .3, .8), cp=(0, 2, -3))
    for q in M.A['death'][1:]: q['st'] = (.45, 1, -.12)
    return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'necro3', 'u_necro3', tip=tip)
