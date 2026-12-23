"""짐승 · 벌레 · 물렁한 몸 · 나는 것 (처음 그림 그대로 입체로). 몸은 칸으로만 옮기고, 물렁한 것은 줄째 출렁인다(flow)"""
from mob_rig import *
sn = lambda i, n=8, o=0.: sin((i / n + o) * TAU)
r0 = lambda v: int(round(v))
BOB = (0, 0, 0, -1, -1, -1, -1, 0); UP = (0, 1, 1, 0, 0, 1, 1, 0)
def ink(*c):      # 눈이 흐린 그림: 그 칸을 먹색으로
    def f(G):
        for x, y in c: G[y][x] = INK_
        return G
    return f
def quad(name, img, body, head, neck, legs, eyes, low, tail=None, kind='bite', step=2.4, far=3, edit=None, recolor=None, extra=None, art=None, hz=3, lift=2, shut=None, dead=None):
    """네 발: legs = [뒤 (상자, 관절), 앞 (상자, 관절)] — 반대쪽 다리는 같은 다리를 어둡게 뒤에. low = 엎드리면 내려앉는 칸"""
    P_ = dict(extra or {}); L2 = dict(thin=1, soft=0, plant=1, reach=3, th=2, r=.6)
    P_['H'] = P(head, neck, z=hz, th=3.5, r=2, soft=0)
    if tail: P_['T'] = P(tail[0], tail[1], z=-1, th=1.8, r=1.2, soft=0)
    for k, (w, at) in zip('GJ', legs):
        P_[k] = P(w, at, z=2, **L2)
        fx = far if k == 'G' else -far
        if far: P_[k.lower()] = P(w, (at[0] + fx, at[1]), z=-5, src=(img, fx, 0), dark=.68, **L2)
    m = Mob(img, dict(at=body, foot=(int(body[0]), len(src(img))), th=4, soft=0), P_, eyes=eyes and dict(p='H', box=eyes, **({'shut': shut} if shut else {})), edit=edit, recolor=recolor, noink=[('H', 'B')] + [(k, 'B') for k in P_ if k in 'GJ']); A = {}
    leg = lambda i, o: (r0(step * sn(i, 8, o)), max(0, r0(lift * cos((i / 8 + o) * TAU))))
    def q(B=(0, 0), H=(0, 0), T=None, G=(0, 0), J=(0, 0), g=None, j=None, **k):
        d = dict(B=B, H=H, G=G, **k)
        if len(legs) > 1: d['J'] = J
        if far: d['g'] = g or G; d['j'] = j or J
        if tail and T: d['T'] = T
        return d
    A['idle'] = [q(B=(0, BOB[i]), H=(0, BOB[i - 2] - BOB[i]), T=(0, 0, .12 * sn(i))) for i in range(8)]
    A['run'] = [q(B=(0, UP[i]), H=(0, UP[i - 1] - UP[i]), T=(0, 0, .2 * sn(i, 8, .2)), G=leg(i, 0), J=leg(i, .5), g=leg(i, .5), j=leg(i, 0)) for i in range(8)]
    if kind == 'bite': A['attack'] = [q(B=(-1, -1), H=(-1, 0), T=(0, 0, .2)), q(B=(-3, -2), H=(-1, -1), T=(0, 0, .35)), q(B=(4, 2), H=(1, 1), T=(0, 0, -.3), G=(3, 1), J=(6, 3)), q(B=(6, 0), H=(1, -2), T=(0, 0, -.2), G=(3, 0), J=(7, 0)), q(B=(4, -1), H=(0, -1), G=(2, 0), J=(4, 0)), q(B=(1, 0), H=(0, 0), G=(1, 0), J=(1, 0))]
    if kind == 'ram': A['attack'] = [q(B=(-1, 0), H=(0, -1), G=(0, 0), J=(-1, 1)), q(B=(-3, -1), H=(0, -2), G=(-1, 0), J=(-3, 0)), q(B=(5, 1), H=(1, -2), G=(2, 1), J=(8, 2)), q(B=(8, 0), H=(1, 1), G=(6, 0), J=(9, 0)), q(B=(5, 0), H=(0, 1), G=(4, 0), J=(5, 0)), q(B=(2, 0), G=(1, 0), J=(2, 0))]
    A['hit'] = [q(B=(-2, 0), H=(-1, 0), T=(0, 0, .3), G=(-1, 0), J=(0, 0), eye=2), q(B=(-1, 0), eye=2)]
    lie = lambda y, h, t: q(B=(-3, y), H=(0, h), T=(0, 0, t), G=(-5, 0), J=(0, 0), eye=2)
    A['death'] = [q(B=(-2, 0), H=(-1, 1), T=(0, 0, .3), eye=2), q(B=(-3, 2), H=(-1, 1), T=(0, 0, .5), G=(-4, 2), J=(-1, 3), eye=2), lie(-low + 2, -1, .2), lie(-low, -2, 0), lie(-low, dead or -3, -.1)]
    mob(name, m, A, **(art or {}))
