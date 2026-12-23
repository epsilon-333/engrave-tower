"""얼음 오우거 동작: 사용자 그림(걷기 첫 장면 · mon_line.py로 다듬은 것)을 부위로 나눠 그 윤곽과 색 그대로 부풀린 입체 (tools/boss_puff.py Puppet)
  python3 tools/mob_ogre3.py 보기.png [줄,줄 [배]]"""
from boss_puff import *
setup(92, 68, 44, 60, {'ic': ['#1c2a4b', '#283c6c', '#42588b', '#657fbc', '#7b95d4', '#9bafdd', '#adc3f3', '#cee0fa'], 'cl': ['#222230', '#383440', '#4f4a5a', '#625c70']}, outline=(34, 34, 34), yaw=0, pitch=0, rim=())
ART = '''
.....................................
.....................................
....................#####............
...................#fffff##..........
..................#ffffffff#.........
.................##fffffffff#........
.......#########hhfffbbbbbbf#........
.....#aaaaaaaab#hbbffbbbbbbbb#.......
....#ebbbbbbbbb##bbbfbbbbbbbb#.......
....#ebbbeebbbbf#bbbfbbbbbbbb##......
....#geeejjbbbb##bbbfbbbbbbb####.....
..#####..hjjjj##hbbbffbbbbbb###b#....
..#######.hjj##gbbbbbffbbbbbb##bb#...
..#bbbbbb#####fdhbbbbbbfffffb##bb#...
.#ibbbbbbf##gfffdbbbbbbbfggg##bbbb#..
#bbbbbbbbbb#gcfffdbbbbbbbbb##hbbbb#..
#bbbbbbbbbb#gcccffdbbbbbbb##hjjbbbb#.
#bbbbbbbbbb##gccccdddhhhh##ghhhbbbbg#
#bbbbbbbbmm#####ccccdddd#..#hhhhbbbb#
#bbbbbbmm###jij##ccccccc#...#hghhbbb#
.#bbbmmmm###bbbj##ccccccc#...#ghhhhh#
.#mmmmmmm##bbbbjh#cccccc##....#hhhh#.
..########bbbbbjh#ccccc###.....#hh#..
.......##bbbbbhh###cccc#fh#.....##...
.......#bbbbbhg#...#c##fhh#..........
.......#bbbbbb##....###hhhh#.........
......#bbbbbbbb#....#ghhhhhh#........
.......########......#######.........'''.strip('\n').split('\n')
K_ = dict(m=('ic', 4), i=('ic', 6), g=('ic', 1), d=('ic', 1), f=('ic', 2), h=('ic', 3), j=('ic', 3), e=('ic', 6), b=('ic', 6), a=('ic', 7), c=('cl', 2))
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
    'B': dict(at=(19, 17), ext=[(18.6, 11.4, 6.2, 6), (18, 15, 5.5, 3.4)], dep=(0, 6), soft=8),
    'C': dict(up='B', at=(18, 16), ext=(18, 17, 4, 2), dep=(.4, 5), w=1),
    'H': dict(up='B', at=(20, 12), ext=[(23.5, 8, 4.4, 5.4), (25.4, 9, 2.4, 3)], dep=(2.4, 6), soft=8),
    'R': dict(up='B', at=(28.5, 12), ext=[(29, 14, 2.6, 4), (27.5, 13, 2.4, 2.4)], dep=(-4, 4.4), soft=8),
    'J': dict(up='B', at=(22, 20), ext=(22.6, 21, 2.6, 4), dep=(-4, 3.6), w=0, soft=8),
    'G': dict(up='B', at=(14, 19), ext=(14, 19.5, 2.8, 3.2), dep=(4, 4), w=0, soft=8),
    'S': dict(up='B', at=(14, 8), ext=(11, 8.6, 4.4, 3.2), dep=(6, 5), soft=8),
    'L': dict(up='S', at=(7, 12), ext=(5.4, 14.6, 4.6, 4.8), dep=(8.5, 5.6), soft=8),
}
PP = Puppet(SRC, LAB, AT, TREE, dict(eye=1, gd=1))
for v in PP.P.values(): v.kl = 0      # 명암은 부위에 붙어 다닌다: 돌 때마다 색이 바뀌어 지지직거리지 않게
q = PP.pose; _i = {k: i for i, k in enumerate(TREE)}
L.NOINK |= {tuple(sorted((_i[a], _i[b]))) for a, b in ('BC', 'BH')}
EYE = V(24.5 - AT[0], AT[1] - 9.0, 8.6); INK_ = np.array([34, 34, 34])
def tidy(img, part):
    """바깥 외곽선을 걷고 → 혹(2×2 덩이에 못 드는 칸) 깎기 · 파인 칸 메우기 → 외곽선 한 겹"""
    on = img[..., 3] > 0; ink = on & (img[..., :3] == INK_).all(-1); sh = lambda m, a, b: np.roll(np.roll(m, a, 0), b, 1); N = ((0, 1), (1, 0), (0, -1), (-1, 0))
    on &= ~(ink & np.logical_or.reduce([~sh(on, a, b) for a, b in N])); q = np.logical_or.reduce([sh(on & sh(on, a, 0) & sh(on, 0, b) & sh(on, a, b), c, d) for a, b in ((1, 1),) for c in (0, -1) for d in (0, -1)]); on &= q
    out = np.where(on[..., None], img, 0).astype(np.uint8); pt = np.where(on, part, -1)
    for y, x in zip(*np.nonzero(~on & (sum(sh(on, a, b).astype(int) for a, b in N) >= 3))):
        a, b = next((a, b) for a, b in N if on[y - a, x - b]); out[y, x], pt[y, x], on[y, x] = out[y - a, x - b], pt[y - a, x - b], True
    done = np.zeros(on.shape, bool)      # 세 칸 이하로 튀는 색 덩이는 같은 부위의 둘레 색으로 (장면마다 반짝이는 점)
    for y0, x0 in zip(*np.nonzero(on)):
        if done[y0, x0]: continue
        c = tuple(out[y0, x0, :3]); st = [(y0, x0)]; g = []; nb = {}; done[y0, x0] = True
        while st:
            y, x = st.pop(); g.append((y, x))
            for a, b in N:
                u = (y + a, x + b)
                if not on[u]: continue
                k = tuple(out[u][:3])
                if k == c: 
                    if not done[u]: done[u] = True; st.append(u)
                elif pt[u] == pt[y0, x0] and k != (34, 34, 34): nb[k] = nb.get(k, 0) + 1
        if len(g) <= 4 and nb and c != (34, 34, 34):
            for u in g: out[u][:3] = max(nb, key=nb.get)
    out[np.logical_or.reduce([sh(on, a, b) for a, b in N]) & ~on] = (*INK_, 255); return out, pt
