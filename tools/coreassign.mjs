// 핵 → 몬스터 다시 배정 (2026-12-05): 핵(각인) 등급은 그대로 두고, 떨구는 몬스터를 그 몬스터의 세기에 맞춘다
//   node tools/coreassign.mjs        → 바뀔 것만 보여 준다
//   node tools/coreassign.mjs gen    → public/js/data/coremap.js 에 쓴다
// 세기 = 처음 만나는 곳의 레벨(들판 · 던전 · 탑 층 권장) + 정예 8 · 보스 15 → 색 등급 (POWER_CUT)
// 규칙: 한 몬스터의 핵 등급은 이웃한 두 색 안 · 세기 등급 ±1 안 · 부산물 · 정해 둔 핵(coreFrom)은 되도록 그 몬스터에 남긴다
//       핵이 하나도 없는 몬스터가 생기지 않게 · 옮길 때는 같은 테마 · 같은 재료 계열 · 핵이 적은 몬스터부터
import { writeFileSync } from 'node:fs';
const root = new URL('../public/js', import.meta.url).href;
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { MONSTERS, ZONES, ALL_ZONES } = await import(root + '/data/monsters.js');
const { ACTS } = await import(root + '/data/climb.js');
const { DUNGEONS, DUNGEON_BOSSES } = await import(root + '/data/dungeons.js');
const { BIOME_LIST, ENTRANCES } = await import(root + '/data/maps/overworld.js');
const { PART_LIST } = await import(root + '/data/monsterparts.js');
const { RAIDS } = await import(root + '/data/raid.js');
const { LABY_ZONE, PALACE_ZONE } = await import(root + '/data/maps/interiors.js');
const C = await import(root + '/data/cores.js');
const { themeOf, themeStrict, textThemes } = await import(root + '/data/coreasc.js');
const { MONSTER_ART } = await import(root + '/data/art.js');
const { SKILLS, ENGRAVING_SKILLS } = await import(root + '/data/skills.js');

export const POWER_CUT = [12, 24, 38, 52]; // 이 세기 이상이면 초록 · 파랑 · 보라 · 금색
const RANK = (m) => (MONSTERS[m]?.boss ? 15 : MONSTERS[m]?.elite || DUNGEON_BOSSES[m] ? 8 : 0);

// 1) 몬스터마다 처음 만나는 곳의 레벨
const LV = {};
const put = (id, l) => { if (!id || l == null || !MONSTERS[id]) return; const o = C.coreOwner(id), p = l + RANK(id); LV[o] = Math.min(LV[o] ?? 999, p); }; // 세기는 그 자리에 나오는 판(정예 · 보스)으로
for (const b of BIOME_LIST) for (const id of b.pool || []) put(id, b.lv?.[0]);
for (const [k, en] of Object.entries(ENTRANCES)) { const d = DUNGEONS[k]; if (!d) continue; const z = ZONES.find((x) => x.id === en.theme); for (const id of en.pool || z?.pool || []) put(id, d.lv); put(d.boss, d.lv + 2); }
for (const a of ACTS) { const z = ALL_ZONES.find((x) => x.id === a.zone); for (const id of z.pool) put(id, a.rec); put(z.elite, a.rec + 2); put(a.guardian, a.rec + 4); put(a.lord, a.rec + 9); }
const RAIDB = new Set([...Object.values(RAIDS).map((r) => r.boss), 'fallenKnight', 'mirrorShade']); // 타락한 기사(정치 · 안 나온다) · 거울 그림자(소환체)도 // 레이드는 없앴다 (2026-12-13) — 레이드 보스의 핵은 다른 몬스터에게
for (const z of [LABY_ZONE, PALACE_ZONE]) { for (const id of z.pool || []) put(id, z.rec); put(z.elite, z.rec + 2); }
const powerOf = (m) => LV[m] ?? null;
const gradeOf = (p) => 1 + POWER_CUT.filter((t) => p >= t).length;
const PG = {}; for (const m of Object.keys(C.BASE_FROM).map((e) => C.BASE_FROM[e])) { const p = powerOf(m); if (p != null) PG[m] = gradeOf(p); }

