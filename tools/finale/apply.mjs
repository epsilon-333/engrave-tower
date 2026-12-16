// 스킬 핵 5단계 마무리를 data/skillstage/*.js 에 쓴다 (2026-12-15 사용자: 돌려쓰기 줄이고 스킬마다 독창적으로)
// 표: tools/finale/table.txt (스킬 마무리 이름|Name [옵션]) · 마무리 동작은 sim/finale.js · 그림은 render/finalefx.js
// 5단계의 크기 · 세기 · 수 · 중첩 값은 남기고 기술(fx)만 마무리 하나로 바꾼다 · 메아리(echo)는 뺀다 (개수 늘리기 대신)
// node tools/finale/apply.mjs [--mulk 스킬=배율,...]
import fs from 'fs';
const root = new URL('../../', import.meta.url).pathname;
const dir = root + 'public/js/data/skillstage/';
const { RACE_STAGES } = await import(root + 'public/js/data/skillstage/index.js');
// 마무리마다: 한국어 · 영어 설명 · 기본 배율 (한 번 맞는 몫)
const F = {
  constel: ['둘레 적 위에 별이 떠 이어지고 별마다 빛이 내리꽂힌다', 'Stars rise over nearby foes, link up, and each one strikes down', 1.6],
  guillo: ['하늘에 큰 날이 걸렸다 떨어져 땅을 가른다', 'A great blade hangs in the sky, then drops and splits the ground', 2.4],
  bloom: ['꽃잎이 펼쳐졌다 오므리며 끌어당기고 사방으로 흩날린다', 'Petals open, close to pull foes in, then scatter in all directions', 1.6],
  tide: ['물결 마루가 겨눈 쪽으로 밀려가며 적을 싣고 간다', 'A cresting wave rolls forward, carrying foes with it', 2.0],
  hop: ['적에서 적으로 여섯 번 튀어 건너간다', 'Leaps from foe to foe six times', 1.4],
  lances: ['내 둘레를 돌던 창 여섯이 하나씩 적에게 꽂힌다', 'Six lances orbit you, then strike foes one by one', 1.2],
  encircle: ['그 적 둘레에 잔상 여섯이 서고 한꺼번에 꿰뚫는다', 'Six afterimages surround the foe and pierce through at once', 2.6],
  fissure: ['앞으로 금이 달려 나가며 적마다 갈래를 뻗는다', 'A crack races forward, branching out to every foe', 2.0],
  bladefall: ['겨눈 쪽으로 칼이 지그재그로 차례차례 꽂힌다', 'Blades plunge one after another in a zigzag line', 1.2],
  spiral: ['발밑 문양이 돌며 세 갈래 나선으로 탄을 뿜는다', 'A spinning sigil sprays bolts in a triple spiral', 1.0],
  dome: ['막이 덮여 점점 좁아지며 빨아들이고 한 점에서 터진다', 'A dome shrinks, drawing foes in, then bursts at its center', 2.2],
  geyser: ['땅이 지그재그로 차례차례 뿜어 올라 적을 띄운다', 'The ground erupts in a zigzag, launching foes', 1.4],
  tether: ['둘레 적과 실로 이어졌다 끊어지며 끌어온다', 'Threads bind nearby foes, then snap and drag them in', 1.8],
  disc: ['큰 원반이 날아갔다 나에게 돌아온다', 'A great disc flies out and returns to you', 1.5],
  boulders: ['바위 넷이 엇갈린 줄로 굴러 나간다', 'Four boulders roll forward in staggered lines', 1.6],
  brand: ['둘레 적에게 문양이 새겨지고 새긴 차례로 터진다', 'Sigils are carved under nearby foes and burst in order', 1.6],
  comet: ['큰 혜성이 비스듬히 떨어져 크게 터진다', 'A great comet crashes down at an angle and explodes', 2.8],
  cross: ['네 모서리에서 빛줄기가 모여 만나는 점이 터진다', 'Beams converge from four corners and burst where they meet', 2.4],
  ripple: ['땅이 세 번 울려 물결이 번진다', 'The ground pulses three times, sending out ripples', 1.0],
  pendulum: ['하늘에 걸린 큰 날이 세 번 쓸고 지나간다', 'A huge blade swings through the spot three times', 1.6],
  levitate: ['둘레 적을 띄웠다가 한꺼번에 땅에 꽂는다', 'Lifts nearby foes into the air, then slams them down together', 2.0],
  mortar: ['높이 쏘아 올린 것이 둘레에 비처럼 꽂힌다', 'Shots arc high and rain down around the spot', 0.8],
  nova2: ['고리가 퍼졌다가 다시 조여든다', 'A ring spreads out, then tightens back in', 1.4],
  grid: ['줄줄이 땅이 솟는다', 'The ground rises row by row', 1.4],
  harvest: ['둘레 적의 혼을 거두어 체력을 채운다', 'Reaps the souls of nearby foes to restore health', 1.8],
  crescents: ['초승달 넷이 휘어 날아가 엇갈린다', 'Four crescents curve out and cross', 1.6],
  eclipse: ['검은 원판이 덮고 가장자리가 타오르다 번쩍인다', 'A dark disc covers the spot, its rim blazes, then flashes', 2.4],
  giant: ['거대한 무기가 하늘에서 내리꽂혀 땅을 가른다', 'A giant weapon plunges from the sky and splits the ground', 2.8],
  xcut: ['엇갈린 칼바람이 여러 번 긋는다', 'Crossing wind blades slash again and again', 1.6],
  chains: ['사슬이 솟아 적을 묶고 가운데로 끌어와 내리친다', 'Chains rise, bind foes, drag them to the center and strike', 2.4],
  whips: ['땅에서 줄기가 솟아 적마다 후려친다', 'Stalks burst from the ground and lash each foe', 1.8],
  echo: ['소리 물결 셋이 겹겹이 밀려간다', 'Three sound waves roll out one after another', 1.4],
  maw: ['위아래에서 이빨 줄이 닫힌다', 'Rows of teeth snap shut from above and below', 2.8],
  prism: ['빛줄기가 적을 꿰뚫고 등 뒤에서 다섯 갈래로 갈라진다', 'A beam pierces the foe and splits five ways behind it', 1.8],
  firework: ['하늘로 쏘아 올려 터진 불티가 적에게 쏟아진다', 'A shot bursts in the sky and showers sparks on foes', 1.6],
  wander: ['회오리가 2.5초 동안 적을 찾아 떠돈다', 'A whirlwind roams for 2.5s, seeking foes', 1.0],
  crystal: ['결정이 꽃처럼 자랐다 깨져 조각이 흩어진다', 'Crystals bloom, then shatter into flying shards', 1.8],
  gather: ['둘레 적에게서 방울이 솟아 큰 덩이로 모여 떨어진다', 'Droplets rise from foes, merge into a mass, and fall', 2.2],
  rift: ['틈이 벌어져 빨아들이고 닫히며 벤다', 'A rift opens, pulls foes in, and slashes as it closes', 2.4],
  totem: ['비석이 솟아 세 번 맥박친다', 'A stele rises and pulses three times', 1.2],
  mirrors: ['거울 여섯 사이를 빛이 별 모양으로 튄다', 'Light bounces between six mirrors in a star', 1.6],
  avalanche: ['앞 부채꼴에 돌이 차례로 쏟아진다', 'Rocks pour down in a cone ahead', 1.2],
};
const mulk = Object.fromEntries((process.argv.find((a) => a.startsWith('--mulk='))?.slice(7) || '').split(',').filter(Boolean).map((s) => s.split('=')).map(([k, v]) => [k, +v]));
const prev = fs.existsSync(root + 'tools/finale/mul.json') ? JSON.parse(fs.readFileSync(root + 'tools/finale/mul.json', 'utf8')) : {};
const T = {};
for (const l of fs.readFileSync(root + 'tools/finale/table.txt', 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue;
  const m = l.match(/^(\S+) (\S+) ([^|]+)\|([^{]+?)\s*(\{.*\})?$/); if (!m) throw new Error('표 줄: ' + l);
  T[m[1]] = { sig: m[2], ko: m[3].trim(), en: m[4].trim(), o: m[5] ? JSON.parse(m[5]) : {} };
}
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const pct = (v) => Math.round(v * 100);
let n = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js')) {
  const src = fs.readFileSync(dir + f, 'utf8').split('\n'); const out = []; let id = null;
  for (let i = 0; i < src.length; i++) {
    const ln = src[i]; const im = ln.match(/^  (\w+): \{/); if (im) id = im[1];
    if (/^    5: \{/.test(ln) && T[id]) {
      let j = i; while (!/^  \},?\s*$/.test(src[j + 1])) j++;
      const old = RACE_STAGES[id][5], t = T[id], [ko, en, base] = F[t.sig];
      const k = (mulk[id] ?? prev[id] ?? 1); prev[id] = k;
      const mul = Math.round(base * k * 100) / 100;
      const trigs = (old.fx || []).map((x) => x[0]);
      const trig = trigs.includes('swing') ? 'swing' : trigs.some((x) => ['end', 'first', 'hit', 'kill'].includes(x)) ? 'end' : 'aim';
      const o = { ...t.o, mul }; if (trig === 'swing') o.every = 4; if (trig === 'aim') o.delay = 0.3;
      const kd = [`${ko} · 공격력 ${pct(mul)}%`], ed = [`${en} · ${pct(mul)}% attack`]; const keep = [];
      if (old.big) { kd.push(`범위 ${old.big}배`); ed.push(`${old.big}x area`); keep.push(`big: ${old.big}`); }
      if (old.pow) { kd.push(`피해 ${old.pow}배`); ed.push(`${old.pow}x damage`); keep.push(`pow: ${old.pow}`); }
      if (old.more) { kd.push(`수 +${old.more}`); ed.push(`+${old.more} count`); keep.push(`more: ${old.more}`); }
      if (old.stk) { kd.push(`상태이상 +${old.stk}중첩`); ed.push(`+${old.stk} status stacks`); keep.push(`stk: ${old.stk}`); }
      if (old.dur) { kd.push(`지속 ${old.dur}배`); ed.push(`${old.dur}x duration`); keep.push(`dur: ${old.dur}`); }
      if (trig === 'swing') { kd[0] = '무기로 칠 때 4초마다 ' + kd[0]; ed[0] = 'Every 4s on weapon hits: ' + ed[0]; }
      out.push(`    5: { name: ${q(t.ko)}, d: ${q(kd.join(' · '))}, en: [${q(t.en)}, ${q(ed.join(' · '))}],`);
      out.push(`      ${keep.length ? keep.join(', ') + ', ' : ''}fx: [[${q(trig)}, ${q(t.sig)}, ${JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(\w)/g, ', $1').replace(/^\{/, '{ ').replace(/\}$/, ' }')}]] },`);
      i = j; n++; continue;
    }
    out.push(ln);
  }
  fs.writeFileSync(dir + f, out.join('\n'));
}
fs.writeFileSync(root + 'tools/finale/mul.json', JSON.stringify(prev, null, 0).replace(/,"/g, ',\n"'));
console.log('5단계 마무리', n);
