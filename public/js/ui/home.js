// 집 · 생활 화면: 보관함(가방 ↔ 보관함) · 부엌(요리) · 작업대/대장간(무기 만들기) · 기술 배우기 · 먹기
import { ceremony } from './ceremony.js';
import { rAtkOf } from '../sim/rattack.js';
import { esc, josa } from '../text.js';
import { GOODS, GOOD_CATS, BAG_START, BAG_UPGRADES, bagUsed, bagFits } from '../data/goods.js';
import { FOOD, FOOD_EFFECTS, KIND_NAME, cookPreview, registerDish, parseDish, dishName, dishEffectText, eatInfo, RECIPES } from '../data/cooking.js';
import { WTYPES, WMATS, PART_FX, SYNERGY, craftCost, craftItem } from '../data/crafting.js';
import { ITEMS, WEAPON_SKILLS, WCAT_NAME } from '../data/items.js';
import { costTxt, usesCost, SKILLS, ROLE_COLOR, KIND_NAME as SKILL_KIND, handFit, fitText } from '../data/skills.js';
import { SPIRITS } from '../data/spirits.js';
import { LEARN, TABLET_BIOME_NAME } from '../data/learn.js';
import { RACES } from '../data/races.js';
import { iconURL } from '../render/icons.js';
import { ENGRAVINGS } from '../data/engravings.js';
import { GRADES } from '../data/stats.js';
import { CORE_LV_MAX, coreBag, ensureBag, coreCount, mergeCore, sellCore, coreSellGold, coreName } from '../data/cores.js';
import { openTiers, tierName, tierText } from '../data/coreasc.js';
import { coreSprite } from '../render/renderer.js';

const ico = (key, cls = '') => `<img class="gi ${cls}" src="${iconURL(key)}" alt="">`;
const cap = (s) => s.bagCap || BAG_START;
export const bagLine = (s) => { const u = bagUsed(s.bag || {}), c = cap(s); return `<span class="${u >= c ? 'warn' : ''}">가방 ${u}/${c}칸</span>`; };
const lifeOfSave = (s) => ({ bag: s.bag, cap: cap(s) });
// 물건 설명 (부산물이면 무기에 넣었을 때 붙는 능력까지)
export function goodTitle(id) {
  const g = GOODS[id] || registerDish(id);
  if (!g) return id;
  let t = `${g.name}: ${g.desc || ''}`;
  if (PART_FX[id]) t += '\n무기에 넣으면: ' + craftItem({ type: 'sword', mat: 'iron', parts: [id] }).lines.join(' · ');
  if (FOOD[id]) { const f = FOOD[id]; t += `\n요리 재료: ${KIND_NAME[f.kind]} · 회복 ${f.heal}%${f.eff ? ` · ${FOOD_EFFECTS[f.eff].name} ${'★'.repeat(f.p)}` : ''}`; }
  return t;
}

// ───── 보관함: 가방과 집 보관함 사이에서 옮긴다 (보관함은 칸 제한 없음) ─────
export function storageTab(s) {
  s.chest ||= {};
  const row = (id, n, from) => {
    const g = GOODS[id] || registerDish(id);
    if (!g) return '';
    return `<div class="good mv" title="${esc(goodTitle(id))}">${ico(id)}<b>${n}</b><span>${g.name}</span>
      <div class="mvb"><button class="sm" data-act="${from === 'bag' ? 'store' : 'take'}" data-id="${id}" data-n="1">1</button><button class="sm" data-act="${from === 'bag' ? 'store' : 'take'}" data-id="${id}" data-n="${n}">모두</button></div></div>`;
  };
  const list = (obj, from) => {
    const groups = {};
    for (const [id, n] of Object.entries(obj)) { if (!(n > 0)) continue; const g = GOODS[id] || registerDish(id); if (g) (groups[g.cat] ||= []).push([id, n]); }
    return Object.keys(GOOD_CATS).filter((c) => groups[c]).map((c) => `<h4>${GOOD_CATS[c]}</h4><div class="goods">${groups[c].map(([id, n]) => row(id, n, from)).join('')}</div>`).join('') || '<p class="muted">비어 있다.</p>';
  };
  const quick = Object.entries(GOOD_CATS).filter(([c]) => Object.entries(s.bag || {}).some(([id, n]) => n > 0 && GOODS[id]?.cat === c));
  return `<section class="panel"><h3>보관함 </h3>
      <p class="muted">${bagLine(s)} · 종류마다 한 칸 · 늘리기: 잡화점</p>
      <div class="qbtns">${quick.map(([c, n]) => `<button class="sm ghost" data-act="storeCat" data-id="${c}">${n} 모두 넣기</button>`).join('')}</div></section>
    <div class="cols"><section class="panel"><h3>가방</h3>${list(s.bag || {}, 'bag')}</section>
    <section class="panel"><h3>보관함</h3>${list(s.chest, 'chest')}</section></div>`;
}

