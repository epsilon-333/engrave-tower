// 어디서 얻나: 모든 물건 · 장비가 어디서 나오는지 (몬스터 · 캐기 · 땅 파기 · 낚시 · 가게 · 성지 · 대장간)
import { esc } from '../text.js';
import { GOODS, MONSTER_DROPS, NODES, BIOME_NODES, DIG_BASE, DIG_BIOME, SHOP_STOCK, SCROLL_SHOP, FISH, FISH_JUNK } from '../data/goods.js';
import { ITEMS } from '../data/items.js';
import { MONSTERS, ZONES, ALL_ZONES } from '../data/monsters.js';
import { ENTRANCES, BIOME_LIST } from '../data/maps/overworld.js';
import { LABY_ZONE, PALACE_ZONE } from '../data/maps/interiors.js';
import { ACTS } from '../data/climb.js';
import { RAIDS } from '../data/raid.js';
import { RACE_SHOP, SANCTUMS } from '../data/sanctums.js';
import { CLASSES } from '../data/skills.js';

const BIOME_NAME = { plains: '평원', meadow: '초원', forest: '숲', swamp: '늪', snow: '설원', volcano: '화산', coast: '해안', graveyard: '묘지', wasteland: '황야', jungle: '원시림', lake: '호수', mountain: '바위산', mountains: '바위산', desert: '사막', ruins: '폐허', river: '강', tower: '탑 근처', cave: '동굴', frost: '얼음 동굴', grave: '지하 묘지', rift: '균열 동굴', labyrinth: '잊힌 미궁', palace: '용궁' };

// 몬스터가 사는 곳: 바깥 지역(레벨) · 던전 · 각인의 탑 — 따라가기 목적지까지
function homesOf(mid) {
  const out = [];
  for (const b of BIOME_LIST) if ((b.pool || []).includes(mid)) out.push({ t: `${b.name}${LV(b)}`, to: { region: b.name } });
  for (const [eid, en] of Object.entries(ENTRANCES)) {
    const z = ZONES.find((x) => x.id === en.theme);
    if (z && (en.pool || z.pool).includes(mid)) out.push({ t: `${en.name} (던전)`, to: { kind: 'entrance', id: eid } });
    else if ((en.elite || z?.elite) === mid) out.push({ t: `${en.name} (던전 우두머리)`, to: { kind: 'entrance', id: eid } });
  }
  for (const z of [LABY_ZONE, PALACE_ZONE]) if ([...(z.pool || []), z.elite].includes(mid)) out.push({ t: z.name });
  const fl = ACTS.filter((a) => { const z = ALL_ZONES.find((x) => x.id === a.zone); return z && (z.pool.includes(mid) || z.elite === mid); });
  if (fl.length) out.push({ t: `각인의 탑 ${fl.map((a) => `${a.from}~${a.to}층`).join(' · ')}`, to: { kind: 'towerDoor' } });
  for (const r of Object.values(RAIDS)) if (r.boss === mid) out.push({ t: `레이드 · ${r.name} (권장 Lv ${r.rec})`, to: { kind: 'raidAltar' } });
  return out.filter((x) => !SHELVED_NAMES.some((n) => x.t.includes(n)));
}
const LV = (b) => (b.lv ? `(Lv ${b.lv[0]}~${b.lv[1]})` : "");
const SHELVED_NAMES = ['왕성 지하 감옥'];
const regionsOf = (biome) => BIOME_LIST.filter((b) => b.id === biome);
const regionLine = (bs) => bs.map((b) => `${b.name}${LV(b)}`).join(' · ');

