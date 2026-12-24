"""45층 시체골렘 동작 (wraithLord · u_corpseGolem3): 플래시 골렘 — 여러 시체를 꿰맨 거구 · 짝짝이 팔 · 드러난 갈비 · 어깨 사이에 파묻힌 작은 머리
  살은 근육 여럿을 한 덩이로 녹여 붙이고(flesh), 조각의 임자가 바뀌는 자리마다 실밥이 지나간다.   python3 tools/boss_corpse.py [보기.png [줄,줄 [배]]]"""
from boss_moves import *
setup(168, 136, 84, 112, {
    'fl': ['#38283f', '#66496a', '#957690', '#bf9fae', '#e0c8ca'], 'ol': ['#2c2f34', '#50565a', '#7c8478', '#a8ab96', '#cfccb4'], 'rw': ['#3c1420', '#6c2430', '#9c3f42', '#c46a5c', '#e29a80'],
    'bn': ['#40343c', '#85746e', '#c2b09c', '#e8dcc2', '#fffaea'], 'cl': ['#1a1620', '#2c2530', '#443844', '#60505a', '#80706e'], 'ir': ['#1a1a22', '#34343f', '#585a68', '#8a8c98', '#c0c4cc'], 'th': ['#1c1018', '#1c1018', '#cdb894', '#cdb894', '#ffffff'],
}, outline=(18, 11, 20), yaw=.62, pitch=.14, rim=('fl', 'ol', 'bn', 'ir', 'rw'))
D = dict(hip=22.0, hw=6.0, sh=(15.0, 19.0), neck=20.0, arm=(13.0, 13.5), leg=(11.4, 10.6), ank=2.6)
M = Moves(D, {'cl': (1, 1)}, lean=.3, L=(-1.38, -.28, .22), R=(1.32, -.02, .34), F=(-.3, .35, 1), heavy=1.4)
def build(P):
    R = Rig(D, P); R.HR = R.B @ ry(-.30) @ euler(P['head']); p = []; ph = P['ph']; br = sin(ph) * .4
    # 몸통: 승모 혹 · 가슴 둘 · 배 · 옆구리
    T = [(ell((-6.0, 14.2, 3.2), (8.6, 6.2, 6.8)), 'fl', 0), (ell((6.4, 13.6, 3.4), (7.8, 6.0, 6.4)), 'ol', 1), (ell((-5, 20.0, -4.4), (11.6, 7.6, 8.0)), 'fl', 0), (ell((8, 18.6, -3.8), (8.6, 6.4, 7.0)), 'fl', 2),
         (ell((1.2, 4.6, 2.6), (10.0 + br, 7.8, 8.4)), 'fl', 3), (ell((-9, 7.6, -.6), (5.0, 7.4, 6.4)), 'rw', 4), (ell((9, 6.6, -.6), (4.6, 7.4, 6.2)), 'ol', 1), (ell((0, 8, -4), (10.4, 11, 6.4)), 'fl', 0)]
    hol = P.get('hol'); cx_, kx, r_ = (1.0, .74, 7.4) if hol else (7.0, .62, 3.9); hy = lambda x, y: np.hypot((x + cx_) * kx, (y - 7.2) * .80); rib = lambda x, y, z: (z > 1) & (hy(x, y) < r_)   # hol: 살이 다 빠져나가 갈비만 남은 가슴
    ex = ((rib, 0, 'rw'), (lambda x, y, z: rib(x, y, z) & (np.sin((y + np.abs(x + cx_) * .35) * (1.55 if hol else 2.0)) > (.35 if hol else .05)), 3, 'bn'), (lambda x, y, z: (z > 1) & (hy(x, y) >= r_) & (hy(x, y) < r_ + .7), 1, 'rw'),
          *(() if hol else ((lambda x, y, z: (z > 4) & near(x - 4.6, np.sin(y) * .3, .42) & (y > .4) & (y < 7.6), 0, 'th'), (lambda x, y, z: (z > 4) & (np.abs(x - 4.6) < 1.7) & (np.sin(y * 2.3) > .55) & (y > .4) & (y < 7.8), 3, 'ir'))),
          (lambda x, y, z: (z > 5) & (np.hypot(x - 1.2, (y - 2.6) * 1.3) < .8), 0, None))
    p.append(([flesh(T, 2.6, ex)], R.T((0, 0, 0)), R.B, 34))
    for x, y, h, a in ((-8.5, 24.5, 8.5, .55), (-3.0, 26.4, 7.0, .16), (-13.0, 20.5, 6.5, .95), (3.6, 24.0, 5.0, -.2)): p.append(([(lock([(0, -2, 0), (0, h * .5, -.5), (h * .16, h, -h * .35)], 2.1, .35), 'bn', ink((lambda x, y, z: y < 1.2, 1, 'rw'), (lambda x, y, z, h=h: (y > 1.2) & (x > .3), 1, None)))], R.T((x, y, -6)), R.B @ rz(a) @ rx(-.45), 12))
    # 허리: 밧줄 · 찢긴 천
    p.append(([(tor((0, 0, 0), 8.4, 1.35), 'ir', ink((lambda x, y, z: np.sin(np.arctan2(x, z) * 11) > .3, 1, None)))], R.T((0, -.6, 1.4)), R.B @ rx(.05), 13))
    for i, (x, w, h) in enumerate(((-4.6, 3.4, 8), (.8, 3.6, 11.5), (6.0, 3.0, 7))):
        s_ = sin(ph + i) * .12; f = lambda q, w=w, h=h: np.maximum(np.maximum(np.abs(q[:, 0]) - w * (1 + q[:, 1] * .02), np.abs(q[:, 2] - np.sin(q[:, 0] * 1.3) * .5) - .8), np.maximum(q[:, 1] - .6, -q[:, 1] - h + np.abs(np.sin(q[:, 0] * 1.7 + i)) * 2.6)) * .75
        p.append(([(f, 'cl', ink((lambda x, y, z: np.sin(x * 1.5 + 1) > .7, 1, None), (lambda x, y, z, h=h: near(y, -h * .55 - x * .3, .4), 1, None)))], R.T((x, -.6, 7.4 - abs(x) * .28)), R.G @ ry(P['twist'] * .7 + x * .06) @ rx(-.08 + s_), h + 3))
    # 머리: 어깨 사이에 파묻힌 작은 머리 · 벗겨진 두개골 · 덜렁이는 턱
    HP = R.T((1.0, 18.4, 9.4)); jaw = 2.6 if P['mouth'] else 0; k = 1.12
    Hd = [(ell((0, 7.0 * k, -.6), (5.6 * k, 5.2 * k, 5.8 * k)), 'fl', 0), (ell((-2.9 * k, 5.1 * k, 3.5 * k), (2.9 * k, 1.7 * k, 2.2 * k)), 'fl', 0), (ell((2.9 * k, 5.1 * k, 3.5 * k), (2.9 * k, 1.7 * k, 2.2 * k)), 'ol', 1), (ell((0, 2.0 * k, 3.0 * k), (3.7 * k, 2.4 * k, 3.0 * k)), 'fl', 0), (ell((3.4 * k, 2.6 * k, 1.4), (2.4 * k, 2.6 * k, 3 * k)), 'ol', 1)]
    sk = lambda x, y, z: (np.hypot(x + 2.2, y - 11.0) < 3.0 + np.sin(np.arctan2(y - 11, x + 2.2) * 5) * .6) & (y > 7.6)
    p.append(([flesh(Hd, 1.4, ((sk, 3, 'bn'), (lambda x, y, z: sk(x, y, z) & near(x + 2.4 + np.sin(y * 2) * .6, 0, .35), 1, 'bn'), (lambda x, y, z: (z > 2) & (np.hypot(np.abs(x) - 2.7, (y - 3.9) * 1.05) < 2.0), 0, 'th'), (lambda x, y, z: (z > 4) & (np.abs(x) < .9) & near(y, 2.0, .9), 0, 'th'), (lambda x, y, z: (z > 3) & (y < .7) & (np.abs(x) < 3.4), 3, 'bn'), (lambda x, y, z: (z > 3) & (y < .7) & (np.abs(x) < 3.4) & (np.sin(x * 2.9) > .5), 0, 'th')))], HP, R.HR, 16))
    if jaw: p.append(([(ell((0, .2, 2.6), (3.2, 2.4 + jaw * .4, 3.0)), 'rw', ink((lambda x, y, z: x > -99, 0, None)))], HP, R.HR, 9))
    p.append(([(box((0, -1.6 - jaw, 3.4), (4.3, 1.9, 3.5), 1.1, .2), 'fl', ink((lambda x, y, z: (y > -1.1 - jaw) & (z > 4.4), 3, 'bn'), (lambda x, y, z: (y > -1.1 - jaw) & (z > 4.4) & (np.sin(x * 2.9 + 1) > .5), 0, 'th'), (lambda x, y, z: near(np.abs(x), 3.5, .5) & (np.sin(y * 3) > 0), 0, 'th')))], HP, R.HR @ rx(jaw * .1), 12))
    p.append(([(cap((-7.2, 0, 0), (7.2, 0, 0), 1.25), 'ir', ink((lambda x, y, z: np.abs(x) > 6.4, 4, None)))], HP + R.HR @ V(0, 1.2, -1.4), R.HR, 9))   # 목을 꿰뚫은 쇠못
    for k_, sx in (('l', -1), ('r', 1)):
        s, e, h = R.arm[k_]; fr = R.front; W = lambda f, o, Q: loc(f, o, Q); lf = sx < 0; g = 1.0 if lf else .78; cu = P['cl'][0 if lf else 1]
        Fu, Ff = frame(s, e, fr), frame(e, h, fr); m1, m2, m3 = ('fl', 'rw', 'fl') if lf else ('ol', 'ol', 'fl')
        A_ = [(W(rock((sx * .8, .6, -1.8), (7.4 * g, 6.8 * g, 6.0 * g), .74, 11), s, R.B), m1, 0), (W(rock((sx * .2, -.6, 3.6 * g), (6.2 * g, 6.4 * g, 4.4 * g), .74, 12), s, R.B), m1 if lf else 'ol', 5 if lf else 0), (W(cap((0, 2, 0), (0, 11, 0), 4.9 * g, 4.3 * g), s, Fu), m1, 0), (W(ell((0, 6.6, 2.0 * g), (4.3 * g, 5.6, 4.2 * g)), s, Fu), m2, 1),
              (W(cap((0, -.4, 0), (0, 3.4, 0), 4.5 * g, 5.6 * g), e, Ff), m3 if lf else 'fl', 2), (W(ell((0, 5.6, 0), (6.5 * g, 6.6, 6.0 * g)), e, Ff), m3, 2), (W(ell((sx * 1.2, 4.4, 2.0), (4.4 * g, 5.4, 4.6 * g)), e, Ff), m3, 2), (W(cap((0, 9, 0), (0, 12.6, 0), 4.6 * g, 4.6 * g), e, Ff), m3, 2)]
        if lf and P.get('cut'):   # 늘어나 뻗어 나간 팔: 팔꿈치까지만 그리고 나머지는 render/corpsefx.js 가 손까지 잇는다
            ed = Fu @ V(0, 1, 0); A_ = A_[:4] + [((lambda q, e=e, ed=ed: cap(tuple(e - ed * 3), tuple(e + ed * 2.4), 5.0, 4.4)(q)), 'rw', 2)]; p.append(([flesh([(lambda q, f=f, e=e: f(q + e), a, b) for f, a, b in A_], 1.0, wd=2.2, sm_=.55)], e, I3, 34)); continue
        hs = 1.35 if lf else 1.0; hm = 'ol' if lf else 'fl'; H0 = h + Ff @ V(0, 1.6, 0); hd = [(W(ell((0, 2.4 * hs, 0), (4.7 * hs, 3.8 * hs, 2.7 * hs)), H0, Ff), hm, 9)]
        for i in range(4):   # 손가락: 굽힘 cu (0 편 손 · 1 주먹)
            x = (i - 1.5) * 2.85 * hs; a1 = V(x, 4.6 * hs, -1.2 * hs); a2 = a1 + V(x * .16 * (1 - cu), (3.7 - 1.5 * cu) * hs, (.6 + 2.6 * cu) * hs); a3 = a2 + V(x * .1 * (1 - cu), (3.2 - 5.4 * cu) * hs, (1.0 + 1.8 * cu) * hs); hd.append((W(lock([a1, a2, a3], 1.7 * hs, 1.45 * hs), H0, Ff), hm, 9))
        hd.append((W(lock([V(-sx * 3.6 * hs, 1.6 * hs, 1.4), V(-sx * (5.4 - 1.4 * cu) * hs, 4.4 * hs, 2.8 * hs), V(-sx * (5.0 - 4.0 * cu) * hs, 6.4 * hs, (3.4 + 1.2 * cu) * hs)], 1.8 * hs, 1.3 * hs), H0, Ff), hm, 9))
        p.append(([flesh([(lambda q, f=f, e=e: f(q + e), a, b) for f, a, b in A_ + hd], 1.0, wd=2.2, sm_=.55)], e, I3, 34))
        if not lf:
            p.append(([(cap((0, 9.0, 0), (0, 12.4, 0), 4.7, 4.7), 'ir', ink((lambda x, y, z: near(y, 10.7, .5), 0, None), (lambda x, y, z: near(np.sin(np.arctan2(x, z) * 4), 1, .12), 4, None)))], e, Ff, 18))
            c0 = e + Ff @ V(0, 10.8, 0) + V(0, -4.6, 0)
            for i in range(4): p.append(([(lambda q: L2(np.maximum(np.abs(q[:, 1]) - 1.1, 0) * 0 + L2(q[:, 0], np.maximum(np.abs(q[:, 1]) - 1.0, 0)) - 1.25, q[:, 2]) - .62, 'ir')], c0 + V(sin(ph + i * .5) * .5 * i, -i * 3.0, 0), ry(pi / 2 * (i % 2) + .5), 4))
    for k_, sx in (('l', -1), ('r', 1)):
        a, kn, f, FR = R.leg[k_]; kf = R.G @ ry(P['twist'] * .5) @ V(0, 0, 1); Q1, Q2 = frame(a, kn, kf), frame(kn, f, kf); lk = np.linalg.norm(kn - a); ls = np.linalg.norm(f - kn); m = 'ol' if sx < 0 else 'fl'
        G_ = [(loc(cap((0, 0, 0), (0, lk, 0), 6.0, 4.4), a, Q1), 'cl', 0), (loc(ell((0, lk * .4, 1.6), (4.9, 6.0, 4.8)), a, Q1), 'cl', 0), (loc(cap((0, 1.4, 0), (0, ls, 0), 4.0, 3.5), kn, Q2), m, 1), (loc(ell((0, 4.2, -1.2), (4.2, 4.6, 4.2)), kn, Q2), m, 1), (loc(ell((0, -.4, 1.6), (3.9, 3.4, 3.2)), kn, Q2), 'cl', 0)]
        G_ += [(loc(ell((0, .2, 1.8), (4.0, 2.7, 5.2)), f, FR), m, 9)] + [(loc(ell(((i - 1) * 2.5, -.7, 6.2), (1.5, 1.6, 2.0)), f, FR), m, 9) for i in range(3)]
        p.append(([flesh([(lambda q, f_=f_, kn=kn: f_(q + kn), b, c) for f_, b, c in G_], 1.4, wd=1.6, sm_=.5, nost=('cl',))], kn, I3, 26))
    it = P.get('item')
    if it: r = it['r']; p.append(([flesh([(ell((-r * .5, 0, 0), (r * .9, r * .8, r * .8)), 'ol', 0), (ell((r * .6, .5, 0), (r * .8, r * .7, r * .75)), 'rw', 1), (cap((r * .9, 0, 0), (r * 1.7, -r * .5, 1), 1.8, 1.4), 'fl', 2)], 1.6)], R.T(it['at']), R.B @ rz(it.get('o', 0)), r * 2 + 3))
    return p, R
