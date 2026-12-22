# 사람 모양 몬스터 (2026-12-22 사용자: 「딴 것들도 다 고쳐봐」): 0x72 원본 도트를 그대로 바탕으로 쓰고 색 · 모자 · 옷만 얹는다.
# 예전에는 무기 자리를 키 큰 그림에 맞춰 놔서 작은 몸(해골)은 칼이 토막만 남고 · 활은 막대에 빨간 네모였다.
# 무기는 손에서 뻗는 축을 따라 도트로 찍고(각도마다 새로 · 돌려서 뭉개지 않는다) 외곽선을 두른다.
# 줄: 서기 4 · 걷기 4 · 공격 4(준비 → 치기 → 뻗은 끝 → 거두기). python3 tools/mon_people.py
import json, math, os, sys, warnings
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprites import build_manifest, meta_path, OUT
from people import HATS, shade
warnings.filterwarnings('ignore', category=DeprecationWarning)
HERE = os.path.dirname(os.path.abspath(__file__)); X72 = os.path.join(HERE, '..', 'public', 'assets', '0x72')
SHEET = Image.open(os.path.join(X72, 'sheet.png')).convert('RGBA')
TL = {l.split()[0]: list(map(int, l.split()[1:5])) for l in open(os.path.join(X72, 'tile_list.txt'), encoding='utf-8') if len(l.split()) >= 5}
W, H, CX, FOOT = 64, 44, 32, 43  # 발바닥은 맨 아래 줄 (다른 사람 그림과 같다)
OL = (34, 34, 34, 255)
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

