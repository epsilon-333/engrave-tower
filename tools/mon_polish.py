"""원래 몬스터 그림 다듬기 (2026-12-22 사용자: 「새로 만들지 말고 다듬어야지」)
원래 그림(사용자 시트 · 고친 그림 · 옛 짐승 그림)의 모양 · 자세 · 장면을 그대로 두고 게임 크기 1:1로
 1) 줄일 때 뭉개지던 도트를 칸마다 가장 많은 색으로 다시 고르고  2) 색을 몇 가지로 묶고 외톨이 점을 지우고
 3) 바깥 외곽선을 한 겹 #222222로 다시 두르고  4) 눈을 장면마다 같은 모양으로 찍는다.
원본 시트는 건드리지 않는다. 다시 만들기: python3 tools/mon_polish.py → mon_polish.png · f_<이름>
"""
import json, os
from collections import Counter
from PIL import Image
from sprites import META, OUT, meta_path, build_manifest
K = (34, 34, 34)
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
def lum(c): return .3 * c[0] + .59 * c[1] + .11 * c[2]
def dist(a, b): return 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
N4 = ((1, 0), (-1, 0), (0, 1), (0, -1)); N8 = N4 + ((1, 1), (1, -1), (-1, 1), (-1, -1))

def load(meta, key, img):
    m = json.load(open(os.path.join(META, meta + '.json')))[key]; im = Image.open(os.path.join(OUT, img)).convert('RGBA'); out = {}
    for a, v in m['anims'].items():
        out[a] = [im.crop(((v.get('col', 0) + i) * m['w'], m.get('y0', 0) + v['row'] * m['h'], (v.get('col', 0) + i + 1) * m['w'], m.get('y0', 0) + (v['row'] + 1) * m['h'])) for i in range(v['n'])]
    return out

def cells(im, k, dark, eye):
    """k배로 줄인 칸 → {(x, y): 색 | K(안쪽 선)} · 눈 색은 빼고 자리만 모은다"""
    w, h = im.size; px = im.load(); W, H = round(w * k), round(h * k); g = {}; ink = {}
    eyes = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] > 128 and eye(px[x, y][:3], x, y, w, h)]
    es = set(eyes); near = lambda x, y: None
    for Y in range(H):
        for X in range(W):
            f = Counter(); d = a = 0.0
            for y in range(int(Y / k), min(h, int((Y + 1) / k + .999))):
                for x in range(int(X / k), min(w, int((X + 1) / k + .999))):
                    q = max(0, min(x + 1, (X + 1) / k) - max(x, X / k)) * max(0, min(y + 1, (Y + 1) / k) - max(y, Y / k)); a += q
                    c = px[x, y]
                    if c[3] < 128 or q <= 0: continue
                    if (x, y) in es: f['e'] += q
                    elif lum(c) < dark: d += q
                    else: f[c[:3]] += q
            s = sum(f.values())
            if s >= a * .5: g[X, Y] = f.most_common(1)[0][0]
            elif s + d >= a * .8 and d > 0: ink[X, Y] = 1
            elif s >= a * .38: g[X, Y] = f.most_common(1)[0][0]
    return g, ink, eyes, W, H

def groups(pts):
    pts = set(pts); out = []
    while pts:
        q = [pts.pop()]; c = []
        while q:
            p = q.pop(); c.append(p)
            for d in N8:
                n = (p[0] + d[0], p[1] + d[1])
                if n in pts: pts.remove(n); q.append(n)
        out.append(c)
    return out

def reduce(cnt, n):
    cnt = Counter(cnt); to = {c: c for c in cnt}
    while len(cnt) > n:
        L = list(cnt); a, b = min(((p, q) for i, p in enumerate(L) for q in L[i + 1:]), key=lambda t: dist(*t) * min(cnt[t[0]], cnt[t[1]]) ** .5)
        if cnt[a] < cnt[b]: a, b = b, a
        cnt[a] += cnt.pop(b)
        for c in to:
            if to[c] == b: to[c] = a
    return to

