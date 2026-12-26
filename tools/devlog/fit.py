"""말 길이에 장면을 맞춘다: python3 tools/devlog/fit.py <찍은 폴더> <장면표> <목소리 폴더,…> — 가장 긴 말 + 0.45초 · 찍어 둔 길이를 넘으면 알린다"""
import json, os, subprocess, sys
SRC, KEY, VS = sys.argv[1:4]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'script.json'); D = json.load(open(P)); L = [json.load(open(f'{v}/len.json')) for v in VS.split(',')]
length = lambda n: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{SRC}/{n}.mkv']))
for i, c in enumerate(D[KEY]):
    m = max((l.get(str(i), 0) for l in L), default=0)
    if not m: continue
    c['d'] = round(max(2.2, m + .45 + (1 if c.get('fo') else 0)), 1)
    for q in [c] + ([c['vs']] if c.get('vs') else []):
        over = q['a'] + c['d'] - length(q['c'])
        if over > 0: q['a'] = round(max(0, q['a'] - over), 1); left = q['a'] + c['d'] - length(q['c']); print(i, q['c'], '앞당김', q['a'], f'모자람 {left:.1f}' if left > .05 else '')
open(P, 'w').write('{\n' + ',\n'.join(f' "{k}": [\n' + ',\n'.join('  ' + json.dumps(c, ensure_ascii=False, separators=(',', ':')) for c in v) + '\n ]' for k, v in D.items()) + '\n}\n'); print(KEY, round(sum(c['d'] for c in D[KEY]), 1))
