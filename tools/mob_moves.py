"""잡몹 동작: 몸 꼴마다 기본 동작 (마리마다 손질해 넘긴다). 장면: 서기 8 · 걷기 8 · 공격 6(준비 2 · 치기 2 · 거두기 2) · 맞음 2 · 쓰러짐 5"""
from mob_rig import *
sn = lambda i, n=8, o=0: sin((i / n + o) * TAU)
HOOD = ('wraith', 'necroAcolyte', 'cultist', 'graveKeeper', 'darkArcher')
def bob(n=8): return (0, 0, 0, -1, -1, -1, -1, 0)[:n]
def person(name, img, neck, hip, split, body, eyes, weapon=None, kind='slash', hat=None, recolor=None, extra=None, step=1.6, art=None, edit=None, tune=None, shut=None, legs=True, face=None, headat=None):
    """작은 사람: 머리(H) · 몸(B) · 두 다리(G 왼 · J 오른) · 무기(W). neck 0이면 머리와 몸이 한 덩이"""
    P_ = {}; e = weapon and weapon['where']
    if weapon: P_['W'] = P(weapon['where'], weapon['at'], z=6, th=1.6, r=.6, thin=1, soft=0, src=weapon.get('src'), layer=1)
    for k, v in (extra or {}).items(): P_[k] = v
    if legs: P_['G'] = P([0, hip + 1, split, 99], (split * .5 + .3, hip), z=-1, th=2.5, r=.5, thin=1, soft=0, plant=1, reach=2); P_['J'] = P([split + 1, hip + 1, 99, 99], (split + 2.5, hip), z=-2, th=2.5, r=.5, thin=1, soft=0, plant=1, reach=2)
    if neck: P_['H'] = P([-1, -1, 99, neck], headat or (body[0], neck), z=1.5, th=4, r=.5, soft=0, thin=1)
    bd = dict(at=body, foot=(int(body[0]), len(src(img))), th=3, soft=0, thin=1); H = 'H' if neck else 'B'; ec = eyes and src(img)[eyes[0][1]][eyes[0][0]]
    ey = eyes and dict(p=H, box=eyes, shut=shut or (ec if sum(ec) > 260 and img in HOOD else INK_))
    if face and ey: ey['face'] = face
    m = Mob(img, bd, P_, eyes=ey, recolor=recolor, edit=edit, noink=[(H, 'B')] if neck and not hat else [])
    b = bob(); W = bool(weapon); A = {}
    def q(B=(0, 0, 0), H=None, W_=None, G=None, J=None, **k):
        d = dict(B=B, **k)
        if H and neck: d['H'] = H
        if W_ and W: d['W'] = W_
        if G and legs: d['G'] = G
        if J and legs: d['J'] = J
        return d
    lag = lambda l: [(0, min(0, l[i - 1] - l[i])) for i in range(8)]      # 머리는 몸보다 한 박자 늦게 · 몸에서 떨어지지는 않는다
    A['idle'] = [q(B=(0, b[i]), H=lag(b)[i], W_=(0, b[i - 1] - b[i])) for i in range(8)]
    up = (0, 1, 1, 0, 0, 1, 1, 0); leg = lambda i, o: (round(step * sn(i, 8, o)), max(0, round(1.6 * cos((i / 8 + o) * TAU))))
    A['run'] = [q(B=(0, up[i]), H=lag(up)[i], W_=(int(sn(i, 8, .1) > .3), up[i - 1] - up[i]), G=leg(i, 0), J=leg(i, .5)) for i in range(8)]
    def atk(l): A['attack'] = [q(**f) for f in l]
    an = weapon.get('ang', 1.1) if weapon else 0; wa = lambda x, y, a, z=0: (x, y, a - an, 0, 0, z)      # a: 날이 가리키는 쪽 (0 앞 · 1.57 위 · 2.4 뒤)
    # 몸은 기울이지 않는다 (작은 얼굴은 조금만 돌려도 뭉개진다): 몸 · 머리 · 다리를 칸으로 옮겨 무게를 싣는다
    if kind == 'slash': atk([dict(B=(-1, 0), H=(-1, 0), W_=wa(1, 3, 1.75), G=(-1, 0)), dict(B=(-2, 0), H=(-1, 0), W_=wa(2, 5, 2.2, -12), G=(-1, 0), J=(1, 1)), dict(B=(3, 0), H=(1, 0), W_=wa(1, 1, .35), J=(3, 0)), dict(B=(4, -1), H=(1, -1), W_=wa(1, 0, -.35), J=(4, 0), G=(-1, 0)), dict(B=(3, -1), H=(1, 0), W_=wa(1, 0, -.25), J=(3, 0)), dict(B=(1, 0), W_=wa(0, 0, .7), J=(1, 0))])
    if kind == 'thrust': atk([dict(B=(-1, 0), H=(-1, 0), W_=(0, -1, -.8), G=(-1, 0)), dict(B=(-2, 0), H=(-1, 0), W_=(-1, -1, -1.57), G=(-1, 0), J=(1, 0)), dict(B=(3, 0), H=(1, 0), W_=(4, -1, -1.57), J=(3, 0)), dict(B=(4, 0), H=(1, 0), W_=(6, -1, -1.57), J=(4, 0), G=(-1, 0)), dict(B=(3, 0), W_=(3, -1, -1.57), J=(3, 0)), dict(B=(1, 0), W_=(1, 0, -.6), J=(1, 0))])
    if kind == 'cast': atk([dict(B=(0, -1), W_=(0, 2)), dict(B=(-1, -1), H=(-1, 0), W_=(0, 4, .2), G=(-1, 0)), dict(B=(1, 1), W_=(2, 3, -.3), J=(1, 0)), dict(B=(2, 0), H=(1, 0), W_=(3, 1, -.7), J=(2, 0)), dict(B=(2, 0), W_=(2, 1, -.5), J=(1, 0)), dict(B=(1, 0), W_=(1, 0, -.2))])
    if kind == 'shoot': atk([dict(B=(-1, 0), W_=(1, 1)), dict(B=(-2, 0), H=(-1, 0), W_=(3, 1), G=(-1, 0)), dict(B=(-1, 0), H=(-1, 0), W_=(4, 1)), dict(B=(-2, 0), H=(-1, 0), W_=(2, 2, .2), G=(-1, 0)), dict(B=(-1, 0), W_=(1, 1)), dict(B=(0, 0))])
    if kind == 'pounce': atk([dict(B=(-1, -1), sq=(1.1, .9)), dict(B=(-2, -1), sq=(1.2, .8), G=(-1, 0), J=(-1, 0)), dict(B=(4, 3), H=(1, 0), G=(2, 3), J=(5, 3)), dict(B=(6, 1), H=(1, -1), G=(4, 0), J=(7, 0)), dict(B=(4, -1), sq=(1.15, .85), G=(4, 0), J=(4, 0)), dict(B=(2, 0), G=(2, 0), J=(1, 0))])
    A['hit'] = [q(B=(-2, 0), H=(-1, 0), W_=(1, 0, .3), J=(1, 0), eye=2), q(B=(-1, 0), W_=(0, 0), eye=2)]
    Gs = src(img); hang = [k for k in (extra or {}) if extra[k]['up'] == 'H']; mine = [x for y, l in enumerate(Gs) for x, c in enumerate(l) if c and not any(inside(P_[k]['where'], x, y) for k in ['W'] * bool(weapon) + list(extra or {}))]
    lo = len(Gs) - body[1]; lie = body[0] - min(mine); fy = lambda t: -(lo - lie) * t      # 뒤로 넘어져 등을 대고 눕는다 (꼭 90도 — 얼굴이 그대로 누운 그림)
    wy = weapon and lo + body[1] - weapon['at'][1]; kk = {k: (0, 0, -1.2) for k in hang}
    A['death'] = [q(B=(-2, 0), H=(-1, 0), J=(1, 0), eye=2), q(B=(-4, 2), H=(-1, 0), G=(-3, 2), J=(-2, 3), eye=2)] + [q(B=(-5, round(fy(1)) + t, pi / 2), eye=2, fall=1, **kk) for t in (3, 0, 0)]
    if W:
        for i, (x, y, r) in enumerate(((1, -1, .3), (3, -wy * .5, -an * .4), (4, -wy + 2.5, .12 - an), (4, -wy + 2, -an), (4, -wy + 2, -an))): A['death'][i]['W_'] = (x, y, r); A['death'][i].pop('W', 0)
    if tune: tune(A, q)
    mob(name, m, A, **(art or {})); return m