// 한 줄 = { t: 어디서, how: 어떻게, to: 따라가기 목적지 }
export function sourcesOf(id) {
  const out = [];
  const g = GOODS[id];
  if (g) {
    const mons = Object.entries(MONSTER_DROPS).filter(([, l]) => l.some(([gid]) => gid === id)).map(([mid, l]) => {
      const ch = l.find(([gid]) => gid === id)[1], m = MONSTERS[mid], home = homesOf(mid);
      return home.map((h) => ({ t: `${m?.name || mid} · ${h.t}`, how: `쓰러뜨리면 ${Math.round(ch * 100)}%로 떨군다`, to: h.to }));
    }).flat();
    if (mons.length) out.push(['몬스터', mons]);
    const nodes = Object.entries(NODES).filter(([, n]) => n.drops.some(([gid]) => gid === id) || (n.extra || []).some(([gid]) => gid === id)).flatMap(([nid, n]) => {
      const bs = Object.entries(BIOME_NODES).filter(([, l]) => l.some(([k]) => k === nid)).flatMap(([b]) => regionsOf(b));
      const how = n.tool ? `${n.name}에 다가가 G · 곡괭이${n.tier > 1 ? ` ${n.tier}단계 이상` : ''}가 있어야 한다` : `${n.name}에 다가가 G로 딴다`;
      return bs.length ? bs.map((b) => ({ t: `${n.name} · ${b.name}${LV(b)}`, how, to: { region: b.name } })) : [{ t: n.name, how }];
    });
    if (nodes.length) out.push(['캐기 · 채집', nodes]);
    const digs = [];
    if (DIG_BASE.some(([k]) => k === id) || (g.cat === 'seed' && DIG_BASE.some(([k]) => k === 'seed'))) digs.push({ t: '바깥 어디서나 반짝이는 흙', how: '삽을 들고 반짝이는 흙 위에서 G' + (id === 'starflowerSeed' ? ' · 씨앗이 나올 때 12%로 별빛 꽃 씨앗' : '') });
    for (const [b, l] of Object.entries(DIG_BIOME)) if (l.some(([k]) => k === id)) for (const r of regionsOf(b)) digs.push({ t: `${r.name}${LV(r)}의 반짝이는 흙`, how: '삽을 들고 반짝이는 흙 위에서 G', to: { region: r.name } });
    if (digs.length) out.push(['땅 파기', digs]);
    if (g.cat === 'wood') out.push(['나무 베기', [{ t: id === 'hardwood' ? '참나무 · 소나무 같은 큰 나무' : '바깥의 나무 (선인장 · 마른 나무도)', how: id === 'hardwood' ? '도끼 2단계 이상으로 나무를 끝까지 베면 1~2개' : '도끼를 들고 나무 앞에서 G를 눌러 벤다' }]]);
    if (FISH[id]) {
      const bs = (FISH[id].biome || []).flatMap((b) => regionsOf(b));
      out.push(['낚시', bs.length ? bs.map((b) => ({ t: `${b.name}${LV(b)}의 물가`, how: '낚싯대 · 미끼를 들고 물가에서 G', to: { region: b.name } })) : [{ t: '물가 어디서나', how: '낚싯대 · 미끼를 들고 물가에서 G', to: { water: true } }]]);
    }
    if (FISH_JUNK.some(([k]) => k === id)) out.push(['낚시', [{ t: '바다 · 호수 · 강의 물가', how: '낚시를 하다 가끔 걸려 올라온다 (미끼를 끼우면 덜 나온다)', to: { water: true } }]]);
    if (g.cat === 'crop') out.push(['밭', [{ t: '내 집 앞 밭', how: `${g.name} 씨앗을 심고 물을 주면 자란다 · 탑 20층을 넘으면 열린다`, to: { kind: 'door', house: 'home' } }]]);
    const shops = [];
    if (SHOP_STOCK.includes(id)) shops.push({ t: '바람결 마을 잡화점 (토비)', how: `산다 · ◆ ${g.price}`, to: { kind: 'door', house: 'shop' } });
    if (SCROLL_SHOP.includes(id)) shops.push({ t: '마탑 (마법사 성지)', how: '성지 상점에서 산다', to: { kind: 'sanctum', race: 'wizard' } });
    for (const [race, list] of Object.entries(RACE_SHOP)) if (list.includes(id)) shops.push({ t: `${SANCTUMS[race].name} 상점`, how: '성지 상점에서 산다 · 그 종족이 아니면 친밀도 「친구」부터', to: { kind: 'sanctum', race } });
    if (shops.length) out.push(['가게', shops]);
    if (g.biome && !out.length) out.push(['그 땅', regionsOf(g.biome).map((b) => ({ t: regionLine([b]), how: '그 지역에서 나온다', to: { region: b.name } }))]);
  }
  const it = ITEMS[id];
  if (it) {
    if (it.treasure) out.push(['성지의 보물', [{ t: `${SANCTUMS[it.treasure]?.name || it.treasure}`, how: '그 성지의 축복을 5단계까지 받으면', to: { kind: 'sanctum', race: it.treasure } }]]);
    else if (it.cls) out.push(['종족 상점', [{ t: `${SANCTUMS[CLASSES[it.cls]?.race]?.name || ''} 상점`, how: '그 종족이 아니면 친밀도 「친구」부터', to: { kind: 'sanctum', race: CLASSES[it.cls]?.race } }]]);
    else if (it.towerWeapon || it.towerGear) out.push(['각인의 탑', [{ t: '각인의 탑 안', how: '몬스터가 드물게 떨군다 · 높은 층일수록 높은 등급이 잘 나온다', to: { kind: 'towerDoor' } }]]);
    else if (it.forged) out.push(['대장간', [{ t: '바람결 마을 대장간 (브론)', how: '「제작」에서 재료로 만든다', to: { kind: 'door', house: 'forge' } }]]);
    else if (it.price > 0) out.push(['대장간', [{ t: '바람결 마을 대장간 (브론)', how: `산다 · ◆ ${it.price}`, to: { kind: 'door', house: 'forge' } }]]);
    if (it.crafted) out.push(['무기 만들기', [{ t: '내 집 · 대장간의 작업대', how: '「무기 만들기」에서 재료와 몬스터 부산물로 만든다', to: { kind: 'door', house: 'forge' } }]]);
  }
  return out;
}

