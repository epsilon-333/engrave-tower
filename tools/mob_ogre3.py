"""얼음 오우거 동작: 사용자 그림(걷기 첫 장면 · mon_line.py로 다듬은 것)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 (tools/boss_puff.py Puppet)
  python3 tools/mob_ogre3.py 보기.png [줄,줄 [배]]"""
from boss_puff import *
setup(92, 68, 44, 60, {'ic': ['#1c2a4b', '#283c6c', '#42588b', '#657fbc', '#7b95d4', '#9bafdd', '#adc3f3', '#cee0fa'], 'cl': ['#222230', '#383440', '#4f4a5a', '#625c70']}, outline=(34, 34, 34), yaw=0, pitch=0, rim=())
ART = '''
....................##...............
................####ab###............
..............##ac#debbbb#...........
.............#faaaggddddd#...........
.............#bbbbbghfffd####........
.......###..###bbbdfffffddd#b#.......
......#i#a##aa##hhdbffbbbbhgg#.......
.....#aaaaaaaab#ddbbffbbbbbbb#.......
....#ebbbbbbbbb##bbbffbbbbbbbf#......
....#ebbbeebbbbf#bbbffbbb#bbb##......
....#geeejjbbbb##bbbdfbbb#bb####.....
...######hjjjj##hbbbfdfbbbbb###b#....
..#bb#####hjj##gbbbbbddbbbbbb##bb#...
..#bbbbbb#####fdhbbbbbdddggbb##bb#...
.#ibbbbbbf##gfffdbbbbbbddggg##bbbb#..
#bbbbbbbbbb#gcfffdbbbbbbbbb##hbbbb#..
#bbbbbbbbbb#gcccffdbbbbbbb##hjjbbbb#.
#bbbbbbbbbb##gccccdddhhhh##ghhhbbbbg#
#bbbbbbbbbd#####ccccdddd#..#hhhhbbbb#
#bbbbbbbj###jij##ccccccc#...#hghhbbb#
.#bbbbejj###bbbj##ccccccc#...#ghhhhh#
.#ceeejjg##bbbbjh#cccccc##....#hhhh#.
..########bbbbbjh#ccccc###.....#hh#..
.......##bbbbbhh###cccc#fh#.....##...
.......#bbbbbhg#...#c##fhh#..........
.......#bbbbbb##....###hhhh#.........
......#bbbbbbbb#....#ghhhhhh#........
.......########......#######.........'''.strip('\n').split('\n')
K_ = dict(i=('ic', 4), g=('ic', 0), d=('ic', 1), f=('ic', 2), h=('ic', 3), j=('ic', 4), e=('ic', 5), b=('ic', 6), a=('ic', 7), c=('cl', 2))
SRC = [[K_.get(c) for c in r] for r in ART]; AT = (18.5, 26.9)
HX = {2: 19, 3: 19, 4: 19, 5: 18, 6: 18, 7: 20, 8: 20, 9: 20, 10: 20, 11: 20, 12: 21, 13: 22, 14: 23}      # 두건 왼쪽 끝
def lab(x, y):
    if x >= 27 and y >= 10 and not (y < 15 and x < 29) or x >= 28 and y >= 15: return 'R'
    if x <= 14 and 5 <= y <= 12 and not (x <= 5 and y >= 11): return 'S'
    if x <= 10 and 11 <= y <= 21: return 'L'
    if 7 <= x <= 16 and y >= 19: return 'G'
    if x >= 20 and y >= 23: return 'J'
    if y in HX and x >= HX[y] or y == 1: return 'H'
    if SRC[y][x][0] == 'cl' and y >= 15: return 'C'
    return 'B'
LAB = label(SRC, lab)
TREE = {
    'B': dict(at=(19, 17), ext=[(19, 11, 6.5, 6), (18, 15, 5.5, 3.4)], dep=(0, 6)),
    'C': dict(up='B', at=(18, 16), ext=(18, 17, 4, 2), dep=(.4, 5), w=.5),
    'H': dict(up='B', at=(20, 12), ext=[(23.5, 8, 4.4, 5.4), (25.4, 9, 2.4, 3)], dep=(2.4, 6)),
    'R': dict(up='B', at=(28.5, 12), ext=[(29, 14, 2.6, 4), (27.5, 13, 2.4, 2.4)], dep=(-4, 4.4)),
    'J': dict(up='B', at=(22, 20), ext=(22.6, 21, 2.6, 4), dep=(-4, 3.6), w=.15),
    'G': dict(up='B', at=(14, 19), ext=(14, 19.5, 2.8, 3.2), dep=(4, 4), w=.15),
    'S': dict(up='B', at=(14, 8), ext=(11, 8.6, 4.4, 3.2), dep=(6, 5)),
    'L': dict(up='S', at=(7, 12), ext=(5.4, 14.6, 4.6, 4.8), dep=(8.5, 5.6)),
}
PP = Puppet(SRC, LAB, AT, TREE, dict(eye=1, gd=1))
for v in PP.P.values(): v.kl = 2.2      # 공처럼 번들거리지 않게
q = PP.pose; _i = {k: i for i, k in enumerate(TREE)}
L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('BC', 'BH')}
EYE = V(25.5 - AT[0], AT[1] - 9.0, 8.6)
def render(P):
    p, J = PP.parts(P); img, part = L.down(*L.march(ground(p))); o, Q = J['H']; o0, Q0 = PP.J0['H']; e = o + Q @ (Q0.T @ (EYE - o0))
    if P['eye']: stamp(img, part, {_i['H']}, e, [(dx, dy, '#222222') for dx in (0, 3) for dy in ((0, 1) if P['eye'] == 1 else (1,))])
    return img