# 바탕 그림의 색 → 재질
SKIN = {
    'necromancer': {'#5f2d56': ('cloth', 0), '#9f294e': ('trim', 0), '#2a2a3a': ('face', 0), '#fdf7ed': ('eye', 0)},
    'orc_shaman': {'#314152': ('skin', -.35), '#3d734f': ('skin', 0), '#d44e52': ('mark', 0), '#62232f': ('cloth', -.35), '#8f4029': ('cloth', 0)},
    'orc_warrior': {'#314152': ('skin', -.35), '#3d734f': ('skin', 0), '#62232f': ('cloth', -.35), '#8f4029': ('cloth', 0)},
    'chort': {'#da4e38': ('skin', 0), '#9f294e': ('skin', -.35), '#5f2d56': ('skin', -.5)},
    'ogre': {'#314152': ('skin', -.35), '#3d734f': ('skin', 0), '#62232f': ('cloth', -.35), '#8f4029': ('cloth', 0)},
    'ice_zombie': {'#417089': ('skin', -.3), '#72d6ce': ('skin', 0), '#fdf7ed': ('eye', 0)},
    'knight_m': {'#72d6ce': ('cloth', 0), '#417089': ('cloth', -.35), '#da4e38': ('plume', 0), '#ee8e2e': ('plume', .25)},
    'wizzard_f': {'#5956bd': ('cloth', -.3), '#5698cc': ('cloth', 0), '#8a503e': ('skin', -.2), '#b58057': ('skin', 0), '#d3bfa9': ('hair', -.15), '#fdf7ed': ('hair', 0)},
    'elf_m': {'#ee8e2e': ('hair', -.25), '#facb3e': ('hair', 0), '#e2b694': ('skin', -.12), '#fccba3': ('skin', 0), '#5698cc': ('eye', 0), '#314152': ('cloth', -.45), '#3d734f': ('cloth', -.3), '#4ba747': ('cloth', 0)},
    'elf_f': {'#ee8e2e': ('hair', -.25), '#facb3e': ('hair', 0), '#da4e38': ('flower', 0), '#fccba3': ('skin', 0), '#5698cc': ('eye', 0), '#3d734f': ('cloth', -.3), '#4ba747': ('cloth', 0)},
    'dwarf_m': {'#da4e38': ('hair', 0), '#e46e33': ('hair', .2), '#c38d70': ('skin', -.12), '#d8a57d': ('skin', 0), '#7b8994': ('cloth', 0), '#775c55': ('cloth', -.3)},
    'skelet': {},
    'lizard_m': {'#4ba747': ('skin', 0), '#3d734f': ('skin', -.3), '#314152': ('crest', 0), '#c3a38a': ('belly', 0), '#d3bfa9': ('belly', .15), '#775c55': ('cloth', 0), '#483b3a': ('cloth', -.35)},
}
STEEL, DARK, WOOD, WOOD2, GOLD, IRON = '#e4ecf4', '#8a98b0', '#9a6236', '#6a3e22', '#e8c048', '#7c8496'
M = {}
def mon(id, base, weapon=None, **k): M['m_' + id] = dict(base=base, weapon=weapon, **k)
# 해골
mon('skelSoldier', 'skelet', 'sword', torso='bones', steel='#c8a890')
mon('boneGuard', 'skelet', 'sword', torso='armor', cloth='#8a7a5a', hat='iron', hatc='#a89a78')
mon('boneArcher', 'skelet', 'bow', torso='armor', cloth='#7a4a2e', hat='cap', hatc='#7a4a2e')
mon('wraithKnight', 'skelet', 'sword', torso='armor', cloth='#4a6a9a', hat='iron', hatc='#7a9ab8')
# 기사
mon('fallenKnight', 'knight_m', 'greatsword', cloth='#5c5468', plume='#a01e30', visor='#ff4a3a')
mon('mirrorKnight', 'knight_m', 'sword', cloth='#d0dcec', plume='#8ab8f0')
# 두건 쓴 자
mon('necroAcolyte', 'necromancer', 'staff', cloth='#3e5a34', trim='#8ab84a', face='#1c2018', eye='#c8ff7a', glow='#9ae85a')
mon('wraith', 'necromancer', 'staff', cloth='#8aa4c8', trim='#dcecff', face='#2a3854', eye='#ffffff', glow='#9adcff')
mon('cultist', 'necromancer', 'dagger', cloth='#4a2a68', trim='#c45cff', face='#160e20', eye='#e8b0ff')
mon('stargazer', 'necromancer', 'staff', cloth='#34488c', trim='#f0c850', face='#141a34', eye='#fff4b0', glow='#fff0a0', stars=True)
mon('graveKeeper', 'necromancer', 'shovel', cloth='#4a4458', trim='#8a8498', face='#1a1820', eye='#ffb04a')
mon('darkArcher', 'necromancer', 'bow', cloth='#38304c', trim='#7a5aa8', face='#120e1a', eye='#c88aff', bowc='#5a4a78')
# 주술사 · 마녀
mon('goblinShaman', 'orc_shaman', 'staff', skin='#5c9a3e', cloth='#8a5a30', mark='#f0d050', glow='#9be15d')
mon('iceShaman', 'orc_shaman', 'staff', skin='#7ab4d4', cloth='#e4eef8', mark='#ffffff', glow='#bfeaff')
mon('clockmaker', 'orc_shaman', 'hammer', skin='#a8884a', cloth='#6a4a34', mark='#ffd860')
mon('chortShaman', 'chort', 'staff', skin='#d8482e', glow='#ff9a3a')
mon('shieldDemon', 'chort', 'sword', skin='#a03058', steel='#d8c0c8')
mon('bogWitch', 'wizzard_f', 'staff', cloth='#5c7a34', skin='#a8c080', hair='#7a8468', glow='#9ae85a')
mon('frostWitch', 'wizzard_f', 'staff', cloth='#7cc4ec', skin='#d4e8f8', hair='#ffffff', glow='#c8f4ff')
mon('raidQueen', 'wizzard_f', 'staff', cloth='#5aa8e8', skin='#d8ecff', hair='#ffffff', glow='#7ae0ff', crown=True)
# 사냥꾼 · 약탈자
mon('forestArcher', 'elf_m', 'bow', cloth='#5c7a34', skin='#f0bc90', hair='#8a5630', eye='#3a4a5a', hat='cap', hatc='#4a6a2c')
mon('hawkRider', 'elf_m', 'bow', cloth='#4a78a8', skin='#f0bc90', hair='#e8e4d8', eye='#3a4a6a', hat='cap', hatc='#c89a40')
mon('iceArcher', 'elf_f', 'bow', cloth='#8ac4ec', skin='#e8f0f8', hair='#c8e4f8', eye='#3a7ac0', flower='#5aa0e0', bowc='#a8dcf8')
mon('bandit', 'elf_m', 'dagger', cloth='#6a5a4c', skin='#d8a078', hair='#3a2a20', eye='#2a2020', hat='cap', hatc='#a83a34', mask='#a83a34')
mon('orcRaider', 'orc_warrior', 'axe', skin='#6a9a3c', cloth='#8a4a2a', hat='iron', hatc='#8a7a68')
mon('orcWarlord', 'orc_warrior', 'greataxe', skin='#5c8c34', cloth='#a02828', hat='horns', hatc='#e8dcc0')
mon('rockThrower', 'ogre', 'rock', skin='#a89478', cloth='#6a5040')
# 도마뱀 · 왕국 병사 (2026-12-22 · 방패가 얼굴을 가리고 창에 외곽선이 없던 것)
mon('lizardWarrior', 'lizard_m', 'spear', skin='#5c9a3e', crest='#2f5a34', belly='#e8dca0', cloth='#8f4029')
mon('lavaLizard', 'lizard_m', 'claw', skin='#e0562a', crest='#8a2a1c', belly='#f8c060', cloth='#4a2a28')
mon('dragonGuard', 'lizard_m', 'spear', skin='#3e7cb0', crest='#e8c048', belly='#f4d890', cloth='#2c3a7a', shield=('#2c5a8c', '#e8c048'))
mon('royalGuard', 'knight_m', 'spear', cloth='#a8b4c8', plume='#3a62b0')
mon('ghoul', 'ice_zombie', 'claw', skin='#94a868', eye='#e8ecc0')