// ───── 부엌: 재료 5개까지 → 요리 ─────
export function cookTab(s, ui) {
  s.chest ||= {};
  const pot = ui.pot ||= [];
  const have = (id) => (s.bag?.[id] || 0) + (s.chest?.[id] || 0) - pot.filter((x) => x === id).length;
  const pv = cookPreview(pot);
  const slots = Array.from({ length: 5 }, (_, i) => pot[i]
    ? `<button class="potslot on" data-act="potOut" data-n="${i}" title="${esc(GOODS[pot[i]].name)}">${ico(pot[i])}</button>`
    : '<span class="potslot"></span>').join('');
  let result = '<p class="muted">재료를 넣는다</p>';
  if (pv) {
    const d = { recipe: pv.recipe, eff: pv.eff, lvl: pv.lvl, heal: pv.heal };
    result = `<div class="cookres">${ico(pv.key, 'big')}<div><b>${dishName(d)}${pv.lvl ? ' ' + '★'.repeat(pv.lvl) : ''}</b><br>
      <small>회복: 최대 체력의 ${pv.heal}%${pv.eff ? ` · <span style="color:${FOOD_EFFECTS[pv.eff].color}">${dishEffectText(d)}</span>` : pv.mixed ? ' · <span class="warn">효과가 다른 재료가 섞여 효과는 사라졌다 (회복만)</span>' : ''} · 팔면 ◆ ${pv.price}</small></div>
      <button data-act="cook" ${bagFits(lifeOfSave(s), pv.key) || true ? '' : 'disabled'}>요리하기</button></div>`;
  }
  const ing = Object.keys(FOOD).filter((id) => have(id) > 0 && GOODS[id]);
  const byKind = {};
  for (const id of ing) (byKind[FOOD[id].kind] ||= []).push(id);
  const ingHtml = Object.keys(KIND_NAME).filter((k) => byKind[k]).map((k) => `<h4>${KIND_NAME[k]}</h4><div class="goods">${byKind[k].map((id) => {
    const f = FOOD[id];
    return `<button class="good ing" data-act="potIn" data-id="${id}" title="${esc(goodTitle(id))}" ${pot.length >= 5 ? 'disabled' : ''}>${ico(id)}<b>${have(id)}</b><span>${GOODS[id].name}</span><em>${f.heal}%${f.eff ? ` · <i style="color:${FOOD_EFFECTS[f.eff].color}">${FOOD_EFFECTS[f.eff].name}${'★'.repeat(f.p)}</i>` : ''}</em></button>`;
  }).join('')}</div>`).join('') || '<p class="muted">재료 없음</p>';
  const known = Object.keys(s.dishLog || {}).length;
  const book = RECIPES.filter((r) => r.id !== 'stew').map((r) => s.dishLog?.[r.id] ? `<span class="chip on">${r.name}</span>` : '<span class="chip off">???</span>').join('');
  return `<section class="panel"><h3>부엌 <small>최대 5개</small></h3>
      <div class="pot">${slots}</div>${result}
      </section>
    <section class="panel"><h3>재료</h3>${ingHtml}</section>
    <section class="panel"><h3>요리책 <small>${known}/${RECIPES.length - 1} · 새 요리를 만들 때마다 도감 +1</small></h3><div class="chips">${book}</div></section>`;
}

