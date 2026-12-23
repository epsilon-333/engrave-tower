"""벌레 · 나는 것 · 정령 · 슬라임 · 식물 (처음 그림 그대로 입체로)"""
from mob_f_beasts import *
import mob_rig
mob_rig.MOBS.clear()
feet = lambda i, h=3, a=1.2, l=5.: (lambda x, y: (np.where(y < h, a * np.sin(np.floor(x / l) * pi + i / 8 * TAU), 0), 0))      # 잔다리: 이웃한 다리끼리 엇갈려 내딛는다
LUNGE = lambda n=1.: [dict(B=(-1, 0)), dict(B=(-3, 0)), dict(B=(r0(5 * n), 1)), dict(B=(r0(7 * n), 0)), dict(B=(r0(4 * n), 0)), dict(B=(1, 0))]
HIT = [dict(B=(-2, 0), eye=2), dict(B=(-1, 0), eye=2)]
SINK = [dict(B=(-2, 0), eye=2), dict(B=(-3, 2), eye=2), dict(B=(-3, 0), sq=(1.05, .85), eye=2), dict(B=(-3, 0), sq=(1.12, .6), eye=2), dict(B=(-3, 0), sq=(1.12, .6), eye=2)]
def mix(l, **k):      # 장면마다 덧붙일 자세: k[부위] = 장면별 값
    return [dict(d, **{p: v[i] for p, v in k.items()}) for i, d in enumerate(l)]
# ── 거미: 다리 넷이 엇갈린다
def spider(name, img, eyes, recolor=None):
    L_ = dict(a=([-1, 10, 7, 19], (8, 9)), b=([8, 10, 15, 19], (12, 9)), c=([17, 10, 23, 19], (21, 9)), d=([24, 9, 99, 19], (24, 8))); P_ = {k: P(w, at, z=2, th=1.6, r=.6, soft=0, thin=1, plant=1, reach=2) for k, (w, at) in L_.items()}; P_['H'] = P([18, 2, 99, 9], (19, 7), z=3, th=3, r=1.6, soft=0)
    lg = lambda i, k: (r0(1.7 * sn(i, 8, .5 * ('abcd'.index(k) % 2))), max(0, r0(1.8 * cos((i / 8 + .5 * ('abcd'.index(k) % 2)) * TAU))))
    f = lambda B=(0, 0), H=(0, 0), **k: dict(B=B, H=H, **k)
    A = dict(idle=[f((0, BOB[i]), (0, BOB[i - 2] - BOB[i])) for i in range(8)], run=[f((0, (0, 1, 0, 0) [i % 4]), **{k: lg(i, k) for k in 'abcd'}) for i in range(8)],
        attack=[f((-1, 1), (-1, 0), d=(0, 2), c=(0, 1)), f((-2, 2), (-1, 1), d=(1, 5), c=(0, 3)), f((4, 1), (2, 0), a=(1, 0), b=(2, 0), c=(4, 2), d=(5, 2)), f((5, -1), (2, -1), a=(2, 0), b=(3, 0), c=(5, 0), d=(6, 0)), f((3, -1), (0, 0), c=(3, 0), d=(3, 0), b=(2, 0)), f((1, 0), c=(1, 0), d=(1, 0))],
        hit=[f((-2, 0), (-1, 0), eye=2), f((-1, 0), eye=2)], death=[f((-2, 0), (-1, 0), eye=2), f((-3, 3), (-1, 0), eye=2, a=(1, 3), b=(-1, 3), c=(-4, 3), d=(-5, 3))] + [f((-3, y), (0, h), eye=2, a=(-4, 0), b=(-4, 0), c=(-2, 0), d=(-1, 0)) for y, h in ((-3, 0), (-6, 0), (-6, -1))])
    mob(name, Mob(img, dict(at=(11, 7), foot=(13, 19), th=4, soft=0), P_, eyes=dict(p='H', box=eyes, shut=(120, 30, 40)), recolor=recolor), A)
