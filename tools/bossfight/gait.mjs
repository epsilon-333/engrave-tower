// 보스마다 걷는 모양을 그려 본다 (기술은 쓰지 않고 걷기만 · 나는 천천히 돌아다닌다) — node tools/bossfight/gait.mjs <층,층|all> <그림.png> [단계 0~2]
import { writeFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
process.argv.splice(2, 0, 'lib'); const { open } = await import('./near.mjs'); const [, , , fs, out, ph = 0] = process.argv;
const L = (fs === 'all' ? Array.from({ length: 20 }, (_, i) => 5 + i * 5) : fs.split(',').map(Number)), res = [];
for (const f of L) {
  const { w, boss, free } = open(f, 7), n = boss.def.ownKit; w[n + 'Pick'] = () => false; w.bossBackOff = () => false; boss.bphase = +ph; const P = [], Q = []; let still = 0, d0 = 0, mx = 0, N = 0, lx = boss.x, ly = boss.y;
  for (let i = 0; i < 60 * 16; i++) { free(); boss.hp = boss.maxHp; boss.state = 'chase'; boss.introT = 0; boss.bphase = +ph; const u = i / 60, a = u * 0.55 + Math.floor(u / 3) * 1.3; w.step({ moveX: Math.cos(a) * 0.6, moveY: Math.sin(a) * 0.6, aimX: boss.x, aimY: boss.y }); for (const e of w.enemies) if (e !== boss) e.dead = true;
    if (i < 60) { lx = boss.x; ly = boss.y; continue; } const v = Math.hypot(boss.x - lx, boss.y - ly) * 60; lx = boss.x; ly = boss.y; N++; if (v < 3) still++; mx = Math.max(mx, v); d0 += Math.hypot(boss.x - w.player.x, boss.y - w.player.y); if (i % 3 === 0) { P.push([boss.x, boss.y, v]); Q.push([w.player.x, w.player.y]); } }
  let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  res.push({ f, n: boss.def.name, own: n, P, Q }); console.log(`${f}층 ${boss.def.name} (${n}): 평균 ${(len / 15).toFixed(0)}px/초 · 가장 빠를 때 ${mx.toFixed(0)} · 멈춘 때 ${(still / N * 100).toFixed(0)}% · 나와의 거리 ${(d0 / N).toFixed(0)}`);
}
writeFileSync(out + '.json', JSON.stringify(res));
execSync(`python3 - <<'P'
import json
from PIL import Image, ImageDraw
R=json.load(open('${out}.json')); C=5; W=230; o=Image.new('RGB',(W*C,W*(-(-len(R)//C))),'#20242c'); d=ImageDraw.Draw(o)
for i,r in enumerate(R):
    X=i%C*W; Y=i//C*W; A=r['P']+[[q[0],q[1],0] for q in r['Q']]; x0=min(a[0] for a in A); x1=max(a[0] for a in A); y0=min(a[1] for a in A); y1=max(a[1] for a in A); s=min((W-30)/max(1,x1-x0,1),(W-40)/max(1,y1-y0),1.0)
    f=lambda x,y:(X+15+(x-x0)*s,Y+26+(y-y0)*s)
    d.rectangle([X,Y,X+W-1,Y+W-1],outline='#3a4250'); d.text((X+4,Y+4),'%d %s'%(r['f'],r['own']),fill='#ffffff')
    d.line([f(*q) for q in r['Q']],fill='#4a7ac0')
    for p in r['P']:
        v=p[2]; c='#606060' if v<4 else '#c09040' if v<70 else '#ff7030' if v<160 else '#ff3050'; x,y=f(p[0],p[1]); d.rectangle([x-1,y-1,x+1,y+1],fill=c)
o.save('${out}'); print(o.size)
P`, { stdio: 'inherit' }); execSync(`rm -f ${out}.json`);
