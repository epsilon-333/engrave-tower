// 스킬마다 자원 · 재사용 (2026-12-15 사용자: 등급으로 묶지 말고 스킬을 하나하나 보고)
// node tools/skillcost.mjs gen → public/js/data/skillcost.js (손으로 고치지 않는다 · 고칠 것은 아래 HAND에)
// 스킬이 하는 일(모양 · 역할 · 기절 · 소환 · 궁극)과 재사용으로 값을 내고, 특별한 것은 HAND로 손으로 정한다
import fs from 'node:fs';
const root = new URL('../public/js', import.meta.url).href;
const { SKILLS } = await import(root + '/data/skills.js');
await import(root + '/data/origskills.js');
const MOVE = new Set(['dash', 'teleport', 'leap', 'soar', 'behind', 'stealth', 'rewind', 'dive', 'waterBreath']);
const AREA = new Set(['aoe', 'cone', 'zone', 'channel', 'chain', 'comboSpin', 'orbit', 'spread', 'detonate', 'blastSummons', 'bloodWhirl', 'shadowHands']);
const GUARD = new Set(['buff', 'shield', 'parry', 'provoke', 'taunt', 'supHeal', 'supSpring', 'purify', 'supShield', 'enchant', 'bubble', 'hpToRes', 'spiritGuard', 'spiritEmpower', 'link', 'resMark']);
const SUMMON = new Set(['summon', 'raiseSouls', 'summonSpirit', 'soulCall', 'kingDescend']);
// 손으로 정한 것: [자원, 재사용(없으면 그대로)]
const HAND = {
  o_stickyGlob: [28], // 끈적 방울: 가볍게 던지는 방울
  hManaSurge: [40], waterBreath: [25], healSpring: [53, 22], // 회복의 샘은 오래 가는 장판이라 그대로
};
const GAIN = /resGain|resMark|hpToRes|gainPerKill|"absorb"/;
const CC = /stun|silence|root|freeze|knock|pull|bind/;
const out = {};
for (const [id, s] of Object.entries(SKILLS)) {
  if (s.costAll || s.weaponSkill || s.noCost) continue;
  const ops = (s.do || []).map((o) => o.op), js = JSON.stringify(s.do || []);
  const kind = s.orig?.k ? String(s.orig.k) : '';
  let cd = s.cd || 6, c;
  const ult = s.ult || s.role === '궁극';
  if (ult) c = 55 + cd * 0.7;
  else if (ops.some((o) => SUMMON.has(o))) c = 34 + cd * 1.4;
  else if (ops.length && ops.every((o) => MOVE.has(o))) c = 22 + cd * 0.8;
  else if (ops.length && ops.every((o) => GUARD.has(o) || MOVE.has(o))) c = 24 + cd * 1.3;
  else if (ops.some((o) => AREA.has(o)) || /ring|nova|burst|rain|field|quake|zone/i.test(kind)) c = 26 + cd * 2.1;
  else c = 23 + cd * 1.9;
  if (CC.test(js)) c += 5;
  if (!ult && s.role !== '소환' && s.role !== '강화' && s.role !== '방어' && s.role !== '지원' && cd > 16) cd = 16; // 공격 스킬이 너무 오래 쉬지 않게
  if (!ult && cd < 3) cd = 3;
  c = Math.max(25, Math.min(90, Math.round(c)));
  // 자원 모으는 스킬 (2026-12-15 사용자): 쓰는 자원은 10 · 대신 재사용 2배 (한 방은 그대로 — 세 번째 값 0)
  if (GAIN.test(js)) { out[id] = [10, Math.round((s.cd || 6) * 2), 0]; continue; }
  const h = HAND[id]; if (h) { if (h[0] != null) c = h[0]; if (h[1] != null) cd = h[1]; }
  out[id] = cd !== s.cd ? [c, cd] : [c];
}
if (process.argv[2] === 'gen') {
  const body = Object.entries(out).map(([k, v]) => `  ${k}: [${v.join(', ')}],`).join('\n');
  fs.writeFileSync(new URL('../public/js/data/skillcost.js', import.meta.url), `// 만든 것: node tools/skillcost.mjs gen (손으로 고치지 않는다)\n// 스킬 → [자원, 재사용(바뀐 것만)]\nexport const SKILL_COST = {\n${body}\n};\n`);
}
const vals = Object.values(out).map((v) => v[0]).sort((a, b) => a - b);
console.log('스킬', vals.length, '자원 최소', vals[0], '가운데', vals[vals.length >> 1], '최대', vals.at(-1), '재사용 바뀐 것', Object.values(out).filter((v) => v[1] != null).length);
if (process.argv[2] === 'show') for (const [k, v] of Object.entries(out)) console.log(k, SKILLS[k].name, SKILLS[k].role, SKILLS[k].cd, '→', v.join(' / '));
