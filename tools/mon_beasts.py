# 짐승 · 벌레 몬스터를 0x72 그림체로 (2026-12-22 사용자: 「그림체 다른 것들 고쳐」)
# 예전 creatures.py 짐승은 도형을 뼈대로 돌려 찍어 음영이 자글자글하고 머리가 작았다 → 플레이어와 같은 문법으로:
# 큰 네모 머리 · 두 눈(가로 1 · 세로 2 · 사이 2칸) · 납작한 2~3단 색(왼쪽 어둡게) · 짧은 다리 · #222222 외곽선 · 부위는 칸 단위로만 움직인다.
# 줄: 서기 4 · 걷기 4 · 공격 4(준비 → 치기 → 뻗은 끝 → 거두기). 같은 이름(c_… · raptor_…)의 옛 그림을 대신한다. python3 tools/mon_beasts.py
import json, math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sprites import build_manifest, meta_path, OUT
from people import shade
from mon_people import tile
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, G = 64, 40, 39  # G = 맨 아래 줄(발밑 외곽선)
K = '#222222'
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def pal(a, u='#e8d8b0', g='#ffffff', **k):
    p = dict(a=a, b=shade(a, -.3), c=shade(a, .28), d=shade(a, -.5), u=u, v=shade(u, -.2), g=g, h=shade(g, -.3), e=K, k=K, w='#fdf7ed', m='#4a1c28', r='#d85a5a', t='#fdf7ed', n='#3a2a2e', y='#facb3e')
    p.update(k); return p

class Cv:
    def __init__(s, p): s.im = Image.new('RGBA', (W, H)); s.p = {k: hx(v) for k, v in p.items()}
    def put(s, rows, x, y, line=True, flip=False):  # 조각 하나: 외곽선을 두르고 얹는다 (조각이 겹치는 곳에도 짙은 선이 남는다)
        px = s.im.load(); on = {}; x += 8  # 칸을 양옆 8칸 넓혔다 (날개 · 꼬리가 잘리지 않게)
        for j, r in enumerate(rows):
            r = r[::-1] if flip else r
            for i, ch in enumerate(r):
                if ch != '.' and ch != ' ': on[(x + i, y + j)] = s.p[ch]
        if line:
            for (a, b) in on:
                for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (a + d[0], b + d[1])
                    if q not in on and 0 <= q[0] < W and 0 <= q[1] < H: px[q] = hx(K)
        for (a, b), c in on.items():
            if 0 <= a < W and 0 <= b < H: px[a, b] = c

# 동작: (몸 dx, dy, 머리 dx, dy, 입 벌림)
IDLE = [(0, 0, 0, 0, 0), (0, 0, 0, 1, 0), (0, 1, 0, 1, 0), (0, 1, 0, 0, 0)]
RUN = [(0, 0, 0, 0, 0), (0, -1, 0, -1, 0), (0, 0, 0, 1, 0), (0, -1, 0, 0, 0)]
ATK = [(-1, 1, -3, 2, 0), (3, -1, 5, 0, 1), (3, 0, 5, 1, 1), (1, 0, 1, 0, 0)]
MOT = {'idle': IDLE, 'run': RUN, 'attack': ATK}
STEP = [(2, 0), (0, -1), (-2, 0), (0, 0)]

def legs(cv, xs, h, mode, f, near, foot='d', w=2):
    for i, x in enumerate(xs):
        dx, dy = (0, 0)
        if mode == 'run2': dx, dy = STEP[(f + (i % 2) * 2 + 2) % 4]; dx = min(dx, 0)  # 큰 몸: 뒷다리가 몸 밖으로 나가지 않게
        if mode == 'run': dx, dy = STEP[(f + (i % 2) * 2 + (0 if near else 2)) % 4]
        if mode == 'attack': dx = (-1 if f == 0 else 1 if f in (1, 2) and i == len(xs) - 1 else 0)
        c = 'a' if near else 'b'
        cv.put([c * w] * (h - 1) + [foot * w], x + dx, G - h + dy)

def quad(p, head, opened, body, tail, lx, lh, hp, bp, tp, tails=None):
    """네발짐승: 다리 → 꼬리 → 몸 → 앞다리 → 머리 순서로 겹친다"""
    def draw(mode, f):
        bx, by, hx_, hy, op = MOT[mode][f]; cv = Cv(p)
        legs(cv, [x + 3 for x in lx], lh, mode, f, False)
        t = tails[f % len(tails)] if tails else tail; sw = [0, 0, 1, 1][f] if mode != 'run' else [0, 1, 0, 1][f]
        cv.put(t, tp[0] + bx, tp[1] + by + sw)
        legs(cv, lx, lh, mode, f, True)
        cv.put(body, bp[0] + bx, bp[1] + by)
        cv.put(opened if op else head, hp[0] + hx_, hp[1] + hy)
        return cv.im
    return draw

R = {}
# ── 늑대 · 하이에나 · 표범 ──
WOLF = ["..c.......c..", "..ca.....ca..", "..aaaaaaaaa..", ".baaaaaaaaaa.", ".baaagaagaaa.", ".baaaeaaeaaa.", ".bbaaaaccccnn", "..baaacccccnn", "..bbaacccccc."]
WOLFO = WOLF[:7] + ["..baaaccccccc", "..bbammtmmtm.", "...bammmmmm..", "...bbuuuuu..."]
WBODY = ["..ccccccccc....", ".aaaaaaaaaaaa..", "baaaaaaaaaaaaaa", "baaaaaaaaaaaaaa", "bbaauuuuuuaaaaa", ".bbuuuuuuuuuaa."]
WTAIL = ["cc...", "aac..", "baac.", ".baaa", "..baa", "...ba"]
R['c_frostWolf'] = quad(pal('#b8d0e8', '#f0f6fc', '#4aa8f0'), WOLF, WOLFO, WBODY, WTAIL, [13, 23], 5, (20, 20), (11, 27), (7, 22))
HY = [".cc......cc..", ".cga....cga..", ".baaaaaaaaa..", ".baaaaaaaaaa.", ".baaaeaaeaaa.", ".baaaeaaeaaa.", ".bbaaaagggnn.", "..baaagggggg.", "..bbaagggggg."]
HYO = HY[:7] + ["..baaaggggggg", "..bbammtmmtm.", "...bammrrmm..", "...bbggggg..."]
HB = [".....hhhhhhhh..", "...hhhhhhhhhh..", ".aaaaaaggaaaaa.", "baaggaaaaaaaaaa", "baaaaaagaaggaaa", "bbagaaaaaaaaaaa", ".bbuuuuuuuuaaa."]
R['c_hyena'] = quad(pal('#d0a05c', '#ecd8a4', '#6a4630'), HY, HYO, HB, ["hh..", "gga.", ".aa.", "..aa"], [13, 23], 5, (20, 19), (11, 27), (8, 27))
PA = [".aa.....aa..", ".aba....aba.", ".aaaaaaaaaaa", "baaaaaaaaaaa", "baaagaagaaaa", "baaagaagaaaa", "bbaaaaccncca", ".baaaccccccc", "..bbaacccca."]
PAO = PA[:7] + [".baaacccccc.", "..bammtmmt..", "..bbmmmmm...", "...bcccc...."]
R['c_panther'] = quad(pal('#54488a', '#6a5ea0', '#ffe070'), PA, PAO, WBODY, ["aa....", "aa....", ".aa...", ".baa..", "..baaa", "...bba"], [13, 23], 5, (20, 20), (11, 27), (6, 22))
# ── 멧돼지 ──
BO = ["..aa.....aa...", "..aba...aba...", ".aaaaaaaaaaa..", "baaaaaaaaaaaa.", "baaaaeaaeaaaa.", "baaaaeaaeaaaa.", "bbaaaaccccccc.", "bbaataccnccnct", ".bbattccnccntt", "..bbbacccccct."]
BB = ["....gg.gg.gg.gg..", "...ggggggggggggg.", "..aagaaggaaggaaag", ".aaaaaaaaaaaaaaaa", "baaaaaaaaaaaaaaaa", "baaaaaaaaaaaaaaaa", "bbaaaaaaaaaaaaaaa", "bbbaaaaaaaaaaaaa.", ".bbbuuuuuuuuuaa.."]
BT = ["g..", "ga.", ".aa"]
BA = [(-2, 1, -3, 2, 0), (4, -1, 6, 1, 0), (4, 0, 6, 0, 0), (1, 0, 1, 0, 0)]
def boar(p):
    q = quad(p, BO, BO, BB, BT, [13, 23], 4, (22, 23), (8, 26), (6, 28))
    def draw(mode, f):
        if mode != 'attack': return q(mode, f)
        MOT['attack'] = BA
        try: return q(mode, f)
        finally: MOT['attack'] = ATK
    return draw
