"""25층 용암 거북 동작 (lavaTurtle · u_turtle3): 사용자 그림(서기 첫 장면 · 말린 몸)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 (tools/boss_puff.py Puppet)
  python3 tools/boss_turtle.py [보기.png [줄,줄 [배]]]"""
from boss_puff import *
setup(104, 80, 50, 62, {'rk': ['#0e0706', '#311e1e', '#4c2f31', '#6b413f', '#8a5650'], 'lv': ['#4c2f31', '#6d241d', '#b83b26', '#e35629', '#f38736', '#fcb749', '#ffe9a0'], 'sk': ['#4c2f31', '#6b413f', '#93473d', '#a36b58', '#d19774', '#e8bc98']}, outline=(20, 14, 18), yaw=0, pitch=0, rim=())
_h = dict(b='311e1e', c='4c2f31', d='6b413f', e='0e0706', f='93473d', g='fcb749', h='a36b58', i='6d241d', j='e35629', k='b83b26', l='f38736', m='d19774')
_c = dict(e=('rk', 0), b=('rk', 1), c=('rk', 2), d=('rk', 3), i=('lv', 1), k=('lv', 2), j=('lv', 3), l=('lv', 4), g=('lv', 5), f=('sk', 2), h=('sk', 3), m=('sk', 4))
PAL_ = {L.rgb('#' + v): _c[k] for k, v in _h.items()}; F_ = 'boss_lavaTurtle_motion.png'; SRC = grid(F_, (0, 0, 61, 37), PAL_); BALL = grid(F_, (0, 6 * 37, 61, 7 * 37), PAL_); AT = (30.5, 35.0)
def lab(x, y):
    if x <= 13 and y >= 23: return 'T'
    if 13 <= x <= 20 and y >= 26 and not (y <= 27 and x >= 20): return 'B'
    if 30 <= x <= 38 and y >= 25 and not (x >= 37 and y <= 30): return 'F'
    if x >= 38 and y >= 20: return 'J' if y >= 27 and x >= 41 else 'H'
    return 'S'
LAB = label(SRC, lab); BL = label(BALL, lambda x, y: 'O')
bx = [(x, y) for y in range(37) for x in range(61) if BL[y][x] == 'O']; BC = (sum(x for x, _ in bx) / len(bx) + .5, sum(y for _, y in bx) / len(bx) + .5)
TREE = {
    'S': dict(at=(29, 30), ext=[(29, 25, 15, 6), (36, 20, 10, 6)], dep=(0, 9)),
    'H': dict(up='S', at=(39, 24), ext=(38, 24, 5, 4), dep=(7, 5)), 'J': dict(up='H', at=(40.5, 27), ext=(41, 27, 2.5, 1.6), dep=(7, 4.6)),
    'F': dict(up='S', at=(33.5, 26), ext=(33.5, 25, 3.2, 2.6), dep=(8, 3.6), w=.25), 'B': dict(up='S', at=(17, 27), ext=(18, 26, 3.6, 3.6), dep=(8, 3.4), w=.25),
    'f': dict(src='F', up='S', at=(33.5, 26), ext=(33.5, 24, 3.6, 4), dep=(-5, 3.4), w=.25, off=(5.5, .6), dark=1), 'b': dict(src='B', up='S', at=(17, 27), ext=(18, 26, 3.6, 3.6), dep=(-5, 3.2), w=.25, off=(4.5, .6), dark=1),
    'T': dict(up='S', at=(14, 28), ext=(14.5, 28, 2, 1.6), dep=(0, 1.8)),
}
FLP = grid(F_, (0, 9 * 37, 61, 10 * 37), PAL_)      # 뒤집힌 몸: 배가 보이는 원래 그림
def lab2(x, y):
    if 13 <= x <= 23 and y <= 21 and not (x >= 22 and y >= 18): return 'A'
    if 28 <= x <= 38 and y <= 22: return 'C'
    if x >= 41 and y <= 17: return 'D'
    if x <= 13 and y <= 28: return 'E'
    if x >= 41 and y >= 18 or x >= 39 and y >= 23 and y <= 25: return 'K'
    return 'U'
FL2 = label(FLP, lab2); P2 = Puppet(FLP, FL2, (30.5, 36.0), {'U': dict(at=(29, 33), ext=[(28, 26, 15, 8), (38, 24, 6, 5)], dep=(0, 8)), 'D': dict(up='U', at=(44, 19), ext=(44, 19, 2.6, 3), dep=(-3, 3)), 'K': dict(up='U', at=(42, 25), ext=(41, 25, 4, 4), dep=(4, 5)),
    'A': dict(up='U', at=(18, 21), ext=(18, 21, 3.6, 3), dep=(5, 3.6)), 'C': dict(up='U', at=(33, 22), ext=(33, 22, 3.6, 3), dep=(5, 3.6)), 'E': dict(up='U', at=(13, 25), ext=(13.5, 25, 2.6, 3), dep=(3, 3.4))})
