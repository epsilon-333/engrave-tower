# 스팀 트레일러 잇기: python3 tools/trailer/edit.py <찍은 폴더> <자막 폴더> <나올 mp4>
# 곡(boss.mp3)의 박(40장면 = 0.667초)에 맞춰 자른다 · CUT = (장면, 시작 초, 박 수, 자막)
import subprocess, sys, os, json
from concurrent.futures import ThreadPoolExecutor
SRC, CARD, OUT = sys.argv[1:4]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
A = os.path.join(ROOT, 'public', 'assets')
CUT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cuts.json'))) # 찍기: cap.mjs <폴더> cuts
BEAT, MUS = 40, 47.15
T = OUT + '.parts'; os.makedirs(T, exist_ok=True)
def run(*a): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *map(str, a)], check=True)
prev = [None] + [c[3] for c in CUT[:-1]]; nxt = [c[3] for c in CUT[1:]] + [None]
def seg(i):
  n, t0, b, card = CUT[i]; last = card == 'END'; card = None if last else card; fr = b * BEAT; d = fr / 60; out = f'{T}/{i:02d}'
  if n == 'TITLE':
    vf = f'fps=60,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080:0:0,trim=end_frame={fr},setpts=PTS-STARTPTS'
    vf += f',fade=t=in:d=0.35:color=white' if card is None else f',fade=t=in:d=0.5:color=white,fade=t=out:st={d-1.2}:d=1.2'
    run('-ss', t0, '-stream_loop', 1, '-i', f'{A}/title_idle.mp4', '-vf', vf, '-frames:v', fr, '-an', *ENC, out + '.mkv')
    run('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', d, out + '.wav'); return
  ins = ['-i', f'{SRC}/{n}_{t0:g}.mkv']; f = f'[0:v]trim=end_frame={fr},setpts=PTS-STARTPTS'
  if last: f += f',fade=t=out:st={d-0.9}:d=0.9'
  if card:
    ins += ['-loop', 1, '-framerate', 60, '-i', f'{CARD}/c_{card}.png']; fd = ''
    if prev[i] != card: fd += ',fade=t=in:st=0.05:d=0.15:alpha=1'
    if nxt[i] != card: fd += f',fade=t=out:st={d-0.2}:d=0.2:alpha=1'
    f += f'[a];[1:v]format=rgba{fd}[b];[a][b]overlay=shortest=1:format=yuv444'
  run(*ins, '-filter_complex', f + '[v]', '-map', '[v]', '-frames:v', fr, *ENC, out + '.mkv')
  run('-i', f'{SRC}/{n}_{t0:g}.wav', '-af', f'aresample=48000,aformat=channel_layouts=stereo,apad,atrim=end_sample={fr*800},afade=t=in:d=0.02,afade=t=out:st={d-0.06}:d=0.06', out + '.wav')
ENC = ['-r', 60, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', 6, '-pix_fmt', 'yuv444p', '-threads', 2]
with ThreadPoolExecutor(3) as ex: list(ex.map(seg, range(len(CUT))))
for e in ('mkv', 'wav'): open(f'{T}/{e}.txt', 'w').write(''.join(f"file '{os.path.abspath(T)}/{i:02d}.{e}'\n" for i in range(len(CUT))))
D = sum(c[2] for c in CUT) * BEAT / 60
run('-f', 'concat', '-safe', 0, '-i', f'{T}/mkv.txt', '-f', 'concat', '-safe', 0, '-i', f'{T}/wav.txt', '-ss', MUS, '-i', f'{A}/music/boss.mp3', '-filter_complex',
    f'[2:a]aresample=48000,volume=-2dB,afade=t=in:d=0.05,afade=t=out:st={D-2.5}:d=2.5[m];[1:a]volume=-9dB[s];[m][s]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]',
    '-map', '0:v', '-map', '[a]', '-t', D, '-c:v', 'libx264', '-preset', 'medium', '-crf', 19, '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT)
print('길이', D)
