"""도트 그림 시트 목록: 그림 만드는 도구(people.py · creatures.py · raptor.py · dragonkin.py · cut_sheet.py)는
그림(.png)을 public/assets/custom/ 에, 칸 정보(.json)를 tools/sprites/ 에 쓰고, 마지막에 build_manifest()로
게임이 읽는 목록 하나(public/assets/custom/sprites.json)를 다시 만든다.

sprites.json 형식 (모든 시트가 같은 형식):
  {"sheets": [{"img": "people.png", "prefix": "p_altar", "w": 26, "h": 32, "y0": 0, "anims": {"idle": {"row": 0, "n": 4}}}, ...],
   "meta": {"true_dragon": {...}, "king": {"fire": {...}, ...}}}
  프레임 이름 = {prefix}_{anim}_anim_f{i}, 자리 = (i*w, y0 + row*h)
"""
import glob, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
META = os.path.join(HERE, 'sprites')
OUT = os.path.join(HERE, '..', 'public', 'assets', 'custom')

def meta_path(name):
    os.makedirs(META, exist_ok=True)
    return os.path.join(META, name + '.json')

def _load(name):
    p = meta_path(name)
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None

def build_manifest(out=OUT):
    sheets, meta = [], {}
    def add(img, prefix, m, y0=0):
        sheets.append({'img': img, 'prefix': prefix, 'w': m['w'], 'h': m['h'], 'y0': y0, 'anims': m['anims']})
    dk = _load('dragonkin')
    if dk: add('dragonkin.png', 'dragonkin', dk)
    pp = _load('people'); mp = _load('mon_people') or {}
    for pre, m in mp.items(): add(m['img'], pre, m, m['y0'])  # 사람 모양 몬스터 (tools/mon_people.py)
    if pp:
        for cid, c in pp['chars'].items():
            if 'p_' + cid in mp: continue
            add('people.png', 'p_' + cid, {'w': pp['w'], 'h': pp['h'], 'anims': c['anims']})
    mb = _load('mon_beasts') or {}
    for pre, m in mb.items(): add(m['img'], pre, m, m['y0'])  # 짐승 · 벌레 0x72 그림체 (tools/mon_beasts.py)
    for pre, m in (_load('mon_polish') or {}).items(): add(m['img'], pre, m, m['y0'])  # 원래 그림을 다듬은 것 (tools/mon_polish.py)
    rp = _load('raptors')
    if rp:
        for key, prefix in (('raptor', 'raptor_beast'), ('raptor_alpha', 'raptor_alpha'), ('raptor_mount', 'raptor_mount')):
            if key in rp and prefix not in mb: add(key + '.png', prefix, rp[key])
    cr = _load('creatures')
    if cr:
        for cid, c in cr.items():
            if 'c_' + cid not in mb: add('creatures.png', 'c_' + cid, c, c.get('y0', 0))
    sm = _load('sheet_meta')
    if sm:
        if 'dragon_fire' in sm: add('dragon_fire.png', 'true_dragon', sm['dragon_fire']); meta['true_dragon'] = sm['dragon_fire']
        king = {}
        for k in ('fire', 'wind', 'forest'):
            if 'king_' + k in sm: add(f'king_{k}.png', 'king_' + k, sm['king_' + k]); king[k] = sm['king_' + k]
        if king: meta['king'] = king
    px = _load('boss_pixel') or {} # 0x72 그림체로 새로 그린 보스 (tools/boss_pixel.py): 같은 이름의 옛 시트 그림을 대신한다
    bs = _load('bosses') # 탑 보스 20명 (tools/cut_bosses.py · 사용자가 준 시트)
    if bs:
        for pre, m in bs.items():
            if pre not in px: add('bosses.png', pre, m, m['y0'])
    for pre, m in px.items(): add(m['img'], pre, m, m.get('y0', 0))
    for pre, m in (_load('iceQueen3') or {}).items(): add(m['img'], pre, m)  # 40층 얼음 여왕 새 동작 (tools/ice_queen.py)
    for f in ('chief3', 'mossGolem3', 'witch3', 'slimeKing3', 'slimeHalf3', 'slimeLash', 'slimeLashHalf', 'seaLash', 'seaTail', 'whipLash', 'turtle3', 'hornKnight3', 'snowman3', 'corpseGolem3', 'necro3', 'boneGiant', 'stormBird3', 'skyWhale3', 'factory3', 'seaKing3', 'fxsea', 'fxnecro', 'fxqueen', 'fxsnow', 'fxcorpse', 'fxlode', 'fxhag', 'fxmoss', 'fxmagma', 'fxmask', 'fxhorn', 'seaDragon3', 'fxdrg', 'moonKnight3', 'fxmoon', 'eclipseKing3', 'fxecl', 'whipper3', 'fxwhip', 'pharaoh3', 'fxphar', 'fxwhale', 'fxbird', 'fxslime'):  # 보스 새 동작 (tools/boss3d.py 를 쓰는 tools/boss_*.py · 2026-12-22)
        for pre, m in (_load(f) or {}).items(): add(m['img'], pre, m)
    for f in sorted(glob.glob(os.path.join(HERE, 'sprites', 'm3_*.json')) + glob.glob(os.path.join(HERE, 'sprites', 'f3_*.json'))):  # 새 구역 잡몹 (tools/mob3.py)
        for pre, m in (_load(os.path.basename(f)[:-5]) or {}).items(): add(m['img'], pre, m)
    for pre, m in (_load('goblin_sage') or {}).items(): add(m['img'], pre, m)  # 고블린 대주술사 (tools/goblin_sage.py)
    for pre, m in (_load('spider') or {}).items(): add(m['img'], pre, m)  # 거미 (tools/spider_cut.py · 사용자 그림)
    for pre, m in (_load('spike_slime') or {}).items(): add(m['img'], pre, m, m.get('y0', 0))  # 가시 슬라임 (tools/spike_slime.py)
    for pre, m in (_load('user_mons') or {}).items(): add(m['img'], pre, m, m.get('y0', 0))  # 사용자 몬스터 시트 (tools/mon_cut.py)
    for pre, m in (_load('mole') or {}).items(): add(m['img'], pre, m)  # 두더지 (tools/mole_cut.py · 사용자 시트)
    for pre, m in (_load('swamp_giant') or {}).items(): add(m['img'], pre, m)  # 늪의 거인 (tools/swamp_cut.py · 사용자 시트)
    for pre, m in (_load('horn_knight') or {}).items(): add(m['img'], pre, m)  # 뿔 기사 (tools/hornknight_cut.py · 사용자 시트)
    for nm in ('snowman', 'iceQueen', 'lodestorm'):  # 서리 회랑 보스 (tools/frost_cut.py)
        for pre, m in (_load(nm) or {}).items(): add(m['img'], pre, m)
    for pre, m in (_load('elem_spirits') or {}).items(): add(m['img'], pre, m, m.get('y0', 0))  # 원소 정령 (tools/elem_cut.py · 사용자 시트)
    for pre, m in (_load('critters') or {}).items(): add(m['img'], pre, m, m.get('y0', 0))  # 박쥐 · 개구리 · 두꺼비 (tools/critter_cut.py · 사용자 시트)
    for pre, m in (_load('harpy_warrior') or {}).items(): add(m['img'], pre, m)  # 하피 전사 검은 새 (tools/harpy_cut.py · 사용자 시트)
    # 도트 편집기(pixel.html)로 고친 그림 art/edit/<prefix>.png 를 시트에 덮는다 — 그림 도구를 다시 돌려도 사용자가 고친 것이 남게 (2026-12-12)
    try:
        from PIL import Image
        ed_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'edit')
        for sh in sheets:
            ed = os.path.join(ed_dir, sh['prefix'] + '.png')
            if not os.path.exists(ed) or sh['prefix'].startswith('u_'): continue  # u_ 는 각 도구가 직접
            n = max(a['n'] + a.get('col', 0) for a in sh['anims'].values()); rows = len(sh['anims'])
            im = Image.open(ed).convert('RGBA')
            if im.size != (sh['w'] * n, sh['h'] * rows): print(sh['prefix'], '고친 그림 크기가 달라 쓰지 않는다'); continue
            p = os.path.join(out, sh['img']); big = Image.open(p).convert('RGBA')
            big.paste(Image.new('RGBA', im.size, (0, 0, 0, 0)), (0, sh['y0'])); big.alpha_composite(im, (0, sh['y0'])); big.save(p)
            print(sh['prefix'], '고친 그림을 쓴다')
    except ImportError: pass
    json.dump({'sheets': sheets, 'meta': meta}, open(os.path.join(out, 'sprites.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('sprites.json:', len(sheets), 'sheets')
    mobs = {}      # 처음 그림 그대로 입체로 옮긴 몬스터의 발밑 빈 칸 · 배율 → 게임 표 (tools/mob_rig.py)
    for f in sorted(glob.glob(os.path.join(HERE, 'sprites', 'f3_*.json'))):
        for pre, m in json.load(open(f, encoding='utf-8')).items(): mobs[pre[4:]] = m['art']
    if out == OUT:
        with open(os.path.join(HERE, '..', 'public', 'js', 'data', 'mobart.js'), 'w', encoding='utf-8') as fp:
            fp.write('// 자동으로 만든 파일 (python3 tools/sprites.py) — 손으로 고치지 않는다: fy = 발밑 빈 칸 · px = 정수 배\nexport const MOB_F3 = {\n' + ''.join(f"  {k}: {{ {', '.join(f'{a}: {b}' for a, b in v.items())} }},\n" for k, v in mobs.items()) + '};\n')

if __name__ == '__main__':
    build_manifest(sys.argv[1] if len(sys.argv) > 1 else OUT)