PP = Puppet(SRC, LAB, AT, TREE, dict(hot=0, flip=None, ball=0, spin=0.0, sh=0.0, gd=1, mo=0.0)); q = PP.pose
OB = Puff(BALL, BL, 'O', BC, None, (0, 13)); LV, RK = L.MATS.index('lv'), L.MATS.index('rk')
def build(P):
    hot = P['hot']
    def mk(k, t, m):
        if k == 'H' and P['sh'] < 0: return t, m
        return np.where(m == LV, np.clip(t + int(round(hot)), 0, 6), t), m
    if P['flip']: return P2.parts({**P2.pose(**P['flip'])})[0], None
    if P['ball'] >= .5:
        r = 15.2; c = V(P['S'][0], r + P['S'][1], 0); f, o, Q, R_ = OB.part((V(0, 0, 0), np.eye(3)), (c, rz(P['spin']))); return [([(lambda p: f[0][0](p), f[0][1], lambda p, tn, mi: mk('O', *f[0][2](p, tn, mi)))], o, Q, R_)], None
    p, J = PP.parts(P, mark=mk)
    if P['mo'] > .1: o, Q = J['H']; p.append(([(ell((5.5, -3.4, 0), (4.4, 2.6, 3.6)), 'lv', ink((lambda x, y, z: x > -99, 2, None), (lambda x, y, z: x < 6, 3, None), (lambda x, y, z: x < 3.4, 5, None)))], o, Q, 12))      # 벌린 입 속
    return (ground(p) if P['gd'] else p), J
_i = {k: i for i, k in enumerate(TREE)}; L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('HJ', 'ST')} | {(_i['H'], 8), (_i['J'], 8)}
def tip(P): o, Q = PP.joints(P)['H']; return o + Q @ V(11.5, -3.4, 0)
def render(P): return L.down(*L.march(build(P)[0]))[0]
A, beat = {}, {}
def go(n, wind, hit, back=1):
    A[n] = seq(q(), *wind, *hit, (q(), back))[1:]; beat[n] = sum(1 + (w[1] if isinstance(w, tuple) else 0) for w in wind)
