"""골렘 · 오우거 · 큰 몬스터 · 71층부터의 몬스터 (처음 그림 그대로 입체로 · 71층부터는 같은 바탕에 색만)"""
from mob_f_bugs import *
import mob_f_beasts as BE, mob_f_bugs as BU, mob_moves as MV, mob_f_people as PE
import mob_rig
mob_rig.MOBS.clear()
def ramp(*c):      # 밝기 차례로 색을 갈아 끼운다: (밝기, 색)…
    t = sorted((l, rgb(v)) for l, v in c)
    def f(q):
        l = .3 * q[0] + .59 * q[1] + .11 * q[2]; return min(t, key=lambda e: abs(e[0] - l))[1]
    return f
def only(m, f=None):      # 이 색은 이 색으로 (나머지는 f)
    m = {rgb(k): rgb(v) for k, v in m.items()}; return lambda c: m.get(tuple(c)) or (f(c) if f else c)
def slump(q, s=7, La=(-2, 3, -.5), Ra=(2, 4, .4), h=1):      # 큰 몸: 빛이 꺼지며 무릎이 꺾이고, 팔이 툭 떨어지고 고개가 떨궈진 채 굳는다
    return [q((-2, 0), (-1, 0), (0, 0, -.35), (0, 0, .35), eye=2), q((-1, 1), (-1, 1), (0, 0, -.55), (0, 0, .55), eye=2), q((0, -4), (1, 0), (-1, 1, -.25), (1, 1, .2), eye=2), q((0, -s), (h, -1, -.2), La, Ra, (-1, 0), (1, 0), eye=2), q((0, -s), (h * 2, -2, -.35), La, Ra, (-1, 0), (1, 0), eye=2)]
def golem(name, img, L_, La, R_, Ra, H_, Ha, G_, J_, body, foot, eyes=None, recolor=None, art=None, edit=None, sink=7, fill=3, arm=None, dark=None):
    """큰 팔 둘: 두 팔을 들었다가 땅을 내려친다. 얼굴은 가리지 않는다"""
    lg = dict(thin=1, soft=0, plant=1, reach=3, th=3, r=.6)
    P_ = dict(L=P(L_, La, z=6, th=3.6, r=.6, soft=0, thin=1), R=P(R_, Ra, z=-3, th=3, r=.6, soft=0, thin=1), H=P(H_, Ha, z=3, th=4, r=2.2, soft=0), G=P(G_, (18, 17) if len(G_) == 1 else ((G_[0] + G_[2]) / 2, G_[1] - 1), z=2, **lg), J=P(J_, ((J_[0] + J_[2]) / 2, J_[1] - 1), z=-2, **lg))
    m = Mob(img, dict(at=body, foot=foot, th=5, soft=0, fill=fill, dark=dark and (rgb(recolor(dark)) if recolor else dark)), P_, eyes=eyes and dict(p='H', box=eyes, sw=2), recolor=recolor, edit=edit, noink=[('H', 'B')] + [(k, 'B') for k in 'GJ'])
    m.thin = [i for i in m.thin if m.names[i] not in 'LR']      # 돌린 팔 끝의 혹은 깎는다
    q = lambda B=(0, 0), H=(0, 0), L=(0, 0), R=(0, 0), G=(0, 0), J=(0, 0), **k: dict(B=B, H=H, L=L, R=R, G=G, J=J, **k)
    leg = lambda i, o: (r0(2.4 * sn(i, 8, o)), max(0, r0(2 * cos((i / 8 + o) * TAU))))
    mob(name, m, dict(idle=[q((0, BOB[i]), (0, BOB[i - 1] - BOB[i]), (0, BOB[i - 2] - BOB[i]), (0, BOB[i - 2] - BOB[i])) for i in range(8)],
        run=[q((0, UP[i]), (0, UP[i - 1] - UP[i]), (r0(2 * sn(i, 8, .5)), UP[i - 1] - UP[i]), (r0(2 * sn(i)), UP[i - 1] - UP[i]), leg(i, 0), leg(i, .5)) for i in range(8)],
        attack=[q((-1, 0), (-1, 0), (0, 1, -.5), (0, 1, .4)), q((-2, 1), (-1, 0), (1, 2, -1.3), (0, 2, 1.1), J=(-1, 1)), q((4, 0), (1, 0), (1, 0, .35), (0, 0, .3), J=(4, 1), G=(1, 0)), q((5, -2), (1, -1), (2, 0, .75), (1, -1, -.15), J=(5, 0), G=(2, 0)), q((4, -2), (1, 0), (1, 0, .6), (1, 0, -.1), J=(4, 0), G=(2, 0)), q((2, 0), (0, 0), (0, 0, .2), (0, 0), J=(2, 0), G=(1, 0))],
        hit=[q((-2, 0), (-1, 0), (0, 0, -.2), (0, 0, .2), eye=2), q((-1, 0), eye=2)], death=slump(q, sink, *(arm or ()))), **(art or {}))
