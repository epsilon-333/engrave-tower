// 평타 둘: 갈래마다 우클릭(R)이 오류 없이 맞히고 · 쿨타임이 갈래마다 다르고 · 석궁은 장전 3발
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { ITEMS } = await import(root + '/data/items.js');
const { rFam, R_ATK, XBOW } = await import(root + '/sim/rattack.js');
let bad = 0; const seen = {};
const ids = [null, ...Object.keys(ITEMS).filter((k) => ITEMS[k].weapon && k !== 'bareHands')];
for (const id of ids) {
  const b = computeBuild({ race: 'orc', level: 20, alloc: { str: 10, agi: 10, int: 10 }, engravings: {}, gear: id ? { weapon: id } : {} });
  const F = rFam(b); if (seen[F]) continue; seen[F] = id || '맨손';
  if (!R_ATK[F]) { // 우클릭이 없는 갈래 (한손 칼 · 장검): 눌러도 아무 일 없어야 한다
    const W = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 });
    try { for (let f = 0; f < 10; f++) W.step({ moveX: 0, moveY: 0, aimX: W.player.x + 20, aimY: W.player.y, wskill: true }); } catch (err) { console.log('오류', F, err.message); bad++; }
    if (W.player.skillCd > 0) { console.log('우클릭 없는데 쿨', F); bad++; }
    console.log(`${F.padEnd(9)} ${seen[F].padEnd(16)} 우클릭 없음`); continue;
  }
  const W = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 }), p = W.player;
  const e = W.makeEnemy('goblin', p.x + 20, p.y, { noAffix: true }); e.x = W.blocked(e.x, e.y, 6) ? p.x - 20 : e.x;
  e.maxHp = e.hp = 1e8; e.atk = 0; e.def = { ...e.def, ai: 'chase', speed: 0 }; e.mvCd = 1e9; W.enemies = [e];
  let dealt = 0, cd = 0;
  try {
    for (let f = 0; f < 90; f++) {
      W.step({ moveX: 0, moveY: 0, aimX: e.x, aimY: e.y, wskill: f === 2, attack: f > 40 });
      if (f === 3) cd = p.skillMax;
      for (const ev of W.events) if (ev.t === 'dmg' && ev.who !== 'p') dealt += ev.v || 0;
      W.events.length = 0; W.signals.length = 0;
    }
  } catch (err) { console.log('오류', F, err.stack.split('\n').slice(0, 3).join(' | ')); bad++; continue; }
  const okCd = Math.abs(cd - R_ATK[F].cd) < 0.6 || F === 'crossbow';
  console.log(`${F.padEnd(9)} ${seen[F].padEnd(16)} 피해 ${dealt.toFixed(0).padStart(5)} · 쿨 ${cd.toFixed(2)}`);
  if (!(dealt > 0) || !okCd) bad++;
}
console.log(Object.keys(R_ATK).filter((k) => !seen[k]).length ? '무기 없는 갈래: ' + Object.keys(R_ATK).filter((k) => !seen[k]) : '');
if (!R_ATK.blade || !R_ATK.long) { console.log('한손검 돌진 찌르기 · 장검 X자 베기가 없다'); bad++; } // 2026-12-14 사용자: 다시 넣었다
console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
