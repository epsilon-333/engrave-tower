"""개발 과정 영상 잇기: python3 tools/devlog/edit.py <찍은 폴더> <자막 폴더> <나올 mp4> [main|short1…] [ko|en]
장면표 script.json: c 장면 · a 시작 초 · d 길이 · z 가운데를 키우는 배율 · vs 옛 장면을 왼쪽(세로판은 위)에 나란히 {c,a,z,x,y} · s 느리게 찍은 배수(소리는 제 빠르기로) · m 여기서부터 곡(calm|battle) · fo 끝에서 어두워지는 길이. 자막 시간표(.srt)도 같이 쓴다"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
SRC, CARD, OUT = sys.argv[1:4]; KEY = sys.argv[4] if len(sys.argv) > 4 else 'main'; LANG = sys.argv[5] if len(sys.argv) > 5 else 'ko'
HERE = os.path.dirname(os.path.abspath(__file__)); MUS = os.path.join(HERE, '..', '..', 'public', 'assets', 'music'); CUT = json.load(open(os.path.join(HERE, 'script.json')))[KEY]
V = KEY != 'main'; W, H = (1080, 1920) if V else (1920, 1080); T = OUT + '.parts'; os.makedirs(T, exist_ok=True)
def run(*a): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ENC = ['-r', 60, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', 6, '-pix_fmt', 'yuv444p', '-threads', 2]
def pick(n):
    if V and os.path.exists(f'{SRC}/{n}_v.mkv'): return f'{SRC}/{n}_v'
    p = f'{SRC}/{n}_{LANG}.mkv'; return p[:-4] if os.path.exists(p) else f'{SRC}/{n}'
def seg(i):
    c = CUT[i]; n, d = c['c'], c['d']; fr = round(d * 60); out = f'{T}/{i:02d}'; card = f'{CARD}/{i:02d}.png'
    if n == 'END':
        run('-f', 'lavfi', '-i', f'color=0x0c0a08:s={W}x{H}:r=60', '-loop', 1, '-framerate', 60, '-i', card, '-filter_complex', f'[1:v]format=rgba,fade=t=in:st=0.2:d=0.6:alpha=1[b];[0:v][b]overlay=shortest=1:format=yuv444,fade=t=out:st={d-.7}:d=0.7[v]', '-map', '[v]', '-frames:v', fr, *ENC, out + '.mkv')
        run('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', d, out + '.wav'); return
    if c.get('vs'): # 나란히: 왼쪽(위) = 옛것 · 오른쪽(아래) = 지금
        o = c['vs']; p = f'{SRC}/{n}_{LANG}' if os.path.exists(f'{SRC}/{n}_{LANG}.mkv') else f'{SRC}/{n}'; w, h = (1080, 956) if V else (956, 1080)
        def half(k, q): z = q.get('z', 1); return f'[{k}:v]trim=start={q["a"]}:duration={d},setpts=PTS-STARTPTS,fps=60,crop={round(w/z/2)*2}:{round(h/z/2)*2}:(iw-ow)/2+{q.get("x", 0)}:(ih-oh)/2+{q.get("y", 0)},scale={w}:{h}:flags=neighbor'
        pad = f'pad={W}:{H}:0:0:0xf0b848'; tail = f',fade=t=out:st={d-c["fo"]}:d={c["fo"]}' if c.get('fo') else ''
        f = f'{half(0, o)},{pad}[l];{half(1, c)}[r];[l][r]overlay={"0:964" if V else "964:0"}{tail}[a];[2:v]format=rgba,fade=t=in:st=0.04:d=0.12:alpha=1[b];[a][b]overlay=shortest=1:format=yuv444[v]'
        run('-i', f'{SRC}/{o["c"]}.mkv', '-i', p + '.mkv', '-loop', 1, '-framerate', 60, '-i', card, '-filter_complex', f, '-map', '[v]', '-frames:v', fr, *ENC, out + '.mkv'); return sound(c, p, d, fr, out)
    p = pick(n); z = c.get('z', 1); x, y = c.get('x', 0), c.get('y', 0); f = f'[0:v]trim=start={c["a"]}:duration={d},setpts=PTS-STARTPTS,fps=60'
    if p.endswith('_v'): pass
    elif V: h = 1080 / z; w = h * 9 / 16; f += f',crop={round(w/2)*2}:{round(h/2)*2}:(iw-ow)/2+{x}:(ih-oh)/2+{y},scale={W}:{H}:flags=neighbor'
    elif z != 1: f += f',crop={round(W/z/2)*2}:{round(H/z/2)*2}:(iw-ow)/2+{x}:(ih-oh)/2+{y},scale={W}:{H}:flags={"neighbor" if z in (2, 1.3334) else "lanczos"}'
    tail = f',fade=t=out:st={d-c["fo"]}:d={c["fo"]}' if c.get('fo') else ''
    f += f'{tail}[a];[1:v]format=rgba,fade=t=in:st=0.04:d=0.12:alpha=1[b];[a][b]overlay=shortest=1:format=yuv444[v]'
    run('-i', p + '.mkv', '-loop', 1, '-framerate', 60, '-i', card, '-filter_complex', f, '-map', '[v]', '-frames:v', fr, *ENC, out + '.mkv')
    sound(c, p, d, fr, out)
def sound(c, p, d, fr, out):
    n48 = fr * 800
    if os.path.exists(p + '.wav'): run('-ss', c['a'] / c.get('s', 1), '-i', p + '.wav', '-af', f'{"adelay=300:all=1," if c.get("s") else ""}aresample=48000,aformat=channel_layouts=stereo,apad,atrim=end_sample={n48},afade=t=in:d=0.04,afade=t=out:st={d-.1}:d=0.1', out + '.wav')
    else: run('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-af', f'atrim=end_sample={n48}', out + '.wav')
ONLY = os.environ.get('ONLY') # 고친 장면만 다시: ONLY=3,4 (나머지는 앞서 만든 조각을 쓴다)
with ThreadPoolExecutor(3) as ex: list(ex.map(seg, [int(i) for i in ONLY.split(',')] if ONLY else range(len(CUT))))
for e in ('mkv', 'wav'): open(f'{T}/{e}.txt', 'w').write(''.join(f"file '{os.path.abspath(T)}/{i:02d}.{e}'\n" for i in range(len(CUT))))
at = [0]; [at.append(at[-1] + round(c['d'] * 60) / 60) for c in CUT]; D = at[-1]
# 곡: m이 적힌 장면마다 갈아 끼우며 0.8초 겹친다
M = [(at[i], c['m']) for i, c in enumerate(CUT) if c.get('m')]; ins, fl, mix = [], [], []; used = {'calm': 0, 'battle': 0}; FILE = {'calm': 'everyday.mp3', 'battle': 'dungeon_combat.mp3'}
for k, (t, m) in enumerate(M):
    e = M[k + 1][0] + .8 if k + 1 < len(M) else D; L = e - t; ins += ['-ss', used[m], '-i', f'{MUS}/{FILE[m]}']; used[m] += L
    fl.append(f'[{k+2}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration={L},afade=t=in:d={.05 if not k else .8},afade=t=out:st={L-(.8 if k+1<len(M) else 2.2)}:d={.8 if k+1<len(M) else 2.2},volume={-1 if m == "calm" else -4}dB,adelay={int(t*1000)}:all=1[m{k}]'); mix.append(f'[m{k}]')
VO = os.environ.get('VOICE') # 나레이션 폴더(voice.py): 말할 때 음악과 소리를 줄인다
if VO:
    import numpy as np, soundfile as sf
    x = np.zeros(int(D * 44100) + 44100, 'float32')
    for i in range(len(CUT)):
        if os.path.exists(f'{VO}/{i:02d}.wav'): v, _ = sf.read(f'{VO}/{i:02d}.wav', dtype='float32'); o = int((at[i] + .15) * 44100); x[o:o + len(v)] += v
    sf.write(f'{T}/voice.wav', x, 44100); ins += ['-i', f'{T}/voice.wav']; n = len(M) + 2
    fc = ';'.join(fl) + f';[1:a]volume=-11dB[s];{"".join(mix)}[s]amix=inputs={len(M)+1}:normalize=0:duration=longest,volume=-7dB[bed];[{n}:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,volume=2dB,asplit[v1][v2];[bed][v2]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=450[low];[low][v1]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]'
else: fc = ';'.join(fl) + f';[1:a]volume=-9dB[s];{"".join(mix)}[s]amix=inputs={len(M)+1}:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]'
run('-f', 'concat', '-safe', 0, '-i', f'{T}/mkv.txt', '-f', 'concat', '-safe', 0, '-i', f'{T}/wav.txt', *ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-t', D, '-c:v', 'libx264', '-preset', 'medium', '-crf', 19, '-maxrate', '12M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT)
ts = lambda t: f'{int(t//3600):02d}:{int(t//60%60):02d}:{int(t%60):02d},{int(t%1*1000):03d}'; li = 0 if LANG == 'ko' else 1
q = [(at[i], at[i + 1], c['t'][li]) for i, c in enumerate(CUT) if c['t'][li]]; open(OUT[:-4] + '.srt', 'w').write('\n'.join(f'{k+1}\n{ts(a)} --> {ts(b-.05)}\n{t}\n' for k, (a, b, t) in enumerate(q)))
print('길이', round(D, 1))
