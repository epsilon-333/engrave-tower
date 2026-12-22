"""뿔 기사가 부리는 것들 (render/steedfx.js · 2026-12-22): 불타는 유령 군마 std(달리기 여섯 장 · 오른쪽) · 땅에서 솟는 거대한 뿔 hrn(오른쪽 뿔 · 왼쪽은 뒤집는다)
python3 tools/fx_horn.py [보기.png 이름,이름]"""
from fx_sea import *
from fx_moss import nz3
PAL = {'ar': ['#120c12', '#221820', '#382830', '#543c42', '#7a5a58'], 'hn': ['#3a2622', '#6a4434', '#a07850', '#d0b080', '#f4e4bc'], 'fi': ['#7a1808', '#c83810', '#f87820', '#ffc040', '#fff4c0']}; OU = (16, 8, 12)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
allc = lambda n, m=None: ink((lambda x, y, z: x > -99, n, m))
emb = lambda k=0: ink((lambda x, y, z: np.abs(nz3(x * .16 + k, y * .16, z * .16) - .5) < .035, 2, 'fi'))
def std(P):      # 군마: 검은 갑옷 몸 · 갈라진 틈의 불 · 이마 뿔 · 다리 넷이 뻗었다 모인다
    u = P['u']; S_(104, 80, 50, 70, yaw=.34, pitch=.12, z=.74); a = u * TAU; by = 27 + 3 * math.sin(a); tl = .12 * math.cos(a); B = rz(tl); p = []; T = V(0, by, 0)
    p.append(([(cap((-13, 0, 0), (11, 1, 0), 8.6, 9.6), 'ar', emb(1)), (rock((12, 2, 0), (7, 8.6, 8.4), .74, 3), 'ar'), (rock((-15, 1.6, 0), (7.6, 8, 8.2), .74, 4), 'ar'), (rock((-1, 7.4, 0), (8, 3, 8), .7, 5), 'hn', allc(1))], T, B, 90))
    nk = lock([(13, 5, 0), (21, 16, 0), (25, 22, 0)], 7, 4.6); p.append(([(nk, 'ar', emb(2)), (cap((24, 22, 0), (36, 15, 0), 5, 3.2), 'ar'), (rock((29, 21.4, 0), (8, 3, 4.4), .72, 6, rz(-.5)), 'hn'), (lock([(27, 26, 0), (34, 34, 0), (44, 38, 0)], 2.6, .4), 'hn'), *[(cone((22, 25, s * 3), (20, 32, s * 4), 1.9, .3), 'ar') for s in (1, -1)], *[(ell((29, 19.6, s * 4), (2, 1.6, 1.4)), 'fi', allc(4)) for s in (1, -1)]], T, B, 90))
    for i in range(6): y = 9 + i * 3.6; x = 13 + i * 2; fl = math.sin(a - i * .8) * 2; p.append(([(lock([(x, y, 0), (x - 9, y + 5 + fl, 0), (x - 17 - (i & 1) * 5, y + 5 + fl * 2, 0)], 3.4, .4), 'fi', ink((lambda q, y_, z, x=x: q > x - 5, 3, None), (lambda q, y_, z, x=x: q < x - 13, 1, None)))], T, B, 60))
    for i in range(3): fl = math.sin(a - 1 - i) * 3; p.append(([(lock([(-20, 4 - i * 2, 0), (-30, 8 + fl - i * 4, 0), (-42 + i * 4, 6 + fl * 1.8 - i * 6, 0)], 3.8, .4), 'fi', ink((lambda q, y, z: q > -26, 3, None), (lambda q, y, z: q < -36, 1, None)))], T, B, 60))
    for x, z, o, f in ((11, 5, 0, 1), (11, -5, .5, 1), (-15, 5, 2.6, 0), (-15, -5, 3.1, 0)):
        w = math.sin(a + o); k = max(0, math.cos(a + o)); kx = x + w * 9; ky = by - 12 + k * 4; hx = x + w * 17 - k * 6; hy = max(2.4, 3 + k * 11 + 3 * math.sin(a) * .5); p.append(([(cap((x, by - 3, z), (kx, ky, z), 4.6, 3), 'ar'), (cap((kx, ky, z), (hx, hy, z), 2.8, 2.2), 'ar'), (rock((hx + 1, hy - 1, z), (3.6, 2.8, 3), .74, 3), 'hn'), (ell((hx - 1, hy + 2.4, z), (3.2, 2.4, 2.8)), 'fi', allc(3))], O0, G0, 60))
    return shot(p)
def hrn(P):      # 거대한 뿔: 땅을 뚫고 나와 왼쪽으로 휘어 든다 · 골진 마디 · 밑동은 달아 있다
    S_(88, 100, 52, 84, yaw=.2, pitch=.1); p = []; pts = [(20 * math.sin(v * 2.9) - 30 * max(0, v - .45) ** 1.5 * 2, -8 + 84 * math.sin(v * 1.5), 0) for v in np.linspace(0, 1, 9)]
    p.append(([(lock(pts, 13, 1.0), 'hn', ink((lambda x, y, z: near(np.sin(np.arctan2(y - 34, x + 20) * 26), .8, .32), 1, None), (lambda x, y, z: y < 8, 1, 'fi'), (lambda x, y, z: (y < 20) & (np.abs(nz3(x * .14, y * .14, z * .14) - .5) < .04), 2, 'fi'), (lambda x, y, z: x < -14, 4, None)))], O0, G0, 130))
    for i in range(9): a = i / 9 * TAU; p.append(([(rock((0, 2, 0), (8, 6 + (i % 3) * 2, 6), .7, i), 'ar', emb(i))], V(math.cos(a) * 17, 0, math.sin(a) * 14), ry(i), 30))
    return shot(p)
SETS = {'std': (std, [dict(u=i / 6) for i in range(6)]), 'hrn': (hrn, [dict()])}
if __name__ == '__main__': run(SETS, 'fxhorn', 'hs')