RG = dict(img='rockGolem', L_=[[(-1, 12), (12.6, 12), (12, 20), (11, 24), (9.9, 25.5), (9.9, 29), (-1, 29)]], La=(8, 13), R_=[[(28.5, 14), (30, 8.5), (99, 8), (99, 26), (28, 26)]], Ra=(31, 12), H_=[21, 5, 30, 13], Ha=(24, 12), G_=[9.9, 21, 18, 29], J_=[19, 21, 28, 29], body=(18, 14), foot=(19, 29), fill=34, dark=(62, 60, 64))
for n, f in dict(rockGolem='', swampTroll='hue-rotate(40deg) saturate(1.8) brightness(.9)', ruinSentinel='sepia(.4) saturate(.6) brightness(1.1)', gargoyle='hue-rotate(200deg) saturate(.8) brightness(1.1)').items(): golem(n, recolor=css(f) if f else None, **RG)
golem('raidGolem', recolor=css('sepia(.7) brightness(1.05)'), art=dict(px=2), **RG)
golem('steamGolem', recolor=css('sepia(.35) hue-rotate(95deg) saturate(1.3) brightness(1.12)'), **RG)      # 가라앉은 석상
def lava(G):      # 용암 골렘: 검게 굳은 바위 + 갈라진 틈으로 흐르는 용암 (이끼 자리 = 녹은 바위 · 눈 = 노랗게)
    lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]; moss = lambda c: c[1] > c[0] + 4 and c[1] > c[2] + 20; Y, O, D = (255, 214, 92), (255, 128, 36), (190, 58, 24); H, W = len(G), len(G[0]); N = [r[:] for r in G]
    for y in range(H):
        for x in range(W):
            c = G[y][x]
            if not c or c == INK_: continue
            l = lum(c)
            if 22 < x < 29 and 8 < y < 12 and moss(c): N[y][x] = Y; continue
            if moss(c): N[y][x] = O if y < 5 or (y == 5 and x > 13) else D; continue
            N[y][x] = (112, 82, 80) if l > 125 else (78, 56, 60) if l > 78 else (52, 38, 44)
    crack = lambda pts, a=O, b=D: [N[y].__setitem__(x, (a if k % 3 else Y) if k < len(pts) - 2 else b) for k, (x, y) in enumerate(pts) if 0 <= y < H and 0 <= x < W and N[y][x] and N[y][x] != INK_]
    crack([(5, 14), (6, 15), (6, 16), (7, 17), (6, 18), (6, 19), (7, 20), (8, 21)]); crack([(7, 17), (8, 17), (9, 18), (10, 18)]); crack([(9, 8), (9, 9), (10, 10), (11, 10), (12, 11)])
    crack([(18, 6), (18, 7), (17, 8), (18, 9), (18, 10), (19, 11), (19, 12), (20, 13), (20, 14)]); crack([(16, 15), (17, 16), (18, 17), (19, 17), (20, 18)]); crack([(35, 17), (35, 18), (36, 19), (35, 20), (35, 21), (34, 22)]); crack([(33, 11), (33, 12), (32, 13)]); crack([(13, 23), (13, 24), (12, 25)]); crack([(23, 24), (23, 25)])
    return N