// 2) 처음 배정(BASE_FROM)에서 시작
const FROM = { ...C.BASE_FROM }, G = (e) => ENGRAVINGS[e].grade;
const fixed = new Set([...PART_LIST.map((p) => p.eng), ...Object.keys(ENGRAVINGS).filter((e) => ENGRAVINGS[e].coreFrom)]);
const coresOf = (m) => Object.keys(FROM).filter((e) => FROM[e] === m);
const mons = [...new Set(Object.values(FROM))];
const span = (gs) => (gs.length ? Math.max(...gs) - Math.min(...gs) : 0);
// 이 몬스터가 이 등급들을 가져도 되나: 세기 ±1 · 이웃한 두 색 안
const okSet = (m, gs) => span(gs) <= 1 && (PG[m] == null || gs.every((g) => Math.abs(g - PG[m]) <= 1));
// 3) 몬스터마다 남길 것 고르기: 세기 등급을 가운데로 한 두 색 창 중 남는 것이 많은 쪽 (부산물 · 정해 둔 것을 먼저 센다)
const out = [];
for (const m of mons) {
  const cs = coresOf(m); let best = null;
  const los = PG[m] != null ? [PG[m] - 1, PG[m]] : [1, 2, 3, 4]; // 세기를 모르면 가장 많이 남는 두 색
  for (const lo of los) {
    const keep = cs.filter((e) => G(e) === lo || G(e) === lo + 1), sc = keep.filter((e) => fixed.has(e)).length * 10 + keep.length + (lo === PG[m] ? 0.1 : 0) - (PG[m] == null ? 0 : 0);
    if (!best || sc > best.sc) best = { keep, sc };
  }
  for (const e of cs) if (!best.keep.includes(e)) out.push(e);
}
// 4) 쫓겨난 핵을 맞는 몬스터로: 같은 테마 · 재료 계열 · 핵이 적은 곳
const echoMons = {};
for (const [mid, d] of Object.entries(MONSTERS)) { if (!d.echo || C.coreOwner(mid) !== mid) continue; for (const k of [d.echo.id, d.part, d.condEcho?.id].filter(Boolean)) (echoMons[k] ||= []).push(mid); }
const themesOf = (m) => new Set(coresOf(m).map(themeOf));
const strong = (m) => !!(MONSTERS[m]?.elite || MONSTERS[m]?.boss || DUNGEON_BOSSES[m]);
const cap = (m) => (strong(m) ? 5 : 2);
for (const e of out) delete FROM[e];
const pool = Object.keys(PG); // 세기를 아는 몬스터만 받는다
for (const e of out.sort((a, b) => G(b) - G(a) || (a < b ? -1 : 1))) {
  const g = G(e), th = themeOf(e), bt = MONSTERS[C.BASE_FROM[e]]?.trait, rec = new Set(Object.keys(ENGRAVINGS[e].recipe || {}).flatMap((k) => echoMons[k] || []));
  const cands = pool.filter((m) => okSet(m, [...coresOf(m).map(G), g]));
  const score = (m) => { const n = coresOf(m).length; return n / cap(m) * 2 + (n >= cap(m) ? 6 : 0) - (themesOf(m).has(th) ? 2 : 0) - (rec.has(m) ? 1 : 0) + Math.abs(g - PG[m]) * 0.8 - (bt && MONSTERS[m].trait === bt ? (ENGRAVINGS[e].coreFrom ? 5 : 1.5) : 0); }; // 원래 몬스터와 같은 특성(치유사 · 방패 …)이면 먼저
  const m = cands.sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0];
  FROM[e] = m || C.BASE_FROM[e]; // 맞는 곳이 없으면 그대로
}
// 5) 핵이 없어진 몬스터: 여유 있는 몬스터(둘 이상)에게서 맞는 핵 하나를 데려온다
for (const m of mons) {
  if (coresOf(m).length) continue;
  const give = Object.keys(FROM).filter((e) => !fixed.has(e) && coresOf(FROM[e]).length > 1 && okSet(m, [G(e)]) && okSet(FROM[e], coresOf(FROM[e]).filter((x) => x !== e).map(G)))
    .sort((a, b) => coresOf(FROM[b]).length - coresOf(FROM[a]).length || Math.abs(G(a) - (PG[m] ?? G(a))) - Math.abs(G(b) - (PG[m] ?? G(b))) || (a < b ? -1 : 1));
  if (give[0]) FROM[give[0]] = m;
}

