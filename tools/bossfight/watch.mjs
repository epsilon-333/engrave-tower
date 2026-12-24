// 보스가 저 스스로 싸우는 모습을 장면마다 이어 붙인다 (PORT=5290 서버) — node tools/bossfight/watch.mjs <층> <나온.png> [시작 초=0] [끝 초=30] [몇 초마다=0.5]
// 0~10초 1단계 · 10~20초 2단계 · 20~30초 3단계 · 나는 가까이 → 멀리 → 가운데를 오간다 (tools/trailer/clips.mjs fight<층>)
import { execSync } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os';
const [f, out, a = 0, b = 30, st = 0.5] = process.argv.slice(2), d = mkdtempSync((process.env.TMP_DIR || tmpdir()) + '/watch'), here = new URL('..', import.meta.url).pathname;
console.log(execSync(`node ${here}trailer/cap.mjs ${d} fight${f} --still ${st}`, { env: { ...process.env, FROM: a, TO: b }, maxBuffer: 1e8 }).toString().trim());
execSync(`python3 - <<'P'
import glob
from PIL import Image, ImageDraw
L=sorted(glob.glob('${d}/fight${f}_*.png')); L=[p for p in L if ${a}*10<=int(p.split('_')[-1][:-4])<=${b}*10]; N=20
for k in range(0,len(L),N):
    I=L[k:k+N]; o=Image.new('RGB',(5*480,-(-len(I)//5)*270),'#000'); q=ImageDraw.Draw(o)
    for i,p in enumerate(I): o.paste(Image.open(p).convert('RGB').crop((360,202,1560,877)).resize((480,270),Image.LANCZOS),(i%5*480,i//5*270)); q.text((i%5*480+6,i//5*270+250),p.split('_')[-1][:-4][:-1].lstrip('0')+'.'+p[-5]+'s',fill='#ffff60')
    n='${out}' if len(L)<=N else '${out}'.replace('.png','_%d.png'%(k//N)); o.save(n); print(n,o.size)
P`, { stdio: 'inherit' }); execSync(`rm -rf ${d}`);