golem('magmaGolem', edit=lava, **{**RG, 'dark': (52, 38, 44)})
golem('lightWarden', recolor=lambda c: rgb('#ff7a9a') if c[1] > c[0] + 8 and c[1] > c[2] + 25 else css('hue-rotate(250deg) saturate(2.4) brightness(.8)')(c), **RG)      # 운석 골렘
def chin(G):      # 턱 그림자가 짙은 입술처럼 튀어나와 보이던 것: 턱선 아래 목 그늘로
    for y in (11, 12):
        for x in range(20, 29): G[y][x] = G[y][x] if G[y][x] in (None, INK_) else (173, 195, 243)
    for x in range(17, 27): G[13][x] = (101, 127, 188)
    return G
IG = dict(img='iceOgre', L_=[[(-1, 7.5), (4, 7.5), (4, 3), (16.4, 3), (16.4, 10), (14, 12), (11.6, 13), (11.6, 17), (10.9, 19), (9.9, 19), (9.9, 21), (-1, 21)]], La=(13, 8), R_=[[(28.6, 7), (99, 7), (99, 23), (30, 23), (28, 17), (28, 12)]], Ra=(29, 11), H_=[[(16.6, -1), (99, -1), (99, 7), (28.8, 8), (27.5, 15), (19, 15), (16.6, 10)]], Ha=(22, 13), G_=[[(10.9, 14.9), (18.4, 14.9), (18.4, 26), (6, 26), (6, 21), (9.9, 20.9), (10.9, 18)]], J_=[20, 21, 28, 26], body=(20, 16), foot=(18, 26), eyes=[(24, 7, 1, 2), (27, 7, 1, 2)], edit=chin, sink=5, arm=((0, 1, -.12), (0, 1, .1), -.5))
golem('iceGolem', **IG); golem('yeti', recolor=css('saturate(.25) brightness(1.12)'), **IG); golem('dgFrostGiant', recolor=css('hue-rotate(-14deg) saturate(1.25) brightness(.92)'), art=dict(px=2), **IG)
_ic = sorted({tuple(c) for r in src('iceOgre') for c in r if c and c != INK_}, key=sum); print(_ic) if '-v' in sys.argv else 0
def wrap(G):      # 붕대: 감긴 결 · 두건 자리도 붕대로
    G = chin(G)
    lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
    for y in range(len(G)):
        for x in range(len(G[0])):
            c = G[y][x]
            if c and c != INK_ and lum(c) > 85 and not (22 < x < 29 and 5 < y < 9): 
                k = (y * 2 + x + (x > 18) * 3 + (y > 14) * 2) % 9
                if lum(c) < 110: G[y][x] = (173, 195, 243)
                if k < 2: G[y][x] = (101, 127, 188)
    return G