def render(P):
    parts, R = build(P); img, part = L.down(*L.march(parts)); f = R.HR @ V(0, 0, 1)
    if (f @ L.VIEW[2]) > .05 and P['eye']:
        HP = R.T((1.0, 18.4, 9.4)); c = ('#fff2a0', '#ffb030') if P['eye'] == 2 else ('#ffd860', '#e07a24')
        stamp(img, part, {9}, HP + R.HR @ V(-2.9, 4.3, 6.4), [(0, 0, c[0]), (1, 0, c[1]), (0, 1, c[1])] + ([(1, 1, c[1])] if P['eye'] == 2 else [])); stamp(img, part, {9}, HP + R.HR @ V(3.0, 4.3, 6.4), [(0, 0, c[0]), (0, 1, c[1])] if P['eye'] == 2 else [(0, 0, c[1])])
    return img
def tip(P):     # 번쩍이는 자리 · 이펙트가 나는 자리: 늘어난 팔의 팔꿈치 · 두 손 사이 · 입 · 아니면 앞장선 손
    R = Rig(D, P); R.HR = R.B @ ry(-.30) @ euler(P['head'])
    if P.get('cut'): s, e, h = R.arm['l']; return e + (e - s) / max(1e-6, np.linalg.norm(e - s)) * 3
    if P.get('tp') == 'mid': return (R.arm['l'][2] + R.arm['r'][2]) / 2 + V(0, 5, 0)
    if P.get('tp') == 'mouth': return R.T((1.0, 18.4, 9.4)) + R.HR @ V(0, .4, 7)
    return lead(R)