// ───── 무기 만들기 (집 작업대: 나무 · 돌 · 뼈 / 대장간: 모든 재료) ─────
export function craftTab(s, ui) {
  const forge = true; // 작업대가 모든 재료를 다룬다 (2026-12-05 · 무기 만들기는 작업대에서만)
  const cs = ui.craft ||= { type: 'sword', mat: 'wood', parts: [] };
  const T = WTYPES[cs.type];
  const mats = T.mats.filter((m) => forge || WMATS[m].bench);
  if (!mats.includes(cs.mat)) cs.mat = mats[0];
  const types = Object.entries(WTYPES).map(([id, t]) => `<button class="sm ${cs.type === id ? 'on' : 'ghost'}" data-act="cType" data-id="${id}">${t.name}</button>`).join('');
  const matBtns = mats.map((m) => { const M = WMATS[m]; return `<button class="sm ${cs.mat === m ? 'on' : 'ghost'}" data-act="cMat" data-id="${m}" title="${M.name}: 위력 ×${M.mul}">${ico(M.good)} ${M.name}</button>`; }).join('');
  const ownParts = Object.entries(s.bag || {}).filter(([id, n]) => n > 0 && PART_FX[id]);
  const partBtns = ownParts.map(([id, n]) => { const used = cs.parts.filter((x) => x === id).length; return `<button class="good ing" data-act="cPart" data-id="${id}" title="${esc(goodTitle(id))}" ${n - used <= 0 || cs.parts.length >= 2 ? 'disabled' : ''}>${ico(id)}<b>${n - used}</b><span>${GOODS[id].name}</span></button>`; }).join('') || '<p class="muted">부산물 없음</p>';
  const chosen = [0, 1].map((i) => cs.parts[i] ? `<button class="potslot on" data-act="cPartOut" data-n="${i}" title="${esc(GOODS[cs.parts[i]].name)}">${ico(cs.parts[i])}<small>${esc(GOODS[cs.parts[i]].name)}</small></button>` : '<span class="potslot"></span>').join('');
  const it = craftItem({ type: cs.type, mat: cs.mat, parts: cs.parts }), cost = craftCost(cs.type, cs.mat, cs.parts);
  const ok = s.gold >= cost.gold && Object.entries(cost.mats).every(([id, n]) => (s.bag?.[id] || 0) >= n);
  const w = it.weapon, sk = rAtkOf(it);
  const matsHtml = Object.entries(cost.mats).map(([id, n]) => { const h = s.bag?.[id] || 0; return `<span class="mat ${h >= n ? 'ok' : 'no'}" title="${esc(GOODS[id]?.name || id)}">${ico(id)}<em>${esc(GOODS[id]?.name || id)}</em> ${h}/${n}</span>`; }).join('') + `<span class="mat ${s.gold >= cost.gold ? 'ok' : 'no'}">◆ ${cost.gold}</span>`;
  const crafted = s.items.filter((id) => ITEMS[id]?.crafted);
  const own = crafted.map((id) => { const c = ITEMS[id], eq = s.gear?.weapon === id; return `<div class="trow r3"><span><b${c.rarityColor ? ` style="color:${c.rarityColor}"` : ''}>${c.name}</b><small>${WCAT_NAME[c.cat]} · 속도 ${c.weapon.speed}${c.lines.length ? ' · ' + c.lines.join(' · ') : ''}</small></span>
    <button class="sm" data-act="equipG" data-id="${id}" data-slot="weapon" ${eq ? 'disabled' : ''}>${eq ? '장착 중' : '장착'}</button><button class="sm ghost" data-act="scrap" data-id="${id}" ${eq ? 'disabled' : ''}>버리기</button></div>`; }).join('');
  return `<section class="panel"><h3>작업대 · 무기 만들기</h3>
      <h4>종류</h4><div class="chips">${types}</div><p class="muted">${T.desc} · 스킬 갈래: <b>${WCAT_NAME[T.cat]}</b></p>
      <h4>재료</h4><div class="chips">${matBtns}</div>
      <h4>몬스터 부산물 <small>2개까지 · 그 몬스터를 닮은 능력이 붙는다. 같은 것 둘은 능력이 깊어지고, 서로 다른 둘이 맞물리면 조합 능력</small></h4>
      <div class="pot">${chosen}</div><div class="goods">${partBtns}</div></section>
    <section class="panel"><h3>${esc(it.name)}</h3>
      <p>${w.kind === 'melee' ? '근접' : '원거리'} · ${w.dmg === 'phys' ? '물리' : '마법'} · 속도 ${w.speed}${w.count ? ` · ${w.count}발` : ''}${w.pierce ? ` · 관통 ${w.pierce}` : ''}${w.mana && s.race === 'wizard' ? ` · 한 발에 마력 ${w.mana}` : ''}${sk ? ` · 우클릭: ${sk.name}` : ''}</p>
      <ul class="c-eff">${it.lines.map((l) => `<li>${esc(l)}</li>`).join('') || '<li class="muted">부산물을 넣으면 능력이 붙는다</li>'}</ul>
      <div class="mats">${matsHtml}</div><button data-act="craftW" ${ok ? '' : 'disabled'}>만들기</button></section>
    ${own ? `<section class="panel"><h3>만든 무기</h3><div class="tlist">${own}</div></section>` : ''}
    <section class="panel"><h3>조합 능력</h3><div class="list">${SYNERGY.map((x) => `<div class="li"><b>${x.name}</b> <small>${x.text}</small></div>`).join('')}</div></section>`;
}