R['c_boarRunner'] = boar(pal('#9a4e30', '#c08058', '#4a2c28'))
R['c_chargeBoar'] = boar(pal('#96703e', '#c49c64', '#4e3626'))
# ── 불도롱뇽 ──
SA = ["...g..g..g....", "..aggaggagaa..", ".baaaaaaaaaaa.", "baaaaaaaaaaaaa", "baaaaeaaeaaaaa", "baaaaeaaeaaaaa", "bbaaaaaaaanana", ".bbuuuuuuuuuu.", "..vuuuuuuuuu.."]
SAO = SA[:7] + [".bbammmmmmmmm.", "..bammrrrrm...", "..vuuuuuuuuu.."]
SB = ["...g..g..g....", "..aggaggagga..", ".aaaaaaaaaaaaa", "baaaaaaaaaaaaa", "bbuuuuuuuuuuaa"]
ST = [["..y....", ".yg....", ".ggy...", ".ggg...", "..aa...", "..baa..", "...baaa", "....bba"], ["...y...", "..gy...", ".gyg...", ".ggg...", "..aa...", "..baa..", "...baaa", "....bba"]]
R['c_salamander'] = quad(pal('#e4622e', '#fcd48a', '#facb3e'), SA, SAO, SB, None, [14, 23], 3, (24, 25), (12, 32), (6, 28), ST)
# ── 랩터: 두 발 · 긴 꼬리 · 큰 머리 ──
RH = ["..gg..........", ".ggaaaaaa.....", ".baaaaaaaaaaa.", "baaaaaaaaaaaaa", "baaaeaaeaaaana", "baaaeaaeaaaaaa", "bbaaaaaaattata", ".bbauuuuuuuuu.", "..buuuuuu....."]
RHO = RH[:6] + ["bbaaaaaaataata", ".bbammtmmtm...", "..bammmrrmm...", "..buuuuuuuuu..", "...uuuuuu....."]
RB = ["......aaaa.", "...aaaaaaaa", ".aaggaaaauu", "baaaaggaauu", "baaaaaaaauu", "bbaaaaaauu.", ".bbbaaaaa.."]
RT = ["a.........", "aaa.......", ".baaaa....", "..bbaaaaa.", "....bbbaaa"]
def raptor(p, crest=RH):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p)
        S = STEP if mode == 'run' else [(0, 0)] * 4
        fx, fy = S[(f + 2) % 4]; cv.put(['bbb.', 'bbb.', 'bb..', '.bb.', '.bb.', '.bbb'], 21 + fx + bx, G - 7 + fy)
        cv.put(RT, 3 + bx, 24 + by + [0, 0, 1, 1][f]); cv.put(RB, 13 + bx, 25 + by); cv.put(['aaauu'] * 5, 19 + bx + dx // 3, 22 + by, line=True)
        fx, fy = S[f]; cv.put(['aaaa', 'aaaa', '.aaa', '.aa.', '.aa.', '.ttt'], 15 + fx + bx, G - 7 + fy)
        cv.put(['aa.', '.at'], 24 + bx + (2 if op else 0), 30 + by)
        cv.put(RHO if op else RH, 20 + dx, 15 + dy + (1 if mode == 'run' and f % 2 else 0)); return cv.im
    return draw
R['raptor_beast'] = raptor(pal('#4ba747', '#e8dca0', '#2c6e4a'))
R['raptor_alpha'] = raptor(pal('#c8463a', '#f4d8a0', '#facb3e'))
# ── 전갈 ──
SH = [".aaaaaaaaa.", "aaccaaaaaaa", "baaaeaaeaaa", "baaaeaaeaaa", "bbaaaaaaaaa", ".bbbmmmmab."]
SBD = ["..cccc.cccc..", ".aaaak.aaaaa.", "baaaakaaaaaka", "baaaakaaaaaka", "bbaaakaaaaaka", ".bbbbkbbbbbk."]
CL = [".aa..a.", "aaa..aa", "aaa.aaa", "baaaaaa", ".baaab."]
CLC = [".aaaa..", "aaaaaa.", "akkkkkk", "baaaaa.", ".baab.."]
def scorpion(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); s = f if mode == 'run' else 0
        by = by if mode != 'run' else [0, -1, 0, -1][f]
        for i, x in enumerate((11, 15, 19)): k = [0, 1, 0, -1][(s + i) % 4]; cv.put(['bb', '.d'], x + k, G - 2)
        # 꼬리 마디: 머리 위로 휜다 · 칠 때 앞으로 내리꽂는다
        pts = [(9, 30), (6, 26), (5, 21), (7, 16), (12, 13)]; tip = (17, 14)
        if mode == 'attack' and f in (1, 2): pts = [(10, 30), (8, 27), (8, 23), (10, 19), (14, 16), (18, 15), (22, 16)]; tip = (26, 18)
        elif mode == 'attack' and f == 0: pts = [(8, 30), (4, 27), (2, 22), (3, 17), (6, 13)]; tip = (11, 12)
        elif f in (1, 2): pts = [(9, 30), (6, 26), (5, 22), (7, 17), (12, 14)]; tip = (17, 15)
        for q in pts: cv.put(['aca', 'baa', 'bba', 'bba'], q[0] + bx, q[1] + by)
        cv.put(['gg..', 'ggg.', '.hgg', '...g'], tip[0] + bx, tip[1] + by)
        cv.put(['..bb', '.bb.', 'bb..'], 30 + dx // 2, 27 + dy); cv.put(CLC if op else CL, 32 + dx // 2, 23 + dy)
        cv.put(SBD, 10 + bx, 31 + by); cv.put(SH, 20 + bx + dx // 3, 29 + by + dy // 2)
        cv.put(['bbbbb', 'bbbbb'], 28 + dx // 2, 34 + dy // 2); cv.put(CLC if op else CL, 31 + dx, 32 + dy // 2); return cv.im
    return draw
R['c_sandScorpion'] = scorpion(pal('#dcae5e', g='#7a3a24'))
R['c_desertScorpion'] = scorpion(pal('#a8683a', g='#d8362e'))
# ── 딱정벌레 ──
def beetle(p, horn):
    SHL = ["......cccccc......", "....ccccccckaaa...", "..aaccaaaaakaaaa..", ".aaaccaaaaakaaaaa.", ".aaaaaaaaaakaaaaa.", "baaaaaaaaakaaaaaaa", "baaaaaaaaakaaaaaaa", "bbaaaaaaaakaaaaaab", "bbbaaaaaakaaaaaabb", ".bbbbbbbbkbbbbbbb."]
    HD = [".hhhhhhhh.", "hhhhhhhhhh", "hhhyhhyhhh", "hhhyhhyhhh", "dhhhhhhhhh", ".ddkhhkhh."]
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); s = f if mode == 'run' else 0
        for i, x in enumerate((10, 16, 22)): k = [0, 1, 0, -1][(s + i * 2) % 4]; cv.put(['dd.', '.dd', '.dd'], x + k, G - 3 - (1 if mode == 'run' and k == 1 else 0))
        cv.put(SHL, 7 + bx, 26 + by)
        cv.put(horn, 29 + dx, 19 + dy + (2 if op else 0)); cv.put(HD, 23 + dx, 29 + dy); return cv.im
    return draw
HORN1 = ["......g.", ".g....gg", ".gg..ggg", "..gg.gg.", "..ggggg.", "...ggg..", "...gg...", "..ggg...", "..hhg...", ".hhg...."]
HORN2 = [".....gg.", "....gg..", "...gg...", "...gg...", "..ggg...", "..gg....", "..hg....", ".hhg....", ".hgg....", ".hg....."]
bt = pal('#2f8a60', g='#4a4038'); bt.update(h='#3a4a44', d='#26302c'); R['c_bigBeetle'] = beetle(bt, HORN1)
ib = pal('#6c8cb0', g='#c8d8e8'); ib.update(h='#46586e', d='#2c3846', y='#ff9a4a'); R['c_ironBeetle'] = beetle(ib, HORN2)
# ── 산호 게: 앞모습 ──
CB = ["....aaaaaaaaaaa....", "..aaccaaaaaaaaaaa..", ".aaccaaaaaaaaaaaaa.", "baaaaaaaaaaaaaaaaaa", "baaaaaaaaaaaaaaaaab", "bbaaaakkkkkkkaaaabb", ".bbuuuuuuuuuuuuubb.", "...vvvvvvvvvvvvv..."]
PO = [".aa...aa.", "aac..aaa.", "aac..aaa.", "aaaa.aaa.", "baaaaaab.", ".baaaab..", "..baab..."]
PC = ["..aaaaa..", ".aaccaaa.", ".aackaaa.", ".aaakaaa.", ".baakaab.", "..baaab..", "...bab..."]
def crab(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); s = f if mode == 'run' else -1
        for i, x in enumerate((13, 17, 28, 32)): k = 0 if s < 0 else [0, 1, 0, -1][(s + i * 2) % 4]; cv.put(['bb', 'bb', 'bb', 'd.'] if i < 2 else ['bb', 'bb', 'bb', '.d'], x + k, G - 4)
        cv.put(['g...g', 'gg.gg', '.g.g.', '.ggg.', '..g..', '..g..'], 14 + bx, 22 + by); cv.put(['g.g', '.gg', '.g.'], 20 + bx, 24 + by)
        up = {'idle': [0, 1, 1, 0], 'run': [0, -1, 0, -1], 'attack': [-3, 4, 4, 1]}[mode][f]; fw = {'attack': [-2, 5, 5, 1]}.get(mode, [0] * 4)[f]
        cv.put(['bb.', 'bbb', 'bbb', '.bb'], 10 + bx, 27 + by); cv.put(PO, 5 + bx, 20 + by - (up if mode == 'attack' and f == 0 else -up if mode != 'attack' else 0), flip=True)
        for x in (24, 28): cv.put(['we', 'we', 'aa', 'aa', 'aa'], x + bx, 23 + by + (up if mode == 'idle' else 0))
        cv.put(CB, 14 + bx, 28 + by)
        cv.put(['.bbb', 'bbbb', 'bbb.'], 32 + fw // 2, 28 + by); cv.put(PC if op else PO, 32 + fw, 21 + up + by); return cv.im
    return draw
R['c_coralCrab'] = crab(pal('#e8603e', '#fccba3', '#f472b0'))
# ── 말벌 ──
WH = [".n.....n..", "..n...n...", ".aaaaaaaa.", "aaaaaaaaaa", "aarraarraa", "aarraarraa", "baaaaaaaaa", ".bbbyyybb."]
def wasp(p):
    AB = ["...yyyyyy", ".kkyykkyy", "ykkyykkyy", "ykkyykkyy", "hkkhykkyh", ".kkhhkkh.", "...hhhh.."]
    UPW = [".ww......", "wwww.....", "wuwww....", ".uuwww...", "..uuwww..", "...uuww..", "....uuw.."]
    DNW = ["wwwww....", "wuuwwwww.", ".uuuuwwww", "...uuuuww"]
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, 0, 1][f] if mode != 'attack' else by
        up = f % 2 == 0; ox = 8; oy = -3
        if op:  # 배를 앞으로 말아 침을 찌른다
            cv.put(UPW, 9 + ox + bx, 17 + oy + by); cv.put(AB[1:], 12 + ox + bx, 28 + oy + by); cv.put(['wt..', 'wwtt', '...t'], 21 + ox + bx, 31 + oy + by)
        else:
            if up: cv.put(UPW, 13 + ox + bx, 15 + oy + by)
            else: cv.put(DNW, 10 + ox + bx, 21 + oy + by)
            cv.put(['tw.', '..w'], 3 + ox + bx, 30 + oy + by); cv.put(AB, 5 + ox + bx, 25 + oy + by)
        cv.put(['bb', '.b'], 15 + ox + bx, 31 + oy + by); cv.put(['bb', '.b'], 19 + ox + bx, 31 + oy + by)
        if up: cv.put(UPW, 8 + ox + bx, 16 + oy + by)
        else: cv.put(DNW, 6 + ox + bx, 22 + oy + by)
        cv.put(WH, 14 + ox + dx // 2 + bx, 21 + oy + by + dy // 2); return cv.im
    return draw
wp = pal('#4a3a3e', '#a8c8e0', '#e8a820'); wp.update(r='#da4e38', h='#c8861e', n='#222222'); R['c_jungleWasp'] = wasp(wp)
# ── 벌레 · 뱀: 마디가 물결친다 ──
SEG = ["..cccc..", ".aaaaaa.", "baaaaaaa", "baaaaaaa", "bbaaaaaa", ".buuuuu."]
def wave(mode, f, i): return round((1.6 if mode == 'run' else .7) * math.sin(f / 4 * 6.283 - i * 1.1))
LH = ["..aaaaaaa..", ".aaccaaaaa.", "baaaeaaeaaa", "baaaeaaeaaa", "baaammmmmaa", "baammtmtmma", "baamtmmmtma", "bbammtmtmma", ".bbammmmma."]
LHO = LH[:4] + ["baammmmmmma", "bammtmmtmmm", "bamtmmmmmtm", "bammmmmmmmm", "bbmtmmmmmtm", ".bbmtmmtmm."]
def leech(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p)
        for i, (x, y, r) in enumerate(((7, 35, 0), (11, 33, 1), (17, 32, 1))):
            sg = ["aaaa", "baaa", "bbba"] if r == 0 else SEG; cv.put(sg, x + bx + (i if mode == 'attack' and f == 0 else 0), y + min(0, wave(mode, f, i)))
        cv.put(LHO if op else LH, 22 + dx, 29 + min(0, dy + wave(mode, f, 3)) - (1 if op else 0)); return cv.im
    return draw
R['c_leech'] = leech(pal('#a04450', '#c87a78'))
SEH = ["..g............", ".ggg..aaaa.....", "gggaaaaaaaaa...", ".ghaaaaaaaaaaa.", "..baaaaeaaeaaaa", "gghaaaaeaaeaana", ".ghbaaaaaaaaaaa", "..bbuuuuuuuuuu.", "...vuuuuuuu...."]
SEHO = SEH[:6] + [".ghbaaaaaaatata", "..bbammmmmmm...", "...bmmrrrrrr...", "...vuuuuuuuuu..", "....uuuuuu....."]
def serpent(p):
    S2 = ["...gg...", "..cccc..", ".aaaaaa.", "baaaaaaa", "baaaaaaa", ".buuuuu."]
    NK = [".aaaauu", "baaaauu", "baaaauu", "bbaaauv"]
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p)
        cv.put(["g...", "gga.", ".gaa", "..aa", "..ba"], 3 + bx, 31 + wave(mode, f, 0)); 
        for i, x in enumerate((7, 13, 19)): cv.put(S2, x + bx, 33 + min(0, wave(mode, f, i)))
        for i, (x, y) in enumerate(((22, 32), (23, 28), (23, 24))): cv.put(['.' * 0 + 'g' + r if j == 1 else '.' + r for j, r in enumerate(NK)] , x + bx + dx * (i + 1) // 4, y + dy // 2 * i // 2 + (0 if i else 3))
        cv.put(SEHO if op else SEH, 21 + dx, 15 + dy + (wave(mode, f, 3) if mode != 'attack' else 0)); return cv.im
    return draw
R['c_seaSerpent'] = serpent(pal('#36a2a4', '#d8f0b8', '#facb3e'))
def sandworm(p):
    S3 = ["..cccccccc..", ".aaaaaaaaaa.", "baaaaaaaaaaa", "bbaaaauuuuuu", ".bbbbvvvvvv."]
    MW = ["...aaaaaaaa...", ".aaaccaaaaaaa.", "aaammmmmmmaaa.", "aammtmtmtmmaaa", "aamtmmmmmtmaaa", "bamtmkkkmtmaaa", "bamtmmmmmtmaaa", "bammtmtmtmmaaa", "bbbmmmmmmmaaa.", ".bbbbbbbbbbb.."]
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p)
        cv.put(["ccaa", "baaa", "bbba"], 5 + bx, 35)
        cv.put(["..cccc..", ".aaaaaa.", "baaaaaaa", "bbaaaauu", ".bbbvvv."], 8 + bx, 33 + min(0, wave(mode, f, 0)))
        for i, y in enumerate((33, 29, 25)): cv.put(S3, 14 + i + bx * i // 2 + dx * i // 4 + (wave(mode, f, i) if mode != 'attack' else 0), y + (dy // 2 if i == 2 else 0))
        cv.put([r[::-1] for r in MW], 17 + dx + (wave(mode, f, 3) if mode != 'attack' else 0), 15 + dy); return cv.im
    return draw
R['c_sandWorm'] = sandworm(pal('#d8a058', '#f4dca0'))

# ── 민달팽이: 0x72 slug 그대로 + 색 · 이끼/얼음 덩이 ──
def slug(cols, lump):
    def draw(mode, f):
        fr = tile(f'slug_anim_f{(f + (1 if mode == "run" else 0)) % 4}').copy(); px = fr.load()
        for y in range(fr.height):
            for x in range(fr.width):
                c = '#%02x%02x%02x' % px[x, y][:3]
                if px[x, y][3] and c in cols: px[x, y] = hx(cols[c])
        t = fr.getbbox()[1]; cv = Cv(lump['p'])
        if mode == 'attack':  # 움츠렸다 몸을 쭉 늘인다 (줄 단위로 옮기기만)
            d = [-2, 4, 5, 1][f]; o = Image.new('RGBA', (W, H)); n = fr.height - t
            for j in range(t, fr.height): o.alpha_composite(fr.crop((0, j, fr.width, j + 1)), (24 + round(d * (1 - (j - t) / n)), H - fr.height + j + (1 if f == 0 and j < t + n - 4 else 0)))
            cv.im = o; sh = d // 2
        else: cv.im.alpha_composite(fr, (24, H - fr.height)); sh = 0
        a = cv.im.load()
        for x, y in lump['at']:  # 등에 붙은 덩이: 그 칸 위 첫 몸 칸에 얹는다
            X = 16 + x + sh; top = next((j for j in range(H) if a[X + 8, j][3]), None)
            if top: cv.put(lump['map'], X - 1, max(top - y, H - 11))
        return cv.im
    return draw
# ── 하피: 0x72 엘프 몸 + 날개 · 새 발 ──
WU = ["aa......", "caaa....", ".caaaa..", ".bcaaaa.", "..bcaaaa", "...bbaaa", "....bbaa", ".....bb."]
WM = ["..aaaaaa", "caaaaaaa", "ccaaaaaa", ".bccaaaa", "..bbccaa", "....bbbb"]
WD = ["....aaaa", "...aaaaa", "..aaaaaa", ".caaaaa.", ".ccaaab.", "ccaab...", "ccbb....", "cb......"]
def harpy(p, hair, skin):
    sw = {'#ee8e2e': shade(hair, -.25), '#facb3e': hair, '#da4e38': shade(hair, -.25), '#fccba3': skin, '#5698cc': '#8a2a1a', '#3d734f': '#c8a070', '#4ba747': '#f0d8a8'}
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != "attack" else min(by, 0) * 2
        fr = tile(f'elf_f_idle_anim_f{0 if mode != "idle" else f}').copy(); px = fr.load()
        for y in range(fr.height):
            for x in range(fr.width):
                c = '#%02x%02x%02x' % px[x, y][:3]
                if px[x, y][3] and c in sw: px[x, y] = hx(sw[c])
        w, wy = [(WU, -5), (WM, -1), (WD, 2), (WM, -1)][f] if mode != 'attack' else [(WU, -6), (WD, 1), (WD, 2), (WM, -1)][f]
        x0, y0 = 16 + bx, 9 + by
        cv.put(w, x0 - 6, y0 + 15 + wy); cv.put(w, x0 + 13, y0 + 15 + wy, flip=True)
        kick = 4 if op else 0
        cv.put(['gg', '.g', 'ggg'] if not op else ['gg..', '.ggg', '.g.g'], x0 + 5 + kick, y0 + 27 - (2 if op else 0)); cv.put(['gg', '.g', 'ggg'] if not op else ['gg..', '.ggg', '.g.g'], x0 + 9 + kick, y0 + 27 - (3 if op else 0))
        cv.im.alpha_composite(fr, (x0 + 8, y0)); return cv.im
    return draw

# ── 붉은 용: 큰 머리 · 짧은 목 · 박쥐 날개 (더 큰 칸) ──
DH = ["..tt....tt......", "...ta...ta......", "..aaaaaaaaaa....", ".aaccaaaaaaaaa..", ".aaaaaaaaaaaaaa.", "baaaayaayaaaaaa.", "baaaakaakaaanana", "baaaaaaaaaaaaaaa", "bbaaaaaaaaaaaaaa", ".bbaatuatuatuat.", "..bbuuuuuuuuuu.."]
DHO = DH[:8] + ["bbaaaaaaaaaaaaaa", ".bbaatmtmmtmmtm.", ".bbammmmrrrrr...", "..bammmrrrrrr...", "..bbuutuutuutu..", "...uuuuuuuuuuu.."]
DB = ["....g..g..g.......", "..aagaagaagaaa....", ".aaaaaaaaaaaaaaa..", "baaaaaaaaaaaaaaaa.", "baaaaaaaaaaaaaaaaa", "baaaaaaaaaaauuuuua", "bbaaaaaaauuuuuuuua", "bbbaaaauuuuuuuuuu.", ".bbbbvvvvvvvvvv..."]
WNG = [["a...........", "aa..........", "abba........", "abhhaa......", "abhhhhaa....", "ahbhhhhba...", ".ahbhhhbhha.", ".ahhbhhbhhha", "..a.hbhbhhha", "....a.bbhhaa", "......a.bbaa", ".........baa"],
       ["....aaaaa...", ".aabhhhbaa..", "abhhhhbhhha.", "ahhhhbhhhhaa", "a.hhbhhhbhaa", "...a.hhbhhaa", "......a.bbaa"]]
def dragon(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p)
        w = WNG[0 if mode == 'attack' or f in (0, 3) else 1]; wx, wy = 9 + bx, 27 + by - len(w)
        cv.put(w, wx + 5, wy); legs(cv, [18, 28], 5, 'run2' if mode == 'run' else mode, f, False, 't', 4)
        cv.put(["g.......", "ga......", "aa......", "baa.....", ".baaa...", "..bbaaaa", "....bbaa"], 1 + bx, 26 + by + (f % 2)); legs(cv, [13, 25], 5, mode, f, True, 't', 4)
        cv.put(['.aaaaa.', 'baaaauu', 'baaaauu', 'baaauuu', 'baaauuu'], 23 + bx + dx // 3, 22 + by); cv.put(DB, 11 + bx, 26 + by); cv.put(w, wx, wy)
        cv.put(DHO if op else DH, 26 + dx, 13 + dy); return cv.im
    return draw
dr = pal('#c8402e', '#f0c078', '#f0e0b8', n='#5a1c18'); dr['h'] = '#8e2c3c'; R['c_raidDragon'] = dragon(dr)
# ── 말 ──
HH = ["..a...a......", ".gaa.aa......", ".ggggaaaa....", "gggaaaaaaaaa.", "gghaeaaeaaaaa", ".ghaeaaeaauuu", ".ghbaaaaauuuu", ".gh.bbaaauknu", "......bbvvvv."]
HHO = HH[:8] + ["....bbammmm..", "......uuuuu.."]
HBD = [".ccccccccccc.", "aaaaaaaaaaaaa", "baaaaaaaaaaaa", "baaaaaaaaaaaa", "bbaaaaaaaaaaa", ".bbbbbbbbbba."]
def horse(p):
    q = quad(p, HH, HHO, HBD, ["ggg.", "ggga", "hgg.", "hgg.", "hhg.", ".hh."], [14, 24], 8, (24, 14), (13, 25), (9, 26))
    def draw(mode, f):
        im = q(mode, f); bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); cv.im = im
        nk = Cv(p); nk.put(['ggaaaa', 'ghaaaa', 'ggaaaa', 'ghaaaa', '.gaaaa'], 23 + bx + dx // 3, 21 + by); cv.im.alpha_composite(nk.im); cv.put(HHO if op else HH, 24 + dx, 14 + dy); return cv.im
    return draw
R['c_horse'] = horse(pal('#a8683c', '#d8a878', '#4a2e26', n='#4a2a20'))

# ══ 형태가 안 읽히던 작은 것들 (2026-12-22 사용자: 별빛 정령을 「매우 잘못된 예시」로 · 「내가 준 것도 고쳐도 돼」) ══
# 떠 있는 것은 칸 아래에 6칸을 비워 둔다. 얼굴은 언제나 큰 두 눈 — 멀리서도 무엇인지 읽히게.
def floaty(top4, face, faceo, tail4, arm, p, x=16, y=17, back=None):
    """정령: 흔들리는 머리 끝(넷) + 얼굴 + 꼬리(넷) + 떠 있는 두 손"""
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != 'attack' else by; X, Y = x + (dx if mode == 'attack' else 0), y + by + (1 if mode == 'attack' and f == 0 else 0)
        if back: back(cv, X, Y, mode, f)
        t = tail4[f]; F = faceo if op else face; n = len(top4[0])
        lag = -1 if mode == 'run' else 0; w = len(F[0])
        cv.put(t, X + (w - len(t[0])) // 2 + lag - (2 if op else 0), Y + n + len(F) - 1)
        cv.put([r for r in top4[f]] + F, X, Y)
        if arm:
            k = [0, 1, 1, 0][f]; r = 3 if op else 0
            cv.put(arm, X - 4 + (r and 2), Y + n + 5 + k - (3 if mode == 'attack' and f == 0 else 0)); cv.put([q[::-1] for q in arm], X + w + 2 + r, Y + n + 5 - k + (1 if not op else -1))
        return cv.im
    return draw
FT = [["......a.......", ".....aa...a...", "..a..aaa..a...", "..aa.aaaaaa..."], [".....a........", "..a..aa..a....", "..a.aaa.aa....", "..aaaaaaaaa..."], ["..........a...", "...a..a..aa...", "..aa.aa..aa...", "..aaaaaaaaa..."], ["........a.....", "...a...aa.....", "...aa..aaa.a..", "..aaaaaaaaaa.."]]
FF = [".baaagagaaaaa.", "baaagggggaaaaa", "baagggggggggaa", "baagggkggkggaa", "baagggkggkggaa", "bbagggggggggaa", ".bbaggggggga..", "..bbaaaaaaa..."]
FFO = FF[:5] + ["bbagggggggggaa", ".bbagggkkgga..", "..bbaakrrkaa.."]
FTL = [["bbaaaaa", ".bbaaa.", "..bba..", "..b...."], ["bbaaaaa", ".bbaaa.", ".bba...", "..b...."], ["bbaaaaa", ".bbaaa.", "..baa..", "....a.."], ["bbaaaaa", "..baaa.", "..bba..", "...b..."]]
ARM = ["aa", "ga"]
R['c_spFire'] = floaty(FT, FF, FFO, FTL, ARM, pal('#e4482e', g='#facb3e'))
R['c_spSand'] = floaty(FT, FF, FFO, FTL, ARM, pal('#c88a3c', g='#f6e0a0'))
WT = [["......aa......", ".....aaa......", "....caaaa.....", "...caaaaaa...."], [".....aa.......", ".....aaa......", "....caaaa.....", "...caaaaaa...."], [".......aa.....", "......aaa.....", "....caaaa.....", "...caaaaaa...."], ["......aa......", ".....aaaa.....", "....caaaa.....", "...caaaaaa...."]]
WF = ["..ccaaaaaaaa..", ".wcaaaaaaaaaa.", ".waaaaaaaaaaa.", "baaaakaakaaaaa", "baaaakaakaaaaa", "baaaaaaaaaaaaa", ".baarraaarraa.", ".bbaaaaaaaaab.", "..bbbaaaaabb.."]
WFO = WF[:6] + [".baarrakkarra.", ".bbaaakrrkaab.", "..bbbaakkabb.."]
WTL = [["bbaaaab", ".bbaab.", "..bb...", "......."], ["bbaaaab", ".baabb.", "...bb..", "......."], ["bbaaaab", ".bbaab.", "...b...", "...c..."], ["bbaaaab", ".bbabb.", "..bb...", "..c...."]]
R['c_spWater'] = floaty(WT, WF, WFO, WTL, ["ca", "ab"], pal('#4a9ae0', r='#7ac0f4', c='#a8dcfa'))
AT = [["....aaaa......", "..aaa..aaa....", ".aa..aa..aa...", ".aaaaaaaaaa..."], ["...aaaa.......", "..aa..aaaa....", ".aa.aa...aa...", ".aaaaaaaaaa..."], ["..aaaa........", ".aa..aaaaa....", ".aaaaa...aa...", "..aaaaaaaaa..."], ["....aaaa......", "..aaa..aaaa...", ".aa.aaa...aa..", ".aaaaaaaaaaa.."]]
AF = [".bbaaaaaaaaaa.", "bcccccccccaaaa", "baaaaaaaaaaaaa", "baaaakaakaaaaa", "baaaakaakaaaaa", "bccccaaaacccca", ".bbaaaaaaaaaa.", "..bbbaaaaab..."]
AFO = AF[:6] + [".bbaaaakkaaaa.", "..bbbakrrkb..."]
ATL = [["bccccca", ".bbaaa.", "..ccc..", "...ba.."], ["bccccca", "..baaa.", ".ccc...", "..ba..."], ["bccccca", ".bbaaa.", "...ccc.", "..ba..."], ["bccccca", ".baaa..", "..ccc..", "....ba."]]
R['c_spWind'] = floaty(AT, AF, AFO, ATL, ["ca", "ab"], pal('#a8b0e4', c='#eceffc'))
LT = [["....g...g.....", "...ggg.ggg....", "...gwg.gwg....", "....gyyyg....."], ["....g...g.....", "...ggg.ggg....", "...gwgygwg....", "....gyyyg....."], ["....g..g......", "...ggggggg....", "...gwg.gwg....", "....gyyyg....."], [".....g..g.....", "...ggggggg....", "...gwg.gwg....", "....gyyyg....."]]
LF = ["..ccaaaaaaaa..", ".ccaaaaaaaaaa.", "baauuuuuuuuaaa", "bauuukuukuuuaa", "bauuukuukuuuaa", "bauruuuuuuruaa", ".bbuuuuuuuuaa.", "..bbbaaaaaab.."]
LFO = LF[:6] + [".bbuuuukkuuaa.", "..bbbakrrkab.."]
LTL = [["aabbbaa", ".aaaaa.", ".ba.ba.", "......."], ["aabbbaa", ".aaaaa.", "..babb.", "......."], ["aabbbaa", ".aaaaa.", ".ba.ba.", "......."], ["aabbbaa", ".aaaaa.", ".bbab..", "......."]]
def lwing(cv, X, Y, mode, f):
    w = [["aa....", "caaa..", ".ccaaa", "..bbaa"], ["......", ".aaaaa", "ccccaa", ".bbbbb"]][(f if mode != 'attack' else 0) % 2]
    cv.put(w, X - 5, Y + 6); cv.put(w, X + 13, Y + 6, flip=True)
R['c_spLeaf'] = floaty(LT, LF, LFO, LTL, None, pal('#5cb04a', '#e8f8c0', '#f080a8', r='#f4a0a0'), back=lwing)
# 별빛 정령: 또렷한 별 모양 몸 + 밤하늘빛 옷자락
STB = ["........aa........", "........aa........", ".......caaa.......", ".......caaa.......", "aaaacccaaaaaaaaaaa", ".aacccaaaaaaaaaab.", "..aacaaaaaaaaaab..", "...aaakaakaaaab...", "...baakaakaaaab...", "...baaaaaaaaaab...", "..baarraaarraaab..", "..baaaaaaaaaaaab..", "..baaaabbbbaaaab..", "..bbbbb....bbbbb.."]
STO = STB[:10] + ["..baarrakkarraab..", "..baaaakmmkaaaab..", "..baaaabkkbaaaab..", "..bbbbb....bbbbb.."]
def star(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != 'attack' else [1, -2, -1, 0][f]; X, Y = 14 + (dx if mode == 'attack' else 0), 20 + by
        for i in range(3): q = f + i * 1.4; cv.put([".w.", "wyw", ".w."] if (f + i) % 2 else ["w"], [X - 5, X + 20, X - 3][i], [Y + 8, Y + 1, Y - 2][i] + (f + i) % 2, line=False)
        cv.put(STO if op else STB, X, Y); return cv.im
    return draw
R['c_spStar'] = star(pal('#ffd84a', r='#f89a5a', c='#fff6c0', y='#ffe88a'))
# ── 감시안: 맑은 눈알 + 박쥐 날개 ──
EYE = ["....wwwwww....", "..wwwwwwwwww..", ".wwwwwwwwwwww.", ".wwwwwwaaaaww.", "vwwwwwaakkaaww", "vwwwwwakkkkaww", "vwwwwwakkwkaww", "vvwwwwaakkaaww", ".vwwwwwaaaaww.", ".vvwwwwwwwwwv.", "..vvvwwwwwvv..", "....vvvvvv...."]
EYO = EYE[:3] + [".wwwwwaaaaaaw.", "vwwwwaaakkaaaw", "vwwwwaakkkkaaw", "vwwwwaakkwkaaw", "vvwwwaaakkaaaw", ".vwwwwaaaaaaw.", ".vvwwwwwwwwwv.", "..vvvwwwwwvv..", "....vvvvvv...."]
BW = [["g.......", "gg......", "ghg.....", "ghhgg...", ".ghhhgg.", ".g.ghhhg", "....g.gg"], ["........", ".gggggg.", "gghhhhgg", "ghghhghg", "g..gg..g"], ["....gggg", "..gghhhg", ".ghhhhgg", ".ghghg..", "ghgg....", "gg......", "g......."]]
def eyeb(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != 'attack' else 0; w = BW[[0, 1, 2, 1][f]]; o = [-3, 0, 2, 0][f]; X = 17 + (dx if mode == 'attack' else 0)
        cv.put(w, X - 7, 23 + o + by); cv.put(w, X + 13, 23 + o + by, flip=True); cv.put(EYO if op else EYE, X, 20 + by); return cv.im
    return draw
ey = pal('#d8402e', '#fdf7ed', '#6a4a94'); ey['v'] = '#c8bccc'; R['c_eye'] = eyeb(ey)
# ── 망령: 두건 유령 ──
GH = ["....aaaaaa....", "..aaaaaaaaaa..", ".acaaaaaaaaaa.", ".acaakkkkkkkaa", "baaakkkkkkkkka", "baaakkykkykkka", "baaakkykkykkka", "baaakkkkkkkkka", "bbaaakkkkkkkaa", ".bbaaaaaaaaaa.", ".bbaaaaaaaaaa.", ".bbbaaaaaaaaa.", ".bbbaaaaaaaaa."]
GHO = GH[:7] + ["baaakkkrrkkkka", "bbaaakkrrkkkaa"] + GH[9:]
GHT = [[".bbbaaaaaaaaa.", ".bb.baaa.aaaa.", "..b..aa...aa..", "......a...a..."], [".bbbaaaaaaaa..", "..bbbaa.aaaa..", "..b..a...aa...", ".........a...."], [".bbbaaaaaaaa..", ".bbb.aaaa.aa..", ".bb...aa...a..", ".b....a......."], [".bbbaaaaaaaaa.", "..bb.aaa.aaa..", "...b..a...aa..", "...........a.."]]
def ghost(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != 'attack' else 0; X = 17 + (dx if mode == 'attack' else 0); Y = 17 + by
        cv.put(GH[:0] + (GHO if op else GH) + GHT[f], X, Y); r = 5 if op else 0; u = -4 if mode == 'attack' and f == 0 else 0
        cv.put(["aaa.", "baaa", ".b.a"], X - 3 + r, Y + 11 + u); cv.put([".aaa", "aaaa", "a.a."] if not op else ["aaaaa.", "aaaaaa", "..a.a."], X + 12, Y + 10 + u - (2 if op else 0)); return cv.im
    return draw
R['c_ghost'] = ghost(pal('#8c98b8', y='#9af0ff', r='#d85a5a')); R['c_ghostInk'] = ghost(pal('#4a3a78', y='#e89aff', r='#d85a9a'))
# ── 부풀이: 둥근 풍선 + 굵은 촉수 ──
GB = ["....ccccccc.....", "..ccccaaaaaaa...", ".cccaaaaaaaaaa..", ".ccaaaaaaaaaaaa.", "bcaaaaaaaaaaaaaa", "baaaaaaakaakaaaa", "baaaaaaakaakaaaa", "baaaaaaaaaaaaaaa", "bbaaaaarkkkraaaa", ".bbaaaaaaaaaaab.", "..bbbaaaaaaabb..", "...bbbbbbbbbb..."]
GBO = GB[:8] + ["bbaaaaarkkkraaaa", ".bbaaaakmmmmkab.", "..bbbaaakkkkbb..", "...bbbbbbbbbb..."]
def bloat(p):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [0, -1, -1, 0][f] if mode != 'attack' else by; X = 15 + (dx if mode == 'attack' else 0); Y = 17 + by
        for i, x in enumerate((2, 6, 10)):
            k = [0, 1, 0, -1][(f + i) % 4]; cv.put(["bb", "bb", "ab", "ab"], X + x + 1, Y + 11); cv.put(["ab", "a."], X + x + 1 + k, Y + 15)
        cv.put(GBO if op else GB, X, Y); return cv.im
    return draw
R['c_gasBloat'] = bloat(pal('#b4c84c', c='#dcec90', r='#e8a060')); R['c_jelly'] = bloat(pal('#5aa8ec', c='#b8e4fc', r='#f0a0c0'))
# ── 두꺼비 · 개구리: 눈이 머리 위로 솟은 넓은 얼굴 ──
FG = ["...aaa...aaa....", "..aywka.aywka...", "..aykka.aykkaa..", ".aaaaaaaaaaaaaa.", "baaaaaaaaaaaaaaa", "baakkkkkkkkkkkka", "bbuuuuuuuuuuuuua", ".vuuuuuuuuuuuuu.", "..vvuuuuuuuuuv.."]
FGO = FG[:5] + ["baammmmmmmmmmmma", "bbmmmrrrrrrrrmma", "bbmmrrrrrrrrrmma", ".vuuuuuuuuuuuuu.", "..vvuuuuuuuuuv.."]
FB = ["..ggaaggaa..", ".aggaaggaaa.", "baaaaaaaaaaa", "baaaaaaaaaaa", "bbaaaaaaaaaa", ".bbbuuuuuuu."]
def frog(p, spit):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); h = [0, -3, -4, -1][f] if mode == 'run' else 0; st = mode == 'run' and f in (1, 2)
        if mode == 'attack': dx = dx // 2
        cv.put(["bb.", "bbb"] if not st else ["bb..", ".bbb", "...b"], 27 + (2 if st else 0), G - 2 + h)
        cv.put(FB, 11 + bx // 2, 32 + min(by, 0) + h); cv.put(["aaa.", "aaaa", "baaa", ".ddd"] if not st else ["aaaa", "baa.", "bb..", "dd.."], 10 - (3 if st else 0), G - 4 + h + (1 if st else 0))
        cv.put(FGO if op else FG, 17 + dx, 26 + h + min(dy, 1) - (1 if op else 0)); cv.put(["aa", "dd"] if not st else ["aaa", "..d"], 21, G - 2 + h)
        if spit and op: cv.put(["gg", "gg"], 36 + dx, 30)
        return cv.im
    return draw
R['c_toad'] = frog(pal('#8c5e4e', '#e8cca8', '#6a4238'), False); R['c_frog'] = frog(pal('#7cae3a', '#f0ecb0', '#d85a2e'), True)
# ── 거미: 둥근 배 · 큰 머리 · 네 눈 ──
AB = ["....aaaaaa...", "..aaccaaaaaa.", ".aaccagggaaaa", "baaaaagggaaaa", "baaaaaagaaaaa", "baaaaagggaaaa", "bbaaaaaaaaaaa", ".bbbaaaaaaaa.", "...bbbbbbbb.."]
SPH = ["..aaaaaaaa..", ".aaaaaaaaaa.", "aaayaaayaaaa", "aaaaayaayaaa", "aaaaayaayaaa", "baaaaaaaaaa.", ".bbtbbtbbb.."]
def spider(p):
    OUT_ = ["...cccc.", ".ccc..cc", "cc....cc", "......cc", ".......c"]; IN_ = [".cc", "ccc", "c.c", "..c"]
    LO = ["cc......", "cccc....", "..ccc...", "....cc..", ".....cc.", ".....cc.", "......cc"]; LI = ["cc...", "ccc..", ".cc..", "..cc.", "..cc.", "...cc"]
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = by if mode != 'run' else [0, -1, 0, -1][f]; g = lambda i: 0 if mode != 'run' else [1, 0, -1, 0][(f + i * 2) % 4]
        c = lambda r, k: [q.replace('c', k) for q in r]; up = lambda i: -1 if mode == 'run' and (f + i * 2) % 4 == 1 else 0
        cv.put(c(LI, 'b'), 14 + g(1) - 5 + bx, G - 6 + up(1), flip=True); cv.put(c(LI, 'b'), 31 + g(0) + bx, G - 6 + up(0))
        cv.put(AB, 9 + bx, 24 + by); cv.put(SPH, 21 + (dx // 2 if op else 0) + bx, 27 + by + (0 if op else dy // 2))
        cv.put(c(LO, 'h'), 4 + g(0) + bx, G - 7 + up(0), flip=True); cv.put(c(LI, 'h'), 13 + g(1) + bx, G - 6 + up(1), flip=True); cv.put(c(LI, 'h'), 24 + g(0) + bx, G - 6 + up(0))
        if mode == 'attack' and f == 0: cv.put(["....hh", "...hh.", "..hh..", ".hh...", ".hh..."], 29 + bx, 23)  # 앞다리를 치켜든다
        else: cv.put(c(LO, 'h'), 31 + g(1) + bx + (3 if op else 0), G - 7 + up(1))
        return cv.im
    return draw
def sp(a, g, y, h): q = pal(a, g=g, y=y); q['h'] = h; return q
R['c_spider'] = spider(sp('#5a4480', '#a8e04a', '#ff5a4a', '#7a62a4')); R['c_spGlass'] = spider(sp('#8ab4c8', '#f4fcff', '#3af0c0', '#b8dcea')); R['c_spCrawl'] = spider(sp('#d8e4f0', '#8ac8f8', '#4a8af0', '#f4f8fc')); R['c_spGear'] = spider(sp('#a87838', '#f0d060', '#ff7a3a', '#cc9c54'))
# ── 박쥐: 큰 머리에 큰 귀 ──
BH = ["aa......aa", "aga....aga", "aggaaaagga", ".aaaaaaaa.", "aaaaaaaaaa", "aaayaayaaa", "aaayaayaaa", "baaaaaaaaa", ".baataata.", "..bbbbbb.."]
BHO = BH[:7] + ["baammmmmaa", ".bamtmtma.", "..bmmmmb.."]
BRD = ["..w..w....", "..cw.cw...", "..aaaaaa..", ".caaaaaaa.", "caaaaaaaaa", "aaaakaakyy", "aaaakaakyy", "baaaaaaaa.", ".baaaaaa..", "..bbbbb..."]
BRO = BRD[:5] + ["aaaakaakyyy", "aaaakaakrr.", "baaaaaayyy.", ".baaaaaa...", "..bbbbb...."]
def bat(p, BH=BH, BHO=BHO):
    def draw(mode, f):
        bx, by, dx, dy, op = MOT[mode][f]; cv = Cv(p); by = [1, 0, -1, 0][f] if mode != 'attack' else 0; w = BW[[0, 1, 2, 1][f]]; o = [-4, 0, 2, 0][f]; X = 19 + (dx if mode == 'attack' else 0); Y = 23 + by
        cv.put(['d.d'], X + 3, Y + 11); cv.put(w, X - 7, Y + 4 + o); cv.put(w, X + 9, Y + 4 + o, flip=True); cv.put(BHO if op else BH, X, Y); return cv.im
    return draw
def bp(a, g, h, y): q = pal(a, g=g, y=y); q['h'] = h; return q
R['c_bat'] = bat(bp('#5a4a78', '#3e3258', '#8a78a8', '#ff5a5a')); R['c_batFire'] = bat(bp('#d8502e', '#8a2a24', '#f8a040', '#fff0a0')); R['c_batTime'] = bat(bp('#c0903c', '#7a5428', '#f0d078', '#fdf7ed')); R['c_batShard'] = bat(bp('#6ac0d8', '#3e7cae', '#d0f4fc', '#facb3e'), BRD, BRO)
# ── 두더지: 큰 머리 · 분홍 코 · 앞발톱 · 흙더미 (파고들기 dig · 솟기 rise) ──
MB = ["...aaaaaaaa.....", ".aaccaaaaaaaaa..", ".accaaaaaaaaaaa.", "baaaaaaaakaakaaa", "baaaaaaaakaakaaa", "baaaaaaaaaaaaggg", "bbaaaaaaauuuuggg", "bbaaaaaaauuuuuu.", ".bbbaaaaaauuuu.."]
MND = [[".........", "....ss...", "..sSsss..", ".sSssssn."], ["......s.......", "...ssSss.s....", "..sSsssssss...", ".sSssssnssssn."], [".....ssss.......", "...ssSsssss.....", "..sSssssnssss...", ".sSssssssssssn..", "sSsssnsssssnsssn"], ["......ssss......", "...sssSsssss....", "..sSsssssnssss..", ".sSsssnssssssss.", "sSssssssssnssssn"]]
MCL = ["pp.", "ppp", "t.t"]
def mole(p):
    def draw(mode, f):
        cv = Cv(p); m = 'attack' if mode in ('dig', 'rise') else mode; bx, by, dx, dy, op = MOT[m][f]
        if mode in ('dig', 'rise'):
            q = f if mode == 'dig' else 3 - f; y = 29 + [0, 4, 7, 20][q] - (2 if mode == 'rise' and q == 0 else 0)
            if q < 3: cv.put(MB, 16, y); cv.im.paste((0, 0, 0, 0), (0, G + 1, W, H)); cv.put(MCL if q < 2 else ["pp"], 29, min(y + 4, 35) - (4 if q == 1 else 0))
            md = MND[q]; cv.put(md, 16 + (16 - len(md[0])) // 2 + (0 if q else 2), G - len(md))
            for i in range(3 if q in (1, 2) else 0): cv.put(['sS', 's.'][:1 + i % 2], [11, 34, 22][i], [31, 30, 24][i] - q)
            return cv.im
        s = [0, 1, 0, -1][f] if mode == 'run' else 0; b = [0, -1, 0, -1][f] if mode == 'run' else min(by, 1)
        cv.put(["ggg"], 12 + bx, 35 + b); cv.put(["pp", "tt"], 18 - s, G - 2); cv.put(MB, 16 + dx // 2, 29 + b); cv.put(MCL if not op else ["ppp.", "pppt", "ppp.", "...t"], 27 + s + (6 if op else 0), G - 3 - (5 if mode == 'attack' and f == 0 else 3 if op else 0)); return cv.im
    return draw
mp_ = pal('#6e5a62', '#c8a898', '#f0948c'); mp_.update(p='#f0c0a8', s='#7a5438', S='#a07850', n='#523626'); mp_['t'] = '#fdf7ed'; R['c_mole'] = mole(mp_)
# ── 잠복자: 납작 엎드린 몸 · 번쩍이는 큰 눈 · 긴 발톱 ──
LH_ = [".aa......aa..", ".aaa....aaa..", ".aaaaaaaaaaa.", "baaaaaaaaaaaa", "baayyaayyaaaa", "baaykaaykaaaa", "bbaaaaaaaaaaa", ".bbakakakaaa.", "..bbaaaaaaa.."]
LHO_ = LH_[:6] + ["bbammmmmmmmaa", ".bmtmtmtmtma.", ".bmmrrrrrmma.", "..bmtmtmtmb.."]
LBD = ["...g..g..g.....", "..ggagagagaaa..", ".aaaaaaaaaaaaa.", "baaaaaaaaaaaaaa", "baaaaaaaaaaaaaa", "bbbuuuuuuuuaaa."]
def lurk(p): return quad(p, LH_, LHO_, LBD, ["a...", "ba..", ".baa"], [13, 24], 4, (21, 23), (10, 29), (6, 28))
R['c_caveLurker'] = lurk(pal('#5c4c80', '#8878ac', '#8a78b8', y='#f8e87a')); R['c_snowLurker'] = lurk(pal('#d8e4f0', '#ffffff', '#8ac4f0', y='#4aa8f0'))

if __name__ == '__main__':
    used = {}
    for q in range(4):
        t = tile(f'slug_anim_f{q}')
        for c in t.get_flattened_data() if hasattr(t, 'get_flattened_data') else t.getdata():
            if c[3]: used['#%02x%02x%02x' % c[:3]] = used.get('#%02x%02x%02x' % c[:3], 0) + 1
    if '--slug' in sys.argv: print(used); sys.exit()
    R['c_mossSlug'] = slug({'#4ba747': '#a8a05a', '#3d734f': '#7a7440', '#314152': '#5a5438', '#9f294e': '#7a7440'}, {'p': pal('#5cb83c', g='#a8e860'), 'at': ((3, 1), (6, 2)), 'map': [".cc.", "caaa", "baab"]})
    R['c_frostSlug'] = slug({'#4ba747': '#8cc4ec', '#3d734f': '#5a94c8', '#314152': '#40689a', '#9f294e': '#5a94c8'}, {'p': pal('#c4f0ff', g='#ffffff'), 'at': ((3, 4), (6, 5)), 'map': [".w.", ".w.", "wa.", "waa", "aab"]})
    R['c_harpyWar'] = harpy(pal('#4e4468', g='#f0b83c'), '#2e2840', '#e8b898')
    R['c_harpy'] = harpy(pal('#a86438', g='#f0b83c'), '#d8703a', '#fccba3')
    for k in ['c_frostWolf', 'c_hyena', 'raptor_beast', 'raptor_alpha', 'c_sandScorpion', 'c_seaSerpent', 'c_spFire', 'c_spSand', 'c_spWater', 'c_spWind', 'c_spLeaf', 'c_toad', 'c_frog', 'c_spider', 'c_spGlass', 'c_spCrawl', 'c_spGear', 'c_bat', 'c_batFire', 'c_batTime', 'c_batShard', 'c_harpyWar']: R.pop(k, None)  # 이 몬스터들은 원래 그림을 다듬은 것을 쓴다 (tools/mon_polish.py · 2026-12-22 사용자)
    meta = {}; img = Image.new('RGBA', (4 * W, (len(R) * 3 + 2) * H)); y0 = 0
    for n, (k, fn) in enumerate(R.items()):
        md = ('idle', 'run', 'attack') + (('dig', 'rise') if k == 'c_mole' else ()); blk = Image.new('RGBA', (4 * W, len(md) * H)); an = {}
        for r, mode in enumerate(md):
            an[mode] = {'row': r, 'n': 4}
            for f in range(4): blk.paste(fn(mode, f), (f * W, r * H))
        img.paste(blk, (0, y0)); meta[k] = {'img': 'mon_beasts.png', 'w': W, 'h': H, 'y0': y0, 'anims': an}; y0 += len(md) * H  # 도트 편집기로 고친 그림(art/edit)은 build_manifest가 덮는다
    img.save(os.path.join(OUT, 'mon_beasts.png')); json.dump(meta, open(meta_path('mon_beasts'), 'w'), indent=1)
    build_manifest(); print(len(R), '마리')
