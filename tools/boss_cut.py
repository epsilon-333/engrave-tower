# 보스 동작 시트를 도트 한 칸씩 "그대로" 딴다 (고쳐 그리지 않는다) — 사용자가 준 4×4 시트
#   배경: 반투명 시트는 투명도로, 꽉 찬 시트는 테두리에서 이어진 배경색 칸을 지운다 (몸 안의 짙은 칸은 남긴다)
#   색은 시트에서 뽑은 12가지로 고정(칸마다 가장 많이 나온 색) · 짙은 외곽선 1칸 · 줄마다 발을 같은 바닥에
#   python tools/boss_cut.py <climbChief|mossLord> [--gif 미리보기.gif]
#   결과: public/assets/custom/boss_<id>_motion.png + tools/sprites/boss_pixel.json(b_<id>) → sprites.json
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
sys.path.insert(0, HERE)
from sprites import meta_path, build_manifest

R4 = lambda r: [(r, i) for i in range(4)]
BOSSES = {
    'lavaTurtle': {  # 용암 거북 (25층 수호자 · 2026-12-11 사용자 시트 두 장): 1장 서기 4 / 입 벌려 브레스 4 / 일어서 내려치기 4 / 쓰러짐 4 · 2장 걷기 4 / 포효 · 브레스 4 / 몸 말아 구르기 4 / 앞으로 내려찍기 4
        'src': ['sheet_lava_turtle1.webp', 'sheet_lava_turtle2.webp', 'sheet_lava_turtle3.webp'], 'wide': True, 'flip': True, 'ncol': 12, 'ownLine': True, 'solo': True,
        'grid': {2: (3, 4)}, 'mirror': (2,), 'palSheets': (0, 1),  # 3장(2026-12-11 사용자): 뒤집혀 버둥 3 · 몸 뒤집기 1 / 걷기 4 / 등딱지에 들어가기 4 — 오른쪽을 본다  # 외곽선 한 겹 · 몸에서 떨어진 불티 · 먼지 · 속도선만 지운다 (몸에 붙은 것은 건드리지 않는다)
        # 옆모습만 쓴다 (2026-12-11 사용자: 앞을 보는 그림 · 먼지에 묻힌 그림은 뺀다). 큰 도트 · 7색 · 등 무늬 정리는 뭉개져서 되돌렸다(사용자) — 원래 자른 그대로
        'rows': {'idle': [(0, i, 0) for i in range(4)], 'run': [(0, i, 1) for i in range(4)], 'attack': [(1, 0, 1), (2, 0, 0)], 'skill': [(1, 0, 0), (1, 1, 0)],  # 내려치기: 고개를 쳐들었다(포효 그림) 납작 내려찍는다 · 앞을 보며 일어선 그림은 잘려 보여 뺐다 (사용자)
                 # 브레스: 불 없는 입 벌리기 두 장 (불은 게임 이펙트)
                
                 'roar': [(1, 0, 1)], 'dash': [(2, 0, 1), (2, 1, 1), (2, 2, 1)], 'uncurl': [(2, 3, 1)], 'hit': [(3, 0, 0)], 'death': [(3, 0, 0), (3, 1, 0)],
                 'flail': [(0, 0, 2), (0, 1, 2), (0, 2, 2)], 'flipUp': [(0, 3, 2)], 'shellIn': [(2, 0, 2), (2, 1, 2), (2, 2, 2), (2, 3, 2)]},
        # 걷기의 건너편 앞발 (2026-12-11 사용자: 오른쪽 앞발이 없다 → 왼쪽 앞발을 뒤에) · 반대 걸음 장면의 앞발을 어둡게 몸 뒤로 · 보이는 발이 뒤에 있으면 앞에, 앞으로 뻗었으면 뒤에(dx) · 발바닥은 그 장면 땅에 · 칸은 뒤집은 뒤(오른쪽을 본다) 기준
        'farLeg': {'anim': 'run', 'phase': 2, 'dx': [6, 6, -7, -7], 'k': .7, 'box': [(26, 25, 36, 34), (27, 25, 37, 34), (29, 25, 41, 34), (27, 25, 37, 35)], 'x0': [6, 5, 6, 5]},
    },
    'climbRift': {  # 불채찍 악마 (30층 주인 · 2026-12-11 사용자 시트): 서기 4 / 맞음 · 쓰러짐 / 채찍 휘두르기 4 / 채찍 돌리기 4
        'src': 'sheet_whip_demon.webp', 'ncol': 12,
        'rows': {'idle': R4(0), 'run': R4(0), 'attack': R4(2), 'skill': R4(3), 'hit': [(1, 1)], 'death': [(1, 1), (1, 2), (1, 3)]},
    },
    'shieldKnight': {  # 방패 기사 (20층 새 보스 후보 · 2026-12-11 사용자 시트): 서기 4 / 방패 돌진 4 / 방패 후려치기 4 / 서기 2 · 내려찍기 2
        'src': 'sheet_shield_knight.webp', 'ncol': 6, 'clean': 5, 'remap': [(34, 28, 40), (74, 64, 86), (186, 30, 46), (132, 124, 142), (196, 188, 198), (244, 226, 214)],
        'rows': {'idle': R4(0), 'run': [(3, 0), (3, 1), (0, 2), (0, 3)], 'dash': R4(1), 'attack': R4(2), 'skill': [(3, 2), (3, 3)], 'hit': [(3, 1)], 'death': [(3, 1)]},
    },
    'corpseGolem': {  # 시체 골렘 (45층 수호자 · 2026-12-22 사용자 시트): 걷기 4 / 돌진 4 / 팔 들기 · 웅크림 · 땅 찍기 2 / 훅 · 올려치기 · 무너짐 2
        'src': 'sheet_corpse_golem.webp', 'wide': True, 'steady': True, 'tone': True, 'padTop': 60, 'clean': 2, 'dot': 5.2, 'ncol': 12, 'ownLine': True, 'solo': True,
        'rows': {'idle': [(0, 0), (0, 1)], 'run': R4(0), 'dash': R4(1), 'attack': [(3, 0), (2, 0), (3, 1)], 'skill': [(2, 1), (2, 2), (2, 3)], 'stomp': [(1, 1), (2, 1)],
                 'hit': [(2, 1)], 'death': [(3, 2), (3, 3)], 'rise': [(3, 3), (3, 2), (2, 1)]},
    },
    'necromancer': {  # 사령술사 (50층 주인 · 2026-12-22 사용자 시트): 걷기 4 / 손 들어 부르기 4 / 지팡이 휘두르기 · 겨누기 4 / 맞음 · 무릎 · 쓰러짐 2
        'src': 'sheet_necromancer.webp', 'wide': True, 'steady': True, 'tone': True,  'padTop': 40, 'clean': 1, 'ncol': 12, 'ownLine': True, 'solo': True,
        'rows': {'idle': [(0, 0), (0, 2)], 'run': R4(0), 'skill': R4(1), 'attack': R4(2), 'hit': [(3, 0)], 'death': [(3, 1), (3, 2), (3, 3)]},
    },
    'stormBird': {  # (쓰지 않는다 · 새 전용 tools/bird_cut.py가 b_stormBird를 만든다) 폭풍 새 (55층 수호자 · 2026-12-22 사용자 시트): 날기 4 / 돌진 4 / 울부짖기 · 날개 바람 4 / 내려앉기 2 · 쓰러짐 2
        'src': 'sheet_storm_bird.webp', 'wide': True, 'steady': True, 'padTop': 40, 'clean': 1, 'ncol': 12, 'ownLine': True, 'solo': True,
        'rows': {'idle': R4(0), 'run': R4(0), 'dash': R4(1), 'skill': R4(2), 'attack': [(3, 0), (3, 1)], 'hit': [(2, 1)], 'death': [(3, 2), (3, 3)]},
    },
    'skyWhale': {  # 하늘 고래 (60층 주인 · 2026-12-22 사용자 시트): 헤엄 4 / 돌진 4 / 솟았다 내리꽂기 4 / 배로 내려앉기 · 쓰러짐 4
        'src': 'sheet_sky_whale.webp', 'wide': True, 'steady': True, 'tone': True,  'padTop': 40, 'clean': 2, 'dot': 5.2, 'ncol': 12, 'ownLine': True, 'solo': True,
        'rows': {'idle': [(0, 0), (0, 2)], 'run': R4(0), 'dash': R4(1), 'skill': R4(2), 'attack': [(3, 0), (3, 1)], 'hit': [(2, 0)], 'death': [(3, 2), (3, 3)]},
    },
    'factoryBoss': {  # 공장 관리자 (70층 주인 · 2026-12-22 사용자 새 시트 · B안: 다른 보스 크기로 · 이펙트 그대로): 걷기 4 / 전기 모으기 4 / 주먹 4 / 맞아 날아감 2 · 쓰러짐 2
        'src': 'sheet_factory_boss.webp', 'wide': True, 'steady': True, 'tone': True, 'dot': 5.6, 'padTop': 40, 'clean': 1, 'ncol': 12, 'ownLine': True, 'solo': True,
        'rows': {'idle': [(0, 0), (0, 2)], 'run': R4(0), 'skill': R4(1), 'attack': R4(2), 'hit': [(3, 0), (3, 1)], 'death': [(3, 2), (3, 3)]},
    },
    'climbChief': {  # 가면 족장 (5층 수호자): 서기 4 / 걷기 4 / 공격 4 / 맞음 · 쓰러짐 · 포효 2
        'src': 'sheet_chief_motion3.webp', 'ncol': 12,
        'rows': {'idle': R4(0), 'run': R4(1), 'attack': R4(2), 'skill': [(3, 2), (3, 3)], 'hit': [(3, 0)], 'death': [(3, 0), (3, 1)]},
    },
    'bogHag': {  # 늪 마녀 수장 (15층 수호자): 서기 4 / 지팡이 휘두르기 4 / 서기 2 · 마법 휘감기 2 / 쓰러짐 2 · 땅에서 솟기 2
        'src': 'sheet_bog_witch.webp', 'ncol': 14,
        'rows': {'idle': R4(0), 'run': R4(0), 'attack': R4(1), 'skill': [(2, 2), (2, 3)], 'hit': [(2, 0)], 'death': [(3, 0), (3, 1)], 'rise': [(3, 2), (3, 3)]},
    },
    'climbQueen': {  # 늪의 거인 = 슬라임 왕 (20층 주인): 서기 4 / 부풀기 · 눌림 · 갈라짐 2 / (작은 슬라임 줄) / 내려치기 2
        'src': 'sheet_slime_king.webp', 'ncol': 12,
        'rows': {'idle': R4(0), 'run': R4(0), 'attack': [(3, 0), (3, 1)], 'skill': [(1, 0), (1, 1)], 'hit': [(1, 1)], 'death': [(1, 2), (1, 3)], 'dash': [(1, 1)]},
    },
    'slimeHalf': {  # 갈라진 슬라임 왕 (작은 몸 하나): 서기 3 · 몸 던지기 1
        'src': 'sheet_slime_king.webp', 'ncol': 12,
        'rows': {'idle': [(2, 0), (2, 1), (2, 2)], 'run': [(2, 0), (2, 1), (2, 2)], 'attack': [(2, 2), (2, 3)], 'skill': [(2, 3)], 'hit': [(2, 0)], 'death': [(2, 1)], 'dash': [(2, 1)]},
    },
    'mossLord': {  # 이끼 골렘 (10층 주인): 걷기 4 / 주먹 내려치기 4 / 두 팔 땅 찍기 4 / 무너짐 3 · 달려듦 1
        'src': 'sheet_moss_golem.webp', 'ncol': 12, 'pal': 'bright', 'pink': True,  # pink: 12색에 묻히는 머리 위 분홍 꽃을 한 색 더 남긴다  # 사용자가 고른 12색(밝기 순 시작) 버전 · 눈은 원래 눈과 가장 덜 달라지는 직사각형 둘로만 다듬는다
        # 왼눈 왼쪽 위 (잘라 낸 장면 안 자리 · 장면마다 눈으로 보고 적었다)
        'eyeAt': {('idle', 0): (30, 19), ('idle', 1): (29, 20), ('run', 0): (30, 19), ('run', 1): (30, 19), ('run', 2): (29, 20), ('run', 3): (29, 19),
                  ('attack', 0): (30, 20), ('attack', 1): (30, 21), ('attack', 2): (31, 25), ('attack', 3): (30, 24),
                  ('skill', 0): (29, 18), ('skill', 1): (28, 16), ('skill', 2): (27, 23), ('skill', 3): (29, 28), ('hit', 0): (29, 20),
                  ('death', 0): (29, 31), ('death', 1): (30, 37), ('death', 2): (31, 40), ('dash', 0): (35, 25)},
        # 눈 다듬기 (최소로 · 장면마다 칸을 보고 손으로): del = 직사각형 밖으로 삐진 칸(같은 줄 옆 색으로 메움) · add = 비어 있던 칸(그 눈 색)
        # 눈 모양 맞추기 (eyeFix 뒤): 장면마다 지금 눈 (왼눈 x 처음, 끝, 위 · 오른눈 x 처음, 끝, 위) → 두 눈 가운데는 그대로, 1×3 두 눈 · 사이 2칸
        'eyeShape': {'w': 1, 'h': 3, 'gap': 2},
        'eyeNow': {('idle', 0): ((30, 30, 19), (32, 32, 19)), ('run', 0): ((30, 30, 19), (32, 32, 19)),
                   ('idle', 1): ((29, 29, 20), (31, 32, 20)), ('run', 2): ((29, 29, 20), (31, 32, 20)),
                   ('run', 1): ((29, 29, 19), (32, 32, 19)), ('run', 3): ((29, 29, 19), (31, 32, 19)),
                   ('attack', 0): ((29, 30, 20), (32, 33, 20)), ('attack', 1): ((31, 32, 21), (34, 34, 22)),
                   ('attack', 2): ((30, 31, 25), (33, 34, 26)), ('attack', 3): ((29, 30, 24), (32, 33, 24)),
                   ('skill', 0): ((28, 29, 17), (31, 31, 18)), ('skill', 1): ((28, 28, 16), (30, 31, 16)),
                   ('skill', 2): ((26, 27, 22), (29, 30, 23)), ('skill', 3): ((28, 29, 27), (31, 32, 28)), ('hit', 0): ((28, 29, 19), (31, 31, 20)),
                   ('death', 0): ((29, 29, 31), (31, 32, 31)), ('death', 1): ((29, 30, 36), (32, 33, 37)), ('death', 2): ((29, 30, 40), (33, 34, 40)),
                   ('dash', 0): ((34, 35, 25), (37, 38, 25))},
        # 얼굴 손질 (눈 맞춘 뒤): grow = 그 칸을 왼쪽 얼굴 색으로 (얼굴을 오른쪽으로 한 칸) · out = 테두리 색으로 (모서리 깎기 · 밀린 테두리)
        'faceFix': {k: v for ks, v in [
            ((('idle', 0), ('run', 0)), {'grow': [(34, 19), (34, 20), (34, 21), (34, 22)], 'out': [(34, 15)]}),
            ((('idle', 1), ('run', 2)), {'grow': [(34, 17), (34, 18), (34, 19), (34, 20), (34, 21), (34, 22)], 'out': [(35, 17), (35, 18), (35, 19), (35, 20), (35, 21), (35, 22)]}),
        ] for k in ks},
        'eyeFix': {('idle', 0): {'del': [(29, 21), (32, 22)]}, ('run', 0): {'del': [(29, 21), (32, 22)]},
                   ('idle', 1): {'del': [(30, 21), (29, 19)]}, ('run', 2): {'del': [(30, 21), (29, 19)]},
                   ('run', 1): {'del': [(31, 20), (29, 18)]}, ('run', 3): {'del': [(28, 21), (31, 22), (29, 22)]},
                   ('attack', 0): {'del': [(30, 19)], 'add': [(33, 22)]}, ('attack', 1): {'del': [(35, 22)]},
                   ('attack', 2): {'del': [(30, 28), (32, 28), (35, 27)], 'add': [(34, 28)]}, ('attack', 3): {'del': [(29, 27), (34, 26), (32, 27)]},
                   ('skill', 0): {'del': [(28, 20)]}, ('hit', 0): {'del': [(28, 22)]}, ('skill', 1): {'del': [(28, 15)]},
                   ('skill', 2): {'del': [(31, 23), (31, 24)], 'add': [(26, 22)]}, ('skill', 3): {'del': [(30, 30), (33, 29), (34, 29)], 'add': [(32, 30), (29, 28), (29, 29)]},
                   ('death', 1): {'del': [(28, 38), (28, 39), (29, 39), (31, 39)], 'add': [(30, 38), (33, 39)]}, ('death', 2): {'del': [(28, 42), (32, 42), (33, 43), (29, 43), (30, 43)]}},  # 눈 높이는 모두 세 칸  # ('exact': True 로 두면 색 · 외곽선 없이 원본 그대로 — 사용자가 외곽선 버전을 골랐다)
        'rows': {'idle': [(0, 0), (0, 2)], 'run': R4(0), 'attack': R4(1), 'skill': R4(2), 'hit': [(2, 0)], 'death': [(3, 0), (3, 1), (3, 2)], 'dash': [(3, 3)]},
    },
}
ORDER = ['idle', 'run', 'attack', 'skill', 'hit', 'death', 'dash', 'rise', 'roar', 'uncurl', 'stomp', 'flail', 'flipUp', 'shellIn']


