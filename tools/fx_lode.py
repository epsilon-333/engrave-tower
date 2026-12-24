"""뇌철 군주가 부리는 것들 (render/magnetfx.js): 말굽자석 말뚝 pol · 피뢰침 rod · 싸움터의 전자석 기둥 pil · 고철 조각 sc0~3 · 날아다니는 두 손 hr(빨강) hb(파랑)
python3 tools/fx_lode.py [보기.png 이름,이름]"""
from fx_sea import *
IR = ['#22262e', '#3e4652', '#626c78', '#8e98a0', '#c4ccd0']; RU = ['#2c1410', '#54281a', '#844028', '#b0623c', '#d89464']; CO = ['#3c1c0c', '#743814', '#b05c20', '#e08c3c', '#fcc880']; RE = ['#400c14', '#7c1820', '#b82c2c', '#e85444', '#ffa088']; BL = ['#0c1c48', '#183878', '#2c5cb0', '#4c8ce0', '#a0d0ff']; GL = ['#c89020', '#fcd850', '#fff09c', '#ffffff', '#ffffff']; DK = ['#0c0e14', '#161a22', '#242a34', '#363e4a', '#56606c']
PAL = {'ir': IR, 'ru': RU, 'co': CO, 're': RE, 'bl': BL, 'gl': GL, 'dk': DK}; OU = (10, 11, 18)
def S_(*a, **k): setup(*a, PAL, outline=OU, **{'yaw': 0, 'pitch': 0, 'z': 1.0, **k})
def cyl(c, r, h): return lambda q: np.maximum(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]) - r, np.abs(q[:, 1] - c[1]) - h)
def bx(c, r, b=.6): return lambda q: np.linalg.norm(np.maximum(np.abs(q - np.array(c, float)) - np.array(r, float) + b, 0), axis=1) - b
def gear(r, th, n, k=.82):
    def f(q): a = np.arctan2(q[:, 1], q[:, 0]); R_ = r * np.where(np.sin(a * n) > 0, 1, k); d = np.hypot(q[:, 0], q[:, 1]); return np.maximum(np.maximum(d - R_, np.abs(q[:, 2]) - th), r * .28 - d) * .7
    return f
def gea(P): S_(34, 34, 17, 17, pitch=.0, yaw=.35); return shot([([(gear(13, 2.2, 9), 'ir', ink((lambda x, y, z: near(np.hypot(x, y), 8.4, 1), 0, None), (lambda x, y, z: x + y > 8, 3, None), (lambda x, y, z: near(np.sin(np.arctan2(y, x) * 2.5), .9, .1) & (np.hypot(x, y) < 8), 1, 'ru')))], O0, rz(P['a']), 24)])
def pol(P):      # 말굽자석 말뚝 (빨강 n=1 · 파랑 n=0 · 달아오름 on)
    m = 're' if P['n'] else 'bl'; on = P.get('on'); S_(40, 52, 20, 45, pitch=.2, yaw=.3, z=.8); U = lock([(-9.5, 45, 0), (-9.5, 25, 0), (-5.5, 16.5, 0), (0, 14, 0), (5.5, 16.5, 0), (9.5, 25, 0), (9.5, 45, 0)], 5, 5)
    return shot([([(U, m, ink((lambda x, y, z: y > 38, 4 if on else 3, 'ir'), (lambda x, y, z: near(y, 37.4, .9), 0, None), (lambda x, y, z: near(y, 27, 1.1), 2, 'co'), (lambda x, y, z: (y < 26) & (np.abs(x) < 3), '+1', None))), (cap((0, 13, 0), (0, 0, 0), 3, 1.4), 'dk')], O0, G0, 60), ([(cyl((0, 1.8, 0), 9.5, 1.8), 'dk', ink((lambda x, y, z: y > 2.4, 3, None), (lambda x, y, z: near(np.sin(np.arctan2(z, x) * 4), 1, .12) & (y > 2.4), 4, 'co')))], O0, G0, 20)])
def rod(P):      # 피뢰침: 쇠기둥 · 구리 코일 두 뭉치 · 꼭대기 바늘과 구슬 (on 이면 구슬이 달아오른다)
    on = P['on']; S_(24, 62, 12, 55, pitch=.22, z=.86); w = lambda x, y, z: np.sin(y * 2.3 + x * .3) > .1
    return shot([([(cyl((0, 1.6, 0), 8, 1.6), 'dk', ink((lambda x, y, z: y > 2, 3, None))), (cyl((0, 4.4, 0), 4.6, 1.6), 'ir'), (cap((0, 0, 0), (0, 50, 0), 2.3, 1.7), 'ir'), (cyl((0, 15, 0), 4.3, 7), 'co', ink((w, '-1', None), (lambda x, y, z: x > 1.6, '-1', None))), (cyl((0, 34, 0), 3.8, 5), 'co', ink((w, '-1', None), (lambda x, y, z: x > 1.4, '-1', None))), (cyl((0, 25, 0), 5, 1.1), 'dk', ink((lambda x, y, z: y > 25, 3, None))), (ell((0, 50, 0), (4.4, 4.4, 4.4)), 'gl' if on else 'ir', ink((lambda x, y, z: (x < 0) & (y > 50), 3 if on else 4, None))), (cap((0, 53, 0), (0, 61, 0), 1.5, .5), 'gl' if on else 'ir')], O0, G0, 70)])