// 6) 몬스터 성격에 맞는 핵만 (2026-12-08 · 사용자: 「멧돼지가 왜 시간감속장을 쓰니」)
//    성격 = 이름에 든 말(불 · 얼음 · 독 …) · 짐승 · 무기 든 자 · 상태이상 · 그 몬스터의 부산물 · 정해 둔 핵의 테마
const BEAST = /식인꽃|멧돼지|늑대|랩터|곰|거미|전갈|딱정벌레|도마뱀|박쥐|워골|말벌|벌레|개구리|거머리|하피|예티|오우거|트롤|뱀|두더지|쥐|새|짐승|갑충|사마귀/;
const ARMED = /고블린|오크|도적|기사|궁수|족장|병|파수|수문장|전사|사냥꾼|악귀|골렘|기수/;
const ST_TH = { poison: ['poison'], burn: ['fire'], chill: ['ice'], bleed: ['blood'], slow: ['slime', 'sand'], curse: ['curse'], shock: ['bolt'] };
const LOOK = [[/bat/, ['beast', 'blood', 'wind']], [/spider/, ['poison', 'beast']], [/Golem|labyrinth|golem/, ['earth', 'beast']], [/vineSpirit|shroom/, ['poison']], [/elemFire|salamander|imp/, ['fire']], [/elemWater/, ['water']], [/elemWind|harpy/, ['wind']], [/elemLeaf/, ['wind', 'poison']], [/boar|wolf|panther|raptor|hyena/, ['beast', 'blood']], [/frog|toad|slug|leech/, ['poison', 'slime']], [/swampy|slime|Slime/, ['slime']], [/gasBloat/, ['poison', 'water']], [/skelet|zombie|ghost|wraith|necro|graveKeeper/, ['curse']], [/beetle|Scorpion/, ['beast', 'poison']]];
const fitOf = (m) => {
  const d = MONSTERS[m] || {}, nm = DUNGEON_BOSSES[m]?.name || d.name || '', f = new Set(textThemes(nm));
  // 모습(그림)에 맞는 테마 (2026-12-13 사용자: 외형에 맞게)
  const a = MONSTER_ART[m], base = DUNGEON_BOSSES[m] ? (MONSTER_ART[DUNGEON_BOSSES[m].from] || {}).base || '' : (a?.base || a?.beast || '');
  for (const [rx, ts] of LOOK) if (rx.test(base)) for (const t of ts) f.add(t);
  if (BEAST.test(nm)) { f.add('beast'); f.add('blood'); }
  if (ARMED.test(nm)) { f.add('metal'); f.add('beast'); }
  for (const t of ST_TH[d.status] || []) f.add(t);
  if (d.proj?.status) for (const t of ST_TH[d.proj.status] || []) f.add(t);
  for (const e of Object.keys(FROM)) if (FROM[e] === m && fixed.has(e)) { const t = themeStrict(e); if (t) f.add(t); }
  if (!f.size) f.add(d.type === 'mag' ? 'curse' : 'beast');
  if ((d.boss || DUNGEON_BOSSES[m]) && !/슬라임|점액|정령|망령|유령|혼/.test(nm)) f.add('metal');
  return f;
};
const FIT = {}; for (const m of new Set([...pool, ...mons])) FIT[m] = fitOf(m);
// 사람 손이 필요한 핵(투척 · 칼 · 깃발 · 주문 …)은 짐승 · 식물 · 골렘 모습에게 안 준다 (2026-12-13 사용자)
const HAND = /고블린|투척|칼|검|창|활|화살|깃발|의식|마력|주문|방패|도끼|망치|단검|마법|책|부적/;
const CREATURE = (m) => { const a = MONSTER_ART[DUNGEON_BOSSES[m]?.from || m] || {}, b = a.base || a.beast || ''; return LOOK.some(([rx]) => rx.test(b)) && !/skelet|zombie|ghost|wraith|necro|graveKeeper|imp/.test(b); };
// 소환 핵은 부를 줄 아는 몬스터에게만 · 부르는 것이 그 몬스터와 같은 무리여야 한다 (몬스터는 제 동족을 부른다 · 2026-12-13 사용자)
const SUMMONER = /주술사|술사|족장|사령|교도|마녀|대장|왕|여왕|군주|사제|묘지기|망령|수련생|소환/;
const UNDEAD_W = /해골|망자|망령|리치|시체|뼈|원혼|사령/, UNDEAD_M = /해골|망자|망령|시체|구울|사령|묘지|뼈|리치|교도|망령술사/, SPIRIT_W = /정령/, SPIRIT_M = /정령|요정/;
const summonOk = (e, m) => {
  const sk = SKILLS[ENGRAVING_SKILLS[e]]; if (!sk || !(sk.role === '소환' || sk.fx === 'summon')) return true;
  const mn = DUNGEON_BOSSES[m]?.name || MONSTERS[m]?.name || '', txt = (ENGRAVINGS[e].name || '') + ' ' + (sk.name || '');
  if (SPIRIT_W.test(txt)) return SPIRIT_M.test(mn); // 정령은 정령이 부른다
  if (!(SUMMONER.test(mn) || MONSTERS[m]?.ai === 'summoner' || MONSTERS[m]?.summon)) return false;
  if (UNDEAD_W.test(txt)) return UNDEAD_M.test(mn);
  return true;
};
// 핵 · 스킬 이름에 다른 몬스터가 들어 있으면 그 몬스터(이름에 그 말이 든)에게만 (2026-12-13 사용자: 외형 · 스킬 · 핵 이름이 다 맞게)
const MON_W = /고블린|오크|워골|박쥐|구울|트롤|해골|망령|늑대|멧돼지|거미|전갈|하피|골렘|오우거|슬라임|임프|악귀|정령|요정|랩터|도마뱀|딱정벌레|말벌|개구리|두꺼비|버섯|식인꽃|표범|가고일|부풀이|도적|교도|민달팽이|거머리|족장/g;
const nameOk = (e, m) => { const sk = SKILLS[ENGRAVING_SKILLS[e]], txt = (ENGRAVINGS[e].name || '') + ' ' + (sk?.name || ''), mn = DUNGEON_BOSSES[m]?.name || MONSTERS[m]?.name || ''; return [...txt.matchAll(MON_W)].every(([w]) => mn.includes(w)); };
const CREATURE_HAND = (e, m) => HAND.test(ENGRAVINGS[e].name) && CREATURE(m);
const fits = (e, m) => { if (!fixed.has(e) && (!summonOk(e, m) || !nameOk(e, m))) return false; const t = themeStrict(e); if (!fixed.has(e) && HAND.test(ENGRAVINGS[e].name) && CREATURE(m)) return false; return !t || FIT[m]?.has(t); };
const PART_ENG = new Set(PART_LIST.map((p) => p.eng));
for (const e of [...fixed]) if (!PART_ENG.has(e) && (!summonOk(e, FROM[e]) || !nameOk(e, FROM[e]))) fixed.delete(e); // 정해 둔 몬스터와 이름이 어긋나면 풀어 준다
for (const e of Object.keys(FROM).filter((x) => !fixed.has(x) && !fits(x, FROM[x])).sort((a, b) => G(b) - G(a) || (a < b ? -1 : 1))) {
  const g = G(e), cs = pool.filter((m) => m !== FROM[e] && fits(e, m));
  const score = (m) => { const n = coresOf(m).length; return (okSet(m, [...coresOf(m).map(G), g]) ? 0 : 30) + Math.abs(g - PG[m]) * 2 + n / cap(m) * 3 + (n >= cap(m) ? 12 + (n - cap(m)) * 6 : 0); };
  const m = cs.sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0];
  if (m) FROM[e] = m;
}
// 7) 핵이 없어진 몬스터: 어울리는 핵을 둘 이상 가진 몬스터에게서 하나
for (const m of mons) {
  if (coresOf(m).length) continue;
  const give = Object.keys(FROM).filter((e) => !fixed.has(e) && fits(e, m) && coresOf(FROM[e]).length > 1 && okSet(m, [G(e)]))
    .sort((a, b) => coresOf(FROM[b]).length - coresOf(FROM[a]).length || (a < b ? -1 : 1));
  if (give[0]) FROM[give[0]] = m;
}
if (process.argv[2] === "bad") for (const m of [...new Set(Object.values(FROM))].filter((m) => !okSet(m, coresOf(m).map(G)))) console.log(MONSTERS[m].name, PG[m], coresOf(m).map((e) => ENGRAVINGS[e].name + G(e) + (fixed.has(e) ? "*" : "")).join(" "));
// 8) 그래도 어울리는 곳이 없으면 등급 규칙을 조금 넘더라도 어울리는 몬스터에게 (이름 · 모습이 먼저 · 2026-12-13 사용자)
for (const e of Object.keys(FROM).filter((x) => RAIDB.has(FROM[x]) || (!PART_ENG.has(x) && !fits(x, FROM[x])))) {
  const g = G(e), cs = pool.filter((m) => !RAIDB.has(m) && fits(e, m)).concat(pool.filter((m) => !RAIDB.has(m) && summonOk(e, m) && nameOk(e, m) && !CREATURE_HAND(e, m))).sort((a, b) => Math.abs(g - PG[a]) - Math.abs(g - PG[b]) || coresOf(a).length - coresOf(b).length || (a < b ? -1 : 1));
  if (cs[0]) FROM[e] = cs[0];
}
// 9) 레이드에서 옮긴 핵 중 이름이 뚜렷한 것은 손으로 (2026-12-13)
const BY_NAME = { '화룡의 역린': 'lavaLizard', '떨어지는 불꽃': 'fireSpirit', '금모래': 'desertScorpion', '삼킨 빛': 'lightEater', '별빛 핵': 'starlightSpirit', '별 지도': 'stargazer', '타락한 맹세': 'wraithKnight', '균형의 문양': 'mirrorKnight' };
for (const [n, m] of []) { const e = Object.keys(ENGRAVINGS).find((x) => ENGRAVINGS[x].name === n); if (e && MONSTERS[m]) FROM[e] = m; }
// 10) 세기가 먼저 (2026-12-13 · 사용자: 「언뜻 봐도 몬스터 강함이 차이나는데」): 핵 등급은 떨구는 몬스터의 세기 등급을 넘지 않고 한 칸 아래까지만
//     (5등급 = 세기 5 몬스터만) · 어긋나면 그 등급에 맞는 몬스터 중 어울리는 곳 → 없으면 이름 · 소환 규칙만 맞는 곳 → 그래도 없으면 등급만 맞는 곳(이름은 핵 이름을 고친다)
const gOk = (e, m) => PG[m] != null && G(e) <= PG[m] + (PART_ENG.has(e) && C.BASE_FROM[e] === m && G(e) < 5 ? 1 : 0) && G(e) >= PG[m] - 2; // 제 부산물 핵은 한 칸 위까지 (5등급은 안 된다)
for (const e of Object.keys(FROM).filter((x) => !gOk(x, FROM[x])).sort((a, b) => G(b) - G(a) || (a < b ? -1 : 1))) {
  const g = G(e), by = (a, b) => coresOf(a).length - coresOf(b).length || (a < b ? -1 : 1);
  const ok = pool.filter((m) => !RAIDB.has(m) && gOk(e, m));
  const c = ok.filter((m) => fits(e, m)).sort(by)[0] || ok.filter((m) => summonOk(e, m) && !CREATURE_HAND(e, m) && themesOf(m).has(themeOf(e))).sort(by)[0] || ok.filter((m) => summonOk(e, m) && !CREATURE_HAND(e, m)).sort(by)[0];
  if (c) FROM[e] = c;
}
// 11) 그 때문에 핵이 없어진 몬스터: 핵이 둘 이상인 몬스터에게서 세기가 맞는 핵 하나 (어울리는 것 먼저)
for (const m of pool.filter((x) => !RAIDB.has(x) && !coresOf(x).length)) {
  const give = Object.keys(FROM).filter((e) => !PART_ENG.has(e) && coresOf(FROM[e]).length > 1 && gOk(e, m) && summonOk(e, m) && nameOk(e, m) && !CREATURE_HAND(e, m))
    .sort((a, b) => (fits(b, m) ? 1 : 0) - (fits(a, m) ? 1 : 0) || coresOf(FROM[b]).length - coresOf(FROM[a]).length || (a < b ? -1 : 1));
  if (give[0]) FROM[give[0]] = m;
}
// 12) 5등급 핵 중 이름으로 몬스터를 정한 것 (세기 5 몬스터 안에서 · 2026-12-13 사용자: 외형 · 이름 · 세기가 다 맞게)
const PIN = { '좀먹은 심장': 'bookworm', '책벌레의 맥박': 'bookworm', '용궁의 왕관': 'dragonGuard', '얼어붙은 시간': 'timeBat', '얼어붙은 모래시계': 'hourglassSpirit', '얼어붙은 먹물': 'inkWraith', '잉크 왕관': 'inkWraith', '서고의 찬 숨': 'archiveKeeper', '타오르는 장': 'grimoire', '심판의 불길': 'wingedApostle', '망령의 성물함': 'engravedShade', '태엽 군단의 깃발': 'clockSoldier' };
for (const [n, m] of Object.entries(PIN)) { const e = Object.keys(ENGRAVINGS).find((x) => ENGRAVINGS[x].name === n); if (!e || !MONSTERS[m]) { console.log('PIN 없음', n); continue; } if (!gOk(e, m)) console.log('PIN 세기 어긋남', n, m); else FROM[e] = m; }
if (process.argv[2] === "nowhere") for (const e of Object.keys(FROM)) if (PG[FROM[e]] == null) console.log("나오지 않는 몬스터:", ENGRAVINGS[e].name, FROM[e]);
const misfit = Object.keys(FROM).filter((e) => !fits(e, FROM[e]));
if (process.argv[2] === 'part') for (const e of PART_ENG) { const m = C.BASE_FROM[e]; if (PG[m] != null && G(e) > PG[m]) console.log('부산물', ENGRAVINGS[e].name, G(e), MONSTERS[m]?.name, PG[m]); }
if (process.argv[2] === 'pg5') console.log(pool.filter((m) => PG[m] === 5 && !RAIDB.has(m)).map((m) => m + ':' + MONSTERS[m].name + '[' + coresOf(m).map((e) => ENGRAVINGS[e].name + G(e)).join(',') + ']').join('\n'));
if (process.argv[2] === 'names') for (const e of Object.keys(FROM)) if (!nameOk(e, FROM[e])) console.log('이름 어긋남', e, ENGRAVINGS[e].name, '·', SKILLS[ENGRAVING_SKILLS[e]]?.name || '', '→', MONSTERS[FROM[e]]?.name);