def polish(anims, k=1, n=5, dark=40, eye=lambda c, x, y, w, h: False, stamp=None, ramp=None, island=3, minpart=4, fix=None, fmap=None):
    raw = {a: [cells(im, k, dark, eye) for im in L] for a, L in anims.items()}
    cnt = Counter(c for L in raw.values() for r in L for c in r[0].values() if c != 'e')
    if ramp: R = [hx(c) for c in ramp]; to = {c: min(R, key=lambda q: dist(c, q)) for c in cnt}
    else: to = reduce(cnt, n)
    if fmap: to = {c: fmap.get('#%02x%02x%02x' % v, None) and hx(fmap['#%02x%02x%02x' % v]) or v for c, v in to.items()}
    out = {}
    for a, L in raw.items():
        fr = []
        for i, (g, ink, eyes, W, H) in enumerate(L):
            g = {p: (to[c] if c != 'e' else 'e') for p, c in g.items()}
            for p in [p for p, c in g.items() if c == 'e']:  # 눈 자리는 둘레 색으로 메운다
                m = Counter(g[q] for d in N8 + ((2, 0), (-2, 0), (0, 2), (0, -2)) if (q := (p[0] + d[0], p[1] + d[1])) in g and g[q] != 'e'); g[p] = m.most_common(1)[0][0] if m else list(to.values())[0]
            # 안쪽 선: 몸 안에서 이어진 것만 남긴다
            for c in groups(ink):
                for p in c:
                    nb = [g[q] for d in N8 if (q := (p[0] + d[0], p[1] + d[1])) in g]
                    if len(c) >= 2: continue
                    if len(nb) >= 5: g[p] = Counter(nb).most_common(1)[0][0]; ink.pop(p)
            # 외톨이 점: 같은 색 덩이가 작으면 둘레에서 가장 많은 색으로
            for _ in range(3):
                seen = set()
                for p in sorted(g):
                    if p in seen: continue
                    q = [p]; comp = {p}
                    while q:
                        u = q.pop()
                        for d in N4:
                            v = (u[0] + d[0], u[1] + d[1])
                            if v in g and v not in comp and g[v] == g[p]: comp.add(v); q.append(v)
                    seen |= comp
                    if len(comp) < island:
                        m = Counter(g[v] for u in comp for d in N4 if (v := (u[0] + d[0], u[1] + d[1])) in g and v not in comp)
                        if m:
                            c = m.most_common(1)[0][0]
                            for u in comp: g[u] = c
            for c in groups(set(g) | set(ink)):
                if len(c) < minpart:
                    for p in c: g.pop(p, None); ink.pop(p, None)
            P = 3; im = Image.new('RGBA', (W + 2 * P, H + 2 * P)); px = im.load()
            for p in g:
                for d in N4:
                    v = (p[0] + d[0], p[1] + d[1])
                    if v not in g: px[v[0] + P, v[1] + P] = K + (255,)
            for p in ink:
                if sum((p[0] + d[0], p[1] + d[1]) in g for d in N4) >= 1 or sum((p[0] + d[0], p[1] + d[1]) in g for d in N8) >= 3: px[p[0] + P, p[1] + P] = K + (255,)
            for p, c in g.items(): px[p[0] + P, p[1] + P] = c + (255,)
            put = lambda x, y, s, px=px, im=im: 0 <= x + P < im.width and 0 <= y + P < im.height and px.__setitem__((x + P, y + P), hx(s) + (255,) if s else (0, 0, 0, 0))
            if stamp and eyes:
                gr = sorted((c for c in groups(eyes) if len(c) >= 1), key=len, reverse=True)
                stamp(put, [(min(p[0] for p in c) * k, min(p[1] for p in c) * k, (max(p[0] for p in c) + 1) * k, (max(p[1] for p in c) + 1) * k, len(c)) for c in gr], g, a, i)
            if fix: fix(put, g, a, i)
            fr.append(im)
        out[a] = fr
    return out