// 찾기: 이름 · 설명 · 나오는 곳에서 (띄어쓰기는 무시: 「붉은꽃」도 「붉은 꽃」을 찾는다)
const norm = (t) => String(t || '').replace(/\s+/g, '').toLowerCase();
export function whereTab(s, q = '') {
  const all = [...Object.keys(GOODS).filter((id) => !id.startsWith('dish:')).map((id) => [id, GOODS[id].name, '물건', GOODS[id].desc]), ...Object.keys(ITEMS).filter((id) => !ITEMS[id].starter && id !== 'rustySword' && id !== 'bareHands').map((id) => [id, ITEMS[id].name, '장비', ITEMS[id].desc])];
  const key = norm(q);
  const score = ([id, n, , d]) => norm(n) === key ? 0 : norm(n).includes(key) ? 1 : norm(d).includes(key) ? 2 : sourcesOf(id).some(([h, l]) => norm(h).includes(key) || l.some((x) => norm(x.t).includes(key))) ? 3 : 9;
  const real = (r) => sourcesOf(r[0]).length > 0; // 게임에서 얻을 수 없는 것(없앤 몬스터의 부산물 등)은 목록에 안 낸다
  const hits = key ? all.map((r) => [r, score(r)]).filter(([r, k]) => k < 9 && real(r)).sort((a, b) => a[1] - b[1]).map(([r]) => r) : all.filter((r) => ((s.bag?.[r[0]] || 0) > 0 || (s.goals || []).includes(r[0])) && real(r)).slice(0, 30);
  const fw = s.followWhere;
  const rows = hits.slice(0, 40).map(([id, n, kind]) => {
    const src = sourcesOf(id);
    const line = (x) => { const on = fw && x.to && JSON.stringify(fw.to) === JSON.stringify(x.to);
      return `<div class="c-meta"><b>${esc(x.t)}</b>${x.how ? ` — ${esc(x.how)}` : ''}${x.to ? ` <button class="sm ${on ? 'ghost' : ''}" data-act="whereFollow" data-to='${esc(JSON.stringify(x.to))}' data-label="${esc(n)}">${on ? '그만 따라가기' : '따라가기'}</button>` : ''}</div>`; };
    return `<div class="card"><div class="c-head"><b>${esc(n)}</b><span class="role">${kind}</span></div>${src.length ? src.map(([h, l]) => `<div class="c-meta muted">${h}</div>${l.map(line).join('')}`).join('') : '<div class="muted">요리 · 제작으로 만든다</div>'}</div>`;
  }).join('');
  return `<section class="panel"><h3>어디서 얻나</h3>
    <div class="soc-make"><input id="whereQ" value="${esc(q)}" placeholder="이름 · 설명으로 찾기 (예: 철, 발톱, 붉은 꽃)" onkeydown="event.stopPropagation(); if (event.key === 'Enter') this.nextElementSibling.click()"><button class="sm" data-act="whereGo">찾기</button></div>
    ${key ? '' : '<p class="muted">찾는 말이 없으면 가방에 든 물건이 보인다.</p>'}
    <div class="cards">${rows || '<p class="muted">찾는 것이 없다.</p>'}</div></section>`;
}