for n in ('poisonSpider', 'glassSpider', 'glassCrawler'): spider(n, n, [(24, 6, 1, 2), (26, 6, 1, 2)])
# ── 전갈: 꼬리를 앞으로 내리꽂는다
def scorpion(name, recolor=None):
    P_ = dict(C=P([20, 9, 99, 13], (20, 15), z=-3, th=2, r=.8, soft=0), D=P([20, 14, 99, 21], (20, 17), z=3, th=2, r=1.4, soft=0), T=P([-1, -1, 15, 13], (3, 14), z=2, th=2, r=1.8, soft=0, thin=1))
    f = lambda i, **k: dict(fx=feet(i), **k)
    mob(name, Mob('sandScorpion', dict(at=(11, 17), foot=(13, 24), th=4, soft=0), P_, recolor=recolor, noink=[('T', 'B')]), dict(idle=[dict(B=(0, 0), T=(0, BOB[i - 1]), C=(0, BOB[i]), D=(0, BOB[i - 3])) for i in range(8)], run=[f(i, B=(0, (0, 1, 0, 0)[i % 4]), T=(0, (0, 0, 1, 0)[i % 4] - (0, 1, 0, 0)[i % 4]), C=(r0(sn(i)), 0), D=(r0(-sn(i)), 0)) for i in range(8)],
        attack=[dict(B=(-1, 0), T=(0, 0, .18), D=(1, 1)), dict(B=(-2, 0), T=(0, 0, .32), D=(1, 2), C=(1, 1)), dict(B=(3, 0), T=(3, 2, -.55), D=(1, 0)), dict(B=(5, 0), T=(6, 1, -.95), D=(1, 0), C=(1, 0)), dict(B=(4, 0), T=(4, 1, -.7)), dict(B=(1, 0), T=(0, 0, -.2))], hit=[dict(B=(-2, 0), T=(0, 0, .2)), dict(B=(-1, 0))],
        death=[dict(B=(-2, 0), T=(0, 0, .2)), dict(B=(-3, 2), T=(0, 0, .3)), dict(B=(-3, -1), T=(0, -1, .5), sq=(1, .9)), dict(B=(-3, -2), T=(0, 0, .9), D=(1, 0), C=(1, -2), sq=(1.02, .8)), dict(B=(-3, -2), T=(0, 0, .9), D=(1, 0), C=(1, -2), sq=(1.02, .8))]))
scorpion('sandScorpion'); scorpion('desertScorpion', css('hue-rotate(-28deg) saturate(1.3) brightness(.72)'))
# ── 딱정벌레: 뿔로 들어 올린다
def beetle(name, recolor=None):
    P_ = dict(H=P([23, -1, 99, 11], (23, 9), z=2, th=2.4, r=1.8, soft=0)); f = lambda i, **k: dict(fx=feet(i, 4), **k)
    mob(name, Mob('bigBeetle', dict(at=(12, 9), foot=(14, 19), th=5, soft=0), P_, recolor=recolor, noink=[('H', 'B')]), dict(idle=[dict(B=(0, 0), H=(0, BOB[i])) for i in range(8)], run=[f(i, B=(0, (0, 1, 0, 0)[i % 4]), H=(0, (0, 0, 1, 0)[i % 4] - (0, 1, 0, 0)[i % 4])) for i in range(8)],
        attack=[dict(B=(-1, 0), H=(0, -2)), dict(B=(-3, 0), H=(0, -4)), dict(B=(4, 0), H=(1, -2)), dict(B=(6, 0), H=(1, 2)), dict(B=(4, 0), H=(0, 1)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), H=(-1, 0)), dict(B=(-1, 0))], death=[dict(B=(-2, 0)), dict(B=(-3, 3), H=(0, 1))] + [dict(B=(-3, -y), rot=1) for y in (0, 0, 0)]))
    m, A, art = MOBS[name]; A['death'][2:] = [dict(B=(-3, y), sq=(1, -1)) for y in (2, 0, 0)]      # 뒤집혀 다리를 든 채
beetle('bigBeetle'); beetle('ironBeetle', css('grayscale(.85) brightness(1.15)'))
# ── 게
P_ = dict(D=P([17, 1, 99, 14], (17, 9), z=3, th=2.4, r=1.6, soft=0))
mob('coralCrab', Mob('coralCrab', dict(at=(10, 10), foot=(12, 19), th=5, soft=0), P_), dict(idle=[dict(B=(0, 0), D=(0, BOB[i])) for i in range(8)], run=[dict(B=(0, (0, 1, 0, 0)[i % 4]), D=(0, r0(sn(i))), fx=feet(i, 4)) for i in range(8)],
    attack=[dict(B=(-1, 0), D=(-1, 1)), dict(B=(-2, 0), D=(-1, 2)), dict(B=(3, 0), D=(2, 1)), dict(B=(4, 0), D=(2, -2)), dict(B=(3, 0), D=(1, -1)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), D=(-1, 0)), dict(B=(-1, 0))], death=[dict(B=(-2, 0)), dict(B=(-3, 3))] + [dict(B=(-3, y), sq=(1, -1)) for y in (2, 0, 0)]))
