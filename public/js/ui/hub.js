// 마을 화면 (DOM). 캐릭터 / 공명 제단 / 상점 / 사냥터 / 도감
import { R_ATK, rFam, rAtkOf, lAtkOf } from '../sim/rattack.js';
import { esc } from '../text.js';
import { KNACKS } from '../data/knacks.js';
import { BASE_STATS, STAT_INFO, SPECIAL_INFO, GRADES, TIERS } from '../data/stats.js';
import { RACES } from '../data/races.js';
import { WORLD_HISTORY } from '../data/lore.js';
import { SANCTUMS as SANCT_ALL } from '../data/sanctums.js';
import { codexPoints, levelFor, codexTotals, monsterStage, STAGE_KILLS, STAGE_MAX, zonePlaces, placeKey, PLACE_ZONES } from '../data/codex.js';
import { JOURNALS, PEOPLE, STORY_ITEMS, SERIN_ON } from '../data/story.js';
import { ENGRAVINGS, TAGS, REACTIONS } from '../data/engravings.js';
import { HIDDEN, hiddenEngId, hiddenEcho } from '../data/hidden.js';
import { engravingWeapons, CATS as ENG_CATS } from '../data/engweapons.js';
import { monsterWhere, whereText, towerOnly, echoSources } from '../data/where.js';
import { ITEMS, STYLES, WEAPON_SKILLS, weaponHands, WCAT_NAME, weaponCat, gearKind, swordKind, addItem, baseId } from '../data/items.js';
import { MONSTERS, ECHOES, ZONES, TOWER_ZONES, ALL_ZONES } from '../data/monsters.js';
import { WORLD_ZONE, ENTRANCES } from '../data/maps/overworld.js';
import { LABY_ZONE, PALACE_ZONE } from '../data/maps/interiors.js';
import { computeBuild, encodeLoadout, decodeLoadout, SLOTS, SLOT_KEYS, fitEngravings, twoHandBonus, weaponFamily, FAMILY_NAME } from '../sim/build.js';
import { condText, evalCond } from '../sim/conditions.js';
import { TALKERS, TALKER_IDS, jobState, jobOffer, jobProgress, jobGoal, jobWhere } from '../data/talk.js';
import { toLoadout, writeSave, grantClassEngravings, raceSkills, classEngravingFor } from '../save.js';
import { sfx } from '../audio.js';
import { iconURL } from '../render/icons.js';
import { sprite } from '../render/assets.js';
import { weaponArt } from '../data/art.js';
// 장비 칸 그림: 무기는 게임 속 무기 그림 그대로, 나머지는 도트 아이콘
export const lvStars = (lv) => `<b class="lvstar">${'★'.repeat(lv)}${'☆'.repeat(Math.max(0, 5 - lv))}</b>`; // 핵 단계는 별로 (2026-12-18 사용자)
const gearIcoCache = new Map(), gearIcoSize = new Map();
function gearIco(id) {
  const it = ITEMS[id]; if (!it) return '';
  let url = gearIcoCache.get(id);
  if (!url) {
    if (it.weapon) {
      const trim = (im) => { // 빈 여백을 잘라 낸 그림 (아이콘이 작아지지 않게)
        const d = im.getContext ? im.getContext('2d').getImageData(0, 0, im.width, im.height).data : null; if (!d) return im;
        let x0 = im.width, y0 = im.height, x1 = -1, y1 = -1;
        for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return im; const t = document.createElement('canvas'); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1; t.getContext('2d').drawImage(im, -x0, -y0); return t; };
      const wa = weaponArt(id, ITEMS), raw = sprite(wa.whip ? 'cw_whip_icon' : wa.s, wa.tint || ''), img = raw && trim(raw);
      if (img) { // 가늘고 긴 무기는 비스듬히 눕혀 (RPG 아이콘처럼 칸을 채운다) · 1배로 돌린 뒤 정수 배율로 키운다
        const long = img.height > img.width * 1.8, D = long ? Math.ceil((img.width + img.height) / Math.SQRT2) + 2 : Math.max(img.width, img.height);
        const r = document.createElement('canvas'); r.width = r.height = D; const rg = r.getContext('2d'); rg.imageSmoothingEnabled = false;
        rg.translate(D / 2, D / 2); if (long) rg.rotate(Math.PI / 4); rg.drawImage(img, -Math.round(img.width / 2), -Math.round(img.height / 2));
        url = r.toDataURL(); gearIcoSize.set(id, D); } // 도트 그대로: 화면에서 정수 배율로 (gear-ico 크기)
    } else url = iconURL('gear:' + (it.slot === 'armor' ? 'helm' : it.slot === 'off' ? (it.offCurse ? 'doll' : it.off?.shield ? 'shieldIco' : 'mirror') : 'ring'));
    if (!url) return '';
    gearIcoCache.set(id, url);
  }
  const D = gearIcoSize.get(id); // 무기 그림: 도트 한 칸 = 화면 2칸 (칸보다 크면 1칸)
  return `<img class="gear-ico" src="${url}" alt=""${D ? ` style="--px:${D}px"` : ''}>`;
}
import { costTxt, usesCost, gradeCost, engravingSkillFor, KIND_NAME, SKILLS, ROLE_COLOR, ENGRAVING_SKILLS, CLASSES, RACE_CLASSES, CLASS_TAGS } from '../data/skills.js';
import { getAutoAim, setAutoAim } from '../settings.js';
import { skillScale, weaponStat, SKILL_PERKS, WEAPON_PERKS, CLASS_STATS } from '../data/statscale.js';
import { bagTab, tradeTab, forgeTab, lifeClick, fishCodex, artifactCodex } from './life.js';
import { whereTab } from './where.js';
import { mountGearPreview } from './gearpreview.js';
import { storageTab, cookTab, craftTab, fuseTab, learnTab, homeClick } from './home.js';

import { markLinks, PASSIVE_LINK_TEXT } from '../data/passives.js';
import { openTiers, tierName, tierText } from '../data/coreasc.js';
import { coreSprite } from '../render/renderer.js';
import { MONSTER_CORES, coreOwner, CORE_FROM, CORE_LV_MAX, CORE_LV_K, coreMul, coreName, isRaceCore } from '../data/cores.js';
const $ = (sel, root = document) => root.querySelector(sel);
// 제단 목록에는 가진 핵만 나온다 (2026-12-03 핵: 몬스터가 떨군 핵을 주워야 그 각인이 생긴다)
export function engKnown(id, s) {
  const e = ENGRAVINGS[id]; if (!e) return false;
  return (s.owned?.[id] || 0) > 0 || !!s.engUnlocked?.[id] || Object.values(s.slots || {}).includes(id);
}
// 핵 한 줄: 이름 · 단계 · 어디서 떨어지나
export function coreLine(id, s) {
  const lv = s.coreLv?.[id] || 1, m = CORE_FROM[id], mk = m && (s.codex?.kills?.[m] || 0) > 0;
  const src = isRaceCore(id) ? '여정 · 종족 성지 일일 의뢰' : ENGRAVINGS[id]?.hidden ? '숨은 조건' : m && MONSTERS[m] ? `${mk ? MONSTERS[m].name : '???'}${mk ? ` · ${whereText(m, 2)}` : ''}` : '';
  return { lv, src, bonus: Math.round((coreMul(lv) - 1) * 100) };
}

// 이 각인과 같은 스킬을 주는 각인이 끼워진 스킬 칸 (없으면 null) · skip: 견주지 않을 칸
function sameSkillSlot(s, id, skip = []) {
  const sk = engravingSkillFor(id, s.race); if (!sk) return null;
  return SLOTS.slice(0, 4).find((k) => !skip.includes(k) && s.slots[k] && s.slots[k] !== id && engravingSkillFor(s.slots[k], s.race) === sk) || null;
}
// 핵 그림 (등급 색) · 목록 줄 앞에 (2026-12-16 사용자)
const CORE_URLS = new Map();
const coreUrl = (gr) => { if (!CORE_URLS.has(gr)) { try { CORE_URLS.set(gr, coreSprite(gr, 2).toDataURL()); } catch { CORE_URLS.set(gr, ''); } } return CORE_URLS.get(gr); };

export class Hub {
  constructor(root, getSave, onStartRun, onReset, onClose) {
    this.root = root; this.getSave = getSave; this.onStartRun = onStartRun; this.onReset = onReset; this.onClose = onClose;
    this.tab = 'char';
    try { this.tab = localStorage.getItem('et-tab') || 'char'; } catch { /* 무시 */ }
    this.toastT = null;
    root.addEventListener('click', (e) => this.onClick(e));
    root.addEventListener('input', (e) => { if (e.target.id === 'engSearch') { this.altarQ = e.target.value; this.applyEngSearch(); } }); // 각인 찾기
    root.addEventListener('toggle', (e) => { if (e.target.classList?.contains('more-filters')) this.altarMore = e.target.open; }, true);
    root.addEventListener('change', (e) => { if (e.target.dataset?.act === 'autoAim') { setAutoAim(e.target.checked); this.toast(e.target.checked ? '자동 조준 켜짐' : '자동 조준 꺼짐'); } }); // autoAimChange
  }

  get s() { return this.getSave(); }
  save() { const out = fitEngravings(this.s, toLoadout); if (out.length) this.toast(`부하 한도를 넘어 뺐다: ${out.join(' · ')}`); writeSave(this.s); } // 예전 저장이 넘치면 부하가 넘치면 뒤 칸부터 뺀다

  toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.remove('show'), 1800);
  }

  render() {
    const s = this.s, b = computeBuild(toLoadout(s));
    this.b = b;
    // 그 집(시설)에서 연 창이면 그 시설의 탭 + 언제나 쓸 수 있는 탭(캐릭터 · 가방 · 도감)만 보인다
    const tabs = [['char', '캐릭터'], ['skills', '스킬'], ['gear', '장비'], ['where', '어디서 얻나'], ['altar', '공명 제단'], ['shop', '대장간'], ['forge', '제작'], ['fuse', '핵 승급'], ['trade', '잡화점'], ['learn', '기술 배우기'], ['cook', '부엌'], ['storage', '보관함'], ['quest', '의뢰'], ['hunt', '관문 정보'], ['bag', '가방'], ['codex', '도감']]
      .filter(([k]) => !this.allowed || this.allowed.includes(k));
    if (!tabs.some(([k]) => k === this.tab)) this.tab = tabs[0][0];
    // 왼쪽 세로 탭 (묶음별): 나 · 세계 · 시설 — 시설 탭은 그 시설에서 열었을 때만 보인다
    const GROUPS = [['나', ['char', 'skills', 'gear', 'bag', 'altar']], ['세계', ['codex', 'quest', 'where', 'hunt']], ['시설', ['shop', 'forge', 'fuse', 'trade', 'learn', 'cook', 'storage']]];
    const tabName = Object.fromEntries(tabs);
    const dot = (k) => `${k === 'char' && s.points ? ` <b class="dot" title="나눌 스탯 포인트 ${s.points}점">${s.points}</b>` : ''}${k === 'quest' && TALKER_IDS.some((id) => jobState(s, id) === 'ready') ? ' <b class="dot" title="다 한 일거리가 있다">!</b>' : ''}`;
    const rail = GROUPS.map(([gname, ks]) => { const list = ks.filter((k) => tabName[k]); return list.length ? `<div class="rail-g"><div class="rail-h">${gname}</div>${list.map((k) => `<button data-tab="${k}" class="${this.tab === k ? 'on' : ''}">${tabName[k]}${dot(k)}</button>`).join('')}</div>` : ''; }).join('');
    this.root.innerHTML = `
      <header class="hub-top">
        <div class="title" translate="no">ARCHE</div>
        <div class="who">${RACES[s.race].name} · Lv ${s.level} ${(() => { const lv = levelFor(codexPoints(s)); return `<span class="xp" title="도감 점수 ${lv.into}/${lv.need}: 다음 레벨까지"><i style="width:${(lv.into / lv.need) * 100}%"></i></span>`; })()} <span class="gold">◆ ${s.gold} 골드</span></div>
        <h2 class="hub-now">${tabName[this.tab] || ''}</h2>
        <button class="close icon" data-act="close" data-guide="hub-close" title="닫기 (Esc)">✕</button>
      </header>
      <div class="hub-wrap"><nav class="rail" data-guide="hub-tabs">${rail}</nav>
      <main class="hub-body">${this['tab_' + this.tab](s, b)}</main></div>
      <div id="toast"></div>`;
    if (this.tab === 'gear' || this.tab === 'shop') mountGearPreview(this.root, this.renderer, s);
    if (this.tab === 'altar') { this.applyEngSearch(); const fd = this.root.querySelector('details.alt-skills'); if (fd) fd.ontoggle = () => (this.altarSkills = fd.open); }
  }

  tab_bag(s) { return bagTab(s); }
  tab_where(s) { return whereTab(s, this.whereQ || ''); }
  tab_storage(s) { return storageTab(s); }
  tab_cook(s) { return cookTab(s, this); }
  tab_craft(s) { return craftTab(s, this); }
  tab_fuse(s) { return fuseTab(s, this); }
  tab_learn(s, b) { return learnTab(s, this, b); }
  tab_skills(s, b) { return this.skillPanel(s, b); } // 스킬 (K): 제단에 가지 않아도 Q · E · R · F 를 본다
  tab_trade(s) { return tradeTab(s); }
  tab_forge(s) { return forgeTab(s); }

  // ───── 캐릭터 ─────
  tab_char(s, b) {
    const race = RACES[s.race], d = b.derived;
    // 이 클래스 · 무기에 좋은 스탯: 스킬과 평타가 따라가는 스탯
    const rec = {}, cs = CLASS_STATS[b.cls] || [], ws = weaponStat(b.weaponItem);
    if (cs[0]) rec[cs[0]] = '공격 스킬이 이 스탯에 비례해 세진다 (40: 피해 +15% · 70: 재사용 -20%)';
    if (cs[1]) rec[cs[1]] = (rec[cs[1]] ? rec[cs[1]] + ' · ' : '') + '방어 · 준비 · 제어 스킬이 따라가는 스탯';
    rec[ws] = (rec[ws] ? rec[ws] + ' · ' : '') + '지금 무기의 평타 · 무기 기술이 따라가는 스탯 (50: 피해 +15% · 80: 공격 속도 +10%)';
    const statTip = (k, v) => {
      const o = b.statSrc?.[k]; if (!o) return '';
      const other = v - o.base - o.grow - o.alloc - o.race - o.sanct;
      return [`기본 ${o.base}`, o.grow && `레벨 성장 +${o.grow}`, o.alloc && `찍은 포인트 +${o.alloc}`, o.race && `종족 보정 ×${o.mult} (${o.race > 0 ? '+' : ''}${o.race})`, o.sanct && `성지 +${o.sanct}`, other && `장비 · 각인 · 기타 ${other > 0 ? '+' : ''}${other}`].filter(Boolean).join('\n');
    };
    const statRow = (k) => {
      const v = b.stats[k], alloc = s.alloc[k] || 0;
      const next = (b.awakenings.filter((a) => a.stat === k && !a.on)[0]);
      const tier = TIERS.findIndex(([cap]) => v <= cap);
      return `<div class="stat-row">
        <span class="sn" title="${esc(STAT_INFO[k].desc)}">${STAT_INFO[k].name}${rec[k] ? ` <b class="rec" title="${rec[k]}">추천</b>` : ''}</span>
        <span class="sv tier${tier}" title="${esc(statTip(k, v))}">${v}</span>
        <span class="bar"><i style="width:${Math.min(100, v / 3)}%"></i>${[30, 50, 70, 90].map((t) => `<em style="left:${t / 3}%"></em>`).join('')}</span>
        <span class="next">${next ? `${next.at}: ${next.name}` : '<b>모든 각성</b>'}</span>
        <button class="sm" data-act="unalloc" data-k="${k}" ${alloc ? '' : 'disabled'}>−</button>
        <button class="sm" data-act="alloc" data-k="${k}" ${s.points ? '' : 'disabled'}>+</button>
      </div>`;
    };
    const specials = Object.entries(SPECIAL_INFO).filter(([k]) => b.stats[k]).map(([k, i]) => `<span class="chip"${i.desc ? ` title="${i.desc}"` : ''}>${i.name} ${b.stats[k]}${i.unit}</span>`).join('') || '<span class="muted">없음</span>';
    const pct = (v) => Math.round(v * 100) + '%';
    const awOn = b.awakenings.filter((a) => a.on);
    return `<div class="cols">
      <section class="panel">
        <h3>${race.name} <small>${race.passive}</small></h3>
        <p class="muted">${race.desc}</p>
        <div class="points" data-guide="char-points">남은 포인트 <b>${s.points}</b>
          <button class="sm ghost" data-act="respec">초기화</button></div>
        
        <div data-guide="char-stats">${BASE_STATS.map(statRow).join('')}</div>
        <h4>특수 스탯</h4><div class="chips">${specials}</div>
        <h4>숙련</h4>
        <div class="chips">${Object.keys(s.knack?.got || {}).filter((id) => KNACKS[id]).map((id) => KNACKS[id].kind === 'life' ? `<span class="chip" title="${esc(KNACKS[id].desc)}">${KNACKS[id].name}</span>` : `<span class="chip" title="${esc(KNACKS[id].hint)}">${SKILLS[KNACKS[id].skill]?.name || id}</span>`).join('') || '<span class="muted">아직 없음</span>'}</div>
      </section>
      <section class="panel">
        <h3>전투 수치</h3>
        <div class="derived">
          <div>최대 HP <b>${d.maxHp}</b></div><div>무기 <b>${ITEMS[b.weaponId].name}</b></div>
          <div>물리 공격력 <b>${Math.round(d.physAtk)}</b></div><div>마법 공격력 <b>${Math.round(d.magAtk)}</b></div>
          <div>공격 속도 <b>×${d.atkSpeed.toFixed(2)}</b></div><div>이동 속도 <b>${Math.round(d.moveSpeed)}</b></div>
          <div>치명타 <b>${pct(d.crit)}</b> · ×${d.critDmg.toFixed(2)}</div><div>회피 <b>${pct(d.dodge)}</b></div>
          <div>물리 피해 감소 <b>${pct(d.physDR)}</b></div><div>마법 피해 감소 <b>${pct(d.magDR)}</b></div>
          <div>상태이상 저항 <b>${pct(d.statusRes)}</b></div><div>캐스팅 시간 감소 <b>${pct(1 - d.castMul)}</b></div>
          <div>모든 피해 <b>×${d.dmgMul.toFixed(2)}</b></div><div>받는 피해 <b>×${d.dmgTakenMul.toFixed(2)}</b></div>
        </div>
        <div class="load ${b.overload ? 'over' : ''}">각인 부하 <b>${b.load} / ${d.loadCap}</b><span class="bar"><i style="width:${Math.min(100, (b.load / d.loadCap) * 100)}%"></i></span></div>
        ${b.extreme ? '<div class="badge extreme">극한 상태: 주력 스탯 +20%</div>' : ''}
        <h4>발동 중인 각성 (${awOn.length})</h4>
        <div class="list">${awOn.map((a) => `<div class="li on"><b>${STAT_INFO[a.stat].name} ${a.at}</b> ${a.name}: ${a.desc}</div>`).join('') || '<div class="muted">없음</div>'}</div>
        <h4>태그 시너지</h4>
        <div class="list">${b.synergies.map((x) => `<div class="li ${x.on ? 'on' : 'off'}"><span class="tag" style="--c:${TAGS[x.tag].color}">${TAGS[x.tag].name} ${x.n}/${x.need}</span> ${x.text}</div>`).join('') || '<div class="muted">없음</div>'}</div>
        <h4>조건 효과</h4>
        <div class="list">${b.notes.map((n) => `<div class="li ${n.kind}">${esc(n.text)}</div>`).join('') || '<div class="muted">없음</div>'}</div>
        <details class="code-wrap"><summary>빌드 코드</summary>
        <div class="code-row"><input id="buildCode" value="${encodeLoadout(toLoadout(s))}" readonly><button class="sm" data-act="copyCode">복사</button></div>
        <div class="code-row"><input id="peekCode" placeholder="다른 빌드 코드 붙여 넣기"><button class="sm" data-act="peek">보기</button></div>
        <div id="peekOut"></div></details>
      </section>
    </div>`;
  }

  // ───── 공명 제단 ─────
  tab_altar(s, b) {
    const slots = SLOTS;
    const slotHtml = slots.map((sl) => {
      const id = s.slots[sl], e = id && ENGRAVINGS[id];
      const i = SLOTS.indexOf(sl), passive = i === 4, sk = e && !passive && SKILLS[engravingSkillFor(id, s.race)];
      const mv = e ? `${i > 0 ? `<button class="sm ghost" data-act="moveE" data-slot="${sl}" data-id="-1" title="앞 칸과 바꾸기">◀</button>` : ''}${i < 4 ? `<button class="sm ghost" data-act="moveE" data-slot="${sl}" data-id="1" title="뒤 칸과 바꾸기">▶</button>` : ''}` : '';
      return `<div class="slot ${e ? 'filled' : ''} ${passive ? 'passive' : ''}" ${e ? `style="--g:${GRADES[e.grade].color}"` : ''}>
        <div class="sl-name"><b class="sl-key">${passive ? '' : SLOT_KEYS[i]}</b> ${passive ? '패시브' : ''}</div>
        ${e ? `<div class="sl-e">${e.name}</div><div class="sl-meta">부하 ${e.load}${sk ? ` · 스킬 「${sk.name}」` : e.passiveOnly ? ' · 패시브 각인' : passive ? ' · 스킬 없음' : ''}</div><div>${mv}<button class="sm ghost" data-act="unequipE" data-slot="${sl}">빼기</button></div>` : '<div class="muted">비어 있음</div>'}
      </div>`;
    }).join('');

    const ownedIds = Object.keys(s.owned || {}).filter((id) => s.owned[id] > 0 && ENGRAVINGS[id]);
    const lvSum = ownedIds.reduce((a, id) => a + ((s.coreLv?.[id] || 1) - 1), 0);
    const echoInv = `<span class="muted">가진 핵 <b>${ownedIds.length}</b> · 강화 ${lvSum}단계${help(`몬스터가 드물게 떨군다 (보통 3% · 정예 10% · 보스 25%). 같은 핵은 낱개로 쌓인다. 작업대에서 같은 색 · 같은 단계 핵 둘을 합치면 한 단계 오른다 (최대 ${CORE_LV_MAX}).`)}</span>`;

    const zonesOf = (id) => [...new Set(Object.keys(ENGRAVINGS[id].recipe).map(zoneOfEcho))];
    // 그 계열의 잔향을 주는 몬스터가 사는 바깥 세계의 던전들
    const placesOf = (zid) => { const ps = Object.values(ENTRANCES).filter((en) => en.theme === zid).map((en) => en.name); return ps.length ? ps.slice(0, 3).join(' · ') + (ps.length > 3 ? ' 등' : '') : '바깥 세계'; };
    // 거르기: 기본은 지금 클래스에 맞는 각인. 같은 종족의 다른 클래스 · 전체 · 찜 · 새길 수 있음도 고를 수 있다
    let filter = this.altarFilter || 'mine';
    if (filter.startsWith('cls:') && !CLASS_TAGS[filter.slice(4)]) filter = `cls:${b.cls}`;
    const fcls = filter.startsWith('cls:') ? filter.slice(4) : null, ftags = fcls ? CLASS_TAGS[fcls] : null;
    const pass = (id) => {
      const e = ENGRAVINGS[id];
      if (filter === 'all') return true;
      if (filter === 'goal') return (s.goals || []).includes(id);
      if (filter === 'mine') return (s.owned[id] || 0) > 0 || Object.values(s.slots || {}).includes(id) || (s.climb?.run?.eng || []).some((x) => x.id === id); // 내가 얻은 각인 (보유 · 장착 · 지금 등반에서 새긴 것)
      if (filter === 'ready') return (s.coreLv?.[id] || 1) < CORE_LV_MAX;
      return !!ftags && e.tags.some((t) => ftags.includes(t));
    };
    const clsBtns = RACE_CLASSES(s.race).filter((c) => CLASS_TAGS[c]).sort((a2, c2) => (c2 === b.cls) - (a2 === b.cls)).map((c) => [`cls:${c}`, c === b.cls ? `내 갈래 · ${CLASSES[c].name}` : CLASSES[c].name]);
    const filterBar = `<div class="filters">${[...clsBtns, ['all', '전체'], ['mine', `내 각인 ${Object.values(s.owned || {}).filter((n) => n > 0).length}`], ['ready', '더 강해질 수 있음']]
      .map(([k, n]) => `<button class="sm ${filter === k ? 'on' : ''}" data-act="filter" data-id="${k}">${n}</button>`).join('')}</div>
      ${ftags ? `<p class="muted">${CLASSES[fcls].name}에게 잘 맞는 각인 · 핵심 태그 ${ftags.map((t) => `<span class="tag" style="--c:${TAGS[t].color}">${TAGS[t].name}</span>`).join(' ')}</p>` : ''}`;
    const goalHtml = this.goalPanel(s);
    // 정리: 몬스터별(기본) · 태그별 · 등급으로 거르기 (부위는 없다: 어느 각인이든 어느 칸에)
    const view = this.altarView === 'tag' ? 'tag' : 'mon', grade = this.altarGrade || 0;
    const wf = this.altarWeapon || 'all'; // 무기 종류로 찾기: 한 각인이 여러 무기에 들어간다 (그 무기로 스킬을 80% 이상 힘으로 쓸 때)
    const passAll = (id) => !ENGRAVINGS[id].hidden && engKnown(id, s) && pass(id) && (!grade || ENGRAVINGS[id].grade === grade) && (wf === 'all' || (engravingWeapons(id).length < 14 && engravingWeapons(id).includes(wf === 'mine' ? b.wcat : wf))); // 무기로 찾을 때 모든 무기에 맞는 핵(공통)은 빼고 그 무기 것만 (2026-12-16 사용자)
    // 두 단 (PoE 2처럼): 왼쪽은 한 줄짜리 목록, 오른쪽은 고른 각인의 자세한 카드
    const row = (id) => this.engravingRow(id, s);
    const block = (title, sub, ids) => ids.length ? `<h4>${title} <small>${sub ? sub + ' · ' : ''}${ids.length}종</small></h4><div class="cards eng-rows">${ids.map(row).join('')}</div>` : '';
    const byGrade = (ids) => ids.sort((x, y) => ENGRAVINGS[x].grade - ENGRAVINGS[y].grade);
    let groups = '';
    // 숨은 각인: 얻은(증표를 가진 · 새긴) 것만 보이고 나머지는 보이지 않는다 (2026-11-25 · data/hidden.js)
    {
      const got = HIDDEN.filter((h) => (s.owned[hiddenEngId(h.id)] || 0) > 0 && passAll(hiddenEngId(h.id)));
      if (got.length) groups += `<h4>숨은 각인 <small>${got.length}</small></h4><div class="cards eng-rows">${got.map((h) => row(hiddenEngId(h.id))).join('')}</div>`;
    }
    if (view === 'mon') {
      // 몬스터 각인: 그 몬스터가 사는 지역 → 몬스터 순 / 문양 각인: 계열 잔향 지역
      // 몬스터 각인: 그 몬스터를 처음 만나는 곳으로 묶는다 (바깥 지역 · 던전 · 각인의 탑 · 레이드)
      const homeOf = (mid) => { const L = monsterWhere(mid); const f = L.find((x) => x.kind === 'field') || L.find((x) => x.kind === 'dungeon') || L.find((x) => x.kind === 'tower') || L.find((x) => x.kind === 'raid'); return f || { kind: 'etc', name: '그 밖의 곳' }; };
      const KORD = { field: 0, dungeon: 1, tower: 2, raid: 3, etc: 4 };
      const monIds = Object.keys(ENGRAVINGS).filter((id) => CORE_FROM[id] && passAll(id));
      const homes = {}; for (const id of monIds) { const h = homeOf(CORE_FROM[id]), key = h.kind === 'tower' ? '각인의 탑 (탑 전용)' : h.kind === 'field' ? `${h.name} (Lv ${h.lv[0]}~${h.lv[1]})` : h.name; (homes[key] ||= { k: KORD[h.kind], lv: h.lv?.[0] || 0, ids: [] }).ids.push(id); }
      groups += Object.entries(homes).sort((x, y) => x[1].k - y[1].k || x[1].lv - y[1].lv).map(([name, h]) => block(`핵 · ${name}`, '', byGrade(h.ids))).join('');
      groups = block('종족의 핵', '여정 · 종족 성지 일일 의뢰', byGrade(Object.keys(ENGRAVINGS).filter((id) => isRaceCore(id) && passAll(id)))) + groups;
    } else if (view === 'tag') {
      groups = Object.entries(TAGS).map(([t, T]) => block(`<span class="tag" style="--c:${T.color}">${T.name}</span>`, T.tiers.map((x) => `${x.n}개: ${x.text}`).join(' / '), byGrade(Object.keys(ENGRAVINGS).filter((id) => passAll(id) && ENGRAVINGS[id].tags.includes(t))))).join('')
        + block('태그 없음', '', byGrade(Object.keys(ENGRAVINGS).filter((id) => passAll(id) && !ENGRAVINGS[id].tags.length)));
    }
    const viewBar = `<div class="filters">${[['mon', '몬스터 · 지역별'], ['tag', '태그별']].map(([k, n]) => `<button class="sm ${view === k ? 'on' : 'ghost'}" data-act="aview" data-id="${k}">${n}</button>`).join('')}
      <span class="muted"> · 등급 </span>${[[0, '전체'], ...[1, 2, 3, 4, 5].map((g) => [g, GRADES[g].name])].map(([g, n]) => `<button class="sm ${grade === g ? 'on' : 'ghost'}" data-act="agrade" data-id="${g}">${n}</button>`).join('')}</div>
      <div class="filters"><span class="muted">무기 </span>${[['all', '전체'], ['mine', `내 무기 · ${WCAT_NAME[b.wcat] || b.wcat}`], ...Object.entries(WCAT_NAME).filter(([k]) => ENG_CATS.includes(k))].map(([k, n]) => `<button class="sm ${wf === k ? 'on' : 'ghost'}" data-act="aweapon" data-id="${k}">${n}</button>`).join('')}</div>`;

    // 제단의 주인공은 각인 칸: 맨 위에 두고, 스킬 설명(긴 카드)은 접어 둔다
    const skillsFold = `<details class="alt-skills" data-guide="altar-skills" ${this.altarSkills ? 'open' : ''}><summary>스킬 자세히 보기 <small>Q · E · R · F · 우클릭 · ${RACES[s.race].name} 스킬</small></summary>${this.skillPanel(s, b)}</details>`;
    return `
      <section class="panel">
        <h3>각인 <small>부하 <b>${b.load} / ${b.derived.loadCap}</b></small>${help('Q · E · R · F 칸: 그 각인의 스킬과 패시브. 마지막 칸: 패시브만. 부하 한도는 25 + 레벨 15마다 1.')}</h3>
        <div class="slots" data-guide="altar-slots">${slotHtml}</div>
        <div class="echoes" data-guide="altar-mats">${echoInv}</div>
      </section>
      ${skillsFold}
      <section class="panel">
        <h3>각인 목록${help('가진 핵만 보인다. 몬스터를 쓰러뜨리면 그 몬스터의 핵이 드물게 떨어진다.')}</h3>
        ${filterBar}
        <div class="filters eng-search" data-guide="altar-search"><input id="engSearch" type="search" placeholder="각인 이름 · 스킬 이름 · 몬스터 · 효과로 찾기" value="${esc(this.altarQ || '')}" style="flex:1;min-width:14em"> <span id="engCount" class="muted"></span></div>
        <details class="more-filters" ${this.altarMore ? 'open' : ''}><summary>거르기 · 정리 <small>${[this.altarQ && '검색', grade && '등급', (this.altarWeapon || 'all') !== 'all' && '무기', view === 'tag' && '태그별'].filter(Boolean).join(' · ') || '전체 보기'}</small></summary>
        <div class="filters"><span class="muted">원하는 효과 </span>${['치명타', '처치', '맞으면', '대시', '회피', '스킬을 쓰면', '보호막', '각성하면', '동안', '마다', '화상', '냉기', '중독', '출혈', '저주', '흡혈', '반사', '회복', '궁극'].map((w) => `<button class="sm ${(this.altarQ || '').split(/\s+/).includes(w) ? 'on' : 'ghost'}" data-act="aquery" data-id="${w}">${w === '동안' ? '잠깐 스탯' : w === '마다' ? '스탯 바꾸기' : w}</button>`).join('')}${this.altarQ ? '<button class="sm" data-act="aquery" data-id="">지우기</button>' : ''}</div>
        ${viewBar}
        </details>
        ${goalHtml}
        <div class="eng-split"><div id="engList" data-guide="altar-list">${groups || '<p class="muted">없음</p>'}</div>
        <aside class="eng-detail" data-guide="altar-detail">${this.altarSel && ENGRAVINGS[this.altarSel] ? this.engravingCard(this.altarSel, s, b) : '<p class="muted">각인을 고른다</p>'}</aside></div>
      </section>`;
  }

  curSkills() { return computeBuild(toLoadout(this.s)).skills; }

  skillPanel(s, b) {
    const keys = ['Q', 'E', 'R', 'F'];
    const resName = RACES[s.race].res.name;
    const all = raceSkills(s.race).filter((id) => SKILLS[id]).sort((x, y) => (SKILLS[x].unlock || 1) - (SKILLS[y].unlock || 1)).map((id) => [id, SKILLS[id]]); // 종족 스킬 (예전 두 클래스의 것 모두)
    const sn = (k) => STAT_INFO[k]?.name || k;
    // 스탯 계수: 이 스킬이 따라가는 스탯 · 지금 배율 · 개방
    const scaleLine = (id) => { const sc = skillScale(id, b); return `<div class="sk-scale">${sn(sc.stat)} <b>×${sc.dmg.toFixed(2)}</b>${help(`${sn(sc.stat)} ${Math.round(sc.v)} · 1마다 +0.6%. ` + SKILL_PERKS.map((pk) => `${sn(sc.stat)} ${pk.at}: ${pk.text}${sc.v >= pk.at ? ' (켜짐)' : ''}`).join(' · '))}</div>`; };
    const card = (id, sk, locked) => {
      const i = b.skills.indexOf(id), on = i >= 0;
      const cost = sk.costAll ? `${resName} ${sk.costAll.min}+ 전부` : usesCost(sk) ? `${resName} ${costTxt(sk, ENGRAVINGS[s.classEng?.[id]]?.grade)}` : sk.gain ? `${resName} +${sk.gain}` : '';
      const eid = s.classEng?.[id], has = eid && (s.owned?.[eid] || 0) > 0;
      const btn = on ? '<span class="ok">끼우고 있다</span>' : has ? '<span class="muted">가짐</span>' : '';
      return `<div class="skc ${on ? 'on' : ''} ${locked ? 'locked' : ''}" style="--c:${ROLE_COLOR[sk.role]}">
        <div class="c-head"><b>${on ? `[${keys[i]}] ` : ''}${sk.name}</b><span class="role">${sk.role}</span></div>
        <div class="muted">재사용 ${sk.cd}초${cost ? ' · ' + cost : ''}${sk.cast ? ` · 시전 ${sk.cast}초` : ''}</div>
        <div class="c-sum">${esc(sk.desc)}</div>
        ${scaleLine(id)}
        <div class="c-act">${btn}</div>
      </div>`;
    };
    // 2026-12-14 사용자: 종족 스킬 목록은 빼고 내 스킬(끼운 칸)만
    const wsk = R_ATK[rFam(b)];
    let wcard = '';
    if (wsk) {
      const wbtn = '';
      const ws = b.wScale, wst = weaponStat(b.weaponItem);
      wcard = `<div class="skc on" style="--c:#aab0c0"><div class="c-head"><b>[우클릭] ${wsk.name}</b><span class="role">무기</span></div><div class="c-sum">${esc(wsk.desc || '')}</div><div class="sk-scale">${sn(wst)} <b>×${(ws?.dmg || 1).toFixed(2)}</b>${help(WEAPON_PERKS.map((pk) => `${sn(wst)} ${pk.at}: ${pk.text}${(ws?.v || 0) >= pk.at ? ' (켜짐)' : ''}`).join(' · '))}</div></div>`;
    }
    // 액티브 · 패시브 나눠 모두 보이기 (2026-12-15 사용자)
    const slotted = new Set(Object.values(s.slots || {}).filter(Boolean));
    const ownedIds = Object.keys(s.owned || {}).filter((eid) => (s.owned[eid] || 0) > 0 && ENGRAVINGS[eid]);
    const restAct = ownedIds.map((eid) => [eid, engravingSkillFor(eid, s.race)]).filter(([, id]) => id && SKILLS[id] && !b.skills.includes(id))
      .map(([eid, id]) => { const sk = SKILLS[id]; return `<div class="skc" style="--c:${ROLE_COLOR[sk.role]}"><div class="c-head"><b>${sk.name}</b><span class="role">${sk.role}</span></div><div class="muted">${ENGRAVINGS[eid].name} · 재사용 ${sk.cd}초</div><div class="c-sum">${esc(sk.desc)}</div></div>`; }).join('');
    const pasCard = (eid, on) => { const e = ENGRAVINGS[eid], fx = (e.effects || []).map((x) => x.text).filter(Boolean); if (!fx.length) return ''; return `<div class="skc ${on ? 'on' : ''}" style="--c:#8fb07a"><div class="c-head"><b>${e.name}</b><span class="role">패시브</span></div><div class="c-sum">${fx.map(esc).join('<br>')}</div></div>`; };
    const raceP = RACE_FEEL[s.race] ? `<div class="skc on" style="--c:#c9a46a"><div class="c-head"><b>${RACES[s.race].name}</b><span class="role">종족</span></div><div class="c-sum">${esc(RACE_FEEL[s.race])}</div></div>` : '';
    const pasOn = raceP + [...slotted].filter((eid) => ENGRAVINGS[eid]).map((eid) => pasCard(eid, true)).join('');
    const pasOff = ownedIds.filter((eid) => !slotted.has(eid)).map((eid) => pasCard(eid, false)).join('');
    const auto = getAutoAim();
    const now = SLOT_KEYS.slice(0, 4).map((k, i) => { const id = b.skills[i], sk = id && SKILLS[id]; return `<div class="skc ${sk ? 'on' : 'empty'}" style="--c:${sk ? ROLE_COLOR[sk.role] : '#5a5068'}"><div class="c-head"><b>[${k}] ${sk ? sk.name : '비어 있음'}</b>${sk ? `<span class="role">${sk.role}</span>` : ''}</div><div class="c-sum">${sk ? esc(sk.desc) : ''}</div>${sk ? scaleLine(id) : ''}</div>`; }).join('');
    return `<section class="panel">
      <h3>스킬${help('Q · E · R · F 칸에 끼운 각인의 스킬이 나간다. 종족 스킬 각인은 여정을 마치면 받는다 (궁극기는 레벨 20).')}</h3>
      <div class="skill-tools">
        <label class="toggle"><input type="checkbox" data-act="autoAim" ${auto ? 'checked' : ''}> 자동 조준 <small>(T)</small></label>
        <button class="sm" data-act="practice">연습장</button>
      </div>
      <h4>액티브 스킬</h4>
      <div class="skill-row" data-guide="skill-slots">${now}${wcard}</div>
      ${restAct ? `<h4>가진 스킬 <small class="muted">끼우지 않음</small></h4><div class="skill-row">${restAct}</div>` : ''}
      <h4>패시브 스킬</h4>
      <div class="skill-row">${pasOn || '<div class="muted">없음</div>'}</div>
      ${pasOff ? `<h4>가진 패시브 <small class="muted">끼우지 않음</small></h4><div class="skill-row">${pasOff}</div>` : ''}
    </section>`;
  }

  goalPanel(s) {
    return ''; // 핵 (2026-12-03): 모아야 할 재료가 없다
    const goals = (s.goals || []).filter((id) => ENGRAVINGS[id]);
    if (!goals.length) return '';
    const need = {};
    for (const id of goals) for (const [eid, n] of Object.entries(ENGRAVINGS[id].recipe)) need[eid] = (need[eid] || 0) + n;
    const rows = Object.entries(need).map(([eid, n]) => {
      const have = s.echoes[eid] || 0;
      const src = [];
      for (const z of ALL_ZONES) for (const m of [...z.pool, z.elite]) {
        const def = MONSTERS[m];
        if (def.echo.id === eid || def.condEcho?.id === eid) src.push(s.codex.kills[m] ? `${def.name}(${z.name})` : `???(${z.name})`);
      }
      return `<div class="li ${have >= n ? 'on' : ''}"><span style="color:${ECHOES[eid].color}">◆ ${s.codex.echoes[eid] ? ECHOES[eid].name : '???'}</span> ${Math.min(have, n)}/${n} · ${src.slice(0, 3).join(', ')}</div>`;
    }).join('');
    return `<div class="goal-box"><h4>★ 목표: ${goals.map((id) => ENGRAVINGS[id].name).join(', ')}</h4><div class="list">${rows}</div>
      </div>`;
  }

  // 지금 빌드 기준 배지: 시너지 발동, 조건 충족, 스타일 일치
  badges(id, s, b) {
    const e = ENGRAVINGS[id], out = [];
    for (const t of e.tags) {
      const n = (b.tags[t] || 0) + 1;
      const tier = TAGS[t]?.tiers.find((x) => x.n === n);
      if (tier) out.push(`<span class="badge syn" style="--c:${TAGS[t].color}">▲ ${TAGS[t].name} ${n}개 발동</span>`);
    }
    const ctx = { stats: b.stats, tags: b.tags, race: s.race, extreme: b.extreme };
    const conds = e.effects.filter((x) => x.when);
    if (conds.length) {
      const ok = conds.filter((x) => evalCond(x.when, ctx)).length;
      out.push(`<span class="badge ${ok === conds.length ? 'ok' : ok ? 'part' : 'no'}">조건 ${ok}/${conds.length}</span>`);
    }
    const st = STYLES[s.style];
    if (st && e.tags.some((t) => st.tags.includes(t))) out.push(`<span class="badge style">${st.name}</span>`);
    return out.join('');
  }

  // 각인 찾기에 쓰는 글자: 이름 · 몬스터 · 부산물 · 태그 · 효과 · 능력치 · 스킬 · 맞는 무기 · 등급 (아직 모르는 각인은 효과 · 스킬 · 무기 · 등급만)
  engSearchText(id, s, unknown = false) {
    const e = ENGRAVINGS[id], sk = SKILLS[engravingSkillFor(id, s.race)];
    const parts = [e.name, GRADES[e.grade].name, ...engravingWeapons(id).map((c) => WCAT_NAME[c] || c), ...e.tags.map((t) => TAGS[t]?.name || t), ...e.effects.map((x) => x.text || ''), ...Object.keys(e.stats || {}).map((k) => (STAT_INFO[k] || SPECIAL_INFO[k])?.name || k), sk?.name || '', sk?.role || '', sk?.ult ? '궁극' : ''];
    if (!unknown) parts.push(CORE_FROM[id] && MONSTERS[CORE_FROM[id]] && s.codex?.kills?.[CORE_FROM[id]] ? MONSTERS[CORE_FROM[id]].name : '', '핵', sk?.desc || '');
    const t = parts.join(' ').toLowerCase();
    return t + ' ' + t.replace(/\s+/g, ''); // 띄어쓰기 없이 쳐도 찾는다 (「고블린탐욕」 · 「할퀴고빠지기」)
  }
  // 찾기: 다시 그리지 않고 카드만 숨긴다 (글자를 칠 때 입력칸이 흔들리지 않게)
  applyEngSearch() {
    const q = (this.altarQ || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const box = this.root.querySelector('#engList'); if (!box) return;
    let shown = 0;
    for (const c of box.querySelectorAll('[data-q]')) { const ok = q.every((w) => c.dataset.q.includes(w)); c.hidden = !ok; if (ok) shown++; }
    for (const g of box.querySelectorAll('.cards')) { const any = [...g.children].some((c) => !c.hidden); g.hidden = !any; const h = g.previousElementSibling; if (h?.tagName === 'H4') h.hidden = !any; }
    const n = this.root.querySelector('#engCount'); if (n) n.textContent = q.length ? `${shown}개 찾음` : '';
  }
  // 목록 한 줄: 등급 색 · 이름(모르면 ???) · 태그 · 스킬 · 재료 준비 여부
  engravingRow(id, s) {
    const e = ENGRAVINGS[id], known = engKnown(id, s);
    const owned = s.owned[id] || 0, lv = s.coreLv?.[id] || 1, bag = s.coreBag?.[id], cnt = bag ? bag.reduce((a, n) => a + (n || 0), 0) || owned : owned; // 개수 = 가방의 낱개 핵 모두
    const sk = SKILLS[engravingSkillFor(id, s.race)], goal = (s.goals || []).includes(id);
    return `<button class="eng-row ${this.altarSel === id ? 'on' : ''} ${known ? '' : 'unknown'}" data-act="aselect" data-id="${id}" data-q="${esc(this.engSearchText(id, s, !known))}" style="--g:${GRADES[e.grade].color}">
      <img class="er-core" src="${coreUrl(e.grade)}" alt="">
      <span class="er-name">${goal ? '★ ' : ''}${esc(e.name)}${known ? '' : ' <small class="muted">미확인</small>'}</span>
      <span class="er-tags">${e.tags.map((t) => `<i style="--c:${TAGS[t]?.color}">${TAGS[t]?.name || t}</i>`).join('')}</span>
      <span class="er-skill">${sk ? esc(sk.name) : e.passiveOnly ? '<i class="muted">패시브 각인</i>' : ''}</span>
      <span class="er-grade">${e.grade}등급</span>
      <span class="er-count">${owned ? `×${cnt}` : ''}</span>
      <span class="er-state">${owned ? `${lvStars(lv)}` : ''}</span></button>`;
  }
  engravingCard(id, s, b) {
    const e = ENGRAVINGS[id];
    const known = engKnown(id, s);
    const owned = s.owned[id] || 0;
    const equipped = Object.values(s.slots).filter((x) => x === id).length;
    const CL = coreLine(id, s);
    const recipe = `<span class="rq ok" style="--c:${GRADES[e.grade].color}">◆ ${esc(coreName(id))} ${lvStars(CL.lv)}</span>${CL.src ? ` <span class="muted">떨어지는 곳: ${esc(CL.src)}</span>` : ''}${owned ? openTiers(id, CL.lv).map((P) => `<div class="fuse-tier"><b>${P.lv}</b> ${esc(tierName(P))} <small>${esc(tierText(P))}</small></div>`).join('') : ''}`; // 핵 단계 능력: 열린 것만 (다음 단계는 보이지 않는다)
    if (!known) {
      return `<div class="card unknown" data-q="${esc(this.engSearchText(id, s, true))}"><div class="c-head"><b>${esc(e.name)} <small class="muted">미확인</small></b><span class="grade" style="--g:${GRADES[e.grade].color}">${GRADES[e.grade].name}</span></div>
        <div class="c-meta">각인</div><div class="recipe">${recipe}</div></div>`;
    }
    const stats = Object.entries(e.stats).map(([k, v]) => `${(STAT_INFO[k] || SPECIAL_INFO[k]).name} ${v > 0 ? '+' : ''}${v}`).join(', ');
    const effs = e.effects.map((x) => `<li>${x.when ? `<em>[${esc(condText(x.when))}]</em> ` : ''}${termify(esc(x.text))}</li>`).join('');
    const canEquip = owned > 0 && !equipped; // 같은 각인은 한 칸에만
    const prev = canEquip || owned ? this.preview(s, (lo) => { const free = SLOTS.find((x) => !lo.engravings[x]) || SLOTS[0]; lo.engravings = { ...lo.engravings, [free]: id }; }) : '';
    const goal = (s.goals || []).includes(id);
    const summary = e.effects.map((x) => x.text).join(' · ');
    const wlist = engravingWeapons(id), weaponLine = ENGRAVING_SKILLS[id] ? `<div class="c-meta">맞는 무기: ${wlist.length >= 14 ? '모든 무기' : wlist.map((c) => WCAT_NAME[c] || c).join(' · ') || '없음'}</div>` : '';
    const skId = engravingSkillFor(id, s.race), SK = SKILLS[skId], orig = ENGRAVING_SKILLS[id];
    const skillBox = SK ? `<div class="c-skill" style="--c:${ROLE_COLOR[SK.role] || '#f0c878'}">
      <div class="cs-head"><b>${SK.ult ? '궁극 · ' : ''}${esc(SK.name)}</b><span>${SK.role}</span></div>
      <div class="cs-meta">재사용 ${SK.cd}초${usesCost(SK) ? ` · 자원 ${gradeCost(SK, e.grade)}` : SK.costAll ? ` · 자원 전부(${SK.costAll.min} 이상)` : SK.mana ? ` · 마나 ${SK.mana}` : ''} · ${KIND_NAME[SK.kind || 'body'] || '몸'}으로 쓴다</div>
      <div class="cs-desc">${termify(esc(SK.desc || ''))}</div>
      ${skId !== orig ? `<div class="cs-meta muted">원래 스킬 「${esc(SKILLS[orig].name)}」(궁극)은 그 종족만 · 다른 종족은 이 기술을 쓴다</div>` : ''}</div>` : '';
    // 🔗 이어지는 패시브 · 표식: 스킬의 표식(marks) → 어울리는 패시브 각인 / 패시브 각인 → 어울리는 표식 스킬
    const ML = SK ? markLinks(SK) : null;
    const linkTxt = ML?.parts.length ? `${ML.parts.join(' · ')} → ${ML.ids.filter((x) => ENGRAVINGS[x]).map((x) => ENGRAVINGS[x].name).join(' · ')}` : e.passiveOnly && PASSIVE_LINK_TEXT[id] ? `어울리는 것: ${PASSIVE_LINK_TEXT[id]}` : '';
    const linkLine = (linkTxt ? `<div class="c-meta">🔗 ${esc(linkTxt)}</div>` : '') + (e.passiveOnly ? `<div class="c-meta"><b style="color:#9fd8c8">패시브 각인</b> · 스킬 없이 효과만 · 패시브 칸에 먼저 끼운다</div>` : '');
    const hd = e.hidden && HIDDEN.find((h) => h.id === e.hidden), hiddenLine = hd ? `<div class="c-meta" style="color:${hd.color}"><b>숨은 각인 · 칭호 「${esc(hd.title)}」</b> · ${esc(hd.cond)}</div>` : '';
    const fromLine = '';
    return `<div class="card ${goal ? 'goal' : ''}" data-q="${esc(this.engSearchText(id, s))}" style="--g:${GRADES[e.grade].color}">
      <div class="c-head"><b>${e.name}</b><span><button class="star ${goal ? 'on' : ''}" data-act="goal" data-id="${id}" title="목표로 찜">★</button> <span class="grade">${GRADES[e.grade].name}</span></span></div>
      <div class="c-meta">${(() => { const sk = engravingSkillFor(id, s.race), orig = ENGRAVING_SKILLS[id]; return sk ? `<b style="color:#f0c878">스킬: ${SKILLS[sk].name}</b>${sk !== orig ? ` <small class="muted">(궁극기 「${SKILLS[orig].name}」는 그 종족만)</small>` : ''} · ` : ''; })()}부하 ${e.load} · ${e.tags.map((t) => `<span class="tag" style="--c:${TAGS[t].color}">${TAGS[t].name}</span>`).join(' ')}</div>
      ${hiddenLine}${fromLine}
      ${weaponLine}
      ${skillBox}${linkLine}
      <div class="badges">${this.badges(id, s, b)}</div>
      <div class="c-sum">${termify(esc(summary))}</div>
      <details class="fold"><summary><span class="f-open">자세히 보기</span><span class="f-close">접기</span></summary><div class="c-stats">${stats}</div><ul class="c-eff">${effs}</ul></details>
      <div class="recipe" data-guide="altar-recipe">${recipe}</div>
      ${prev}
      <div class="c-act">
        <button class="sm" data-act="equipE" data-guide="altar-equip" data-id="${id}" ${canEquip ? '' : 'disabled'}>장착</button>
        <span class="muted">${owned ? lvStars(CL.lv) : '핵 없음'}</span>
      </div>
    </div>`;
  }

  // ───── 장비 (어디서나): 가진 장비만 보고 바로 바꾼다 ─────
  tab_gear(s, b) { return this.tab_shop(s, b, true); }

  // ───── 상점 ─────
  tab_shop(s, b, ownedOnly = false) {
    const gear = s.gear, twoHand = weaponHands(ITEMS[gear.weapon]) >= 2;
    const gearSlot = ([k, n]) => `<div class="slot ${gear[k] ? 'filled' : ''}"><div class="sl-name">${n}</div>${gear[k] && ITEMS[gear[k]] ? `<div class="sl-e">${gearIco(gear[k])}${ITEMS[gear[k]].name}</div><button class="sm ghost" data-act="unequipG" data-slot="${k}">빼기</button>` : `<div class="sl-e sl-empty">${k === 'weapon' ? gearIco('bareHands') : `<img class="gear-ico" src="${iconURL('gear:' + ({ off: 'shieldIco', armor: 'helm', acc1: 'ring', acc2: 'ring' })[k])}" alt="">`}<span class="muted">${k === 'weapon' ? '맨손' : '비어 있음'}</span></div>`}</div>`;
    // 장비 칸을 캐릭터 둘레에: 왼쪽 무기 · 왼손 / 가운데 걷고 치는 내 캐릭터 / 오른쪽 방어구 · 장신구 둘
    const gearRow = `<div class="gear-doll"><div class="gd-col">${[['weapon', '무기'], ['off', '보조무기']].map(gearSlot).join('')}</div>
      <div class="gd-mid"><canvas class="gp-cv" width="288" height="208"></canvas></div>
      <div class="gd-col">${[['armor', '방어구'], ['acc1', '장신구 1'], ['acc2', '장신구 2']].map(gearSlot).join('')}</div></div>`;
    const card = (id) => {
      const it = ITEMS[id], has = s.items.includes(id);
      const stats = Object.entries(it.stats).map(([k, v]) => `${(STAT_INFO[k] || SPECIAL_INFO[k]).name} ${v > 0 ? '+' : ''}${v}`).join(', ');
      const w = it.weapon ? `<div class="c-meta"><b>${weaponHands(it) >= 2 ? '양손' : '한손'}</b> · ${w2t(it.weapon, s.race)}</div>` : it.off ? `<div class="c-meta"><b>보조무기</b> · ${esc(it.odesc || '')}</div>` : '';
      const req = it.req ? `<div class="c-meta warn">착용 조건: ${Object.entries(it.req).map(([k, v]) => `${STAT_INFO[k].name} ${v}`).join(', ')}</div>` : '';
      const effs = (it.effects || []).map((x) => `<li>${x.when ? `<em>[${esc(condText(x.when))}]</em> ` : ''}${esc(x.text)}</li>`).join('');
      const equipped = Object.values(gear).includes(id);
      const btn = !has && (!(it.price > 0) || (it.rarity ?? 0) >= 3) ? '<span class="muted">구매 불가</span>'
        : !has
        ? `<button class="sm" data-act="buy" data-id="${id}" ${s.gold >= it.price ? '' : 'disabled'}>구매 ${it.price}</button>`
        : it.slot === 'acc'
          ? `<button class="sm" data-act="equipG" data-id="${id}" data-slot="acc1" ${equipped ? 'disabled' : ''}>장신구1</button><button class="sm" data-act="equipG" data-id="${id}" data-slot="acc2" ${equipped ? 'disabled' : ''}>장신구2</button>`
          : `<button class="sm" data-act="equipG" data-id="${id}" data-slot="${it.slot}" ${gear[it.slot] === id ? 'disabled' : ''}>${gear[it.slot] === id ? '장착 중' : it.slot === 'weapon' ? '오른손' : '장착'}</button>`;
      const prev = equipped ? '' : this.preview(s, (lo) => { lo.gear = { ...lo.gear, [it.slot === 'acc' ? (gear.acc1 ? 'acc2' : 'acc1') : it.slot]: id }; });
      return `<div class="card ${has ? 'owned' : ''}"><div class="c-head"><b>${it.name}</b>${it.tags.map((t) => `<span class="tag" style="--c:${TAGS[t].color}">${TAGS[t].name}</span>`).join(' ')}</div>
        ${it.bdesc ? `<div class="c-meta" style="color:#f0c878">${it.bdesc}</div>` : ''}${w}${req}<div class="c-stats">${stats || '&nbsp;'}</div><ul class="c-eff">${effs}</ul>${prev}<div class="c-act">${btn}</div></div>`;
    };
    const idsOf = (sl) => [...Object.keys(ITEMS), ...(s.items || []).filter((id) => id.includes('#') && ITEMS[id])].filter((id) => id !== 'bareHands' && /* 맨손은 무기가 아니다 (무기 칸이 비면 맨손) · 같은 장비의 둘째 낱개('id#2')도 */ ITEMS[id].slot === sl && (!ownedOnly || s.items.includes(id)) && (!ITEMS[id].cls || CLASSES[ITEMS[id].cls].race === s.race) && (!ITEMS[id].starter && id !== 'rustySword' || s.items.includes(id)) && (!ITEMS[id].treasure && !ITEMS[id].forged  && !ITEMS[id].towerWeapon && !ITEMS[id].towerGear && !ITEMS[id].crafted && !ITEMS[id].lootWeapon || s.items.includes(id))).sort((a, b) => (ITEMS[b].cls === s.cls) - (ITEMS[a].cls === s.cls));
    // 두 단: 왼쪽 한 줄 목록(가진 것 · 장착 중 표시, 부위 · 무기 종류 · 등급 거르기), 오른쪽 고른 장비의 카드와 비교
    const slotF = this.gearSlot || 'weapon', catF = this.gearCat || 'all', rarF = this.gearRar ?? -1;
    const RC = ['#c8c0d0', '#5ab0ff', '#c070ff', '#ffb030', '#ff4a6a'];
    const all = idsOf(slotF).filter((id) => (rarF < 0 || (ITEMS[id].rarity ?? -1) === rarF) && (slotF !== 'weapon' || catF === 'all' || gearKind(ITEMS[id]) === catF));
    const equippedIds = new Set(Object.values(gear));
    all.sort((x, y) => (equippedIds.has(y) - equippedIds.has(x)) || ((ITEMS[y].rarity ?? -1) - (ITEMS[x].rarity ?? -1)) || ((ITEMS[y].tier || 0) - (ITEMS[x].tier || 0)) || (ITEMS[y].weapon?.mul || 0) - (ITEMS[x].weapon?.mul || 0));
    const sel = all.includes(this.gearSel) ? this.gearSel : all[0];
    const gearRowItem = (id) => { const it = ITEMS[id], rc = it.rarityColor || RC[it.rarity] || '#c8c0d0';
      const rf = s.reinforce?.[id] || 0, dup = s.items.filter((x) => baseId(x) === baseId(id)).length > 1 ? ` (${id.includes('#') ? id.split('#')[1] : 1})` : '';
      return `<button class="eng-row gear-row ${sel === id ? 'on' : ''}" data-act="gsel" data-id="${id}" style="--g:${rc}"><span class="er-name">${gearIco(id)}${esc(it.name)}${rf ? ` <b class="up">+${rf}</b>` : ''}${dup}</span>
        <span class="er-tags">${it.weapon ? '' : Object.entries(it.stats || {}).slice(0, 3).map(([k, v]) => `<i style="--c:#c9beb2">${(STAT_INFO[k] || SPECIAL_INFO[k])?.name || k} +${v}</i>`).join('')}</span>
        <span class="er-skill">${it.rarity != null ? ['일반', '희귀', '영웅', '전설', '신화'][it.rarity] : ''}</span><span class="er-state">${equippedIds.has(id) ? '<b class="ok">장착 중</b>' : s.items.includes(id) ? '보유' : it.price ? `◆ ${it.price}` : ''}</span></button>`; };
    const chip = (act, val, cur, label) => `<button class="sm ${cur === val ? 'on' : 'ghost'}" data-act="${act}" data-id="${val}">${label}</button>`;
    const gearFilters = `<div class="filters">${[['weapon', '무기'], ['off', '보조무기'], ['armor', '방어구'], ['acc', '장신구']].map(([k, n]) => chip('gslot', k, slotF, `${n} ${idsOf(k).length}`)).join('')}</div>
      ${slotF === 'weapon' ? `<div class="filters"><span class="muted">갈래 </span>${chip('gcat', 'all', catF, '전체')}${[...new Set(idsOf('weapon').map((id) => gearKind(ITEMS[id])))].filter((k) => WCAT_NAME[k]).map((k) => chip('gcat', k, catF, WCAT_NAME[k])).join('')}</div>` : ''}
      <div class="filters"><span class="muted">등급 </span>${chip('grar', '-1', String(rarF), '전체')}${['일반', '희귀', '영웅', '전설', '신화'].map((n, i) => chip('grar', String(i), String(rarF), n)).join('')}</div>`;
    return `
      <section class="panel"><h3>장착 장비 <small>${s.race === 'dwarf' ? '드워프: 장비 스탯 ×1.5' : ''}</small></h3><div data-guide="gear-slots">${gearRow}</div>
        ${b.notes.filter((n) => /^양손|둘:|^쌍/.test(n.text)).map((n) => `<p class="up">◇ ${esc(n.text)}</p>`).join('') || ''}</section>
      <section class="panel"><h3>${ownedOnly ? '내 장비' : '대장간'}</h3>
        ${gearFilters}
        <div class="eng-split"><div class="cards eng-rows" data-guide="${ownedOnly ? 'gear-list' : 'shop-list'}">${all.map(gearRowItem).join('') || '<p class="muted">없음</p>'}</div>
        <aside class="eng-detail" data-guide="gear-detail">${sel ? card(sel) : '<p class="muted">장비를 고른다</p>'}</aside></div></section>`;
  }

  // ───── 사냥터 ─────
  tab_hunt(s) {
    return `<section class="panel"><h3>관문 정보</h3>
      <div class="zones">${ZONES.map((z) => {
        const mons = [...z.pool, z.elite].map((m) => {
          const def = MONSTERS[m], seen = s.codex.kills[m];
          const ec = seen ? `<span style="color:${ECHOES[def.echo.id].color}">◇ ${ECHOES[def.echo.id].name}</span>` : '<span class="muted">◇ ???</span>';
          const cond = def.condEcho && seen ? `<div class="hint">숨겨진 잔향: ${def.condEcho.hint}하면 ${s.codex.echoes[def.condEcho.id] ? ECHOES[def.condEcho.id].name : '???'}</div>` : '';
          const res = seen ? `<span class="muted">물저 ${def.pres} · 마저 ${def.mres}</span>` : '';
          return `<div class="mon ${def.elite ? 'elite' : ''}"><b>${seen ? def.name : '???'}</b>${def.boss ? ' <span class="warn">탑의 주인</span>' : def.elite ? ' <span class="warn">정예</span>' : ''} ${ec} ${res}${cond}</div>`;
        }).join('');
        const lvWarn = s.level < z.rec ? 'warn' : '';
        return `<div class="zone" style="--z:${z.pal[1]}">
          <div class="z-head"><b>${z.floor}층 · ${z.name}</b><span class="${lvWarn}">권장 Lv ${z.rec}</span></div>
          ${mons}
          <button data-act="hunt" data-id="${z.id}">바로 들어가기</button>
        </div>`;
      }).join('')}</div>
      <p class="muted">가져오는 골드: 귀환 포탈 100% · 긴급 귀환 70% · 사망 50% · 핵은 주울 때 바로 내 것</p></section>`;
  }

  // ───── 도감 ─────
  tab_codex(s) {
    const c = s.codex, f = s.story?.flags || {}, items = s.story?.items || {};
    const pts = codexPoints(s), lv = levelFor(pts), tot = codexTotals(s);
    const sec = this.codexSec ||= 'monsters';
    const head = `<div class="codex-head" data-guide="codex-score">
      <div><b>도감 점수 ${pts}</b> · 다음 레벨까지 ${lv.need - lv.into}점 <span class="bar"><i style="width:${(lv.into / lv.need) * 100}%"></i></span></div>
      
      <nav class="codex-nav">${[['monsters', `몬스터 ${tot.monsters.done}/${tot.monsters.all}`], ['places', `장소 ${tot.places.done}/${tot.places.all}`], ['records', `기록 ${tot.records.done}/${tot.records.all}`], ['people', `사람 ${tot.people.done}/${tot.people.all}`], ['fish', `물고기 ${tot.fish.done}/${tot.fish.all}`], ['artifacts', `유물 ${tot.artifacts.done}/${tot.artifacts.all}`], ['mats', '핵'], ['etc', '원소 반응 · 태그']]
        .map(([k, n]) => `<button class="sm ${sec === k ? 'on' : 'ghost'}" data-act="codexSec" data-id="${k}">${n}</button>`).join('')}</nav></div>`;
    let body = '';
    if (sec === 'monsters') {
      const dropsOf = (id) => Object.values(STORY_ITEMS).filter((it) => it.from[id]).map((it) => it.name);
      body = codexGroups().map(({ name, ids }) => {
        return `<h4>${name}</h4><div class="list">${ids.map((id) => {
          const m = MONSTERS[id], n = c.kills?.[id] || 0, st = monsterStage(id, n);
          if (!st) return '<div class="li off mini" title="아직 만나지 못했다">???</div>';
          const stars = '★'.repeat(st) + '☆'.repeat(Math.max(0, STAGE_MAX - st));
          const next = st < STAGE_MAX ? ` · 다음 단계까지 ${STAGE_KILLS[st] - n}마리` : ` · <b>완성</b> · 다음 1점까지 ${Math.max(200, (Math.floor(n / 100) + 1) * 100) - n}마리`;
          const info = [`HP ${m.hp} · ${m.type === 'mag' ? '마법' : '물리'} 공격 ${m.atk}`];
          if (st >= 2) info.push(`물리 저항 ${m.pres} / 마법 저항 ${m.mres}${m.status ? ` · ${({ burn: '화상', poison: '중독', bleed: '출혈', chill: '냉기' })[m.status]}을 건다` : ''}`, `떨어뜨림: ${[(MONSTER_CORES[coreOwner(id)] || []).length ? `핵 ${(MONSTER_CORES[coreOwner(id)] || []).length}종` : '', ...dropsOf(id)].filter(Boolean).join(', ')}`);
          else info.push('<span class="muted">5마리를 잡으면 약점과 떨어뜨리는 것이 기록된다</span>');
          info.push(`사는 곳: ${whereText(id, 5)}${towerOnly(id) ? ' <b style="color:#f0c878">(탑 전용)</b>' : ''}`);
          { const cs = MONSTER_CORES[coreOwner(id)] || []; if (cs.length) info.push(`핵: ${cs.map((eid) => (s.owned?.[eid] > 0 ? `「${ENGRAVINGS[eid].name}」` : '???')).join(' ')}`); }
          return `<div class="li ${st >= STAGE_MAX ? 'on' : ''}"><b>${m.name}</b> <span class="stars">${stars}</span> <small>처치 ${n}${next}</small><br><small>${info.join('<br>')}</small></div>`;
        }).join('')}</div>`;
      }).join('');
    } else if (sec === 'places') {
      body = PLACE_ZONES.map((z) => `<h4>${z.id === 'world' ? '' : `${z.floor}층 · `}${z.name}</h4><div class="list">${zonePlaces(z).map((n) => c.places?.[placeKey(z.id, n)] ? `<div class="li on"><b>${n}</b></div>` : '<div class="li off mini" title="아직 찾지 못한 장소">???</div>').join('')}</div>`).join('');
    } else if (sec === 'records') {
      const story = `<h4>바람결의 섬 이야기</h4><div class="list">${WORLD_HISTORY.map((h) => `<details class="li on"><summary><b>${h.title}</b></summary><p>${esc(h.text)}</p></details>`).join('')}</div>`;
      body = story + `${SERIN_ON ? '<h4>낡은 일지</h4>' : ''}<div class="list"${SERIN_ON ? '' : ' hidden'}>${Object.entries(JOURNALS).map(([id, j]) => c.journals?.[id] ? `<details class="li on"><summary><b>${j.title}</b> <small>${j.where}</small></summary><p class="journal">${esc(j.text).replace(/\n/g, '<br>')}</p></details>` : '<div class="li off">??? <small>찢겨 나간 일지 한 장</small></div>').join('')}</div>
        <h4>고대 석판</h4><div class="list">${(c.lore || []).map((t) => `<div class="li lore">${esc(t)}</div>`).join('') || '<div class="li off">아직 읽은 석판이 없다</div>'}</div>
        <h4>가지고 있는 이야기 물건</h4><div class="list">${Object.entries(items).filter(([, n]) => n > 0).map(([id, n]) => `<div class="li"><b style="color:${STORY_ITEMS[id].color}">${STORY_ITEMS[id].name}</b>${n > 1 ? ` ×${n}` : ''} <small>${STORY_ITEMS[id].desc}</small></div>`).join('') || '<div class="li off">없음</div>'}</div>`;
    } else if (sec === 'mats') {
      // 핵 (2026-12-03): 만난 몬스터마다 떨구는 핵 · 가진 것은 이름과 단계 (모르는 것은 ???)
      const seenM = (id) => (c.kills?.[id] || 0) > 0;
      const mons = Object.keys(MONSTER_CORES).filter((m) => MONSTERS[m]);
      const row = (m) => {
        const cs = MONSTER_CORES[m], got = cs.filter((eid) => s.owned?.[eid] > 0).length;
        if (!seenM(m)) return `<div class="li off mini" title="아직 만나지 못했다">??? <small>핵 ${cs.length}종</small></div>`;
        return `<div class="li ${got === cs.length ? 'on' : ''}"><b>${MONSTERS[m].name}</b> <small>${got}/${cs.length} · ${whereText(m, 2)}</small><br><small>${cs.map((eid) => (s.owned?.[eid] > 0 ? `<b style="color:${GRADES[ENGRAVINGS[eid].grade].color}">${ENGRAVINGS[eid].name}</b> ${s.coreLv?.[eid] || 1}단계` : `??? <span class="muted">(${GRADES[ENGRAVINGS[eid].grade].name})</span>`)).join(' · ')}</small></div>`;
      };
      const race = [...new Set(raceSkills(s.race).map(classEngravingFor).filter((id) => id && isRaceCore(id)))];
      body = `
        <h4>몬스터의 핵 <small>${mons.length}종 · 보통 3% · 정예 10% · 보스 25%</small></h4><div class="list">${mons.map(row).join('')}</div>
        <h4>종족의 핵 <small>여정 · 종족 성지 일일 의뢰</small></h4><div class="list">${race.map((id) => (s.owned?.[id] > 0 ? `<div class="li on"><b>${ENGRAVINGS[id].name}</b> <small>${lvStars(s.coreLv?.[id] || 1)}</small></div>` : '<div class="li off mini">???</div>')).join('') || '<div class="li off">없음</div>'}</div>`;
    } else if (sec === 'fish') {
      body = fishCodex(s);
    } else if (sec === 'artifacts') {
      body = artifactCodex(s);
    } else if (sec === 'people') {
      body = `<div class="list">${Object.values(PEOPLE).map((p) => {
        const done = p.steps.filter((st) => f[st]).length;
        if (!done) return '<div class="li off mini" title="아직 만나지 못한 사람">???</div>';
        return `<div class="li ${done === p.steps.length ? 'on' : ''}"><b>${p.name}</b> <small>${p.title} · 사연 ${done}/${p.steps.length}</small><br><small>${p.summary.slice(0, done).join('<br>')}</small></div>`;
      }).join('')}</div>`;
    } else {
      const reactions = Object.entries(REACTIONS).map(([id, r]) => s.codex.reactions?.[id]
        ? `<div class="li on"><b>${r.name}</b> (${r.recipe}) ${r.desc}</div>`
        : '<div class="li off">??? 아직 발견하지 못한 원소 반응</div>').join('');
      const tags = Object.values(TAGS).map((t) => `<div class="li"><span class="tag" style="--c:${t.color}">${t.name}</span> ${t.tiers.map((x) => `${x.n}개: ${x.text}`).join(' / ')}</div>`).join('');
      body = `<h4>원소 반응</h4><div class="list">${reactions}</div><p class="muted">상태이상이 겹치면 반응 · 지속 피해는 저항 무시</p>
        <h4>태그 시너지</h4><div class="list">${tags}</div><p class="muted">화염 · 냉기가 둘 다 4개 이상이면 둘 다 꺼진다</p>`;
    }
    return `<section class="panel codex">${head}${body}</section>`;
  }

  // 장착하면 수치가 어떻게 바뀌는지 미리보기
  preview(s, patch) {
    const base = this.b, lo = toLoadout(s);
    lo.engravings = { ...lo.engravings }; lo.gear = { ...lo.gear };
    patch(lo);
    const nb = computeBuild(lo), a = base.derived, b = nb.derived;
    const chips = [];
    const num = (label, k, digits = 0, mul = 1) => {
      const dv = (b[k] - a[k]) * mul;
      if (Math.abs(dv) < (digits ? 0.005 : 0.5)) return;
      chips.push(`<span class="pv ${dv > 0 ? 'up' : 'down'}">${label} ${dv > 0 ? '+' : ''}${digits ? dv.toFixed(digits) : Math.round(dv)}</span>`);
    };
    const hit = (B) => { const w = B.weaponItem.weapon, d0 = B.derived; return (w.dmg === 'mag' ? d0.magAtk : Math.max(d0.physAtk, d0.dexAtk || 0)) * w.mul * (B.wScale?.dmg || 1) * (d0.dmgMul || 1); };
    { const dv = hit(nb) - hit(base); if (Math.abs(dv) >= 0.5) chips.push(`<span class="pv big ${dv > 0 ? 'up' : 'down'}">평타 한 방 ${dv > 0 ? '+' : ''}${Math.round(dv)} (${Math.round(hit(nb))})</span>`); } // 가장 먼저 보이는 것: 실제 한 방이 얼마나 바뀌나
    num('HP', 'maxHp'); num('물공', 'physAtk'); num('마공', 'magAtk'); num('공속', 'atkSpeed', 2);
    num('치명%', 'crit', 0, 100); num('물감%', 'physDR', 0, 100); num('마감%', 'magDR', 0, 100); num('피해×', 'dmgMul', 2);
    const synA = base.synergies.filter((x) => x.on).length, synB = nb.synergies.filter((x) => x.on).length;
    if (synB !== synA) chips.push(`<span class="pv ${synB > synA ? 'up' : 'down'}">시너지 ${synB > synA ? '+' : ''}${synB - synA}</span>`);
    const awA = base.awakenings.filter((x) => x.on).length, awB = nb.awakenings.filter((x) => x.on).length;
    if (awB !== awA) chips.push(`<span class="pv ${awB > awA ? 'up' : 'down'}">각성 ${awB > awA ? '+' : ''}${awB - awA}</span>`);
    if (nb.overload && !base.overload) chips.push('<span class="pv down">과부하!</span>');
    return chips.length ? `<div class="preview">장착 시 ${chips.join('')}</div>` : '<div class="preview muted">장착 시 변화 없음</div>';
  }

  tab_quest(s) { // 마을 일거리 (data/talk.js): 오늘 누가 무슨 일을 맡기는지 · 맡은 일의 진행 — 맡고 알리는 것은 그 사람에게 말을 걸어서
    const cards = TALKER_IDS.map((id) => {
      const st = jobState(s, id); if (!st) return '';
      const J = st === 'offer' ? jobOffer(s, id) : s.jobs[id], v = st === 'offer' ? 0 : jobProgress(s, J);
      const tag = { offer: '맡을 수 있다', doing: '하는 중', ready: '다 했다 · 알리러 가기', rest: '오늘은 끝' }[st];
      return `<div class="card quest ${st === 'ready' ? 'done' : ''}">
      <div class="c-head"><b>${esc(jobGoal(J))}</b><span class="grade">${esc(TALKERS[id].name)}</span></div>
      ${st === 'doing' || st === 'ready' ? `<div class="qbar"><i style="width:${(v / J.n) * 100}%"></i><span>${v} / ${J.n}</span></div>` : ''}
      <div class="c-meta">${jobWhere(J) ? `${esc(jobWhere(J))} · ` : ''}보수 ◆ ${J.gold} · ${tag}</div>
    </div>`;
    }).join('');
    return `<section class="panel"><h3>마을 일거리 ${help('마을 사람마다 하루에 한 가지 일을 맡긴다. 그 사람에게 말을 걸어 「일거리」로 맡고, 다 하면 돌아가서 알린다. 하면 할수록 친해진다.')}</h3>
      <div class="cards">${cards}</div>
      </section>`;
  }

  onClick(ev) {
    const t = ev.target.closest('[data-tab],[data-act]');
    if (!t) return;
    const s = this.s;
    if (t.dataset.act === 'whereFollow') { const to = JSON.parse(t.dataset.to || 'null'); s.followWhere = s.followWhere && JSON.stringify(s.followWhere.to) === t.dataset.to ? null : { to, label: t.dataset.label || '' }; sfx('select', { vol: 0.4 }); this.save(); return this.render(); } // 어디서 얻나 → 따라가기 (화면 화살표)
    if (t.dataset.act === 'whereGo') { this.whereQ = this.root.querySelector('#whereQ')?.value || ''; return this.render(); }
    if (t.dataset.tab) {
      sfx('select', { vol: 0.4 });
      this.tab = t.dataset.tab;
      try { localStorage.setItem('et-tab', this.tab); } catch { /* 무시 */ }
      return this.render();
    }
    const { act, k, id, slot } = t.dataset;
    sfx(act === 'craft' || act === 'forge' || act === 'toolUp' || act === 'reinforce' ? 'reaction' : act === 'buy' || act === 'tbuy' || act === 'tsell' || act === 'tsellQuick' ? 'coin' : act === 'claim' ? 'levelup' : act === 'close' ? 'close' : 'click', { vol: 0.5 });
    if (lifeClick(this, act, t) || homeClick(this, act, t)) { this.save(); return this.render(); }
    switch (act) {
      case 'alloc': if (s.points > 0) { s.alloc[k] = (s.alloc[k] || 0) + (ev.shiftKey ? Math.min(5, s.points) : 1); s.points -= ev.shiftKey ? Math.min(5, s.points) : 1; } break;
      case 'unalloc': if (s.alloc[k]) { s.alloc[k]--; s.points++; } break;
      case 'respec': for (const v of Object.values(s.alloc)) s.points += v; s.alloc = {}; this.toast('스탯 배분을 되돌렸다'); break;
      case 'craft': {
        const e = ENGRAVINGS[id];
        if ((s.owned[id] || 0) > 0) { this.toast('이미 가진 각인'); break; }
        if (!Object.entries(e.recipe).every(([eid, n]) => (s.echoes[eid] || 0) >= n)) break;
        for (const [eid, n] of Object.entries(e.recipe)) s.echoes[eid] -= n;
        s.owned[id] = (s.owned[id] || 0) + 1;
        this.toast(`${e.name} 각인을 새겼다`);
        break;
      }
      case 'equipE': {
        const e = ENGRAVINGS[id];
        if (Object.values(s.slots).includes(id)) { this.toast('이미 끼운 각인'); break; }
        // 같은 스킬을 주는 각인은 스킬 칸(Q · E · R · F)에 하나만: 겹치면 패시브 칸으로, 거기도 차 있으면 못 끼운다
        const dup = sameSkillSlot(s, id);
        // 패시브 각인은 패시브 칸부터 (스킬 칸을 비워 두지 않게)
        const target = dup || e.passiveOnly ? (!s.slots[SLOTS[4]] ? SLOTS[4] : dup ? null : SLOTS.find((x) => !s.slots[x])) : SLOTS.find((x) => !s.slots[x]);
        if (!target && dup) { this.toast(`「${SKILLS[engravingSkillFor(id, s.race)].name}」 스킬은 이미 ${SLOT_KEYS[SLOTS.indexOf(dup)]} 칸의 각인이 준다 · 패시브 칸이 비어야 끼울 수 있다`); break; }
        if (!target) { this.toast('빈 각인 칸이 없다 · 먼저 하나를 뺀다'); break; }
        s.slots[target] = id;
        const after = computeBuild(toLoadout(s));
        if (after.load > after.derived.loadCap) { delete s.slots[target]; this.toast(`부하가 넘친다 (${after.load} / ${after.derived.loadCap}) · 다른 각인을 빼거나 레벨을 올리자`); break; }
        const ti = SLOTS.indexOf(target);
        this.toast(`${e.name} → ${SLOT_KEYS[ti]} 칸${ti < 4 && engravingSkillFor(id, s.race) ? ` · 스킬 「${SKILLS[engravingSkillFor(id, s.race)].name}」` : e.passiveOnly ? ' · 패시브 각인' : ' · 패시브만'}`);
        break;
      }
      case 'unequipE': delete s.slots[slot]; break;
      case 'moveE': { // 각인 칸 자리 바꾸기 (Q ↔ E …)
        const i = SLOTS.indexOf(slot), j = i + +id; if (j < 0 || j >= SLOTS.length) break;
        const a = s.slots[SLOTS[i]], c = s.slots[SLOTS[j]];
        if ((j < 4 && a && sameSkillSlot(s, a, [SLOTS[i], SLOTS[j]])) || (i < 4 && c && sameSkillSlot(s, c, [SLOTS[i], SLOTS[j]]))) { this.toast('같은 스킬을 주는 각인은 스킬 칸에 하나만 둘 수 있다'); break; }
        if (c) s.slots[SLOTS[i]] = c; else delete s.slots[SLOTS[i]];
        if (a) s.slots[SLOTS[j]] = a; else delete s.slots[SLOTS[j]];
        break;
      }
      case 'skillOn': {
        const cur = [...this.curSkills()];
        if (cur.includes(id)) break;
        if (cur.length >= 4) cur[3] = id; else cur.push(id);
        s.skills = cur; break;
      }
      case 'setCls': {
        const c = CLASSES[id];
        if (!c || c.race !== s.race) break;
        s.cls = id; s.skills = undefined; s.style = c.style;
        grantClassEngravings(s); // 이 클래스의 스킬 각인 (지금 레벨까지 열린 것)
        const starter = c.weapons[0];
        if (c.off && !s.items.includes(c.off)) s.items.push(c.off);
        if (!s.items.includes(starter)) { s.items.push(starter); this.toast(`${c.name} · 시작 무기 「${ITEMS[starter].name}」를 받았다`); }
        else this.toast(`${c.name}(으)로 바꿨다`);
        break;
      }
      case 'practice': this.onClose(); return this.onStartRun('__practice');
      case 'skillOff': s.skills = this.curSkills().filter((x) => x !== id); break;
      case 'skillUp': { const cur = [...this.curSkills()], i = cur.indexOf(id); if (i > 0) { [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; s.skills = cur; } break; }
      case 'buy': {
        const it = ITEMS[id];
        if (it.price > 0 && (it.rarity ?? 0) < 3 && s.gold >= it.price) { s.gold -= it.price; addItem(s, id); this.toast(`${it.name} 구매`); }
        break;
      }
      case 'equipG':
        if (slot === 'off' && ITEMS[id]?.slot !== 'off') break; // 보조무기 칸엔 보조무기만 (2026-12-14 사용자)
        if (slot === 'weapon' && s.gear.off === id) delete s.gear.off; // 왼손에 있던 무기를 오른손으로
        if ((slot === 'acc1' || slot === 'acc2') && s.gear[slot === 'acc1' ? 'acc2' : 'acc1'] === id) delete s.gear[slot === 'acc1' ? 'acc2' : 'acc1']; // 장신구 하나를 두 칸에 끼지 않게 (같은 것 둘이면 낱개마다 따로)
        s.gear[slot] = id; break;
      case 'unequipG': delete s.gear[slot]; break;
      case 'filter': this.altarFilter = id; break;
      case 'aview': this.altarView = id; break;
      case 'agrade': this.altarGrade = +id; break;
      case 'aweapon': this.altarWeapon = id; break;
      case 'aselect': this.altarSel = id; break;
      case 'gsel': this.gearSel = id; break;
      case 'gslot': this.gearSlot = id; this.gearCat = 'all'; break;
      case 'gcat': this.gearCat = id; break;
      case 'grar': this.gearRar = +id; break;
      case 'aquery': { const ws = (this.altarQ || '').split(/\s+/).filter(Boolean); this.altarQ = !id ? '' : ws.includes(id) ? ws.filter((w) => w !== id).join(' ') : [...ws, id].join(' '); break; }
      case 'codexSec': this.codexSec = id; break;
      case 'goal': {
        s.goals ||= [];
        const i = s.goals.indexOf(id);
        if (i >= 0) s.goals.splice(i, 1); else { s.goals.push(id); this.toast(`${ENGRAVINGS[id].name}을(를) 목표로 찜했다`); }
        break;
      }
      case 'hunt': return this.onStartRun(id);
      case 'close': return this.onClose();
      case 'copyCode': $('#buildCode').select(); try { navigator.clipboard.writeText($('#buildCode').value); } catch { /* 무시 */ } this.toast('빌드 코드를 복사했다'); return;
      case 'peek': {
        try {
          const lo = decodeLoadout($('#peekCode').value);
          const pb = computeBuild(lo), d = pb.derived;
          $('#peekOut').innerHTML = `<div class="peek">${RACES[lo.race].name} Lv${lo.level} · HP ${d.maxHp} · 물공 ${Math.round(d.physAtk)} · 마공 ${Math.round(d.magAtk)} · 각성 ${pb.awakenings.filter((a) => a.on).length}개 · 시너지 ${pb.synergies.filter((x) => x.on).length}개<br>
            각인: ${Object.values(lo.engravings).map((x) => ENGRAVINGS[x]?.name).join(', ') || '없음'}</div>`;
        } catch { this.toast('잘못된 빌드 코드'); }
        return;
      }
      case 'reset':
        if (t.dataset.armed) return this.onReset();
        t.dataset.armed = '1'; t.textContent = '정말 지울까요? 한 번 더 누르면 초기화'; t.classList.add('danger');
        setTimeout(() => { if (t.isConnected) { delete t.dataset.armed; t.textContent = '처음부터 다시 시작'; t.classList.remove('danger'); } }, 4000);
        return;
    }
    this.save();
    this.render();
  }
}

// 도감의 몬스터 묶음: 탑의 층 → 섬 → 미궁 → 용궁 (몬스터마다 처음 나오는 곳 하나에만)
// 용어 말풍선 (Slay the Spire처럼): 설명 속 낱말에 마우스를 올리면 뜻이 뜬다
const TERMS = {
  화상: '불에 데어 1초마다 피해. 쌓일수록 세다. 물에 들어가면 꺼진다.', 냉기: '쌓이면 느려지고, 일정 이상이면 빙결.', 빙결: '얼어서 잠깐 못 움직이고 못 때린다.',
  중독: '1초마다 피해. 중첩만큼 세다.', 출혈: '움직이거나 맞을 때 피해.', 저주: '약해진다. 중첩마다 받는 피해 +2% · 주는 피해 -3%.', 감전: '맞을 때 둘레로 번개가 튄다.', 기절: '아무것도 못 한다.',
  보호막: '체력보다 먼저 깎이는 막. 탑에서는 최대 체력의 25%까지.', 반사: '받은 피해의 일부를 때린 적에게 돌려준다.', 흡혈: '준 피해의 일부만큼 체력 회복 (탑에서는 줄어든다).',
  각성: '스탯이 30 · 50 · 70 · 90 · 110 …을 넘으면 켜지는 능력. 싸우는 중 잠깐 오른 스탯으로도 켜진다.', 치명타: '피해가 크게 늘어나는 공격 (감각 · 장비로 확률이 오른다).',
  연쇄: '각인이 일으킨 일(폭발 · 보호막 · 각성 …)이 다른 각인을 다시 깨운다. 단계 제한 없음.', 회피: '공격을 완전히 피한다.', 궁극: '그 종족만 쓰는 가장 센 기술.',
};
const help = (t) => ` <span class="help" data-tip="${String(t).replace(/"/g, "&quot;")}">?</span>`; // 설명은 ? 말풍선 안으로 (제목 옆에 길게 늘어놓지 않는다)
const TERM_RE = new RegExp(`(${Object.keys(TERMS).join('|')})`, 'g');
let TERM_EN = null; // 2026-12-22: 다른 언어는 문장을 통째로 번역한 뒤 번역된 용어에 말풍선 (먼저 감싸면 문장이 조각나 번역이 안 됐다)
const termify = (html) => {
  if (!window.__tr || !window.__lang || window.__lang === 'ko') return html.replace(TERM_RE, (w) => `<span class="term" data-tip="${TERMS[w]}">${w}</span>`);
  if (!TERM_EN) { TERM_EN = new Map(); for (const k of Object.keys(TERMS)) { const en = window.__tr(k); if (en && en !== k && !/[가-힣]/.test(en)) TERM_EN.set(en.toLowerCase(), window.__tr(TERMS[k]).replace(/"/g, '&quot;')); } TERM_EN.re = TERM_EN.size ? new RegExp(`(?<![\\w-])(${[...TERM_EN.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w-])`, 'gi') : null; }
  const t = window.__tr(html);
  return TERM_EN.re ? t.replace(TERM_EN.re, (w) => `<span class="term" data-tip="${TERM_EN.get(w.toLowerCase())}">${w}</span>`) : t;
};

function codexGroups() {
  const groups = [
    ...ZONES.map((z) => ({ name: `${z.floor}층 · ${z.name}`, ids: [...z.pool, z.elite, ...(z.id === 'cave' ? ['treasureGoblin'] : [])] })),
    ...TOWER_ZONES.map((z) => ({ name: `각인의 탑 ${z.floor * 10 - 9}~${z.floor * 10}층 · ${z.name} (탑 전용)`, ids: [...z.pool] })),
    { name: `${WORLD_ZONE.name} · 들판과 동굴`, ids: [...WORLD_ZONE.pool, ...Object.values(ENTRANCES).map((d) => d.elite).filter(Boolean)] },
    { name: LABY_ZONE.name, ids: [...LABY_ZONE.pool, LABY_ZONE.elite] },
    { name: PALACE_ZONE.name, ids: [...PALACE_ZONE.pool, PALACE_ZONE.elite] },
    { name: '각인의 탑 수호자 · 주인 (탑 전용)', ids: Object.keys(MONSTERS).filter((id) => towerOnly(id)) },
  ];
  const seen = new Set();
  for (const g of groups) g.ids = g.ids.filter((id) => MONSTERS[id] && !MONSTERS[id].gone && !seen.has(id) && seen.add(id));
  const rest = Object.keys(MONSTERS).filter((id) => !seen.has(id) && !MONSTERS[id].gone);
  if (rest.length) groups.push({ name: '그 밖의 것', ids: rest });
  return groups.filter((g) => g.ids.length);
}

function zoneOfEcho(eid) {
  for (const z of ALL_ZONES) for (const m of [...z.pool, z.elite]) {
    const def = MONSTERS[m];
    if (def.echo.id === eid || def.condEcho?.id === eid || def.part === eid) return z.id;
  }
  return null;
}

// 무기 설명: 우클릭 무기 능력 · (마법사만) 한 번 쏠 때 드는 마력 · 근접/원거리 성질
function w2t(w, race) {
  const sk = rAtkOf({ weapon: w }), lt = lAtkOf({ weapon: w });
  // 한 줄 숫자만 · 풀이는 ? 안으로 (다른 게임의 장비 카드처럼)
  return `속도 ${w.speed} · ${w.kind === 'melee' ? '근접' : '원거리'}${help(w.kind === 'melee' ? '근접: 받는 피해 -20% · 적중 시 적 공격 끊기' : '원거리: 쏘는 동안 이동 -35% · 근거리 피해 -30% · 먼 거리 +10%')} · ${w.dmg !== 'phys' ? '마력' : w.scale === 'agi' ? '민첩' : '근력'}${w.mana && race === 'wizard' ? ` · 한 발에 마력 ${w.mana}` : ''}${w.count ? ` · ${w.count}발` : ''}${w.pierce ? ` · 관통 ${w.pierce}` : ''}${lt ? `<br>좌클릭 ${lt}` : ''}${sk ? `<br>우클릭 <b>${sk.name}</b> ${sk.desc} · 재사용 ${sk.cd}초` : ''}`;
}

// 종족 선택 화면
// 종족 고르기: 다루기 쉬운 순서 (처음 하는 사람이 앞에서부터 고르게) · 어려움 1~3
const RACE_ORDER = ['knight', 'orc', 'elf', 'dragon', 'dino', 'wizard', 'assassin', 'undead'];
const RACE_DIFF = { knight: 1, orc: 1, elf: 2, dragon: 2, dino: 2, wizard: 3, assassin: 3, undead: 3 };
// 종족 고르기 (2026-12-11 · 숲 그림 위): 여덟 종족 칸 한 줄 → 아래 판(그림 끝까지)에 어떤 느낌의 종족인지 한두 줄 + 스탯 → 「시작」 · 「이전」은 타이틀로
// 종족 느낌 글 (사용자 확인 2026-12-11)
export const RACE_FEEL = {
  knight: '체력이 높고 물리 공격에 강하다(최대 체력 +35% · 받는 물리 피해 -15%)',
  orc: '체력이 적을수록 공격력이 세진다(최대 +80%)',
  elf: '멀리서 맞힐수록 공격력이 올라간다(최대 +50%)',
  dragon: '불을 잘 다룬다(화염 피해 +50%) · 화염 · 냉기에 면역이다',
  dino: '적을 때릴 때마다 체력을 회복한다(최대 체력 0.5%)',
  wizard: '마법 공격력이 세지고 캐스팅 시간이 짧아진다(마법 공격력 +20% · 캐스팅 시간 -20%)',
  assassin: '그림자를 통해 이동한다 · 회피 +5%',
  undead: '독 · 저주 · 출혈에 면역이다 · 물리 공격 회피 +5%',
};
export function renderRaceSelect(root, onPick, onIntro, onBack) {
  const ids = RACE_ORDER.filter((id) => RACES[id]);
  const max = Math.max(...ids.flatMap((id) => BASE_STATS.map((k) => RACES[id].base[k])));
  const info = (id) => { const r = RACES[id], d = RACE_DIFF[id] || 2; return `
      <div class="ri-head"><b>${r.name}</b><span class="diff">${'★'.repeat(d)}${'☆'.repeat(3 - d)} ${['', '쉬움', '보통', '어려움'][d]}</span></div>
      <p class="ri-feel">${RACE_FEEL[id] || ''}</p>
      <div class="ri-stats">${BASE_STATS.map((k) => `<span><i>${STAT_INFO[k].name}</i><em><u style="width:${Math.round(r.base[k] / max * 100)}%"></u></em><b>${r.base[k]}</b></span>`).join('')}</div>`; };
  root.innerHTML = `<div class="race-select">
    <h1>각인의 탑</h1>
    ${onBack ? '<button class="nt-back" id="rsBack">◀ 이전</button>' : ''}
    <div class="races">${ids.map((id) => `
      <button class="race" data-race="${id}">${id === 'knight' ? '<span class="rec">추천</span>' : ''}<canvas width="96" height="120" data-race="${id}"></canvas><b>${RACES[id].name}</b></button>`).join('')}</div>
    <div class="race-info"><div class="ri-body"></div><button class="primary ri-go">시작</button></div>
    </div>`;
  let cur = 'knight';
  const body = root.querySelector('.ri-body');
  const pick = (id) => { cur = id; body.innerHTML = info(id); root.querySelectorAll('.race').forEach((b) => b.classList.toggle('sel', b.dataset.race === id)); };
  pick(cur);
  root.querySelectorAll('.race').forEach((b) => {
    b.addEventListener('click', () => pick(b.dataset.race)); // 고르기만 (2026-12-13 사용자: 두 번 눌러 시작하면 잘못 고르기 쉽다) · 시작은 「시작」 단추로
  });
  root.querySelector('.ri-go').addEventListener('click', () => onPick(cur));
  root.querySelector('#rsBack')?.addEventListener('click', onBack);
  root.querySelector('#introAgain')?.addEventListener('click', onIntro);
}