// 결과
const MAP = {}; for (const [e, m] of Object.entries(FROM)) if (m !== C.BASE_FROM[e]) MAP[e] = m;
const bad = [...new Set(Object.values(FROM))].filter((m) => coresOf(m).some((e) => !gOk(e, m)));
const empty = mons.filter((m) => !coresOf(m).length && !RAIDB.has(m) && PG[m] != null);
const byG = {}; for (const m of Object.keys(PG)) { const gs = coresOf(m).map(G); if (gs.length) byG[PG[m]] = (byG[PG[m]] || 0) + 1; }
console.log(`안 어울림 ${misfit.length}${misfit.length ? ' ' + misfit.map((e) => ENGRAVINGS[e].name + '→' + MONSTERS[FROM[e]]?.name).join(', ') : ''}`);
console.log(`옮김 ${Object.keys(MAP).length} · 규칙 어김 ${bad.length}${bad.length ? ' ' + bad.join(',') : ''} · 핵 없는 몬스터 ${empty.length}${empty.length ? ' ' + empty.join(',') : ''}`);
if (process.argv[2] !== 'gen') { for (const [e, m] of Object.entries(MAP).slice(0, 40)) console.log(`  ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[m].name}(${PG[m] ?? '?'})`); }
else {
  const body = Object.entries(MAP).sort().map(([e, m]) => `  ${e}: '${m}',`).join('\n');
  writeFileSync(new URL('../public/js/data/coremap.js', import.meta.url), `// node tools/coreassign.mjs gen 으로 만든다 (손으로 고치지 않는다)\n// 핵 → 떨구는 몬스터: 몬스터 세기에 맞춰 옮긴 것만 (핵 등급은 그대로 · 한 몬스터의 핵은 이웃한 두 색 안)\nexport const CORE_MAP = {\n${body}\n};\n`);
  console.log('public/js/data/coremap.js');
}
if (process.argv[2] === 'fixed') for (const e of Object.keys(MAP).filter((x) => fixed.has(x))) console.log(`  [고정] ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[MAP[e]].name}(${PG[MAP[e]] ?? '?'})`);