# ── 말벌
P_ = dict(W=P([[(6, -1), (14, -1), (14, 9), (10, 9), (7, 3)]], (12, 8), z=0, th=1, r=.8, soft=0, thin=1)); fl = lambda i: (0, 0, 0, 0, (0, 1.05)[i % 2], 6)
mob('jungleWasp', Mob('jungleWasp', dict(at=(12, 9), foot=(12, 19), th=4, soft=0), P_), {k: [dict(d, W=fl(i)) for i, d in enumerate(l)] for k, l in dict(idle=[dict(B=(0, r0(sn(i)))) for i in range(8)], run=[dict(B=(0, r0(1.4 * sn(i)))) for i in range(8)], attack=LUNGE(), hit=HIT, death=[dict(B=(-2, 0)), dict(B=(-3, 2)), dict(B=(-3, 1), sq=(1, -1)), dict(B=(-3, 0), sq=(1.05, -.8)), dict(B=(-3, 0), sq=(1.05, -.8))]).items()})
# ── 박쥐: 앞날개는 어깨에서부터 줄째 펄럭인다
def bat(name):
    F = (3, 2, 0, -2, -3, -2, 0, 2); fl = lambda i: (lambda x, y: (0, np.where(x < 0, F[i % 8] * np.clip(-x / 11, 0, 1), 0))); far = lambda i: (0, 0, 0, 0, (0, .2, .5, .8, .95, .8, .5, .2)[i % 8], -6)
    P_ = dict(K=P([[(10, -1), (15, -1), (15.5, 6), (16, 8), (12, 8), (11, 5)]], (14, 8), z=0, th=1, r=.8, soft=0, thin=1))
    w = lambda l, o=0, s=1: [dict(d, K=far(o + i * s), fx=fl(o + i * s)) for i, d in enumerate(l)]
    mob(name, Mob(name, dict(at=(16, 8), foot=(12, 13), th=4, soft=0), P_, eyes=dict(p='B', box=[(18, 8, 1, 2)], shut=(60, 40, 70))), dict(idle=w([dict(B=(0, (0, 0, 1, 1, 2, 1, 1, 0)[i])) for i in range(8)]), run=w([dict(B=(0, (0, 0, 1, 1, 2, 1, 1, 0)[i])) for i in range(8)]), attack=w([dict(B=(-1, 1)), dict(B=(-3, 2)), dict(B=(5, 0)), dict(B=(7, -1)), dict(B=(4, 0)), dict(B=(1, 0))], 0), hit=w(HIT, 1),
        death=[dict(B=(-2, 0), eye=2), dict(B=(-3, 2), eye=2, K=(0, 0, 0, 0, .8, -6)), *[dict(B=(-3, y), K=(0, 0, 0, 0, .8, -6), sq=(1.05, q)) for y, q in ((1, -1), (0, -.8), (0, -.8))]]))
bat('bat'); bat('fireBat')
# ── 사용자가 보내 주신 검은 새: 날개를 어깨에서 입체로 돌려 친다
near = [(-1, -1), (13.6, -1), (14, 9), (16, 11), (18, 13), (20, 15), (22, 17), (24.5, 18), (25.5, 21), (21, 24.5), (17, 27), (-1, 27)]; farw = [(13.6, -1), (24, -1), (24, 17), (22, 17), (20, 15), (18, 13), (16, 11), (14, 9)]
P_ = dict(N=P([near], (24, 21), z=0, th=1.2, r=2.2, soft=0, w=1), F=P([farw], (22, 19), z=0, th=1.2, r=1.6, soft=0), T=P([7, 27, 18, 35], (18, 28), z=-1, th=1.4, r=1.4, soft=0))
FL = (0, .35, .95, 1.75, 2.35, 2.1, 1.35, .6)
def wing(i, B=(0, 0), T=0, eye=1, a=None): v = FL[i % 8] if a is None else a; return dict(B=B, N=(0, 0, 0, 0, v, 7), F=(0, 0, 0, 0, v * .92, -8), T=(0, 0, T), eye=eye)
hv = (0, 0, 1, 2, 3, 2, 1, 0)
mob('shardBird', Mob('birdFly', dict(at=(28, 22), foot=(26, 35), th=5, soft=0), P_, eyes=dict(p='B', box=[(33, 18, 3, 3)]), noink=[('N', 'B'), ('T', 'B')]), dict(idle=[wing(i, (0, hv[i]), .06 * sn(i)) for i in range(8)], run=[wing(i, (0, hv[i]), .1 * sn(i)) for i in range(8)],
    attack=[wing(0, (-1, 2), .1), wing(0, (-3, 4), .2), wing(3, (5, 0), -.1), wing(4, (8, -2), -.1), wing(5, (5, 0)), wing(7, (1, 0))], hit=[wing(2, (-2, 0), .2, 2), wing(3, (-1, 0), 0, 2)], death=[wing(1, (-2, 0), .2, 2), wing(0, (-3, 3), .3, 2), wing(2, (-4, 0), .1, 2, 1.0), wing(2, (-4, -1), .0, 2, 1.35), wing(2, (-4, -1), 0, 2, 1.35)]))