A = {}
def frames():
    sn = lambda i, n, o=0: sin((i / n + o) * TAU)
    A['idle'] = [q(B=(0, .55 * sn(i, 8)), H=(.2 * sn(i, 8, -.1), .35 * sn(i, 8, -.15), .02 * sn(i, 8, -.1)), S=(0, .3 * sn(i, 8, -.1), .05 * sn(i, 8, -.1)), L=(0, 0, -.05 * sn(i, 8, -.1)), R=(0, .3 * sn(i, 8, -.1), .05 * sn(i, 8)), C=(0, 0, .04 * sn(i, 8, -.2)), eye=2 if i == 6 else 1) for i in range(8)]
    leg = lambda i, o: (3.0 * sn(i, 8, o), max(0, cos((i / 8 + o) * TAU)) * 2.4, .16 * sn(i, 8, o))
    A['run'] = [q(B=(.3 * sn(i, 8, .1), 1.1 * abs(sn(i, 8, .25)) - .5, -.05 + .05 * sn(i, 8)), H=(.4, .5 * sn(i, 4, .2), .04 * sn(i, 8, .3)), G=leg(i, 0), J=leg(i, .5), S=(1.2 * sn(i, 8, .5), .3, .30 * sn(i, 8, .5)), L=(0, 0, .25 * sn(i, 8, .4)), R=(0, 0, .42 * sn(i, 8)), C=(0, 0, .16 * sn(i, 8, .15))) for i in range(8)]
    w1 = q(B=(-1, -.8, .08), H=(-.5, 0, .06), S=(0, .6, -.75), L=(0, 0, -.35), R=(0, 0, .3), G=(-1, 0, 0))
    w2 = q(B=(-2.4, .6, .22), H=(-.8, .3, .10), S=(1, 2.4, -1.75), L=(0, 0, -.75), R=(.5, 0, .75), G=(-2, 0, -.05), J=(1.4, 1.2, .2), C=(0, 0, -.15))
    h1 = q(B=(5, -3.4, -.30), H=(1, -.8, -.05), S=(4, -1, -4.0), L=(0, 0, -.10), R=(-1, 0, -.6), G=(-1.6, 0, -.25), J=(4, 0, .1), C=(0, 0, .25))
    h2 = q(B=(5, -3.0, -.27), H=(1, -.3, -.02), S=(4, -.7, -3.95), L=(0, 0, -.10), R=(-1, 0, -.5), G=(-1.6, 0, -.25), J=(4, 0, .1), C=(0, 0, .1))
    r1 = q(B=(2.4, -1.4, -.10), H=(.5, 0, 0), S=(1, .4, -.35), L=(0, 0, .25), R=(0, 0, -.1), J=(2, 0, .05))
    mid = q(B=(2.6, 1.2, -.02), H=(.6, .2, .02), S=(3, 2.2, -2.9), L=(0, 0, -.35), R=(0, 0, .2), G=(-1.8, 0, -.1), J=(4, 2, .25))
    A['attack'] = [w1, w2, q(**{**w2, 'B': (-2.8, .8, .25)}), mid, h1, h2, h2, r1]
    A['hit'] = [q(B=(-2.6, .6, .20), H=(-1, .6, .20), S=(0, .5, .35), L=(0, 0, .3), R=(1, 1, .7), J=(1.4, 1, .2), eye=2), q(B=(-1.2, 0, .08), H=(-.4, 0, .08), S=(0, 0, .15), R=(0, 0, .3), eye=2)]
    A['death'] = [q(B=(-2.6, .6, .22), H=(-1, .8, .25), S=(0, .5, .4), R=(1, 1, .8), J=(1.4, 1, .2), eye=2), q(B=(0, -4, -.05), H=(1, -1, -.12), S=(0, -1, .1), L=(0, 1, .1), R=(0, 0, .2), G=(-2, 0, -.5), J=(2, 0, .5), eye=2),
        q(B=(1, -6.4, -.16), H=(1.6, -2.2, -.12), S=(-1, -1, .35), L=(-1, 3.4, .1), R=(1, 1, .45), G=(-3, -1, -.3), J=(1.6, -1.4, .3), C=(0, 1, 0), eye=2)] + [q(B=(1.4, -8.4 + k, -.22), H=(2.2, -3.6, -.12), S=(-1.6, -1.8, .55), L=(-1.6, 4.4, .1), R=(1.6, 1.4, .7), G=(-3.4, -2, -.4), J=(2, -2.4, .4), C=(0, 1, 0), eye=2) for k in (0, .4)]
    return A
A = frames()
if __name__ == '__main__': main(render, A, 'iceOgre3', 'u_iceOgre3')