// ───── 기술 배우기 (수련장: 무기술 · 서고: 마법) ─────
export function learnTab(s, ui, b) {
  const where = ui.station === 'codex' ? 'library' : 'dojo';
  const ids = Object.keys(LEARN).filter((id) => LEARN[id].where === where && SKILLS[id]);
  const resName = RACES[s.race].res.name;
  const cards = ids.map((id) => {
    const sk = SKILLS[id], L = LEARN[id], known = (s.learned || []).includes(id) || b.available.includes(id);
    const fit = handFit(sk, b).fit, cost = sk.costAll ? `${resName} ${sk.costAll.min}+ 전부` : usesCost(sk) ? `${resName} ${costTxt(sk)}` : sk.gain ? `${resName} +${sk.gain}` : '';
    const btn = known ? '<span class="muted">배움 ✔</span>' : s.level < L.lv ? `<span class="muted">Lv ${L.lv}부터</span>` : `<button class="sm" data-act="learn" data-id="${id}" ${s.gold >= L.gold ? '' : 'disabled'}>배우기 ◆ ${L.gold}</button>`;
    return `<div class="skc ${known ? 'on' : ''}" style="--c:${ROLE_COLOR[sk.role]}"><div class="c-head"><b>${sk.name}</b><span class="role">${SKILL_KIND[sk.kind]}</span></div>
      <div class="muted">재사용 ${sk.cd}초${cost ? ' · ' + cost : ''} · 지금 무기로: <b class="${fit <= 0 ? 'warn' : ''}">${fitText(fit)}</b></div><div class="c-sum">${esc(sk.desc)}</div><div class="c-act">${btn}</div></div>`;
  }).join('');
  const tablets = Object.entries(LEARN).filter(([, L]) => L.where === 'tablet').map(([id, L]) => `<span class="chip ${(s.learned || []).includes(id) ? 'on' : 'off'}">${(s.learned || []).includes(id) ? SKILLS[id].name : '???'} · ${TABLET_BIOME_NAME[L.biome]}</span>`).join('');
  return `<section class="panel"><h3>${where === 'dojo' ? '교관 가르의 무기술' : '사서 에일의 마법'} </h3>
      <p class="muted">${where === 'dojo' ? '"무기를 바꾸면 쓸 수 있는 기술도 바뀐다네. 지팡이로는 제대로 못 베고, 활 없이는 못 쏘지."' : '"마법은 지팡이나 마도서가 있으면 온전히 나오지만, 맨손이면 힘이 덜 실려요."'}</p>
      <div class="skill-row">${cards}</div></section>
    ${where === 'dojo' ? `<section class="panel"><h3>옛 기술 석판 </h3><div class="chips">${tablets}</div></section>` : ''}`;
}


