"""잡몹 식구(같은 뼈대를 쓰는 것끼리): 점액 · 박쥐 · 민달팽이 · 거미 · 네발짐승 · 마법사 옷 (공용 틀 tools/mob3.py) — 색 · 장식 · 크기는 몹마다 따로 준다"""
from mob3 import *
hit_ = lambda P: P['k'] == 'hit'
run_ = lambda P: P['k'] == 'run'
HOP = [(.80, 0), (.62, 0), (1.28, 0), (1.10, 0), (1.18, 0), (.70, 0)]      # 뛰는 몹의 걷기 여섯 장: 웅크림 · 더 웅크림 · 튀어 오름 · 공중 · 내려옴 · 철퍼덕 (높이는 게임이 준다)
def squash(P):
    k, u, t = P['k'], P['u'], P['t']
    if k == 'run': return HOP[int(round(u * 6)) % 6][0]
    if k == 'attack': return {.5: .74, 1.: .58, 1.5: 1.32, 2.: 1.12, 2.5: .86, 3.: .96}[u]
    if k == 'hit': return (.80, .92)[int(u)]
    if k == 'death': return {.15: .8, .4: .56, .65: .36, .85: .24, 1.: .17}[u]
    return 1 + .06 * sin(t)
def slime(P, m, r=9.0, h=13.5, top=None, core=None, extra=(), n=5, amp=.9, drip=True):
    """점액: 아래가 번진 덩이 · 속에 든 것(core)이 비친다"""
    q = squash(P); a, b = r * min(1.42, q ** -.42), h * q; s, w, t = S_(P), W_(P), P['t']; C = V(0, 0, 3.4 * s - 1.4 * w); lean = .10 * s; R = rx(lean)
    wv = lambda x, z: amp * np.sin(np.arctan2(x, z) * n + t)
    f = lambda Q: np.minimum(smin_(ell((0, b * .44, 0), (a, b * .56, a * .92))(Q), ell((0, 1.6, 0), (a * 1.10, 2.4, a * 1.04))(Q) - wv(Q[:, 0], Q[:, 2]) * .7, 2.4), 99)
    g = lambda Q: np.maximum(f(Q), -Q[:, 1]) * .8
    p = [([(g, m, ink(*( [(lambda x, y, z: (y < 2.4) & (np.sin(np.arctan2(x, z) * n + t) > .1), '-1', None)] if drip else []), (lambda x, y, z: np.hypot(x + a * .42, (y - b * .78) * 1.1) < 1.5 * min(1, q + .2), 4, None), *(core(a, b, t) if core else ()), *(top(a, b, t) if top else ())))], C, R, max(a * 1.4, b) + 4)]
    return p, C, R, a, b, q