FRAME = {'necromancer': None, 'ice_zombie': None}  # 걷기 그림이 따로 없는 것: 서기 그림이 걷기를 겸한다
def tile(n):
    x, y, w, h = TL[n]; return SHEET.crop((x, y, x + w, y + h))

def rows_of(im): b = im.getbbox(); return b[1], b[3]

def body(sp, name):
    fr = tile(name); col = {k: v for k, v in sp.items() if isinstance(v, str) and v.startswith('#')}
    sw = {hx(k): v for k, v in SKIN[sp['base']].items()}
    px = fr.load()
    for y in range(fr.height):
        for x in range(fr.width):
            c = px[x, y]
            if c[3] and c in sw and sw[c][0] in col: px[x, y] = hx(shade(col[sw[c][0]], sw[c][1])) if sw[c][1] else hx(col[sw[c][0]])
            elif c == hx('#fdf7ed') and sp.get('visor'): pass
    top, bot = rows_of(fr)
    if sp['base'] == 'skelet': fr = torso(fr, sp, top); top, bot = rows_of(fr)
    out = Image.new('RGBA', (W, H)); ox, oy = CX - fr.width // 2, FOOT + 1 - fr.height
    out.alpha_composite(fr, (ox, oy)); o = out.load(); T = oy + top
    if sp.get('visor'):  # 투구 틈의 붉은 눈: 눈구멍의 세로줄 하나를 빛으로
        for y in range(T, FOOT):
            for x in range(CX, W):
                if o[x, y] == hx('#fdf7ed'): o[x, y] = hx(shade(sp['cloth'], .5))
        ln = hx(shade(sp['cloth'], -.35)); hits = [(x, y) for y in range(T + 5, T + 14) for x in range(CX - 1, CX + 6) if o[x, y] == ln and o[x, y + 1] == ln and o[x - 1, y] != ln and o[x + 1, y] != ln]
        for x, y in hits: o[x, y] = hx(sp['visor'])
    if sp.get('mask'):  # 도적: 입을 가린 천
        ys = [y for y in range(T, FOOT) for x in range(CX, CX + 6) if o[x, y] == hx(sp['eye'])]
        if ys:
            for y in range(max(ys) + 1, max(ys) + 3):
                for x in range(CX - 6, CX + 8):
                    if o[x, y][:3] in (hx(sp['skin'])[:3], hx(shade(sp['skin'], -.12))[:3]): o[x, y] = hx(sp['mask'] if y == max(ys) + 1 else shade(sp['mask'], -.25))
    if sp.get('stars'):
        c = hx(sp['cloth'])
        for x, y in ((CX - 5, T + 3), (CX - 1, T + 2), (CX - 5, T + 9), (CX - 3, T + 12), (CX + 3, T + 12)):
            if o[x, y] == c: o[x, y] = hx('#ffffff' if (x + y) % 2 else '#f0d878')
    if sp.get('crown'):
        for x, y0 in ((CX - 3, 1), (CX - 1, 0), (CX + 1, 1), (CX + 3, 0)):  # 모자 띠 위의 금관
            col_y = next((y for y in range(T, FOOT) if o[x, y] == OL and y > T + 5), None)
            if col_y: o[x, col_y - 1] = hx(GOLD); o[x, col_y - 2] = hx(GOLD) if y0 == 0 else o[x, col_y - 2]
    if sp.get('hat'):
        rows, hx0, hy0, d = HATS[sp['hat']]; c = sp.get('hatc') or d
        pal = {'k': OL, 'c': hx(c), 'd': hx(shade(c, -.3)), 'w': hx(shade(c, .5))}
        hxx = ox + hx0 - (1 if sp['base'] == 'skelet' and sp['hat'] != 'horns' else 0)
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in pal and 0 <= T + hy0 + j: o[hxx + i, T + hy0 + j] = pal[ch]
    return out