// ───── 버튼 처리 (처리했으면 true) ─────
// 작업대 · 핵 합치기 (2026-12-05): 한 줄 — [올릴 핵] + [재료 핵] → [결과]
// 같은 색 등급 · 같은 단계면 다른 핵끼리도 합친다(왼쪽이 한 단계 위 · 오른쪽은 사라진다) · 하나만 넣으면 금화 · 다음 단계 능력은 보여 주지 않는다
const help = (t) => ` <span class="help" data-tip="${String(t).replace(/"/g, '&quot;')}">?</span>`;
const CORE_URL = new Map();
const coreURL = (gr) => { if (!CORE_URL.has(gr)) { try { CORE_URL.set(gr, coreSprite(gr, 2).toDataURL()); } catch { CORE_URL.set(gr, ''); } } return CORE_URL.get(gr); };
const coreIco = (id, lv, extra = '') => `<span class="fz-core ${extra}"><img src="${coreURL(ENGRAVINGS[id]?.grade || 1)}" alt=""><i class="fz-lv lv${lv}">${'★'.repeat(lv)}</i></span>`;
// 칸에 든 핵(아직 가방에서 빼지 않는다) · 가방 수보다 많이 들었으면 덜어 낸다
export function fuseSlots(hub, s) {
  const line = (hub.fuseLine ||= [null, null]), used = {};
  for (let i = 0; i < 2; i++) {
    const c = line[i]; if (!c) continue;
    const k = c.id + '|' + c.lv;
    if ((used[k] || 0) >= (coreBag(s, c.id)?.[c.lv] || 0)) { line[i] = null; continue; }
    used[k] = (used[k] || 0) + 1;
  }
  return { line, used };
}
export function fuseResult(s, line) {
  const [a, b] = line;
  if (a && b) {
    if (ENGRAVINGS[a.id].grade !== ENGRAVINGS[b.id].grade) return { bad: '색이 다르다' };
    if (a.lv !== b.lv) return { bad: '별이 다르다' };
    if (a.lv >= CORE_LV_MAX) return { bad: '별 다섯' };
    if (a.id !== b.id && coreCount(s, b.id) <= 1) return { bad: '마지막 하나' };
    return { merge: true, id: a.id, lv: a.lv + 1, other: b.id };
  }
  const c = a || b; if (!c) return null;
  if (coreCount(s, c.id) <= 1) return { bad: '마지막 하나' };
  return { sell: true, id: c.id, lv: c.lv, gold: coreSellGold(c.id, c.lv) };
}
export function fuseTab(s, ui) {
  const ids = Object.keys(s.owned || {}).filter((id) => s.owned[id] > 0 && ENGRAVINGS[id]);
  for (const id of ids) ensureBag(s, id);
  const { line, used } = fuseSlots(ui, s), fx = ui.fuseFx && performance.now() - ui.fuseFx.t < 4000 ? ui.fuseFx : null;
  const R = fuseResult(s, line), done = fx && !line[0] && !line[1];
  const slotHtml = (c, side) => c ? `<button class="fz-slot full" data-act="fuseOut" data-n="${side}" title="${esc(ENGRAVINGS[c.id].name)} · ${'★'.repeat(c.lv)}">${coreIco(c.id, c.lv)}</button>` : `<span class="fz-slot"></span>`;
  let res = '<span class="fz-slot res"></span>', go = '';
  if (done) res = `<span class="fz-slot res made">${coreIco(fx.id, fx.lv, 'pop')}</span>`;
  else if (R?.merge) { res = `<span class="fz-slot res ok">${coreIco(R.id, R.lv, 'ghost')}</span>`; go = `<button class="sm primary" data-act="fuseGo">합치기</button>`; }
  else if (R?.sell) { res = `<span class="fz-slot res gold"><b>◆${R.gold}</b></span>`; go = `<button class="sm" data-act="fuseGo">금화로</button>`; }
  else if (R?.bad) res = `<span class="fz-slot res no"><small>${R.bad}</small></span>`;
  const nm = (c) => c ? `${esc(ENGRAVINGS[c.id].name)} ${'★'.repeat(c.lv)}` : '';
  const name = done ? `${esc(ENGRAVINGS[fx.id].name)} ${'★'.repeat(fx.lv)}${fx.tier ? ` · <b class="hi">${esc(fx.tier)}</b>` : ''}` : [nm(line[0]), line[1] && line[1].id !== line[0]?.id ? `<small>재료 ${nm(line[1])}</small>` : ''].filter(Boolean).join(' ');
  const bar = `<div class="fz-line">${slotHtml(line[0], 0)}<span class="fz-op">+</span>${slotHtml(line[1], 1)}<span class="fz-op">→</span>${res}<span class="fz-go">${go}</span><span class="fz-name">${name}</span></div>`;
  // 가방: 핵 · 단계마다 한 칸 · 색 등급 · 단계 순 (왼쪽 칸에 넣은 것과 합칠 수 있는 칸은 밝게)
  const A = line[0], fits = (id, lv) => A && !line[1] && id === A.id && lv === A.lv;
  const cells = [];
  for (const id of ids) { const bag = coreBag(s, id); for (let lv = 1; lv <= CORE_LV_MAX; lv++) { const have = bag[lv] || 0; if (have >= 2 && lv < CORE_LV_MAX) cells.push({ id, lv, have, n: have - (used[id + '|' + lv] || 0) }); } }
  cells.sort((a, b) => ENGRAVINGS[b.id].grade - ENGRAVINGS[a.id].grade || b.lv - a.lv || ENGRAVINGS[a.id].name.localeCompare(ENGRAVINGS[b.id].name));
  const grid = cells.map((c) => {
    const E = ENGRAVINGS[c.id], top = s.coreLv?.[c.id] || 1;
    const tip = `${E.name} · ${coreName(c.id)} · ${'★'.repeat(c.lv)}` + openTiers(c.id, top).map((P) => `\n${P.lv} ${tierName(P)} — ${tierText(P)}`).join('');
    return `<button class="fz-cell ${fits(c.id, c.lv) ? 'pair' : ''}" ${c.n > 0 && (!A || line[1] || fits(c.id, c.lv)) ? '' : 'disabled'} data-act="fuseIn" data-id="${c.id}" data-n="${c.lv}" title="${esc(tip)}">${coreIco(c.id, c.lv)}<span class="fz-n">×${c.n}</span><span class="fz-cn" style="color:${GRADES[E.grade]?.color || '#fff'}">${esc(E.name)}</span></button>`;
  }).join('') || '<p class="muted">합칠 수 있는 핵이 없다 · 같은 핵 · 같은 별 둘</p>';
  return `<section class="panel fz"><h3>핵 승급${help('같은 핵 · 같은 별 둘 → 별 하나 위')}</h3><div class="fz-lines">${bar}</div></section>
    <section class="panel fz"><h3>핵</h3><div class="fz-grid">${grid}</div></section>`;
}
function fuseIn(hub, s, id, lv) {
  const { line, used } = fuseSlots(hub, s);
  if ((coreBag(s, id)?.[lv] || 0) - (used[id + '|' + lv] || 0) <= 0) return;
  const side = !line[0] ? 0 : !line[1] ? 1 : -1;
  if (side < 0) { hub.toast('칸이 가득 찼다'); return; }
  if (side === 1 && (line[0].id !== id || line[0].lv !== lv)) { hub.toast('같은 핵 · 같은 별만 올릴 수 있다'); return; }
  line[side] = { id, lv }; hub.fuseFx = null;
}