def eyes(img, part, x, y, shut):      # 두 눈은 언제나 같은 크기(1×2 · 사이 2칸). 둘 다 얼굴 안에 온전히 들어올 때까지 안쪽으로 옮기고, 둘레는 얼굴색으로 비운다
    H = _i['H']; face = L.PAL['ic'][6]; x, y = int(round(x)), int(round(y)); E = [(0, 0), (1, 0), (3, 0), (4, 0)] if shut else [(0, 0), (0, 1), (3, 0), (3, 1)]
    ok = lambda X, Y: all(part[Y + b, X + a] == H and (img[Y + b, X + a, :3] != INK_).any() for a, b in E + [(-1, 0), (4 + shut, 0), (4 + shut, 1)])
    c = [(abs(a) + abs(b) * 1.5, a, b) for a in range(-4, 3) for b in range(-2, 3) if ok(x + a, y + b)]
    if not c: return
    _, a, b = min(c); x, y = x + a, y + b
    for a, b in E: img[y + b, x + a] = (*INK_, 255)
def render(P):
    p, J = PP.parts(P); img, part = tidy(*L.down(*L.march(ground(p)))); o, Q = J['H']; o0, Q0 = PP.J0['H']; e = o + Q @ (Q0.T @ (EYE - o0))
    if P['eye']: eyes(img, part, *scr(e), P['eye'] == 2)
    return img