# ── 감시안
def gaze(i, a=3.4, o=0): return lambda x, y: (0, np.where(np.abs(x - o) > 7, a * sn(i) * (np.abs(x - o) - 7) / 7, 0))
mob('watcherEye', Mob('watcherEye', dict(at=(15, 7), foot=(15, 14), th=5, soft=0), {}), dict(idle=[dict(B=(0, r0(-sn(i))), fx=gaze(i)) for i in range(8)], run=[dict(B=(0, r0(-1.4 * sn(i))), fx=gaze(i, 4)) for i in range(8)], attack=[dict(d, fx=gaze(i + 1, 3.4, d['B'][0]), **({'sq': (1.1, .9)} if i == 1 else {})) for i, d in enumerate(LUNGE(.7))], hit=[dict(B=(-2, 0), sq=(.92, 1.08), fx=gaze(2, 3.4, -2)), dict(B=(-1, 0), fx=gaze(1, 3.4, -1))], death=[dict(B=(-2, 0), fx=gaze(2, 4, -2)), dict(B=(-3, 2), fx=gaze(6, 4, -3))] + [dict(B=(-3, 0), sq=q, fx=gaze(6, 3, -3)) for q in ((1.1, .85), (1.2, .6), (1.2, .6))]))
# ── 부풀이 · 유령: 아래쪽만 살랑인다
def sway(i, h, a=1.2): return lambda x, y: (np.where(y < h, a * np.sin(i / 8 * TAU + y * .9) * (h - y) / h, 0), 0)
def float_(name, img, at, eyes, h, up='B', recolor=None, shut=None):
    sq = lambda i, a=.05: (1 + a * sn(i), 1 - a * sn(i))
    soft(name, img, at, eyes, dict(idle=[dict(B=(0, r0(sn(i))), fx=sway(i, h)) for i in range(8)], run=[dict(B=(0, r0(1.3 * sn(i))), fx=(lambda f: lambda x, y: (f(x, y)[0] - np.where(y < h, (h - y) / h * 1.6, 0), 0))(sway(i, h))) for i in range(8)], attack=[dict(sq=(1.08, .92)), dict(B=(-1, 0), sq=(1.18, .86)), dict(B=(3, 1), sq=(.88, 1.1)), dict(B=(4, 0), sq=(.95, 1.03)), dict(B=(3, 0)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), sq=(.92, 1.06), eye=2), dict(B=(-1, 0), eye=2)],
        death=[dict(B=(-2, 0), sq=(1.1, 1.05), eye=2), dict(B=(-2, 2), sq=(1.15, 1.05), eye=2), dict(B=(-2, 0), sq=(1.15, .75), eye=2), dict(B=(-2, 0), sq=(1.3, .45), eye=2), dict(B=(-2, 0), sq=(1.35, .3), eye=0)]), recolor=recolor, shut=shut)