def pil(P):      # 전자석 기둥: 쇠 심 · 두꺼운 구리 코일 · 쇠 머리판 (싸움터 네 구석 · on 이면 파랗게 달아오른다)
    on = P['on']; S_(52, 84, 26, 70, pitch=.36, yaw=.2); C2 = 'co'; w = lambda x, y, z: np.sin(y * 1.55 + np.arctan2(z, x) * .5) > .25
    return shot([([(bx((0, 4, 0), (17, 4, 17), 1), 'dk', ink((lambda x, y, z: y > 7, 3, None), (lambda x, y, z: (np.abs(np.abs(x) - 13) < 1.6) & (np.abs(np.abs(z) - 13) < 1.6) & (y > 7), 4, 'co'), (lambda x, y, z: near(y, 2.4, .7), 0, None))), (cyl((0, 10, 0), 14, 2.4), 'ir', ink((lambda x, y, z: near(np.sin(np.arctan2(z, x) * 7), 1, .1), 0, None))), (cyl((0, 32, 0), 11.6, 20), C2, ink((w, '-1', None), (lambda x, y, z: x > 6, '-1', None), (lambda x, y, z: near(y, 32, 2.6), 1, 'dk'), (lambda x, y, z: near(y, 34, .7), 3, 'dk'))), (cyl((0, 55, 0), 14.6, 3), 'ir', ink((lambda x, y, z: y < 53.4, 1, None), (lambda x, y, z: (y > 57) & (np.hypot(x, z) < 11), 2, None), (lambda x, y, z: (y > 57) & near(np.hypot(x, z), 11, .8), 0, None), (lambda x, y, z: (y > 57) & (np.hypot(x, z) < 6.4), 3 if on else 1, 'bl' if on else 'dk')))], O0, G0, 80)])
def scr_(P):      # 고철 조각 넷 (부러진 칼날 · 톱니 · 휜 판 · 못 박힌 막대) · 여덟 방향으로 돈다
    k, a = P['k'], P['a']; S_(30, 30, 15, 15); Q = rz(a) @ rx(.5) @ ry(a * .5)
    if k == 0: B = lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - (4.6 - .16 * (q[:, 1] + 12)), np.abs(q[:, 1] - 1) - 12), np.abs(q[:, 2]) - 1.3) * .8; s = [(B, 'ir', ink((lambda x, y, z: x > 1.2, 4, None), (lambda x, y, z: near(x, 1, .6), 1, None), (lambda x, y, z: (y < -8) , 1, 'ru')))]
    elif k == 1: s = [(gear(10.5, 1.9, 8, .78), 'ir', ink((lambda x, y, z: near(np.hypot(x, y), 6.8, .8), 0, None), (lambda x, y, z: x + y > 7, 3, None), (lambda x, y, z: near(np.sin(np.arctan2(y, x) * 2), 1, .08) & (np.hypot(x, y) < 7), 2, 'ru')))]
    elif k == 2: s = [(bx((0, 0, 0), (9, 6.4, 1.4), .8), 'ir', ink((lambda x, y, z: (np.abs(np.abs(x) - 6.4) < 1) & (np.abs(np.abs(y) - 4) < 1), 0, None), (lambda x, y, z: x * .6 + y > 5, 3, None), (lambda x, y, z: near(x * .5 - y, 1, .8), 1, None), (lambda x, y, z: (x < -5) & (y < 0), 1, 'ru'))), (bx((7, 5.4, 2.2), (3.4, 1.8, 2.6), .6), 'ir')]
    else: s = [(cap((0, -12, 0), (0, 11, 0), 2.1, 2.1), 'ru', ink((lambda x, y, z: x < -.6, 3, None))), (cap((-5, 6, 0), (6, 2, 0), 1.6, .8), 'ir'), (cap((5, -3, 0), (-6, -6, 0), 1.6, .8), 'ir'), (bx((0, 11, 0), (3.6, 1.6, 3.6), .5), 'ir')]
    return shot([(s, O0, Q, 24)])
import importlib.util as IU
_sp = IU.spec_from_file_location('lode_raw', os.path.join(HERE, 'lodestorm.py')); LS = IU.module_from_spec(_sp); _sp.loader.exec_module(LS)   # 손 모양 · 색을 갑옷 그대로 쓰려고 따로 한 벌
def hnd(P):      # 날아다니는 두 손 (v=0 옆에서 마주 보는 손 · v=1 위아래) — 갑옷의 손 그대로 조금 크게
    LS.W, LS.H, LS.CX, LS.FOOT, LS.Z = 52, 56, 26, 28, 1.75; LS.VIEW = rx(.16); sd, c = P['s'], P['c']
    M = ry(-sd * (pi / 2 - .5)) @ rx(-.1); M = rz(-pi / 2) @ M if P['v'] else M   # 위아래로 칠 때는 옆으로 눕힌 손 (악어 입처럼 위 · 아래에서 마주 본다)
    return LS.down(*LS.march([(LS.hand(sd, c, {}), V(0, 0, 0), M, 16)]))[0]
T8 = [i / 8 * TAU for i in range(8)]
SETS = {'pol': (pol, [dict(n=1), dict(n=0), dict(n=1, on=1), dict(n=0, on=1)]), 'rod': (rod, [dict(on=0), dict(on=1)]), 'pil': (pil, [dict(on=0), dict(on=1)]), 'sc0': (scr_, [dict(k=0, a=a) for a in T8]), 'sc1': (scr_, [dict(k=1, a=a / 8) for a in T8]), 'sc2': (scr_, [dict(k=2, a=a) for a in T8]), 'sc3': (scr_, [dict(k=3, a=a) for a in T8]),
        'hr': (hnd, [dict(s=-1, v=0, c=0), dict(s=-1, v=0, c=.3), dict(s=-1, v=1, c=0), dict(s=-1, v=1, c=.3)]), 'hb': (hnd, [dict(s=1, v=0, c=0), dict(s=1, v=0, c=.3), dict(s=1, v=1, c=0), dict(s=1, v=1, c=.3)])}
if __name__ == '__main__': run(SETS, 'fxlode', 'ld')