golem('archiveKeeper', recolor=ramp((52, '#3a2c22'), (72, '#7a4a2c'), (90, '#8a7450'), (128, '#957c54'), (150, '#a68e64'), (195, '#cdb88a'), (222, '#e6d6ac')), **{**IG, 'edit': wrap})      # 붕대 거한
# ── 바위 던지는 거인
P_ = dict(K=P([[(17.5, 8), (99, 8), (99, 20), (18.5, 20), (17.6, 17)]], (22, 14), z=4, th=3, r=.6, thin=1, soft=0, layer=1), H=P([-1, -1, 18, 12], (12, 11), z=2, th=4, r=1, soft=0, thin=1)); q = lambda B=(0, 0), H=(0, 0), K=(0, 0), **k: dict(B=B, H=H, K=K, **k)
mob('rockThrower', Mob('rockThrower', dict(at=(10, 18), foot=(10, 26), th=4, soft=0), P_, eyes=dict(p='H', box=[(10, 5, 2, 2), (16, 5, 1, 2)]), noink=[('H', 'B')]), dict(idle=[q((0, BOB[i]), (0, min(0, BOB[i - 1] - BOB[i])), (0, BOB[i - 1] - BOB[i])) for i in range(8)], run=[q((0, UP[i]), (0, min(0, UP[i - 1] - UP[i])), (0, UP[i - 1] - UP[i]), fx=feet(i, 3, 1, 7)) for i in range(8)],
    attack=[q((-1, 0), (0, 0), (0, 4)), q((-2, 0), (-1, 0), (-8, 13)), q((3, 0), (1, 0), (4, 9)), q((4, -1), (1, 0), hide=('K',)), q((3, -1), hide=('K',)), q((1, 0), (0, 0), (0, -2))], hit=[q((-2, 0), (-1, 0), eye=2), q((-1, 0), eye=2)], death=fallback(K_=[(0, 0), (1, 14, -.3), (3, 14, -.9), (5, 14, -1.4), (6, 14, -pi / 2)])), px=1)
# ── 균열 악귀: 온몸이 입
def maw(name, recolor=None, **art):
    P_ = dict(H=P([-1, -1, 99, 13], (11, 13), z=2, th=4, r=.6, soft=0, thin=1), G=P([3, 26, 8, 30], (6, 26), z=1, th=2, r=.6, soft=0, plant=1, reach=2, thin=1), J=P([13, 26, 18, 30], (15, 26), z=1, th=2, r=.6, soft=0, plant=1, reach=2, thin=1))
    q = lambda B=(0, 0), H=(0, 0), G=(0, 0), J=(0, 0), **k: dict(B=B, H=H, G=G, J=J, **k); leg = lambda i, o: (r0(1.8 * sn(i, 8, o)), max(0, r0(1.8 * cos((i / 8 + o) * TAU))))
    mob(name, Mob('big_demon', dict(at=(11, 20), foot=(11, 30), th=4, soft=0, thin=1, keepink=1, grow=[(11, 13, 6, 4)]), P_, recolor=recolor, noink=[('H', 'B'), ('G', 'B'), ('J', 'B')]), dict(idle=[q((0, BOB[i]), (0, -BOB[i - 2] + BOB[i])) for i in range(8)], run=[q((0, UP[i]), (0, (0, 1, 0, 0)[i % 4]), leg(i, 0), leg(i, .5)) for i in range(8)],
        attack=[q((-1, 0), (0, 1)), q((-3, 0), (-1, 4), J=(-1, 0)), q((4, 1), (1, 4), (3, 1), (5, 2)), q((6, 0), (1, -5), (5, 0), (7, 0)), q((4, 0), (0, -4), (4, 0), (4, 0)), q((1, 0), (0, 0), (1, 0), (1, 0))], hit=[q((-2, 0), (-1, 1)), q((-1, 0))], death=fallback(eye=1, H=[(-1, 2), (0, 3), (0, 2), (0, 1), (0, 1)])), px=2, **art)
maw('riftGuard'); maw('dgRiftWarden', css('hue-rotate(-75deg) saturate(1.1)'))
# ── 늪의 거인 (사용자 그림)
def noise(*b, paint=None):
    def f(G):
        if paint:
            a, c, w, h, col = paint
            for y in range(c, c + h):
                for x in range(a, a + w): G[y][x] = col
        for a, c, w, h in b:
            for y in range(c, c + h):
                for x in range(a, a + w): G[y][x] = None
        return G
    return f