def soft(name, img, body, eyes, anims, parts=None, up='B', recolor=None, edit=None, art=None, free=0, shut=None, sw=None, th=5):
    m = Mob(img, dict(at=body, foot=(int(body[0]), len(src(img))), th=th, soft=0), parts or {}, eyes=eyes and dict(p=up, box=eyes, free=free, **({'shut': shut} if shut else {}), **({'sw': sw} if sw else {})), recolor=recolor, edit=edit); mob(name, m, anims, **(art or {}))
# ── 네 발 짐승
quad('frostWolf', 'frostWolf', (13, 13), [21, -1, 99, 9], (22, 9), [([6, 15, 12, 21], (10, 14)), ([17, 15, 24, 21], (20, 14))], [(27, 5, 1, 2)], low=5, tail=([-1, 9, 5, 17], (6, 11)))
quad('hyena', 'hyena', (12, 12), [18, -1, 99, 9], (19, 9), [([4, 14, 10, 20], (7, 13)), ([15, 14, 21, 20], (18, 13))], [(25, 4, 1, 2)], low=5, tail=([-1, 8, 4, 15], (5, 9)), edit=ink((25, 4), (25, 5)))
boar = dict(body=(11, 10), head=[18, 2, 99, 12], neck=(19, 8), legs=[([3, 12, 9, 16], (6, 11)), ([14, 12, 20, 16], (17, 11))], eyes=[(22, 6, 1, 2)], low=3, edit=ink((22, 6), (22, 7)), kind='ram', step=2)
quad('boarRunner', 'boarRunner', **boar)
quad('chargeBoar', 'boarRunner', recolor=css('grayscale(.55) brightness(.8)'), **boar)
quad('cloudSheep', 'boarRunner', recolor=css('grayscale(1) brightness(1.75) contrast(.75)'), **boar)
rap = lambda g: dict(body=(20, 13), head=[27, -1, 99, 10], neck=(29, 10), legs=[([17, 19 - g, 28, 27], (21, 18 - g))], eyes=[(34, 2 - g * 0, 2, 2)], low=6, tail=([-1, 5, 14, 15], (15, 11)), far=7, step=3.4, lift=3)
def raptor(name, img, g, **art):
    d = rap(g); d['eyes'] = [(34, 2, 1, 2)]; d['far'] = 0
    d['extra'] = dict(g=P([17, 19 - g, 28, 27], (28, 18 - g), z=-5, src=(img, 7, 0), dark=.8, thin=1, soft=0, plant=1, reach=5, th=2, r=.6)); quad(name, img, art=art, **d); A = MOBS[name][1]
    leg = lambda i, o: (r0(3.4 * sn(i, 8, o)), max(0, r0(3 * cos((i / 8 + o) * TAU))))
    for k, l in A.items():
        for i, p in enumerate(l): p.pop('J', 0); p['g'] = leg(i, .5) if k == 'run' else {'attack': [(0, 0), (-1, 0), (6, 3), (7, 0), (4, 0), (1, 0)], 'death': [(0, 0), (-2, 3), (-1, 0), (-1, 0), (-1, 0)]}.get(k, [(0, 0)] * 8)[i]
raptor('raptor', 'raptor', 0); raptor('raptorAlpha', 'raptorAlpha', 1)
# ── 두꺼비 · 개구리: 움츠렸다 뛴다
def frog(name, img, eyes, at, recolor=None, shut=None):
    hop = [dict(sq=(1.1, .85)), dict(B=(0, 1)), dict(B=(1, 4)), dict(B=(1, 5)), dict(B=(1, 4)), dict(B=(0, 1)), dict(sq=(1.1, .85)), dict()]
    soft(name, img, at, eyes, dict(idle=[dict(sq=(1, 1 if i < 4 else .93)) for i in range(8)], run=hop, attack=[dict(B=(-1, 0), sq=(1.08, .88)), dict(B=(-2, 0), sq=(1.15, .78)), dict(B=(3, 3), sq=(1, 1.08)), dict(B=(5, 1)), dict(B=(3, 0), sq=(1.1, .88)), dict(B=(1, 0))], hit=[dict(B=(-2, 1), eye=2), dict(B=(-1, 0), eye=2)], death=[dict(B=(-2, 1), eye=2), dict(B=(-3, 3), eye=2), dict(B=(-3, 0), sq=(1.1, .8), eye=2), dict(B=(-3, 0), sq=(1.2, .6), eye=2), dict(B=(-3, 0), sq=(1.2, .6), eye=2)]), recolor=recolor, shut=shut)