def tuck(k, **e): return q(S=(0, -4.4 * k), H=(-9 * k, -1.5 * k, 0, 0, 0, -13 * k), J=(0, 0), F=(-1 * k, 3 * k, 0, 0, 0, -11 * k), f=(-3 * k, 3 * k, 0, 0, 0, -3 * k), B=(3 * k, 3 * k, 0, 0, 0, -11 * k), b=(0, 3 * k, 0, 0, 0, -3 * k), T=(5 * k, 0, 0, 0, 0, -3 * k), **e)
def frames():
    sn = lambda i, n, o=0: sin((i / n + o) * TAU)
    A['idle'] = [q(S=(0, .5 * sn(i, 6)), H=(0, .4 * sn(i, 6, -.15), .035 * sn(i, 6, -.2)), T=(0, 0, .14 * sn(i, 6))) for i in range(6)]
    leg = lambda i, o: (sn(i, 8, o) * .8, max(0, cos((i / 8 + o) * TAU)) * 2.2, .42 * sn(i, 8, o))
    A['run'] = [q(S=(0, .6 * abs(sn(i, 8)), .03 * sn(i, 8)), H=(.6 * sn(i, 8, .1), .5 * sn(i, 4), .05 * sn(i, 8, .2)), T=(0, 0, .2 * sn(i, 8)), F=leg(i, 0), f=leg(i, .5), B=leg(i, .55), b=leg(i, .05)) for i in range(8)]
    up = dict(S=(-3, 5, .42), F=(3, 6, .9), f=(5, 7, 1.0), B=(0, 0, .1), b=(0, 0, .1), T=(0, 0, -.3))
    go('slam', [q(S=(-1, -1, .02), H=(-2, 0, .1)), (q(**up, H=(1, 0, .1), J=(0, 0, -.45), mo=1, hot=1), 2)], [q(S=(2, -2.6, -.14), H=(2, -1, -.12), J=(0, 0, -.2), F=(5, 0, .3), f=(5, 0, .3), hot=1), q(S=(2, -3, -.12), H=(1.6, -1, -.06), F=(5, 0, .3), f=(5, 0, .3)), q(S=(1, -1.4, -.04), H=(.6, 0, 0), F=(3, 0, .15), f=(3, 0, .15))])
    go('bash', [q(S=(-3, -2, -.03), H=(-5, -.6, -.1, 0, 0, -2), F=(1, 0, .15), f=(1, 0, .15), B=(-1, 0, -.1)), (q(S=(-5, -2.8, -.05), H=(-7, -.6, -.18, 0, 0, -3), F=(2, 0, .25), f=(2, 0, .25), B=(-2, 0, -.15), b=(-2, 0, -.15), T=(0, 0, .5)), 1)], [q(S=(4, 1.2, .05), H=(4, .6, .06), F=(5, 2.4, .5), f=(4, 2, .5), B=(-1, 0, -.5), b=(0, 0, -.45), T=(0, 0, -.3)), q(S=(5, 0, .02), H=(5, .4, .02), F=(6, .6, .4), f=(5, .4, .3), B=(0, 0, -.45), b=(1, 0, -.4))])
    bl = lambda i: q(S=(-.6 * (i % 2), -.8, .02), H=(3.4 - .7 * (i % 2), .6 + .5 * (i % 2), .10 + .04 * (i % 3)), J=(0, 0, -.55 - .08 * (i % 2)), mo=1, hot=1 + i % 2, F=(1.5, 0, .1), f=(1.5, 0, .1))
    go('breath', [q(H=(-2, 1.6, .2), S=(-1, 0, .04)), (q(H=(-5, 3, .34, 0, 0, -1), S=(-2.4, .6, .10), hot=1, T=(0, 0, -.3)), 1)], [bl(i) for i in range(4)])
    go('orbs', [q(S=(0, -2.6), H=(-3, -1, -.14)), (q(S=(0, -3.8), H=(-5, -1, -.2, 0, 0, -3), hot=1, F=(-1, 0, -.1), B=(1, 0, .1)), 1)], [q(S=(0, 3, .06), H=(1, 2.4, .34), J=(0, 0, -.6), mo=1, hot=2, T=(0, 0, -.5)), q(S=(0, 2, .05), H=(1, 2, .3), J=(0, 0, -.5), mo=1, hot=1, T=(0, 0, -.4))])
    A['charge'] = [tuck(.5), tuck(1.0, hot=1), q(ball=1, spin=.3, S=(-2, -.6), hot=1), *[q(ball=1, spin=-i * TAU / 8, S=(0, .8 * abs(sn(i, 4))), hot=1) for i in range(8)], tuck(.8), tuck(.35)]; beat['charge'] = 3
    go('spikes', [q(S=(-2, 1, .12), F=(3, 5, .6), H=(-1, 1, .1)), q(S=(-3, 2.4, .2), F=(4, 9, 1.0), f=(0, 0, 0), H=(-1, 1.4, .14), J=(0, 0, -.2), mo=1, hot=1)], [q(S=(1.4, -2, -.08), F=(5.4, 0, .25), H=(1.4, -1, -.16), hot=2), q(S=(1, -1.4, -.05), F=(5, 0, .2), H=(1, -.6, -.1), hot=1)])
    go('rocks', [q(S=(0, -2.4), H=(-2, -.6, 0)), q(S=(0, 6, .04), F=(0, 5, -.2), f=(0, 5, -.2), B=(0, 5, .2), b=(0, 5, .2), H=(0, 1, .2), T=(0, 0, -.4))], [q(S=(0, -4.4), H=(1.5, -1.6, -.1), F=(2, 0, .2), f=(2, 0, .2), B=(-2, 0, -.2), b=(-2, 0, -.2), T=(0, 0, .4)), q(S=(0, -3), H=(1, -1, -.06), F=(1.4, 0, .15), f=(1.4, 0, .15), B=(-1.4, 0, -.15), b=(-1.4, 0, -.15))])
    go('bombs', [q(S=(0, -2, -.04), H=(-2, -1.6, -.2), hot=1), (q(S=(1, -3.6, -.12), H=(-4, -1.6, -.3, 0, 0, -2), hot=2, B=(0, 1, 0)), 1)], [q(S=(-1, 2.6, .10), H=(0, 1.6, .2), hot=2, T=(0, 0, -.5)), q(S=(0, -1.6, 0), H=(-1, -.6, -.1), hot=1), q(S=(-.6, 1.6, .06), H=(0, 1, .14), hot=2)])
    go('erupt', [q(S=(0, -2.4), H=(-4, -1, -.1, 0, 0, -3), hot=1), (tuck(.7, hot=1), 1), tuck(.85, hot=2), tuck(.7, hot=2)], [q(S=(0, 5, .04), H=(2, 2, .3), J=(0, 0, -.6), mo=1, hot=2, F=(2, 1.4, .3), f=(2, 1.4, .3), B=(-2, 1.4, -.3), b=(-2, 1.4, -.3), T=(0, 0, -.6)), q(S=(0, 2, .02), H=(1, 1.4, .2), J=(0, 0, -.4), mo=1, hot=1, F=(1.4, 0, .2), B=(-1.4, 0, -.2))])
    go('crawl', [q(S=(-2, .6, .08), F=(1, 3, .3), f=(1, 3, .3), H=(-2, .6, .1)), (q(S=(-4, 3, .28), F=(1, 8, .5), f=(2, 9, .6), H=(-2, 1, 0), hot=1, B=(0, 0, .1), b=(0, 0, .1)), 1)], [q(S=(4, -3, -.16), F=(8, 0, .5), f=(8, 0, .5), H=(3, -1.6, -.24), J=(0, 0, -.35), mo=1, hot=2, B=(1, 0, -.3), b=(1, 0, -.3), T=(0, 0, -.4)), q(S=(3.4, -2.6, -.12), F=(7.4, 0, .45), f=(7.4, 0, .45), H=(2.4, -1.2, -.18), hot=1, B=(.6, 0, -.25), b=(.6, 0, -.25))])
    iw = lambda i: q(S=(-1 - .4 * (i % 2), .4 * i, .03), H=(2.6 + .4 * (i % 2), .8, .06 + .02 * i), J=(0, 0, -.62 - .06 * (i % 2)), mo=1, hot=i // 2, F=(2.4, 0, .2), f=(2.4, 0, .2), B=(1, 0, .1))
    go('inhale', [q(H=(1, .5, .05), J=(0, 0, -.3), mo=1), iw(0), iw(1), iw(2), iw(3), iw(4), q(S=(-3, 1.6, .08), H=(-3, 1, .1, 0, 0, -1), hot=2, F=(2, 0, .2), f=(2, 0, .2))], [q(S=(3, -1, -.02), H=(5, .4, .04), J=(0, 0, -.7), mo=1, hot=2, B=(0, 0, -.3), b=(0, 0, -.3)), q(S=(1.6, -.6, 0), H=(3, .3, .03), J=(0, 0, -.4), mo=1, hot=1)])
    A['shellIn'] = [tuck(k) for k in (.3, .65, 1.0, 1.0)]
    fl = lambda i, n=6: q(flip=dict(U=(0, .8, .07 * sn(i, n)), A=(0, 0, .42 * sn(i, 3)), C=(0, 0, .42 * sn(i, 3, .5)), D=(0, 0, .5 * sn(i, 3, .25)), E=(0, 0, .5 * sn(i, 3, .75)), K=(0, .5 * sn(i, 3), .22 * sn(i, 3, .4))))
    A['flail'] = [fl(i) for i in range(6)]
    A['flipUp'] = [q(ball=1, spin=2.6, S=(1, 0)), q(ball=1, spin=1.3, S=(2, 5)), q(ball=1, spin=.2, S=(1, 2)), tuck(.8), tuck(.3)]
    A['hit'] = [q(S=(-3, 1, .14), H=(-2, 2, .4), J=(0, 0, -.5), mo=1, F=(2, 2, .5), f=(1, 1, .3)), *[q(S=(0, -2.4, -.02), H=(1, -2.4 + .4 * k, -.3 + .05 * k), J=(0, 0, -.2), hot=-1, F=(1, 0, .15), B=(-1, 0, -.15)) for k in (0, 1, .4)]]
    fallen = dict(F=(4, 0, .55), f=(4, 0, .5), B=(-3, 0, -.5), b=(-3, 0, -.4), T=(0, -2, .5))
    A['death'] = [q(S=(-3, 3, .3), H=(-1, 2, .4), J=(0, 0, -.6), mo=1, hot=1, F=(2, 6, .6), f=(2, 6, .7)), q(S=(0, -1, .04), H=(1, 0, .05), J=(0, 0, -.4), mo=1), q(S=(0, -4, -.03), H=(2, -1.6, -.2), J=(0, 0, -.2), hot=-1, **fallen), q(S=(0, -5.4, -.02), H=(2.4, -2, -.26), hot=-2, **fallen), q(S=(0, -5, -.02), H=(2.4, -1.8, -.24), hot=-3, **fallen), q(S=(0, -5.4, -.02), H=(2.4, -2, -.26), hot=-3, **fallen)]
    return A
A = frames()
class M: pass
M.beat = beat
if __name__ == '__main__': main(render, A, 'turtle3', 'u_turtle3', tip=tip)