lg = dict(thin=0, soft=0, plant=1, reach=3, th=3, r=1.8)
P_ = dict(L=P([[(-1, 14), (10.5, 14), (12, 18), (12.4, 26), (9, 30), (-1, 30)]], (9, 15), z=6, th=3.4, r=2.2, soft=0), R=P([[(28, 15), (99, 15), (99, 30), (28, 30)]], (29, 16), z=-3, th=3, r=2, soft=0), H=P([[(18, -1), (99, -1), (99, 15), (22, 15), (20, 9)]], (22, 12), z=3, th=4, r=2.6, soft=0), G=P([12.5, 22, 19, 30], (15, 21), z=2, **lg), J=P([20, 24, 30, 33], (23, 23), z=-2, **lg))
m = Mob('swampQueen', dict(at=(17, 14), foot=(19, 33), th=5, soft=0, fill=9), P_, eyes=dict(p='H', box=[(25, 11, 2, 2), (28, 11, 2, 2)], shut=(120, 120, 80)), edit=noise((34, 12, 3, 1), (16, 31, 1, 1), paint=(23, 24, 3, 7, (58, 60, 52))), noink=[('H', 'B'), ('G', 'B'), ('J', 'B'), ('L', 'B')])
A = MOBS['iceGolem'][1]; A = {k: [dict(d) for d in l] for k, l in A.items()}; A['death'] = [dict(d) for d in MOBS['rockGolem'][1]['death']]; [d.update(R=(0, 0, (d['R'][2] if len(d['R']) > 2 else 0) * .25)) for l in A.values() for d in l]; mob('swampQueen', m, A)      # 손만 있는 부위라 조금만 돌린다 (팔에서 떨어지지 않게)
# ── 미궁의 군주 (사용자 그림): 도끼를 치켜들었다 찍는다
P_ = dict(A=P([[(17.5, 12.5), (28, 9), (28, 23.5), (19.5, 23), (17.5, 19)]], (19, 17), z=5, th=2.6, r=1.6, soft=0, thin=1), L=P([-1, 13, 7, 20], (7, 16), z=-2, th=2.6, r=1.6, soft=0), H=P([[(9.5, -1), (99, -1), (99, 13), (16, 13), (15, 8), (9.5, 7)]], (17, 10), z=3, th=3.4, r=1.8, soft=0), G=P([4, 20, 10, 25], (8, 19), z=1, thin=1, soft=0, plant=1, reach=2, th=2.4, r=1), J=P([15.5, 20.5, 21, 25], (16, 20), z=1, thin=1, soft=0, plant=1, reach=2, th=2.4, r=1))
q = lambda B=(0, 0), H=(0, 0), A=(0, 0), G=(0, 0), J=(0, 0), **k: dict(B=B, H=H, A=A, L=(k.pop('L', None) or (0, 0)), G=G, J=J, **k); leg = lambda i, o: (r0(1.8 * sn(i, 8, o)), max(0, r0(1.8 * cos((i / 8 + o) * TAU))))
mob('labyrinthLord', Mob('labyrinthLord', dict(at=(12, 14), foot=(13, 25), th=4, soft=0), P_, noink=[('H', 'B'), ('G', 'B'), ('J', 'B')]), dict(idle=[q((0, BOB[i]), (0, BOB[i - 1] - BOB[i]), (0, BOB[i - 2] - BOB[i])) for i in range(8)], run=[q((0, UP[i]), (0, UP[i - 1] - UP[i]), (r0(sn(i)), UP[i - 1] - UP[i]), leg(i, 0), leg(i, .5)) for i in range(8)], attack=[q((-1, 0), (-1, 0), (0, 3)), q((-2, 0), (-1, 0), (3, 8, .5)), q((4, 1), (1, 0), (4, 3, -.2), (2, 0), (4, 1)), q((6, -1), (1, -2), (5, -1, -.35), (4, 0), (6, 0)), q((4, -1), (1, -1), (4, -1, -.2), (3, 0), (4, 0)), q((1, 0), (0, 0), (1, 0), (1, 0), (1, 0))], hit=[q((-2, 0), (-1, 0)), q((-1, 0))], death=fallback()), px=2)
# ── 두더지 (사용자 그림): 앞발로 할퀸다
P_ = dict(J=P([[(17, 15), (24, 15), (25.5, 24), (16, 24)]], (20, 16), z=5, th=2, r=1.2, soft=0, thin=1), G=P([[(-1, 15), (4.5, 15), (10, 20), (10, 24), (-1, 24)]], (9, 18), z=2, th=2, r=1.4, soft=0, thin=1))
q = lambda B=(0, 0), J=(0, 0), G=(0, 0), **k: dict(B=B, J=J, G=G, **k); st = lambda i, o: (r0(2 * sn(i, 8, o)), max(0, r0(1.6 * cos((i / 8 + o) * TAU))))
mob('mudLurker', Mob('mole', dict(at=(18, 11), foot=(18, 23), th=6, soft=0), P_, eyes=dict(p='B', box=[(24, 8, 4, 6)], sw=3), noink=[('G', 'B')]), dict(idle=[q((0, 0), sq=(1, 1 if i < 4 else .95)) for i in range(8)], run=[q((0, UP[i]), (st(i, 0)[0], st(i, 0)[1] - UP[i]), (st(i, .5)[0], st(i, .5)[1] - UP[i])) for i in range(8)], attack=[q((-1, 0), (0, 2)), q((-3, 1), (2, 5)), q((4, 1), (7, 3)), q((5, 0), (8, 0)), q((3, 0), (3, 0)), q((1, 0))], hit=[q((-2, 0), eye=2), q((-1, 0), eye=2)], death=fallback(pi)))
# ══ 71층부터: 같은 바탕에 색 (바다 신전 · 태양의 사막 · 별의 끝)
def again(new, old, recolor, mod=None, **art):      # 이미 만든 몬스터의 부위 · 동작 그대로 색만
    for M_ in STORE:
        if old in M_: m, A, a = M_[old]
    n = Mob.__new__(Mob); n.__dict__.update(m.__dict__); mp = {}
    if getattr(m, 'leg', None): n.leg = {k: {q: rgb(recolor(c)) for q, c in v.items()} for k, v in m.leg.items()}
    n.pal = [c if c == INK_ else rgb(recolor(c)) for c in m.pal]; n.PP = None
    if m.eye and mod: k0, bx, fr = m.eye; n.eye = (k0, [(a, b, {p: rgb(mod) for p in c}, {p: tuple(int(v * .55) for v in rgb(mod)) for p in d}) for a, b, c, d in bx], fr)
    mob(new, n, A, **{**a, **art})
