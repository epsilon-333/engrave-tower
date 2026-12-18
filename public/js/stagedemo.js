// 핵 단계 시연 — 체험실(lab.html)을 ?demo=<스킬>&st=<단계> 로 열면 그 스킬 핵을 그 단계로 끼우고
// 연습장에서 허수아비 다섯에게 4초마다 쓴다. stagedemo.html 이 1~5단계를 다섯 칸에 띄운다.
// 찍기 도구 tools/stagecap/cap.mjs 와 같은 자리 · 같은 허수아비
import { SKILLS, engravingSkillFor, kindOf } from './data/skills.js';
import { ENGRAVINGS } from './data/engravings.js';

const q = new URLSearchParams(location.search);
const sk = q.get('demo'), st = +q.get('st') || 1;
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
const WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

if (sk && SKILLS[sk]) (async () => {
  document.head.insertAdjacentHTML('beforeend', '<style>#lab,#toast,#practicePanel{display:none!important}</style>');
  while (!(window.__lab && window.__game)) await wait(200);
  await wait(800);
  let eid = null, race = null;
  for (const r of [SKILLS[sk].race, ...RACES]) { if (!r) continue; for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) { eid = id; race = r; break; } if (eid) break; }
  if (!RACES.includes(race)) race = 'wizard';
  window.__lab.build({ race, level: 40, weapon: WPN[kindOf(SKILLS[sk])] || 'spear', coreLv: 1, slots: { head: eid } });
  window.__lab.practice();
  await wait(3000);
  for (;;) {
    if (document.getElementById('game').hidden) { window.__lab.practice(); await wait(3000); continue; } // 여러 칸이 한꺼번에 뜨면 시작 화면이 늦게 덮는다
    const w = window.__game.world, p = w.player;
    w.b.lo.coreLv = { ...(w.b.lo.coreLv || {}), [eid]: st };
    if (!w._capX) { w._capX = p.x + 160; w._capY = p.y; }
    p.x = w._capX; p.y = w._capY; p.cds = {}; p.hp = w.d.maxHp; p.buffs = {};
    w.enemies.length = 0; w.projs.length = 0; w.allies = w.allies.filter((a) => a.kind === 'merc'); w.cpZones = []; w.stgZones = []; w.zones = [];
    for (const [dx, dy] of [[100, 0], [125, -28], [125, 28], [150, 0], [180, -10]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.hp = e.maxHp = 1e7; e.state = 'idle'; e.speed = 0; e.atkCd = 99; w.enemies.push(e); }
    p.face = 1;
    if (!w._noNum) { w._noNum = true; const o = w.emit.bind(w); w.emit = (ev) => { if (ev.t === 'dmg' || ev.t === 'text') return; return o(ev); }; }
    let n = 0;
    window.__bot = (inp, w) => { const p = w.player; p.res = 999; inp.aimX = p.x + 125; inp.aimY = p.y; if (n++ < 3 || (n < 50 && !p.armed && n % 8 === 0 && !p.cds[Object.keys(p.cds)[0]])) inp.s1 = true; if (p.armed) inp.attack = n % 2 === 0; };
    await wait(4200);
    window.__bot = null;
    await wait(400);
  }
})();