def smin_(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def slime_eyes(C, R, a, b, c, h, dx=2.6, y=.52, d=0):
    return [(C + R @ V(sx * dx, b * y, a * .98), [(0, 0, c), (1, 0, c), (0, -1, c), (1, -1, c), (0, -2, c), (1, -2, h)] if d < .5 else [(0, 0, c), (sx, 0, c)]) for sx in (-1, 1)]
def bat(P, m, wm, ear, eye, r=5.2, sp=1.0, tail=False, beak=None, y0=17, feet=None, face=None):
    """날짐승: 털 몸 · 손가락뼈가 비치는 날개 (앞모습에서 조금 돌아선)"""
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; f = (.85 * sin(t) + .15) * (1 - d) - .75 * w + 1.05 * s + .9 * d + .4 * hit_(P); C = V(0, y0 + 1.8 * sin(t + 2.5) * (1 - d) + 2.4 * w - 2 * s - (y0 - 4) * d, -2 * w + 5 * s); R = rx(.10 + .25 * run_(P) - .3 * w + .5 * s - .5 * d); p = []
    W1 = [(0, 3.0), (5, 6.4), (10.6, 9.4), (17.4, 7.4), (15.4, 3.4), (16.4, -1.8), (11.6, .6), (10.0, -4.2), (6.6, -.8), (4.0, -4.0), (0, -2.0)]; W1 = [(x * sp, y * sp) for x, y in W1]; tip = [(17.4 * sp, 7.4 * sp), (16.4 * sp, -1.8 * sp), (10 * sp, -4.2 * sp)]; j = (10.6 * sp, 9.4 * sp)
    for sx in (-1, 1):
        Q_ = [(sx * x, y) for x, y in W1]; bone = lambda x, y, sx=sx: np.minimum.reduce([seg_([(sx * j[0], j[1]), (sx * a, b)], x, y) for a, b in tip] + [seg_([(0, 2 * sp), (sx * 5 * sp, 5.4 * sp), (sx * j[0], j[1] - .8)], x, y)])
        p.append(([(puffy(Q_, .7, 2), wm, ink((lambda x, y, z, bone=bone: bone(x, y) < .55, 3, m), (lambda x, y, z: np.sin(np.abs(x) * .9 + y * .3) > .6, '-1', None))), (cone((sx * j[0], j[1] - .6, 0), (sx * (j[0] + .8), j[1] + 2.4, .6), .9, .2), m)], C + R @ V(sx * r * .55, 1.0, -.6), R @ ry(sx * f), 28 * sp))
    p.append(([(ell((0, 0, 0), (r, r * 1.05, r * .95)), m, ink((lambda x, y, z: (y < -.5) & (z > 0) & (np.abs(x) < r * .5) & (np.sin(x * 2 + y * 2) > -.4), '+1', None))), *[(cone((sx * r * .5, r * .6, 0), (sx * r * (.78 + .1 * w), r * ear, -.6), r * .36, .3), m, ink((lambda x, y, z: (z > .2) & (y > r * .85), '-1', wm))) for sx in (-1, 1) if ear]], C, R, r * 2.6))
    if feet: p.append(([(lock([(sx * 1.6, -r * .8, .4), (sx * 1.8, -r * 1.2, .8 + 3 * s), (sx * 1.8, -r * 1.35, 2.2 + 3.6 * s)], .7, .3), feet) for sx in (-1, 1)], C, R, 14))
    if beak: p.append(([(cone((0, -.6, r * .7), (0, -1.6, r * 1.55), 1.7, .3), beak)], C, R, 12))
    if tail: p.append(([(puffy([(-1.6, 0), (-3.8, -8.2), (-1.2, -6.8), (0, -9.6), (1.2, -6.8), (3.8, -8.2), (1.6, 0)], .6, 1.6), wm, ink((lambda x, y, z: y < -6.4, '+1', None)))], C + R @ V(0, -r * .6, -2.6), R @ rx(.5), 13))
    if not beak: mo = .5 + 1.4 * w + .8 * (s > .5); p.append(([(ell((0, -r * .46, r * .86), (1.7, .35 + mo * .7, .8)), 'mo'), *[(cone((sx * 1.0, -r * .40, r * .98), (sx * .9, -r * .40 - 1.6, r * 1.06), .45, .12), 'wh') for sx in (-1, 1)]], C, R, 9))
    ex = r * .42; return p, [(C + R @ V(sx * ex, r * .28, r * .86), [(0, 0, eye[0]), (0, -1, eye[1])] if d < .5 else [(0, 0, '#1a1420')]) for sx in (-1, 1)]
def slug(P, m, back=None, L_=11.0, r=4.6, eye=('#101018', '#ffffff'), belly=None, y=0, puff=0):
    """기어가는 것 (옆모습 · x가 앞): 몸이 물결치며 늘었다 준다 · 눈자루"""
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; st = (1 + .14 * sin(t) * (1.6 if run_(P) else .7)) * (1 - .20 * w + .24 * s) * (1 + .15 * d); up = 1 - .10 * sin(t) + .16 * w - .10 * s - .55 * d; C = V(-2 * w + 4 * s - 2 * hit_(P), 0, 0); p = []; rr = r * up * (1 + puff * w)
    lift = 5.2 * (1 - d) + 3 * w - 1.6 * s; pts = [(-L_ * st, .9, 0, 1.4, 1.6), (-L_ * .55 * st, rr * .72, 0, rr * .82, r * .9), (0, rr * .86, 0, rr, r * 1.05), (L_ * .52 * st, rr * .9 + lift * .5, 0, rr * .84, r * .86), (L_ * .82 * st, rr * 1.05 + lift, 0, rr * .86, r * .88)]
    p.append(([(loft(pts, 16), m, ink((lambda x, y_, z: y_ < 1.5, 1, belly or m), (lambda x, y_, z: (np.sin(x * 1.1) > .75) & (y_ < rr * 1.1), '-1', None)))], C, G0, L_ * 2))
    H = C + V(L_ * .9 * st, rr * 1.1 + lift, 0); p.append(([(ell((0, 0, 0), (r * .92, r * .86, r * .88)), m)], H, rz(.1 * sin(t)), r * 1.4)); e = []
    for sx in (-1, 1): q = H + V(.8 + .6 * sin(t + sx) - 2 * s * 0, 5.6 * (1 - d) + .6 + 1.2 * w, sx * 2.4); p.append(([(cap(H + V(.2, 1.4, sx * 1.4), q, .95, .75), m), (sph(q, 2.15), 'ey')], O0, G0, 60)); e.append((q + V(.7, -.2, 1.2 if sx > 0 else .6), [(0, 0, eye[0]), (0, -1, eye[0])] if d < .5 else []))
    if back: p += back(C, st, rr, up, t, P)
    return p, e
def spider(P, m, lm, eyec, R0=(7.4, 5.8, 7.0), hd=4.2, leg=(8.6, 10.6), n=4, ink_b=(), ink_l=(), deco=None, fang='wh', y0=7.4, r=1.25, wide=1.0, eyes_=2):
    """거미 꼴: 관절이 몸 위로 솟은 긴 다리 여덟 · 배와 머리가슴 (x가 앞)"""
    w, s, d, t = W_(P), S_(P), D_(P), P['t']; y = y0 + .5 * sin(t) - 1.8 * w + 1.2 * s - (y0 - 2.4) * d; C = V(-3 * w + 7 * s - 2 * hit_(P), y, 0); R = rz(.10 + .26 * w - .20 * s + .18 * hit_(P)); p = []
    p.append(([(ell((-7.2, 1.8, 0), R0), m, ink(*ink_b))], C, R @ rz(.06 * sin(t + 1)), 18)); p.append(([(ell((1.6, 0, 0), (5.0, 3.9, 4.6)), m, ink((lambda x, y_, z: y_ < -1.4, '-1', None)))], C, R, 13)); H = C + R @ V(6.2, .6, 1.0); HR = R @ ry(-1.25); p.append(([(ell((0, 0, 0), (hd * 1.12, hd * 1.02, hd * 1.18)), m)], H, HR, 9))      # 머리는 화면 쪽으로 틀어 얼굴이 보이게
    for sx in (-1, 1): p.append(([(lock([(3.4, -1.8, sx * 1.7), (5.4 + s, -3.0 + w * 2.0, sx * 2.1), (5.2 + 1.6 * s, -5.4 + w * 3.0, sx * 1.5)], 1.2, .25), fang)], H, HR, 12))
    for i in range(n):
        for sx in (-1, 1):
            a = t + i * 1.7 + (0 if sx > 0 else pi); lf = max(0, sin(a)) * 3.2 * run_(P); sw = cos(a) * 2.6 * run_(P); f0 = i / (n - 1) * 2 - 1; ang = -f0 * 1.05; b = C + R @ V(2.6 - i * 1.8, .4, sx * 3.4); fr = i == 0
            g = V(C[0] * .4 + 1.6 + sin(ang) * leg[1] * 1.35 + sw + (6 * w + 5 * s) * fr - 2.0 * w * (not fr) * (i == n - 1), lf + (11 * w + 1.0 * s * (P['u'] == 1.5)) * fr, sx * (6 + cos(ang) * leg[1] * .95) * wide); k = (b + g) / 2 + V(0, leg[0] * (1 - .55 * d) - y * .3 + (3 * w if fr else 0), sx * 1.2)
            if d: k = k + V(0, 2 * d, -sx * 3 * d); g = g + V(0, 3 * d * (d > .5), -sx * 6 * d)
            p.append(([(cap(b, k, r * 1.05, r), lm, ink(*ink_l)), (cap(k, g, r, .35), lm, ink((lambda x, y_, z, g=g: y_ < g[1] + 2.2, '-1', None), *ink_l))], O0, G0, 60))
    if deco: p += deco(C, R, P)
    e = [(H + HR @ V(hd * (1.0 - .25 * (i // 2)), .4 + 2.4 * (i // 2), zz), [(0, 0, eyec[0]), (0, -1, eyec[1])] if i < 2 else [(0, 0, eyec[0])]) for i, zz in enumerate((2.2, -2.2, 2.6, -2.6)[:eyes_ * 2 if eyes_ > 1 else 2])] if d < .6 else []; return p, e
def ears(p, C, H, m, l=6.2, y=.4, w=2.0, inn=None):
    for sx in (-1, 1): p.append(([(puffy([(0, w), (sx * l * .6, w * 1.3), (sx * l, w * .9 + 1.6), (sx * l * .7, -w * .3), (0, -w * .9)], .8, 1.6), m, ink((lambda x, y_, z: (np.abs(x) < l * .75) & (np.abs(y_ - np.abs(x) * .28) < w * .42), '-1', inn)))], C + H @ V(sx * 3.7, y, -.4), H @ ry(-sx * .35), l + 2))
def robe(P, R, p, m, hem=None, belt=None, r0=3.3, r1=6.0, h=10.6, n=5, amp=1.4, sway=0):
    t, s = P['t'], S_(P); p.append(([(skirt(h, r0, r1, (1.0 * sin(t) + sway, -2.4 * s - 1.6 * run_(P)), t, n, amp, .85), m, ink((lambda x, y, z: np.sin(np.arctan2(x, z) * n + t) < -.55, '-1', None), *([(lambda x, y, z: y < -h + 2.4, hem[0], hem[1])] if hem else [])))], R.T((0, 1.6, 0)), R.G @ ry(R.q['twist'] * .5), h + 6))
    p.append(([(ell((0, 5.0, 0), (4.7, 5.2, 3.6)), m, ink(*([(lambda x, y, z: near(y, 1.4, .8), belt[0], belt[1])] if belt else [])))], R.pel, R.B, 10))