float_('gasBloat', 'gasBloat', (9, 8), [(9, 6, 1, 2), (12, 6, 1, 2)], 5); float_('jellyfish', 'gasBloat', (9, 8), [(9, 6, 1, 2), (12, 6, 1, 2)], 5, recolor=lambda c: css('hue-rotate(118deg) saturate(.75) brightness(.95)')(c) if not (c[0] > 180 and c[1] < 170) else c)
float_('shadeWraith', 'shadeWraith', (10, 9), [(10, 6, 1, 2), (13, 6, 1, 2)], 7, shut=(120, 220, 235))
# ── 정령: 꼬리 불 · 물 · 바람 · 잎이 너울거리고 얼굴은 반듯하다
def spirit(name, img, at, eyes, hi, recolor=None):
    w = lambda i, a=1.1: (lambda x, y: (0, np.where(x < hi, a * np.sin(x / 9 * TAU + i / 8 * TAU) * np.clip((hi - x) / 5, 0, 1), 0)))
    soft(name, img, at, eyes, dict(idle=[dict(B=(0, r0(sn(i))), fx=w(i)) for i in range(8)], run=[dict(B=(0, r0(1.2 * sn(i))), fx=w(i, 1.6)) for i in range(8)], attack=[dict(d, fx=w(i * 2, 1.5)) for i, d in enumerate(LUNGE())], hit=[dict(d, fx=w(3)) for d in HIT], death=[dict(B=(-2, 0), eye=2), dict(B=(-3, 2), eye=2, fx=w(2, 2))] + [dict(B=(-3, 0), sq=q, eye=e) for q, e in (((1, .75), 2), ((1.05, .45), 0), ((.8, .25), 0))]), recolor=recolor, shut=(60, 50, 80))