def epx(im):
    w, h = im.size; p = im.load(); o = Image.new('RGBA', (w * 2, h * 2)); q = o.load()
    at = lambda x, y: p[x, y] if 0 <= x < w and 0 <= y < h else (0, 0, 0, 0)
    for y in range(h):
        for x in range(w):
            P, A, Bq, C, D = p[x, y], at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)
            q[2 * x, 2 * y] = A if C == A and C != D and A != Bq else P
            q[2 * x + 1, 2 * y] = Bq if A == Bq and A != C and Bq != D else P
            q[2 * x, 2 * y + 1] = C if D == C and D != Bq and C != A else P
            q[2 * x + 1, 2 * y + 1] = D if Bq == D and Bq != A and D != C else P
    return o


def thin_line(im):  # 두 겹이 된 짙은 선 중 빈 곳에 닿지 않은 안쪽 겹을 옆 몸 색으로
    w, h = im.size; p = im.load(); dark = lambda c: c[3] and sum(c[:3]) < 90; todo = []
    for y in range(h):
        for x in range(w):
            if not dark(p[x, y]): continue
            nb = [p[x + dx, y + dy] if 0 <= x + dx < w and 0 <= y + dy < h else (0, 0, 0, 0) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
            if any(not c[3] for c in nb): continue
            body = [c for c in nb if c[3] and not dark(c)]
            if len(body) >= 3: todo.append((x, y, max(set(body), key=body.count)))
    for x, y, c in todo: p[x, y] = c
    return im


LOOPS = ('idle', 'run', 'dash')


def steady(frames):
    """장면 사이 지지직 줄이기: 되풀이 동작은 앞 장면에 가장 잘 겹치게 ±2칸 옮기고 · 앞뒤 장면이 같은데 이 장면만 다른 외톨이 점은 앞뒤 색으로"""
    A = lambda im: np.array(im).astype(int)
    for name, fl in frames.items():
        if name in LOOPS and len(fl) > 1:  # 흔들림: 알파 겹침이 가장 큰 자리로
            for i in range(1, len(fl)):
                ref = A(fl[i - 1])[..., 3] > 0; cur = fl[i]; best = (-1, 0, 0)
                for dx in range(-2, 3):
                    for dy in range(-1, 2):
                        m = A(cur.transform(cur.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy)))[..., 3] > 0
                        sc = (m & ref).sum() - 0.5 * (m ^ ref).sum()
                        if sc > best[0]: best = (sc, dx, dy)
                if best[1] or best[2]: fl[i] = cur.transform(cur.size, Image.AFFINE, (1, 0, -best[1], 0, 1, -best[2]))
        n = len(fl)
        if n < 2: continue
        out = [A(f) for f in fl]
        for _ in range(2):
            for i in range(1, n):  # 앞 장면(이미 다듬은 것)과 비교해 둘레 3×3에서 둘 이하로 다른 외톨이 점은 앞 장면 색으로
                d = np.any(out[i] != out[i - 1], 2)
                cnt = sum(np.roll(np.roll(d, dy, 0), dx, 1) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
                fix = d & (cnt <= 2); out[i][fix] = out[i - 1][fix]
        for i in range(n): fl[i] = Image.fromarray(out[i].astype(np.uint8), 'RGBA').copy()


def grid_fit(A, D0, fixed=False):
    """칸 크기 · 시작 자리: 같은 칸 안에서 붙은 두 픽셀의 색 차이가 가장 작은 격자"""
    best = None
    dX = np.abs(np.diff(A, axis=1)).sum(2); dY = np.abs(np.diff(A, axis=0)).sum(2)
    for d in ([D0] if fixed else np.arange(D0 - 0.15, D0 + 0.16, 0.05)):  # fixed: 도트 크기는 모든 장면 같게 (몸이 장면마다 1칸씩 커졌다 작아지지 않게) · 시작점만 맞춘다
        for ox in np.arange(0, d, 0.5):
            for oy in np.arange(0, d, 0.5):
                cx = ((np.arange(A.shape[1]) - ox) // d); cy = ((np.arange(A.shape[0]) - oy) // d)
                sx = cx[1:] == cx[:-1]; sy = cy[1:] == cy[:-1]
                cost = (dX[:, sx].sum() + dY[sy, :].sum()) / (sx.sum() * A.shape[0] + sy.sum() * A.shape[1])
                if best is None or cost < best[0]: best = (cost, d, ox, oy)
    return best[1:]


def dot_size(A):
    """한 도트 크기: 가로로 붙은 픽셀 차이가 칸 안에서 가장 작아지는 간격"""
    best = None; dX = np.abs(np.diff(A, axis=1)).sum(2)
    for d in np.arange(5.0, 10.01, 0.1):
        for ox in np.arange(0, d, 1.0):
            cx = ((np.arange(A.shape[1]) - ox) // d); sx = cx[1:] == cx[:-1]
            cost = dX[:, sx].mean()
            if best is None or cost < best[0]: best = (cost, d)
    return best[1]


def cut(bid, gif=None):
    B = BOSSES[bid]
    SH = []  # 시트 여러 장 (칸 (줄, 칸, 시트)) · 칸은 가로 4 · 세로 4로 나눈다 (가로로 긴 시트도)
    for k, sn in enumerate(B['src'] if isinstance(B['src'], list) else [B['src']]):
        im0 = Image.open(os.path.join(ROOT, 'art', 'source', sn))
        RGBA = np.array(im0.convert('RGBA')).astype(float)
        if k in B.get('mirror', ()): RGBA = RGBA[:, ::-1].copy()  # 이 시트만 다른 쪽을 본다: 먼저 뒤집어 다른 시트와 맞춘다
        SH.append((RGBA[..., :3], RGBA[..., 3]))
    GRID = B.get('grid', {})  # 시트마다 (줄 수, 칸 수) · 없으면 4 × 4
    src, alpha = SH[0]
    translucent = alpha.min() < 200  # 반투명 배경 시트
    BG = np.median(src[:8, :8].reshape(-1, 3), 0)  # 꽉 찬 시트: 왼쪽 위 구석 색이 배경
    CELL = src.shape[0] / 4; CW = src.shape[1] / 4 if B.get('wide') else CELL
    D0 = B.get('dot') or dot_size(src[:int(CELL), :int(CW)])

    DOT = {}  # 시트마다 도트 크기 (그린 배율이 다를 수 있다)

    def sample(r, c, sh=0):
        src, alpha = SH[sh]
        CELL_, CW_ = CELL, CW
        if sh in GRID: CELL_, CW_ = src.shape[0] / GRID[sh][0], src.shape[1] / GRID[sh][1]
        if sh not in DOT: DOT[sh] = dot_size(src[:int(CELL_), :int(CW_)]) if sh in GRID else D0  # 칸 나눔이 다른 시트만 따로 잰다
        if sh in B.get('mirror', ()): c = round(src.shape[1] / CW_) - 1 - c  # 뒤집은 시트: 칸 순서도 거꾸로라 원래 칸 번호로 읽는다
        x0, y0 = round(c * CW_), round(r * CELL_)
        pt = min(B.get('padTop', 0), y0)  # 칸 위로 삐져나간 팔 · 머리까지 (윗줄에서 딸려 온 조각은 solo가 지운다)
        sl0 = (slice(y0 + 6 - pt, round(y0 + CELL_) - 6), slice(x0 + 6, round(x0 + CW_) - 6))  # 칸 사이 경계선은 빼고
        A, Al = src[sl0], alpha[sl0]
        d, ox, oy = grid_fit(A, DOT[sh], fixed=bool(B.get('steady')))  # steady: 격자를 장면마다 맞추지 않는다 (도트 크기 · 시작점이 장면마다 달라 몸이 1칸씩 출렁이고 점이 지지직거렸다)
        nw, nh = int((A.shape[1] - ox) // d), int((A.shape[0] - oy) // d)
        blocks = {}
        for j in range(nh):
            for i in range(nw):
                cx, cy = ox + (i + 0.5) * d, oy + (j + 0.5) * d
                sl = (slice(int(cy - d * 0.3), int(cy + d * 0.3) + 1), slice(int(cx - d * 0.3), int(cx + d * 0.3) + 1))
                px = A[sl].reshape(-1, 3)
                if translucent:
                    keep = Al[sl].reshape(-1) > 200
                    if keep.mean() > 0.5: blocks[(i, j)] = px[keep]
                else: blocks[(i, j)] = px
        if not translucent:  # 테두리에서 이어진 배경색 칸만 지운다
            bg = np.median(src[:8, :8].reshape(-1, 3), 0) if sh in GRID else BG  # 칸 나눔이 다른 시트는 배경색도 따로
            isbg = {k: np.abs(np.median(b, 0) - bg).sum() < 30 for k, b in blocks.items()}
            seen, stack = set(), [(i, j) for (i, j) in blocks if i in (0, nw - 1) or j in (0, nh - 1)]
            while stack:
                k = stack.pop()
                if k in seen or k not in blocks or not isbg[k]: continue
                seen.add(k); i, j = k; stack += [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)]
            for k in seen: del blocks[k]
        if B.get('dropFx'):  # 몸에 붙은 보라 전기 이펙트(테두리까지)를 원본 색으로 가려 뺀다 — 이펙트는 게임이 따로 그린다
            for k in [k for k, b in blocks.items() if (lambda m: m[2] - m[0] >= 38 and m[2] - m[1] >= 48)(np.median(b, 0))]: del blocks[k]
        return blocks, (nw, nh), d, (ox, oy)

    if B.get('exact'): return cut_exact(bid, B, sample, D0, gif)
    RCS = sorted({rc for v in B['rows'].values() for rc in v})
    raw = {rc: sample(*rc) for rc in RCS}
    if B.get('tone'):  # 장면마다 밝기 분포를 서기 첫 장면에 맞춘다 — 원본이 장면마다 밝기가 달라 같은 부위가 다른 색으로 떨어지던 것 (2026-12-22 사용자)
        lum = lambda b: np.median(b, 0) @ [0.3, 0.59, 0.11]
        ref = np.sort([lum(b) for b in raw[B['rows']['idle'][0]][0].values()])
        for rc in RCS:
            bl = raw[rc][0]; ks = list(bl); L = np.array([lum(bl[k]) for k in ks])
            q = L.argsort().argsort() / max(1, len(L) - 1)  # 이 장면 안에서의 밝기 순위 → 서기 그림의 같은 순위 밝기
            tgt = np.interp(q, np.linspace(0, 1, len(ref)), ref)
            for k, l0, l1 in zip(ks, L, tgt): bl[k] = np.clip(bl[k] * ((l1 + 1) / (l0 + 1)), 0, 255)
    # 12색: 모든 칸의 가운데 색을 모아 밝기 순으로 고르게 뽑은 색에서 출발해 맞춘다 (k-평균)
    PS = B.get('palSheets')  # 색은 이 시트들에서만 뽑는다 (새 시트를 더해도 이미 쓰던 그림의 색이 바뀌지 않게)
    meds = np.array([np.median(b, 0) for rc in RCS if PS is None or (rc[2] if len(rc) > 2 else 0) in PS for b in raw[rc][0].values()])
    if B.get('pal') == 'bright':  # 시작 색: 밝기 순으로 고르게
        order = meds.sum(1).argsort(); P = meds[order[np.linspace(0, len(order) - 1, B['ncol']).astype(int)]].copy()
    else:  # 시작 색: 가장 먼 색부터 차례로 (꽃 같은 드문 색도 한 자리를 얻는다)
        P = [meds[meds.sum(1).argsort()[len(meds) // 2]]]
        while len(P) < B['ncol']: P.append(meds[((meds[:, None] - np.array(P)[None]) ** 2).sum(2).min(1).argmax()])
        P = np.array(P, float)
    for _ in range(25):
        lab = ((meds[:, None] - P[None]) ** 2).sum(2).argmin(1)
        P = np.array([meds[lab == k].mean(0) if (lab == k).any() else P[k] for k in range(len(P))])
    if B.get('pink'):
        pk = meds[(meds[:, 0] - meds[:, 1] > 45) & (meds[:, 0] > 150)]
        if len(pk): P = np.vstack([P, pk.mean(0)])
    P = P.round().astype(int)

    def to_image(rc):
        blocks, (nw, nh), _, _ = raw[rc]
        im = Image.new('RGBA', (nw, nh), (0, 0, 0, 0)); px = im.load()
        for (i, j), b in blocks.items():
            k = np.bincount(((b[:, None] - P[None]) ** 2).sum(2).argmin(1), minlength=len(P)).argmax()
            px[i, j] = tuple(int(v) for v in P[k]) + (255,)
        if B.get('clean'):  # 얼룩 정리 (우리 그림체: 넓은 면 · 적은 색): 둘레 넷 중 셋이 같은 색인 외톨이 점은 그 색으로 · 빨간 눈은 남긴다
            for _ in range(B['clean']):
                src2 = im.copy(); sp = src2.load()
                for (i, j) in blocks:
                    c = sp[i, j]
                    if c[3] == 0 or (c[0] > 170 and c[1] < 70 and c[2] < 90): continue
                    nb = [sp[i + dx, j + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= i + dx < nw and 0 <= j + dy < nh]
                    nb = [q for q in nb if q[3]]
                    if len(nb) < 4 or c in nb: continue
                    best = max(set(nb), key=nb.count)
                    if nb.count(best) >= 3: px[i, j] = best
        if B.get('solo'):  # 괴물만: 가장 큰 덩어리(8방향으로 이어진 것)만 남긴다 — 떨어진 불티 · 먼지 · 속도선이 빠진다
            seen, best = set(), []
            for k in blocks:
                if k in seen or not px[k][3]: continue
                comp, st = [], [k]; seen.add(k)
                while st:
                    c = st.pop(); comp.append(c)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (c[0] + dx, c[1] + dy)
                            if q in blocks and q not in seen and px[q][3]: seen.add(q); st.append(q)
                if len(comp) > len(best): best = comp
            keep = set(best)
            for k in blocks:
                if k not in keep: px[k] = (0, 0, 0, 0)
        if B.get('despur'):  # 삐죽 튀어나온 점 지우기 · 파인 점 메우기 (둘레 넷 기준)
            for _ in range(3):
                ch = False
                for (i, j) in blocks:
                    nb = [(i + dx, j + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                    on = [q for q in nb if 0 <= q[0] < nw and 0 <= q[1] < nh and px[q][3]]
                    if px[i, j][3] and len(on) <= 1: px[i, j] = (0, 0, 0, 0); ch = True
                    elif not px[i, j][3] and len(on) >= 3: px[i, j] = max((px[q] for q in on), key=lambda c: sum(c[:3])); ch = True
                if not ch: break
        # 외톨이 점(둘레 넷이 모두 비었다)은 지운다 — 배경의 얼룩
        for (i, j) in blocks:
            if all(not (0 <= i + dx < nw and 0 <= j + dy < nh) or px[i + dx, j + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[i, j] = (0, 0, 0, 0)
        return im

    cells = {rc: to_image(rc) for rc in RCS}
    if B.get('grow'):  # 도트가 굵게 그려진 시트: 도트 그림용 2배(EPX — 각진 곳을 둥글게 메워 2×2 덩어리로 안 보이게) · 짙은 선은 다시 한 겹으로
        cells = {rc: thin_line(epx(im)) for rc, im in cells.items()}
    FW = max(im.width for im in cells.values()) + 2
    FH = max(im.getbbox()[3] - im.getbbox()[1] for im in cells.values()) + 2
    frames = {}
    for name, rcs in B['rows'].items():
        ground = max(cells[rc].getbbox()[3] for rc in rcs)  # 줄마다 가장 낮은 발밑을 바닥에
        fl = []
        for rc in rcs:
            im = cells[rc]; o = Image.new('RGBA', (FW, FH + 40), (0, 0, 0, 0))
            o.paste(im, ((FW - im.width) // 2, FH + 40 - 1 - ground), im); fl.append(o)
        frames[name] = fl
    if B.get('steady'): steady(frames)
    OUTLINE = (20, 14, 18, 255)
    for fl in (frames.values() if not B.get('ownLine') else []):  # ownLine: 시트에 이미 외곽선이 있다 · 한 겹 더 두르면 두꺼워진다 (용암 거북 · 2026-12-11 사용자)
        for f in fl:
            px = f.load(); w, h = f.size
            todo = [(x, y) for y in range(h) for x in range(w) if not px[x, y][3] and any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
            for q in todo: px[q] = OUTLINE
    if B.get('shell'):  # 등딱지 용암 자국 통일: 안쪽 먹 · 제각각인 용암 금을 지우고 같은 무늬를 등딱지 크기에 맞춰 다시 긋는다
        for fl in frames.values():
            for f in fl: shell_pattern(f)
    if B.get('ownLine'):  # 겉 한 겹만 외곽선 색으로 바꾼다 (두께 1 · 끊긴 곳 없이)
        for fl in frames.values():
            for f in fl:
                px = f.load(); w, h = f.size
                edge = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] and any(not (0 <= x + dx < w and 0 <= y + dy < h) or not px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
                for q in edge: px[q] = OUTLINE
    bb = [f.getbbox() for fl in frames.values() for f in fl]
    y0, x0, x1 = min(b[1] for b in bb), min(b[0] for b in bb), max(b[2] for b in bb)
    H = frames['idle'][0].height
    frames = {n: [f.crop((x0, y0, x1, H)) for f in fl] for n, fl in frames.items()}
    FW, FH = x1 - x0, H - y0
    if B.get('flip'): frames = {n: [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fl] for n, fl in frames.items()}  # 시트가 왼쪽을 본다: 게임은 오른쪽이 기준
    for (n, k), fx in B.get('eyeFix', {}).items(): edit_eyes(frames[n][k], fx)
    for (n, k), now in B.get('eyeNow', {}).items(): shape_eyes(frames[n][k], now, B['eyeShape'])
    for (n, k), fx in B.get('faceFix', {}).items():
        px = frames[n][k].load()
        for (x, y) in fx.get('grow', []): px[x, y] = px[x - 1, y]
        for (x, y) in fx.get('out', []): px[x, y] = (20, 14, 18, 255)
    if B.get('farLeg'): far_leg(frames, B['farLeg'])
    order = [n for n in ORDER if n in frames]
    cols = max(len(frames[n]) for n in order)
    sheet = Image.new('RGBA', (FW * cols, FH * len(order)), (0, 0, 0, 0))
    for r, n in enumerate(order):
        for c, f in enumerate(frames[n]): sheet.alpha_composite(f, (c * FW, r * FH))
    if B.get('remap'):  # 색 바꾸기: 뽑은 색(어두운 순) → 부위가 갈리는 색 (갑옷은 잿빛 쇠 · 망토 · 눈은 짙은 빨강)
        pal = sorted({c[:3] for c in sheet.getdata() if c[3] and c[:3] != (20, 14, 18)}, key=sum)
        mp2 = {c: B['remap'][min(k, len(B['remap']) - 1)] for k, c in enumerate(pal)}
        px = sheet.load()
        for y in range(sheet.height):
            for x in range(sheet.width):
                c = px[x, y]
                if c[3] and c[:3] in mp2: px[x, y] = mp2[c[:3]] + (255,)
    out = os.path.join(ROOT, 'public', 'assets', 'custom', f'boss_{bid}_motion.png'); sheet.save(out)
    mp = meta_path('boss_pixel'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    meta[f'b_{bid}'] = {'img': os.path.basename(out), 'w': FW, 'h': FH, 'y0': 0, 'anims': {n: {'row': r, 'n': len(frames[n])} for r, n in enumerate(order)}}
    json.dump(meta, open(mp, 'w')); build_manifest(os.path.dirname(out))
    print(bid, 'dot', round(D0, 2), 'frame', FW, 'x', FH, {rc: cells[rc].getbbox() and (cells[rc].getbbox()[2] - cells[rc].getbbox()[0], cells[rc].getbbox()[3] - cells[rc].getbbox()[1]) for rc in RCS})
    if gif:
        s = 6; seq = []
        for n, dur, rep in [('idle', 300, 2), ('run', 160, 3), ('attack', 150, 2), ('skill', 150, 2), ('hit', 200, 2), ('dash', 200, 2), ('death', 300, 1)]:
            if n not in frames: continue
            for _ in range(rep):
                for f in frames[n]:
                    bg = Image.new('RGBA', (FW * s, FH * s), (60, 60, 72, 255)); bg.alpha_composite(f.resize((FW * s, FH * s), Image.NEAREST)); seq.append((bg.convert('RGB'), dur))
        seq[0][0].save(gif, save_all=True, append_images=[f for f, _ in seq[1:]], duration=[d for _, d in seq], loop=0)
        big = Image.new('RGBA', (sheet.width * s, sheet.height * s), (60, 60, 72, 255)); big.alpha_composite(sheet.resize((sheet.width * s, sheet.height * s), Image.NEAREST))
        big.save(gif.rsplit('.', 1)[0] + '_sheet.png')


SHELL_D, SHELL_M, LAVA, LAVA_HI = (65, 38, 39), (103, 59, 57), (222, 87, 41), (249, 168, 66)


def far_leg(frames, L):
    """옆모습에서 안 보이는 건너편 앞발: 보이는 앞발(반대 걸음 장면의 것)을 조금 어둡게 몸 뒤에 붙인다 (빈 칸에만 · 몸을 가리지 않는다)"""
    fl = frames[L['anim']]; src = [f.copy() for f in fl]; n = len(fl)
    sh = [f.getbbox()[0] - L['x0'][i] for i, f in enumerate(src)]  # 칸 자리는 그림 왼쪽 끝(x0)을 잰 때 기준 → 지금 칸 너비에 맞게 옮긴다
    bx = [(b[0] + sh[i], b[1], b[2] + sh[i], b[3]) for i, b in enumerate(L['box'])]
    for k, f in enumerate(fl):
        j = (k + L.get('phase', 2)) % n; x0, y0, x1, y1 = bx[j]
        sp, px = src[j].load(), f.load(); put = set()
        foot = lambda q, b: max(y for y in range(b[1], b[3]) for x in range(b[0], b[2]) if q[x, y][3])  # 발바닥 줄
        dy = foot(src[k].load(), bx[k]) - foot(sp, bx[j])  # 그 장면의 땅에 맞춘다
        dx = (L['dx'][k] if isinstance(L['dx'], list) else L['dx']) + sh[k] - sh[j]
        for y in range(y0, y1):
            for x in range(x0, x1):
                c = sp[x, y]; tx, ty = x + dx, y + dy
                if not c[3] or not (0 <= tx < f.width and 0 <= ty < f.height) or px[tx, ty][3]: continue
                px[tx, ty] = c if sum(c[:3]) < 90 else tuple(int(v * L.get('k', .72)) for v in c[:3]) + (255,); put.add((tx, ty))
        for (x, y) in put:  # 붙인 발의 바깥 가장자리는 외곽선
            if any(not (0 <= x + a < f.width and 0 <= y + b < f.height) or not px[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = (20, 14, 18, 255)


def thin(m):
    """Zhang-Suen: 용암 금을 한 칸 굵기로"""
    m = {k for k in m}
    def nb(x, y): return [(x, y - 1) in m, (x + 1, y - 1) in m, (x + 1, y) in m, (x + 1, y + 1) in m, (x, y + 1) in m, (x - 1, y + 1) in m, (x - 1, y) in m, (x - 1, y - 1) in m]
    while True:
        ch = False
        for step in (0, 1):
            rm = []
            for (x, y) in m:
                P = nb(x, y); B = sum(P); A = sum(1 for k in range(8) if not P[k] and P[(k + 1) % 8])
                if not (2 <= B <= 6 and A == 1): continue
                if step == 0 and not (P[0] and P[2] and P[4]) and not (P[2] and P[4] and P[6]): rm.append((x, y))
                if step == 1 and not (P[0] and P[2] and P[6]) and not (P[0] and P[4] and P[6]): rm.append((x, y))
            for k in rm: m.discard(k)
            ch = ch or bool(rm)
        if not ch: return m


def shell_pattern(f):
    """등딱지 용암 자국 통일: 안쪽 먹은 지우고 · 가시는 그대로 · 등의 용암 금은 한 칸 굵기 한 색으로 (작은 점은 지운다)"""
    px = f.load(); w, h = f.size
    near = lambda c, t: sum(abs(a - b) for a, b in zip(c[:3], t)) < 40
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3]
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if c[3] and sum(c[:3]) < 70 and all(op(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = SHELL_D + (255,)
    lava = {(x, y) for y in range(h) for x in range(w) if px[x, y][3] and (near(px[x, y], LAVA) or near(px[x, y], LAVA_HI))}
    # 가시: 위가 비어 있는 데서 아래로 이어진 용암 (세 칸까지)
    spike = set()
    dark = lambda x, y: not op(x, y) or sum(px[x, y][:3]) < 70
    for (x, y) in lava:
        if dark(x, y - 1) and dark(x, y - 2) if op(x, y - 1) else True:  # 위가 비었거나 시트의 외곽선
            for k in range(4):
                if (x, y + k) in lava: spike.add((x, y + k))
                else: break
    crack = lava - spike
    for (x, y) in crack:  # 일단 모두 판 색으로 (둘레에 많은 색)
        cs = [px[x + dx, y + dy][:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if op(x + dx, y + dy) and (x + dx, y + dy) not in lava and sum(px[x + dx, y + dy][:3]) > 70]
        px[x, y] = (max(set(cs), key=cs.count) if cs else SHELL_D) + (255,)
    sk = thin(crack)
    comp_of = {}; seen = set()  # 세 칸 아래 조각은 버린다
    for k in sk:
        if k in seen: continue
        cm, st = [], [k]; seen.add(k)
        while st:
            c = st.pop(); cm.append(c)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (c[0] + dx, c[1] + dy)
                    if q in sk and q not in seen: seen.add(q); st.append(q)
        if len(cm) >= 3:
            for c in cm:
                if all(op(c[0] + dx, c[1] + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[c] = LAVA + (255,)
    for (x, y) in spike: px[x, y] = (LAVA_HI if dark(x, y - 1) else LAVA) + (255,)


def edit_eyes(f, fx):
    """손으로 적은 눈 다듬기: del 칸은 같은 줄 가까운 옆(짙지 않은) 칸 색으로, add 칸은 그 둘레 눈 색(가장 가까운 짙은 칸)으로"""
    px = f.load(); w, h = f.size
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    isdark = lambda x, y: op(x, y) and sum(px[x, y][:3]) < 150
    dels = set(fx.get('del', []))
    for (x, y) in fx.get('add', []):
        near = min(((abs(dx) + abs(dy), px[x + dx, y + dy]) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and isdark(x + dx, y + dy) and (x + dx, y + dy) not in dels), default=None, key=lambda t: t[0])
        if near: px[x, y] = near[1]
    for (x, y) in dels:
        for d in (1, 2, 3):
            c = next((px[x + s2 * d, y] for s2 in (-1, 1) if op(x + s2 * d, y) and not isdark(x + s2 * d, y)), None)
            if c: px[x, y] = c; break


def shape_eyes(f, now, E):
    """두 눈을 같은 모양으로: 지금 두 눈 칸(짙은 칸)을 지우고(같은 줄 옆 색) · 두 눈 가운데를 그대로 두고 w×h 두 눈 · 사이 gap 칸을 원래 눈 색으로"""
    px = f.load(); w, h = f.size; (l0, l1, lt), (r0, r1, rt) = now
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    isdark = lambda x, y: op(x, y) and sum(px[x, y][:3]) < 150
    old = [(x, y) for (a, b, t) in now for x in range(a, b + 1) for y in range(t - 1, t + 4) if isdark(x, y)]
    cols = sorted((px[q] for q in old), key=lambda c: sum(c[:3])); col = cols[len(cols) // 2] if cols else (40, 32, 34, 255)
    ew, gap = E['w'], E['gap']; L = int(np.floor((l0 + r1) / 2 - (2 * ew + gap - 1) / 2)); R = L + ew + gap
    new = {(x, y) for (x0, t) in ((L, lt), (R, rt)) for x in range(x0, x0 + ew) for y in range(t, t + E['h'])}
    for (x, y) in old:
        if (x, y) in new: continue
        for d in (1, 2, 3):
            c = next((px[x + s2 * d, y] for s2 in (-1, 1) if op(x + s2 * d, y) and not isdark(x + s2 * d, y) and (x + s2 * d, y) not in new), None)
            if c: px[x, y] = c; break
    for q in new:
        if op(*q): px[q] = col


def fix_eyes(f, E, at):
    """눈 다듬기 (최소로): at(왼눈 왼쪽 위) 둘레 몸 안의 짙은 칸 D를 보고, 두 직사각형(너비 1~2 · 높이 2~4 · 한 칸 이상 띄움 · 높이 차 1 이하)
    가운데 D와 가장 덜 다른 쌍을 고른다 → 직사각형 밖으로 삐진 칸은 같은 줄 옆 색으로 메우고, 빈 칸만 원래 눈 색으로 채운다"""
    px = f.load(); w, h = f.size; lx, ty = at
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    isdark = lambda x, y: op(x, y) and sum(px[x, y][:3]) < 150
    dark = lambda x, y: isdark(x, y) and all(op(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    X0, X1, Y0, Y1 = lx - 2, lx + 6, ty - 1, ty + 4
    D = {(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1) if dark(x, y)}
    if not D: return 0
    rects = [(x, y, rw, rh) for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1) for rw in (1, 2) for rh in (2, 3, 4) if x + rw - 1 <= X1 and y + rh - 1 <= Y1]
    cells = lambda r: {(r[0] + i, r[1] + j) for i in range(r[2]) for j in range(r[3])}
    rc = {r: cells(r) for r in rects}
    best = None
    for a in rects:
        for b in rects:
            if b[0] < a[0] + a[2] + 1 or abs(a[1] - b[1]) > 1: continue
            R = rc[a] | rc[b]; cost = len(D ^ R)
            if best is None or cost < best[0]: best = (cost, R)
    R = best[1]
    cols = sorted((px[q] for q in D), key=lambda c: sum(c[:3])); col = cols[len(cols) // 2]
    for (x, y) in D - R:
        for d in (1, 2, 3):
            c = next((px[x + s2 * d, y] for s2 in (-1, 1) if op(x + s2 * d, y) and not isdark(x + s2 * d, y) and (x + s2 * d, y) not in R), None)
            if c: px[x, y] = c; break
    for q in R - D:
        if op(*q): px[q] = col
    return best[0]


def cut_exact(bid, B, sample, D0, gif):
    """원본 그대로: 칸(도트)마다 원래 색(가운데값) · 외곽선 · 색 줄이기 · 점 지우기 없음 · 16장을 원본 4×4 자리 그대로 한 장에"""
    cells = {}
    for r in range(4):
        for c in range(4):
            blocks, (nw, nh), d, (ox, oy) = sample(r, c)
            dx, dy = round(ox / d), round(oy / d)  # 칸 안 자리도 원본대로
            im = Image.new('RGBA', (nw + dx, nh + dy), (0, 0, 0, 0)); px = im.load()
            for (i, j), b in blocks.items(): px[i + dx, j + dy] = tuple(int(v) for v in np.median(b, 0).round()) + (255,)
            cells[(r, c)] = im
    bb = [im.getbbox() for im in cells.values()]
    x0, y0, x1, y1 = min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb)  # 모든 장면을 같은 테두리로 자른다 (서로 자리 그대로)
    FW, FH = x1 - x0, y1 - y0
    sheet = Image.new('RGBA', (FW * 4, FH * 4), (0, 0, 0, 0))
    for (r, c), im in cells.items(): sheet.alpha_composite(im.crop((x0, y0, x1, y1)), (c * FW, r * FH))
    out = os.path.join(ROOT, 'public', 'assets', 'custom', f'boss_{bid}_motion.png'); sheet.save(out)
    anims = {}
    for n, rcs in B['rows'].items(): anims[n] = {'row': rcs[0][0], 'col': rcs[0][1], 'n': len(rcs)}  # 한 줄에서 이어진 칸들
    mp = meta_path('boss_pixel'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    meta[f'b_{bid}'] = {'img': os.path.basename(out), 'w': FW, 'h': FH, 'y0': 0, 'anims': anims}
    json.dump(meta, open(mp, 'w')); build_manifest(os.path.dirname(out))
    print(bid, 'exact', 'dot', round(D0, 2), 'frame', FW, 'x', FH, 'colors', len(set(sheet.getdata())) - 1)
    if gif:
        s = 6; big = Image.new('RGBA', (sheet.width * s, sheet.height * s), (60, 60, 72, 255)); big.alpha_composite(sheet.resize((sheet.width * s, sheet.height * s), Image.NEAREST))
        big.save(gif.rsplit('.', 1)[0] + '_sheet.png')


if __name__ == '__main__':
    cut(sys.argv[1], sys.argv[sys.argv.index('--gif') + 1] if '--gif' in sys.argv else None)