A = {}
def frames():
    sn = lambda i, n, o=0: sin((i / n + o) * TAU)
    dn = (0, 0, 0, -1, -1, -1, -1, 0)      # 숨쉬기는 한 칸씩만 · 몸 → 머리 → 팔 차례로 (반 칸 움직임은 윤곽이 떨린다)
    A['idle'] = [q(B=(0, dn[i]), H=(0, dn[i - 1] - dn[i]), S=(0, dn[i - 1] - dn[i]), R=(0, dn[i - 1] - dn[i])) for i in range(8)]
    leg = lambda i, o: (3.0 * sn(i, 8, o), max(0, cos((i / 8 + o) * TAU)) * 2.4, .16 * sn(i, 8, o))
    up = (0, 1, 1, 0, 0, 1, 1, 0)
    A['run'] = [q(B=(0, up[i], -.04), H=(0, up[i - 1] - up[i], .04), G=leg(i, 0), J=leg(i, .5), S=(round(1.2 * sn(i, 8, .5)), 0, .26 * sn(i, 8, .5)), L=(0, 0, .2 * sn(i, 8, .4)), R=(0, 0, .36 * sn(i, 8)), C=(0, 0, .12 * sn(i, 8, .15))) for i in range(8)]
    w1 = q(B=(-1, -.8, .08), H=(-.5, 0, .06), S=(0, .6, -.75), L=(0, 0, -.35), R=(0, 0, .3), G=(-1, 0, 0))
    w2 = q(B=(-2.4, .6, .22), H=(-.8, .3, .10), S=(1, 2.4, -1.75), L=(0, 0, -.75), R=(.5, 0, .75), G=(-2, 0, -.05), J=(1.4, 1.2, .2), C=(0, 0, -.15))
    h1 = q(B=(5, -3.4, -.30), H=(1, -.8, -.05), S=(4, -1, -4.0), L=(0, 0, -.10), R=(-1, 0, -.6), G=(2.2, 0, -.30), J=(4, 0, .1), C=(0, 0, .25))
    h2 = q(B=(5, -3.0, -.27), H=(1, -.3, -.02), S=(4, -.7, -3.95), L=(0, 0, -.10), R=(-1, 0, -.5), G=(2.2, 0, -.30), J=(4, 0, .1), C=(0, 0, .1))
    r1 = q(B=(2.4, -1.4, -.10), H=(.5, 0, 0), S=(1, .4, -.35), L=(0, 0, .25), R=(0, 0, -.1), J=(2, 0, .05))
    mid = q(B=(2.6, 1.2, -.02), H=(.6, .2, .02), S=(3, 2.2, -2.9), L=(0, 0, -.35), R=(0, 0, .2), G=(0, 0, -.1), J=(4, 2, .25))
    A['attack'] = [w1, w2, q(**{**w2, 'B': (-2.8, .8, .25)}), mid, h1, h2, h2, r1]
    A['hit'] = [q(B=(-2.6, .6, .20), H=(-1, .6, .20), S=(0, .5, .35), L=(0, 0, .3), R=(1, 1, .7), J=(1.4, 1, .2), eye=2), q(B=(-1.2, 0, .08), H=(-.4, 0, .08), S=(0, 0, .15), R=(0, 0, .3), eye=2)]
    A['death'] = [q(B=(-2.6, .6, .22), H=(-1, .8, .25), S=(0, .5, .4), R=(1, 1, .8), J=(1.4, 1, .2), eye=2), q(B=(0, -4, -.05), H=(1, -1, -.12), S=(0, -1, .1), L=(0, 1, .1), R=(0, 0, .2), G=(-2, 0, -.5), J=(2, 0, .5), eye=2),
        q(B=(1, -6.4, -.16), H=(1.6, -2.2, -.12), S=(-1, -1, .35), L=(-1, 3.4, .1), R=(1, 1, .45), G=(-3, -1, -.3), J=(1.6, -1.4, .3), C=(0, 1, 0), eye=2)] + [q(B=(1.4, -8.4 + k, -.22), H=(2.2, -3.6, -.12), S=(-1.6, -1.8, .55), L=(-1.6, 4.4, .1), R=(1.6, 1.4, .7), G=(-3.4, -2, -.4), J=(2, -2.4, .4), C=(0, 1, 0), eye=2) for k in (0, .4)]
    return A
A = frames()
if __name__ == '__main__': main(render, A, 'iceOgre3', 'u_iceOgre3')