spirit('fireSpirit', 'fireSpirit', (12, 9), [(15, 10, 1, 2), (18, 10, 1, 2)], 2); spirit('waterSpirit', 'waterSpirit', (11, 8), [(14, 9, 1, 2), (17, 9, 1, 2)], 2); spirit('windSpirit', 'windSpirit', (12, 9), [(16, 10, 1, 2), (19, 10, 1, 2)], 2); spirit('petalSprite', 'petalSprite', (14, 10), [(16, 11, 1, 2), (19, 11, 1, 2)], 0)
# ── 슬라임 (hopAtk: 걷기 여섯 장 = 웅크림 · 튀어 오름 · 오르기 · 꼭대기 · 내려오기 · 착지)
def slime(name, img, eyes, recolor=None):
    s = lambda x, y, e=1, B=(0, 0): dict(sq=(x, y), B=B, eye=e)
    soft(name, img, (8, len(src(img)) // 2), eyes, dict(idle=[s(1 + .07 * max(0, sn(i)), 1 - .1 * max(0, sn(i))) for i in range(8)], run=[s(1.2, .76), s(1.05, .95), s(.86, 1.14), s(.95, 1.05), s(.9, 1.1), s(1.24, .72)], attack=[s(1.14, .84), s(1.28, .68), s(.84, 1.2, 1, (4, 3)), s(1.0, 1.0, 1, (5, 0)), s(1.18, .8, 1, (3, 0)), s(1, 1, 1, (1, 0))], hit=[s(.88, 1.1, 2, (-2, 0)), s(1.05, .95, 2, (-1, 0))], death=[s(.9, 1.1, 2, (-1, 0)), s(1.15, .85, 2, (-1, 0)), s(1.35, .55, 2, (-1, 0)), s(1.5, .36, 0, (-1, 0)), s(1.6, .24, 0, (-1, 0))]), recolor=recolor)
slime('slime', 'slime', [(6, 3, 2, 2), (11, 3, 1, 2)]); slime('spikeSlime', 'spikeSlime', [(6, 7, 2, 2), (11, 7, 1, 2)]); slime('mirrorSlime', 'mirrorSlime', [(6, 7, 2, 2), (11, 7, 1, 2)], css('grayscale(.85) brightness(1.45)'))
# ── 버섯
def shroom(name, recolor=None):
    P_ = dict(H=P([-1, -1, 99, 7], (7, 6), z=2, th=4, r=.5, soft=0, thin=1)); f = lambda H=(0, 0), B=(0, 0), **k: dict(H=H, B=B, **k)
    mob(name, Mob('shroom', dict(at=(7, 11), foot=(7, 15), th=3, soft=0), P_, eyes=dict(p='B', box=[(6, 9, 1, 2), (8, 9, 1, 2)]), recolor=recolor), dict(idle=[f((0, BOB[i])) for i in range(8)], run=[f((0, (0, 0, -1, 0, 0, 0, -1, 0)[i]), ((0, 0, 0, 0)[i % 4], (0, 1, 2, 1, 0, 1, 2, 1)[i]), sq=((1.08, .92) if i % 4 == 0 else (1, 1))) for i in range(8)], attack=[f((0, -1)), f((0, -2), (-2, 0), sq=(1.1, .9)), f((1, 0), (3, 3)), f((1, -1), (5, 0)), f((0, -1), (3, 0)), f((0, 0), (1, 0))], hit=[f((-1, 0), (-2, 0), eye=2), f(B=(-1, 0), eye=2)],
        death=[f((-1, 0), (-2, 0), eye=2), f((0, 0), (-2, 2), eye=2), f((0, -1), (-2, 0), sq=(1.08, .85), eye=2), f((0, -3), (-2, 0), sq=(1.15, .7), eye=2), f((0, -3), (-2, 0), sq=(1.2, .6), eye=2)]))
shroom('shroom'); shroom('toxShroom', css('hue-rotate(280deg) saturate(1.1)'))
# ── 식인꽃: 위턱 · 아래턱으로 문다
def lean(k): return lambda x, y: (k * np.clip(y, 0, 30) / 24, 0)      # 뿌리는 그대로 두고 줄기째 휜다
def plant(name, recolor=None):
    P_ = dict(J=P([[(11.5, 13), (99, 12), (99, 21), (11, 21)]], (14, 14), up='H', z=1, th=2.6, r=1.8, soft=0), H=P([[(12, -1), (99, -1), (99, 13), (11.5, 13), (12.5, 8), (15, 4)]], (13, 12), z=2, th=2.6, r=1.8, soft=0))
    f = lambda H=(0, 0), J=(0, 0), B=(0, 0), **k: dict(H=H, J=J, B=B, **k)
    mob(name, Mob('vineSpirit', dict(at=(10, 20), foot=(12, 30), th=2.6, soft=0), P_, recolor=recolor, noink=[('H', 'J'), ('H', 'B'), ('J', 'B')]), dict(idle=[f((0, BOB[i])) for i in range(8)], run=[f((r0(sn(i)), UP[i] - 1), (0, 0), (0, 0)) for i in range(8)], attack=[f((0, 0), (0, -1), fx=lean(-2)), f((0, 1, .1), (0, -1, -.3), fx=lean(-4)), f((1, 0), (0, -1, -.2), fx=lean(5)), f((1, -1, -.1), (0, 2, .22), fx=lean(8)), f((1, -1), (0, 1, .1), fx=lean(5)), f(fx=lean(1))], hit=[f(fx=lean(-3)), f(fx=lean(-1))], death=[f((0, 0), fx=lean(-3)), f((0, 1, .1), (0, -1, -.2), fx=lean(-4)), f((1, -1), fx=lean(3), sq=(1, .85)), f((1, -2, -.1), fx=lean(7), sq=(1.05, .62)), f((1, -2, -.1), fx=lean(8), sq=(1.08, .5))]))
plant('vineSpirit'); plant('thornSprite', css('hue-rotate(-30deg) saturate(1.2)'))
# ── 바다뱀: 목을 뒤로 젖혔다 문다
P_ = dict(H=P([24, -1, 99, 13], (27, 13), z=2, th=3, r=2.4, soft=0)); wv = lambda i, a: wave(a, 20, -i / 8 * TAU, hi=2)
mob('seaSerpent', Mob('seaSerpent', dict(at=(18, 18), foot=(20, 25), th=3, soft=0), P_, eyes=dict(p='H', box=[(35, 7, 1, 2)]), noink=[('H', 'B')]), dict(idle=[dict(B=(0, 0), H=(0, BOB[i]), fx=wv(i, 1)) for i in range(8)], run=[dict(B=(0, 0), H=(r0(sn(i)), UP[i] - 1), fx=wv(i, 2)) for i in range(8)], attack=[dict(B=(-1, 0), H=(-2, 0)), dict(B=(-2, 0), H=(-3, 1, .12)), dict(B=(3, 0), H=(3, 0)), dict(B=(5, 0), H=(4, -2, -.12)), dict(B=(3, 0), H=(1, -1)), dict(B=(1, 0))], hit=[dict(B=(-2, 0), H=(-1, 0), eye=2), dict(B=(-1, 0), eye=2)], death=[dict(B=(-2, 0), H=(-1, 0), eye=2), dict(B=(-2, 1), H=(-1, 1), eye=2), dict(B=(-2, 0), H=(1, -2), sq=(1.02, .9), eye=2), dict(B=(-2, 0), H=(2, -3), sq=(1.05, .72), eye=2), dict(B=(-2, 0), H=(2, -3), sq=(1.08, .6), eye=2)]))
if __name__ == '__main__': run()
