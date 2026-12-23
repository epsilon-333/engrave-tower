// 탑 보스 체력 맞추기 (2026-12-23 사용자: 체력이 너무 높다 · 층마다 깰 만한 레벨과 시간을 정해서 · 무기와 핵도 생각해서)
// 보스 층마다 data/clearplan.js 의 차림을 한 종족 여덟이 실제로 싸워 가운데 시간을 재고, 정한 시간이 되게 data/bosshp.js 를 쓴다 (손으로 고치지 않는다)
// 봇은 쉬지 않고 때리니 사람 시간의 BOT(0.6)배를 목표로 한다 · 예전 체력의 절반을 넘지 않는다(사용자)
// node tools/bosshp.mjs check|gen [층,층]
import { execFile } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const root = new URL('../public/js/data/', import.meta.url).href, { CLEAR_PLAN } = await import(root + 'clearplan.js'), { BOSS_HP_K } = await import(root + 'bosshp.js');
const GEN = process.argv[2] === 'gen', BOT = 0.6, MAX = 0.5, fl = (process.argv[3] || Object.keys(CLEAR_PLAN).join(',')).split(',').map(Number), races = (process.env.RACES || 'orc,wizard,elf,knight,undead,assassin,dino,dragon').split(',');
const K = { ...BOSS_HP_K }, sim = new URL('tests/climbsim.mjs', import.meta.url).pathname;
async function measure(fs) { const jobs = fs.flatMap((f) => races.map((r) => [f, r])), res = {};
  const one = ([f, r]) => new Promise((ok) => execFile('node', [sim, r, 'auto', '1', '' + f, '' + f], { env: { ...process.env, GOD: '1', PLAN: '1', HPK: JSON.stringify({ [f]: K[f] }) }, timeout: 100000 }, (e, o) => { const m = /\s(\d+)초/.exec(o || ''); (res[f] ||= {})[r] = m ? +m[1] : NaN; ok(); }));
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); })); return res; }
const mid = (o) => { const v = Object.values(o).filter((x) => x === x).sort((a, b) => a - b), n = v.length; return n ? (v[(n - 1) >> 1] + v[n >> 1]) / 2 : NaN; };
for (const f of fl) K[f] ??= 0.3;
let res = await measure(fl);
if (GEN) { const off = (f) => Math.abs(Math.log(mid(res[f]) / (CLEAR_PLAN[f].sec * BOT))), best = {}, keep = () => { for (const f of fl) if (!best[f] || off(f) < best[f].o) best[f] = { o: off(f), k: K[f], r: res[f] }; }; keep(); // 잴 때마다 조금씩 흔들리니 목표에 가장 가까웠던 배율을 쓴다
  for (let i = 0; i < 2; i++) { const go = fl.filter((f) => best[f].o > 0.08); if (!go.length) break; for (const f of go) K[f] = +Math.max(0.03, Math.min(MAX, best[f].k * CLEAR_PLAN[f].sec * BOT / mid(best[f].r))).toFixed(3); res = { ...res, ...await measure(go) }; keep(); }
  for (const f of fl) { K[f] = best[f].k; res[f] = best[f].r; } }
for (const f of fl) { const P = CLEAR_PLAN[f]; console.log(`${f}층 Lv${P.lv} 체력 ×${K[f]} · 봇 ${mid(res[f])}초 (목표 ${(P.sec * BOT).toFixed(0)}) · 사람 약 ${Math.round(mid(res[f]) / BOT)}초 · ${Object.entries(res[f]).map(([r, v]) => r + ' ' + v).join(' ')}`); }
if (GEN) writeFileSync(process.env.OUT || new URL('../public/js/data/bosshp.js', import.meta.url), `// 층마다 보스 체력 배율 (손으로 고치지 않는다: node tools/bosshp.mjs gen · 목표는 data/clearplan.js)\nexport const BOSS_HP_K = ${JSON.stringify(K)};\n`);