def frames():
    M.idle(); M.run(lean=.12, arm=.4); it = lambda y, r=6.5, **k: dict(item=dict(at=(0, y, 4), r=r, **k))
    M.jab('hook', -1); M.upper('upper', 1); M.smash('slam'); M.hurl('toss', w2=it(40)); M.breath('breath'); M.point('grab', -1, y=.75); M.roar('adds')
    for q in M.A['breath']: q['tp'] = 'mouth'
    M.go('eat', [M.p(pel=(0, -2, 2), lean=.55, mouth=1, L=(-.7, .5, .9), R=(.7, .5, .9)), M.p(pel=(0, -3, 3), lean=.6, head=(-.3, 0, 0), eye=2, mouth=1, L=(-.5, .6, 1.0), R=(.5, .6, 1.0))], [M.p(lean=.35, head=(.2, 0, 0), eye=2, mouth=1, L=(-.35, 1.0, .5), R=(.35, 1.0, .5)), M.p(lean=.4, head=(.35, .15, 0), eye=2, L=(-.3, 1.05, .45), R=(.35, 1.0, .5)), M.p(lean=.35, head=(.1, -.15, 0), eye=2, mouth=1, L=(-.35, 1.0, .5), R=(.3, 1.05, .45))])
    M.stomp('stomp')
    # 와락: 두 팔을 활짝 벌렸다 → 껴안으려고 팔을 뻗은 채 달려든다 (3~8 되풀이) → 끌어안는다
    W = lambda **k: M.p(**{**dict(eye=2, mouth=1, cl=(0, 0), F=(-.42, .45, 3)), **k}); rn = [{**q, 'ph': i * 1.3} for i, q in enumerate(walk(M.p(pel=(0, -3.5, 4), lean=.78, head=(-.6, 0, 0), eye=2, mouth=1, cl=(.1, .1), L=(-1.5, .8, .72), R=(1.5, .85, .72)), 6, M.ll * M.step * 1.35, M.ll * .4, 1.4 * M.U, 0, sway=.1))]
    M.add('rush', [M.p(pel=(0, -3, -1), lean=.4, L=(-1.3, .5, .2), R=(1.3, .5, .2)), W(pel=(0, -4.5, -3), lean=.3, head=(-.35, 0, 0), L=(-1.9, .95, -.25), R=(1.9, 1.0, -.25)), W(pel=(0, -5.5, -4), lean=.36, head=(-.4, 0, 0), L=(-1.95, 1.05, -.35), R=(1.95, 1.1, -.35), ph=1), *rn, M.p(pel=(0, -4, 4), lean=.75, head=(-.4, 0, 0), eye=2, L=(-.2, .62, .95), R=(.25, .7, .95)), M.p()], 3)
    # 붙잡아 치켜들었다 → 메친다 (0 움켜쥠 · 1 끌어올림 · 2 3 머리 위 · 4 5 메침 · 6)
    T = lambda **k: M.p(**{**dict(eye=2, tp='mid', cl=(.9, .9)), **k}); up = lambda a, **k: T(pel=(0, .6, -1.5), lean=-.26, head=(-.5, 0, .05 * a), mouth=1, L=(-.6, 2.0, -.02), R=(.6, 2.0, -.02), F=(-.35, .35, 2), roll=.05 * a, ph=a, **k)
    M.A['lift'] = [T(pel=(0, -3.5, 3), lean=.55, head=(-.35, 0, 0), L=(-.4, .5, 1.0), R=(.4, .5, 1.0)), T(pel=(0, -1, 0), lean=.08, L=(-.6, 1.35, .75), R=(.6, 1.35, .75)), up(-1), up(1), T(pel=(0, -6.5, 4), lean=.95, head=(-.6, 0, 0), F=(-.5, .4, 2), L=(-.5, .12, .95), R=(.5, .12, .95)), T(pel=(0, -6, 4), lean=.9, head=(-.55, 0, 0), F=(-.5, .4, 2), L=(-.55, .12, .93), R=(.55, .12, .93)), T(lean=.45, L=(-1.0, .1, .5), R=(1.0, .1, .5))]; M.beat['lift'] = 1
    # 뻗은 왼팔 (0 쏜 순간 · 1 버팀 · 2~5 오른손으로 제 왼팔을 붙들고 잡아당긴다)
    C = lambda **k: M.p(**{**dict(cut=1, eye=2, F=(.6, -.55, 0)), **k}); q_ = lambda i: C(pel=(0, -5 + .8 * sin(i * pi / 2), -2 - 2.4 * abs(sin(i * pi / 4))), twist=.42, lean=.12 - .34 * abs(sin(i * pi / 4)), head=(-.2 + .2 * (i % 2), -.4, .1 * (-1) ** i), mouth=1, F=(.75, -.4, 1), L=(-.35, .84, 1.0), R=(.1, .74, .86), ph=i * 1.4)
    M.A['reach'] = [C(pel=(0, -3, 6), twist=.8, lean=.44, head=(-.3, -.6, 0), L=(-.2, .85, 1.0), R=(1.3, .5, -.35)), C(pel=(0, -3.4, 5), twist=.72, lean=.38, head=(-.3, -.5, 0), L=(-.25, .85, 1.0), R=(1.3, .5, -.25)), *[q_(i) for i in range(4)]]; M.beat['reach'] = 0
    c = lambda i, e=0: M.p(pel=(0, -7 + .6 * (i % 2), 0), lean=1.0 - .12 * i, head=(.4 - .3 * i, 0, 0), roll=.07 * (-1) ** i, eye=e, F=(-.15, .2, 1), L=(-.7 - .15 * i, .3 + .1 * i, .6), R=(.7 + .15 * i, .3 + .1 * i, .6), ph=i)   # 웅크려 부르르 떨다 → 온몸을 젖혀 터뜨린다
    b = lambda i: M.p(pel=(0, 1 - .8 * i, 0), lean=-.6 + .1 * i, head=(-.7, .15 * (-1) ** i, 0), eye=2, mouth=1, hol=1, cl=(.2, .2), F=(-.35, .35, 4), L=(-1.7, .1 - .1 * i, -.35), R=(1.7, .1 - .1 * i, -.35), ph=i)
    M.A['burst'] = seq(c(0), c(1), c(2, 2), c(3, 2), b(0), b(1), b(2)); M.beat['burst'] = 7
    # 살이 다 빠져 무릎 꿇고 늘어졌다 (되풀이)
    M.A['hollow'] = [M.p(pel=(0, -8.6 - .5 * sin(t), 1), lean=-.02 + .05 * sin(t), roll=.05 * cos(t), head=(.42 + .08 * sin(t), .1, .14 * cos(t)), eye=0, mouth=1, hol=1, cl=(.2, .2), L=(-1.42, -.18, .12), R=(1.42, -.16, .12), F=(-.62, -.5, 3), ftl=(1.2, -.2), ftr=(1.2, .2), ph=t) for t in (i / 6 * TAU for i in range(6))]
    M.rest(L=(-1.0, .02, .8), R=(1.0, .04, .8)); M.hit(); fl = lambda a, y, z, **k: M.p(**{**dict(pel=(0, -2, 0), lean=.12, head=(-.1, .4, 0), eye=0, cl=(.4, .4), F=(-.1, .12, 1), ftl=(.9, -.3), ftr=(.9, .3), fall=(a, 0, 0, 0, y, z)), **k})
    d = seq(M.p(pel=(0, -1, -4), lean=-.42, head=(-.5, 0, .1), eye=2, mouth=1, cl=(.2, .2), L=(-1.8, 1.0, .2), R=(1.7, 1.2, .2), F=(-.55, .25, 0)), M.p(pel=(0, -6, 0), lean=.35, roll=.12, head=(.4, 0, 0), eye=0, L=(-1.2, -.1, .3), R=(1.2, -.1, .3), F=(-.5, .2, 1)),
            fl(.55, 0, -4, L=(-1.4, .8, .7), R=(1.4, .8, .7)), fl(1.15, 6, -16, L=(-1.5, 1.3, .5), R=(1.4, 1.3, .5)), fl(1.44, 9.5, -24, L=(-1.6, 1.5, .1), R=(1.5, 1.4, .1)), fl(1.40, 10.5, -24, L=(-1.6, 1.55, .15), R=(1.5, 1.45, .15)), fl(1.46, 9.2, -24, L=(-1.6, 1.5, .1), R=(1.5, 1.4, .1), eye=None))
    # 헛디뎌 앞으로 엎어진다 (0 휘청 · 1 2 3 넘어짐 · 4 튕김 · 5 6 엎어져 버둥 — 되풀이)
    lie = lambda i: fl(1.44, 9.6 + .4 * (i % 2), -24, eye=1, head=(-.35 + .1 * (i % 2), .3, 0), mouth=1, L=(-1.6, 1.45 - .12 * (i % 2), .1), R=(1.5, 1.3 + .12 * (i % 2), .1), ph=i * 1.6)
    M.A['trip'] = [M.p(pel=(0, -2, 4), lean=.95, head=(-.6, 0, .1), eye=2, mouth=1, cl=(0, 0), F=(-.75, .3, 0), L=(-1.6, 1.2, .3), R=(1.6, 1.35, .2)), fl(.62, 0, -3, eye=2, mouth=1, L=(-1.3, 1.2, .9), R=(1.3, 1.25, .9)), fl(1.12, 6, -15, eye=2, mouth=1, L=(-1.4, 1.35, .7), R=(1.35, 1.4, .7)), fl(1.46, 9, -24, L=(-1.6, 1.5, .1), R=(1.5, 1.4, .1)), fl(1.36, 11.5, -23, L=(-1.6, 1.6, .2), R=(1.5, 1.5, .2)), lie(0), lie(1)]; M.beat['trip'] = 0
    M.A['death'] = d; M.A['down'] = d[2:]; M.A['rise'] = [d[-1], d[-2], d[3], d[2], M.p(pel=(0, -6, 0), lean=.8, eye=2, L=(-.9, .1, .6), R=(.9, .1, .6)), M.p(pel=(0, -2, 0), lean=.1, head=(-.4, 0, 0), eye=2, mouth=1, L=(-1.6, .4, .1), R=(1.6, .4, .1)), M.p()]; return M.A
A = frames()
if __name__ == '__main__': M.art(); main(render, A, 'corpseGolem3', 'u_corpseGolem3', tip=tip)