export function homeClick(hub, act, t) {
  const s = hub.s, id = t.dataset.id, n = +t.dataset.n || 1;
  s.bag ||= {}; s.chest ||= {};
  const life = lifeOfSave(s);
  switch (act) {
    case 'store': { const k = Math.min(n, s.bag[id] || 0); if (k > 0) { s.bag[id] -= k; s.chest[id] = (s.chest[id] || 0) + k; } return true; }
    case 'take': {
      const k = Math.min(n, s.chest[id] || 0);
      if (k > 0 && !bagFits(life, id)) { hub.toast('가방이 가득 찼다'); return true; }
      if (k > 0) { s.chest[id] -= k; s.bag[id] = (s.bag[id] || 0) + k; }
      return true;
    }
    case 'storeCat': { let c = 0; for (const [gid, k] of Object.entries(s.bag)) if (k > 0 && (GOODS[gid] || registerDish(gid))?.cat === id) { s.chest[gid] = (s.chest[gid] || 0) + k; s.bag[gid] = 0; c += k; } hub.toast(`${c}개를 보관함에 넣었다`); return true; }
    case 'potIn': { const pot = hub.pot ||= []; if (pot.length < 5) pot.push(id); return true; }
    case 'potOut': { hub.pot?.splice(+t.dataset.n, 1); return true; } // 첫 칸(0)을 누르면 둘째가 빠지던 것 (n 은 0 → 1)
    case 'cook': {
      const pot = hub.pot || [], pv = cookPreview(pot);
      if (!pv) return true;
      // 재료는 가방에서 먼저, 모자라면 보관함에서
      for (const gid of pot) { if (s.bag[gid] > 0) s.bag[gid]--; else if (s.chest[gid] > 0) s.chest[gid]--; }
      registerDish(pv.key);
      const toBag = bagFits(life, pv.key);
      if (toBag) s.bag[pv.key] = (s.bag[pv.key] || 0) + 1; else s.chest[pv.key] = (s.chest[pv.key] || 0) + 1;
      const first = !s.dishLog?.[pv.recipe];
      (s.dishLog ||= {})[pv.recipe] = (s.dishLog[pv.recipe] || 0) + 1;
      hub.pot = [];
      hub.onKnack?.('cook');
      hub.toast(`${GOODS[pv.key].name} 완성!${toBag ? '' : ' · 보관함에 넣었다'}${first ? ' · 새 요리 · 도감 +1' : ''}`);
      if (first) hub.onCodex?.();
      return true;
    }
    case 'eat': {
      const w = hub.getWorld?.();
      if (w && w.eat(id)) { const info = eatInfo(id); hub.toast(`${info.name}을(를) 먹었다 · 회복 ${Math.round(info.heal * 100)}%${info.eff ? ` · ${FOOD_EFFECTS[info.eff].name}` : ''}`); }
      else if (s.bag[id] > 0 && eatInfo(id)) { s.bag[id]--; hub.toast('먹었다'); }
      return true;
    }
    case 'spiritMain': if (s.spirits?.owned?.[id]) { s.spirits.main = id; hub.toast(`${SPIRITS[id].name}과(와) 함께한다`); } return true;
    case 'useItem': { // 물약 · 주문서: 귀환 · 이동은 창을 닫고 바로 옮겨 간다
      const w = hub.getWorld?.(), u = GOODS[id]?.use;
      if (!w || !u) return true;
      if (w.useItem(id)) { if (u.kind === 'return' || u.kind === 'teleport') hub.onClose(); else hub.toast(`${GOODS[id].name}${u.kind === 'potion' || u.kind === 'float' ? '을(를) 마신다' : u.kind === 'mercRevive' ? '을(를) 켰다' : '을(를) 읽었다'}`); }
      else hub.toast(w.player.potionCd > 0 && u.kind === 'potion' ? `아직 마실 수 없다 (${Math.ceil(w.player.potionCd)}초)` : u.kind === 'float' && w.useWhy || '지금은 쓸 수 없다');
      return true;
    }
    case 'quick': s.quickFood = s.quickFood === id ? null : id; hub.toast(s.quickFood ? `${GOODS[id].name} → 빠른 칸 (H로 먹기)` : '빠른 칸을 비웠다'); return true;
    case 'bagUp': {
      const cur = cap(s), nx = BAG_UPGRADES.find(([c]) => c > cur);
      if (nx && s.gold >= nx[1]) { s.gold -= nx[1]; s.bagCap = nx[0]; hub.toast(`가방이 ${nx[0]}칸으로 늘었다!`); }
      return true;
    }
    case 'fuseIn': fuseIn(hub, s, id, n); return true;
    case 'fuseOut': { const { line } = fuseSlots(hub, s); line[+t.dataset.n] = null; return true; } // data-n 0 이 1 로 바뀌지 않게
    case 'fuseGo': {
      const { line } = fuseSlots(hub, s), R = fuseResult(s, line); if (!R) return true;
      if (R.merge) {
        const sl = t.closest('.fz-line')?.querySelectorAll('.fz-slot') || []; // 다시 그리기 전에 칸 자리를 잡아 둔다
        const r = mergeCore(s, R.id, R.lv - 1, R.other); if (!r) return true;
        const E = ENGRAVINGS[R.id], P = r.top === r.lv && r.lv >= 2 ? openTiers(R.id, r.lv).find((x) => x.lv === r.lv) : null;
        line[0] = line[1] = null;
        hub.fuseFx = { id: R.id, lv: r.lv, tier: P ? tierName(P) : '', t: performance.now() };
        ceremony('fuse', t, { grade: E.grade || 1, lv: r.lv, pitch: 1 + (E.grade || 1) * 0.06, a: sl[0], b: sl[1], to: sl[2] });
        hub.toast(P ? `「${E.name}」 ${'★'.repeat(r.lv)} · ${tierName(P)}` : `핵이 ${'★'.repeat(r.lv)}이 되었다`);
      } else if (R.sell) { const g = sellCore(s, R.id, R.lv); line[0] = line[1] = null; if (g) { hub.toast(`금화 ${g}`); ceremony('obtain', t, { grade: 0 }); } }
      return true;
    }
    case 'cType': hub.craft = { ...(hub.craft || {}), type: id, parts: hub.craft?.parts || [] }; return true;
    case 'cMat': hub.craft.mat = id; return true;
    case 'cPart': { const c = hub.craft; if (c.parts.length < 2) c.parts.push(id); return true; }
    case 'cPartOut': hub.craft.parts.splice(+t.dataset.n, 1); return true; // 첫 칸(0) 그대로
    case 'craftW': {
      const c = hub.craft, cost = craftCost(c.type, c.mat, c.parts);
      if (!(s.gold >= cost.gold && Object.entries(cost.mats).every(([gid, k]) => (s.bag[gid] || 0) >= k))) return true;
      s.gold -= cost.gold; for (const [gid, k] of Object.entries(cost.mats)) s.bag[gid] -= k;
      s.crafted ||= {}; s.craftSeq = (s.craftSeq || 0) + 1;
      const wid = `cw${s.craftSeq}`;
      s.crafted[wid] = { type: c.type, mat: c.mat, parts: [...c.parts] };
      ITEMS[wid] = craftItem(s.crafted[wid]);
      s.items.push(wid);
      hub.craft.parts = [];
      hub.toast(`${josa(ITEMS[wid].name, '을', '를')} 만들었다! 아래 '만든 무기'에서 장착한다`);
      return true;
    }
    case 'scrap': {
      if (!ITEMS[id]?.crafted || s.gear?.weapon === id) return true;
      const rec = s.crafted?.[id]; s.items = s.items.filter((x) => x !== id); delete s.crafted[id];
      if (rec) { const g = WMATS[rec.mat].good; s.bag[g] = (s.bag[g] || 0) + 1; }
      hub.toast('무기를 녹여 재료 1개를 돌려받았다');
      return true;
    }
    case 'learn': {
      const L = LEARN[id];
      if (!L || (s.learned || []).includes(id) || s.gold < L.gold || s.level < (L.lv || 1)) return true;
      s.gold -= L.gold; (s.learned ||= []).push(id);
      hub.toast(`「${SKILLS[id].name}」을(를) 배웠다! 캐릭터 창에서 장착한다`);
      return true;
    }
  }
  return false;
}