import importlib
STORE = []
keep = dict(MOBS)
for M_ in (PE, BE, BU): MOBS.clear(); importlib.reload(M_); STORE.append(dict(MOBS))
MOBS.clear(); MOBS.update(keep)
again('clockSoldier', 'lizardWarrior', lambda c: rgb('#ffcf9a') if c[0] > 200 and c[1] > 180 and c[2] < 190 and c[2] > 130 else css('hue-rotate(-108deg) saturate(1.05) brightness(1.18)')(c) if c[1] > c[0] else rgb('#2b8f8c') if 100 < c[0] < 150 and c[1] < 70 else c)      # 산호 창병
again('gearSpider', 'coralCrab', css('hue-rotate(-62deg) saturate(.8) brightness(.86)'))      # 가시 게
again('clockmaker', 'necroAcolyte', css('hue-rotate(205deg) saturate(1.1) brightness(1.25)'))      # 해파리 신관
again('bookworm', 'bigBeetle', css('hue-rotate(-112deg) saturate(2.2) brightness(1.45)'))      # 황금 풍뎅이
again('inkWraith', 'shadeWraith', css('sepia(1) saturate(2.1) hue-rotate(-8deg) brightness(1.02)'), '#ffb030')      # 모래 망령
again('stargazer', 'iceShaman', css('sepia(.9) saturate(3) hue-rotate(-12deg) brightness(.98)'))      # 태양 사제
again('erasedRecord', 'bandit', lambda c: css('sepia(.7) saturate(1.5) brightness(1.25)')(c) if max(c) - min(c) < 60 and c[0] < 140 else rgb('#2b8f8c') if c[0] > 150 and c[1] < 70 else rgb('#1c6668') if c[0] > 100 and c[1] < 50 else c)      # 모래 암살자
again('engravedShade', 'fallenKnight', lambda c: css('hue-rotate(255deg) saturate(1.2) brightness(1.2)')(c) if c[0] > c[1] + 50 else css('hue-rotate(-45deg) saturate(2.6) brightness(1.05)')(c), px=1)      # 빈 갑옷
again('cultShade', 'cultist', css('hue-rotate(62deg) brightness(.95)'))      # 공허 사도
again('lightEater', 'frostWolf', ramp((50, '#15142e'), (95, '#221f4c'), (140, '#2e2a68'), (185, '#3d3788'), (225, '#5a4eb0')), '#7ff0ff')      # 별 먹는 이리
# ── 색을 바꾼 사람들 (던전 우두머리 · 황금 고블린 …)
again('treasureGoblin', 'goblin', css('sepia(1) saturate(4) hue-rotate(5deg) brightness(1.2)'))
again('phantomArcher', 'darkArcher', css('grayscale(.45) hue-rotate(-50deg) brightness(1.7)'))
again('mirrorWitch', 'frostWitch', css('grayscale(.7) brightness(1.2)'), px=1)
again('dgMossChief', 'goblinChief', css('hue-rotate(55deg) saturate(1.25) brightness(.95)'))
again('dgStoneChief', 'goblinChief', css('grayscale(.75) brightness(1.15)'))
again('dgSlimeKing', 'goblin', css('hue-rotate(-60deg) saturate(1.4) brightness(1.1)'), px=2)
again('dgTempleWitch', 'bogWitch', css('hue-rotate(140deg) saturate(1.2) brightness(1.05)'), px=2)
again('dgIceMatron', 'frostWitch', css('hue-rotate(-30deg) saturate(.7) brightness(1.15)'))
again('dgCryptWarden', 'graveKeeper', css('hue-rotate(60deg) saturate(1.2) brightness(1.1)'))
# ── 가오리 · 아귀 · 항아리 · 나방 (제 모습을 다듬은 것)
glide = lambda i, a: (lambda x, y: (0, a * np.sin(-x / 34 * TAU + i / 8 * TAU)))
soft('timeBat', 'ray', (20, 14), None, dict(idle=[dict(fx=glide(i, 1.6)) for i in range(8)], run=[dict(fx=glide(i, 2.4)) for i in range(8)], attack=[dict(d, fx=glide(i * 2, 1.6)) for i, d in enumerate(LUNGE())], hit=[dict(B=(-2, 0), fx=glide(2, 2)), dict(B=(-1, 0))], death=fallback(pi)))
P_ = dict(T=P([[(23.5, -1), (99, -1), (99, 11), (28, 11), (27, 5), (25, 9), (23, 8)]], (24, 8), z=2, th=1.8, r=1.4, soft=0, thin=1), J=P([[(12, 26), (27, 25.2), (32, 23), (99, 20), (99, 40), (10, 40)]], (15, 27), z=1, th=5, r=2, soft=0), F=P([-1, 8, 5, 24], (6, 17), z=-1, th=2, r=1.8, soft=0)); q = lambda B=(0, 0), T=(0, 0), J=(0, 0), F=(0, 0), **k: dict(B=B, T=T, J=J, F=F, **k)
mob('hourglassSpirit', Mob('angler', dict(at=(18, 17), foot=(18, 34), th=6, soft=0), P_, eyes=dict(p='B', box=[(25, 13, 2, 2)]), noink=[('J', 'B'), ('F', 'B')]), dict(idle=[q((0, r0(sn(i))), (0, r0(-sn(i, 8, -.15))), F=(r0(sn(i)), 0)) for i in range(8)], run=[q((0, r0(1.3 * sn(i))), (0, r0(-1.2 * sn(i, 8, -.15))), (0, r0(-.6 + .6 * sn(i))), (r0(1.4 * sn(i, 8, .2)), 0)) for i in range(8)], attack=[q((-1, 0), (0, 1), (0, -1)), q((-3, 0), (0, 2), (0, -2)), q((5, 1), (1, -1), (0, -2)), q((7, 0), (1, -2), (1, 1)), q((4, 0), (0, -1), (0, 1)), q((1, 0))], hit=[q((-2, 0), (0, 1), eye=2), q((-1, 0), eye=2)], death=fallback(pi)))
P_ = dict(H=P([-1, -1, 99, 18], (9, 17), z=2, th=4, r=1.6, soft=0, thin=1)); q = lambda B=(0, 0), H=(0, 0), **k: dict(B=B, H=H, **k)
mob('grimoire', Mob('jar', dict(at=(8, 26), foot=(8, 36), th=6, soft=0), P_), dict(idle=[q((0, 0), (0, max(0, -BOB[i]))) for i in range(8)], run=[q((0, (0, 1, 2, 1, 0, 1, 2, 1)[i]), (0, (0, 0, 1, 1)[i % 4])) for i in range(8)], attack=[q((-1, 0), (0, 0), sq=(1.05, .95)), q((-2, 0), (0, 0), sq=(1.1, .88)), q((1, 2), (2, 1)), q((2, 0), (3, 0)), q((1, 0), (1, 0)), q((0, 0), (0, 0))], hit=[q((-2, 0), (-1, 1)), q((-1, 0))], death=fallback(eye=1, H=[(-1, 0), (0, 1), (0, 1), (0, 2), (0, 2)])))
P_ = dict(L=P([[(-1, -1), (14.5, -1), (15, 8), (18.4, 13), (18.4, 26), (16, 40), (-1, 40)]], (19, 16), z=0, th=1.2, r=1.6, soft=0), R=P([[(99, -1), (30, -1), (29, 6), (25.6, 9), (25.6, 13), (24.6, 26), (26, 40), (99, 40)]], (24.5, 16), z=0, th=1.2, r=1.6, soft=0)); FY = (0, .3, .75, 1.05, 1.1, .8, .45, .15)
fl = lambda i, B=(0, 0), a=None, **k: dict(B=B, L=(0, 0, 0, FY[i % 8] if a is None else a, 0, -4), R=(0, 0, 0, -(FY[i % 8] if a is None else a), 0, -4), **k)
mob('wingedApostle', Mob('moth', dict(at=(22, 16), foot=(22, 35), th=3, soft=0), P_), dict(idle=[fl(i, (0, (0, 0, 1, 1, 2, 1, 1, 0)[i])) for i in range(8)], run=[fl(i, (0, (0, 0, 1, 2, 2, 1, 1, 0)[i])) for i in range(8)], attack=[fl(2, (-1, 1)), fl(4, (-2, 2)), fl(0, (3, 0)), fl(1, (4, -1)), fl(2, (3, 0)), fl(1, (1, 0))], hit=[fl(3, (-2, 0)), fl(1, (-1, 0))], death=fallback(eye=1, L=[(0, 0, 0, .75, 0, -4)] + [(0, 0, 0, a, 0, -4) for a in (1.05, 1.1, 1.15, 1.15)], R=[(0, 0, 0, -.75, 0, -4)] + [(0, 0, 0, -a, 0, -4) for a in (1.05, 1.1, 1.15, 1.15)])))
if __name__ == '__main__': run()