def torso(fr, sp, top):
    """해골: 머리를 석 줄 들어 올리고 그 자리에 몸통을 넣는다 (머리와 받침대뿐이던 몸)"""
    up = 3; out = Image.new('RGBA', (16, 23)); base = 23 - fr.height
    neck = top + 9  # 머리 아래 첫 줄
    out.alpha_composite(fr.crop((0, neck, 16, fr.height)), (0, neck + base))
    head = fr.crop((0, top, 16, neck)); hy = top + base - up
    o = out.load(); bottom = rows_of(fr)[1] + base  # 발바닥 다음 줄
    y0, y1 = hy + 9, bottom - 3
    c = {'armor': sp.get('cloth', '#888888'), 'bones': '#f4ead8'}[sp['torso']]
    lo, hi, li = hx(shade(c, -.32)), hx(shade(c, .22)), hx(c)
    for y in range(y0, max(y1, y0 + 3)):
        for x in range(3, 12): o[x, y] = OL
        for x in range(4, 11): o[x, y] = lo if x < 6 else hi if x == 10 and sp['torso'] == 'armor' else li
        if sp['torso'] == 'bones' and (y - y0) % 2 == 1:  # 갈비뼈
            for x in range(4, 11): o[x, y] = OL if x not in (7, 8) else lo
    if sp['torso'] == 'armor':
        yb = max(y1, y0 + 3) - 1
        for x in range(4, 11): o[x, yb] = hx('#4a3426') if x != 8 else hx(GOLD)  # 허리띠
    out.alpha_composite(head, (0, hy))
    return out

