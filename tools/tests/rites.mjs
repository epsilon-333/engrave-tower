// 보스의 큰 기술 여섯 (sim/rites.js): 제대로 하면 보스가 비틀거리고 · 가만히 있으면 안 풀린다 · 저절로 나온다 · 겹치는 기술은 빠졌다
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const root = new URL('../../public/js/', import.meta.url).href; const { RITES, RITE, CUT } = await import(root + 'sim/rites.js');
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const FL = { golem: 10, slime: 20, horn: 30, corpse: 45, whale: 60, moon: 95 };
const to = (p, x, y, stop = 3) => { const d = Math.hypot(x - p.x, y - p.y); return d < stop ? [0, 0] : [(x - p.x) / d, (y - p.y) / d]; };
const mem = {};
// 제대로 하는 봇: [가는 쪽 x, y, 치기, 구르기, 겨눌 곳]
const BOT = {
  golem: (w, o, e, p) => ({ atk: o.st === 'me' && Math.hypot(o.x - p.x, o.y - p.y) < 58, aim: o }),
  slime: (w, o, e, p) => ({ atk: true, pulse: 7 }),
  horn: (w, o, e, p) => { if (o.st !== 'run') { mem.d = 0; return { mv: Math.hypot(e.x - p.x, e.y - p.y) < 90 ? to(e, p.x, p.y) : [0, 0] }; } if (o.lk) { const s = mem.s ||= 1; return { mv: [-Math.sin(o.a) * s, Math.cos(o.a) * s], dash: !mem.d++ }; } return {}; },
  corpse: (w, o, e, p) => { const m = o.hits?.slice().sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!m) return {}; const b = Math.atan2(e.y - m.y, e.x - m.x); return { mv: to(p, m.x + Math.cos(b) * 20, m.y + Math.sin(b) * 20, 5), atk: Math.hypot(m.x - p.x, m.y - p.y) < 44, aim: m }; },
  whale: (w, o, e, p) => { const d = Math.hypot(p.x - o.x, (p.y - o.y) / 0.62), n = o.L.some((q) => q.on && !q.done && q.r < d && d - q.r < 24); return { mv: n ? to(e, p.x, p.y) : [0, 0], dash: n && !(p.dashT > 0), back: true }; },
  moon: (w, o, e, p) => ({ atk: !!o.gl && w.t - o.gl > 0.12 }),
};
const D = { chief: 90, golem: 120, witch: 110, horn: 130, snow: 120, corpse: 90, necro: 100, storm: 70, whale: 90, drg: 100, whp: 75, moon: 60, ecl: 80 };
function run(n, ph, seed, bot) {
  for (const k in mem) delete mem[k]; const { w, boss: e, free } = open(FL[n], seed), p = w.player; for (let i = 0; i < 200; i++) { free(); w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); } const pick = w[n + 'Pick']; w[n + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0];
  for (const m of w.enemies) if (m !== e) m.dead = true; e.mv = null; e.windT = 0; e.hp = e.maxHp = 1e9; e.bphase = ph; w.k2Objs = []; for (let j = 0; j < 40; j++) { const a = seed + j * 0.7, x = e.x + Math.cos(a) * (D[n] || 90), y = e.y + Math.sin(a) * (D[n] || 90) * 0.8; if (!w.blocked(x, y, 8) && w.tileAt(x, y + 3) !== 2 && w.bodyRay(e, a, 60) >= 50) { p.x = x; p.y = y; break; } }
  w[n + 'Timers'](e); let hurt = 0; const HP = w.hurtPlayer; w.hurtPlayer = function (...a) { const r = HP.apply(this, a); if (this.hurtLanded) hurt++; return r; };
  if (!w.k2Start(e, p, n, 'sig')) return { no: true }; let t = 0; for (; t < 60 * 30; t++) { p.hp = w.d.maxHp; p.buffs.skyWalk ||= { t: 1e9, max: 1e9, mods: {} }; const o = e.mv?.o; if (e.mv?.k !== 'sig') break; e.mvCd = 9; const b = bot && o.t > 0 ? BOT[n](w, o, e, p) : {}, m = b.mv || [0, 0], A = b.aim || e; const hold = b.pulse ? t % b.pulse < 2 : b.atk && t % 12 < 8; w.step({ moveX: m[0], moveY: m[1], aimX: A.x, aimY: A.y, attack: !!hold && !!b.atk, dash: !!b.dash }); w.events.length = 0; }
  return { win: e.mv?.k === 'woozy', hurt, t: t / 60, stuck: t >= 60 * 30 };
}
const only = process.env.ONLY?.split(',');
for (const n in FL) { if (only && !only.includes(n)) continue; const L = [[], [], []], I = []; let no = 0; for (let ph = 0; ph < 3; ph++) for (const s of [1, 2, 3, 4]) { if (n === 'slime' && ph === 2) continue; /* 3단계는 둘로 갈라져 안 쓴다 */ const r = run(n, ph, s, true); if (r.no) no++; else L[ph].push(r); } for (const s of [1, 2, 3, 4]) { const r = run(n, 1, s, false); if (!r.no) I.push(r); }
  const w = L.map((q) => q.filter((r) => r.win).length + '/' + q.length), wins = L.flat().filter((r) => r.win).length, N = L.flat().length; if (process.env.V) console.log(JSON.stringify(L), JSON.stringify(I));
  ok(N >= 6 && wins / N >= 0.7, `${FL[n]}층 ${n}: 제대로 하면 풀린다 (${w.join(' ')} · 못 놓은 자리 ${no} · ${(L.flat().reduce((a, r) => a + r.t, 0) / N).toFixed(1)}초)`); ok(I.length && !I.some((r) => r.win || r.stuck), `${FL[n]}층 ${n}: 가만히 있으면 안 풀린다 (맞은 수 ${I.map((r) => r.hurt).join(' ')})`); }
if (!only) for (const n in FL) { const { w, boss: e, free } = open(FL[n], 3); let got = 0; for (let i = 0; i < 60 * 40; i++) { free(); e.hp = e.maxHp; const dx = e.x - w.player.x, dy = e.y - w.player.y, d = Math.hypot(dx, dy) || 1, s = d > 90 ? 1 : 0; w.step({ moveX: dx / d * s, moveY: dy / d * s, aimX: e.x, aimY: e.y }); if (e.mv?.k === 'sig' && e.mv !== got) got = e.mv; w.events.length = 0; } ok(got, `${FL[n]}층 ${n}: 싸우다 보면 저절로 나온다`); const K = w.k2Kits[n].skills; ok(!(CUT[n] || []).some((k) => K[k]), `${n} 겹치던 기술은 빠졌다`); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);