frog('toad', 'toad', [(14, 3, 4, 3)], (11, 8))
frog('venomSpitter', 'venomSpitter', None, (10, 8))
# ── 웅크린 짐승 (잠복자): 앞발로 할퀸다
def lurk(name, img, head, neck, paw, pat, eyes, body, tail, H0):
    P_ = dict(J=P(paw, pat, z=5, th=2, r=.8, soft=0, thin=1), H=P(head, neck, z=3, th=3.5, r=2, soft=0)); m = Mob(img, dict(at=body, foot=(int(body[0]), H0), th=4, soft=0), P_, eyes=dict(p='H', box=eyes, sw=4), noink=[('H', 'B')]); j = lambda i, o=0: (r0(1.6 * sn(i, 8, o)), max(0, r0(1.6 * cos((i / 8 + o) * TAU))))
    mob(name, m, dict(idle=[dict(B=(0, 0), H=(0, BOB[i])) for i in range(8)], run=[dict(B=(0, UP[i]), H=(0, UP[i - 1] - UP[i]), J=(j(i)[0], j(i)[1] - UP[i])) for i in range(8)],
        attack=[dict(B=(-1, 0), H=(-1, 0), J=(0, 1)), dict(B=(-2, 0), H=(-1, 1), J=(2, 2, .2)), dict(B=(3, 1), H=(1, 0), J=(4, 2, .3)), dict(B=(4, 0), H=(1, -1), J=(4, 0)), dict(B=(3, 0), H=(0, -1), J=(2, 0)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), H=(-1, 0), eye=2), dict(B=(-1, 0), eye=2)],
        death=[dict(B=(-2, 0), H=(-1, 1), eye=2), dict(B=(-3, 2), H=(-1, 0), eye=2), dict(B=(-3, 0), H=(0, -1), sq=(1.05, .85), eye=2), dict(B=(-3, 0), H=(0, -2), sq=(1.12, .65), eye=2), dict(B=(-3, 0), H=(0, -2), sq=(1.12, .65), eye=2)]))
lurk('caveLurker', 'caveLurker', [13, -1, 99, 9], (15, 7), [[15, 10, 99, 17]], (17, 11), [(18, 5, 6, 4)], (8, 11), None, 18)
lurk('snowLurker', 'snowLurker', [13, 1, 99, 7], (14, 6), [[14, 9, 99, 15]], (16, 10), [(17, 3, 6, 4)], (7, 9), None, 16)
# ── 기는 것: 마디가 차례로 출렁인다
def wave(a, l, p, lo=-99, hi=99): return lambda x, y: (0, np.where((x > lo) & (x < hi), np.maximum(0, a * np.sin(x / l * TAU + p)), 0))
def crawl(name, img, eyes, at, L_, a=1.5, recolor=None, bite=0, shut=None, lift=0, th=4, art=None):
    f = lambda i, k=1, s=1: wave(a * k, L_, -i / 8 * TAU * s)
    soft(name, img, at, eyes, dict(idle=[dict(fx=wave(.8, L_, -i / 8 * TAU)) for i in range(8)], run=[dict(B=(r0(sn(i)), 0), fx=f(i)) for i in range(8)],
        attack=[dict(B=(-1, 0), sq=(.94, 1.08)), dict(B=(-3, 0), sq=(.86, 1.18)), dict(B=(4, 1), sq=(1.1, .95)), dict(B=(6, 0), sq=(1.12, .9)), dict(B=(3, 0)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), sq=(.92, 1.08), eye=2), dict(B=(-1, 0), eye=2)],
        death=[dict(B=(-2, 0), sq=(.9, 1.1), eye=2), dict(B=(-3, 2), sq=(.95, 1), eye=2), dict(B=(-3, 0), sq=(1.05, .85), eye=2), dict(B=(-3, 0), sq=(1.1, .65), eye=2), dict(B=(-3, 0), sq=(1.1, .65), eye=2)]), recolor=recolor, shut=shut, th=th, art=art)
crawl('leech', 'leech', None, (13, 5), 13)
crawl('sandWorm', 'sandWorm', None, (19, 7), 18, a=2)
crawl('salamander', 'salamander', None, (15, 5), 22, a=1)
def slug(name, img, eyes):
    s = lambda a, i: (lambda x, y: (np.where(y > 8, np.rint(a * np.sin(i / 8 * TAU)) , 0), 0))      # 더듬이와 머리가 옆으로 살랑
    soft(name, img, (6, 11), eyes, dict(idle=[dict(fx=s(1, i)) for i in range(8)], run=[dict(sq=((1.14, .93) if i in (1, 2, 3) else (.93, 1.06) if i in (5, 6, 7) else (1, 1)), B=((0, 1, 1, 1, 0, -1, -1, -1)[i], 0)) for i in range(8)],
        attack=[dict(sq=(1.1, .88)), dict(B=(-1, 0), sq=(1.2, .76)), dict(B=(3, 2), sq=(.92, 1.12)), dict(B=(4, 0), sq=(1.08, .95)), dict(B=(2, 0), sq=(1.1, .9)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), eye=2), dict(B=(-1, 0), eye=2)], death=[dict(B=(-2, 0), eye=2), dict(B=(-2, 2), sq=(.95, 1.05), eye=2), dict(B=(-2, 0), sq=(1.15, .8), eye=2), dict(B=(-2, 0), sq=(1.35, .5), eye=2), dict(B=(-2, 0), sq=(1.45, .38), eye=0)]))
slug('mossSlug', 'mossSlug', None); slug('frostSlug', 'frostSlug', None)
if __name__ == '__main__': run()