def rnd(v): return int(v + .5)
def white(t): return lambda c, x, y, w, h: min(c) >= t
def pair(face, col='#ffffff'):
    """정령: 눈 덩이의 가운데를 중심으로 하얀 1×2 두 눈 · 사이 2칸 · 둘레는 얼굴 색 하나로"""
    def f(put, B, g, a, i):
        B = [b for b in B if b[4] >= 4][:2] or B[:1]
        y = rnd((min(b[1] for b in B) + max(b[3] for b in B)) / 2 - 1); x = rnd((min(b[0] for b in B) + max(b[2] for b in B)) / 2 - 2)
        while (x + 4, y) not in g and x > 0: x -= 1
        for X in range(x - 1, x + 5):
            for Y in range(y - 1, y + 3):
                if (X, Y) in g and (Y in (y, y + 1) or 0 <= X - x < 4): put(X, Y, face)
        for dx in (0, 3): put(x + dx, y, col); put(x + dx, y + 1, col)
    return f
def at(tab, rows, pal, clear=None, wipe=None):
    """장면마다 정한 자리에 눈을 찍는다 (tab: 'i0' → (x, y) · clear: 먼저 둘레를 이 색으로)"""
    def fx(put, g, a, i):
        t = tab.get(a[0] + str(i)); 
        if not t: return
        x, y = t
        if clear:
            for X in range(x - 1, x + len(rows[0]) + 1):
                for Y in range(y - 1, y + len(rows) + 1):
                    if all((X + d[0], Y + d[1]) in g for d in N4): put(X, Y, clear)
        if wipe:  # 머리에 번진 눈 둘레 색을 몸 색으로
            for X in range(x - 3, x + 6):
                for Y in range(y - 3, y + 2):
                    if g.get((X, Y)) == hx(wipe[0]): put(X, Y, wipe[1])
        for j, r in enumerate(rows):
            for q, c in enumerate(r):
                if c != '.': put(x + q, y + j, pal[c])
    return fx
BK = '#222222'
WOLF = {'i0': (31, 5), 'i1': (31, 5), 'i2': (31, 6), 'i3': (31, 5), 'r0': (31, 5), 'r1': (31, 3), 'r2': (31, 5), 'r3': (31, 4)}
RAP = {'i0': (34, 7), 'i1': (34, 8), 'i2': (34, 8), 'i3': (33, 8), 'r0': (32, 6), 'r1': (32, 5), 'r2': (31, 5), 'r3': (32, 6), 'r4': (32, 5), 'r5': (31, 5), 'b0': (32, 6), 'b1': (31, 5), 'b2': (35, 9), 'b3': (34, 8)}
SER = {'i0': (40, 8), 'i1': (40, 8), 'i2': (40, 9), 'i3': (40, 9), 'r0': (40, 9), 'r1': (39, 7), 'r2': (40, 9), 'r3': (40, 9)}
SPI = {a + k: v for a in 'ir' for k, v in {'0': (25, 8), '1': (25, 8), '2': (24, 9), '3': (24, 9)}.items()}
TOAD = {a + k: v for a in 'ir' for k, v in {'0': (17, 8), '1': (17, 7), '2': (17, 6), '3': (17, 7)}.items()}
FROG = {'i0': (18, 10), 'i1': (18, 10), 'i2': (18, 7), 'i3': (18, 7), 'r0': (18, 10), 'r1': (20, 6), 'r2': (17, 7), 'r3': (18, 7)}
def scorpion(put, g, a, i):
    """모래 전갈: 악어 주둥이처럼 뭉쳐 있던 앞쪽을 집게 둘로 가르고 몸 앞에 두 눈"""
    C = {'#': BK, 'a': '#cfa45e', 'b': '#94703c', 'c': '#e4c68c'}; dy = {'idle': [0, 1, 0, 0], 'run': [0, -1, 0, -1]}[a][i]; cx = 25
    for x in range(cx, cx + 13):
        for y in range(8, 22): put(x, y + dy, None)
    for x0, y0, rows in ((cx, 10, [".####..", "#accb##", "#abb#b#", "#bbb###"]), (cx - 1, 14, [".######...", "####accab#", "aa#aabb##.", "ab#aab#...", "bb#aabb##.", "####aaaab#", "..#######."])):
        for j, r in enumerate(rows):
            for q, c in enumerate(r):
                if c != '.': put(x0 + q, y0 + j + dy, C[c])
    for q in (0, 3):
        for j in (0, 1): put(cx - 5 + q, 15 + j + dy, BK)