// 가방 칸의 '먹기' · '빠른 칸' 버튼
export function foodButtons(s, id) {
  const u = GOODS[id]?.use;
  if (u) return `<div class="mvb"><button class="sm" data-act="useItem" data-id="${id}">${u.kind === 'potion' || u.kind === 'float' ? '마시기' : u.kind === 'mercRevive' ? '쓰기' : '읽기'}</button></div>`; // 물약 · 주문서
  if (!eatInfo(id)) return '';
  return `<div class="mvb"><button class="sm" data-act="eat" data-id="${id}">먹기</button>${parseDish(id) ? `<button class="sm ${s.quickFood === id ? 'on' : 'ghost'}" data-act="quick" data-id="${id}">H</button>` : ''}</div>`;
}
// 잡화점: 가방 늘리기
export function bagUpgradeHtml(s) {
  const cur = cap(s), nx = BAG_UPGRADES.find(([c]) => c > cur);
  return `<section class="panel"><h3>가방 늘리기 <small>지금 ${cur}칸 · ${bagUsed(s.bag || {})}칸 사용 중</small></h3>
    ${nx ? `<div class="trow r3"><span><b>${cur}칸 → ${nx[0]}칸</b><small>"튼튼한 가죽으로 덧대 드리죠."</small></span><span class="price">◆ ${nx[1]}</span><button class="sm" data-act="bagUp" ${s.gold >= nx[1] ? '' : 'disabled'}>늘리기</button></div>` : '<p class="muted">더 늘릴 수 없다 (최대).</p>'}</section>`;
}