# ── 무기: 손(0,0)에서 축 u(끝 쪽) · v(앞쪽)로 정한 모양 ──
def wpn(kind, u, v, sp, pull=0):
    st, st2 = sp.get('steel', STEEL), shade(sp.get('steel', STEEL), -.35); a = abs(v)
    if kind in ('sword', 'greatsword', 'dagger'):
        L, w = {'sword': (11, 1.05), 'greatsword': (15, 1.6), 'dagger': (6.5, .8)}[kind]
        if -2.6 <= u < -.4: return WOOD2 if a < .75 else None
        if -.4 <= u < .7: return GOLD if a < (2.6 if kind != 'dagger' else 1.6) else None
        if .7 <= u <= L and a < min(w, (L - u) * .7 + .35): return st if v > -.35 else st2
    elif kind in ('axe', 'greataxe'):
        L, r = (9, 3.6) if kind == 'axe' else (12, 4.6)
        if L - 5.2 <= u <= L - .3 and .4 < v < r - abs(u - (L - 2.7)) * .35: return st if v > r - 1.7 else st2
        if kind == 'greataxe' and L - 5 <= u <= L - .5 and -3.4 + abs(u - (L - 2.7)) * .3 < v < -.4: return st2
        if -4 <= u <= L and a < .75: return WOOD
    elif kind == 'hammer':
        if 6 <= u <= 9.6 and a < 2.9: return IRON if v < 1.4 else st
        if -3 <= u < 6 and a < .75: return WOOD
    elif kind == 'spear':
        if 11 <= u <= 15.4 and a < min(1.7, (15.4 - u) * .55 + .3): return st if v > 0 else st2
        if 10 <= u < 11 and a < 1.3: return GOLD
        if -8 <= u < 10 and a < .75: return WOOD
    elif kind == 'shovel':
        if 6 <= u <= 10.6 and a < min(2.2, (10.6 - u) * .8 + .5): return st if v > 0 else st2
        if -6 <= u < 6 and a < .75: return WOOD
    elif kind == 'staff':
        g = sp.get('glow', '#78dcff')
        if math.hypot(u - 9, v) < 2.15: return '#ffffff' if math.hypot(u - 9.6, v + .7) < .8 else g
        if 5.6 <= u <= 7.6 and 1.2 < a < 2.4: return WOOD2
        if -6 <= u <= 7 and a < .75: return WOOD
    elif kind == 'bow':
        c = sp.get('bowc', '#a8683a'); x = 3.4 * (1 - (u / 7.4) ** 2)
        if abs(u) <= 7.4 and abs(v - x) < .85: return c if abs(u) > 1.6 else shade(c, -.35)
        if abs(u) <= 7 and abs(v - (-pull * (1 - abs(u) / 7))) < .55: return '#f4f0e4'
    elif kind == 'arrow':  # 축이 앞 (u) : 화살
        if 7 <= u <= 9.6 and a < (9.6 - u) * .6 + .3: return st
        if -4 <= u < 7 and a < .55: return '#c89a60'
        if -5.4 <= u < -3 and a < 1.3: return '#f0f0e8'
    elif kind == 'rock':
        r = math.hypot(u, v * 1.05)
        if r < 4.6 + .5 * math.sin(math.atan2(v, u) * 5): return '#c0b4a0' if u > 1.4 else '#94887a' if u > -1.6 else '#6c6258'
    return None

def draw(im, kind, x0, y0, deg, sp, pull=0):
    # 무기 끝이 땅 아래(칸 밖)로 나가 잘리지 않게: 내려친 무기는 각도를 덜 숙이고 · 그래도 넘치면 손과 함께 올린다 (2026-12-22)
    def low(d):
        a = math.radians(d); ux, uy, vx, vy = math.cos(a), -math.sin(a), math.sin(a), math.cos(a)
        return max((y for y in range(y0, H + 30) for x in range(W) if wpn(kind, (x - x0) * ux + (y - y0) * uy, (x - x0) * vx + (y - y0) * vy, sp, pull)), default=0) - (H - 2)
    while deg < -2 and low(deg) > 0: deg += 2
    up = max(0, low(deg)); y0 -= up
    a = math.radians(deg); ux, uy, vx, vy = math.cos(a), -math.sin(a), math.sin(a), math.cos(a)
    lay = Image.new('RGBA', (W, H)); p = lay.load(); hit = set()
    for y in range(H):
        for x in range(W):
            dx, dy = x - x0, y - y0; c = wpn(kind, dx * ux + dy * uy, dx * vx + dy * vy, sp, pull)
            if c: p[x, y] = hx(c); hit.add((x, y))
    for x, y in hit:
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + d[0], y + d[1])
            if q not in hit and 0 <= q[0] < W and 0 <= q[1] < H and p[q][3] == 0:
                # 활은 활대와 시위 사이를 비워 둔다
                if kind == 'bow' and p[x, y][:3] == (244, 240, 228): continue
                p[q] = OL
    im.alpha_composite(lay); return up