R = {}
def build():
    el = lambda n: load('elem_spirits', n, 'elem_spirits.png'); cr = lambda n: load('creatures', n, 'creatures.png'); ct = lambda n: load('critters', n, 'critters.png')
    R['f_elemFire'] = polish(el('u_elemFire'), .6, 5, 45, white(225), pair('#fb8f51'))
    R['f_elemWater'] = polish(el('u_elemWater'), .6, 4, 45, white(225), pair('#6fa8fa'))
    R['f_elemWind'] = polish(el('u_elemWind'), .6, 4, 50, lambda c, x, y, w, h: 31 <= x <= 39 and 17 <= y <= 22 and c[0] > 215, pair('#9b9ecc'))
    R['f_elemLeaf'] = polish(el('u_elemLeaf'), .6, 4, 22, white(225), pair('#a5e393'))
    R['f_gasBloat'] = polish(cr('gasBloat'), 1, dark=22, ramp=['#b8c85a', '#8f9c46', '#727c38', '#d2e088', '#f8f0c0', '#3a1a10'], island=2)
    R['f_toad'] = polish(ct('u_toad'), .6, 5, 22, fix=at(TOAD, ['.kk.', 'kyyk', 'kykk', '.kk.'], {'y': '#f3b856', 'k': BK}, '#936556'))
    R['f_frog'] = polish(ct('u_frog'), .6, 5, 22, fix=at(FROG, ['wwk', 'wkk', 'wwk'], {'w': '#f4eec4', 'k': BK}, '#799c43'))
    R['f_spider'] = polish(load('spider', 'u_spider', 'spider.png'), 1, dark=22, ramp=['#4f455c', '#887b9a', '#3e3448'], fix=at(SPI, ['r.r', 'r.r'], {'r': '#ff4a3e'}))
    R['f_bat'] = polish(load('critters', 'u_bat2s', 'bat2s.png'), 1, dark=22, ramp=['#4a3c5c', '#8f7a98'], fmap=None, fix=at({a + str(k): (19, 11) for a in 'ir' for k in range(4)}, ['r', 'r'], {'r': '#ff6a5e'}))
    R['f_harpyWarrior'] = polish(load('harpy_warrior', 'u_harpyWarrior', 'harpy_warrior.png'), 1, 7, 22, minpart=9)
    R['f_frostWolf'] = polish(cr('frostWolf'), 1, dark=22, ramp=['#c8dcec', '#f4f8fc', '#8aaccc', '#577b9c'], island=6, fix=at(WOLF, ['b', 'k'], {'b': '#2a8ae0', 'k': BK}, '#c8dcec'))
    R['f_hyena'] = polish(cr('hyena'), 1, dark=22, ramp=['#c8a46a', '#9c7f52', '#e8d4a8', '#6a4a2a', '#3e2b1e'], island=4)
    R['f_sandScorpion'] = polish(cr('sandScorpion'), 1, dark=22, ramp=['#cfa45e', '#e4c68c', '#94703c', '#563e22'], island=5, fix=scorpion)
    R['f_seaSerpent'] = polish(cr('seaSerpent'), 1, dark=22, ramp=['#2a8a8a', '#58b0b0', '#1f6060', '#c8e8b0', '#9cb489'], island=4, fix=at(SER, ['yk', 'yk'], {'y': '#f8f0a0', 'k': BK}))
    R['f_raptor'] = polish(load('raptors', 'raptor', 'raptor.png'), 1, dark=40, ramp=['#4a9a3a', '#7ac85a', '#2e6a26', '#1a4016', '#e6d397', '#a89050'], island=5, fix=at(RAP, ['yk', 'yk'], {'y': '#ffe070', 'k': BK}, '#4a9a3a', ('#e6d397', '#4a9a3a')))
    R['f_raptorAlpha'] = polish(load('raptors', 'raptor_alpha', 'raptor_alpha.png'), 1, dark=29, ramp=['#a83a2a', '#d8604a', '#6e2218', '#40120c', '#f0ddab', '#9a7a48'], island=5, fix=at({k: (v[0], v[1] + 1) for k, v in RAP.items()}, ['yk', 'yk'], {'y': '#ffe070', 'k': BK}, '#a83a2a', ('#f0ddab', '#a83a2a')))

    # 같은 그림에 색만 바꾼 몬스터
    def recol(new, src, m, fix=None):
        m = {hx(a): hx(b) for a, b in m.items()}; R[new] = {}
        for a, L in R[src].items():
            R[new][a] = []
            for im in L:
                im = im.copy(); px = im.load()
                for y in range(im.height):
                    for x in range(im.width):
                        if px[x, y][3] and px[x, y][:3] in m: px[x, y] = m[px[x, y][:3]] + (255,)
                if fix: fix(px)
                R[new][a].append(im)
    def beak(px):  # 파편 새: 박쥐 얼굴 앞에 부리
        for j, r in enumerate(['kkk.', 'yyyk', 'yykk', 'kk..']):
            for q, c in enumerate(r):
                if c != '.': px[24 + q, 13 + j] = hx({'k': BK, 'y': '#facb3e'}[c]) + (255,)
    B1, B2, BE = '#4a3c5c', '#8f7a98', '#ff6a5e'
    recol('f_batFire', 'f_bat', {B1: '#c8462c', B2: '#f8a040', BE: '#fff4b0'}); recol('f_batTime', 'f_bat', {B1: '#a87830', B2: '#f0d078', BE: '#fdf7ed'}); recol('f_shardBird', 'f_bat', {B1: '#4a9cc4', B2: '#c4ecf8', BE: BK}, beak)
    S1, S2, S3, SE = '#4f455c', '#887b9a', '#3e3448', '#ff4a3e'
    recol('f_spGlass', 'f_spider', {S1: '#6f9cb0', S2: '#d4ecf4', S3: '#507888', SE: '#3af0c0'}); recol('f_spCrawl', 'f_spider', {S1: '#b4c4d8', S2: '#f4f8fc', S3: '#8498b4', SE: '#4a8af0'}); recol('f_spGear', 'f_spider', {S1: '#a07434', S2: '#ecc868', S3: '#74501f', SE: '#ff7a3a'})
    fr = sorted({c[:3] for L in R['f_elemFire'].values() for im in L for _, c in im.getcolors() if c[3] and lum(c) > 36 and c[:3] != (255, 255, 255)}, key=lum)
    sand = ['#8a5c28', '#c8923c', '#e8bc60', '#f4d890', '#fff0c0']; recol('f_elemSand', 'f_elemFire', {'#ffffff': '#4a2c14'} | {'#%02x%02x%02x' % c: sand[round(i * 4 / max(1, len(fr) - 1))] for i, c in enumerate(fr)})
    recol('f_jelly', 'f_gasBloat', {'#b8c85a': '#6cc4dc', '#8f9c46': '#4a94c0', '#727c38': '#3c74a8', '#d2e088': '#b0ecf4', '#3a1a10': '#142444'})

if __name__ == '__main__':
    build(); meta = {}; W0 = max(L[0].width * len(L) for A in R.values() for L in A.values()); img = Image.new('RGBA', (W0, sum(L[0].height for A in R.values() for L in A.values()))); y = 0
    for k, A in R.items():
        w, h = next(iter(A.values()))[0].size
        cut = min(h - f.getbbox()[3] for L in A.values() for f in L)  # 발이 땅에 닿게: 아래 빈 줄(덧댄 3줄까지)은 자른다
        h -= min(3, cut); A = {('attack' if a == 'bite' else a): [f.crop((0, 0, w, h)) for f in L] for a, L in A.items()}
        meta[k] = {'img': 'mon_polish.png', 'w': w, 'h': h, 'y0': y, 'anims': {}}
        for r, (a, L) in enumerate(A.items()):
            meta[k]['anims'][a] = {'row': r, 'n': len(L)}
            for i, f in enumerate(L): img.paste(f, (i * w, y))
            y += h
    img.save(os.path.join(OUT, 'mon_polish.png')); json.dump(meta, open(meta_path('mon_polish'), 'w'), indent=1); build_manifest(); print(len(R), '마리')