def hand(im, x, y, c):
    p = im.load()
    for dx in range(-1, 3):
        for dy in range(-1, 3):
            if (dx in (-1, 2)) and (dy in (-1, 2)): continue
            if 0 <= x + dx < W and 0 <= y + dy < H: p[x + dx, y + dy] = hx(c) if dx in (0, 1) and dy in (0, 1) else OL

def lean(im, d, squat=0):
    """몸을 칸 단위로만 옮긴다: 위로 갈수록 d칸 기울고 · 아래쪽 줄을 squat만큼 빼 주저앉는다"""
    t, b = rows_of(im); out = Image.new('RGBA', (W, H)); src = [y for y in range(t, b)]
    cut = b - max(4, (b - t) // 5)
    if squat: src = [y for y in src if not (cut - squat <= y < cut)]
    n = len(src)
    for i, y in enumerate(src):
        yy = b - n + i; out.alpha_composite(im.crop((0, y, W, y + 1)), (max(0, round(d * (n - i) / n)), yy)) if d >= 0 else out.alpha_composite(im.crop((-round(d * (n - i) / n), y, W, y + 1)), (0, yy))
    return out

SWING = {'mel': [(-4, -9, 142), (4, 1, -8), (4, 2, -28), (2, 1, 20)], 'spear': [(-6, 0, 4), (1, -1, 0), (2, -1, 0), (0, 0, 50)], 'staff': [(0, -5, 100), (4, -3, 50), (4, -3, 44), (1, -1, 78)], 'rock': [(-5, -15, 90), None, None, None]}
def arm(im, x0, y0, x1, y1, c):  # 몸에서 손까지 두 칸 굵기의 팔
    n = max(abs(x1 - x0), abs(y1 - y0), 1); pts = {(round(x0 + (x1 - x0) * k / n) + a, round(y0 + (y1 - y0) * k / n) + b) for k in range(n + 1) for a in (0, 1) for b in (0, 1)}
    p = im.load()
    for x, y in pts:
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + d[0], y + d[1])
            if q not in pts and 0 <= q[0] < W and 0 <= q[1] < H and q[0] > x0: p[q] = OL
    for x, y in pts:
        if 0 <= x < W and 0 <= y < H: p[x, y] = hx(c)

def armed(sp, im, bob, mode, i):
    kind = sp['weapon']; t, b = rows_of(im); skin = sp.get('hand') or {'skelet': '#f4ead8', 'necromancer': shade(sp.get('cloth', '#888888'), .3), 'knight_m': shade(sp.get('cloth', '#888888'), .2)}.get(sp['base'], sp.get('skin', '#f0c8a0'))
    big = sp['base'] == 'ogre'
    x, y = CX + (6 if not big else 11), min(FOOT - 6 - bob, b - (5 if not big else 9))
    out = im.copy()
    if sp.get('shield'):  # 뒷손의 작은 방패: 얼굴을 가리지 않게 등 쪽 허리에
        c, g = sp['shield']; sx = CX - 10 + (0 if mode != 'attack' else (0, 2, 2, 1)[i]); sy = y - 5; p = out.load()
        for j, r in enumerate(['kkkkkkk', 'kcgccdk', 'kcgccdk', 'kgggggk', 'kcgccdk', 'kcgccdk', '.kgcdk.', '..kkk..']):
            for q, ch in enumerate(r):
                if ch != '.' and 0 <= sy + j < H: p[sx + q, sy + j] = {'k': OL, 'c': hx(c), 'd': hx(shade(c, -.3)), 'g': hx(g)}[ch]
    if mode != 'attack':
        if kind == 'rock': draw(out, 'rock', x + 1, y - 3, 90, sp); hand(out, x - 2, y, skin); return out
        if kind == 'claw': return out
        ang = {'spear': 90, 'staff': 90, 'bow': 90, 'shovel': 84}.get(kind, 62)
        y -= draw(out, kind, x + (1 if kind != 'bow' else 0), y, ang, sp); hand(out, x, y, skin); return out
    if kind == 'bow':
        x += (1, 2, 2, 1)[i]; y -= 3
        y -= draw(out, 'bow', x + 1, y, 90, sp, 5 if i == 0 else 0)
        if i == 0: draw(out, 'arrow', x + 1, y, 0, sp)
        hand(out, x + 3, y, skin)
        if i == 0: hand(out, x - 5, y, skin)
        return out
    if kind == 'claw':  # 구울: 팔을 치켜들었다 할퀸다
        dx, dy = [(-1, -11), (5, -4), (5, 1), (0, 0)][i]
        if i < 3:
            arm(out, CX + 1, y - 3, x + dx, y + dy, skin); p = out.load()
            for k in (-1, 1, 3): p[x + dx + 2, y + dy + k - (0 if i else 2)] = hx('#f0f4d8')
        return out
    key = 'rock' if kind == 'rock' else kind if kind in ('spear', 'staff') else 'mel'; s = SWING[key][i]
    if kind == 'rock':
        if i == 0: draw(out, 'rock', CX + 2, max(5, t - 3), 90, sp); hand(out, CX - 3, t + 1, skin); hand(out, CX + 6, t + 1, skin)
        elif i < 3: arm(out, x - 5, y - 3, x + 4, y - (6, 3)[i - 1], skin)
        return out
    dx, dy, ang = s
    if i == 0 and key == 'mel':  # 치켜든 무기는 몸 뒤에 (얼굴을 가리지 않게)
        back = Image.new('RGBA', (W, H)); draw(back, kind, x + dx - 2, y + dy, ang, sp); back.alpha_composite(im); hand(back, x + dx, y + dy, skin); return back
    dy -= draw(out, kind, x + dx, y + dy, ang, sp); hand(out, x + dx, y + dy, skin)
    return out

def build(id):
    sp = M[id]; b = sp['base']; single = b in FRAME
    idle = [body(sp, f'{b}_anim_f{i}' if single else f'{b}_idle_anim_f{i}') for i in range(4)]
    run = idle[1:] + idle[:1] if single else [body(sp, f'{b}_run_anim_f{i}') for i in range(4)]
    tall = min(rows_of(i)[0] for i in idle); bobs = lambda im: max(0, FOOT + 1 - rows_of(im)[1])
    base = min(idle, key=lambda im: rows_of(im)[0])
    big = 2 if b != 'ogre' else 3
    atk = [lean(base, -big, 1), lean(base, big + 1), lean(base, big + 1, 1), lean(base, 1, 1)]
    if sp['weapon'] in ('bow', 'staff'): atk = [lean(base, -1), lean(base, 1), lean(base, 1), base]
    return [('idle', [armed(sp, im, 0, 'idle', i) for i, im in enumerate(idle)]), ('run', [armed(sp, im, bobs(im), 'run', i) for i, im in enumerate(run)]), ('attack', [armed(sp, im, 0, 'attack', i) for i, im in enumerate(atk)])]

if __name__ == '__main__':
    meta = {}; img = Image.new('RGBA', (4 * W, len(M) * 3 * H)); r = 0
    M['royalGuard'] = M.pop('m_royalGuard')  # 이 그림은 성지 · 왕도 사람도 쓴다 (p_royalGuard)
    for id in M:
        an = {}
        rows = build(id); y0 = r * H
        ed = os.path.join(HERE, '..', 'art', 'edit', f'p_{id}.png')  # 도트 편집기로 고친 그림이 있으면 그것을 쓴다
        blk = Image.new('RGBA', (4 * W, 3 * H))
        for j, (nm, fr) in enumerate(rows):
            an[nm] = {'row': j, 'n': len(fr)}
            for i, im in enumerate(fr): blk.paste(im, (i * W, j * H))
        if os.path.exists(ed) and Image.open(ed).size == blk.size: blk = Image.open(ed).convert('RGBA'); print(id, '고친 그림을 쓴다')
        img.paste(blk, (0, y0)); meta['p_' + id] = {'img': 'mon_people.png', 'w': W, 'h': H, 'y0': y0, 'anims': an}; r += 3
    img.save(os.path.join(OUT, 'mon_people.png')); json.dump(meta, open(meta_path('mon_people'), 'w'), indent=1)
    build_manifest(); print(len(M), '마리')
