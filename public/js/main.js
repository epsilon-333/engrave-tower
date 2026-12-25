// 진입점: 화면 전환(광장 ↔ 필드), 입력, 고정 틱 게임 루프
import './softcanvas.js'; // 맨 먼저: 안 보이는 그림판은 메모리에 (렉)
import './fastmath.js';
import { ceremony } from './ui/ceremony.js';
import { WELEM, WELEM_IDS, ELEM_COST, rollElem, elemText } from './data/welem.js';
import { rAtkOf } from './sim/rattack.js';
import { esc, josa } from './text.js';
import { World, DT, overworldBase } from './sim/world.js';
import { SEABED_ZONE, seabedMap } from './data/maps/seabed.js';
import { ARENA_ZONE, ARENA_SETS, buildArena, spawnArenaSet, DUEL_ZONE, buildDuelArena } from './data/maps/arena.js';
import { computeBuild, fitEngravings, SLOTS } from './sim/build.js';
import { Renderer, CORE_COL } from './render/renderer.js';
import { loadAssets, sprite, frames } from './render/assets.js';
import { NPC_ART } from './data/art.js';
import { Hub, renderRaceSelect } from './ui/hub.js';
import { createIntro } from './intro/intro.js';
import { padState, applyPad, padMenu } from './gamepad.js';
import { grantDailyRaceCore, LAB, newSave, newLife, loadSave, writeSave, clearSave, toLoadout, applyRun, refreshQuests, progressQuests, setSaveHook, syncLevel, grantClassEngravings, grantRaceSkills, grantRaceMats, raceSkills, classEngravingFor, setStaleHook, onLocalSave, isStale, FIXED } from './save.js';
import { JOURNALS, newStory } from './data/story.js';
import { codexPoints } from './data/codex.js';
import { TILE, generateField } from './sim/mapgen.js';
import { ENTRANCES, BIOME_LIST, OW } from './data/maps/overworld.js';
import { LABY_ZONE, PALACE_ZONE, buildLabyrinth, buildPalace } from './data/maps/interiors.js';
import { HOUSES, buildHouse } from './data/maps/houses.js';
import { cycleSeed, growPlot } from './sim/life.js';
import { newClock, canSleep, sleepUntilMorning, absMin, clockText } from './sim/time.js';
import { registerCrafted, craftItem, LOOT_RARITY, WTYPES } from './data/crafting.js';
import { registerAllDishes, eatInfo } from './data/cooking.js';
import { LEARN, ABILITIES } from './data/learn.js';
import { CROPS } from './data/goods.js';
import { GOODS, SELL_BONUS, GOOD_CATS } from './data/goods.js';
import { KNACKS, knackTick, hasKnack, newKnack } from './data/knacks.js';
import { net, onNet, netSend, netConnect, netMap, netPos, netLerp } from './net.js';
import { RAIDS, raidWeek, buildRaidArena } from './data/raid.js';
import { SANCTUMS, SANCTUM_MAX, TIER_COST, PERK_TIER, TREASURE_TIER, SHARDS_PER_RELIC, sanctumBonusText, SANCT_LIFE, sanctState, affLevel, AFF_LV, AFF_NAME, AFF_REWARD, trainCap, trainSpec, OWN_TRAIN_CAP, OWN_TRAIN_EASE, GIFT_AFF, GIFTS_PER_DAY, TRAIN_AFF, TRAINS_PER_DAY, sanctQuestDef, FIND_NAME, RACE_SHOP } from './data/sanctums.js';
import { initCloud, cloudSave, cloudSaveNow, cloudDelete, onCloud, cloudLabel, cloud, isClaudePage, login, register, logout, errorText, relogin, setReconnectHandler, markStale, cloudFlushOnHide } from './cloud.js';
import { ECHOES, ZONES, MONSTERS } from './data/monsters.js';
import { RACES, RACE_MIGRATE, pointsAt } from './data/races.js';
import { RACE_STORY } from './data/lore.js';
import { ITEMS, WEAPON_SKILLS, addItem, WCAT_NAME, weaponCat } from './data/items.js';
import './data/weapons.js'; // 탑의 무기 100종을 장비 목록에 올린다
import './data/towergear.js'; // 탑의 방어구 · 장신구 · 부적 30종
import { CC_EXTRA, CLASSES, ENGRAVING_SKILLS, RACE_CLASSES, SKILLS, crossReq, crossOk, handFit, fitText, KIND_NAME, plainDesc, engravingSkillFor } from './data/skills.js';
import { STAT_INFO } from './data/stats.js';
import { bagAdd, SCROLL_SHOP, buyPrice } from './data/goods.js';
import { SPIRITS, SPIRIT_GRADES, SPIRIT_ELEMS, SPIRIT_STAR_MAX, STONE_PRICE, rollSpirit, addSpirit, spiritBuffText, spiritSpecialText, STONE_PRICE_CALLER, CALLER_RATES, spiritLevel, SPIRIT_LV_XP } from './data/spirits.js';
import { spiritIconURL } from './render/spirits.js';
import { getAutoAim, setAutoAim, getNpcAttack, setNpcAttack, opts, setOpt, KEY_ACTIONS, keyFor, keyLabel, logicalKey, bindKey, resetKeys } from './settings.js';
import { witness, opinionText } from './sim/npclife.js';
import { ENGRAVINGS } from './data/engravings.js';
import { gainCore, coreName, coreMul, migrateCores, isRaceCore, migrateBag, MONSTER_CORES, CORE_GOLD } from './data/cores.js';
import { RACE_ART } from './data/art.js';
import { unlockAudio, sfx, startMusic, setMusicMood, stopMusic, getVolume, setVolume } from './audio.js';
import { PORTS, CARGO, CARGO_CAP, destName, buyPrice as portBuy, sellPrice as portSell, noteTrade, rememberPrices, cargoCount, SEA_EVENTS } from './data/trade.js';
import { SHIP_ZONE, buildShipDeck } from './data/maps/ship.js';
import { NOKT_ZONE, buildNoktHaven } from './data/maps/nokt.js';
import { ISLAND_DEFS, islandZone, islandMap } from './data/maps/islands.js';
import { FACTIONS, RANKS, LOYALTY, newPol, titleOf, bounty, OFFICIALS, officialNow, HAPPENINGS, FOES, CULT_LORE, mistClues, MIST_NEED } from './data/politics.js';
import { SHIPS, cargoCap, GUILD_RANKS, guildRank } from './data/trade.js';
import { econOf, econTick, planCaravan, deliver, caravanLost, taxArrived, taxLost, marketGossip, TOWNS } from './data/econ.js';
import { ENG_STEP, ENG_MAX } from './sim/build.js';
import { createClimb } from './ui/climb.js';
import { playPlunge } from './ui/plunge.js';
import { showGuild, showMercs, showParty, guildParty, guildOnCleared, guildActivity, pickMercCores, MERCS_OFF } from './ui/guild.js';
import { mercRoster, ROLES as MERC_ROLES, renameOldMercs } from './data/guild.js';
import { grantHidden, setHiddenSource } from './sim/hidden.js';
import { HIDDEN_BY_ID, TEACHERS, HIDDEN_COUNTS, HIDDEN, hiddenEngId } from './data/hidden.js';
import { JOURNEY, journeyNow, rewardText as journeyReward, GIVERS } from './data/journey.js';
import { PROLOGUE, PRO_N, prologueNow, prologueIndex } from './data/prologue.js';
import { refundRemoved } from './data/removed.js';
import { SKY_GIFT, TALKERS, TALKER_IDS, STATION_TALKER, BOND, THEO_PRICE, bondOf, bondTier, greetLine, chatLine, rumorLine, topicsFor, topicLine, giftDue, giftGold, talkOf, jobOffer, jobState, takeJob, jobProgress, jobDone, payJob, jobGoal, jobWhere } from './data/talk.js';
import { oathScore, newClimbSave, newRun } from './data/climb.js';
import { createTutorial, createGuide, tutFlags, ctlText, firstEngState } from './ui/tutorial.js';
import { createGuidebook } from './ui/guidebook.js';
import { lockText, SYSTEM_NAME, makeLocks, openedBetween, towerBest, isOpen } from './data/unlocks.js';
import { dungeonZone, dungeonCardHtml, dungeonCleared, dungeonLoot } from './ui/dungeons.js';
import { DUNGEONS } from './data/dungeons.js';
// 언어 이름은 그 언어로 (번역되지 않게 한글은 「한국어」 하나뿐)
const LANG_NAMES = { ko: '한국어', en: 'English', zh: '简体中文', ru: 'Русский', es: 'Español' };
// 디버그 핸들: 내 컴퓨터(localhost)나 주소에 ?debug 가 있을 때만 (배포판에서 콘솔 치트가 쉽지 않게)
// 해방되지 않은 체계를 열려고 하면 안내하고 true (data/unlocks.js)
function lockedMsg(kind, id) {
  const t = lockText(save, kind, id); if (!t) return false;
  renderer.banner = { text: `${SYSTEM_NAME[id] || id} · 아직 잠겨 있다`, sub: t, t: 2.6, color: '#c8b0ff' }; sfx('error', { vol: 0.4 });
  return true;
}
const DEBUG = /^(localhost|127\.|192\.168\.|\[::1\])/.test(location.hostname) || new URLSearchParams(location.search).has('debug') || globalThis.__LAB === true;

// 이미 숨은 것을 또 「숨김」으로 쓰면 그때마다 브라우저가 페이지 모양을 다시 셈한다 (장면마다 1ms · 렉) → 바뀔 때만 쓴다 (2026-12-25)
{ const D = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden'); if (D?.set) Object.defineProperty(HTMLElement.prototype, 'hidden', { ...D, set(v) { if (D.get.call(this) !== !!v) D.set.call(this, !!v); } }); }

let save = loadSave();
const titleEl = document.getElementById('title');
// 타이틀 뒤 움직이는 숲 (2026-12-12 · 사용자 영상 0.7배속 · 되풀이): 화면이 바뀌어도(종족 고르기 · 로그인) 끊기지 않게 #title 밖에 하나만 둔다
{
  const wrap = document.createElement('div'); wrap.className = 'title-vid';
  wrap.innerHTML = '<div class="tv-fill"></div><video autoplay muted loop playsinline preload="auto" poster="assets/title_idle.webp?v=4"><source src="assets/title_idle.webm?v=4" type="video/webm"><source src="assets/title_idle.mp4?v=4" type="video/mp4"></video>';
  titleEl.after(wrap);
  const v = wrap.querySelector('video'); v.muted = true;
  const go = () => v.play?.().catch(() => { /* 자동 재생이 막히면 첫 장면 그림 그대로 */ });
  go();
  // 멈추지 않게 (2026-12-12 · 사용자): 타이틀이 숨었다 다시 보이거나 탭을 오가면 브라우저가 영상을 멈춘 채 둔다 · 되풀이 끝에서 디코더가 서기도 한다 → 1초마다 살핀다
  let lastT = -1, still = 0;
  setInterval(() => {
    if (titleEl.hidden || document.hidden) { if (titleEl.hidden && !v.paused) v.pause(); lastT = -1; still = 0; return; }
    if (v.paused || v.ended) { go(); return; }
    if (v.readyState >= 2 && v.currentTime === lastT) { if (++still >= 2) { still = 0; v.currentTime = 0; go(); } } else still = 0;
    lastT = v.currentTime;
  }, 1000);
  v.addEventListener('ended', () => { v.currentTime = 0; go(); });
  v.addEventListener('stalled', () => { if (!titleEl.hidden) { v.load(); go(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !titleEl.hidden) go(); });
  // 게임에 들어가면 멈춘다: 안 보이는 뒤에서 영상을 계속 풀어 게임까지 느려졌다 (2026-12-25 사용자: 렉)
  new MutationObserver(() => { if (titleEl.hidden) v.pause(); else go(); }).observe(titleEl, { attributes: true, attributeFilter: ['hidden'] });
}
const gameEl = document.getElementById('game');
const canvas = document.getElementById('canvas');
const panelEl = document.getElementById('panel');
const overlay = document.getElementById('overlay');
function hideModal() { overlay.hidden = true; paused = false; modal = null; overlay.classList.remove('dlgmode'); clearInterval(dlgTyping); }
const renderer = new Renderer(canvas);
const hub = new Hub(panelEl, () => save, (zone) => { closePanel(); if (zone === '__practice') enterPractice(); else enterZone(zone); }, resetGame, closePanel);
hub.renderer = renderer; // 장비 창 미리보기가 캐릭터 그림을 빌려 그린다
hub.getWorld = () => world;
// ───── 온라인: 바깥 세계에서 다른 사람이 보이고, 채팅하고, 결투하고, 파티 · 길드를 맺는다 ─────
const onlineInfo = () => ({ name: cloud.name || `${RACES[save.race]?.name || ''} 여행자`, race: save.race, cls: save.cls, weapon: save.gear?.weapon, lv: save.level, uid: save.uid, guild: save.netGuild || null, adminKey: (() => { try { return localStorage.getItem('adminKey') || ''; } catch { return ''; } })() });
// 온라인(같은 지도 · 채팅 · 파티 · 결투)은 잠시 끈다 (2026-12-15 사용자: 무료 서버가 터질까 봐 · 혼자 하기로). 다시 켜려면 true
const NET_ON = false;
function goOnline() { if (!NET_ON || isClaudePage() || !save) return; netConnect(onlineInfo); }
// 채팅 창 (Enter로 열고 보낸다)
const chatEl = document.createElement('div');
chatEl.id = 'chat'; chatEl.hidden = true;
chatEl.innerHTML = '<div id="netinfo"></div><div id="chatlog"></div><input id="chatin" maxlength="120" placeholder="말하기 · /p 파티 · /g 길드 · Enter 보내기 · Esc 닫기" hidden>';
document.body.appendChild(chatEl);
const chatLog = chatEl.querySelector('#chatlog'), chatIn = chatEl.querySelector('#chatin'), netInfo = chatEl.querySelector('#netinfo');
function openChat() { chatIn.hidden = false; chatIn.focus(); }
function closeChat() { chatIn.value = ''; chatIn.hidden = true; chatIn.blur(); }
chatIn.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.isComposing || e.keyCode === 229) return; // 한글 조합 중 Enter: 마지막 글자가 빠지거나 남지 않게
  if (e.key === 'Enter') {
    let t = chatIn.value.trim(), ch = 'all';
    const mm = t.match(/^\/(p|g|파|길)\s+/i); // /p 파티 · /g 길드
    if (mm) { ch = /p|파/i.test(mm[1]) ? 'party' : 'guild'; t = t.slice(mm[0].length); }
    if (ch === 'party' && !net.party) renderer.banner = { text: '파티가 없다', t: 1.4, color: '#c8b8a0' };
    else if (ch === 'guild' && !net.guild) renderer.banner = { text: '길드가 없다', t: 1.4, color: '#c8b8a0' };
    else if (t) netSend({ t: 'chat', text: t, ch });
    closeChat();
  }
  else if (e.key === 'Escape') closeChat();
});
// ───── 랭킹 · 운영자 ─────
const RANK_RAID = { golem: '고대 골렘', queen: '서리 여왕', dragon: '화룡왕' };
const fmtTime = (s) => `${Math.floor(s / 60)}분 ${String(Math.round(s % 60)).padStart(2, '0')}초`;
function rankSend() { if (!net.up || !save) return; netSend({ t: 'rankSet', gold: save.gold | 0, tower: Math.max(save.climb?.best || 0, 0), raid: save.raid?.best || {} }); }
onNet('up', () => setTimeout(rankSend, 800));
setInterval(rankSend, 60000);
let rankTab = 'gold';
function showRank() { if (lockedMsg('systems', 'rank')) return; if (!net.up) { renderer.banner = { text: '랭킹', sub: '서버와 이어져 있을 때만 볼 수 있다', t: 2.2, color: '#c8b8a0' }; return; } rankSend(); netSend({ t: 'rankGet' }); }
onNet('rank', (m) => {
  const tabs = [['gold', '돈'], ['tower', '각인의 탑']]; // 레이드는 없앴다 (2026-12-13)
  const list = rankTab === 'gold' ? m.gold : rankTab === 'tower' ? m.tower : m.raid[rankTab] || [];
  const fmt = (v) => rankTab === 'gold' ? `◆ ${v.toLocaleString()}` : rankTab === 'tower' ? `${v}층` : fmtTime(v);
  const rows = list.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)}</td><td class="muted">${RACES[r.race]?.name || ''}</td><td style="text-align:right">${fmt(r.v)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">아직 기록이 없다</td></tr>';
  showModal(`<h2>랭킹</h2><div class="actions">${tabs.map(([k, n]) => `<button class="sm ${k === rankTab ? '' : 'ghost'}" data-rk="${k}">${n}</button>`).join('')}</div>
    <p class="muted">${rankTab in RANK_RAID ? '레이드에 들어간 때부터 보스를 쓰러뜨릴 때까지: 짧을수록 위' : rankTab === 'tower' ? '혼자 · 파티로 오른 가장 높은 층' : '지금 가진 돈'} · 결투 점수는 나중에</p>
    <table style="width:100%">${rows}</table><div class="actions"><button data-close class="ghost">닫기</button></div>`);
  overlay.querySelectorAll('[data-rk]').forEach((b) => (b.onclick = () => { rankTab = b.dataset.rk; netSend({ t: 'rankGet' }); }));
});
onNet('welcome', (m) => { net.admin = !!m.admin; renderer.admin = net.admin; });
function showAdmin() { if (net.admin) netSend({ t: 'adminList' }); }
onNet('adminList', (m) => {
  const rows = m.list.map((o) => `<tr><td>${esc(o.name)}${o.admin ? ' ★' : ''}</td><td>${RACES[o.race]?.name || ''} Lv ${o.lv || 1}</td><td class="muted">${esc(o.map || '-')}${o.map ? ` (${Math.round((o.x || 0) / 16)}, ${Math.round((o.y || 0) / 16)})` : ''}</td><td class="muted">${esc(o.guild)}${o.partyN ? ` · 파티 ${o.partyN}` : ''}</td><td>${o.rank ? `◆${(o.rank.gold || 0).toLocaleString()} · 탑 ${o.rank.tower || 0}` : ''}</td><td><button class="sm ghost" data-ai="${o.id}">자세히</button> <button class="sm" data-ag="${o.id}" data-agn="${esc(o.name)}">무기 주기</button></td></tr>`).join('');
  showModal(`<h2>운영자 · 접속한 사람</h2><p class="muted">지금 ${m.online}명 · 길드 ${m.guilds} · 랭킹 기록 ${m.ranked}</p><table style="width:100%;font-size:0.9em">${rows}</table><div id="adminInfo"></div>
    <p class="muted">접속하지 않은 사람: <input id="agName" placeholder="계정 이름" maxlength="16" style="width:9em"> <button class="sm" id="agByName">무기 주기</button></p>
    <div class="actions"><button id="adRe" class="ghost">새로고침</button><button data-close class="ghost">닫기</button></div>`);
  document.getElementById('adRe').onclick = showAdmin;
  overlay.querySelectorAll('[data-ai]').forEach((b) => (b.onclick = () => netSend({ t: 'adminInfo', id: +b.dataset.ai })));
  overlay.querySelectorAll('[data-ag]').forEach((b) => (b.onclick = () => showGrant({ to: +b.dataset.ag, label: b.dataset.agn })));
  document.getElementById('agByName').onclick = () => { const n = document.getElementById('agName').value.trim(); if (n) showGrant({ name: n, label: n }); };
});
// ───── 운영자 보상: 탑의 무기 · 장비를 골라 준다 (교환이 아니다 · 받은 물건은 교환할 수 없다) ─────
function showGrant(who) {
  const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].towerWeapon || ITEMS[id].towerGear).sort((a, b) => (ITEMS[a].tier || 0) - (ITEMS[b].tier || 0) || (ITEMS[b].rarity || 0) - (ITEMS[a].rarity || 0));
  const opts = ids.map((id) => { const it = ITEMS[id]; return `<option value="${id}">${it.towerWeapon ? '무기' : '장비'} · ${it.tier || '-'}단계 · ${['일반', '희귀', '영웅', '전설', '신화'][it.rarity || 0]} · ${esc(it.name)}</option>`; }).join('');
  showModal(`<h2>보상 주기 · ${esc(who.label)}</h2><p class="muted">운영자 보상 · 교환 불가 · 접속하지 않았으면 다음 접속 때</p>
    <p><input id="agFind" placeholder="이름으로 찾기" style="width:100%"></p><p><select id="agItem" size="10" style="width:100%">${opts}</select></p>
    <p><input id="agNote" placeholder="한마디 (예: 이벤트 1등 보상)" maxlength="80" style="width:100%"></p><p id="agRes" class="muted"></p>
    <div class="actions"><button id="agSend">주기</button><button id="agBack" class="ghost">뒤로</button><button data-close class="ghost">닫기</button></div>`);
  const sel = document.getElementById('agItem');
  document.getElementById('agFind').oninput = (e) => { const q = e.target.value.trim(); for (const o of sel.options) o.hidden = !!q && !o.textContent.includes(q); };
  document.getElementById('agBack').onclick = showAdmin;
  document.getElementById('agSend').onclick = () => {
    if (!sel.value) { document.getElementById('agRes').textContent = '줄 물건을 고르자'; return; }
    netSend({ t: 'adminGrant', ...(who.to != null ? { to: who.to } : { name: who.name }), item: sel.value, note: document.getElementById('agNote').value.trim() });
  };
}
onNet('adminGrantRes', (m) => {
  const el = document.getElementById('agRes'), text = m.ok ? `${m.who}에게 「${ITEMS[m.item]?.name || m.item}」 · ${m.now ? '지금 받았다' : '다음 접속 때 받는다'}${m.kept ? '' : ' (저장 번호가 없어 지금 한 번만)'}` : m.why;
  if (el) el.textContent = text; else renderer.banner = { text: '운영자 보상', sub: text, t: 2.5, color: '#ffd84a' };
});
// 받는 쪽: 가방에 넣고, 교환할 수 없게 묶는다. 같은 보상은 두 번 받지 않는다
const grantWait = [];
function takeGrant(m) {
  if (!save) { grantWait.push(m); return; }
  save.grantsGot ||= [];
  if (!save.grantsGot.includes(m.gid)) {
    const it = ITEMS[m.item];
    if (!it) { netSend({ t: 'grantOk', gid: m.gid }); return; } // 없는 물건: 지운다
    save.grantsGot.push(m.gid); if (save.grantsGot.length > 200) save.grantsGot.shift();
    save.items ||= []; save.bound ||= {};
    const had = save.items.includes(m.item);
    if (!had) save.items.push(m.item);
    save.bound[m.item] = true;
    renderer.banner = { text: `운영자 보상 · ${it.name}`, sub: `${m.note ? m.note + ' · ' : ''}${had ? '이미 가지고 있다' : '가방에 들어왔다 · 장비에서 바꿔 들 수 있다'} · 교환할 수 없다`, t: 4, color: it.rarityColor || '#ffd84a' };
    writeSave(save);
  }
  netSend({ t: 'grantOk', gid: m.gid });
}
onNet('grant', takeGrant);
onNet('adminAsk', (m) => { // 운영자가 내 정보를 본다 (보여 주기만 한다)
  if (!save) return;
  netSend({ t: 'adminReply', to: m.from, info: { level: save.level, race: save.race, cls: save.cls, gold: save.gold, stats: world?.b?.stats || null, gear: Object.fromEntries(Object.entries(save.gear || {}).map(([k, v]) => [k, ITEMS[v]?.name || v])), skills: (world?.b?.skills || []).map((id) => SKILLS[id]?.name || id), tower: save.tower?.max || 0, raid: save.raid?.best || {}, zone: world?.zone?.name || '' } });
});
onNet('adminInfo', (m) => {
  const el = document.getElementById('adminInfo'); if (!el) return; const i = m.info || {}; const num = (v) => Math.round(+v || 0); // 상대 화면이 보낸 값: 숫자만 쓴다 (글자가 끼면 운영자 화면에 코드가 들어간다)
  el.innerHTML = `<div class="skc"><b>${RACES[i.race]?.name || ''} Lv ${num(i.level)}</b> · ${esc(i.zone || '')} · ◆ ${num(i.gold).toLocaleString()} · 탑 ${num(i.tower)}층<div class="muted">장비: ${esc(Object.entries(i.gear || {}).map(([k, v]) => `${k} ${v}`).join(' · ') || '-')}</div><div class="muted">스킬: ${esc((i.skills || []).join(' · ') || '-')}</div>${i.stats ? `<div class="muted">스탯: ${esc(Object.entries(i.stats).map(([k, v]) => `${k} ${Math.round(v)}`).join(' · '))}</div>` : ''}${Object.keys(i.raid || {}).length ? `<div class="muted">레이드: ${Object.entries(i.raid).map(([k, v]) => `${esc(RANK_RAID[k] || '')} ${fmtTime(num(v))}`).join(' · ')}</div>` : ''}</div>`;
});
onNet('chat', (m) => {
  const el = document.createElement('p');
  el.className = m.ch && m.ch !== 'all' ? 'ch-' + m.ch : '';
  el.innerHTML = `${m.ch === 'party' ? '<i>[파티]</i> ' : m.ch === 'guild' ? '<i>[길드]</i> ' : ''}<b>${esc(m.name)}</b> ${esc(m.text)}`;
  chatLog.appendChild(el);
  while (chatLog.children.length > 7) chatLog.firstChild.remove();
  setTimeout(() => el.classList.add('old'), 15000);
});
function onlineBadge() {
  chatEl.hidden = !net.up || gameEl.hidden;
  if (!chatEl.hidden) netInfo.textContent = world?.pvp ? '⚔ 결투 중' : coRun ? `파티 탑 · 같은 층 동료 ${net.players.size}명 · Enter 채팅 (/p 파티)` : world?.zone?.id === 'world' ? (net.players.size ? `온라인 · 근처 ${net.players.size}명 · Enter 채팅` : '') : ''; // 근처에 아무도 없거나 혼자인 곳(탑 · 던전)에서는 글을 띄우지 않는다
  netInfo.hidden = !netInfo.textContent;
}
let lastPP = null;
function onlineTick(dt) {
  if (!NET_ON) return; // 온라인이 꺼져 있으면 할 일이 없다
  if (!world || world.practice) { onlineBadge(); return; }
  const p = world.player, inWorld = world.zone?.id === 'world' && !world.pvp && world.state === 'play';
  const key = inWorld ? 'world' : coKey(); // 바깥 세계 · 파티 탑의 같은 층에서만 서로 보인다
  netMap(key, p.x, p.y);
  if (key) {
    netLerp(dt);
    const moving = !!lastPP && Math.hypot(p.x - lastPP.x, p.y - lastPP.y) > 0.3; lastPP = { x: p.x, y: p.y };
    netPos(p.x, p.y, p.dir, p.swingT > 0 || p.motion ? 'atk' : moving ? 'run' : '');
    world.remotes = [...net.players.values()];
    for (const rp of world.remotes) rp.down = !!coState.get(rp.id)?.down && !!coRun;
    world.myParty = net.party?.id || 0;
    let best = null, bd = 28;
    if (inWorld) for (const rp of world.remotes) { const dd = Math.hypot(rp.x - p.x, rp.y - p.y); if (dd < bd) { bd = dd; best = rp; } }
    world.nearRemote = world.near || world.act ? null : best;
  } else { world.remotes = null; world.nearRemote = null; }
  coTick(dt);
  if ((onlineTick.hudT = (onlineTick.hudT || 0) - dt) <= 0) { onlineTick.hudT = 0.25; partyHudTick(); }
  if (world.pvp && duel) { duelTick(dt); if (world.state === 'pvpDown') { netSend({ t: 'dend', reason: 'down' }); duelOver(false); } } // 쓰러지면 상대에게 알리고 끝
  onlineBadge();
}
// 결투: 신청 → 수락 → 투기장 → 한쪽이 쓰러지면 끝 (잃는 것은 없다)
let duel = null, duelBack = null;
const DUEL_TIME = 180; // 결투 시간 제한 (초)
function inviteDuel(rp) {
  if (rp.duel) return;
  netSend({ t: 'duelInvite', to: rp.id });
  renderer.banner = { text: `${rp.name}에게 결투를 신청했다`, sub: '상대가 받아들이면 투기장으로 간다', t: 2.4, color: '#ff9a7a' };
}
onNet('duelInvite', (m) => {
  if (!world || paused || world.pvp || world.zone?.id !== 'world' || world.state !== 'play') { netSend({ t: 'duelAnswer', to: m.from, ok: false }); return; }
  const close = () => { hideModal(); clearTimeout(t); };
  showModal(`<h2>결투 신청</h2><p><b>${esc(m.name)}</b> (${RACES[m.race]?.name || '?'} · Lv ${m.lv || 1}): 결투 신청이 왔다.</p>
    <p class="muted">1:1 대전. 져도 잃는 것은 없다.</p>
    <div class="actions"><button id="dAcc">받아들인다</button><button id="dDec" class="ghost">거절한다</button></div>`, () => { close(); netSend({ t: 'duelAnswer', to: m.from, ok: false }); });
  const t = setTimeout(() => { if (document.getElementById('dDec')) { close(); netSend({ t: 'duelAnswer', to: m.from, ok: false }); } }, 15000);
  document.getElementById('dAcc').onclick = () => { close(); netSend({ t: 'duelAnswer', to: m.from, ok: true, maxHp: world.d.maxHp }); };
  document.getElementById('dDec').onclick = () => { close(); netSend({ t: 'duelAnswer', to: m.from, ok: false }); };
});
onNet('duelNo', (m) => { renderer.banner = { text: '결투가 열리지 않았다', sub: m.reason, t: 2.4, color: '#c8b8a0' }; });
onNet('duelStart', (m) => enterDuel(m));
const duelFoe = () => (world?.pvp ? world.enemies.find((x) => x.remote) : null);
onNet('duelHp', (m) => { const e = duelFoe(); if (e) { e.maxHp = m.maxHp; e.hp = Math.min(e.hp, m.maxHp); } });
onNet('dstate', (m) => { const e = duelFoe(); if (e) { e.tx = m.x; e.ty = m.y; e.dir = m.dir; e.hp = m.hp; e.maxHp = m.maxHp; } });
onNet('dhit', (m) => { if (world?.pvp && duel) world.pvpHit(m); });
onNet('dproj', (m) => { if (world?.pvp && duel) world.addGhostProjs(m.l); });
onNet('dskill', (m) => { const e = duelFoe(); if (e && SKILLS[m.id]) world.emit({ t: 'text', x: e.x, y: e.y - 30, text: SKILLS[m.id].name, color: '#ffb0a0' }); });
onNet('dend', (m) => { if (duel) duelOver(m.reason === 'draw' ? null : m.loser !== net.id, m.reason); });
onNet('down', () => { if (duel) duelOver(false, 'net'); });
function enterDuel(m) {
  if (world?.zone?.id === 'world') { save.zoneMemory.world = world.exportMemory(); duelBack = { x: world.player.x, y: world.player.y }; }
  hideModal(); closeChat();
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: DUEL_ZONE, zoneId: 'duel', seed: 900 + m.id, map: buildDuelArena(), pvp: { opp: m.opp }, story: save.story, codex: save.codex, ...shared() });
  world.enemies = []; world.camps = []; world.objects = []; world.explored.fill(1); world.milestones = new Set([50, 80, 100]); world.regionSeen.add(0); // 결투장: 탐험 달성 · 보상이 뜨지 않게 // 결투장: 상대만 남긴다 (포탈 · 상자 없음)
  const cx = (world.tw * TILE) / 2, cy = (world.th * TILE) / 2, L = cx - 90, R = cx + 90;
  world.player.x = m.side === 0 ? L : R; world.player.y = cy; world.player.dir = m.side === 0 ? 1 : -1;
  world.addRemote(m.opp, m.side === 0 ? R : L, cy);
  world.player.ccT = 3; // 3초 뒤 시작
  duel = { id: m.id, opp: m.opp, sendT: 0, t: 0 };
  world.pvp.left = DUEL_TIME;
  renderer.setWorld(world);
  renderer.banner = { text: `${josa(m.opp.name, "과", "와")}의 결투`, sub: '3초 뒤 시작 · 대전: 피해 60% · 회복 50% · 보호막 60% · CC 60%', t: 3, color: '#ff9a7a' };
  netSend({ t: 'duelHp', maxHp: world.d.maxHp });
  startMusic('cave', 'combat'); sfx('open'); startLoop();
}
function duelTick(dt) {
  const p = world.player;
  duel.sendT -= dt;
  if (duel.sendT <= 0) { duel.sendT = 0.066; netSend({ t: 'dstate', x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, hp: Math.max(0, Math.round(p.hp)), maxHp: world.d.maxHp }); }
  for (const o of world.pvp.out.splice(0)) netSend(o);
  if (world.projOut?.length) netSend({ t: 'dproj', l: world.projOut.splice(0) }); // 내 투사체를 상대 화면에도
  // 시간 제한: 끝나면 남은 체력 비율이 낮은 쪽이 진다 (진 쪽이 알린다 · 상대가 말이 없으면 이긴 쪽이 알린다)
  if (p.ccT > 0 && duel.t === 0) return; // 시작 전 3초는 세지 않는다
  duel.t += dt; world.pvp.left = Math.max(0, DUEL_TIME - duel.t);
  if (world.pvp.left > 0) return;
  const e = duelFoe(), mine = p.hp / world.d.maxHp, theirs = e ? e.hp / (e.maxHp || 1) : 0;
  if (Math.abs(mine - theirs) < 0.01) { netSend({ t: 'dend', reason: 'draw' }); duelOver(null, 'draw'); }
  else if (mine < theirs) { netSend({ t: 'dend', reason: 'time' }); duelOver(false, 'time'); }
  else if (duel.t > DUEL_TIME + 3) { netSend({ t: 'dend', reason: 'time', win: true }); duelOver(true, 'time'); }
}
function duelOver(win, reason) {
  if (!duel) return;
  const d = duel; duel = null;
  world.state = 'over';
  save.pvp ||= { win: 0, lose: 0 };
  if (reason !== 'net' && win !== null) save.pvp[win ? 'win' : 'lose']++;
  checkCcMissions();
  writeSave(save);
  sfx(win ? 'levelup' : 'error', { vol: 0.6 });
  const why = win === null ? '시간이 다 됐다. 남은 체력이 같다.'
    : reason === 'left' ? (win ? '상대가 결투를 떠났다.' : '결투를 떠났다.')
    : reason === 'net' ? '연결이 끊겼다.'
    : reason === 'time' ? (win ? '시간이 다 됐다. 체력이 더 많이 남았다.' : '시간이 다 됐다. 체력이 더 적게 남았다.')
    : win ? `${esc(josa(d.opp.name, '을', '를'))} 쓰러뜨렸다.` : `${esc(d.opp.name)}에게 졌다.`;
  showModal(`<h2>${win === null ? '무승부' : win ? '승리!' : '패배…'}</h2><p>${why}</p>
    <p class="muted">대전 기록 ${save.pvp.win}승 ${save.pvp.lose}패</p><button data-close>마을로 돌아간다</button>`, () => { hideModal(); enterWorld(duelBack); });
}

// ───── 파티 · 길드: 초대는 화면 오른쪽 위 카드로 (게임을 멈추지 않는다) ─────
const GUILD_COST = 300;
const invitesEl = document.createElement('div'); invitesEl.id = 'invites'; document.body.appendChild(invitesEl);
function inviteCard(html, onYes, onNo, sec = 20) {
  const el = document.createElement('div'); el.className = 'inv';
  el.innerHTML = `${html}<div class="actions"><button data-y>받아들인다</button><button data-n class="ghost">거절한다</button></div>`;
  let done = false;
  const fin = (yes) => { if (done) return; done = true; el.remove(); (yes ? onYes : onNo)?.(); };
  el.querySelector('[data-y]').onclick = () => fin(true);
  el.querySelector('[data-n]').onclick = () => fin(false);
  setTimeout(() => fin(false), sec * 1000);
  invitesEl.appendChild(el); sfx('open', { vol: 0.5, rate: 1.2 });
}
const MAP_NAME = (m) => (!m ? '혼자 있는 곳' : m === 'world' ? '바깥 세계' : m.startsWith('tw') ? `각인의 탑 ${m.split('f')[1]}층` : m);
const RANK_NAME = { leader: '길드장', officer: '부길드장', member: '길드원' };
const myRank = () => net.guild?.members.find((x) => x.me)?.rank;
const isPartyLeader = () => !!net.party && net.party.leader === net.id;
const seenText = (t) => { if (!t) return '오래전'; const m = (Date.now() - t) / 60000; return m < 60 ? `${Math.max(1, Math.round(m))}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`; };
onNet('partyInvite', (m) => inviteCard(`<b>파티 초대</b><p>${esc(m.name)} <small>${RACES[m.race]?.name || ''} · Lv ${m.lv || 1}</small></p>`, () => netSend({ t: 'partyAnswer', to: m.from, ok: true }), () => netSend({ t: 'partyAnswer', to: m.from, ok: false })));
onNet('guildInvite', (m) => inviteCard(`<b>길드 초대</b><p>${esc(m.name)}: 길드 「${esc(m.guild)}」</p>`, () => netSend({ t: 'guildAnswer', to: m.from, ok: true }), () => netSend({ t: 'guildAnswer', to: m.from, ok: false })));
onNet('partyNo', (m) => { renderer.banner = { text: '파티', sub: m.reason, t: 2.2, color: '#c8b8a0' }; });
onNet('guildNo', (m) => { renderer.banner = { text: '길드', sub: m.reason, t: 2.2, color: '#c8b8a0' }; });
onNet('guildMade', (m) => { save.gold = Math.max(0, save.gold - GUILD_COST); writeSave(save); renderer.banner = { text: `길드 「${m.name}」`, sub: '길드를 세웠다 · O 창에서 근처 사람을 초대한다', t: 3, color: '#f0c878' }; sfx('levelup', { vol: 0.5 }); });
onNet('party', (m) => {
  if (!m.id && m.why) renderer.banner = { text: '파티', sub: m.why, t: 2.2, color: '#c8b8a0' };
  if (coRun?.role === 'member' && (!net.party || net.party.leader !== coRun.host)) coSolo('파티장이 파티를 떠났다. 혼자 이어 오른다');
  refreshSocial();
});
onNet('guild', (m) => {
  const g = m.id ? { id: m.id, name: m.name, rank: m.members.find((x) => x.me)?.rank || 'member' } : null;
  if (JSON.stringify(g) !== JSON.stringify(save.netGuild || null)) { save.netGuild = g; writeSave(save); } // 온라인 길드는 netGuild (save.guild는 용병 길드 · 2026-12-04 겹쳐서 났던 버그)
  if (!m.id && m.why) renderer.banner = { text: '길드', sub: m.why, t: 2.2, color: '#c8b8a0' };
  refreshSocial();
});
onNet('down', () => { if (coRun?.role === 'member') coSolo('서버와 연결이 끊겼다. 혼자 이어 오른다'); });

// 가까운 사람 앞에서 G: 결투 · 파티 · 길드
function openMeet(rp) {
  if (lockedMsg('systems', 'social')) return;
  if (rp.duel) { renderer.banner = { text: rp.name, sub: '결투 중이다', t: 1.6, color: '#c8b8a0' }; return; }
  const inParty = !!net.party?.members.some((x) => x.id === rp.id);
  const canParty = !inParty && !rp.party && (!net.party || (isPartyLeader() && net.party.members.length < 4));
  const r = myRank(), canGuild = !!net.guild && (r === 'leader' || r === 'officer') && !rp.gname;
  showModal(`<h2>${esc(rp.name)}</h2><p class="muted">${RACES[rp.race]?.name || ''} · Lv ${rp.lv || 1}${rp.gname ? ` · 길드 「${esc(rp.gname)}」` : ''}${inParty ? ' · 같은 파티' : rp.party ? ' · 다른 파티에 있다' : ''}</p>
    <div class="actions col"><button id="mDuel">결투 신청</button><button id="mTrade">교환 신청</button>${canParty ? '<button id="mParty">파티 초대</button>' : ''}${canGuild ? '<button id="mGuild">길드 초대</button>' : ''}<button data-close class="ghost">닫기</button></div>`);
  const close = hideModal;
  document.getElementById('mDuel').onclick = () => { close(); inviteDuel(rp); };
  document.getElementById('mTrade').onclick = () => { close(); netSend({ t: 'tradeInvite', to: rp.id }); renderer.banner = { text: `${rp.name}에게 교환을 신청했다`, t: 2, color: '#f0c878' }; };
  const bp = document.getElementById('mParty'); if (bp) bp.onclick = () => { close(); netSend({ t: 'partyInvite', to: rp.id }); renderer.banner = { text: `${rp.name}에게 파티 초대를 보냈다`, t: 2, color: '#9fe6a0' }; };
  const bg = document.getElementById('mGuild'); if (bg) bg.onclick = () => { close(); netSend({ t: 'guildInvite', to: rp.id }); renderer.banner = { text: `${rp.name}에게 길드 초대를 보냈다`, t: 2, color: '#f0c878' }; };
}

// ───── 교환: 서로 내놓을 것(골드 · 가방의 물건 · 장비)을 정하고, 둘 다 확정하면 주고받는다 ─────
let trade = null;
const emptyOffer = () => ({ gold: 0, goods: {}, items: [] });
onNet('tradeInvite', (m) => inviteCard(`<b>교환 신청</b><p>${esc(m.name)}</p>`, () => netSend({ t: 'tradeAnswer', to: m.from, ok: true }), () => netSend({ t: 'tradeAnswer', to: m.from, ok: false })));
onNet('tradeNo', (m) => { renderer.banner = { text: '교환', sub: m.reason, t: 2.2, color: '#c8b8a0' }; });
onNet('tradeStart', (m) => { trade = { with: m.with, name: m.name, mine: emptyOffer(), theirs: emptyOffer(), myOk: false, theirOk: false }; showTrade(); });
onNet('tradeOffer', (m) => { if (!trade) return; trade.theirs = m.offer; trade.myOk = false; trade.theirOk = false; showTrade(); });
onNet('tradeConfirm', (m) => { if (!trade) return; trade.theirOk = true; tradeCheck(); });
onNet('tradeCancel', () => { if (!trade) return; trade = null; if (modal) hideModal(); renderer.banner = { text: '교환이 취소됐다', t: 2, color: '#c8b8a0' }; });
onNet('tradeDone', () => {});
const tradeable = () => ({ goods: Object.entries(save.bag || {}).filter(([id, n]) => n > 0 && GOODS[id]), items: (save.items || []).filter((id) => ITEMS[id] && !Object.values(save.gear || {}).includes(id) && id !== 'rustySword' && id !== 'bareHands' && !ITEMS[id].starter && !save.bound?.[id]) }); // 운영자 보상은 교환할 수 없다
const offerText = (o) => [o.gold ? `◆ ${o.gold} 골드` : '', ...Object.entries(o.goods || {}).filter(([, n]) => n > 0).map(([id, n]) => `${GOODS[id]?.name || id} ×${n}`), ...(o.items || []).map((id) => `${ITEMS[id]?.name || id}${o.rf?.[id] ? ` +${o.rf[id]}` : ''}`)].filter(Boolean);
function sendOffer() { trade.myOk = false; trade.theirOk = false; trade.mine.rf = Object.fromEntries(trade.mine.items.map((id) => [id, save.reinforce?.[id] || 0])); netSend({ t: 'tradeOffer', offer: trade.mine }); showTrade(); } // 강화 단계도 함께 넘어간다
function showTrade() {
  if (!trade) return;
  const T = trade, have0 = tradeable();
  // 거르기: 가방은 물건 종류, 장비는 부위, 이름 찾기 (Enter)
  T.fg ||= 'all'; T.fi ||= 'all'; T.q ||= '';
  const q = T.q.trim().toLowerCase(), hit = (name) => !q || name.toLowerCase().includes(q);
  const gCats = [...new Set(have0.goods.map(([id]) => GOODS[id].cat))], iSlots = [...new Set(have0.items.map((id) => ITEMS[id].slot))];
  const have = {
    goods: have0.goods.filter(([id]) => (T.fg === 'all' || GOODS[id].cat === T.fg) && hit(GOODS[id].name)),
    items: have0.items.filter((id) => (T.fi === 'all' || ITEMS[id].slot === T.fi) && hit(ITEMS[id].name)),
  };
  const SLOT_NAME = { weapon: '무기', off: '보조무기', armor: '방어구', acc: '장신구' };
  const chip = (k, v, cur, label) => `<button class="sm ${cur === v ? 'on' : 'ghost'}" data-tf="${k}" data-v="${v}">${label}</button>`;
  const gFilter = gCats.length > 1 ? `<div class="filters">${chip('fg', 'all', T.fg, '전체')}${gCats.map((c) => chip('fg', c, T.fg, GOOD_CATS[c] || c)).join('')}</div>` : '';
  const iFilter = iSlots.length > 1 ? `<div class="filters">${chip('fi', 'all', T.fi, '전체')}${iSlots.map((c) => chip('fi', c, T.fi, SLOT_NAME[c] || c)).join('')}</div>` : '';
  const goodsRows = have.goods.map(([id, n]) => { const k = T.mine.goods[id] || 0; return `<div class="soc-row"><span class="nm">${esc(GOODS[id].name)} <small class="muted">${n}개</small></span><span class="btns"><button class="sm ghost" data-tg="${id}" data-d="-1" ${k ? '' : 'disabled'}>−</button><b>${k}</b><button class="sm ghost" data-tg="${id}" data-d="1" ${k < n ? '' : 'disabled'}>+</button></span></div>`; }).join('');
  const itemRows = have.items.map((id) => { const on = T.mine.items.includes(id); return `<div class="soc-row ${on ? 'on' : ''}"><span class="nm">${esc(ITEMS[id].name)}${save.reinforce?.[id] ? ` +${save.reinforce[id]}` : ''}</span><span class="btns"><button class="sm ${on ? '' : 'ghost'}" data-ti="${id}">${on ? '넣었다' : '넣기'}</button></span></div>`; }).join('');
  const theirs = offerText(T.theirs), mine = offerText(T.mine);
  showModal(`<div class="social" id="tradeBox"><h2>교환 · ${esc(T.name)}</h2>
    <div class="trade-cols"><div><h4>내가 줄 것 ${T.myOk ? '<span class="up">✔ 확정</span>' : ''}</h4><p>${mine.length ? mine.map(esc).join(' · ') : '<span class="muted">아직 없다</span>'}</p>
      <div class="soc-make"><input id="tgold" type="number" min="0" max="${save.gold}" value="${T.mine.gold}" placeholder="골드"><button class="sm" data-tgold>골드 정하기</button></div><small class="muted">가진 골드 ${save.gold}</small>
      <div class="soc-make"><input id="tq" type="search" value="${esc(T.q)}" placeholder="이름으로 찾기 (Enter)"><button class="sm" data-tqgo>찾기</button>${T.q ? '<button class="sm ghost" data-tqx>지우기</button>' : ''}</div>
      <h4>가방</h4>${gFilter}<div class="soc-list trade-list">${goodsRows || `<p class="muted">${have0.goods.length ? '맞는 것이 없다' : '없음'}</p>`}</div><h4>장비 (들고 있지 않은 것)</h4>${iFilter}<div class="soc-list trade-list">${itemRows || `<p class="muted">${have0.items.length ? '맞는 것이 없다' : '없음'}</p>`}</div></div>
    <div><h4>받을 것 ${T.theirOk ? '<span class="up">✔ 확정</span>' : ''}</h4><p>${theirs.length ? theirs.map(esc).join(' · ') : '<span class="muted">아직 없다</span>'}</p></div></div>
    <p class="muted">둘 다 확정하면 주고받는다.</p>
    <div class="actions"><button id="tOk" ${T.myOk ? 'disabled' : ''}>확정</button><button id="tNo" class="ghost">그만두기</button></div></div>`, () => tradeCancel());
  const box = document.getElementById('tradeBox');
  box.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => e.stopPropagation()));
  const tq = document.getElementById('tq'); tq.addEventListener('keydown', (e) => { if (e.key === 'Enter') { trade.q = tq.value; showTrade(); document.getElementById('tq')?.focus(); } });
  box.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || !trade) return;
    if (b.id === 'tOk') { trade.myOk = true; netSend({ t: 'tradeConfirm' }); tradeCheck(); return; }
    if (b.id === 'tNo') { tradeCancel(); return; }
    if (b.dataset.tf) { trade[b.dataset.tf] = b.dataset.v; showTrade(); return; }
    if (b.dataset.tqgo != null) { trade.q = document.getElementById('tq').value; showTrade(); return; }
    if (b.dataset.tqx != null) { trade.q = ''; showTrade(); return; }
    if (b.dataset.tgold != null) { trade.mine.gold = Math.max(0, Math.min(save.gold, Math.floor(+document.getElementById('tgold').value || 0))); sendOffer(); return; }
    if (b.dataset.tg) { const id = b.dataset.tg; trade.mine.goods[id] = Math.max(0, Math.min(save.bag[id] || 0, (trade.mine.goods[id] || 0) + +b.dataset.d)); sendOffer(); return; }
    if (b.dataset.ti) { const id = b.dataset.ti, L = trade.mine.items; trade.mine.items = L.includes(id) ? L.filter((x) => x !== id) : [...L, id]; sendOffer(); }
  };
}
function tradeCancel() { if (trade) netSend({ t: 'tradeCancel' }); trade = null; hideModal(); }
// 둘 다 확정: 내 것을 내주고 상대 것을 받는다 (각자의 화면이 똑같이 한다)
function tradeCheck() {
  if (!trade) return;
  if (!(trade.myOk && trade.theirOk)) { showTrade(); return; }
  const { mine, theirs, name } = trade;
  const okMine = mine.gold <= save.gold && Object.entries(mine.goods).every(([id, n]) => (save.bag[id] || 0) >= n) && mine.items.every((id) => save.items.includes(id));
  if (!okMine) { tradeCancel(); renderer.banner = { text: '교환 실패', sub: '내놓은 물건이 모자라다', t: 2, color: '#ff9a7a' }; return; }
  save.gold += (theirs.gold || 0) - mine.gold;
  for (const [id, n] of Object.entries(mine.goods)) { save.bag[id] -= n; if (save.bag[id] <= 0) delete save.bag[id]; }
  for (const [id, n] of Object.entries(theirs.goods || {})) if (n > 0 && GOODS[id]) save.bag[id] = (save.bag[id] || 0) + n;
  save.items = save.items.filter((id) => !mine.items.includes(id));
  for (const id of mine.items) delete save.reinforce?.[id];
  for (const id of theirs.items || []) if (ITEMS[id]) { const got = addItem(save, id), lv = Math.max(0, Math.min(10, Math.floor(+theirs.rf?.[id] || 0))); if (lv) (save.reinforce ||= {})[got] = lv; } // 같은 것을 이미 가졌어도 낱개로 받는다 (예전엔 사라졌다)
  writeSave(save); cloudSaveNow(save);
  netSend({ t: 'tradeDone' }); trade = null;
  hideModal();
  renderer.banner = { text: `${josa(name, '과', '와')} 교환했다`, sub: offerText(theirs).join(' · ') || '받은 것 없음', t: 3, color: '#f0c878' }; sfx('coin', { vol: 0.7 });
}


// 동료 창 (O): 파티 · 길드
let socialTab = 'party', socialOpen = false;
function showSocial(tab) {
  if (lockedMsg('systems', 'social')) return;
  if (tab) socialTab = tab;
  if (!net.up) { renderer.banner = { text: '온라인이 아니다', sub: '서버와 이어져야 파티 · 길드를 쓸 수 있다', t: 2.2, color: '#c8b8a0' }; return; }
  showModal(`<div id="social" class="social">${socialHtml()}</div>`, () => { hideModal(); socialOpen = false; sfx('close', { vol: 0.4 }); });
  socialOpen = true; bindSocial();
}
function refreshSocial() {
  if (!socialOpen) return;
  const el = document.getElementById('social'); if (!el) { socialOpen = false; return; }
  const keep = {}; el.querySelectorAll('input').forEach((i) => (keep[i.id] = i.value)); // 쓰던 글은 그대로
  el.innerHTML = socialHtml(); bindSocial();
  for (const [id, v] of Object.entries(keep)) { const i = document.getElementById(id); if (i) i.value = v; }
}
function socialHtml() {
  const tabs = `<nav class="soc-tabs"><button data-soc="party" class="${socialTab === 'party' ? 'on' : ''}">파티${net.party ? ` ${net.party.members.length}` : ''}</button><button data-soc="guild" class="${socialTab === 'guild' ? 'on' : ''}">길드</button></nav>`;
  const p = world?.player, near = world?.zone?.id === 'world' && p ? [...net.players.values()].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 6) : [];
  return `<h2>동료</h2>${tabs}${socialTab === 'party' ? partyHtml(near) : guildHtml(near)}<div class="actions"><button data-close class="ghost">닫기</button></div>`;
}
function nearHtml(near, kind) {
  if (!kind) return '';
  near = near.filter((rp) => (kind === 'party' ? !rp.party : !rp.gname)); // 이미 파티 · 길드에 있는 사람은 초대할 수 없다
  if (!near.length) return '<p class="muted">근처에 아무도 없다.</p>';
  return `<h4>근처 사람</h4><div class="soc-list">${near.map((rp) => `<div class="soc-row"><span class="nm"><b>${esc(rp.name)}</b>${rp.gname ? ` <small class="gtag">[${esc(rp.gname)}]</small>` : ''}</span><span class="muted">${RACES[rp.race]?.name || ''} · Lv ${rp.lv || 1}</span><span class="btns"><button class="sm" data-inv="${kind}" data-id="${rp.id}">${kind === 'party' ? '파티 초대' : '길드 초대'}</button></span></div>`).join('')}</div>`;
}
function partyHtml(near) {
  const pt = net.party, lead = isPartyLeader();
  let h = '';
  if (!pt) h += '<p class="muted">파티 없음 · 다른 사람에게 G 또는 아래에서 초대 (4명까지)</p>';
  else {
    h += `<div class="soc-list">${pt.members.map((x) => {
      const me = x.id === net.id;
      const btn = me ? '<button class="sm ghost" data-pact="leave">나가기</button>' : lead ? `<button class="sm ghost" data-pact="lead" data-id="${x.id}">파티장 넘기기</button><button class="sm ghost" data-pact="kick" data-id="${x.id}">내보내기</button>` : '';
      return `<div class="soc-row on"><span class="nm">${x.id === pt.leader ? '<em class="lead">파티장</em> ' : ''}<b>${esc(x.name)}</b>${me ? ' (나)' : ''}</span><span class="muted">${RACES[x.race]?.name || ''} · Lv ${x.lv || 1} · ${MAP_NAME(x.map)}</span><span class="btns">${btn}</span></div>`;
    }).join('')}</div>
      <p class="muted">탑 입구 「파티와 함께 오르기」 · 전리품 · 도감은 모두 · 쓰러져도 층을 깨면 일어난다 · 채팅 /p</p>`;
  }
  return h + nearHtml(near, !pt || (lead && pt.members.length < 4) ? 'party' : null);
}
function guildHtml(near) {
  const g = net.guild;
  if (!g) return `<p class="muted">길드 없음 · 길드 채팅 /g</p>
    <div class="soc-make"><input id="gname" maxlength="12" placeholder="길드 이름 (2~12글자)"><button data-gact="create" ${save.gold >= GUILD_COST ? '' : 'disabled'}>세우기 · ${GUILD_COST} 골드</button></div>
    `;
  const r = myRank(), mng = r === 'leader' || r === 'officer';
  const rows = g.members.map((x) => {
    const me = !!x.me;
    const btn = me ? '<button class="sm ghost" data-gact="leave">나가기</button>'
      : r === 'leader' ? `${x.rank === 'member' ? `<button class="sm ghost" data-gact="officer" data-uid="${x.uid}">부길드장으로</button>` : `<button class="sm ghost" data-gact="member" data-uid="${x.uid}">길드원으로</button>`}<button class="sm ghost" data-gact="leader" data-uid="${x.uid}">길드장 넘기기</button><button class="sm ghost" data-gact="kick" data-uid="${x.uid}">내보내기</button>`
      : r === 'officer' && x.rank === 'member' ? `<button class="sm ghost" data-gact="kick" data-uid="${x.uid}">내보내기</button>` : '';
    return `<div class="soc-row ${x.online ? 'on' : ''}"><span class="nm"><i class="dot"></i><b>${esc(x.name)}</b>${me ? ' (나)' : ''}</span><span class="muted">${RANK_NAME[x.rank]} · ${RACES[x.race]?.name || ''} · Lv ${x.lv || 1}${x.online ? '' : ' · ' + seenText(x.seen)}</span><span class="btns">${btn}</span></div>`;
  }).join('');
  return `<h3 class="gname">「${esc(g.name)}」 <small>${g.members.length}명 · 접속 ${g.members.filter((x) => x.online).length}명</small></h3>
    ${mng ? `<div class="soc-make"><input id="gnotice" maxlength="80" value="${esc(g.notice)}" placeholder="길드 공지"><button class="sm" data-gact="notice">공지 바꾸기</button></div>` : g.notice ? `<p class="gnotice">${esc(g.notice)}</p>` : ''}
    <div class="soc-list">${rows}</div><p class="muted">길드 채팅은 /g</p>${nearHtml(near, mng ? 'guild' : null)}`;
}
function bindSocial() {
  const el = document.getElementById('social'); if (!el) return;
  el.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') el.querySelector(i.id === 'gname' ? '[data-gact="create"]' : '[data-gact="notice"]')?.click(); }));
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => modal?.()));
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.soc) { socialTab = d.soc; refreshSocial(); return; }
    if (d.pact === 'leave') netSend({ t: 'partyLeave' });
    else if (d.pact === 'kick') netSend({ t: 'partyKick', id: +d.id });
    else if (d.pact === 'lead') netSend({ t: 'partyLead', id: +d.id });
    else if (d.inv) { netSend({ t: d.inv === 'party' ? 'partyInvite' : 'guildInvite', to: +d.id }); b.disabled = true; b.textContent = '보냈다'; }
    else if (d.gact === 'create') {
      const name = document.getElementById('gname')?.value.trim() || '';
      if (name.length < 2) { renderer.banner = { text: '길드 이름은 두 글자 이상', t: 1.6, color: '#c8b8a0' }; return; }
      if (save.gold < GUILD_COST) { renderer.banner = { text: `골드가 모자라다 (${GUILD_COST})`, t: 1.6, color: '#c8b8a0' }; return; }
      netSend({ t: 'guildCreate', name });
    } else if (d.gact === 'leave') netSend({ t: 'guildLeave' });
    else if (d.gact === 'kick') netSend({ t: 'guildKick', uid: d.uid });
    else if (d.gact === 'officer' || d.gact === 'member' || d.gact === 'leader') netSend({ t: 'guildRank', uid: d.uid, rank: d.gact });
    else if (d.gact === 'notice') { netSend({ t: 'guildNotice', text: document.getElementById('gnotice')?.value || '' }); renderer.banner = { text: '길드 공지를 바꿨다', t: 1.4, color: '#f0c878' }; }
  };
}

// 파티 체력 (화면 왼쪽): 파티 탑에서는 동료의 체력, 밖에서는 어디 있는지
const partyHud = document.createElement('div'); partyHud.id = 'partyHud'; partyHud.hidden = true; document.body.appendChild(partyHud);
function partyHudTick() {
  const pt = net.party;
  if (!pt || gameEl.hidden || !world) { partyHud.hidden = true; return; }
  partyHud.hidden = false;
  const now = performance.now();
  partyHud.innerHTML = pt.members.filter((x) => x.id !== net.id).map((x) => {
    const cs = coState.get(x.id), live = coRun && cs && now - cs.t < 3000;
    const hp = live ? Math.max(0, Math.min(1, cs.hp / Math.max(1, cs.maxHp))) : null;
    return `<div class="ph ${live && cs.down ? 'down' : ''}"><b>${x.id === pt.leader ? '★ ' : ''}${esc(x.name)}</b>${hp != null ? `<i><s style="width:${Math.round(hp * 100)}%"></s></i>${cs.down ? '<small>쓰러짐</small>' : ''}` : `<small>${MAP_NAME(x.map)}</small>`}</div>`;
  }).join('');
}

// ───── 파티 탑: 파티장의 세계가 몬스터를 움직이고, 동료의 세계는 그 모습을 보여 주며 자기 공격을 보낸다 ─────
let coRun = null;           // { role: 'host' | 'member', host, party, snapT, flushT, meT, lastSnap }
const coState = new Map();  // 동료의 체력 · 쓰러짐 (id → { hp, maxHp, down, f, t })
const coKey = () => (coRun && world?.coop ? (coRun.key || (world.tower ? `tw${coRun.party}f${world.tower.f}` : null)) : null);
const coF = () => coRun?.key || world?.tower?.f; // 같은 곳인지 맞춰 보는 표 (탑은 층 · 던전은 열쇠)
const IDLE_INPUT = { moveX: 0, moveY: 0, aimX: 0, aimY: 0, attack: false, dash: false, interact: false, skill: false, s1: false, s2: false, s3: false, s4: false, wskill: false };
function startCoZone(id) {
  save.zoneSeeds ||= {};
  if (save.zoneSeeds[id] == null) save.zoneSeeds[id] = (Math.random() * 1e9) >>> 0;
  const seed = save.zoneSeeds[id];
  enterInterior(id, 0, null, { role: 'host', seed });
  netSend({ t: 'co', k: 'zstart', id, seed });
  renderer.banner = { text: `${ENTRANCES[id].name} · 파티`, sub: '동료가 받아들이면 같은 던전에 나타난다 · 몬스터는 함께, 상자 · 채집은 각자', t: 3, color: '#9fe6ff' };
}
// ───── 보스 레이드 ─────
function showRaid() {
  const R = (save.raid ||= { clears: {}, week: {} }), wk = raidWeek(), lead = isPartyLeader() && net.party.members.length > 1;
  const cards = Object.entries(RAIDS).map(([id, r]) => `<div class="skc"><div class="c-head"><b style="color:${r.color}">${r.name}</b><span class="role">권장 Lv ${r.rec}</span></div><div class="c-sum">${esc(r.desc)}</div>
    <div class="muted">깬 횟수 ${R.clears[id] || 0}${R.week[id] === wk ? ' · 이번 주 보물상자 받음' : ' · 이번 주 보물상자 남음'}</div>
    <div class="c-act">${lockText(save, 'systems', 'raid:' + id) ? `<span class="muted">${lockText(save, 'systems', 'raid:' + id)}</span>` : `<button class="sm" data-raid="${id}">${lead ? '파티와 들어가기' : '들어가기'}</button>`}</div></div>`).join('');
  showModal(`<h2>레이드 제단</h2><p class="muted">보스 3단계 · 빨간 예고는 피하고 「표식」이 붙으면 동료에게서 떨어진다 · 파티 4명까지 (인원만큼 보스 체력 증가)</p>
    ${net.party && !isPartyLeader() ? '<p class="muted">파티장이 들어가면 함께 간다.</p>' : ''}<div class="skill-row">${cards}</div><div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  overlay.querySelectorAll('[data-raid]').forEach((b) => (b.onclick = () => { hideModal(); const id = b.dataset.raid; if (lead) startCoRaid(id); else enterRaid(id); }));
}
let raidT0 = 0;
function enterRaid(id, co = null) {
  const r = RAIDS[id]; if (!r) return;
  if (world?.zone?.id === 'world') { curInterior = { id: 'raid', x: world.player.x, y: world.player.y }; save.zoneMemory.world = world.exportMemory(); }
  const seed = co?.seed ?? ((Math.random() * 1e9) >>> 0);
  raidT0 = performance.now(); // 처치 시간을 잰다
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: r.zone, zoneId: r.zone.id, seed, map: buildRaidArena(), raid: { id }, coop: co ? { role: co.role } : null, story: save.story, codex: save.codex, ...shared() });
  world.enemies = []; world.camps = []; world.objects = []; world.explored.fill(1); world.milestones = new Set([50, 80, 100]);
  if (co?.role !== 'member') { const b = world.makeEnemy(r.boss, world.map.lair.x * 16 + 8, world.map.lair.y * 16 + 8, { noAffix: true }); b.champion = r.name; b.home = { x: b.x, y: b.y }; world.enemies.push(b); }
  coRun = co ? { role: co.role, host: co.role === 'host' ? net.id : co.host, party: net.party?.id || 0, key: `r${net.party?.id || 0}${id}`, snapT: 0, flushT: 0, meT: 0, lastSnap: performance.now() } : null;
  world.codexStart = codexPoints(save); world.goalNeeds = [];
  renderer.setWorld(world);
  renderer.banner = { text: r.name, sub: '빨간 예고를 보고 피하라 · 「표식」이 붙으면 동료에게서 떨어져라', t: 3.5, color: r.color };
  startMusic('raid', 'combat'); sfx('open'); startLoop();
}
function startCoRaid(id) {
  const seed = (Math.random() * 1e9) >>> 0;
  enterRaid(id, { role: 'host', seed });
  netSend({ t: 'co', k: 'rstart', id, seed });
}
function raidClear(s) {
  const r = RAIDS[s.id], R = (save.raid ||= { clears: {}, week: {} }), wk = raidWeek();
  R.clears[s.id] = (R.clears[s.id] || 0) + 1;
  const took = (performance.now() - raidT0) / 1000, best = (R.best ||= {}); let rec = '';
  if (raidT0 && took > 5) { if (!best[s.id] || took < best[s.id]) { best[s.id] = Math.round(took); rec = ' · 새 기록!'; } rankSend(); }
  const gold = 300 + r.rec * 20, chest = R.week[s.id] !== wk, extra = [];
  save.gold += gold;
  if (chest) { R.week[s.id] = wk; const g2 = 600 + r.rec * 40; save.gold += g2; extra.push(`주간 보물상자: ◆ ${g2}`); }
  writeSave(save); cloudSaveNow(save);
  renderer.banner = { text: `${r.name} 쓰러뜨림!`, sub: `${fmtTime(took)}${rec} · ◆ ${gold}${extra.length ? ' · ' + extra.join(' · ') : ''} · 떨어진 「${GOODS[{ raidGolem: 'golemHeart', raidQueen: 'queenTear', raidDragon: 'dragonCrest' }[r.boss]]?.name}」를 줍자 · 귀환 포탈이 열렸다`, t: 6, color: r.color };
  sfx('levelup', { vol: 0.8 });
  const p = world.player; world.objects.push({ kind: 'portal', x: p.x, y: p.y - 30, label: '귀환 포탈', color: r.color });
}
// 파티 등반: 파티장이 시작하면 동료에게 묻고, 같은 씨앗으로 같은 층에 선다 (보상은 각자 고른다 · 문은 파티장이 고른다)
function startCoClimb(f) {
  const seed = (Math.random() * 1e9) >>> 0;
  climbUi.startClimb(f, { role: 'host', seed });
  netSend({ t: 'co', k: 'cstart', f, seed });
  renderer.banner = { text: `각인의 탑 ${f}층 · 파티 등반`, sub: '동료가 받아들이면 같은 층에 나타난다 · 문은 파티장이 고른다', t: 3, color: '#9fe6ff' };
}
onNet('co', (m) => {
  if (!world) return;
  const fromName = net.party?.members.find((x) => x.id === m.from)?.name || '동료';
  switch (m.k) {
    case 'cstart': { // 파티장이 탑 등반을 시작한다 → 함께 갈지 묻는다
      if (net.party?.leader !== m.from) break;
      const busy = coRun || world.pvp || duel || world.zone?.id !== 'world' || world.state !== 'play' || save.run;
      if (busy) { netSend({ t: 'co', to: m.from, k: 'no', why: save.run ? '혼자 오르던 등반이 있다' : world.zone?.id !== 'world' ? '바깥 세계에 없다' : '다른 일을 하는 중' }); break; }
      inviteCard(`<b>파티 등반</b><p>${esc(josa(fromName, '이', '가'))} 각인의 탑 <b>${m.f}층</b>부터 오른다</p>`, () => {
        if (world.zone?.id !== 'world' || world.state !== 'play' || coRun || save.run) return;
        if (modal) hideModal();
        if (!panelEl.hidden) closePanel();
        climbUi.startClimb(m.f, { role: 'member', seed: m.seed, host: m.from });
      }, () => netSend({ t: 'co', to: m.from, k: 'no', why: '거절했다' }), 25);
      break;
    }
    case 'cclear': // 파티장의 층이 열렸다 → 내 층도 (보상은 각자)
      if (coRun?.role === 'member' && m.from === coRun.host && world.climb?.f === m.f && world.climb.phase === 'fight') world.climbCleared();
      break;
    case 'cfloor': // 파티장이 문을 골랐다 → 함께 다음 층으로 (못 받은 보상은 다음 층에서 고른다)
      if (coRun?.role === 'member' && m.from === coRun.host && world.climb) climbUi.follow(m.door);
      break;
    case 'zstart': { // 파티장이 던전에 들어간다
      if (net.party?.leader !== m.from || !ENTRANCES[m.id]) break;
      const busy = coRun || world.pvp || duel || world.zone?.id !== 'world' || world.state !== 'play';
      if (busy) { netSend({ t: 'co', to: m.from, k: 'no', why: world.zone?.id !== 'world' ? '바깥 세계에 없다' : '다른 일을 하는 중' }); break; }
      inviteCard(`<b>파티 던전</b><p>${esc(josa(fromName, '이', '가'))} <b>${esc(ENTRANCES[m.id].name)}</b>에 들어간다</p>`, () => {
        if (world.zone?.id !== 'world' || world.state !== 'play' || coRun) return;
        if (modal) hideModal();
        if (!panelEl.hidden) closePanel();
        curInterior = { id: m.id, x: world.player.x, y: world.player.y };
        enterInterior(m.id, 0, null, { role: 'member', seed: m.seed, host: m.from });
      }, () => netSend({ t: 'co', to: m.from, k: 'no', why: '거절했다' }), 25);
      break;
    }
    case 'rstart': { // 파티장이 레이드에 들어간다
      if (net.party?.leader !== m.from || !RAIDS[m.id]) break;
      const busy = coRun || world.pvp || duel || world.zone?.id !== 'world' || world.state !== 'play';
      if (busy) { netSend({ t: 'co', to: m.from, k: 'no', why: world.zone?.id !== 'world' ? '바깥 세계에 없다' : '다른 일을 하는 중' }); break; }
      inviteCard(`<b>보스 레이드</b><p>${esc(josa(fromName, '이', '가'))} <b>${esc(RAIDS[m.id].name)}</b>에게 간다</p>`, () => {
        if (world.zone?.id !== 'world' || world.state !== 'play' || coRun) return;
        if (modal) hideModal();
        if (!panelEl.hidden) closePanel();
        enterRaid(m.id, { role: 'member', seed: m.seed, host: m.from });
      }, () => netSend({ t: 'co', to: m.from, k: 'no', why: '거절했다' }), 25);
      break;
    }
    case 'zdown': // 파티장이 아래층으로 → 함께
      if (coRun?.role === 'member' && m.from === coRun.host) {
        if (modal) hideModal();
        enterInterior(m.id, m.depth, { loot: world.loot, discovered: world.discovered, hp: Math.max(world.player.hp, world.d.maxHp * 0.3), codexStart: world.codexStart, rootMemory: world.rootMemory }, { role: 'member', seed: m.seed, host: m.from });
      }
      break;
    case 'no': renderer.banner = { text: `${fromName}: 함께 오르지 않는다`, sub: m.why, t: 2.4, color: '#c8b8a0' }; break;
    case 'me': coState.set(m.from, { hp: m.hp, maxHp: m.maxHp, down: !!m.down, f: m.f, t: performance.now() }); break;
    case 'snap':
      if (coRun && coF() === m.f && world.coop) { world.coApplySnap(m, m.from); if (m.from === coRun.host) coRun.lastSnap = performance.now(); }
      break;
    case 'b': // 묶음: 동료 → 파티장(피해 · 상태이상 · CC …) · 파티장 → 동료(맞았다)
      if (!world.coop || !coRun) break;
      for (const x of m.l || []) { if (x.k === 'hurt') world.coHurt(x); else world.coRecv(x, m.from); } // 누구든: 맞았다 · 내가 맡은 몬스터에 들어온 공격
      break;
    case 'pj': if (coRun && coF() === m.f && world.coop) world.addGhostProjs(m.l); break;
    case 'own': if (coRun?.role === 'member' && m.from === coRun.host && coF() === m.f && world.coop) { world.coSetOwners(m.l || [], net.id); coRun.lastSnap = performance.now(); } break; // 내가 맡을 몬스터
    case 'sync': if (world.coop) world.coop.known.clear(); break; // 늦게 온 동료: 적의 종류부터 다시
    case 'end': if (coRun?.role === 'member' && m.from === coRun.host) { coRun = null; if (modal) hideModal(); world.state = 'play'; renderer.banner = { text: '파티장이 탑을 나갔다', t: 2.4, color: '#c8b8a0' }; endRun('clear'); } break;
    case 'wipe': if (coRun && m.from === coRun.host) coWipe(); break;
    case 'bye': if (coRun?.role === 'host') { world.coop?.mates.delete(m.from); renderer.banner = { text: `${josa(fromName, "이", "가")} 탑을 나갔다`, t: 2, color: '#c8b8a0' }; } break;
  }
});
function coTick(dt) {
  if (!coRun || !world?.coop) return;
  const w = world, p = w.player, now = performance.now(), host = coRun.role === 'host', F = coF();
  if ((coRun.meT -= dt) <= 0) { coRun.meT = 0.25; netSend({ t: 'co', k: 'me', hp: Math.round(p.hp), maxHp: w.d.maxHp, down: p.down ? 1 : 0, f: F }); }
  // 같은 층의 동료 (자리는 지도 중계 · 쓰러짐은 me) — 파티장도 동료도 똑같이: 내가 맡은 몬스터는 내 세계가 움직이고 가까운 사람을 노린다
  const mates = w.coop.mates;
  for (const rp of net.players.values()) {
    if (!net.party?.members.some((x) => x.id === rp.id)) continue;
    let mt = mates.get(rp.id);
    if (!mt) { mt = { id: rp.id, name: rp.name, r: 5, dead: false }; mates.set(rp.id, mt); }
    const cs = coState.get(rp.id);
    mt.x = rp.x; mt.y = rp.y; mt.dead = !!(cs && cs.down && cs.f === F);
  }
  for (const id of [...mates.keys()]) if (!net.players.has(id)) mates.delete(id);
  if (host) {
    w.coScale(1 + mates.size); // 인원수에 따라 난이도
    if ((coRun.ownT -= dt) <= 0 || coRun.ownT == null) { coRun.ownT = 0.5; const l = w.coOwners(net.id); w.coSetOwners(l, net.id); if (mates.size) netSend({ t: 'co', k: 'own', f: F, l }); } // 몬스터마다 가장 가까운 사람이 맡는다
  }
  if ((coRun.knownT -= dt) <= 0 || coRun.knownT == null) { coRun.knownT = 3; w.coop.known.clear(); } // 늦게 온 동료도 몬스터 종류를 알게
  if ((coRun.snapT -= dt) <= 0) { coRun.snapT = 0.1; const s = w.coSnap(); if (mates.size && (s.e.length || s.dead.length || s.ev.length)) netSend({ t: 'co', f: F, ...s }); }
  if (w.projOut?.length) netSend({ t: 'co', k: 'pj', f: F, l: w.projOut.splice(0) }); // 내 투사체를 동료 화면에도
  const by = new Map();
  for (const o of w.coFlush()) { const to = o.to || coRun.host; if (!by.has(to)) by.set(to, []); by.get(to).push(o); }
  for (const [to, l] of by) netSend({ t: 'co', to, k: 'b', l });
  if (host && p.down && w.state === 'play' && [...mates.values()].every((mt) => mt.dead)) { netSend({ t: 'co', k: 'wipe', f: F }); coWipe(); } // 모두 쓰러졌다
  if (!host && now - coRun.lastSnap > 6000 && w.state === 'play') coSolo('파티장의 소식이 끊겼다. 혼자 이어 오른다');
}
// 파티장을 잃은 동료: 꼭두각시였던 몬스터가 스스로 움직이고, 혼자 이어 오른다
function coSolo(why) {
  if (!coRun || !world) return;
  coRun = null;
  if (world.coop) {
    world.coop = null;
    world.player.down = false;
    if (world.player.hp <= 0) world.player.hp = world.d.maxHp * 0.3;
    for (const e of world.enemies) if (e.puppet) { e.puppet = false; e.state = 'chase'; }
    world.projs = world.projs.filter((x) => !x.ghost);
  }
  renderer.banner = { text: '파티 탑이 끝났다', sub: why, t: 3, color: '#c8b8a0' };
}
// 모두 쓰러졌다: 다 같이 탑 밖으로 (쓰러진 것과 같다)
function coWipe() {
  if (!coRun || !world) return;
  coRun = null;
  if (modal) hideModal();
  world.coop = null; world.player.down = false; world.player.hp = 0;
  world.state = 'dead';
  renderer.banner = { text: '파티가 모두 쓰러졌다', t: 3, color: '#ff8a7a' };
}

// ───── 튜토리얼 (ui/tutorial.js) ─────
const tutorial = createTutorial({ hasFood: () => Object.keys(save?.bag || {}).some((k) => save.bag[k] > 0 && eatInfo(k)), save: () => save, world: () => world, paused: () => paused, inHouse: () => !!stash, sfx, writeSave: () => writeSave(save), banner: (b) => { renderer.banner = b; }, controls: (html) => showModal(html),
  follow: () => { const J = journeyNow(save); if (J?.step.to && J.stage === 'do' && !save.follow) save.follow = J.step.id; } });
// 모험 안내서 (ui/guidebook.js · L): 해 보거나 만난 것만 열리는 도움말 책
const guidebook = createGuidebook({ save: () => save, showModal: (h, c) => showModal(h, c), hideModal: () => hideModal(), writeSave: () => writeSave(save), sfx,
  canPractice: () => !!(world && world.zone?.id === 'world' && !world.climb && world.state === 'play'), practice: () => enterPractice() });
// 창을 처음 열 때의 안내: 지금 열린 창 이름
const guide = createGuide({ save: () => save, writeSave: () => writeSave(save), sfx,
  world: () => world, altarSel: () => hub.altarSel, skillPresses: () => skillPresses, banner: (b) => { renderer.banner = b; },
  prepAltar: () => { hub.altarFilter = 'ready'; hub.altarGrade = 0; hub.altarWeapon = 'all'; hub.altarQ = ''; hub.altarView = 'mon'; if (!panelEl.hidden) hub.render(); }, // 첫 각인 안내: 새길 수 있는 것만 보이게
  current: () => {
    if (!overlay.hidden) { const h = overlay.querySelector('h2')?.textContent || ''; return h === '퀘스트' ? 'quest' : h === '설정' ? 'settings' : h.startsWith('떠돌이 상인') ? 'merchant' : null; }
    if (!panelEl.hidden) return 'tab:' + hub.tab;
    if (renderer.bigMap) return 'map';
    if (world?.player?.fish) return 'fishing';
    return null;
  } });

// ───── 각인의 탑 100층 ─────
function showTower() { climbUi.showTowerMenu(); }

// 숙련: 깨달은 순간 (전투 · 생활은 세계가, 요리 · 팔기는 창에서 알린다)
function onKnackLearned(id) {
  const k = KNACKS[id]; if (!k) return;
  if (k.kind === 'skill') learnSkill(k.skill, k.hint);
  else { renderer.calmBanner({ text: `생활 기술 「${k.name}」을(를) 깨달았다`, sub: k.desc, t: 4.5, color: '#c8e8a0' }); sfx('levelup', { vol: 0.6 }); }
  SELL_BONUS.v = hasKnack(save.knack, 'haggler') ? 1.1 : 1;
  writeSave(save);
}
hub.onQuest = () => checkCcMissions();
hub.onKnack = (act, n = 1) => { for (const id of knackTick((save.knack ||= newKnack()), act, Math.random, n)) onKnackLearned(id); };
hub.onCodex = () => { const ups = syncLevel(save); if (ups && world) { world.setBuild(buildNow()); renderer.levelUp(world, save.level, pointsAt(save.level) - pointsAt(save.level - ups)); } };

let skillPresses = 0;
let world = null, paused = false, endTimer = 0, last = 0, acc = 0, modal = null;
// 여정(목표 안내): 등반에서 생긴 일을 기록해 두면 여정이 저장만 보고 판단한다
function journeyEvent(k, d) {
  const c = (save.climb ||= newClimbSave());
  if (k === 'floor' && d.f === (save.run?.startF || 1) && oathScore(save.run?.oath) > 0) c.oathRuns = (c.oathRuns || 0) + 1;
  journeyT = 0;
}
let journeyT = 0;
// 여정 보상 받기: 지금 것(알리러 온 것이면 끝난 것으로) · 그 뒤 이미 끝난 것까지 한꺼번에
function claimJourney() {
  let J = journeyNow(save);
  if (J && J.stage === 'report') J = { ...J, done: true };
  if (!J?.done) return;
  const titles = [], ids = [], sum = { gold: 0 };
  while (J && J.done) {
    const r = J.step.reward || {};
    (save.journey ||= {})[J.step.id] = Date.now();
    if (r.gold) { save.gold += r.gold; sum.gold += r.gold; }
    if (r.potion) { bagAdd(lifeOf(), r.potion, 1); sum.potion = r.potion; }
    if (r.firstMats) { // 첫 각인: 종족의 처음 스킬 각인을 새길 재료를 준다 (새기는 것은 여정 2)
      const gOf = (k) => ENGRAVINGS[classEngravingFor(k)]?.grade || 9, sk = raceSkills(save.race).filter((id) => SKILLS[id] && !SKILLS[id].ult && classEngravingFor(id)).sort((a, b) => Math.abs(gOf(a) - 2) - Math.abs(gOf(b) - 2) || gOf(a) - gOf(b) || (SKILLS[a].unlock || 1) - (SKILLS[b].unlock || 1))[0], eid = sk && classEngravingFor(sk);
      if (eid) { (save.flags ||= {}).firstEng = eid; (save.classEng ||= {})[sk] = eid; (save.engUnlocked ||= {})[eid] = 1; gainCore(save, eid); sum.names = [...(sum.names || []), coreName(eid)]; sum.firstMats = true; }
    }
    if (r.mats) { const eid = grantRaceMats(save, r.mats, world.b.cls); if (eid) sum.names = [...(sum.names || []), coreName(eid)]; } // 종족의 핵 (공명 제단에서 끼운다)
    if (r.skill) { const got = grantRaceSkills(save, r.skill); if (got.length) { sum.skill = (sum.skill || 0) + got.length; if (r.skill === 'ult') sum.ult = 1; sum.names = [...(sum.names || []), ...got.map((e) => ENGRAVINGS[e]?.name)]; } } // 종족 스킬 각인
    titles.push(J.step.title); ids.push(J.step.id);
    const wasFollowing = save.follow === J.step.id;
    J = journeyNow(save);
    if (wasFollowing) save.follow = J?.step.to ? J.step.id : null; // 따라가기는 다음 여정으로 이어진다
  }
  writeSave(save);
  const proDone = ids.map(prologueIndex).filter((i) => i >= 0), proLast = proDone.length ? Math.max(...proDone) : -1; // 첫걸음의 장을 마쳤다
  if (proLast === PRO_N - 1 && save.npcJourney && !save.prologue?.done) { (save.prologue ||= { sec: 0 }).done = Date.now(); writeSave(save); sfx('levelup', { vol: 0.8 }); setTimeout(showPrologueEnd, 1600); return; }
  const rw = `${journeyReward(sum)}${sum.names ? ` · 핵 「${sum.names.join('」 「')}」` : ''}`;
  if (proLast >= 0) renderer.banner = { text: `${PROLOGUE[proLast].name} 완료`, sub: `${rw}${rw ? ' · ' : ''}다음: ${PROLOGUE[proLast + 1]?.goal || J?.step.title || ''}`, t: 4, color: '#f0b848' };
  else renderer.banner = { text: titles.length > 1 ? `여정 완료 ×${titles.length}` : `여정 완료 · ${titles[0]}`, sub: `${rw}${J ? ` · 다음: ${J.step.title}` : ' · 모든 여정을 마쳤다!'}`, t: 4, color: '#e9b85c' };
  sfx('levelup', { vol: 0.6 });

  }
let jobsT = 0;
function journeyTick(dt) {
  renderer.tutActive = !!(save?.tutorial && !save.tutorial.done && world?.zone?.id === 'world'); // 튜토리얼 중에는 작은 지도도 숨긴다 (조작에만 집중)
  if (!save || !world) { renderer.journey = null; return; }
  { // 머리 위 「!」 · 「?」: 지금 여정을 맡기는 사람 (튜토리얼 중에도 보인다)
    const J0 = save.npcJourney ? journeyNow(save) : null, G0 = J0 && J0.stage !== 'do' && GIVERS[J0.step.giver];
    world.questMarks = G0 ? { [G0.mark]: J0.stage === 'talk' ? '!' : '?', ...(G0.station ? { ['station:' + G0.station]: J0.stage === 'talk' ? '!' : '?' } : {}) } : null;
    if (skyGiftDue()) (world.questMarks ||= {}).chief = '!';
    const jr = jobsReady(); // 일거리를 다 했으면 맡긴 사람 머리 위에 「?」
    if (jr.length) { world.questMarks ||= {}; for (const id of jr) for (const k of TALK_MARK[id] || []) world.questMarks[k] ||= '?'; }
  }
  if ((jobsT -= dt) <= 0) { // 맡은 일거리 → HUD (여정 판 아래)
    jobsT = 0.5;
    renderer.jobs = Object.entries(save.jobs || {}).filter(([id, J]) => J && !J.paid && TALKERS[id]).map(([id, J]) => ({ who: TALKERS[id].name, title: jobGoal(J), cur: Math.min(J.n, jobProgress(save, J)), n: J.n, ready: jobDone(save, J), tell: tellTo(TALKERS[id].name) }));
  }
  const P = prologueNow(save); // 첫걸음 (data/prologue.js): 장 이름 · 걸린 시간
  if (P && !paused && world.state === 'play') (save.prologue ||= { sec: 0 }).sec += dt;
  const proInfo = P && { n: P.i + 1, total: PRO_N, name: P.ch.name, count: P.ch.count?.(save) };
  if (save.tutorial && !save.tutorial.done) { renderer.journey = P ? { pro: proInfo, title: P.ch.goal, hint: '', key: P.ch.id === 'wake' ? ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((k) => keyLabel(keyFor(k))).join('') : P.ch.id === 'chief' ? keyLabel(keyFor('KeyG')) : '' } : null; return; } // 튜토리얼 중: 첫걸음 장 이름 · 키 · 목표 (아래 띠는 띄우지 않는다)
  if ((journeyT -= dt) > 0) return;
  journeyT = 0.5;
  if (world.zone?.id === 'world' && world.near?.kind === 'towerDoor' && !save.flags?.towerSeen) (save.flags ||= {}).towerSeen = 1;
  if (skyGiftDue() && world.zone?.id === 'world' && !save.followWhere) { renderer.journey = { tag: '50층 기념', title: '촌장에게 말 걸기', hint: '50층을 넘은 사람에게 줄 것이 있다', target: journeyTarget(GIVERS.chief.to), canFollow: true }; return; } // 50층 기념 이야기가 먼저
  let J = journeyNow(save);
  const FW = save.followWhere; // 「어디서 얻나」에서 켠 따라가기: 여정보다 먼저 화살표
  let fwT = FW && world.zone?.id === 'world' ? journeyTarget(FW.to) : null;
  if (fwT && Math.hypot(fwT.x - world.player.x, fwT.y - world.player.y) < (FW.to.region ? 120 : 40)) { renderer.note(`도착: ${fwT.label || FW.label}`, '#f0b848'); save.followWhere = null; fwT = null; } // 다 왔다
  if (fwT) fwT = { ...fwT, label: `${FW.label} · ${fwT.label}` };
  if (!J) { renderer.journey = fwT ? { title: `${FW.label} 찾으러`, hint: '', target: fwT, canFollow: true } : null; return; }
  if (J.done && !paused && world.state === 'play') { claimJourney(); J = journeyNow(save); if (!J) { renderer.journey = null; return; } } // 끝냈다: 보상 · 다음 목표
  let target = null;
  const G = J.stage !== 'do' && GIVERS[J.step.giver]; // 맡기는 사람에게 가야 하는 때: 화살표는 그 사람에게 (늘)
  const to = G ? G.to : J.step.to, following = G || save.follow === J.step.id; // 따라가기를 켠 여정만 화살표
  if (to && following && world.zone?.id === 'world') target = journeyTarget(to);
  if (target && to.region && J.stage === 'do' && [].concat(to.region).includes(world.map.regionInfo?.[world.map.regions?.[Math.floor(world.player.y / 16) * world.tw + Math.floor(world.player.x / 16)]]?.name)) target = null; // 이미 그 땅에 서 있으면 화살표가 딴 곳을 가리키지 않게
  if (fwT && J.stage === 'do') target = fwT;
  const title = J.stage === 'talk' ? `${G.name}에게 말 걸기` : J.stage === 'report' ? `${G.name}에게 알리기` : J.step.title;
  const hint = J.stage === 'talk' ? `${G.name}이(가) 맡길 일이 있다 (머리 위 「!」 · G로 말 걸기)` : J.stage === 'report' ? `끝냈다: ${J.step.title} · 돌아가서 알리자 (머리 위 「?」)` : J.step.hint;
  renderer.journey = { n: J.i + 1, total: JOURNEY.length, title, hint: ctlText(hint), done: J.done, reward: journeyReward(J.step.reward), target, canFollow: !!to, pro: proInfo && J.step.id === P.ch.id && J.stage === 'do' ? proInfo : proInfo && { ...proInfo, count: null } };
}
// 여정 목적지 → 화살표 자리 (바깥 세계에서만)
let holeHard = false; // 구멍 던전 어려움을 골랐는지 (뛰어드는 동작 동안 기억)
const HOUSE_NAME = { altar: '공명 제단', forge: '대장간', library: '서고', guild: '의뢰소', shop: '잡화점', dojo: '수련장', home: '내 집' };
function journeyTarget(to) {
  if (to.water) { // 낚시: 가장 가까운 물가 (걸어서 설 수 있는 땅 바로 옆의 물)
    const p = world.player, tx0 = Math.floor(p.x / 16), ty0 = Math.floor(p.y / 16);
    for (let r = 1; r < 140; r++) for (let k = 0; k < r * 8; k++) {
      const a = (k / (r * 8)) * Math.PI * 2, tx = Math.round(tx0 + Math.cos(a) * r), ty = Math.round(ty0 + Math.sin(a) * r), x = tx * 16 + 8, y = ty * 16 + 8;
      if (world.isWaterAt(x, y) && !world.isWaterAt(x, y + 16) && !world.solid(x, y + 16)) return { x, y: y + 16, label: '물가' };
    }
    return null;
  }
  if (to.region) { // 지역: 그 지역 한가운데 (여럿이면 가장 가까운 곳)
    const names = [].concat(to.region), p = world.player;
    const L = BIOME_LIST.filter((b) => names.includes(b.name)).map((b) => ({ x: b.x * 16 + 8, y: b.y * 16 + 8, label: b.name }));
    return L.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
  }
  const o = world.objects.find((x) => x.kind === to.kind && (!to.id || x.id === to.id) && (!to.house || x.house === to.house) && (!to.mine || x.race === save.race) && (!to.race || x.race === to.race));
  return o ? { x: o.x, y: o.y, label: to.kind === 'towerDoor' ? '탑' : to.kind === 'npc' ? (GIVERS[to.id]?.name || '') : to.kind === 'entrance' ? (DUNGEONS[to.id]?.name || '') : to.kind === 'sanctum' ? '성지' : to.kind === 'raidAltar' ? '레이드' : HOUSE_NAME[to.house] || '' } : null;
}
// 탑 등반 (본편): 화면과 흐름은 ui/climb.js
const climbUi = createClimb({
  partyMercs: () => guildParty(save), // 길드 용병 (ui/guild.js)
  locked: (sys) => !isOpen(save, 'systems', sys), // 해방되지 않은 체계 (서약)
  save: () => save, world: () => world,
  setWorld: (w, co) => {
    world = w; renderer.setWorld(w);
    coRun = co ? { role: co.role, host: co.role === 'host' ? net.id : co.host, party: net.party?.id || 0, snapT: 0, flushT: 0, meT: 0, lastSnap: performance.now() } : null; // 파티 등반: 파티장의 세계가 몬스터를 움직인다
  },
  coSpec: () => (coRun && world?.climb ? { role: coRun.role, host: coRun.host } : null),
  startCoClimb: (f) => startCoClimb(f),
  onDoor: (door) => { if (coRun?.role === 'host') netSend({ t: 'co', k: 'cfloor', door, f: (save.run?.f || 0) + 1 }); },
  showModal: (html, onClose) => showModal(html, onClose), closeModal: hideModal,
  modalOpen: () => !!modal || !panelEl.hidden,
  banner: (b) => { renderer.banner = b; }, note: (t) => renderer.note(t, '#bfe8ff'),
  floatText: (text, color) => { if (world) world.emit({ t: 'text', x: world.player.x, y: world.player.y - 28, text, color, big: true }); },
  sfx: (n, o) => sfx(n, o), music: (z) => startMusic(z, 'combat'), startLoop: () => startLoop(),
  save0: (now) => { writeSave(save); if (now) cloudSaveNow(save); },
  shared: () => shared(), codexNow: () => codexPoints(save),
  leave: () => { returnTo = null; enterWorld('tower'); },
  fallOut: (r) => fallOut(r),
  beforeClimb: () => { if (world?.zone?.id === 'world') { save.zoneMemory ||= {}; save.zoneMemory.world = world.exportMemory(); } },
  partyLeader: () => isPartyLeader() && net.party.members.length > 1,
  awardHidden: (id) => awardHidden(id),
  onEvent: (k, d) => { journeyEvent(k, d); if (k === 'cleared' && coRun?.role === 'host') netSend({ t: 'co', k: 'cclear', f: d.f }); if (k === 'cleared') { if (world?.player?.down) world.coRevive?.(0.3); checkCcMissions(); const gt = guildOnCleared(save, save.run, d.f, d.kind); if (gt) { renderer.note(gt, '#ffd76a'); writeSave(save); } } },
});

// 하늘 층에서 떨어졌다: 추락 장면 → 탑 바깥 들판에 쿵 → 일어나면 결산 한 줄 (2026-12-23 사용자)
function fallOut(r) {
  returnTo = null;
  const land = () => {
    enterWorld('fall'); renderer.banner = null; // 큰 글은 일어난 뒤 한 줄만
    const p = world.player; p.hp = Math.max(1, Math.round(world.d.maxHp * 0.3)); p.drop = { v: 420, h: 12, sky: true, hold: true };
    p.fellNote = () => { renderer.banner = { text: `${r.f}층에서 떨어졌다`, sub: `가져온 부산물 ${r.keptN}개 · ◆ ${r.gold} · 다음 등반 ${r.next}층부터`, t: 4.5, color: '#bfe8ff' }; if (r.ups) renderer.note(`레벨 업! Lv ${save.level}`, '#ffd76a'); };
    const door = world.objects.find((o) => o.kind === 'towerDoor');
    const aim = () => { const R = renderer, q = R.c.getBoundingClientRect(), s = R.S * q.width / R.c.width; return R.cx == null ? null : { x: q.left + (p.x - R.cx - (R.subX || 0)) * s, y: q.top + (p.y - 4 - R.cy - (R.subY || 0)) * s, s }; }; // 게임 화면에서 내 몸이 보이는 자리 (추락 장면의 끝을 여기에 맞춘다)
    return { map: world.map, x: p.x, y: p.y, tower: { x: door.x, y: door.y }, aim };
  };
  return playPlunge({ race: save.race, sfx, onWhite: land, onEnd: () => { if (world?.player?.drop) world.player.drop.hold = false; } });
}
// 떨어질 자리: 탑에서 스무 칸 안팎 · 둘레가 트인 풀밭
function fallSpot(w) {
  const o = w.objects.find((x) => x.kind === 'towerDoor'); let best = null, bs = -1e9;
  for (let i = 0; i < 160; i++) {
    const a = Math.random() * Math.PI * 2, x = Math.round(o.x / 16 + Math.cos(a) * (17 + Math.random() * 11)) * 16 + 8, y = Math.round(o.y / 16 + 3 + Math.sin(a) * (13 + Math.random() * 9)) * 16 + 8;
    let bad = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (w.tileAt(x + u * 16, y + v * 16) !== 0 || w.blocked(x + u * 16, y + v * 16, 5)) bad += Math.abs(u) < 2 && Math.abs(v) < 2 ? 50 : 1;
    const s = -bad - w.enemies.filter((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 200).length * 8 - (y < o.y - 60 && Math.abs(x - o.x) < 90 ? 60 : 0); // 탑 뒤는 피한다
    if (s > bs) { bs = s; best = { x, y }; }
  }
  return { x: best.x, y: best.y - 24 };
}
setHiddenSource(() => save?.hidden || {}); // 이미 얻은 숨은 각인 (전설 몬스터 · 그림자는 다시 나오지 않는다)
// 숨은 각인: 위업을 채웠다 → 증표 · 칭호 (data/hidden.js · sim/hidden.js). 무엇을 했는지 이때 처음 알려 준다
function awardHidden(id) {
  if (!save) return;
  if (id.startsWith('count:')) { hiddenCount(id.slice(6)); return; }
  if (id.startsWith('teacher:')) { // 40층의 주인: 그 무기 갈래의 스승이 탑 문 옆 방에 나타난다
    const fam = id.slice(8), T = TEACHERS[fam]; save.hidden ||= {};
    if (!T || save.hidden[T.id] || save.hidden.teacher === fam) return;
    save.hidden.teacher = fam; writeSave(save);
    renderer.banner = { text: '누군가 탑 문 앞에서 기다린다', sub: `${T.name} · 탑 문의 「스승의 방」`, t: 6, color: '#ffe8a8' };
    return;
  }
  if (!grantHidden(save, id)) return;
  const h = HIDDEN_BY_ID[id];
  writeSave(save); cloudSaveNow(save);
  sfx('levelup', { vol: 0.8 });
  renderer.banner = { text: `숨은 각인 · 「${h.title}」`, sub: `${h.cond} · 공명 제단에서 「${h.name}」을(를) 새길 수 있다`, t: 6, color: h.color };
  if (world) world.emit({ t: 'text', x: world.player.x, y: world.player.y - 34, text: `칭호 「${h.title}」`, color: h.color, big: true });
}

// 일부러 쌓는 것 (사람 쓰러뜨리기 · 바닷속 숨 막힘 · 피를 먹는 칼로 벤 주인): 다 차면 숨은 각인
function hiddenCount(key) {
  if (!save) return; // 저장이 없을 때 신호가 와도 멈추지 않게
  const c = ((save.hidden ||= {}).c ||= {}); c[key] = (c[key] || 0) + 1;
  const [n, id] = HIDDEN_COUNTS[key] || [];
  if (id && c[key] >= n) awardHidden(id); else writeSave(save);
}
// 스승의 시련이 끝났다
function trialDone(s) {
  const T = TEACHERS[s.fam];
  if (s.ok && T) { awardHidden(T.id); if (save.hidden?.teacher === s.fam) delete save.hidden.teacher; writeSave(save); }
  showModal(`<h2>${esc(T?.name || '스승')}의 시련</h2><p>${s.ok ? `시련을 넘었다. 공명 제단에서 「${esc(HIDDEN_BY_ID[T.id].name)}」을(를) 새길 수 있다.` : '쓰러졌다. 스승은 탑 문 옆 방에서 계속 기다린다.'}</p><div class="actions"><button data-close>탑 문 앞으로</button></div>`, () => { hideModal(); returnTo = null; enterWorld('tower'); });
}

// 누르면 바로 「Loading」을 띄우고 (그려질 틈을 준 뒤) 무거운 일을 한다 — 시작 · 이어하기 · 언어 (2026-12-11 사용자)
const busyEl = () => document.getElementById('busy');
function showBusy() { const b = busyEl(); if (b) b.hidden = false; }
function hideBusy() { const b = busyEl(); if (b) b.hidden = true; }
function busy(fn) { showBusy(); requestAnimationFrame(() => requestAnimationFrame(() => { try { fn(); } finally { requestAnimationFrame(hideBusy); } })); }

function resetGame() { clearSave(); cloudDelete(); save = null; world = null; showRaceSelect(); }

function showRaceSelect() {
  gameEl.hidden = true; titleEl.hidden = false;
  renderRaceSelect(titleEl, (race) => { unlockAudio(); sfx('select'); busy(() => startAs(race)); }, null, () => { sfx('select'); showTitle(); });
  // 종족 카드 미리보기 애니메이션
  const cards = [...titleEl.querySelectorAll('canvas[data-race]')];
  const t0 = performance.now();
  const anim = () => {
    if (titleEl.hidden) return;
    const t = (performance.now() - t0) / 1000; // 화면 주사율과 상관없이 같은 빠르기
    for (const c of cards) {
      const art = RACE_ART[c.dataset.race];
      const hover = c.closest('.race').matches(':hover, .sel');
      const fr = frames(art.base, hover ? 'run' : 'idle');
      const img = sprite(fr[Math.floor(t * (hover ? 10 : 6)) % fr.length], art.tint || '');
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      if (img) g.drawImage(img, (c.width - img.width * 4) / 2, c.height - img.height * 4, img.width * 4, img.height * 4);
    }
    requestAnimationFrame(anim);
  };
  anim();
}

// 종족을 고르면 바로 시작한다 (클래스는 없다): 종족 시작 각인 넷을 Q · E · R · F에 끼우고, 두 갈래의 시작 무기를 모두 받는다
function startAs(race) {
  const cs = RACE_CLASSES(race), c0 = CLASSES[cs[0]];
  const weapons = [...new Set(cs.map((id) => CLASSES[id].weapons[0]))], offs = cs.map((id) => CLASSES[id].off).filter(Boolean);
  const give = (sv) => { sv.items ||= []; for (const id of [...weapons, ...offs]) if (!sv.items.includes(id)) sv.items.push(id); };
  const equipStart = (sv) => { // 시작 각인을 빈 스킬 칸에
    const ids = raceSkills(race).filter((sk) => (SKILLS[sk].unlock || 1) <= 1).map((sk) => sv.classEng?.[sk]).filter(Boolean);
    sv.slots ||= {}; for (const sl of SLOTS.slice(0, 4)) if (!sv.slots[sl]) { const id = ids.shift(); if (id) sv.slots[sl] = id; }
  };
  sfx('levelup');
  if (reGolem) { // 예전 골렘 저장: 종족만 바꾼다
    reGolem = false; delete save.reRace; save.race = race; save.cls = cs[0]; save.style = c0.style; grantClassEngravings(save);
    give(save); (save.gear ||= {}).weapon = c0.weapons[0]; if (c0.off) save.gear.off ||= c0.off; equipStart(save);
    refreshQuests(save); writeSave(save); cloudSaveNow(save); titleEl.hidden = true; enterWorld();
    return;
  }
  save = newSave(race);
  save.cls = cs[0]; save.style = c0.style; save.journeySkills = 1; // 스킬 없이 시작: 첫 각인은 여정 1 · 2로 만든다
  save.items = ['rustySword', 'bareHands']; give(save);
  save.gear = { weapon: c0.weapons[0], ...(c0.off ? { off: c0.off } : {}) };
  save.tutorial = { step: 0 }; // 처음 시작하는 사람은 튜토리얼부터
  save.npcJourney = 1; // 여정은 사람에게서 받는다 (촌장 · 루네 · 브론 · 토비 — 2026-11-18)
  writeSave(save); titleEl.hidden = true; enterWorld(null, true);
}

// 윈도우 실행 파일(desktop/)에서만: 저장하고 게임을 끈다 (서버 저장은 3초까지만 기다린다)
async function quitGame() {
  if (save && world) { writeSave(save); await Promise.race([Promise.resolve(cloudSaveNow(save)).catch(() => {}), new Promise((r) => setTimeout(r, 3000))]); }
  window.__desk.quit();
}
// ───── 타이틀 화면: 게임을 켜면 언제나 여기부터 (로그인은 하고 싶을 때만) ─────
// 뒤에는 사용자가 준 탑 그림(assets/title_bg.webp · 2026-12-11)이 천천히 다가온다
function showTitle() {
  gameEl.hidden = true; titleEl.hidden = false;
  const canLogin = !isClaudePage() && cloud.mode === 'local';
  const acct = cloud.mode === 'account' && !isClaudePage(); // 로그인했으면 Log in → Log out + 옆에 계정 이름
  startMusic('title');
  titleEl.innerHTML = `<div class="title-screen"><div class="title-bg"></div><div class="title-fg">
    <h1>아르케</h1>
    <div class="title-menu">
      <button id="tsGo" class="primary">Start</button>
      ${acct ? `<div class="ts-acct"><button id="tsLogout" class="ghost">Log out</button></div>` : canLogin ? '<button id="tsLogin" class="ghost">Log in</button>' : ''}
      <button id="tsLang" class="ghost" translate="no">Language · ${LANG_NAMES[window.__lang] || 'English'}</button>
      ${window.__desk ? '<button id="tsQuit" class="ghost" translate="no">Exit</button>' : ''}
    </div>
    ${IN_APP ? '<p class="title-warn"><b>앱 안 브라우저</b>: 창을 닫으면 진행이 지워질 수 있다. 「다른 브라우저로 열기」(크롬 · 사파리)나 로그인하면 안전하다.</p>' : ''}
    <p class="title-foot">그래픽 0x72 (CC0) · 효과음 Kenney (CC0) · 글꼴 갈무리 (OFL) · 이펙트 pixelfx (MIT)</p></div></div>`;
  document.getElementById('tsLang').onclick = (ev) => { // 언어: 누르면 목록이 펼쳐지고 고르면 바뀐다 (계정 · 종족을 고르기 전에도 · 단추 글은 늘 영어 「Language」)
    ev.stopPropagation(); sfx('select');
    const old = document.getElementById('tsLangList'); if (old) { old.remove(); return; }
    const box = document.createElement('div'); box.id = 'tsLangList'; box.className = 'ts-lang-list'; box.setAttribute('translate', 'no');
    box.innerHTML = Object.entries(LANG_NAMES).map(([k, v]) => `<button data-lang="${k}" class="${k === window.__lang ? 'on' : ''}">${v}</button>`).join('');
    document.getElementById('tsLang').after(box);
    box.onclick = (e) => { const k = e.target.closest('button')?.dataset.lang; if (!k) return; e.stopPropagation(); if (k === window.__lang) { box.remove(); return; } try { localStorage.setItem('lang', k); } catch { /* 저장소 막힘 */ } showBusy(); location.reload(); };
    setTimeout(() => document.addEventListener('click', function off() { box.remove(); document.removeEventListener('click', off); }), 0);
  };
  const go = () => {
    unlockAudio(); sfx('select');
    try { localStorage.setItem('et-guest', '1'); } catch { /* 무시 */ }
    if (save?.reRace) { reGolem = true; showRaceSelect(); return; } // 예전 골렘족 저장
    if (save) busy(() => { refreshQuests(save); writeSave(save); enterWorld(); }); else firstStart();
  };
  document.getElementById('tsGo').onclick = go;
  if (window.__desk) document.getElementById('tsQuit').onclick = quitGame;
  const li = document.getElementById('tsLogin'); if (li) li.onclick = () => showLogin((remote) => { afterLogin(remote); });
  const lo = document.getElementById('tsLogout'); if (lo) lo.onclick = async () => { sfx('select'); await logout(); clearSave(); save = null; world = null; showTitle(); };
  titleEl.onkeydown = null;
}

// ───── 로그인 화면 (일반 웹 배포용) ─────
function showLogin(onDone) {
  gameEl.hidden = true; titleEl.hidden = false;
  titleEl.innerHTML = `<div class="login">
    <h1>각인의 탑</h1>
    <button class="nt-back" id="lgBack" type="button">◀ 이전</button>
    <p class="muted">계정으로 어느 기기에서든 이어서</p>
    <form id="loginForm" class="login-box" autocomplete="on">
      <label for="lgId">아이디</label>
      <input id="lgId" name="username" autocomplete="username" maxlength="16" placeholder="2~16자 한글·영문·숫자" required>
      <label for="lgPw">비밀번호</label>
      <input id="lgPw" name="password" type="password" autocomplete="current-password" minlength="4" placeholder="4자 이상" required>
      <p id="lgErr" class="err" role="alert"></p>
      <div class="row"><button type="submit" id="lgLogin">로그인</button><button type="button" id="lgReg" class="ghost">회원가입</button></div>
      <button type="button" id="lgGuest" class="link">${window.__desk ? '← 로그인 없이 하기' : '← 로그인 없이 하기 (이 브라우저에만 저장)'}</button>
    </form></div>`;
  const $ = (id) => document.getElementById(id);
  const go = async (fn) => {
    const u = $('lgId').value, p = $('lgPw').value;
    if (!u || !p) { $('lgErr').textContent = '아이디와 비밀번호를 넣는다.'; return; }
    $('lgErr').textContent = ''; $('lgLogin').disabled = $('lgReg').disabled = true;
    try {
      unlockAudio();
      const remote = await fn(u, p);
      sfx('levelup', { vol: 0.5 });
      onDone(remote);
    } catch (e) { $('lgErr').textContent = errorText(e); sfx('error', { vol: 0.5 }); }
    finally { $('lgLogin').disabled = $('lgReg').disabled = false; }
  };
  $('loginForm').onsubmit = (e) => { e.preventDefault(); go(login); };
  $('lgReg').onclick = () => go(register);
  $('lgBack').onclick = () => { sfx('select'); showTitle(); };
  $('lgGuest').onclick = () => { try { localStorage.setItem('et-guest', '1'); } catch { /* 무시 */ } showTitle(); };
  $('lgId').focus();
}

// 퀘스트 창 (J): 의뢰 게시판 · 성지 의뢰를 한눈에
function showQuestLog() {
  tutFlags.panel = true; tutFlags.quest = true;
  const zoneName = (id) => ZONES.find((z) => z.id === id)?.name || '';
  const bar = (v, n) => `<span class="qbar"><i style="width:${Math.min(100, Math.round((v / Math.max(1, n)) * 100))}%"></i></span><small>${Math.min(v, n)} / ${n}</small>`;
  const board = Object.entries(save.jobs || {}).filter(([, J]) => J.taken && !J.paid).map(([id, J]) => { const v = jobProgress(save, J), ok = v >= J.n; return `<div class="qrow ${ok ? 'done' : ''}"><b>${esc(jobGoal(J))}</b> <small class="muted">${esc(TALKERS[id]?.name || '')}${jobWhere(J) ? ` · ${esc(jobWhere(J))}` : ''}</small>
    <div class="qmeta">${bar(v, J.n)}<small>${ok ? `<em class="up">${esc(tellTo(TALKERS[id]?.name || ''))}</em>` : `보수 ◆ ${J.gold}`}</small></div></div>`; }).join('') || '<p class="muted">맡은 일거리 없음 · 마을 사람에게 말을 걸어 「일거리」</p>';
  const sanct = Object.keys(SANCTUMS).map((race) => {
    const st = save.story?.sanct?.[race], cur = st?.cur; if (!cur) return '';
    const d = sanctQuestDef(race, cur.id); if (!d) return '';
    const have = d.kind === 'bring' ? (save.bag?.[d.item] || 0) : d.kind === 'find' ? (cur.found?.length || 0) : (cur.progress || 0);
    const what = d.kind === 'kill' ? `${d.n}마리 처치` : d.kind === 'bring' ? `${GOODS[d.item]?.name} ${d.n}개 가져가기` : `${FIND_NAME[d.look]} ${d.n}개 찾기 (작은 지도에 ◆)`;
    return `<div class="qrow ${have >= d.n ? 'done' : ''}"><b style="color:${SANCTUMS[race].color}">${d.title}</b> <small class="muted">${SANCTUMS[race].name}</small>
      <p class="muted">${d.text}</p><small>${what}</small><div class="qmeta">${bar(have, d.n)}${have >= d.n ? '<small><em class="up">다 했다 · 성지에 돌아가 알리기</em></small>' : ''}</div></div>`;
  }).join('') || '<p class="muted">받은 성지 의뢰 없음</p>';
  const JN = journeyNow(save), jg = save.journey || {};
  const jrows = JOURNEY.map((st, i) => { const done = !!jg[st.id], cur = JN && JN.i === i; if (!done && !cur && i > (JN?.i ?? 0) + 2) return ''; return `<div class="qrow jn ${done ? 'done' : cur ? 'cur' : 'next'}"><b>${done ? '✓' : cur ? '▶' : '·'} ${i + 1}. ${st.title}</b> <small class="muted">${journeyReward(st.reward)}</small>${cur ? `<p class="muted">${st.hint}</p>${st.to ? `<button class="sm ${save.follow === st.id ? 'ghost' : ''}" data-guide="quest-follow" data-follow="${st.id}">${save.follow === st.id ? '그만 따라가기' : '따라가기 · 화살표'}</button>` : ''}` : ''}</div>`; }).join('');
  const jdone = JOURNEY.filter((st) => jg[st.id]).length;
  showModal(`<h2>퀘스트</h2><div class="qlog" data-guide="quest-log"><h3>여정 <small class="muted">${jdone} / ${JOURNEY.length}</small></h3><div class="jlist" data-guide="quest-journey">${jrows}</div><h3>마을 일거리</h3><div data-guide="quest-board">${board}</div><h3>성지 의뢰</h3><div data-guide="quest-sanct">${sanct}</div></div><div class="actions"><button data-close data-guide="quest-close">닫기 (J)</button></div>`);
  document.querySelectorAll('[data-follow]').forEach((b) => (b.onclick = () => { save.follow = save.follow === b.dataset.follow ? null : b.dataset.follow; writeSave(save); journeyT = 0; showQuestLog(); })); // 따라가기: 켠 여정의 목적지를 화면 화살표가 가리킨다
}


// 소개 영상: 화면 전체를 덮고, 끝나거나 건너뛰면 then()
function playIntro(then) {
  const wrap = document.createElement('div'), cv = document.createElement('canvas');
  wrap.className = 'intro-wrap'; wrap.appendChild(cv); document.body.appendChild(wrap);
  try { localStorage.setItem('et-intro-seen', '1'); } catch { /* 무시 */ }
  createIntro(cv, { onDone: () => { wrap.remove(); then(); } }).start();
}
// 처음 온 사람은 소개 영상부터, 본 적이 있으면 바로 종족 고르기
function firstStart() {
  let seen = false; try { seen = !!localStorage.getItem('et-intro-seen'); } catch { /* 무시 */ }
  void seen; showRaceSelect(); // 2026-12-11 사용자: 시작을 눌러도 같은 숲 화면 위에서 (예전 도트 인트로는 건너뛴다)
}

// ───── 저장 지키기: 저장이 조용히 사라지지 않게 ─────
// 1) 같은 브라우저의 다른 창이 더 새 진행을 저장하면 이 창은 멈춘다 (옛 진행으로 서버를 덮어쓰지 않게)
// 2) 시작할 때 서버가 늦어 못 붙었으면 뒤에서 다시 붙는다 → 서버 쪽이 더 새 진행이면 고르게 한다
// 3) 다른 기기 로그인 · 만료로 세션이 끊기면 저장을 버리지 않고 다시 로그인 창을 띄운다
function setupSaveGuards(startStamp = 0) {
  // 창을 닫거나 숨길 때(휴대폰 홈 버튼 · 탭 닫기): 지금 진행을 브라우저에 쓰고 서버에도 바로 보낸다
  const onHide = () => { if (!save || !world || isStale()) return; try { writeSave(save); cloudFlushOnHide(save); } catch (e) { console.warn('닫을 때 저장 실패', e); } };
  addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) onHide(); });
  setStaleHook(() => {
    if (cloud.state === 'stale') return;
    if (cloud.mode !== 'local') markStale(); // 게스트도 이 창의 브라우저 저장은 멈춘다 → 조용히 멈추지 않게 똑같이 알린다
    saveWarn('<b>이 창은 저장이 멈췄다.</b> 다른 창에서 게임 중 · 그 창을 닫고 새로 고치면 다시 저장된다.');
    showModal(`<h2>다른 창에서 게임 중</h2><p>다른 창이 이 계정의 진행을 저장했다. 이 창은 더 저장하지 않는다 (옛 진행으로 덮어쓰지 않게).</p>
      <div class="row"><button id="stReload">이 창에서 이어 하기 (새로고침)</button><button data-close class="ghost">닫기</button></div>`);
    document.getElementById('stReload').onclick = () => location.reload();
  });
  const decide = (remote) => { // 서버 저장과 지금 진행 중 어느 쪽을 남길지
    if (!save) { if (remote) { save = migrateSave(remote); writeSave(save); location.reload(); } return; }
    // 서버 저장이 이 판이 시작한 저장과 같으면(이어서 한 것) 그대로 올린다. 다르면 덮어쓰기 전에 꼭 묻는다
    if (!remote || (remote.updatedAt || 0) === startStamp || (remote.updatedAt || 0) === cloud.syncedAt) { cloudSaveNow(save); return; }
    const when = (t) => new Date(t || 0).toLocaleString('ko-KR');
    showModal(`<h2>서버에 다른 진행이 있다</h2><p>서버: Lv ${remote.level || 1} · ${when(remote.updatedAt)}<br>이 기기: Lv ${save.level || 1} · ${when(save.updatedAt)}</p>
      <div class="row"><button id="svRemote">서버 진행 불러오기</button><button id="svLocal" class="ghost">이 기기 진행으로 서버 덮기</button></div>`);
    document.getElementById('svRemote').onclick = () => { try { localStorage.setItem('engrave-tower-save-v1', JSON.stringify(remote)); } catch { /* 무시 */ } location.reload(); };
    document.getElementById('svLocal').onclick = () => { modal?.(); writeSave(save); cloudSaveNow(save); };
  };
  setReconnectHandler(decide);
  let asked = false;
  const askRelogin = () => {
    asked = true;
    showModal(`<h2>로그인이 풀렸다</h2><p>다른 기기에서 로그인했거나 만료됐다. 진행은 그대로 · 다시 로그인하면 바로 저장된다.</p>
      <form id="rlForm" class="login-box"><label>아이디</label><input id="rlId" value="${esc(cloud.name || '')}" maxlength="16" required><label>비밀번호</label><input id="rlPw" type="password" minlength="4" required><p id="rlErr" class="err"></p><button type="submit">다시 로그인</button></form>`);
    document.getElementById('rlForm').onsubmit = async (e) => {
      e.preventDefault();
      try { const remote = await relogin(document.getElementById('rlId').value, document.getElementById('rlPw').value); asked = false; modal?.(); decide(remote); }
      catch (err) { document.getElementById('rlErr').textContent = errorText(err); }
    };
  };
  // 로그인이 풀리면 다시 로그인 창. 다른 창(대화 · 상점 등)이 그 창을 덮어도 위쪽 경고의 버튼으로 언제든 다시 연다
  onCloud(() => {
    if (cloud.state !== 'expired') { if (asked) { asked = false; saveWarn(''); } return; }
    if (!document.getElementById('rlNow')) { saveWarn('<b>로그인이 풀려 서버에 저장되지 않는다.</b> 진행은 그대로. <button class="sm" id="rlNow">다시 로그인</button>'); document.getElementById('rlNow').onclick = askRelogin; }
    if (!asked) askRelogin();
  });
}

// 로그인 직후: 서버 저장이 있으면 그것, 없으면 지금 브라우저의 진행을 계정으로 올린다
function afterLogin(remote) {
  if (remote) save = migrateSave(remote);
  else if (save && save.acct && save.acct !== cloud.id) { try { localStorage.setItem(`engrave-tower-save-v1-${save.acct}`, JSON.stringify(save)); } catch { /* 무시 */ } save = null; } // 이 브라우저의 진행은 다른 계정 것: 새 계정으로 가져가지 않는다 (지우지 않고 따로 둔다)
  else if (save && cloud.mode !== 'local') cloudSaveNow(save);
  if (save?.reRace) { reGolem = true; titleEl.hidden = false; showRaceSelect(); return; } // 예전 골렘족: 다른 종족을 고른다 (레벨 · 장비 · 돈은 그대로)
  if (save) { refreshQuests(save); writeSave(save); enterWorld(); } else firstStart();
}
let reGolem = false;

// 예전 저장 데이터를 새 구조로 옮긴다 (인간·드워프 → 기사, 없어진 슬롯·무기 정리)
const ADMIN_LEVEL = 100;
function adminKit(sv) { // 운영자: 탑의 무기 · 장비 모두 · 100레벨 (서버가 열쇠를 확인한 뒤에만)
  sv.items ||= [];
  for (const id of Object.keys(ITEMS)) if ((ITEMS[id].towerWeapon || ITEMS[id].towerGear) && !sv.items.includes(id)) sv.items.push(id);
  if ((sv.level || 1) < ADMIN_LEVEL) { sv.points = (sv.points || 0) + pointsAt(ADMIN_LEVEL) - pointsAt(sv.level || 1); sv.level = ADMIN_LEVEL; }
}
onNet('welcome', (m) => { if (m.admin && save) { adminKit(save); writeSave(save); } });
function migrateSave(sv) {
  if (!sv) return sv;
  if (sv.prologue && sv.cores && !Object.keys(FIXED).some((k) => sv[k])) Object.assign(sv, FIXED); // 표시 없이 만들어졌던 새 저장 (아직 한 번도 안 껐다 켠 것)
  if (sv.tower?.max && !sv.climb?.fromOld) { // 예전 탑(시간 등급)에서 오른 층만큼 별빛으로 바꿔 준다
    sv.climb ||= newClimbSave(); sv.climb.fromOld = 1; sv.climb.shards = (sv.climb.shards || 0) + sv.tower.max * 3;
  }
  registerCrafted(ITEMS, sv.crafted);
  registerAllDishes(sv.bag, sv.chest);
  if (RACE_MIGRATE[sv.race]) sv.race = RACE_MIGRATE[sv.race];
  if (sv.race === 'golem') sv.reRace = 1; // 골렘족은 이제 몬스터: 타이틀에서 종족을 다시 고르게 한다
  if (!RACES[sv.race]) sv.race = 'knight';
  if (!sv.statFix2) { // 스탯을 새 규칙으로 다시 센다: 레벨마다 1점
    sv.statFix2 = true;
    const total = Math.max(0, (sv.level || 1) - 1), spent = Object.values(sv.alloc || {}).reduce((a, v) => a + (v || 0), 0);
    if (spent > total) { sv.alloc = {}; sv.points = total; } else sv.points = total - spent;
  }
  const admin = !!net.admin; // 서버가 운영자 열쇠를 확인했을 때만 (이름이 「운영자」라는 것만으로는 아니다)
  { // 바뀐 탑 장비(예전 단계별 장비 tg1Armor …)처럼 이제 없는 장비는 치운다
    sv.items = (sv.items || []).filter((id) => !/^tg\d/.test(id) || ITEMS[id]);
    for (const k of Object.keys(sv.gear || {})) if (/^tg\d/.test(sv.gear[k] || '') && !ITEMS[sv.gear[k]]) sv.gear[k] = null;
  }
  if (!sv.twFix2) { // 상점에서 0원에 사던 탑의 무기 회수: 운영자 말고는 영웅 · 전설 · 신화를 거두고 일반 · 희귀만 남긴다 (나눠 줄 것은 운영자가 교환으로 준다)
    sv.twFix2 = true;
    const bad = admin ? [] : (sv.items || []).filter((id) => ITEMS[id]?.towerWeapon && ITEMS[id].rarity >= 2);
    if (bad.length) {
      sv.items = sv.items.filter((id) => !bad.includes(id));
      for (const k of Object.keys(sv.gear || {})) if (bad.includes(sv.gear[k])) sv.gear[k] = k === 'weapon' ? (sv.items.find((id) => ITEMS[id]?.slot === 'weapon') || 'rustySword') : null;
      if (!sv.items.includes(sv.gear.weapon)) sv.items.push(sv.gear.weapon);
      sv.twTaken = bad.length;
    }
  }
  if (admin) adminKit(sv);
  if (!sv.statFix3) { // 자동 성장 절반 → 레벨마다 1.75점
    sv.statFix3 = true;
    const total = pointsAt(sv.level || 1), spent = Object.values(sv.alloc || {}).reduce((a, v) => a + (v || 0), 0);
    if (spent > total) { sv.alloc = {}; sv.points = total; } else sv.points = total - spent;
  }
  if (sv.gear?.off && ITEMS[sv.gear.off]?.slot !== 'off') delete sv.gear.off; // 보조무기 칸에 든 무기는 뺀다 (2026-12-14 사용자 · 가방에 남는다)
  if (!sv.statFix4) { // 자동 성장 없음 → 레벨마다 2점 (2026-12-13): 찍은 것은 그대로 두고 남은 포인트를 다시 센다
    sv.statFix4 = true;
    const total = pointsAt(sv.level || 1), spent = Object.values(sv.alloc || {}).reduce((a, v) => a + (v || 0), 0);
    if (spent > total) { sv.alloc = {}; sv.points = total; } else sv.points = total - spent;
  }
  if (!sv.statFix5) { // 물리 · 마법 저항 스탯을 없앴다 (2026-12-15): 거기 찍은 포인트는 돌려준다
    sv.statFix5 = true; const a = sv.alloc || {}, back = (a.pres || 0) + (a.mres || 0);
    if (back) { delete a.pres; delete a.mres; sv.points = (sv.points || 0) + back; }
  }
  if (!sv.sanctFix1) { // 지금까지 여러 성지에서 쌓은 수련 단계는 모두 내 종족 성지의 수련으로 옮겨 남긴다
    sv.sanctFix1 = true;
    const S2 = (sv.story ||= {}).sanct ||= {};
    const total = Object.values(S2).reduce((a, x) => a + (x?.train || 0), 0);
    for (const x of Object.values(S2)) if (x) x.train = 0;
    if (total) sanctState(sv.story, sv.race).train = total;
  }
  sv.knack ||= newKnack(); // 숙련 (같은 행동을 세어 두었다가 우연히 깨닫는다)
  sv.uid ||= Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join(''); // 온라인: 길드가 나를 알아보는 번호
  SELL_BONUS.v = hasKnack(sv.knack, 'haggler') ? 1.1 : 1;
  if (sv.slots?.extra) delete sv.slots.extra;
  for (const [old, nw] of [['spiritBranch', 'spiritBow'], ['worldTreeStaff', 'worldTreeBow']]) { // 정령사는 이제 활을 쓴다
    if (sv.items?.includes(old)) sv.items = sv.items.map((id) => (id === old ? nw : id));
    if (sv.gear?.weapon === old) sv.gear.weapon = nw;
    if (sv.reinforce?.[old] != null) { sv.reinforce[nw] = sv.reinforce[old]; delete sv.reinforce[old]; }
  }
  sv.items = (sv.items || []).filter((id) => ITEMS[id]);
  if (!sv.items.includes('rustySword')) sv.items.push('rustySword');
  if (!sv.items.includes('bareHands')) sv.items.push('bareHands'); // 맨손: 누구나 늘 가진다
  sv.gear = { ...(sv.gear || {}) }; if (sv.gear.weapon === 'bareHands' || (sv.gear.weapon && !ITEMS[sv.gear.weapon])) delete sv.gear.weapon; // 무기 칸이 비면 맨손
  for (const k of Object.keys(sv.gear)) if (sv.gear[k] && !ITEMS[sv.gear[k]]) delete sv.gear[k];
  if (!sv.cls || CLASSES[sv.cls]?.race !== sv.race) {
    sv.cls = RACE_CLASSES(sv.race)[0];
    const st = CLASSES[sv.cls].weapons[0];
    if (!sv.items.includes(st)) sv.items.push(st);
  }
  if (sv.skills) sv.skills = sv.skills.filter((id) => id === 'weapon' || SKILLS[id]);
  // 예전 「검과 방패」(한 쌍)는 한손 검이 되었다: 방패를 왼손 장비로 하나 준다 (한 번만)
  if (!sv.splitShield) { sv.splitShield = true; if (sv.items.some((id) => id === 'guardSword' || id === 'bastionBlade') && !sv.items.includes('buckler')) { sv.items.push('buckler'); if (!sv.gear.off && ['guardSword', 'bastionBlade'].includes(sv.gear.weapon)) sv.gear.off = 'buckler'; } }
  if (sv.cls === 'greatsword' && sv.skills) sv.skills = sv.skills.map((id) => (id === 'sweep' && !(sv.learned || []).includes('sweep') ? 'comboSlash' : id)); // 횡베기 → 연속베기
  sv.story ||= newStory(); sv.story.items ||= {}; sv.story.flags ||= {};
  sv.codex ||= {}; sv.codex.kills ||= {}; sv.codex.places ||= {}; sv.codex.journals ||= {}; sv.codex.lore ||= [];
  sv.sanctum ||= {}; sv.relics ||= {}; sv.relicSrc ||= {}; sv.shards ||= {}; sv.reinforce ||= {};
  if (sv.guild && !Array.isArray(sv.guild.members)) { if (sv.guild.id) sv.netGuild = sv.guild; sv.guild = null; } // 예전 온라인 길드 { id, name, rank }가 용병 길드 자리에 있었다
  renameOldMercs(sv.guild); // 용병 이름: 판타지 이름 하나 (2026-12-09)
  { const g = migrateCores(sv, (ex) => (ex.startsWith('hx_') ? hiddenEngId(ex.slice(3)) : null)); if (g) sv.migrateNote = `각인이 「핵」으로 바뀌었다 · 남은 잔향은 금화 ${g}(으)로 바꿨다`; } // 핵 (2026-12-03)
  migrateBag(sv); // 핵 가방 (2026-12-05 · 작업대에서 합치기)
  if (!sv.stone2 && sv.bag?.spiritStone) { const g = sv.bag.spiritStone * STONE_PRICE; sv.gold = (sv.gold || 0) + g; delete sv.bag.spiritStone; sv.migrateNote = `정령석이 없어졌다 · 금화 ${g}`; } sv.stone2 = true; // 한 번만 (정령석은 속성 강화로 다시 쓴다) // 정령 뽑기를 없앴다 (2026-12-15 사용자)
  if (sv.mount) { sv.gold = (sv.gold || 0) + 700; sv.migrateNote = '탈것이 없어졌다 · 금화 700'; } delete sv.mount; // 탈것을 뺐다 (2026-12-25 · 길들일 때 준 짐승 고기 50 값)
  { const g = refundRemoved(sv); if (g) sv.migrateNote = `${sv.migrateNote ? sv.migrateNote + ' · ' : ''}없어진 물건 값 · 금화 ${g}`; } // 부차 기능 정리 (2026-12-25)
  { // 족쇄 철퇴를 없앴다 (2026-12-11 · 사용자): 가진 것은 금화로 돌려주고 · 들고 있으면 맨손 · 용병이 들었으면 그 용병도 맨손
    const GONE = new Set(['shackleFlail', 'rustFlail', 'graveFlail', 'bogFlail', 'stormFlail']);
    for (const [id, rec] of Object.entries(sv.crafted || {})) if (rec?.type === 'flail') { GONE.add(id); delete sv.crafted[id]; }
    const had = (sv.items || []).filter((id) => GONE.has(id));
    if (had.length) { sv.items = sv.items.filter((id) => !GONE.has(id)); sv.gold = (sv.gold || 0) + 900 * had.length; sv.migrateNote = `족쇄 철퇴가 없어졌다 · 금화 ${900 * had.length}(으)로 돌려받았다`; }
    for (const k of Object.keys(sv.gear || {})) if (GONE.has(sv.gear[k])) { if (k === 'weapon') sv.gear.weapon = 'bareHands'; else delete sv.gear[k]; }
    for (const m of sv.guild?.members || []) if (GONE.has(m.weapon)) m.weapon = 'bareHands';
  }
  { // 같은 각인은 하나만: 여러 개 가졌으면 하나만 남기고 나머지는 재료(잔향)로 돌려준다 · 두 칸에 끼워져 있으면 둘째 칸을 뺀다
    sv.owned ||= {}; sv.echoes ||= {}; sv.slots ||= {};
    for (const [id, n] of Object.entries(sv.owned)) if (n > 1 && ENGRAVINGS[id]) sv.owned[id] = 1;
    const seenE = new Set(); for (const k of Object.keys(sv.slots)) { const id = sv.slots[k]; if (!id) continue; if (seenE.has(id)) delete sv.slots[k]; else seenE.add(id); }
    // 같은 스킬을 주는 각인은 스킬 칸에 하나만: 겹친 둘째는 패시브 칸으로(비어 있으면), 아니면 뺀다
    const seenS = new Set();
    for (const k of SLOTS.slice(0, 4)) { const id = sv.slots[k], sk = id && engravingSkillFor(id, sv.race); if (!sk) continue; if (!seenS.has(sk)) { seenS.add(sk); continue; } delete sv.slots[k]; if (!sv.slots[SLOTS[4]]) sv.slots[SLOTS[4]] = id; }
  }
  { // 장비 낱개: 같은 아이디가 여럿이면 둘째부터 'id#2' · 'id#3' (강화가 낱개마다 따로 붙는다) · 장신구 하나가 두 칸에 끼워져 있으면 둘째 낱개로, 없으면 뺀다
    const list = sv.items || [], seen = new Set(); sv.items = [];
    for (const id of list) { if (!seen.has(id)) { seen.add(id); sv.items.push(id); } else addItem(sv, id); }
    const g = sv.gear || {};
    if (g.acc1 && g.acc1 === g.acc2) { const two = `${g.acc1}#2`; if (sv.items.includes(two)) g.acc2 = two; else delete g.acc2; }
  }
  for (const [k, v] of Object.entries(newLife())) sv[k] ||= v;
  sv.time ||= newClock(); sv.effects ||= []; sv.learned ||= []; sv.abilities ||= {}; sv.crafted ||= {}; sv.chest ||= {}; sv.bagCap ||= 30; sv.dishLog ||= {};
  syncLevel(sv);
  sv.slots ||= {};
  if (!sv.noClass && sv.race && RACE_CLASSES(sv.race).length) { // 클래스가 없어졌다: 빈 칸을 채워 주던 클래스 스킬 대신, 가진 종족 각인을 빈 스킬 칸에 (예전에 쓰던 스킬부터 · 가벼운 것부터)
    sv.noClass = true; grantClassEngravings(sv);
    const used = new Set(Object.values(sv.slots)), had = (sv.skills || []).filter((id) => id !== 'weapon');
    const cand = raceSkills(sv.race).map((sk) => [sk, sv.classEng?.[sk]]).filter(([, e]) => e && ENGRAVINGS[e] && !used.has(e) && (sv.owned?.[e] || 0) > 0)
      .sort((a, b) => ((had.includes(b[0]) - had.includes(a[0])) || (ENGRAVINGS[a[1]].load - ENGRAVINGS[b[1]].load)));
    for (const sl of SLOTS.slice(0, 4)) if (!sv.slots[sl] && cand.length) sv.slots[sl] = cand.shift()[1];
  }
  fitEngravings(sv, toLoadout); // 각인 칸: 부하 한도(25)를 넘으면 뒤 칸부터 뺀다
  return sv;
}

const buildNow = () => (world?.climb && save?.run ? climbUi.buildFor(save.run) : computeBuild(toLoadout(save))); // 등반 중이면 탑의 가호 · 서약까지
// 생활 데이터: 저장의 같은 객체를 세계에 넘긴다 (캐고 · 베고 · 낚고 · 키운 것이 곧바로 저장에 남는다)
const lifeOf = () => ({ get knack() { return (save.knack ||= newKnack()); }, bag: save.bag, tools: save.tools, nodes: save.nodes, chopped: save.chopped, farm: save.farm, fishLog: save.fishLog, artifacts: save.artifacts, farmOpts: save.farmOpts, chest: save.chest, get cap() { return save.bagCap || 30; }, get quickFood() { return save.quickFood; } });
// 세계마다 함께 넘기는 저장 객체: 생활 · 하루의 시간 · 오래가는 효과(음식 · 잠)
const shared = () => ({ life: lifeOf(), clock: save.time, persist: save.effects, minions: (save.minions ||= []), npcMem: (save.npcMem ||= {}) });


// 바깥 세계 (2D 오픈월드): 마을에서 시작해 어디로든 간다. at: 'cave' · 'tower'면 그 입구 앞에서
let returnTo = null, curInterior = null; // curInterior: 지금 들어가 있는 입구 { id, x, y }
let stash = null; // 집 안에 있는 동안 바깥 세계를 그대로 보관해 둔다 { world, door }
function enterWorld(at = null, first = false) {
  if (save) while (grantWait.length) takeGrant(grantWait.shift()); // 저장을 불러오기 전에 온 운영자 보상
  if (!at && save.atIsland && ISLAND_DEFS[save.atIsland]) { enterIsland(save.atIsland); return; }
  goOnline();
  { const el = document.getElementById('practicePanel'); if (el) el.hidden = true; }
  save.zoneMemory ||= {};
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zoneId: 'world', seed: 77, memory: save.zoneMemory.world, story: save.story, codex: save.codex, ...shared() });
  fieldMercs();
  world.respawnPending = !at && !first;
  worldExtras(world);
  if (!save.villageMapped) { // 바람결 마을은 처음부터 지도에 (안 가 본 까만 칸이 아니게 · 2026-12-12 사용자)
    const V = OW.VILLAGE;
    for (let y = V.y - 20; y <= V.y + 16; y++) for (let x = V.x - 32; x <= V.x + 42; x++) { const i = y * world.tw + x; if (i >= 0 && i < world.explored.length && !world.explored[i]) { world.explored[i] = 1; world.revealed.push(i); } }
    world.revealed.push(-1); save.villageMapped = 1;
  }
  world.codexStart = codexPoints(save);
  const door = at === 'fall' ? fallSpot(world) : at && typeof at === 'object' ? at : at === 'tower' ? world.objects.find((o) => o.kind === 'towerDoor') : null;
  if (door) { world.player.x = door.x; world.player.y = door.y + 24; world.reveal(true); }
  for (const o of world.objects) if (o.kind === 'relic' && save.relicSrc?.[o.rid]) o.opened = true; // 이미 주운 성물
  curInterior = null; stash = null;
  world.questReady = jobsReady().length > 0;
  returnTo = null;
  renderer.setWorld(world);
  startMusic('plaza'); regionMusic.last = null;
  startLoop();
  if (first && save.npcJourney) showDream();
  else if (first || !save.owTutorial) showWorldIntro();
  else if (!save.lifeIntro) showLifeIntro();
}
// 마을의 집: 문으로 들어가면 방 안 (바깥 세계는 그대로 멈춰 둔다)
function enterHouse(id, door) {
  stash = { world, door };
  keepMercs();
  world = new World({ build: buildNow(), mode: 'plaza', seed: 1, map: buildHouse(id), ...shared() });
  world.questReady = jobsReady().length > 0;
  renderer.setWorld(world);
  renderer.banner = { text: HOUSES[id].name, sub: `${HOUSES[id].owner}의 집 · 아래쪽 문으로 나간다`, t: 2.2, color: '#f6dfae' };
  sfx('open', { vol: 0.5 });
  startLoop();
}
// 바닷속: 물 위의 그 자리에서 내려가고, 떠오르면 그 자리 물 위로 (바깥 세계는 그대로 두고 다녀온다)
let seaStash = null, seaChunks = null;
function enterSeabed(x, y) {
  const ow = world;
  save.zoneMemory ||= {};
  save.zoneMemory.world = ow.exportMemory();
  seaStash = { world: ow };
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: SEABED_ZONE, zoneId: 'seabed', seed: 91, map: seabedMap(overworldBase()), memory: save.zoneMemory.seabed, story: save.story, codex: save.codex, ...shared() });
  world.player.x = x; world.player.y = y; world.player.hp = ow.player.hp; world.player.res = ow.player.res;
  world.loot = ow.loot; world.discovered = ow.discovered; world.codexStart = ow.codexStart;
  world.reveal(true);
  if (seaChunks) { world._chunks = seaChunks.c; world._decoBuckets = seaChunks.d; }
  renderer.setWorld(world);
  seaChunks = { c: world._chunks, d: world._decoBuckets };
  renderer.banner = { text: '바닷속', sub: world.player.buffs.waterBreath ? '수중 호흡: 숨이 줄지 않는다 · G로 떠오른다' : '숨이 다 떨어지기 전에 G로 떠오른다 · 거품 구멍에서 숨을 채운다', t: 3.4, color: '#7ad8ff' };
  startMusic('palace');
  sfx('drop', { vol: 0.7, rate: 0.6 });
  startLoop();
}
function exitSeabed(x, y, forced) {
  save.zoneMemory.seabed = world.exportMemory();
  const sea = world, ow = seaStash?.world;
  seaStash = null;
  if (!ow) { enterWorld({ x, y: y - 24 }); return; }
  world = ow;
  world.player.x = x; world.player.y = y; world.player.hp = sea.player.hp; world.player.res = sea.player.res; world.player.dashT = 0;
  world.signals.length = 0; world.events.length = 0;
  world.setBuild(buildNow()); world.applyPersist();
  renderer.setWorld(world);
  renderer.banner = forced ? { text: '숨이 차서 물 위로 올라왔다', sub: '거품 구멍 가까이에 있으면 숨이 다시 찬다', t: 3, color: '#8ccfc9' } : null;
  startMusic('plaza');
  sfx('drop', { vol: 0.6, rate: 1.3 });
  startLoop();
}
function exitHouse() {
  if (!stash) { enterWorld(); return; }
  const { world: ow, door } = stash;
  stash = null;
  world = ow;
  world.player.x = door.x; world.player.y = door.y + 6; world.player.dashT = 0;
  world.signals.length = 0; world.events.length = 0;
  world.setBuild(buildNow());
  world.applyPersist();
  world.questReady = jobsReady().length > 0;
  renderer.setWorld(world);
  renderer.banner = null;
  sfx('close', { vol: 0.5 });
  startLoop();
}
// 새 게임: 꿈(도트 장면 · 탑 빛 · 성인이 되기 전날 밤) → 바람결 마을 내 집에서 눈을 뜬다 (촌장이 문 앞에서 기다린다). 아무 키나 누르면 건너뛴다
function showDream() {
  save.owTutorial = 1; save.lifeIntro = 1; writeSave(save);
  // 꿈 영상은 없앴다 (2026-12-13 사용자) · 바로 내 집에서 눈뜬다
  const hd = world.objects.find((o) => o.kind === 'door' && o.house === 'home');
  if (hd) enterHouse('home', hd);
  playWakeVideo();
}
// 눈뜨기 영상 (2026-12-13 · 사용자 영상 art/source/wake_ceiling.mp4를 속도 조절: 천장 → 한 번 깜박 → 고개를 돌려 방): 누르면 건너뛴다
function playWakeVideo() {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#000;transition:opacity .7s;opacity:1';
  const v = document.createElement('video');
  v.src = 'assets/wake.mp4'; v.muted = true; v.playsInline = true; v.autoplay = true;
  v.style.cssText = 'width:100%;height:100%;object-fit:cover;image-rendering:auto';
  box.appendChild(v); document.body.appendChild(box);
  let done = false;
  const end = () => { if (done) return; done = true; box.style.opacity = '0'; setTimeout(() => box.remove(), 750); removeEventListener('keydown', end, true); };
  v.onended = end; v.onerror = end; box.onclick = end; addEventListener('keydown', end, true);
  v.play()?.catch(end);
}
function showWorldIntro() {
  save.owTutorial = 1; writeSave(save);
  showModal(`<h2>각인의 탑</h2>
    <div class="tut intro-short">
      <p class="big">섬 한가운데, <b>각인의 탑</b> 꼭대기의 빛이 꺼져 간다.</p>
      <p>사냥해서 핵을 모으고, 공명 제단에서 끼워 탑을 오른다.</p>
      <p>마을 사람들에게 말을 걸면 일거리를 맡긴다.</p>
      <p>할 일은 <b>여정</b>(J)과 화면 가장자리의 <b>화살표</b>가 알려 준다.</p>
      <p class="keys">WASD 이동 · 좌클릭 공격 · 우클릭 무기 기술 · Q·E·R·F 스킬 · Space 구르기 · G 상호작용 · M 지도 · Esc 메뉴</p>
    </div>
    <button data-close>모험 시작</button>`);
  save.lifeIntro = 1;
}
// 첫걸음(프롤로그) 끝: 걸린 시간 · 다음에 해 볼 것 셋 · 나머지는 모험 안내서 (2026-12-09)
function showPrologueEnd() {
  const sec = Math.round(save.prologue?.sec || 0), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
  const kills = Object.values(save.codex?.kills || {}).reduce((a, n) => a + (+n || 0), 0);
  const cores = Object.keys(save.codex?.cores || {}).length;
  const bk = ' <kbd>L</kbd>';
  showModal(`<h2>첫걸음 완료</h2>
    <div class="tut pro-end">
      <div class="pro-stats"><span><b>${mm}:${ss}</b>걸린 시간</span><span><b>${kills}</b>쓰러뜨린 적</span><span><b>${cores}</b>모은 핵</span></div>
      <h4>다음에 해 볼 것</h4>
      <ul class="pro-next">
        <li>탑 10층 주인 쓰러뜨리기</li>
        <li>섬을 돌아다니며 새 핵 모으기</li>
        <li>마을 사람에게 말 걸고 일거리 맡기</li>
      </ul>
      <p class="pro-more">더 궁금한 건 모험 안내서에서${bk}</p>
    </div>
    <div class="row"><button data-gbopen>모험 안내서 열기</button><button data-close>계속하기</button></div>`);
  document.querySelector('[data-gbopen]')?.addEventListener('click', () => { hideModal(); guidebook.open(); });
}
// 생활 기능 안내 (이미 바깥 세계 안내를 본 저장에 한 번)
function showLifeIntro() {
  save.lifeIntro = 1; writeSave(save);
  showModal(`<h2>바람결 마을의 새 소식</h2>
    <div class="tut">
      <p><b>집</b>에 들어갈 수 있다 · 마을 왼쪽 아래에 <b>잡화점</b></p>
      <p><b>캐기 · 베기 · 파기</b>: 바위 · 나무 · 반짝이는 흙 앞에서 G (누르고 있으면 계속)</p>
      <p><b>낚시</b>: 물가에서 G → 찌가 가라앉으면 G → 박이 원에 닿을 때 G</p>
      <p><b>농사</b>: 마을 동쪽 텃밭 · 갈고 → 심고 → 물 주기 (X: 씨앗 바꾸기)</p>
    </div>
    <button data-close>확인</button>`);
}

const memKeyOf = (id) => (id === 'mossCave' ? 'cave' : id); // 이끼 동굴은 탑의 1층과 같은 곳 (기억을 함께 쓴다)
function interiorZone(id) {
  const def = ENTRANCES[id];
  const base = def.theme === 'labyrinth' ? LABY_ZONE : def.theme === 'palace' ? PALACE_ZONE : ZONES.find((z) => z.id === def.theme);
  return { base, zone: { ...base, name: def.name, key: id, relic: def.relic, elite: def.elite || base.elite, pool: def.pool || base.pool, ...dungeonZone(id, curInterior?.id === id && curInterior.hard) } }; // 던전 레벨 · 우두머리 (data/dungeons.js)
}
const dgDownText = (n, N) => (n >= N ? `지하 ${n}/${N}층 · 마지막 층: 우두머리의 방` : `지하 ${n}/${N}층 · 적이 더 강하고 핵이 더 잘 떨어진다`);
function enterInterior(id, depth = 0, carry = null, co = null) { // co: 파티 던전 { role, seed, host }
  const def = ENTRANCES[id], { base, zone } = interiorZone(id);
  save.zoneSeeds ||= {}; save.zoneMemory ||= {};
  if (save.zoneSeeds[id] == null) { save.zoneSeeds[id] = ((save.seed >>> 0) + [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) + Math.floor(Math.random() * 1e6)) >>> 0; writeSave(save); }
  const seed = co?.seed ?? (depth ? (save.zoneSeeds[id] + depth * 104729 + Math.floor(Math.random() * 1e6)) >>> 0 : save.zoneSeeds[id]);
  let map = null;                                                     // 이끼 동굴 1층은 직접 설계한 맵 (World가 만든다)
  if (!(id === 'mossCave' && !depth)) map = !depth && def.theme === 'labyrinth' ? buildLabyrinth(zone, seed) : !depth && def.theme === 'palace' ? buildPalace(zone, seed) : generateField(zone, seed, depth, def.size || null);
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone, zoneId: base.id, seed, depth, map, memory: depth || co || DUNGEONS[id] ? null : save.zoneMemory[memKeyOf(id)], coop: co ? { role: co.role } : null, story: save.story, codex: save.codex, ...shared() });
  fieldMercs();
  if (DUNGEONS[id] && !depth && !co) {
    world.dgSeen = id; const m = save.dgSeen?.[id];
    if (m && m.tw === world.tw && m.th === world.th) try { const bin = atob(m.explored); for (let i = 0; i < world.explored.length; i++) if (bin.charCodeAt(i >> 3) & (1 << (i & 7))) world.explored[i] = 1; } catch { /* 손상된 기록 */ }
  }
  if (co?.role === 'member') { world.enemies = []; world.camps = []; } // 몬스터는 파티가 함께 본다 (상자 · 채집은 각자)
  coRun = co ? { role: co.role, host: co.role === 'host' ? net.id : co.host, party: net.party?.id || 0, key: `d${net.party?.id || 0}${id.slice(0, 10)}${depth}`, zone: id, depth, snapT: 0, flushT: 0, meT: 0, lastSnap: performance.now() } : null;
  world.mapKnown = false;
  world.bossRelicTaken = !!(def.relic && save.relicSrc?.[`${def.relic}_boss`]);
  world.codexStart = carry?.codexStart ?? codexPoints(save);
  if (carry) {
    world.loot = carry.loot; world.discovered = carry.discovered;
    world.player.hp = Math.min(carry.hp, world.d.maxHp);
  }
  world.rootMemory = carry?.rootMemory;
  world.goalNeeds = [];
  renderer.setWorld(world);
  const dgL = dungeonLoot(id);
  if (dgL && zone.dgFloors) renderer.banner = { text: `${def.name}${zone.dgHard ? ' · 어려움' : ''}`, sub: `Lv ${zone.dungeonLv + 2 * depth} · 지하 ${depth + 1}/${zone.dgFloors}층 · ${depth + 1 >= zone.dgFloors ? '열쇠로 우두머리의 방을 연다' : '열쇠지기를 찾아라'}`, t: 3.4, color: '#f6dfae' };
  else renderer.banner = { text: depth ? `${def.name} · 지하 ${depth + 1}층` : def.name, sub: dgL ? `Lv ${zone.dungeonLv + 2 * depth} · 가장 깊은 곳의 ${def.relic && !depth ? `${josa(dgL.boss.name, '이', '가')} ${josa(SANCTUMS[def.relic].relic, '을', '를')} 지니고 있다` : `${dgL.boss.name}: ${dgL.partName}`}` : def.relic && !depth ? `가장 깊은 곳의 우두머리가 ${josa(SANCTUMS[def.relic].relic, '을', '를')} 지니고 있다` : depth ? '더 강한 적, 더 많은 보상' : '시작 지점의 포탈로 언제든 밖에 나갈 수 있다', t: 3.4, color: '#f6dfae' };
  startMusic(base.id, 'combat');
  sfx('open');
  startLoop();
}

// 종족 성지: 수호자의 이야기 · 성물을 바쳐 축복을 쌓는다 (어느 종족이든, 내 종족의 성지는 1.5배)
// 성지 창: 축복(성물) · 의뢰 · 친밀도 · 수련. 수호자는 축복, 우두머리는 의뢰, 수련장 안내판은 수련 쪽으로 연다
const SANCT_TABS = [['quest', '의뢰'], ['aff', '친밀도'], ['story', '이야기']]; // 축복 · 수련은 없앴다 (2026-12-15 사용자)
const today = () => save.time?.day || 1;
const bagTake = (id, n) => { save.bag[id] = (save.bag[id] || 0) - n; if (save.bag[id] <= 0) delete save.bag[id]; };
function showSanctum(race, tab = 'quest') {
  if (tab === 'bless' || tab === 'train') tab = 'quest';
  (save.flags ||= {})['sanct:' + race] = 1;
  const S = SANCTUMS[race], L = SANCT_LIFE[race], st = sanctState(save.story, race);
  const lv = affLevel(st.aff), q = st.cur, def = q && sanctQuestDef(race, q.id);
  const dot = (k) => (k === 'quest' && (q?.done || (!q && st.step < L.quests.length)) ? ' <b class="dot">!</b>' : '');
  // 다른 종족의 성지에서는 그 종족의 기술을 배울 수 있다 · 마탑에서는 주문서를 판다
  const tabs = [...SANCT_TABS, ...(race === 'wizard' ? [['scroll', '주문서']] : []), ...(race === 'orc' ? [['load', '부하 단련']] : []), ...(race === 'elf' ? [['elem', '속성 강화']] : []), ['shop', '종족 상점']];
  let html = `<h2>${S.name}</h2><p class="muted">${tab === 'bless' ? S.keeper : L.leader.name}${save.race === race ? ` · <b style="color:${S.color}">내 종족의 성지</b>` : ''}</p>
    <div class="tabs sanct-tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-st="${k}">${n}${dot(k)}</button>`).join('')}</div>`;
  if (tab === 'bless') html += blessHtml(race);
  else if (tab === 'quest') html += questHtml(race, st, q, def);
  else if (tab === 'aff') html += affHtml(race, st, lv);
  else if (tab === 'story') html += storyHtml(race);
  else if (tab === 'learn') html += sanctLearnHtml(race, lv);
  else if (tab === 'scroll') html += scrollShopHtml();
  else if (tab === 'load') html += loadHtml();
  else if (tab === 'elem') html += elemHtml();
  else if (tab === 'spirit') html += spiritHtml();
  else if (tab === 'shop') html += raceShopHtml(race, lv);
  else html += trainHtml(race, st, lv);
  html += '<button data-close class="mx" title="닫기">×</button>'; // 마을로 바로 가는 단추는 없앴다 · 성지 마을 안의 포탈로 (2026-12-14)
  showModal(html);
  const sh = document.getElementById('sanctHome');
  if (sh) sh.onclick = () => { hideModal(); const v = world.objects.find((o) => o.kind === 'waypoint' && o.start); if (v ? world.warpTo(v.x, v.y + 18, v) : world.warpTo(world.map.start.x * TILE + 8, world.map.start.y * TILE + 8)) renderer.banner = { text: '바람결 마을', sub: '성지에서 돌아왔다', t: 1.8, color: '#bfefff' }; };
  overlay.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => showSanctum(race, b.dataset.st)));
  const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
  // 축복
  on('offerRelic', () => offerRelic(race));
  on('loadUp', () => { if (raiseLoad()) showSanctum(race, 'load'); });
  on('elemUp', () => { if (imbueElem()) showSanctum(race, 'elem'); });
  // 의뢰
  on('sqAccept', () => { acceptSanctQuest(race, st.step < L.quests.length ? L.quests[st.step].id : 'daily'); showSanctum(race, 'quest'); });
  on('sqDaily', () => { acceptSanctQuest(race, 'daily'); showSanctum(race, 'quest'); });
  on('sqClaim', () => { claimSanctQuest(race); showSanctum(race, 'quest'); });
  on('sqDrop', () => { st.cur = null; world.syncQuestThings?.(); writeSave(save); showSanctum(race, 'quest'); });
  // 친밀도: 선물 · 오늘의 조각
  overlay.querySelectorAll('[data-gift]').forEach((b) => (b.onclick = () => { giveGift(race, b.dataset.gift); showSanctum(race, 'aff'); }));
  on('dailyShard', () => { st.shardDay = today(); gainShard(race); writeSave(save); renderer.banner = { text: `${L.leader.name}의 선물`, sub: `${S.relic} 조각 1개 (${save.shards?.[race] || 0} / ${SHARDS_PER_RELIC})`, t: 2.6, color: S.color }; showSanctum(race, 'aff'); });
  // 다른 종족 기술 배우기 · 주문서 사기
  overlay.querySelectorAll('[data-learnx]').forEach((b) => (b.onclick = () => { learnCross(race, b.dataset.learnx); showSanctum(race, 'learn'); }));
  overlay.querySelectorAll('[data-scroll]').forEach((b) => (b.onclick = () => { buyScroll(b.dataset.scroll, +b.dataset.n || 1); showSanctum(race, 'scroll'); }));
  // 정령 계약: 정령석 사기 · 계약 1회 / 10회 · 함께하는 정령 고르기
  overlay.querySelectorAll('[data-pull]').forEach((b) => (b.onclick = () => { pullSpirits(+b.dataset.pull); showSanctum(race, 'spirit'); }));
  overlay.querySelectorAll('[data-spmain]').forEach((b) => (b.onclick = () => { save.spirits.main = b.dataset.spmain; save.spirits.extra = (save.spirits.extra || []).filter((x) => x !== b.dataset.spmain); writeSave(save); world.setBuild(buildNow()); showSanctum(race, 'spirit'); }));
  overlay.querySelectorAll('[data-spx]').forEach((b) => (b.onclick = () => { const id = b.dataset.spx, L = (save.spirits.extra ||= []); save.spirits.extra = L.includes(id) ? L.filter((x) => x !== id) : [...L, id].slice(0, 2); writeSave(save); world.setBuild(buildNow()); showSanctum(race, 'spirit'); })); // 정령사: 셋까지 함께
  // 종족 상점
  overlay.querySelectorAll('[data-rgood]').forEach((b) => (b.onclick = () => { buyRaceGood(race, b.dataset.rgood, +b.dataset.n || 1); showSanctum(race, 'shop'); }));
  overlay.querySelectorAll('[data-ritem]').forEach((b) => (b.onclick = () => { buyRaceItem(race, b.dataset.ritem, lv); showSanctum(race, 'shop'); }));
  overlay.querySelectorAll('[data-ccbuy]').forEach((b) => (b.onclick = () => { const c = CC_EXTRA[b.dataset.ccbuy]; if (c?.buy && save.gold >= c.buy && !(save.learned || []).includes(b.dataset.ccbuy)) { save.gold -= c.buy; sfx('coin', { vol: 0.6 }); learnSkill(b.dataset.ccbuy, '기술서를 읽었다'); } showSanctum(race, 'shop'); }));
  // 수련
  on('trainGo', () => { hideModal(); if (!world.startTraining?.(race)) renderer.banner = { text: '지금은 수련할 수 없다', t: 1.6, color: '#c8b8a0' }; });
}
// 종족 상점: 그 종족의 물건 + 그 종족 클래스의 무기 (다른 종족은 「친구」부터, 30% 비싸게)
const raceWeapons = (race) => Object.keys(ITEMS).filter((id) => ITEMS[id].cls && CLASSES[ITEMS[id].cls]?.race === race && ITEMS[id].price > 0);
const raceItemPrice = (race, id) => Math.round(ITEMS[id].price * (save.race === race ? 1 : 1.3));
function raceShopHtml(race, lv) {
  const S = SANCTUMS[race], own = save.race === race, canW = own || lv >= 2;
  const goods = (RACE_SHOP[race] || []).filter((id) => GOODS[id]).map((id) => {
    const g = GOODS[id], p = buyPrice(id), have = save.bag?.[id] || 0;
    return `<div class="skc"><div class="c-head"><b>${g.name}</b><span class="role">${have}개 있음</span></div><div class="c-sum">${esc(g.desc || '')}</div>
      <div class="c-act"><button class="sm" data-rgood="${id}" data-n="1" ${save.gold >= p ? '' : 'disabled'}>1개 ◆ ${p}</button><button class="sm" data-rgood="${id}" data-n="5" ${save.gold >= p * 5 ? '' : 'disabled'}>5개 ◆ ${p * 5}</button></div></div>`;
  }).join('');
  const weapons = raceWeapons(race).map((id) => {
    const it = ITEMS[id], p = raceItemPrice(race, id), has = save.items.includes(id);
    return `<div class="skc"><div class="c-head"><b>${it.name}</b><span class="role">${WCAT_NAME[it.cat] || ''}</span></div><div class="c-sum">${esc(it.bdesc || '')}</div>
      <div class="c-act">${has ? '<span class="muted">가지고 있다 · 장비 창(I)에서 바꾼다</span>' : `<button class="sm" data-ritem="${id}" ${canW && save.gold >= p ? '' : 'disabled'}>◆ ${p}</button>`}</div></div>`;
  }).join('');
  return `<div class="talk"><p>「${S.name}의 물건이오. 이 땅에서만 구할 수 있지.」</p>${own ? '' : `<p class="muted">무기: 친밀도 「${AFF_NAME[2]}」부터 · 다른 종족 +30%</p>`}</div>
    <h4>이 땅의 물건</h4><div class="skill-row">${goods}</div>
    <h4>${S.name}의 무기</h4><div class="skill-row">${weapons || '<p class="muted">없음</p>'}</div>
`;
}
// CC 기술서: 돈으로 사는 것 · 미션으로 얻는 것
function ccBooksHtml() {
  return Object.entries(CC_EXTRA).map(([id, c]) => {
    const sk = SKILLS[id], has = (save.learned || []).includes(id), prog = c.mission ? ccMissionProgress(c) : null;
    const act = has ? '<span class="muted">배웠다 · 캐릭터 창(C)에서 넣는다</span>' : c.buy ? `<button class="sm" data-ccbuy="${id}" ${save.gold >= c.buy ? '' : 'disabled'}>◆ ${c.buy}</button>` : `<span class="muted">미션 · ${c.how} (${Math.min(prog, c.need)}/${c.need})</span>`;
    return `<div class="skc"><div class="c-head"><b>${sk.name}</b><span class="role">${c.buy ? '기술서' : '미션'}</span></div><div class="c-sum">${esc(sk.desc)} · 재사용 ${sk.cd}초</div><div class="c-act">${act}</div></div>`;
  }).join('');
}
const ccMissionProgress = (c) => c.mission === 'quests' ? save.questsDone || 0 : c.mission === 'tower' ? save.climb?.best || 0 : c.mission === 'duel' ? save.pvp?.win || 0 : 0;
function checkCcMissions() {
  return; // 기술은 핵으로만
  for (const [id, c] of Object.entries(CC_EXTRA)) if (c.mission && !(save.learned || []).includes(id) && ccMissionProgress(c) >= c.need) learnSkill(id, `미션 달성: ${c.how}`);
}
function buyRaceGood(race, id, n) {
  if (!(RACE_SHOP[race] || []).includes(id)) return;
  const price = buyPrice(id) * n;
  if (save.gold < price) return;
  if (!bagAdd(lifeOf(), id, n)) { renderer.banner = { text: '가방이 가득 찼다', t: 1.6, color: '#ffb0a0' }; return; }
  save.gold -= price; writeSave(save); sfx('coin', { vol: 0.6 });
}
function buyRaceItem(race, id, lv) {
  const p = raceItemPrice(race, id);
  if (!raceWeapons(race).includes(id) || save.items.includes(id) || save.gold < p || (save.race !== race && lv < 2)) return;
  save.gold -= p; save.items.push(id); writeSave(save); sfx('coin', { vol: 0.6 });
  renderer.banner = { text: `${josa(ITEMS[id].name, '을', '를')} 샀다`, sub: '장비 창(I)에서 바꿔 든다', t: 2.4, color: SANCTUMS[race].color };
}
// 다른 종족의 기술: 스킬 종류에 맞는 능력치(마법 = 마력 · 활 · 던지기 = 민첩 · 나머지 = 근력) + 이 성지의 친밀도 「친구」 + 골드
function sanctLearnHtml(race, lv) {
  const b = buildNow(), resName = RACES[save.race].res.name;
  const groups = Object.entries(CLASSES).filter(([, c]) => c.race === race).map(([cid, c]) => {
    const cards = c.skills.filter(crossOk).map((id) => {
      const sk = SKILLS[id], r = crossReq(sk), have = b.stats[r.stat] || 0, known = (save.learned || []).includes(id);
      const okLv = (sk.unlock || 1) <= save.level, okStat = have >= r.need, okAff = lv >= r.aff, ok = okLv && okStat && okAff && save.gold >= r.gold;
      const fit = handFit(sk, b).fit, cost = sk.costAll ? `${resName} ${sk.costAll.min}+ 전부` : sk.cost ? `${resName} ${sk.cost}` : sk.gain ? `${resName} +${sk.gain}` : '';
      const cond = (good, text) => `<span class="${good ? '' : 'warn'}">${text}</span>`;
      return `<div class="skc ${known ? 'on' : ''}"><div class="c-head"><b>${sk.name}</b>${sk.ult ? ' <span class="warn">궁극</span>' : ''}<span class="role">${KIND_NAME[sk.kind || 'body']}</span></div>
        <div class="muted">재사용 ${sk.cd}초${cost ? ' · ' + cost : ''} · 지금 손에 든 것으로: <b class="${fit <= 0 ? 'warn' : ''}">${fitText(fit)}</b></div>
        <div class="c-sum">${esc(plainDesc(sk))}</div>
        <div class="muted">조건: ${cond(okStat, `${STAT_INFO[r.stat].name} ${have} / ${r.need}`)} · ${cond(okAff, `친밀도 「${AFF_NAME[r.aff]}」`)} · ${cond(okLv, `레벨 ${sk.unlock || 1}`)} · ${STAT_INFO[r.stat].name} ${r.full} 이상이면 온전한 힘 (아니면 85%)</div>
        <div class="c-act">${known ? '<span class="muted">배움 ✔ · 캐릭터 창(C)에서 Q·E·R·F에 넣는다</span>' : `<button class="sm" data-learnx="${id}" ${ok ? '' : 'disabled'}>배우기 ◆ ${r.gold}</button>`}</div></div>`;
    }).join('');
    return cards ? `<h4>${esc(c.name)} <small>${esc(c.desc)}</small></h4><div class="skill-row">${cards}</div>` : '';
  }).join('');
  return `<div class="talk"><p>${esc(RACES[race].name)}의 기술을 배운다. 배운 기술은 <b>내 종족의 자원(${resName})</b>으로 쓴다. 쓰는 기술이면 ${josa(resName, '을', '를')} 쓰고, 모으는 기술이면 ${josa(resName, '이', '가')} 찬다.</p>
    <p class="muted">맞지 않는 무기는 약하다 · 보조무기는 대장간에서</p></div>${groups}`;
}
function learnCross(race, id) {
  return; // 기술은 핵으로만
  const sk = SKILLS[id], r = crossReq(sk), b = buildNow(), st = sanctState(save.story, race);
  if (!crossOk(id) || (save.learned || []).includes(id) || (b.stats[r.stat] || 0) < r.need || affLevel(st.aff) < r.aff || (sk.unlock || 1) > save.level || save.gold < r.gold) return;
  save.gold -= r.gold; (save.learned ||= []).push(id);
  writeSave(save); world.setBuild(buildNow());
  renderer.banner = { text: `새 기술 「${sk.name}」`, sub: `${SANCTUMS[race].name}에서 배웠다 · 캐릭터 창(C)에서 Q·E·R·F에 넣는다`, t: 4, color: SANCTUMS[race].color };
  sfx('levelup', { vol: 0.7 });
}
// 마탑의 주문서: 물속 숨 · 귀환 · 이동 · 빛 · 바람 · 탐색 (1회용, 가방에서 읽는다)
// 부하 단련 (2026-12-15 사용자): 오크 성지에서 귀한 보석으로 각인 부하 한도를 1씩 올린다 · 오를수록 값이 크게 뛴다
const LOAD_MAX = 5, LOAD_GEMS = ['ruby', 'sapphire', 'emerald'];
const loadCost = (n) => ({ gems: 5 * 2 ** n, pearl: 2 * 2 ** n, gold: 5000 * 2 ** n }); // n = 지금 올린 수: 보석 각 5 · 10 · 20 · 40 · 80 · 진주 2 · 4 · 8 · 16 · 32 · 금화 5000 · 10000 · 20000 · 40000 · 80000 (2026-12-15 사용자)
function loadHtml() {
  const n = save.loadBonus || 0, cap = 25 + n;
  if (n >= LOAD_MAX) return `<div class="talk"><p>「더 담을 그릇은 없다. 이제 네 몸이 그릇이다.」</p></div><p>부하 한도 <b>${cap}</b> (최대)</p>`;
  const c = loadCost(n), have = (id) => save.bag?.[id] || 0;
  const rows = [...LOAD_GEMS.map((id) => [id, c.gems]), ...(c.pearl ? [['pearl', c.pearl]] : [])];
  const ok = rows.every(([id, k]) => have(id) >= k) && save.gold >= c.gold;
  return `<div class="talk"><p>「각인은 몸에 지는 짐이다. 짐을 더 지려면 몸을 다시 두드려야지. 돌을 가져와라.」</p></div>
    <p>부하 한도 <b>${cap}</b> → <b class="up">${cap + 1}</b> · ${n} / ${LOAD_MAX}</p>
    <ul class="muted">${rows.map(([id, k]) => `<li>${GOODS[id].name} ${have(id)} / ${k}</li>`).join('')}<li>금화 ${save.gold} / ${c.gold}</li></ul>
    <div class="actions"><button id="loadUp" ${ok ? '' : 'disabled'}>단련한다</button></div>`;
}
// 엘프 성지 · 속성 강화 (2026-12-15 사용자): 정령석 10개 → 든 무기에 속성 하나 (지금 것은 다시 안 나온다)
function elemHtml() {
  const wid = save.gear?.weapon, W = wid && ITEMS[wid], cur = wid && save.welem?.[wid], have = save.bag?.spiritStone || 0;
  if (!W || wid === 'bareHands') return `<div class="talk"><p>「무기를 들고 오렴.」</p></div>`;
  const E = cur && WELEM[cur];
  return `<div class="talk"><p>「정령은 변덕스러워. 무엇이 깃들지는 정령 마음이란다.」</p></div>
    <div class="skc"><div class="c-head"><b>${esc(W.name)}</b><span class="role" ${E ? `style="color:${E.color}"` : ''}>${E ? E.name : '속성 없음'}</span></div>${E ? `<div class="c-sum">${esc(elemText(cur))}</div>` : ''}</div>
    <p class="muted">정령석 ${have} / ${ELEM_COST}</p>
    <div class="actions"><button id="elemUp" ${have >= ELEM_COST ? '' : 'disabled'}>${E ? '다시 깃들인다' : '깃들인다'}</button></div>`;
}
function imbueElem() {
  const wid = save.gear?.weapon; if (!wid || wid === 'bareHands' || (save.bag?.spiritStone || 0) < ELEM_COST) return false;
  save.bag.spiritStone -= ELEM_COST; if (!save.bag.spiritStone) delete save.bag.spiritStone;
  const el = rollElem((save.welem ||= {})[wid]); save.welem[wid] = el;
  world.setBuild(buildNow()); writeSave(save);
  { const c = WELEM[el].color, mix = (k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - Math.abs(k)) + (k > 0 ? 255 : 0) * Math.abs(k)).toString(16).padStart(2, '0')).join(''); ceremony('elem', document.getElementById('elemUp'), { color: [mix(-0.55), c, mix(0.6)], pitch: 0.8 + (WELEM_IDS.indexOf(el) % 7) * 0.08 }); } // 정령이 깃드는 연출 · 소리
  renderer.banner = { text: `속성 · ${WELEM[el].name}`, sub: elemText(el), t: 2.6, color: WELEM[el].color };
  return true;
}
function raiseLoad() {
  const n = save.loadBonus || 0; if (n >= LOAD_MAX) return false;
  const c = loadCost(n), rows = [...LOAD_GEMS.map((id) => [id, c.gems]), ...(c.pearl ? [['pearl', c.pearl]] : [])];
  if (!rows.every(([id, k]) => (save.bag?.[id] || 0) >= k) || save.gold < c.gold) return false;
  for (const [id, k] of rows) { save.bag[id] -= k; if (!save.bag[id]) delete save.bag[id]; }
  save.gold -= c.gold; save.loadBonus = n + 1;
  world.setBuild(buildNow()); writeSave(save);
  renderer.banner = { text: '부하 한도 +1', sub: `${25 + save.loadBonus}`, t: 2.4, color: '#ff8a4a' };
  return true;
}
function scrollShopHtml() {
  const cards = SCROLL_SHOP.map((id) => {
    const g = GOODS[id], price = buyPrice(id), have = save.bag?.[id] || 0;
    return `<div class="skc"><div class="c-head"><b>${g.name}</b><span class="role">${have}장 있음</span></div><div class="c-sum">${esc(g.desc)}</div>
      <div class="c-act"><button class="sm" data-scroll="${id}" data-n="1" ${save.gold >= price ? '' : 'disabled'}>1장 ◆ ${price}</button><button class="sm" data-scroll="${id}" data-n="5" ${save.gold >= price * 5 ? '' : 'disabled'}>5장 ◆ ${price * 5}</button></div></div>`;
  }).join('');
  return `<div class="talk"><p>「마법사가 아니어도 좋네. 종이에 담긴 별빛은 읽는 자를 가리지 않으니.」</p>
    <p class="muted">가방(B)에서 읽는다. 한 번 쓰면 사라진다.</p></div><div class="skill-row">${cards}</div>`;
}
function buyScroll(id, n) {
  const price = buyPrice(id) * n;
  if (!GOODS[id] || save.gold < price) return;
  if (!bagAdd(lifeOf(), id, n)) { renderer.banner = { text: '가방이 가득 찼다', t: 1.6, color: '#ffb0a0' }; return; }
  save.gold -= price; writeSave(save);
  sfx('coin', { vol: 0.6 });
}
// 정령 계약 (뽑기): 정령석 하나 = 계약 한 번. 등급 일반 55% · 희귀 30% · 영웅 12% · 전설 3%. 10회는 희귀 이상 하나를 보장
let lastPull = null;
function spiritCard(id, owned, main, badge = '') {
  const s = SPIRITS[id], G = SPIRIT_GRADES[s.grade], o = owned?.[id];
  return `<div class="spc ${o ? '' : 'off'} ${main === id ? 'main' : ''}" style="--c:${G.color}">
    <img src="${spiritIconURL(id)}" alt="">${badge ? `<i class="sp-badge">${badge}</i>` : ''}
    <b>${o ? esc(s.name) : '???'}</b><small style="color:${G.color}">${G.name} · ${SPIRIT_ELEMS[s.elem].name}${o ? ` · ${'★'.repeat(o.star)}${'☆'.repeat(SPIRIT_STAR_MAX - o.star)}` : ''}</small>
    ${o ? (() => { const lv = spiritLevel(o.xp), nx = SPIRIT_LV_XP[lv], pv = SPIRIT_LV_XP[lv - 1]; return `<small>Lv ${lv}${nx ? ` <span class="qbar"><i style="width:${Math.round(((o.xp || 0) - pv) / (nx - pv) * 100)}%"></i></span>` : ' (최고)'}</small>`; })() : ''}
    ${o ? `<small>${esc(spiritBuffText(id, o.star, spiritLevel(o.xp)))}</small><small class="sp-sk">${esc(spiritSpecialText(id))}</small>${main === id ? '<em>함께하는 정령</em>' : `<button class="sm" data-spmain="${id}">함께하기</button>${save.cls === 'spiritcaller' ? ((save.spirits.extra || []).includes(id) ? `<button class="sm" data-spx="${id}">함께 · 빼기</button>` : `<button class="sm ghost" data-spx="${id}" ${(save.spirits.extra || []).length >= 2 ? 'disabled' : ''}>같이 데려가기</button>`) : ''}`}` : ''}</div>`;
}
function spiritHtml() {
  const sv = save.spirits || { owned: {}, main: null }, stones = save.bag?.spiritStone || 0, got = Object.keys(sv.owned || {}).length;
  const res = lastPull ? `<h4>계약 결과</h4><div class="sp-grid">${lastPull.map((r) => spiritCard(r.id, sv.owned, sv.main, r.r === 'new' ? 'NEW' : r.r === 'star' ? '결속 ★+1' : '정령석 +1')).join('')}</div>` : '';
  const all = Object.keys(SPIRITS).sort((a, b) => SPIRITS[b].grade - SPIRITS[a].grade);
  if (save.race !== 'elf') return `<div class="talk"><p>「정령은 세계수 아래에서 태어난 이에게만 손을 내밀어.」</p><p class="muted">정령 계약은 엘프만 할 수 있다.</p></div>`;
  return `<div class="talk"><p>「정령은 부른다고 오지 않아. 마음이 맞는 정령이 스스로 손을 내밀지.」</p>
    <p class="muted">코인(정령석 먼저) → 정령 하나 · 같은 정령이면 결속 ★ +1 (힘 +15% · 최대 ★${SPIRIT_STAR_MAX}) · 엘프만</p>
    <p class="muted">${save.cls === 'spiritcaller' ? '<b class="up">정령사: 계약이 싸고 좋은 정령이 더 잘 온다 · 함께 싸우면 정령 레벨이 1.5배 빨리 오른다</b><br>' : ''}확률: ${SPIRIT_GRADES.map((G, i) => `<b style="color:${G.color}">${G.name} ${Math.round((save.cls === 'spiritcaller' ? CALLER_RATES[i] : G.rate) * 100)}%</b>`).join(' · ')} · 10회 계약은 희귀 이상 하나 보장 · 정령석은 몬스터가 가끔 떨어뜨린다 (이끼 숲 · 원시림 · 이끼 동굴에서 더 자주, 우두머리는 꼭)</p></div>
    <div class="sp-bar"><span>◆ ${save.gold}${stones ? ` · 남은 정령석 <b>${stones}</b>개 (먼저 쓴다)` : ''}</span>
      <button data-pull="1" ${canPull(1) ? '' : 'disabled'}>계약 1회 ${stones >= 1 ? '· 정령석 1' : `◆ ${stonePrice()}`}</button><button data-pull="10" ${canPull(10) ? '' : 'disabled'}>계약 10회 ${stones >= 10 ? '· 정령석 10' : `◆ ${pullCost(10)}`}</button></div>
    ${res}
    <h4>내 정령 <small>${got} / ${all.length}</small></h4><div class="sp-grid">${all.map((id) => spiritCard(id, sv.owned, sv.main)).join('')}</div>`;
}
const stonePrice = () => (save.cls === 'spiritcaller' ? STONE_PRICE_CALLER : STONE_PRICE); // 정령사는 정령석이 싸다
// 계약은 코인으로 바로 한다 (정령석이 남아 있으면 그것부터 쓴다 · 모자란 만큼만 코인)
const pullCost = (n) => Math.max(0, n - (save.bag?.spiritStone || 0)) * stonePrice();
const canPull = (n) => save.race === 'elf' && save.gold >= pullCost(n);
function pullSpirits(n) {
  if (!canPull(n)) return;
  const st = Math.min(n, save.bag?.spiritStone || 0);
  if (st) { save.bag.spiritStone -= st; if (save.bag.spiritStone <= 0) delete save.bag.spiritStone; }
  save.gold -= (n - st) * stonePrice(); sfx('coin', { vol: 0.6 });
  const res = [];
  for (let i = 0; i < n; i++) {
    const guarantee = n >= 10 && i === n - 1 && !res.some((r) => SPIRITS[r.id].grade >= 1);
    const id = rollSpirit(Math.random, guarantee ? 1 : 0, save.cls === 'spiritcaller' ? CALLER_RATES : null); // 정령사는 좋은 정령이 조금 더 잘 온다
    res.push({ id, r: addSpirit(save, id) });
  }
  save.spirits.pulls = (save.spirits.pulls || 0) + n;
  lastPull = res.sort((a, b) => SPIRITS[b.id].grade - SPIRITS[a.id].grade);
  writeSave(save); cloudSaveNow(save); world.setBuild(buildNow());
  const top = SPIRITS[lastPull[0].id];
  if (top.grade >= 2) renderer.banner = { text: `${SPIRIT_GRADES[top.grade].name}의 정령!`, sub: `${top.name}과(와) 계약했다`, t: 3, color: SPIRIT_GRADES[top.grade].color };
  sfx(top.grade >= 2 ? 'levelup' : 'echo', { vol: 0.6, rate: top.grade >= 3 ? 0.8 : 1.2 });
}
// 이야기: 이 종족의 사연과 다른 종족과의 사이 (원한 · 동맹)
function storyHtml(race) {
  const RS = RACE_STORY[race];
  if (!RS) return '';
  return `<div class="talk">${RS.history.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`; // 종족 사이는 없앴다 (2026-12-14 사용자)
}
function blessHtml(race) {
  const S = SANCTUMS[race], own = save.race === race;
  const tier = save.sanctum?.[race] || 0, have = save.relics?.[race] || 0, shards = save.shards?.[race] || 0;
  const cost = TIER_COST[tier], max = tier >= SANCTUM_MAX;
  const pips = Array.from({ length: SANCTUM_MAX }, (_, i) => `<i class="${i < tier ? 'on' : ''}${i + 1 === PERK_TIER || i + 1 === TREASURE_TIER ? ' star' : ''}" style="--c:${S.color}">${i + 1}</i>`).join('');
  let html = `<div class="talk"><p>${esc(S.lore[0])}</p><p>${esc(S.lore[1])}</p></div>
    <div class="sanct-pips">${pips}</div>
    <div class="sanct-info">
      <p>지금 받은 축복: <b>${tier ? sanctumBonusText(race, tier, own) : '없음'}</b>${own ? ' · 내 종족 ×1.5' : ''}</p>
      ${max ? '<p class="lvup">이 성지의 모든 힘을 받았다.</p>' : `<p>${tier + 1}단계: <b>${sanctumBonusText(race, tier + 1, own)}</b> · 성물 <b>${cost}</b>개</p>`}
      <p>${PERK_TIER}단계 은총: <b>${S.perk.text}</b>${tier >= PERK_TIER ? ' ✔' : ''}<br>${TREASURE_TIER}단계 보물: <b>${ITEMS[S.treasure].name}</b>${tier >= TREASURE_TIER ? ' ✔' : ''}</p>
      <p>가진 ${S.relic} <b>${have}</b>개 · 조각 <b>${shards}</b> / ${SHARDS_PER_RELIC}</p>
    </div>
    <p class="muted">${S.relic} 조각: <b>${S.place}</b>의 몬스터 · <b>${S.dungeon}</b></p>`;
  if (!max) html += `<button id="offerRelic" ${have >= cost ? '' : 'disabled'}>${josa(S.relic, '을', '를')} ${cost}개 바친다 → ${tier + 1}단계</button>`;
  return html;
}
function offerRelic(race) {
  const S = SANCTUMS[race], own = save.race === race, tier = save.sanctum?.[race] || 0, cost = TIER_COST[tier];
  if ((save.relics[race] || 0) < cost) return;
  if (save.blessDayAll === today()) { renderer.banner = { text: '오늘은 이미 축복을 받았다', sub: '축복은 하루 한 번', t: 2.6, color: '#c8b8a0' }; return; }
  save.blessDayAll = today();
  save.relics[race] -= cost; save.sanctum[race] = tier + 1;
  const nt = tier + 1;
  let sub = `${sanctumBonusText(race, nt, own)}`;
  if (nt === PERK_TIER) sub += ` · 은총: ${S.perk.text}`;
  if (nt === TREASURE_TIER && !save.items.includes(S.treasure)) { save.items.push(S.treasure); sub += ` · 보물 「${ITEMS[S.treasure].name}」을(를) 받았다 (대장간에서 장착)`; }
  addAff(race, 10);
  writeSave(save); cloudSaveNow(save);
  world.setBuild(buildNow());
  hideModal();
  renderer.banner = { text: `${S.name}의 축복 · ${nt}단계`, sub, t: 4.5, color: S.color };
  world.emit({ t: 'buff', x: world.player.x, y: world.player.y, color: S.color });
  sfx('levelup');
}
// 의뢰: 이야기 의뢰 셋을 차례로, 다 하면 매일 의뢰
function questHtml(race, st, q, def) {
  const S = SANCTUMS[race], L = SANCT_LIFE[race];
  // 우두머리의 말: 사이가 나쁜 종족이면 처음엔 차갑게, 아니면 날마다 다른 말 (다른 종족을 두고 하는 말도 섞인다)
  const alv = affLevel(st.aff), pool = L.leader.lines.slice(0, alv + 1); // 다른 종족을 두고 하는 말은 뺐다 (2026-12-14)
  const say = `<div class="talk"><p>「${esc(pool[(today() + (st.step || 0)) % pool.length])}」</p></div>`;
  const prog = (d, q2) => d.kind === 'bring' ? `${GOODS[d.item]?.name || d.item} ${Math.min(d.n, save.bag[d.item] || 0)} / ${d.n} (가방)` : d.kind === 'find' ? `${FIND_NAME[d.look]} ${q2.progress || 0} / ${d.n}` : `${q2.progress || 0} / ${d.n}`;
  const rew = (d) => [`골드 ${d.reward.gold}`, `친밀도 +${d.reward.aff}`, ...Object.entries(d.reward.goods || {}).map(([id, n]) => `${GOODS[id]?.name || id} ${n}개`)].join(' · ');
  if (q && def) {
    const ready = q.done || (def.kind === 'bring' && (save.bag[def.item] || 0) >= def.n);
    return `${say}<div class="sq ${ready ? 'ready' : ''}" style="--c:${S.color}"><b>${esc(def.title)}</b><p>${esc(def.text)}</p><p class="muted">진행: <b>${prog(def, q)}</b> · 보상: ${rew(def)}</p>
      ${def.kind === 'find' ? `<p class="muted">${S.place}의 빛나는 ${FIND_NAME[def.look]} · 작은 지도의 ◆</p>` : ''}</div>
      ${ready ? `<button id="sqClaim">${def.kind === 'bring' ? '건네고 보고하기' : '보고하기'}</button>` : '<button id="sqDrop" class="ghost">의뢰 그만두기</button>'}`;
  }
  if (st.step < L.quests.length) {
    const d = L.quests[st.step];
    return `${say}<div class="sq" style="--c:${S.color}"><b>${st.step + 1}. ${esc(d.title)}</b><p>${esc(d.text)}</p><p class="muted">보상: ${rew(d)}</p></div><button id="sqAccept">확인</button>`;
  }
  const d = L.daily, doneToday = st.dailyDay === today();
  return `${say}<p class="lvup">${S.name}의 이야기 의뢰를 모두 마쳤다.</p>
    <div class="sq" style="--c:${S.color}"><b>매일 의뢰 · ${esc(d.title)}</b><p>${esc(d.text)}</p><p class="muted">보상: ${rew(d)}</p></div>
    ${doneToday ? '<p class="muted">오늘의 의뢰는 끝냈다. 내일(잠을 자고 나면) 다시 온다.</p>' : '<button id="sqDaily">오늘의 의뢰를 맡는다</button>'}`;
}
function acceptSanctQuest(race, id) {
  const st = sanctState(save.story, race), d = sanctQuestDef(race, id);
  if (!d || st.cur) return;
  st.cur = { id, progress: 0 };
  if (d.kind === 'find') {
    st.cur.spots = world.pickQuestSpots?.(race, d.n) || [];
    st.cur.found = [];
    world.syncQuestThings?.();
  }
  writeSave(save);
  renderer.banner = { text: `의뢰: ${d.title}`, sub: d.kind === 'kill' ? `${d.n}마리 · 잡을 때마다 센다` : d.kind === 'bring' ? `${GOODS[d.item]?.name} ${d.n}개를 가져온다` : `${FIND_NAME[d.look]} ${d.n}개를 찾는다 · 작은 지도에 ◆`, t: 2.8, color: SANCTUMS[race].color };
  sfx('open', { vol: 0.5 });
}
function claimSanctQuest(race) {
  const st = sanctState(save.story, race), q = st.cur, d = q && sanctQuestDef(race, q.id);
  if (!d) return;
  if (d.kind === 'bring') { if ((save.bag[d.item] || 0) < d.n) return; bagTake(d.item, d.n); }
  else if (!q.done) return;
  save.gold += d.reward.gold;
  for (const [id, n] of Object.entries(d.reward.goods || {})) save.bag[id] = (save.bag[id] || 0) + n;
  if (q.id === 'daily') st.dailyDay = today(); else st.step++;
  let coreTxt = '';
  if (q.id === 'daily' && race === save.race) { const r = grantDailyRaceCore(save); if (r) coreTxt = ` · ${coreName(r.eid)}${r.isNew ? ' (새 각인)' : r.gold ? ` → 금화 ${r.gold}` : ` ${r.lv}단계`}`; } // 내 종족 성지의 일일 의뢰: 종족의 핵 하나
  if (q.id === 'daily') { const ft = guildActivity(save, 'daily', save.level); if (ft) renderer.note(ft, '#ffd76a'); } // 길드 명성
  st.cur = null;
  world.syncQuestThings?.();
  addAff(race, d.reward.aff);
  writeSave(save); cloudSaveNow(save);
  save.questsDone = (save.questsDone || 0) + 1; checkCcMissions(); // CC 기술 미션
  renderer.banner = { text: `의뢰 완료 · ${d.title}`, sub: `골드 +${d.reward.gold}${coreTxt} · 친밀도 +${d.reward.aff}${Object.keys(d.reward.goods || {}).length ? ' · ' + Object.entries(d.reward.goods).map(([id, n]) => `${GOODS[id]?.name} ${n}`).join(' · ') : ''}`, t: 3.4, color: SANCTUMS[race].color };
  sfx('levelup', { vol: 0.6 });
}
// 친밀도: 오를 때마다 단계 보상
function addAff(race, n) {
  const st = sanctState(save.story, race), S = SANCTUMS[race], L = SANCT_LIFE[race];
  const before = affLevel(st.aff);
  st.aff = (st.aff || 0) + n;
  const after = affLevel(st.aff);
  for (let l = before + 1; l <= after; l++) {
    let sub = l === 2 && race === save.race ? '' : AFF_REWARD[l]; // 내 종족의 무기는 처음부터 산다
    if (l === 1 && !st.welcome) { st.welcome = true; save.gold += 150; for (const id of L.likes.slice(0, 2)) save.bag[id] = (save.bag[id] || 0) + 2; }
    if (l === 4 && !st.token) { st.token = true; if (!save.items.includes(L.token)) save.items.push(L.token); sub = `종족의 증표 「${ITEMS[L.token].name}」`; }
    renderer.banner = { text: `${S.name} · 친밀도가 올랐다`, sub, t: 4, color: S.color };
    sfx('levelup', { vol: 0.7 });
  }
}
function affHtml(race, st, lv) {
  const S = SANCTUMS[race], L = SANCT_LIFE[race];
  const next = AFF_LV[lv + 1], pct = next ? Math.round(((st.aff - AFF_LV[lv]) / (next - AFF_LV[lv])) * 100) : 100;
  const giftsLeft = st.giftDay === today() ? GIFTS_PER_DAY - st.gifts : GIFTS_PER_DAY;
  const gifts = L.likes.map((id) => `<button class="sm" data-gift="${id}" ${(save.bag[id] || 0) > 0 && giftsLeft > 0 ? '' : 'disabled'}>${GOODS[id]?.name || id} <small>${save.bag[id] || 0}개</small></button>`).join('');
  return `<div class="aff"><div class="aff-bar" style="--c:${S.color}"><i style="width:${pct}%"></i></div>
      <p>친밀도 <b style="color:${S.color}">${st.aff}${next ? ` / ${next}` : ''}</b></p></div>
    <p class="muted">친밀도: 의뢰 +15~20 · 매일 의뢰 +8 · 선물 +${GIFT_AFF}</p>
    <h4>좋아하는 것을 선물한다 <small>오늘 ${Math.max(0, giftsLeft)}번 남음</small></h4><div class="gift-row">${gifts}</div>`;
}
function giveGift(race, id) {
  const st = sanctState(save.story, race), S = SANCTUMS[race];
  if (st.giftDay !== today()) { st.giftDay = today(); st.gifts = 0; }
  if (st.gifts >= GIFTS_PER_DAY || !(save.bag[id] > 0)) return;
  bagTake(id, 1); st.gifts++;
  addAff(race, GIFT_AFF);
  writeSave(save);
  if (!renderer.banner || renderer.banner.t < 1) renderer.banner = { text: `${josa(GOODS[id]?.name || '', '을', '를')} 선물했다`, sub: `${josa(SANCT_LIFE[race].leader.name, '이', '가')} 기뻐한다 · 친밀도 +${GIFT_AFF}`, t: 2.2, color: S.color };
  sfx('open', { vol: 0.5, rate: 1.3 });
}
// 수련: 종족마다 방식이 다른 도전. 이기면 그 종족의 능력치가 한 단계 오르고, 다음 단계는 더 빡빡해진다
const trainGold = (rank) => 20 + rank * 10;
function trainHtml(race, st, lv) {
  const S = SANCTUMS[race], own = save.race === race, cap = trainCap(lv, own), rank = st.train || 0, T = trainSpec(race, rank, own);
  const stat = Object.keys(S.unit).map((k) => ({ str: '근력', mag: '마력', agi: '민첩', vit: '체력', sen: '감각', spi: '정신', pres: '근력', mres: '마력' }[k])).join(' · ');
  const left = st.trainDay === today() ? TRAINS_PER_DAY - st.trainToday : TRAINS_PER_DAY;
  const capNote = [lv < 2 ? '친밀도 「친구」가 되면 +5' : '', own ? `같은 종족이라 +${OWN_TRAIN_CAP}` : ''].filter(Boolean).join(' · ');
  return `<div class="sq" style="--c:${S.color}"><b>${T.name} · ${rank + 1}단계 도전</b><p>${esc(T.desc)}</p>
      ${own ? `<p class="lvup">같은 종족: ${OWN_TRAIN_EASE}단계 쉬운 난이도로 치르고, 한도가 ${OWN_TRAIN_CAP}단계 높다.</p>` : ''}
      <p>수련 단계 <b>${rank}</b> / ${cap}${capNote ? ` (${capNote})` : ''} · 단계마다 <b>${stat} +1</b> · 단계가 오를수록 어려워진다</p>
      <p class="muted">이기면: 수련 단계 +1${rank >= cap ? ' (한도에 닿았다)' : ''} · 골드 +${trainGold(rank)} · 친밀도 +${TRAIN_AFF} (오늘 ${Math.max(0, left)}번 남음)</p></div>
    <button id="trainGo">수련장으로 가서 시작</button>`;
}
function finishTraining(s) {
  const race = s.race, st = sanctState(save.story, race), S = SANCTUMS[race], L = SANCT_LIFE[race];
  if (!s.ok) { renderer.banner = { text: '수련 실패', sub: `${s.why || ''} · ${L.train.kind === 'damage' ? `${s.dealt} / ${s.need}` : L.train.kind === 'keep' ? `타오른 화로 ${s.got} / ${s.n}` : `${s.got} / ${s.n}`} · 안내판에서 다시 도전할 수 있다`, t: 3, color: '#c8b8a0' }; return; }
  const cap = trainCap(affLevel(st.aff), save.race === race), gold = trainGold(st.train || 0);
  if (st.trainDay !== today()) { st.trainDay = today(); st.trainToday = 0; }
  const doneToday = save.trainDayAll === today(); // 수련으로 강해지는 것은 하루 한 번 (어느 성지든)
  const rankUp = (st.train || 0) < cap && !doneToday;
  if (rankUp) { st.train = (st.train || 0) + 1; save.trainDayAll = today(); }
  save.gold += gold;
  const affOk = st.trainToday < TRAINS_PER_DAY;
  st.trainToday++;
  if (affOk) addAff(race, TRAIN_AFF);
  writeSave(save);
  world.setBuild(buildNow());
  const stat = Object.keys(S.unit).map((k) => ({ str: '근력', mag: '마력', agi: '민첩', vit: '체력', sen: '감각', spi: '정신', pres: '근력', mres: '마력' }[k])).join(' · ');
  renderer.banner = { text: `수련 성공 · ${L.train.name}`, sub: `${rankUp ? `수련 ${st.train}단계 · ${stat} +1 · 다음 단계는 더 어렵다` : doneToday ? '오늘은 이미 수련으로 강해졌다' : '수련 한도에 닿았다'} · 골드 +${gold}${affOk ? ` · 친밀도 +${TRAIN_AFF}` : ''}`, t: 3.6, color: S.color };
  sfx('levelup');
}
// 성물 조각: 5개가 모이면 성물 하나가 된다
function gainShard(race) {
  save.shards ||= {}; save.relics ||= {};
  save.shards[race] = (save.shards[race] || 0) + 1;
  const S = SANCTUMS[race];
  if (save.shards[race] >= SHARDS_PER_RELIC) {
    save.shards[race] -= SHARDS_PER_RELIC; save.relics[race] = (save.relics[race] || 0) + 1;
    renderer.banner = { text: `조각이 모여 ${S.relic}이 되었다`, sub: `${S.place}의 ${S.name}에 바치면 축복을 받는다 · ${save.relics[race]}개`, t: 3.6, color: S.color };
    sfx('levelup', { vol: 0.6 });
  }
  writeSave(save);
}
function gainRelic(race, rid) {
  save.relicSrc ||= {}; save.relics ||= {};
  if (save.relicSrc[rid]) return;
  save.relicSrc[rid] = true; save.relics[race] = (save.relics[race] || 0) + 1;
  writeSave(save);
  const S = SANCTUMS[race];
  renderer.banner = { text: `${josa(S.relic, '을', '를')} 얻었다`, sub: `${S.place}의 ${S.name}에 바치면 축복을 받는다`, t: 4, color: S.color };
  sfx('levelup', { vol: 0.7 });
}

// 쉬기: 지금까지 모은 것을 저장한다 (바깥 세계에는 '귀환'이 없다)
function bankWorld(ow) {
  const res = applyRun(save, ow.loot, 1, ow.discovered);
  save.zoneMemory.world = ow.exportMemory();
  save.codex.lore = [...new Set([...(save.codex.lore || []), ...ow.loot.lores])];
  ow.loot = { echoes: {}, gold: 0, xp: 0, kills: {}, chests: 0, lores: [], banked: null };
  ow.questReady = jobsReady().length > 0;
  return res;
}
function restAndSave() {
  const res = bankWorld(world);
  writeSave(save); cloudSaveNow(save);
  renderer.banner = { text: '모닥불 곁에서 쉬었다', sub: `체력 회복 · 골드 ${res.gold} 저장`, t: 3.2, color: '#ffd88a' };
  sfx('levelup', { vol: 0.5 });
}
// 잠: 침대에서 저녁 5시 ~ 새벽 5시. 아침 6시에 일어나고, 물 준 작물이 한 단계 자라고, '개운함'이 붙는다
// 이동 포탈: 깨운 포탈 목록에서 골라 건너간다
function showWaypoints(here) {
  const all = world.objects.filter((o) => o.kind === 'waypoint'), open = all.filter((o) => o.active), shut = all.length - open.length;
  showModal(`<h2>이동 포탈</h2><p class="muted">깨운 포탈 ${open.length} / ${all.length}${shut ? ` · 아직 잠든 포탈 ${shut}곳이 섬 곳곳에 있다` : ''}</p>
    <div class="wp-list">${open.map((o) => `<button class="wp ${o.id === here ? 'here' : ''}" data-wp="${o.id}" ${o.id === here ? 'disabled' : ''}>${esc(o.name)}${o.id === here ? '<small>지금 여기</small>' : ''}</button>`).join('')}</div>
    <button data-close class="ghost">닫기</button>`);
  overlay.querySelectorAll('[data-wp]').forEach((b) => (b.onclick = () => { hideModal(); travelTo(b.dataset.wp); }));
  const ws = document.getElementById('wpSanct'); if (ws) ws.onclick = () => { hideModal(); const k = world.locks.keep[0]; if (world.warpTo(k.x, k.y + 24)) renderer.banner = { text: SANCTUMS[save.race].name, sub: '성지로 가는 길을 건너왔다 · 돌아갈 때는 성지 수호자에게', t: 2.4, color: SANCTUMS[save.race].color }; };
}
// 귀환 · 이동 주문서: 실제로 옮겨 간 뒤에 한 장 쓴다
// 그림자 이동 (암살자 성지 · 2026-12-15 사용자): 큰 지도에서 밝힌 곳을 눌러 그곳으로 · 한 번 쓰면 사라진다
let shadowPick = null;
function shadowWarpAt(e) {
  const R = renderer.bigMapRect; if (!R) return;
  const k = canvas.width / canvas.clientWidth, px = e.offsetX * k, py = e.offsetY * k;
  const tx = Math.floor((px - R.mx) / R.s), ty = Math.floor((py - R.my) / R.s);
  if (tx < 0 || ty < 0 || tx >= world.tw || ty >= world.th || !world.explored[ty * world.tw + tx]) { renderer.banner = { text: '밝힌 곳만 갈 수 있다', t: 1.4, color: '#c8b8a0' }; return; }
  const s = freeSpot(world, tx * TILE + 8, ty * TILE + 8);
  if (!s || world.blocked(s.x, s.y, 4) || world.isWaterAt(s.x, s.y)) { renderer.banner = { text: '그곳엔 설 수 없다', t: 1.4, color: '#c8b8a0' }; return; }
  const id = shadowPick; shadowPick = null; renderer.bigMap = false;
  if (--save.bag[id] <= 0) delete save.bag[id];
  world.emit({ t: 'shadowBlink', x1: world.player.x, y1: world.player.y, x2: s.x, y2: s.y });
  world.warpTo(s.x, s.y); writeSave(save);
}
function useScroll(kind, id) {
  const spend = () => { if (--save.bag[id] <= 0) delete save.bag[id]; writeSave(save); };
  const outdoor = world.zone?.id === 'world', p = world.player;
  if (p.boat || p.swim) { renderer.banner = { text: '물 위에서는 읽을 수 없다', t: 1.8, color: '#c8b8a0' }; return; }
  if (kind === 'return') {
    if (world.mode === 'plaza') { renderer.banner = { text: '이미 마을이다', t: 1.6, color: '#c8b8a0' }; return; }
    spend();
    if (outdoor) { if (world.teleportTo('wp_village')) renderer.banner = { text: '바람결 마을', sub: '귀환 주문서를 읽었다', t: 2, color: '#f6dfae' }; return; }
    endRun('clear'); // 던전 · 궁전: 얻은 것을 모두 지키고 밖으로
    return;
  }
  if (kind === 'shadowWarp') {
    if (!outdoor) { renderer.banner = { text: '바깥 세계에서만 쓸 수 있다', t: 1.8, color: '#c8b8a0' }; return; }
    hideModal?.(); shadowPick = id; renderer.bigMap = true; renderer.banner = { text: '갈 곳을 지도에서 누른다', t: 2.4, color: '#c8a8ff' }; return;
  }
  if (kind === 'teleport') {
    if (!outdoor) { renderer.banner = { text: '바깥 세계에서만 읽을 수 있다', t: 1.8, color: '#c8b8a0' }; return; }
    const open = world.objects.filter((o) => o.kind === 'waypoint' && o.active);
    showModal(`<h2>이동 주문서</h2><p class="muted">깨운 포탈 가운데 한 곳으로 바로 간다 (주문서 한 장)</p>
      <div class="wp-list">${open.map((o) => `<button class="wp" data-wp="${o.id}">${esc(o.name)}</button>`).join('')}</div><button data-close class="ghost">읽지 않는다</button>`);
    overlay.querySelectorAll('[data-wp]').forEach((b) => (b.onclick = () => { hideModal(); if (world.teleportTo(b.dataset.wp)) { spend(); const o = world.objects.find((q) => q.id === b.dataset.wp); renderer.banner = { text: o?.name || '', sub: '이동 주문서를 읽었다', t: 1.8, color: '#bfefff' }; } }));
  }
}
function travelTo(id) {
  if (!world.teleportTo(id)) return;
  const o = world.objects.find((q) => q.id === id);
  renderer.banner = { text: o?.name || '', sub: '포탈을 건너왔다', t: 1.8, color: '#bfefff' };
}

function showSleep() {
  if (!canSleep(save.time.min)) { renderer.banner = { text: '아직 잠이 오지 않는다', sub: `지금 ${clockText(save.time)} · 저녁 5시부터 잘 수 있다`, t: 2.2, color: '#c8d0ff' }; return; }
  showModal(`<h2>잠자리에 들까?</h2><p>아침 6시에 일어난다.</p><ul class="c-eff"><li>체력 모두 회복</li><li>물을 준 작물이 한 단계 자란다</li><li>아침 6시 ~ 저녁 6시: <b>개운함</b> (이동 속도 +8% · 받는 피해 -5%)</li><li>지금까지 모은 것을 저장한다</li></ul>
    <button id="doSleep">잔다</button><button data-close class="ghost">아직</button>`);
  document.getElementById('doSleep').onclick = () => { hideModal(); doSleep(); };
}
function doSleep() {
  sleepUntilMorning(save.time);
  for (const pl of Object.values(save.farm || {})) if (pl.crop && pl.wateredAt && CROPS[pl.crop]) { pl.wateredAt = Date.now() - CROPS[pl.crop].stageSec * 1000 - 1; growPlot(pl); }
  const now = absMin(save.time), eff = save.effects;
  for (let i = eff.length - 1; i >= 0; i--) if (eff[i].until <= now || eff[i].id === 'rested') eff.splice(i, 1);
  eff.push({ id: 'rested', name: '개운함', mods: { moveSpeed: 1.08, dmgTakenMul: 0.95 }, color: '#f6dfae', until: now + 12 * 60, dur: 12 * 60, src: 'sleep' });
  world.player.hp = world.d.maxHp;
  world.applyPersist();
  if (stash?.world) { stash.world.player.hp = stash.world.d.maxHp; bankWorld(stash.world); }
  writeSave(save); cloudSaveNow(save);
  renderer.fade = 2.6;
  renderer.banner = { text: `${save.time.day}일째 아침`, sub: '체력 회복 · 저녁 6시까지 이동 +8% · 받는 피해 -5%', t: 4, color: '#f6dfae' };
  sfx('levelup', { vol: 0.4 });
}
// 아래 칸 흔들기: 없는 것을 눌렀을 때
function slotShake(id) { (renderer.slotShake ||= {})[id] = performance.now(); sfx('error', { vol: 0.35 }); }
// 빠른 칸 음식 (H)
function eatQuick() {
  let id = save.quickFood;
  if (!id || !(save.bag[id] > 0)) { // 빠른 칸이 비었으면 가방에서 가장 많이 회복하는 음식을 먹는다
    id = Object.keys(save.bag || {}).filter((k) => save.bag[k] > 0 && eatInfo(k)).sort((a, b) => (eatInfo(b).heal || 0) - (eatInfo(a).heal || 0))[0];
  }
  if (!id) { slotShake('food'); return; } // 먹을 것이 없다: 음식 칸이 흔들린다
  world.eat(id);
}
// 옛 기술 석판 · 물의 정령 · 자라: 기술 배우기
// 기술은 핵으로만 얻는다 (2026-12-13 · 사용자) — 잠수(헤엄 능력)만 사람에게 배운다
function learnSkill(id, from) {
  if (id !== 'dive') return false;
  if ((save.learned ||= []).includes(id)) return false;
  save.learned.push(id); writeSave(save);
  world.setBuild(buildNow());
  renderer.calmBanner({ text: `새 기술 「${SKILLS[id].name}」`, sub: `${from} · 캐릭터 창(C)에서 Q·E·R·F에 넣는다`, t: 4.5, color: '#9fe3ff' });
  sfx('levelup', { vol: 0.7 });
  return true;
}

// ───── 들판 · 던전의 동료 (2026-12-14 사용자): 탑 밖에서도 함께 다닌다. 쓰러지면 야영지 · 쉼터 · 혼의 촛불로 일어난다 ─────
function keepDgSeen() { // 던전 1층에서 밝힌 곳은 다시 와도 밝다 (2026-12-14 사용자)
  if (!world?.dgSeen) return;
  const m = world.exportMemory(); (save.dgSeen ||= {})[world.dgSeen] = { tw: m.tw, th: m.th, explored: m.explored };
}
function keepMercs() {
  keepDgSeen();
  if (!world || world.climb || !world.mercRoster) return;
  const st = (save.mercState ||= {});
  for (const m of world.mercSnapshot(world.mercRoster)) st[m.id] = { hpFrac: m.hpFrac, down: m.down };
}
function fieldMercs() {
  if (!save || !world || world.climb || world.pvp || world.practice || world.raid || world.mode !== 'field') return;
  const w = world, st = save.mercState || {}, snaps = guildParty(save).map((m) => ({ ...m, hpFrac: st[m.id]?.hpFrac ?? 1, down: !!st[m.id]?.down }));
  if (snaps.length) queueMicrotask(() => { if (world === w && !w.mercRoster) w.addMercs(snaps); }); // 내 자리가 정해진 뒤에 곁에 세운다
}
function syncFieldMercs() {
  if (!world || world.climb) return;
  keepMercs();
  world.allies = world.allies.filter((a) => a.kind !== 'merc'); world.mercRoster = null; world.mercN = 0; world.mercHpMul = 0;
  fieldMercs();
}

function enterZone(id, depth = 0, carry = null) {
  const z = ZONES.find((x) => x.id === id);
  save.zoneSeeds ||= {}; save.zoneMemory ||= {};
  if (save.zoneSeeds[id] == null) { save.zoneSeeds[id] = ((save.seed >>> 0) + z.floor * 7919 + Math.floor(Math.random() * 1e6)) >>> 0; writeSave(save); }
  // 지하층은 매번 새로 생성 (기억은 1층만)
  const seed = depth ? (save.zoneSeeds[id] + depth * 104729 + Math.floor(Math.random() * 1e6)) >>> 0 : save.zoneSeeds[id];
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zoneId: id, seed, depth, memory: depth ? null : save.zoneMemory[id], story: save.story, codex: save.codex, ...shared() });
  fieldMercs();
  world.mapKnown = false;
  world.codexStart = carry?.codexStart ?? codexPoints(save);
  if (carry) {
    world.loot = carry.loot; world.discovered = carry.discovered;
    world.player.hp = Math.min(carry.hp, world.d.maxHp);
  }
  world.rootMemory = carry?.rootMemory;
  // 찜한 각인에 아직 모자란 잔향 (필드 화면에 표시)
  const need = {};
  for (const gid of save.goals || []) { const e = ENGRAVINGS[gid]; if (e) for (const [eid, n] of Object.entries(e.recipe)) need[eid] = (need[eid] || 0) + n; }
  world.goalNeeds = []; // 핵 (2026-12-03): 모을 재료가 없다
  renderer.setWorld(world);
  if (depth) renderer.banner = { text: `${z.name} · 지하 ${depth + 1}층`, sub: '더 강한 적, 더 많은 보상. 계단은 가장 깊은 곳에 있다.', t: 3.2, color: '#ff9a7a' };
  startMusic(id, 'combat');
  sfx('open');
  startLoop();
}

// ───── 연습 모드: 모든 클래스의 모든 스킬을 자원·체력 걱정 없이 써 본다 (저장 안 됨) ─────
const practice = { cls: null, skills: null, infRes: true, noCd: false, arena: 'weak', refill: true };
function practiceBuild() {
  if (practice.useSave) return buildNow(); // 체험실: 고른 캐릭터 그대로 연습장에 선다
  const c = CLASSES[practice.cls];
  const sp = save.spirits?.main ? { id: save.spirits.main, star: save.spirits.owned[save.spirits.main]?.star || 1 } : { id: 'fire2', star: 1 }; // 연습장: 계약한 정령이 없으면 화염 여우를 빌려 준다
  return computeBuild({ race: c.race, cls: practice.cls, level: 20, allSkills: true, alloc: { str: 18, mag: 18, agi: 10, vit: 10 }, engravings: {}, gear: { weapon: c.weapons[1], off: c.off }, skills: practice.skills, spirit: sp });
}
function enterPractice() {
  practice.cls ||= save.cls; practice.skills ||= CLASSES[practice.cls].skills.slice(0, 4);
  keepMercs();
  world = new World({ build: practiceBuild(), mode: 'field', zone: ARENA_ZONE, zoneId: 'arena', seed: 4242, map: buildArena(), practice });
  world.explored.fill(1);
  spawnArena(practice.arena);
  renderer.setWorld(world);
  renderer.banner = { text: '연습 실험장', sub: '죽지 않는다', t: 3.5, color: '#7ad8ff' };
  startMusic('cave', 'combat');
  showPracticePanel();
  startLoop();
}
// 실험 상대 부르기: 고른 묶음을 내 둘레에 세운다 (먼저 있던 적은 치운다)
function spawnArena(kind) { spawnArenaSet(world, kind); practice.arena = ARENA_SETS[kind] ? kind : 'weak'; }
function refreshPractice() {
  world.setBuild(practiceBuild());
  const p = world.player;
  p.cds = {}; p.buffs = {}; p.res = 100; world.allies = []; p.channel = null; p.castT = 0; p.castSkill = null;
  showPracticePanel();
}
function showPracticePanel() {
  let el = document.getElementById('practicePanel');
  if (!el) { el = document.createElement('div'); el.id = 'practicePanel'; gameEl.appendChild(el); }
  el.hidden = false;
  const c = CLASSES[practice.cls];
  const races = [...new Set(Object.values(CLASSES).map((x) => x.race))];
  el.innerHTML = `<details open><summary>연습 모드 · ${c.name}</summary>
    <select data-pr="cls">${races.map((r) => `<optgroup label="${RACES[r].name}">${RACE_CLASSES(r).map((id) => `<option value="${id}" ${id === practice.cls ? 'selected' : ''}>${CLASSES[id].name}</option>`).join('')}</optgroup>`).join('')}</select>
    ${[0, 1, 2, 3].map((i) => `<label>${'QERF'[i]} <select data-pr="s${i}">${c.skills.map((sid) => `<option value="${sid}" ${practice.skills[i] === sid ? 'selected' : ''}>${SKILLS[sid].name}</option>`).join('')}</select></label>`).join('')}
    <label class="wide">상대 <select data-pr="arena">${Object.entries(ARENA_SETS).map(([k, v]) => `<option value="${k}" ${practice.arena === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
    <p class="muted" id="arenaNote">${ARENA_SETS[practice.arena]?.note || ''}</p>
    <p class="dps" id="practiceDps">최근 5초 피해 0 · 초당 0</p>
    <label class="ck"><input type="checkbox" data-pr="refill" ${practice.refill ? 'checked' : ''}> 다 잡으면 다시 부르기</label>
    <label class="ck"><input type="checkbox" data-pr="infRes" ${practice.infRes ? 'checked' : ''}> 자원 무한</label>
    <label class="ck"><input type="checkbox" data-pr="noCd" ${practice.noCd ? 'checked' : ''}> 재사용 대기 없음</label>
    <label class="ck"><input type="checkbox" data-pr="auto" ${getAutoAim() ? 'checked' : ''}> 자동 조준 (T)</label>
    <button class="sm" data-pr="respawn">적 다시 부르기</button>
    <button class="sm ghost" data-pr="exit">연습 끝내기</button></details>`;
  el.onchange = (e) => {
    const k = e.target.dataset.pr;
    if (k === 'cls') { practice.cls = e.target.value; practice.skills = CLASSES[practice.cls].skills.slice(0, 4); }
    else if (k?.[0] === 's') practice.skills[+k[1]] = e.target.value;
    else if (k === 'infRes' || k === 'noCd') practice[k] = e.target.checked;
    else if (k === 'auto') setAutoAim(e.target.checked);
    else if (k === 'refill') { practice.refill = e.target.checked; e.target.blur(); return; }
    else if (k === 'arena') { spawnArena(e.target.value); e.target.blur(); showPracticePanel(); renderer.banner = { text: ARENA_SETS[e.target.value].name, sub: ARENA_SETS[e.target.value].note, t: 2, color: '#7ad8ff' }; return; }
    e.target.blur();
    refreshPractice();
  };
  el.onclick = (e) => {
    const k = e.target.dataset.pr;
    if (k === 'respawn') { spawnArena(practice.arena); renderer.banner = { text: '상대를 다시 불렀다', t: 1.2, color: '#e9b85c' }; }
    if (k === 'exit') exitPractice();
  };
}
function exitPractice() {
  const el = document.getElementById('practicePanel');
  if (el) el.hidden = true;
  enterWorld();
}

function startLoop() {
  paused = false; endTimer = 0; acc = 0; modal = null;
  titleEl.hidden = true; gameEl.hidden = false; overlay.hidden = true; panelEl.hidden = true;
  requestAnimationFrame(fitCanvas);
}

// 조작 · 도움말 (일시정지 메뉴)
function showTutorial() {
  showModal(`<h2>조작 · 도움말</h2>
    <div class="tut">
      <p><b>1. 탐험</b>: 섬을 돌아다니며 몬스터 지대를 찾는다. 지역마다 권장 레벨 · 몬스터가 다르다.</p>
      <p><b>2. 사냥</b>: 몬스터는 가끔 자기 <b>핵</b>을 떨군다. 정예 · 보스일수록 잘 떨군다. 무엇이 어디서 나는지는 「어디서 얻나」.</p>
      <p><b>3. 각인</b>: 바람결 마을의 <b>공명 제단</b>에서 핵을 끼운다. 스킬 넷은 Q · E · R · F에. 똑같은 핵 둘은 <b>작업대</b>에서 합쳐 단계를 올린다.</p>
      <p><b>4. 등반</b>: 각인의 탑은 층마다 몬스터, 5층마다 수호자, 10층마다 구역의 주인. 탑 안에는 각인 · 보상이 없다. 주인을 쓰러뜨리면 체크포인트. 회복은 수호자 · 주인 처치(체력 40%) · 음식(H) · 물약(Z).</p>
      <p><b>5. 수련 · 생활</b>: 종족 성지에서 수련 · 의뢰, 대장간에서 장비 강화. 농사 · 낚시 · 요리(요리 = 탑 안 회복).</p>
      <p>무엇을 할지 모르겠다면 <b>여정(J)</b>과 화면 가장자리의 화살표를 따라가자.</p>
      ${'<p class="keys">WASD 이동 · 마우스 조준 · 좌클릭 평타 · 우클릭 무기 기술 · Q·E·R·F 스킬(차지 스킬은 길게) · Space 구르기(무적) · G 상호작용 · H 음식 · Z 물약 · C 캐릭터 · I 장비 · B 가방 · J 퀘스트 · M 지도 · Esc 메뉴</p>'}
      <p class="muted">회복: 물약 · 샘 말고는 초당 최대 체력 3%까지 · 싸우는 중 자연 회복 40%</p>
      <p class="muted">큰 공격은 준비 동작 · 바닥의 원과 선 → 구르기</p>
    </div>
    <button data-close>닫기</button>`);
}

// ───── 패널 (마을 시설) ─────
// 그 시설(집)에서 열면 그 시설의 탭까지, 키로 열면 캐릭터 · 가방 · 도감만
const ALWAYS_TABS = ['char', 'skills', 'gear', 'where', 'bag', 'codex'];
const STATION_TABS = { altar: ['altar'], shop: ['shop', 'forge'], forge: ['forge', 'shop'], codex: ['codex'], char: ['char'], quest: ['quest'], trade: ['trade'], hunt: ['hunt'], cook: ['cook', 'storage'], storage: ['storage', 'cook'], craft: ['fuse', 'storage'], dragonFuse: ['fuse'] }; // 핵 합치기: 집 작업대 · 용의 둥지 카스 (2026-12-18 사용자: 작업대에 다시)
function openPanel(tab, fromStation = false) {
  window.__forgeAt = null; /* 종족 대장간 강화는 그 대장간 창에서만 */
  tutFlags.panel = true;
  hub.station = fromStation ? tab : null;
  hub.allowed = fromStation ? [...new Set([...(STATION_TABS[tab] || [tab]), ...ALWAYS_TABS])] : ALWAYS_TABS;
  hub.tab = fromStation && STATION_TABS[tab] && !STATION_TABS[tab].includes(tab) ? STATION_TABS[tab][0] : tab; /* 작업대(craft)처럼 탭 이름이 다른 시설은 첫 탭으로 */ if (tab === 'altar') hub.altarFilter = 'mine'; hub.render(); // 핵 창은 열 때마다 내 각인부터 (2026-12-14 사용자)
  panelEl.hidden = false; paused = true;
  input.attack = false;
  sfx('open', { vol: 0.5 });
}
function closePanel() {
  window.__forgeAt = null;
  if (panelEl.hidden) return;
  panelEl.hidden = true; paused = false;
  sfx('close', { vol: 0.5 });
  if (world) { world.setBuild(buildNow()); world.questReady = jobsReady().length > 0; }
}

function showModal(html, onClose) {
  overlay.classList.remove('dlgmode'); clearInterval(dlgTyping);
  const giver = talkNpc && !html.includes('data-give') && isOpen(save, 'systems', 'politics') ? talkNpc : null; // 돈 건네기 · 평판 줄은 정치 장치라 정치를 뺀 뒤엔 숨긴다
  overlay.innerHTML = `<div class="modal">${html}${giver ? `<div class="give-row">${giver.mem ? `<span class="muted">${esc(giver.label0 || giver.label || '').split(' ')[0]}은(는) ${opinionText(giver.mem.op)}${Object.keys(giver.mem.knows).length ? ` · 들은 소문: ${Object.keys(giver.mem.knows).slice(0, 3).map((d) => ({ assault: '사람을 때림', beatDown: '사람을 때려눕힘', raid: '상단 습격', rob: '세금 마차 약탈', escort: '상단 호위', guard: '마차 호위', donate: '기부', bribe: '뇌물', stop: '싸움 말림', official: '관리 살해', gift: '선물' })[d] || d).join(' · ')}` : ''}</span>` : ''}<span class="muted">돈을 건넨다. ${esc(giveHint(giver))}</span><span>${[10, 50, 200].map((n) => `<button class="sm ghost" data-give="${n}">◆ ${n}</button>`).join('')}</span></div>` : ''}</div>`;
  overlay.hidden = false; paused = true;
  modal = onClose || (() => { hideModal(); talkNpc = null; sfx('close', { vol: 0.4 }); });
  if (giver) overlay.querySelectorAll('[data-give]').forEach((b) => (b.onclick = () => giveMoney(giver, +b.dataset.give)));
  overlay.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => modal?.()));
}

function endRun(kind) {
  if (world.practice) { exitPractice(); return; }
  if (world.climb) { if (coRun) { netSend(coRun.role === 'host' ? { t: 'co', k: 'end' } : { t: 'co', to: coRun.host, k: 'bye' }); coRun = null; } if (climbUi.end(kind)) return; } // 탑 등반: 결산 화면 (파티 등반이면 먼저 알린다)
  if (coRun) { netSend(coRun.role === 'host' ? { t: 'co', k: 'end' } : { t: 'co', to: coRun.host, k: 'bye' }); coRun = null; } // 파티 탑에서 나간다
  if (world.pvp) { netSend({ t: 'dend', reason: 'left' }); duelOver(false, 'left'); return; } // 결투 중 나가기
  const keep = kind === 'clear' ? 1 : kind === 'retreat' ? 0.7 : 0.5;
  // 야영지에 맡긴 몫은 그대로, 나머지만 비율대로 잃는다
  const loot = { ...world.loot, echoes: { ...world.loot.echoes } };
  const bank = world.loot.banked;
  if (keep < 1) {
    for (const id of Object.keys(loot.echoes)) {
      const safe = Math.min(bank?.echoes[id] || 0, loot.echoes[id]);
      loot.echoes[id] = safe + Math.floor((loot.echoes[id] - safe) * keep);
    }
    const sg = Math.min(bank?.gold || 0, loot.gold);
    loot.gold = sg + Math.floor((loot.gold - sg) * keep);
  }
  const res = applyRun(save, loot, 1, world.discovered);
  const memKey = world.zone.key ? memKeyOf(world.zone.key) : world.zone.id;
  if (!world.tower && !world.raid) (save.zoneMemory ||= {})[memKey] = world.depth ? world.rootMemory || save.zoneMemory[memKey] : world.exportMemory(); // 탑의 층은 기억하지 않는다
  save.codex.lore = [...new Set([...(save.codex.lore || []), ...world.loot.lores])];
  writeSave(save);
  cloudSaveNow(save);
  const done = (save.quests || []).filter((q) => q.done).length;
  const title = { clear: '무사히 귀환했다', retreat: '긴급 귀환', dead: '쓰러졌다…' }[kind];
  const echoes = Object.entries(res.kept).map(([id, n]) => `<span class="echo" style="--c:${ECHOES[id].color}">◇ ${ECHOES[id].name} ×${n}</span>`).join('') || '';
  world.state = 'over';
  sfx(kind === 'dead' ? 'error' : 'levelup', { vol: 0.6 });
  showModal(`
    <h2>${title}</h2>
    <p class="muted">${kind === 'clear' ? '골드를 모두 가져왔다.' : kind === 'retreat' ? '골드의 70%만 지켰다.' : '골드의 절반을 잃었다.'}${bank && kind !== 'clear' ? ' 야영지에 맡긴 몫은 지켰다.' : ''}${world.depth ? ` · 도달: 지하 ${world.depth + 1}층` : ''}</p>
    <div class="echoes">${echoes}</div>
    <p>골드 +${res.gold} · 도감 +${Math.max(0, codexPoints(save) - (world.codexStart ?? codexPoints(save)))}점 · 상자 ${world.loot.chests}개 · 탐험 ${Math.round(world.exploredPct(true) * 100)}%</p>
    ${res.ups ? `<p class="lvup">레벨 업! Lv ${save.level} · 스탯 포인트 +${pointsAt(save.level) - pointsAt(save.level - res.ups)}</p>` : ''}
    ${world.discovered.size ? '<p class="lvup">새 원소 반응을 서고에 기록했다.</p>' : ''}
    ${done ? `<p class="lvup">끝낸 의뢰 ${done}개 · 게시판에서 보상</p>` : ''}
    <button data-close>${world.zone.id === 'world' ? '마을에서 다시 일어난다' : '밖으로 나간다'}</button>`, () => { overlay.hidden = true; const back = world.zone.id === 'world' || kind === 'dead' ? null : curInterior ? { x: curInterior.x, y: curInterior.y } : returnTo || 'tower'; enterWorld(back); });
}

function volumeHtml() {
  const v = getVolume();
  return `<div class="vol"><label>효과음 <input type="range" min="0" max="1" step="0.05" value="${v.sfx}" data-vol="sfx"></label>
    <label>배경음 <input type="range" min="0" max="1" step="0.05" value="${v.music}" data-vol="music"></label></div>`;
}
function bindVolume() {
  overlay.querySelectorAll('[data-vol]').forEach((r) => (r.oninput = () => setVolume(r.dataset.vol, +r.value)));
}

function showPause() {
  const field = world.mode === 'field' && !world.voyage;
  const leave = world.pvp ? '<button id="retreat" class="ghost">결투 포기 (패배로 기록)</button>'
    : world.practice ? '<button id="exitPractice" class="ghost">연습 끝내기</button>'
    : field ? (world.climb ? '<button id="retreat" class="ghost">등반 포기 (주운 것은 모두 가져간다)</button>' : world.zone?.id === 'world' ? '' : '<button id="retreat" class="ghost">긴급 귀환 (주운 것 70% 보존)</button>') : '';
  const canTitle = !world.climb && !world.pvp && !coRun;
  showModal(`<h2 class="pause-h">일시정지</h2>
    <button data-close class="primary">계속하기</button>
    ${net.up && !world.practice ? '<button id="socialBtn" class="ghost">동료 (파티 · 길드) · O</button><button id="rankBtn" class="ghost">랭킹 · N</button>' : ''}
    ${net.admin ? '<button id="adminBtn" class="ghost">운영자 · 접속한 사람</button>' : ''}
    ${!world.climb && !world.pvp && !MERCS_OFF ? '<button id="partyBtn" class="ghost">동료</button>' : ''}
    <button id="settingsBtn" class="ghost">설정</button>
    <button id="howto" class="ghost">모험 안내서 · L</button>
    ${leave}
    ${canTitle ? '<button id="titleBtn" class="ghost">저장하고 타이틀로</button>' : ''}
    ${canTitle && window.__desk ? '<button id="quitBtn" class="ghost">게임 끝내기</button>' : ''}`);
  const $ = (id) => document.getElementById(id);
  const close0 = hideModal;
  const on = (id, f) => { const el = $(id); if (el) el.onclick = f; };
  on('settingsBtn', () => showSettings(showPause));
  on('partyBtn', () => showParty({ save, showModal, hideModal, writeSave, sfx, overlay, onParty: syncFieldMercs, downMercs: () => Object.keys(save.mercState || {}).filter((k) => save.mercState[k].down) }));
  on('socialBtn', () => showSocial()); on('rankBtn', () => showRank()); on('adminBtn', () => showAdmin());
  on('exitPractice', () => { close0(); exitPractice(); });
  on('retreat', () => { overlay.hidden = true; endRun('retreat'); });
  on('howto', () => { close0(); guidebook.open(); });
  on('quitBtn', quitGame);
  on('titleBtn', () => { writeSave(save); cloudSaveNow(save); close0(); stopMusic(); world = null; showTitle(); });
}

// 설정: 소리 · 조작 · 화면 · 계정 · 저장 지우기
function showSettings(back, openKeys = false) {
  const sel = (id, cur, list) => `<select id="${id}">${list.map(([v, t]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  showModal(`<h2>설정</h2>
    <h4>소리</h4>${volumeHtml()}
    <h4>조작</h4>
    <label class="ck"><input type="checkbox" id="autoAimCk" ${getAutoAim() ? 'checked' : ''}> 자동 조준 (T): 가까운 적을 저절로 겨눈다</label>
    <label class="ck"><input type="checkbox" id="npcAtkCk" ${getNpcAttack() ? 'checked' : ''}> 마을 사람도 때릴 수 있게 (끄면 사람에게 맞지 않는다)</label>
    <details class="keys-set" data-guide="settings-keys"${openKeys ? ' open' : ''}><summary>키 바꾸기</summary><div class="key-grid">${KEY_ACTIONS.map(([def, name]) => `<span>${name}</span><button class="sm ghost" data-rebind="${def}">${keyLabel(keyFor(def))}</button>`).join('')}</div>
      <p class="muted">버튼 → 키 (Esc 그만두기) · 겹치면 서로 바뀐다</p><button id="keysReset" class="sm ghost">기본 키로</button></details>
    <h4>처음 안내</h4>
    <label class="ck"><input type="checkbox" id="guideCk" ${save?.guideOff ? '' : 'checked'}> 처음 해 보는 것 · 처음 여는 창 안내 보기</label>
    <button id="guideReset" class="sm ghost">안내 다시 보기 (본 것 모두 처음부터)</button>
    <h4>화면</h4>
    <p class="set-row">언어 · Language ${sel('optLang', window.__lang || 'ko', Object.entries(LANG_NAMES))}</p>
    <p class="set-row">화면 흔들림 ${sel('optShake', opts.shake, [[1, '보통'], [0.5, '약하게'], [0, '끔']])}</p>
    <p class="set-row">피해 숫자 ${sel('optDmg', opts.dmgNum, [['all', '모두'], ['crit', '치명타만'], ['off', '끔']])}</p>
    <label class="ck"><input type="checkbox" id="optBig" ${opts.bigText ? 'checked' : ''}> 창 글자 크게</label>
    ${document.fullscreenEnabled ? `<button id="fsBtn" class="ghost">${(window.__desk ? window.__desk.isFull() : document.fullscreenElement) ? '창 모드로' : '전체 화면'}</button>` : ''}
    <h4>계정 · 저장</h4>
    ${isClaudePage() ? '<p class="muted">이 페이지의 Claude 계정에 저장된다</p>' : cloud.mode === 'account' ? `<p class="muted">${esc(cloud.name)} 계정으로 로그인 중</p><button id="logoutBtn" class="ghost">로그아웃</button>` : '<button id="loginBtn" class="ghost">로그인 / 회원가입 (어느 기기에서든 이어서)</button>'}
    <details class="danger-zone"><summary class="muted">처음부터 다시 시작</summary><p class="muted">모두 지워지고 되돌릴 수 없다${cloud.mode !== 'local' ? ' (서버 저장도)' : ''}. 아래에 <b>지운다</b>를 적는다.</p><input id="resetIn" placeholder="지운다"> <button id="resetGo" class="sm ghost">지우기</button></details>
    <div class="actions"><button id="setBack">돌아간다</button></div>`, () => back());
  bindVolume();
  const $ = (id) => document.getElementById(id);
  $('autoAimCk').onchange = (e) => setAutoAim(e.target.checked);
  $('npcAtkCk').onchange = (e) => { setNpcAttack(e.target.checked); if (world) world.npcAttack = e.target.checked; };
  $('optLang').onchange = (e) => { try { localStorage.setItem('lang', e.target.value); } catch { /* 저장소 막힘 */ } if (save) writeSave(save); showBusy(); location.reload(); }; // 글자를 처음부터 다시 그리도록 새로 연다
  $('guideCk').onchange = (e) => { if (save) { save.guideOff = !e.target.checked; writeSave(save); } };
  $('guideReset').onclick = (e) => { if (save) { save.guides = {}; save.tips = {}; save.guideOff = false; $('guideCk').checked = true; writeSave(save); e.target.textContent = '다시 보인다 ✓'; } };
  $('optShake').onchange = (e) => setOpt('shake', +e.target.value);
  $('optDmg').onchange = (e) => setOpt('dmgNum', e.target.value);
  $('optBig').onchange = (e) => { setOpt('bigText', e.target.checked); document.body.classList.toggle('big-text', e.target.checked); };
  if ($('fsBtn')) $('fsBtn').onclick = () => { if (window.__desk) window.__desk.full(!window.__desk.isFull()); else (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); setTimeout(() => showSettings(back), 300); };
  if ($('logoutBtn')) $('logoutBtn').onclick = async () => { await logout(); clearSave(); save = null; world = null; hideModal(); showTitle(); };
  if ($('loginBtn')) $('loginBtn').onclick = () => { writeSave(save); hideModal(); world = null; showLogin(afterLogin); };
  $('resetGo').onclick = () => { if (!['지운다', 'erase'].includes($('resetIn').value.trim())) { $('resetIn').focus(); return; } hideModal(); resetGame(); };
  $('setBack').onclick = () => back();
  // 키 바꾸기: 다음에 누른 키를 그 행동에 준다 (게임 입력보다 먼저 받는다)
  overlay.querySelectorAll('[data-rebind]').forEach((bt) => (bt.onclick = () => {
    bt.textContent = '키를 누르세요…';
    const grab = (e) => {
      e.preventDefault(); e.stopImmediatePropagation(); removeEventListener('keydown', grab, true);
      if (e.code !== 'Escape') bindKey(bt.dataset.rebind, e.code);
      showSettings(back, true);
    };
    addEventListener('keydown', grab, true);
  }));
  $('keysReset').onclick = () => { resetKeys(); showSettings(back, true); };
}
document.body.classList.toggle('big-text', !!opts.bigText);

function escAction() {
  if (!world || gameEl.hidden) return;
  if (!panelEl.hidden) return closePanel();
  if (modal) return modal();
  if (renderer.bigMap) { renderer.bigMap = false; return; } // 큰 지도가 열려 있으면 지도부터 닫는다 (일시정지가 지도 위에 겹쳐 뜨던 것)
  if (world.state === 'play') showPause();
}

// ───── 입력 ─────
const keys = new Set();
const input = { moveX: 0, moveY: 0, aimX: 0, aimY: 0, attack: false, dash: false, interact: false, skill: false, s1: false, s2: false, s3: false, s4: false, wskill: false };
let mouseCX = innerWidth / 2, mouseCY = innerHeight / 2;
addEventListener('keydown', (e) => {
  unlockAudio();
  if (!world || gameEl.hidden) return;
  if (e.code === 'Escape') { e.preventDefault(); return escAction(); }
  const code = logicalKey(e.code); if (code == null) return; // 키 바꾸기 (설정) — 아래는 모두 기본 키로 판단한다
  if (!panelEl.hidden && (code === 'KeyG' || code === 'KeyC' || code === 'KeyI' || code === 'KeyB' || code === 'KeyK')) return closePanel();
  if (modal && (code === 'KeyG' || code === 'Enter' || code === 'Space' || code === 'KeyJ')) { e.preventDefault(); return modal(); }
  if (paused) return;
  keys.add(code);
  if (code === 'Space') { input.dash = true; e.preventDefault(); }
  if (code === 'KeyG' && (world.near || world.act)) tutFlags.interact = true;
  if (code === 'KeyG' && world.nearRemote && !world.near && !world.act) openMeet(world.nearRemote);
  if (code === 'KeyO' && net.up && !world.practice) showSocial();
  if (code === 'Enter' && net.up && !world.pvp) { e.preventDefault(); openChat(); }
  if (code === 'KeyG') input.interact = true;
  if (code === 'KeyQ' || code === 'Digit1') input.s1 = true;
  if (code === 'KeyE' || code === 'Digit2') input.s2 = true;
  if (code === 'KeyR' || code === 'Digit3') input.s3 = true;
  if (code === 'KeyF' || code === 'Digit4') input.s4 = true;
  if (code === 'KeyT') { setAutoAim(!getAutoAim()); renderer.banner = { text: getAutoAim() ? '자동 조준 켜짐' : '자동 조준 꺼짐', t: 1.2, color: '#7ad8ff' }; if (world.practice) showPracticePanel(); }
  if (code === 'KeyC' && (world.mode === 'plaza' || world.state === 'play') && !world.practice) openPanel('char'); // 던전 안에서도 스킬 · 스탯을 바꿀 수 있다 (재사용 대기는 스킬마다 그대로)
  if (code === 'KeyB' && world.state === 'play') openPanel('bag');
  if (code === 'KeyI' && world.state === 'play') openPanel('gear'); // 장비: 대장간에 가지 않아도 바로 바꾼다
  if (code === 'KeyK' && world.state === 'play' && !world.practice) openPanel('skills'); // 스킬 화면
  if (code === 'KeyX' && world.life && world.farmRect) { const sd = cycleSeed(world); renderer.banner = { text: sd ? `${GOODS[sd].name} (${save.bag[sd]}개)` : '씨앗이 없다', sub: sd ? '이 씨앗을 심는다 · X로 바꾸기' : '잡화점에서 씨앗을 산다', t: 1.6, color: '#c8e8a0' }; }
  if (code === 'KeyM' && world.map?.outdoor) renderer.bigMap = !renderer.bigMap;
  if (code === 'KeyN' && net.up) showRank(); // 랭킹 (온라인일 때만)
  if (code === 'KeyJ' && world.state === 'play' && !world.practice) showQuestLog();
  if (code === 'KeyL' && world.state === 'play') guidebook.open(); // 모험 안내서
  if (code === 'KeyH' && world.state === 'play') eatQuick();
  if (code === 'KeyZ' && world.state === 'play') { if (!['potion1', 'potion2', 'potion3'].some((id) => save.bag?.[id] > 0)) slotShake('potion'); else world.quickPotion(); } // 물약 빨리 마시기 (없으면 칸이 흔들린다)
});
addEventListener('keyup', (e) => keys.delete(logicalKey(e.code) ?? e.code));
addEventListener('blur', () => { keys.clear(); input.attack = false; });
canvas.addEventListener('mousemove', (e) => { mouseCX = e.clientX; mouseCY = e.clientY; });
canvas.addEventListener('mousedown', (e) => { unlockAudio(); if (shadowPick && renderer.bigMap && e.button === 0) { shadowWarpAt(e); return; } if (e.button === 0 && !paused) input.attack = true; if (e.button === 2 && !paused) { input.wskill = true; input.wHeld = true; } });
addEventListener('mouseup', (e) => { if (e.button === 0) input.attack = false; if (e.button === 2) input.wHeld = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('pointerdown', () => unlockAudio(), { once: true });

function readInput() {
  input.autoAim = getAutoAim();
  if (DEBUG && window.__bot) { window.__bot(input, world); return; } // 디버그: 자동 플레이
  if (padNow?.active) { applyPad(padNow, input, world?.player); return; }
  input.moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  input.moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  input.gHeld = keys.has('KeyG'); // G를 누르고 있으면 계속 캔다
  // 스킬 키를 누르고 있는지 (차지·돌격)
  input.h1 = keys.has('KeyQ') || keys.has('Digit1'); input.h2 = keys.has('KeyE') || keys.has('Digit2');
  input.h3 = keys.has('KeyR') || keys.has('Digit3'); input.h4 = keys.has('KeyF') || keys.has('Digit4');
  const p = renderer.toWorld(mouseCX, mouseCY);
  input.aimX = p.x; input.aimY = p.y;
}

// 화면 크기: 게임 영역의 실제 크기에 맞춘다 (모바일 주소창·회전 대응)
function fitCanvas() {
  const r = canvas.getBoundingClientRect();
  const w = Math.round(r.width) || document.documentElement.clientWidth || innerWidth;
  const h = Math.round(r.height) || document.documentElement.clientHeight || innerHeight;
  if (w && h && (w !== fitCanvas.w || h !== fitCanvas.h || devicePixelRatio !== fitCanvas.d)) { fitCanvas.w = w; fitCanvas.h = h; fitCanvas.d = devicePixelRatio; renderer.resize(w, h, devicePixelRatio || 1); }
}
addEventListener('resize', fitCanvas);
addEventListener('orientationchange', () => setTimeout(fitCanvas, 200));
window.visualViewport?.addEventListener('resize', fitCanvas);

// 떠돌이 상인: 이 지역 몬스터의 핵을 판다 · 비싸다 · 등급이 높을수록 더 (2026-12-13 · 사용자)
const MERCHANT_K = 75; // 핵 값 = 파는 값(40 × 등급²) × 75 = 3000 × 등급² (2026-12-13 사용자: 1등급 3000)
const coreBuyGold = (eid) => CORE_GOLD(ENGRAVINGS[eid]?.grade || 1) * MERCHANT_K;
// 종족 대장간: 하루 다섯 무기 (귀한 것일수록 드물게 · 그 종족 무기가 더 자주) (2026-12-15 사용자)
const RACE_WCAT = { wizard: ['staff', 'tome'], knight: ['blade', 'great', 'shield'], orc: ['axe', 'blunt', 'hammer'], undead: ['staff', 'blade'], assassin: ['blade', 'throw'], elf: ['bow', 'tube'], dino: ['fist', 'polearm'], dragon: ['polearm', 'great'] };
const raceFits = (race, id) => (RACE_WCAT[race] || []).includes(weaponCat(ITEMS[String(id).split('#')[0]]));
window.__forgeFits = raceFits;
function showRaceForge(race) {
  const day = Math.floor(Date.now() / 864e5), fr = (save.forgeRoll ||= {});
  if (fr[race]?.day !== day) {
    const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].weapon && ITEMS[id].slot === 'weapon' && ITEMS[id].price > 0);
    const ids = [];
    while (ids.length < 5 && pool.length) {
      const w = pool.map((id) => [60, 25, 10, 4, 1][ITEMS[id].rarity || 0] * (raceFits(race, id) ? 3 : 1));
      let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
      while ((r -= w[i]) > 0) i++;
      ids.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
    }
    fr[race] = { day, ids, sold: [] }; writeSave(save);
  }
  const R = fr[race];
  const render = () => {
    showModal(`<h2>대장간</h2><p class="muted">보유 골드 ${save.gold}</p>
      <div class="shop-list">${R.ids.map((id, i) => { const it = ITEMS[id], sold = R.sold.includes(i); return `<div class="shop-row"><span>${esc(it.name)}</span><span class="muted">${sold ? '팔림' : ''}</span>
        <button data-buy="${i}" ${!sold && save.gold >= it.price ? '' : 'disabled'}>${it.price} 골드</button></div>`; }).join('')}</div>
      <button id="rfOpen">강화</button> <button data-close>닫기</button>`);
    overlay.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.buy, id = R.ids[i], it = ITEMS[id];
      if (R.sold.includes(i) || save.gold < it.price) return;
      save.gold -= it.price; R.sold.push(i); addItem(save, id); writeSave(save); ceremony('obtain', b, { grade: it.rarity || 0 }); render();
    }));
    document.getElementById('rfOpen').onclick = () => { hideModal(); openPanel('shop', true); window.__forgeAt = { race }; };
  };
  render();
}

function showMerchant(zoneId) {
  const z0 = ZONES.find((x) => x.id === zoneId) || world.zone, z = z0?.pool && z0.elite && MONSTERS[z0.elite] ? z0 : ZONES[0];
  if (!world.merchantStock) {
    const pool = [...new Set([...z.pool, z.elite].flatMap((m) => MONSTER_CORES[m] || []))].filter((eid) => ENGRAVINGS[eid] && !ENGRAVINGS[eid].hidden);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    world.merchantStock = pool.slice(0, 5).sort((x, y) => ENGRAVINGS[x].grade - ENGRAVINGS[y].grade).map((eid) => ({ eid, price: coreBuyGold(eid), left: 1 }));
  }
  const render = () => {
    showModal(`<h2>떠돌이 상인 오반</h2>
      <p class="muted">"핵이 필요하오? 싸게는 못 드리오." · 보유 골드 ${save.gold}</p>
      <div class="shop-list">${world.merchantStock.map((it, i) => { const E = ENGRAVINGS[it.eid]; return `<div class="shop-row" style="--c:${CORE_COL[E.grade]?.[1] || '#fff'}">
        <span>◇ ${esc(coreName(it.eid))} <small class="muted">「${esc(E.name)}」</small></span><span class="muted">${it.left ? '남은 수량 1' : '팔림'}</span>
        <button data-buy="${i}" ${it.left && save.gold >= it.price ? '' : 'disabled'}>${it.price} 골드</button></div>`; }).join('') || '<p class="muted">오늘은 팔 핵이 없소.</p>'}</div>
      <button data-close>닫기</button>`);
    overlay.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const it = world.merchantStock[+b.dataset.buy];
      if (!it.left || save.gold < it.price) return;
      save.gold -= it.price; it.left = 0;
      const r = gainCore(save, it.eid), E = ENGRAVINGS[it.eid];
      if (r?.isNew) { world.setBuild(buildNow()); renderer.note(coreName(it.eid), CORE_COL[E.grade]?.[1] || '#fff'); }
      writeSave(save); ceremony('obtain', b, { grade: (E.grade || 1) - 1 });
      render();
    }));
  };
  render();
}

// 거울 호수의 물의 정령: 진주 하나를 바치면 물의 가호 (깊은 물에서 헤엄 · 잠수 · 긴 숨)
function showWaterSpirit() {
  const has = !!save.abilities?.waterBlessing, pearls = save.bag?.pearl || 0;
  showModal(`<div class="talk"><div class="who">거울 호수의 물의 정령</div>
    <p>${has ? '…물이 너를 기억한다. 깊은 곳도 두려워하지 마라.' : '…맑은 것을 지닌 자여. 바다가 품은 진주 하나를 내게 다오. 그러면 물이 너를 밀어내지 않으리라.'}</p></div>
    ${has ? '' : `<p class="muted">${ABILITIES.waterBlessing.desc}</p><button id="givePearl" ${pearls ? '' : 'disabled'}>진주를 바친다 (가진 진주 ${pearls}개)</button>`}
    <button data-close class="ghost">떠난다</button>`);
  const b = document.getElementById('givePearl');
  if (b) b.onclick = () => {
    if (!(save.bag.pearl > 0)) return;
    save.bag.pearl--; (save.abilities ||= {}).waterBlessing = true; writeSave(save);
    hideModal();
    world.setBuild(buildNow());
    renderer.banner = { text: '물의 가호', sub: '깊은 물에서 헤엄치고, 헤엄치다 G로 바닷속에 들어간다 · 물속 숨 45초', t: 4.5, color: '#7ad8ff' };
    world.emit({ t: 'waterBreath', x: world.player.x, y: world.player.y });
    sfx('levelup', { vol: 0.7 });
  };
}

// 사람과 이야기: 대사를 한 줄씩 넘기고, 끝나면 물건을 주고받고 사연이 나아간다
// 말 걸기 (여정을 맡기는 사람 · data/journey.js GIVERS): 맡길 일이 있으면 맡기고, 끝낸 일이면 듣고 보상을 준다
// ═══════ 대화 띠 (2026-12-10 · 사용자: 화면 아래 넓은 띠 · 왼쪽 큰 초상화 · 이름 · 글 · ▼) ═══════
// 글은 한 글자씩 나온다(번역한 뒤에 자른다) · 누르면 다 보이고 · 한 번 더 누르면 다음 · 고를 것은 오른쪽 위에 줄지어
let dlgTyping = 0;
const TALK_ART = { chief: 'chief', rune: 'altar', eil: 'library', marco: 'board', bron: 'shop', toby: 'store', gar: 'trainer', theo: 'rumorer' };
const PORT_CACHE = {};
function portraitUrl(who) { // 사람 그림 서기 첫 장 · 빈 칸을 잘라 정수 배로 키운다 (도트 그대로)
  if (!who) return '';
  if (PORT_CACHE[who] !== undefined) return PORT_CACHE[who];
  const key = TALK_ART[who] || who, art = NPC_ART[key] || { base: 'p_' + key };
  const f = frames(art.base, 'idle')[0] || frames(art.base, 'walk')[0], img = f && sprite(f, art.tint || '');
  if (!img) return '';
  const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const tg = t.getContext('2d'); tg.drawImage(img, 0, 0);
  const px = tg.getImageData(0, 0, t.width, t.height).data; let x0 = t.width, y0 = t.height, x1 = -1, y1 = -1;
  for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (px[(y * t.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return (PORT_CACHE[who] = '');
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.max(2, Math.floor(Math.min(170 / bw, 236 / bh)));
  const c = document.createElement('canvas'); c.width = bw * k; c.height = bh * k; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(t, x0, y0, bw, bh, 0, 0, bw * k, bh * k);
  return (PORT_CACHE[who] = c.toDataURL());
}
// o: { who, name, sub, text, card(html), choices: [[key, label, cls]] } · onPick(key) · 고를 것이 없으면 누르기 = onPick('next')
function showDlg(o, onPick) {
  const port = portraitUrl(o.who), full = window.__tr ? window.__tr(o.text || '') : o.text || '';
  const ch = (o.choices || []).map(([k, l, c]) => `<button data-dk="${k}" class="${c || ''}">${esc(l)}</button>`).join('');
  showModal(`<div class="dlg-bar${port ? '' : ' noport'}"><div class="dlg-choices">${ch}</div>${port ? `<img class="dlg-port" src="${port}" alt="">` : ''}
    <div class="dlg-body"><div class="dlg-name">${esc(o.name || '')}${o.sub ? ` <small>${esc(o.sub)}</small>` : ''}</div>
    <p class="dlg-text"></p>${o.card || ''}${o.choices?.length ? '' : '<span class="dlg-more">▼</span>'}</div></div>`, () => {
    if (typing()) return finish();
    if (!o.choices?.length) onPick('next');
    else if (o.esc) onPick(o.esc);
  });
  overlay.classList.add('dlgmode');
  const el = overlay.querySelector('.dlg-text'), more = overlay.querySelector('.dlg-more'), chs = overlay.querySelector('.dlg-choices');
  let n = 0; const chars = [...full];
  const typing = () => n < chars.length;
  const finish = () => { clearInterval(dlgTyping); n = chars.length; el.textContent = full; chs.classList.add('on'); more?.classList.add('on'); };
  chs.classList.remove('on');
  clearInterval(dlgTyping);
  dlgTyping = setInterval(() => { n += 2; if (n >= chars.length) return finish(); el.textContent = chars.slice(0, n).join(''); }, 28);
  overlay.querySelector('.dlg-bar').onclick = (e) => { if (e.target.closest('button')) return; modal?.(); };
  overlay.querySelectorAll('[data-dk]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); if (typing()) return finish(); onPick(b.dataset.dk); }));
}
// 사람과 이야기: 대사를 한 줄씩 넘기고, 끝나면 물건을 주고받고 사연이 나아간다
// opt: { who, card, ok } — 마지막 줄에 맡을 일 카드와 단추
function talkLines(name, lines, done, opt = {}) {
  let i = 0;
  const show = () => {
    const last = i >= lines.length - 1;
    sfx('select', { vol: 0.4 });
    showDlg({ who: opt.who || Object.keys(TALKERS).find((k) => TALKERS[k].name === name), name, text: lines[i], card: last ? opt.card : '', choices: last && opt.card ? [['ok', opt.ok || '확인', 'vt-ready']] : null, esc: 'ok' }, () => {
      if (!last) { i++; show(); } else { hideModal(); done?.(); }
    });
  };
  show();
}
// 맡을 일 카드 (여정 · 일거리): 제목 · 할 일 · 보수
const questCard = (kind, title, goal, reward) => `<div class="dlg-card"><b>${esc(kind)}</b><div class="dq-title">${esc(title)}</div>${goal ? `<div class="dq-goal">${esc(goal)}</div>` : ''}${reward ? `<div class="dq-rew">${esc(reward)}</div>` : ''}</div>`;
// ═══════ 마을 사람과 이야기 (data/talk.js · 마비노기처럼 잡담 · 소문 · 주제 · 일거리) ═══════
const STATION_ACT = { altar: '각인 · 핵 끼우기', library: '도감 보기', board: '마을 일거리 보기', shop: '장비 · 강화', store: '사고팔기', trainer: '스탯 · 기술' };
// 머리 위 표시 자리: 촌장은 사람 · 테오는 소문꾼 · 나머지는 집 문과 집 안 사람
const TALK_MARK = { chief: ['chief'], theo: ['rumor_village'], rune: ['house:altar', 'station:altar'], eil: ['house:library', 'station:library'], marco: ['house:guild', 'station:board'], bron: ['house:forge', 'station:shop'], toby: ['house:shop', 'station:store'], gar: ['house:dojo', 'station:trainer'] };
const tellTo = (nm) => `${nm}에게 알리기`;
const jobsReady = () => Object.keys(save?.jobs || {}).filter((id) => jobDone(save, save.jobs[id]));
// 첫걸음(튜토리얼) 중에는 가게 · 제단이 바로 열린다 (안내가 그 창을 기다린다)
const talkWindowOk = () => !!save; // 시설 사람에게 가면 언제나 이야기 창부터 (2026-12-13 사용자 · 첫걸음 중에도) → 「각인하기」 같은 단추로 창을 연다
function villageTalk(id, station = null) {
  const P = TALKERS[id]; if (!P) return false;
  const hour = Math.floor((save.time?.min ?? 720) / 60);
  let say = greetLine(save, id, hour).text, extra = '', mode = 'main', tgt = id; // tgt: 일거리를 줄 사람 (의뢰소에선 마을 누구든)
  const bondUp = (t) => { if (t) { renderer.banner = { text: BOND[t].name, sub: P.name, t: 3, color: '#f0b848' }; sfx('levelup', { vol: 0.5 }); } };
  const gift = () => { // 친한 사이가 되면 한 번 선물
    if (!giftDue(save, id)) return false;
    talkOf(save).gift[id] = 1; const g = giftGold(save); save.gold += g; sfx('coin', { vol: 0.6 });
    say = P.gift; extra = `<div class="dlg-card gift"><div class="dq-rew">◆ ${g}</div></div>`; return true;
  };
  const jobBtn = () => {
    const st = jobState(save, id); if (!st) return '';
    const J = save.jobs?.[id];
    const label = st === 'offer' ? '일거리' : st === 'doing' ? `일거리 (${jobProgress(save, J)}/${J.n})` : st === 'ready' ? '일거리 · 다 했다' : '오늘 일은 끝';
    return `<button data-vt="job" ${st === 'rest' ? 'disabled' : ''} class="${st === 'ready' ? 'vt-ready' : ''}">${label}</button>`;
  };
  const render = () => {
    const tier = bondTier(bondOf(save, id));
    let acts;
    if (mode === 'topics') acts = [...topicsFor(save, id).map((t) => ['kw:' + t.id, t.name]), ['back', '돌아가기', 'ghost']];
    else if (mode === 'offer') acts = [['take', '확인', 'vt-ready'], ['back', '다음에', 'ghost']];
    else if (mode === 'board') { // 의뢰소: 마을 사람 모두의 일거리를 맡고 · 알린다 (2026-12-14 사용자)
      acts = TALKER_IDS.map((t) => [t, jobState(save, t), save.jobs?.[t]]).filter(([, st]) => st && st !== 'rest').map(([t, st, J]) => ['bj:' + t, `${TALKERS[t].name} · ${st === 'offer' ? jobGoal(jobOffer(save, t)) : st === 'doing' ? `${jobGoal(J)} (${jobProgress(save, J)}/${J.n})` : jobGoal(J) + ' · 다 했다'}`, st === 'ready' ? 'vt-ready' : '']);
      acts.push(['back', '돌아가기', 'ghost']);
    }
    else {
      acts = [];
      if (station) acts.push(['open', STATION_ACT[station] || '열기']);
      if (id === 'marco') acts.push(['board', '의뢰 게시판']);
      acts.push(['chat', '잡담']);
      if (id === 'theo') { if (save.gold >= THEO_PRICE) acts.push(['rumor', `소문 듣기 (◆ ${THEO_PRICE})`]); }
      else acts.push(['rumor', '근처 소문']);
      acts.push(['topics', '이야기 주제']);
      const st = jobState(save, id), J = save.jobs?.[id];
      if (st && st !== 'rest') acts.push(['job', st === 'offer' ? '일거리' : st === 'doing' ? `일거리 (${jobProgress(save, J)}/${J.n})` : '일거리 · 다 했다', st === 'ready' ? 'vt-ready' : '']);
      acts.push(['bye', '작별']);
    }
    showDlg({ who: id, name: P.name, sub: BOND[tier].name, text: say, card: extra, choices: acts, esc: mode === 'main' ? 'bye' : 'back' }, (k) => (k.startsWith('kw:') ? act('kw', k.slice(3)) : k.startsWith('bj:') ? act('job', k.slice(3)) : act(k)));
  };
  const act = (a, k) => {
    sfx('select', { vol: 0.4 }); extra = '';
    if (a === 'bye') { hideModal(); writeSave(save); return; }
    if (a === 'open') { hideModal(); writeSave(save); openPanel(PANEL_OF[station], true); return; }
    if (a === 'back') { mode = mode === 'offer' && tgt !== id ? 'board' : 'main'; tgt = id; if (mode === 'board') say = '오늘 붙은 일이에요.'; }
    else if (a === 'board') { mode = 'board'; say = '오늘 붙은 일이에요.'; }
    else if (a === 'topics') { mode = 'topics'; say = '무슨 얘기?'; }
    else if (a === 'kw') { const r = topicLine(save, id, k); say = r.text; bondUp(r.up); }
    else if (a === 'chat') { const r = chatLine(save, id); say = r.text; bondUp(r.up); gift(); }
    else if (a === 'rumor') {
      if (id === 'theo') { save.gold -= THEO_PRICE; sfx('coin', { vol: 0.5 }); }
      say = rumorLine(save, id);
    } else if (a === 'job') {
      if (k) tgt = k; const T = TALKERS[tgt], st = jobState(save, tgt), J = save.jobs?.[tgt], who = tgt !== id ? `${T.name} · ` : '';
      if (st === 'offer') { const O = jobOffer(save, tgt); say = tgt === id ? P.job[O.kind] : `${T.name} 쪽 일이에요.`; extra = questCard('일거리', who + jobGoal(O), jobWhere(O), `보수 ◆ ${O.gold}`); mode = 'offer'; }
      else if (st === 'doing') { say = tgt === id ? P.job.wait : '아직 덜 됐네요.'; extra = questCard('일거리', who + jobGoal(J), `${jobProgress(save, J)} / ${J.n}`, ''); tgt = id; }
      else if (st === 'ready') { const r = payJob(save, tgt); say = tgt === id ? P.job.done : '수고했어요. 전해 둘게요.'; extra = `<div class="dlg-card gift"><div class="dq-rew">◆ ${r.gold}</div></div>`; sfx('coin', { vol: 0.6 }); if (tgt === id) { bondUp(r.up); gift(); } world.questReady = jobsReady().length > 0; tgt = id; }
    } else if (a === 'take') { const O = jobOffer(save, tgt); if (O) { takeJob(save, O); renderer.banner = { text: '일거리', sub: jobGoal(O), t: 3, color: '#f6dfae' }; sfx('open', { vol: 0.5 }); } mode = tgt !== id ? 'board' : 'main'; say = tgt !== id ? '오늘 붙은 일이에요.' : P.job.wait; tgt = id; }
    writeSave(save); render();
  };
  sfx('select', { vol: 0.4 });
  gift();
  render();
  return true;
}
const PANEL_OF = { altar: 'altar', library: 'codex', board: 'quest', shop: 'shop', store: 'trade', trainer: 'char' };
// 맡기는 사람과 이야기: 처리했으면 true (after: 그 뒤에 할 일 · 예: 상점 창 열기)
function giverTalk(gid, after) {
  if (gid === 'chief' && skyGiftDue()) return skyGiftTalk();
  const J = save?.npcJourney ? journeyNow(save) : null, G = GIVERS[gid];
  if (!G) { after?.(); return false; }
  if (J && J.step.giver === gid && (J.stage === 'talk' || J.stage === 'report')) {
    const step = J.step, report = J.stage === 'report';
    const rw = step.reward ? journeyReward(step.reward) : '';
    if (!report) { // 말을 걸면 바로 맡는다 (2026-12-14 사용자: 대화 끝을 기다리지 않게)
      save.story.flags ||= {};
      (save.jAccept ||= {})[step.id] = Date.now();
      for (const f of (step.autoReport ? step.set : step.set?.slice(0, 1)) || []) save.story.flags[f] = true; // 알리러 오지 않는 여정은 이때 모두
      if (step.to) save.follow = step.id; // 맡은 일은 바로 따라가기 (화살표)
      writeSave(save);
    }
    talkLines(G.name, (report ? step.report : step.talk) || ['…'], () => {
      save.story.flags ||= {};
      if (!report) {
        renderer.banner = { text: `여정 · ${step.title}`, sub: ctlText(step.hint), t: 5, color: '#f6dfae' };
        sfx('open', { vol: 0.5 });
      } else {
        for (const f of step.set || []) save.story.flags[f] = true;
        claimJourney();
      }
      world.signals.push({ t: 'codex' });
      writeSave(save);
      after?.();
    }, { who: gid, card: report ? '' : questCard('여정', step.title, ctlText(step.hint), rw), ok: report ? '' : '확인' });
    return true;
  }
  if (TALKERS[gid] && !after) return villageTalk(gid);
  after?.();
  return false;
}
function talkTo(id) { giverTalk(id); }
// 50층을 깬 기념 (2026-12-25 사용자): 촌장이 허공과 부양 물약을 알려 주고 하나 준다 · 예전 저장도 한 번
const skyGiftDue = () => !!save && !save.skyGift && (!!save.climb?.lords?.[5] || (save.climb?.best || 0) > 50);
function skyGiftTalk() {
  let i = 0; const G = GOODS.floatPotion;
  const show = () => {
    const last = i >= SKY_GIFT.length - 1; sfx('select', { vol: 0.4 });
    showDlg({ who: 'chief', name: TALKERS.chief.name, text: SKY_GIFT[i], esc: 'ok', choices: last ? [['ok', '받는다', 'vt-ready'], ['go', '받고 마탑으로 가 보기']] : null,
      card: last ? `<div class="dlg-card gift"><b>50층 기념 선물</b><div class="dq-title">${esc(G.name)} ×1</div><div class="dq-goal">${esc(G.desc)}</div><div class="dq-rew">마탑(마법사 성지) 가게 · ◆ ${buyPrice('floatPotion')}</div></div>` : '' }, (k) => {
      if (!last) { i++; show(); return; }
      save.skyGift = 1; (save.bag ||= {}).floatPotion = (save.bag.floatPotion || 0) + 1; // 가방이 가득 차 있어도 받는다
      if (k === 'go') save.followWhere = { to: { kind: 'sanctum', race: 'wizard' }, label: G.name };
      hideModal(); sfx('levelup', { vol: 0.6 }); renderer.banner = { text: `${G.name} ×1`, sub: '가방에서 마신다', t: 3.5, color: '#bfe8ff' }; writeSave(save);
    });
  };
  show(); return true;
}

function handleSignals() {
  // 먼저 비워 둔다: 창을 띄우고 중간에 돌아가도 같은 신호가 다시 처리되지 않게
  for (const s of world.signals.splice(0)) {
    if (s.t === 'hiddenFeat') { awardHidden(s.id); continue; } // 숨은 각인 (학살자 등 어디서나 채우는 위업)
    if (s.t === 'hiddenCount') { hiddenCount(s.key); continue; }
    if (s.t === 'trialDone') { trialDone(s); return; }
    if (world.climb && climbUi.signal(s)) { if (s.t === 'climbCleared') continue; return; } // 탑 등반
    if (s.t === 'openPanel') { const gid = s.station && Object.keys(GIVERS).find((k) => GIVERS[k].station === s.station); const J = gid && save.npcJourney ? journeyNow(save) : null; const tid = STATION_TALKER[s.station]; if (J && J.step.giver === gid && J.stage !== 'do') { giverTalk(gid, () => (tid && TALKERS[tid] && s.station !== 'altar' ? villageTalk(tid, s.station) : openPanel(s.panel, true))); return; } /* 여정 이야기 뒤엔 그 사람 이야기 창으로 (가게 창이 바로 뜨지 않게 · 2026-12-14 사용자) */ if (tid && talkWindowOk() && PANEL_OF[s.station] === s.panel) { villageTalk(tid, s.station); return; } openPanel(s.panel, true); } // 집 안 사람이 맡길 일 · 들을 일이 있으면 먼저 이야기
    if (s.t === 'tower') { showTower(); return; }
    if (s.t === 'raid') { if (!lockedMsg('systems', 'raid:golem')) showRaid(); return; }
    if (s.t === 'raidClear') { raidClear(s); return; }
    if (s.t === 'coStairs') { if (coRun) netSend({ t: 'co', to: coRun.host, k: 'stairs' }); continue; }
    if (s.t === 'coDown') { renderer.banner = { text: '쓰러졌다', sub: '동료가 이 층을 깨면 다시 일어난다 · 모두 쓰러지면 탑 밖으로', t: 3.5, color: '#ff8a7a' }; sfx('error', { vol: 0.5 }); continue; }
    else if (s.t === 'dive') { enterSeabed(s.x, s.y); return; }
    else if (s.t === 'surface') { exitSeabed(s.x, s.y, s.forced); return; }
    else if (s.t === 'enterHouse') { enterHouse(s.house, { x: s.x, y: s.y }); return; }
    else if (s.t === 'exitHouse') { exitHouse(); return; }
    else if (s.t === 'enterZone' && s.entrance) {
      // 입구: 안쪽 세계로 (권장 레벨보다 많이 낮으면 한 번 묻는다)
      const isHole = ENTRANCES[s.entrance]?.prop === 'hole';
      const { zone: iz } = interiorZone(s.entrance), go = (hard = false) => {
        if (isHole && !s.jumped) { world.player.fallInto = null; world.jumpIntoHole(s.entrance, s.x, s.y); holeHard = hard; return; } // 구멍: 알림 → 「들어간다」 → 뛰어드는 동작 → 들어간다 (2026-12-14)
        if (world.zone?.id === 'world') save.zoneMemory.world = world.exportMemory();
        if (world.zone?.id === 'seabed') { save.zoneMemory.seabed = world.exportMemory(); seaStash = null; }
        curInterior = { id: s.entrance, x: s.x, y: s.y, hard }; if (isPartyLeader() && net.party.members.length > 1 && ENTRANCES[s.entrance]?.theme !== 'palace') startCoZone(s.entrance); else enterInterior(s.entrance); if (ENTRANCES[s.entrance]?.prop === 'hole') world.player.drop = { h: 170, v: 0 }; }; // 구멍: 위에서 떨어져 내린다
      if (s.jumped) { go(holeHard); holeHard = false; return; }
      if (iz.dungeon) { // 던전: 들어가기 전에 우두머리 · 그곳에서만 나는 부산물 · 정복 기록을 보여 준다 (ui/dungeons.js)
        showModal(dungeonCardHtml(s.entrance, save, { go: save.level < iz.rec - 2 ? '그래도 들어간다' : '들어간다' }));
        document.getElementById('dgGo').onclick = () => { hideModal(); go(); };
        const hb = document.getElementById('dgHard'); if (hb) hb.onclick = () => { hideModal(); go(true); }; // 어려움 (한 번 정복하면)
      } else if (save.level < iz.rec - 2) {
        showModal(`<h2>${ENTRANCES[s.entrance].name}</h2><p>권장 Lv ${iz.rec} · 지금 Lv ${save.level}</p>
          <button id="goAnyway">그래도 들어간다</button><button data-close class="ghost">돌아간다</button>`);
        document.getElementById('goAnyway').onclick = () => { hideModal(); go(); };
      } else go();
      return;
    } else if (s.t === 'sanctum') { if (!lockedMsg('systems', 'sanctum')) showSanctum(s.race); return; }
    else if (s.t === 'sanctLeader') { if (!lockedMsg('systems', 'sanctum')) showSanctum(s.race, 'quest'); return; }
    else if (s.t === 'sanctTrain') { if (!lockedMsg('systems', 'sanctum')) showSanctum(s.race, 'train'); return; }
    else if (s.t === 'sanctQuestDone') { const L = SANCT_LIFE[s.race], d = sanctQuestDef(s.race, sanctState(save.story, s.race).cur?.id); writeSave(save); renderer.banner = { text: `의뢰를 마쳤다 · ${d?.title || ''}`, sub: `${SANCTUMS[s.race].name}의 ${L.leader.name}에게 알리자`, t: 3.2, color: SANCTUMS[s.race].color }; sfx('levelup', { vol: 0.5, rate: 1.2 }); }
    else if (s.t === 'trainingDone') finishTraining(s);
    else if (s.t === 'rebuild') { world.setBuild(buildNow()); writeSave(save); }
    else if (s.t === 'scroll') { useScroll(s.kind, s.id); world.signals.length = 0; return; } // 귀환 · 이동 주문서
    else if (s.t === 'sleep') { showSleep(); return; }
    else if (s.t === 'knack') { onKnackLearned(s.id); }
    else if (s.t === 'spiritXp') { // 함께 싸운 시간만큼 정령이 자란다
      const o = save.spirits?.owned?.[s.id];
      const lv0 = spiritLevel(o?.xp); if (o) o.xp = (o.xp || 0) + s.v;
      const lv1 = spiritLevel(o?.xp);
      if (o && lv1 > lv0) { world.setBuild(buildNow()); renderer.banner = { text: `${SPIRITS[s.id].name} Lv ${lv1}`, sub: '함께 싸운 정령이 자랐다 · 힘 +6%', t: 3, color: SPIRIT_GRADES[SPIRITS[s.id].grade].color }; sfx('levelup', { vol: 0.5, rate: 1.3 }); writeSave(save); }
    }
    else if (s.t === 'skillStone') {
      const sk = SKILLS[s.skill];
      if (!learnSkill(s.skill, '옛 기술 석판을 읽었다')) showModal(`<h2>옛 기술 석판</h2><p class="lore">돌에 새겨진 기술: <b>${sk.name}</b></p><p>${esc(sk.desc)}</p><p class="muted">오래된 글귀일 뿐, 기술은 핵으로만 깨우친다.</p><button data-close>닫기</button>`);
      return;
    }
    else if (s.t === 'waterSpirit') { showWaterSpirit(); return; }
    else if (s.t === 'waypointOpen') {
      const all = world.objects.filter((o) => o.kind === 'waypoint'), on = all.filter((o) => o.active).length;
      writeSave(save);
      renderer.banner = { text: '포탈이 깨어났다', sub: `${s.name} · 깨운 포탈 ${on} / ${all.length} · 깨어난 포탈끼리는 언제든 오갈 수 있다`, t: 3, color: '#8ad8ff' };
    }
    else if (s.t === 'waypoint') { showWaypoints(s.id); return; }
    else if (s.t === 'relic') { gainRelic(s.race, s.rid); }
    else if (s.t === 'dungeonClear') { const r = dungeonCleared(save, s); if (r) { const ft = guildActivity(save, 'dungeon', (DUNGEONS[s.id]?.lv || 1) + 2 * (s.depth || 0)); if (ft) r.sub += ` · ${ft}`; if (renderer.banner?.t > 2.5) renderer.note(`${r.text} · ${r.sub}`, '#ffd76a'); else renderer.banner = { text: r.text, sub: r.sub, t: 4, color: '#ffd76a' }; sfx('levelup', { vol: 0.6 }); writeSave(save); } }
    else if (s.t === 'shard') { gainShard(s.race); }
    else if (s.t === 'core') { // 핵: 처음이면 그 각인 · 있으면 한 단계 강해진다 · 최대면 금화
      const r = gainCore(save, s.eid); if (r) {
        const E = ENGRAVINGS[s.eid], col = CORE_COL[E.grade]?.[1] || '#ffffff';
        if (r.isNew) renderer.note(coreName(s.eid), col);
        else renderer.note(`${coreName(s.eid)} · ★ ${r.n1}개${r.n1 >= 2 ? ' · 작업대에서 승급' : ''}`, col);
        writeSave(save);
      }
    }
    else if (s.t === 'towerWeapon') { // 탑의 무기 100종: 처음이면 가방으로, 이미 있으면 금화로 바꿔 준다
      const it = ITEMS[s.id];
      (save.towerGot ||= {})[s.id] = 1;
      if (!save.items.includes(s.id)) { save.items.push(s.id); renderer.banner = { text: it.name, sub: it.weapon ? `${it.lines[0]}${rAtkOf(it, s.id) ? ` · 우클릭 「${rAtkOf(it, s.id).name}」` : ''}` : it.lines.join(' · '), t: 3.5, color: it.rarityColor }; }
      else { const g = (it.towerGear ? 100 : 200) * it.tier * (it.rarity + 1); save.gold = (save.gold || 0) + g; renderer.banner = { text: `이미 가진 ${it.name}`, sub: `금화 ${g}(으)로 바꿨다`, t: 2.5, color: it.rarityColor }; }
      writeSave(save);
    }
    else if (s.t === 'lootWeapon') { // 탑에서 주운 무기: 만든 무기처럼 장비 목록에 들어간다
      save.crafted ||= {}; save.craftSeq = (save.craftSeq || 0) + 1;
      const wid = `cw${save.craftSeq}`; save.crafted[wid] = s.rec; ITEMS[wid] = craftItem(s.rec); save.items.push(wid);
      const L = LOOT_RARITY[s.rec.loot.r];
      if (s.rec.loot.r >= 2) renderer.banner = { text: ITEMS[wid].name, sub: `${L.name} 무기를 얻었다 · ${ITEMS[wid].lines[0]} · 장비에서 바꿔 들 수 있다`, t: 3, color: L.color };
      writeSave(save);
    }
    else if (s.t === 'sign') { showModal(`<h2>표지판</h2><p class="lore">${esc(s.text)}</p><button data-close>닫기</button>`); return; }
    else if (s.t === 'turtle') {
      showModal(`<div class="talk"><div class="who">바닷가의 자라</div><p>허허, 뭍의 손님이로군. 저 바다 밑에 용왕님의 궁전, 용궁이 있다오.</p><p>내 등에 타시겠소? 깊은 곳이라 만만치 않을 게요.</p></div>
        ${(save.learned || []).includes('dive') ? '' : Object.keys(save.fishLog || {}).length >= LEARN.dive.fish ? '<p>…오호, 물고기를 꽤 아는 손님이구먼. 내가 숨 참고 물속에 드는 법을 알려 주지.</p><button id="learnDive">잠수를 배운다</button>' : `<p class="muted">"물고기를 ${LEARN.dive.fish}종쯤 낚아 본 손님이라면 물속에 드는 법을 알려 주겠소." (지금 ${Object.keys(save.fishLog || {}).length}종)</p>`}
        <button id="rideTurtle">등에 탄다 (용궁으로)</button><button data-close class="ghost">다음에</button>`);
      const ld = document.getElementById('learnDive');
      if (ld) ld.onclick = () => { hideModal(); learnSkill('dive', '바닷가의 자라에게 배웠다 · 깊은 물에서 헤엄치고 G로 잠수'); };
      document.getElementById('rideTurtle').onclick = () => {
        hideModal();
        const t = world.objects.find((o) => o.kind === 'turtle');
        save.zoneMemory.world = world.exportMemory();
        curInterior = { id: 'palace', x: t.x, y: t.y }; enterInterior('palace');
      };
      return;
    }
    else if (s.t === 'enterZone') {
      if (world.zone?.id === 'world') { returnTo = s.from || 'tower'; save.zoneMemory.world = world.exportMemory(); }
      const z = ZONES.find((x) => x.id === s.zone);
      if (save.level < z.rec - 2) {
        showModal(`<h2>${z.name}</h2><p>권장 Lv ${z.rec} · 지금 Lv ${save.level}</p>
          <button id="goAnyway">그래도 들어간다</button><button data-close class="ghost">돌아간다</button>`);
        document.getElementById('goAnyway').onclick = () => { overlay.hidden = true; enterZone(z.id); };
      } else enterZone(z.id);
      return;
    } else if (s.t === 'descend') {
      showModal(`<h2>아래층으로 내려갈까요?</h2>
        <p>${world.dg ? dgDownText(world.depth + 2, world.dg.floors) : `지하 ${world.depth + 2}층: 적이 더 강하고, 경험치·골드가 더 많이 나오고 핵이 더 잘 떨어진다.`}</p>
        <p class="muted">주운 핵은 그대로 · 귀환: 귀환 포탈 · 긴급 귀환</p>
        <button id="goDown">내려간다</button><button data-close class="ghost">아직 아니다</button>`);
      document.getElementById('goDown').onclick = () => {
        overlay.hidden = true;
        const carry = { loot: world.loot, discovered: world.discovered, hp: world.player.hp, codexStart: world.codexStart,
          rootMemory: world.depth ? world.rootMemory : world.exportMemory() };
        if (world.zone.key && coRun?.role === 'host') { const seed = (Math.random() * 1e9) >>> 0, zid = world.zone.key, dp = world.depth + 1; carry.hp = Math.max(carry.hp, world.d.maxHp * 0.3); enterInterior(zid, dp, carry, { role: 'host', seed }); netSend({ t: 'co', k: 'zdown', id: zid, depth: dp, seed }); }
        else if (world.zone.key) enterInterior(world.zone.key, world.depth + 1, carry); else enterZone(world.zone.id, world.depth + 1, carry);
      };
      return;
    } else if (s.t === 'merchant') {
      showMerchant(s.zone);
      return;
    } else if (s.t === 'rest') {
      restAndSave();
    } else if (s.t === 'save') {
      writeSave(save);
    } else if (s.t === 'codex') {
      const ups = syncLevel(save);
      writeSave(save);
      if (ups) {
        world.setBuild(buildNow());
        if (!world.climb) world.player.hp = world.d.maxHp; // 탑 안에서는 레벨 업으로 체력이 차지 않는다 (2026-12-13 사용자: 보스를 잡으면 40%만인데 레벨 업이 겹쳐 풀피가 됐다)
        renderer.levelUp(world, save.level, pointsAt(save.level) - pointsAt(save.level - ups));
      }
    } else if (s.t === 'journal') {
      const j = JOURNALS[s.id];
      sfx('lore');
      showModal(`<h2>${j.title}</h2><p class="muted">${j.where}</p><div class="journal">${esc(j.text).replace(/\n/g, '<br>')}</div><button data-close>덮는다</button>`);
      return;
    } else if (s.t === 'coach') { // 역마차: 반대쪽 끝(마을 ↔ 왕도 남문)으로
      const c = world.coach, p = world.player; if (!c) return;
      if (save.gold < 20) { renderer.banner = { text: '역마차', sub: '삯이 모자란다 (◆ 20)', t: 2, color: '#c8b8a0' }; return; }
      const A = c.path[0], B = c.path[c.path.length - 1], toB = Math.hypot(p.x - A.x, p.y - A.y) < Math.hypot(p.x - B.x, p.y - B.y), T = toB ? B : A;
      save.gold -= 20; writeSave(save); p.x = T.x + 14; p.y = T.y + 10; sfx('open', { vol: 0.5 });
      renderer.banner = { text: '역마차', sub: toB ? '덜컹덜컹… 왕도 남문에 내렸다' : '덜컹덜컹… 바람결 마을에 내렸다', t: 2.6, color: '#e8dcc0' };
      return;
    } else if (s.t === 'officialAttack') { // 고위 관계자를 그냥 때렸다
      const P = polOf(), now = officialNow(save, s.id); if (now && P.faction === now.side) { P.faction = null; P.rank = 0; P.traitor = Date.now(); addChronicle(`${heroName()}이(가) 자기 세력의 ${now.title}에게 칼을 겨눴다`); }
      startOfficialFight(s.id, { x: s.x, y: s.y });
    } else if (s.t === 'npcEvent') { // NPC가 스스로 일으킨 일
      const near = Math.hypot(s.x - world.player.x, s.y - world.player.y) < 300, nm = String(s.name || '누군가').split(' ')[0];
      if (s.k === 'rebel') { const E = econOf(save); E.rebels = (E.rebels || 0) + 1; addChronicle(`${nm}이(가) 살림을 접고 녹타리스로 떠났다 (세금 ${Math.round(E.tax * 100)}%)`); if (near) renderer.banner = { text: `${nm}이(가) 마을을 떠난다`, sub: '가난과 세금에 지쳐 녹타리스에 들어간다고 한다', t: 3, color: '#c8a0ff' }; }
      if (s.k === 'harass' && near) renderer.banner = { text: '경비가 세금을 다그친다', sub: `${nm}이(가) 돈을 뜯기는 중: 경비를 때리면 말리기, 그 사람에게 돈을 건네면 기부`, t: 3, color: '#ffb0a0' };
    } else if (s.t === 'happeningGone') { // 아무 일 없이 도착했다
      const h = HAPPEN_LIST.find((q) => q.id === s.id); if (h?.cv && !h.o.engaged) deliver(save, h.cv); if (h?.type === 'taxWagon' && !h.o.engaged) taxArrived(save, 300);
    } else if (s.t === 'happeningHit') { // 벌어지는 일을 공격했다
      const h = HAPPEN_LIST.find((q) => q.id === s.id); if (h) happeningAct(h, { caravan: 'raid', taxWagon: 'rob', patrol: 'stop', cult: 'stop' }[h.type]);
    } else if (s.t === 'npcHostile' || s.t === 'npcDown') {
      if (s.t === 'npcDown') hiddenCount('npcDown'); // 숨은 각인 「사령군주」
      npcStruck(s);
    } else if (s.t === 'npc') {
      talkNpc = world.near?.home && world.near.mem ? world.near : null; // 말 거는 사람 (돈을 건넬 수 있다)
      if (arcTalk(s.id) || portTalk(s.id) || noktTalk(s.id)) return;
      talkTo(s.id);
      return;
    } else if (s.t === 'seaEvent') {
      showSeaEvent(s.id);
      return;
    } else if (s.t === 'happening') {
      happeningTalk(s.id);
      return;
    } else if (s.t === 'skirmishWon') {
      skirmishWon(s);
    } else if (s.t === 'officialDown') {
      officialDown(s);
      return;
    } else if (s.t === 'pitWon' || s.t === 'pitLost') {
      pitResult(s);
    } else if (s.t === 'voyageWon' || s.t === 'voyageLost') {
      voyageResult(s);
    } else if (s.t === 'voyageEnd') {
      world.signals.length = 0;
      arriveVoyage();
      return;
    } else if (s.t === 'lore') {
      sfx('lore');
      showModal(`<h2>${s.bottle ? '유리병 편지' : '고대 석판'}</h2>${s.bottle ? '<p class="muted">낚싯바늘에 걸린 유리병 안에 오래된 편지가 들어 있다.</p>' : ''}<p class="lore">${s.text}</p><p class="muted">(서고에 기록됨)</p><button data-close>닫기</button>`);
    }
  }
  world.signals.length = 0;
}

// ═══════ 항구 · 배 · 교역 ═══════
// 항구지기(배편) · 교역상(사고팔기) · 시세판, 배 위의 선장 · 선원 · 상인 정보원. 처리했으면 true
const SEA_RUMORS = [
  '녹타리스라는 이름 들어 봤소? 왕도 뒷골목에 중개인이 숨어 산다더군. 날마다 자리를 옮긴다지.',
  '에드릭 왕이 빛을 되살린다며 성지 조각을 걷어 간다오. 세금도 또 올랐고… 쉿, 크게 말하지 마시오.',
  '황금 돛 섬에는 경매장이 있소. 언젠가 뱃길이 열리면 비단을 한 짐 실어 와야지.',
  '하얀 왕관 공국이 녹타리스에 몰래 칼을 대 준다는 소문이 있소. 그러니 왕국이랑 사이가 나쁘지.',
  '해골 군도에선 현상금 붙은 놈도 술 한잔 얻어먹는다오. 경비병이 하나도 없거든.',
  '안개 너머에 섬이 하나 더 있다는 뱃사람 이야기, 믿소? 기록을 모으면 뱃길이 보인다던데.',
  '바닷바람이 동쪽으로 불 땐 해적이 잘 나오오. 짐을 많이 실었으면 칼을 가까이 두시오.',
  '안개 부두 소금을 남쪽 항구에 가져가면 값이 곱절이오. 남쪽 밀은 그 반대고.',
];
const repOf = () => (save.rep ||= { fame: 0, infamy: 0 });
const portGoldRow = () => `<p class="muted">가진 돈 <b>◆ ${save.gold}</b> · 교역품 짐 <b>${cargoCount(save.bag)} / ${cargoCap(save)}</b>${save.ship ? ` (내 배 짐칸 포함)` : ''}</p>`;
function portTalk(id) {
  const [pid, role] = id.split('_');
  if (pid === 'ship' && world.voyage) { shipTalk(role); return true; }
  const P = PORTS[pid];
  if (!P) return false;
  if (role === 'master') portShowRoutes(pid);
  else if (role === 'trade') portShowTrade(pid);
  else if (role === 'board') portShowBoard(pid);
  return true;
}
function portShowRoutes(pid) {
  if (lockedMsg('systems', 'sailing')) return;
  const P = PORTS[pid];
  const clues = mistClues(save);
  const rows = P.routes.map((r, i) => r.hidden && clues < MIST_NEED
    ? `<div class="soc-row"><span class="nm"><b>??? (안개)</b></span><span class="muted">안개가 길을 감춘다. 교단의 기록 ${clues} / ${MIST_NEED}</span><span class="btns"><button class="sm ghost" disabled>?</button></span></div>`
    : r.closed
    ? `<div class="soc-row"><span class="nm"><b>${esc(destName(r.to))}</b></span><span class="muted">아직 뱃길이 열리지 않았다 (준비 중)</span><span class="btns"><button class="sm ghost" disabled>배삯 ◆ ${r.fare}</button></span></div>`
    : `<div class="soc-row on"><span class="nm"><b>${esc(destName(r.to))}</b></span><span class="muted">${esc(r.desc)} · 배 위에서 약 1분</span><span class="btns"><button class="sm" data-route="${i}" ${save.gold >= r.fare ? '' : 'disabled'}>배 타기 · ◆ ${r.fare}</button></span></div>`).join('');
  showModal(`<h2>${esc(P.name)} · ${esc(P.master)}</h2>
    <p>"어디로 가시오? 배삯만 내면 바로 띄우오. 바다에선 무슨 일이 생길지 모르니 각오는 하고."</p>
    ${portGoldRow()}<div class="soc-list">${rows}</div>
    ${save.ship ? `<h4>내 배 「${SHIPS[save.ship.tier].name}」로 출항 <small class="muted">배삯 없이 · 더 빨리</small></h4><div class="soc-list">${Object.keys(PORTS).filter((k) => k !== pid && PORTS[k].routes.length && ((save.visitedPorts || {})[k] || k === 'portS' || k === 'portE') && (k !== 'mist' || clues >= MIST_NEED)).map((k) => `<div class="soc-row on"><span class="nm"><b>${esc(PORTS[k].name)}</b></span><span class="btns"><button class="sm" data-own="${k}">출항</button></span></div>`).join('')}</div>` : ''}
    <p class="muted">배 위: 선장 · 선원 · 상인 정보원 · 해적이 오르면 배가 멈춘다</p>
    <div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  overlay.querySelectorAll('[data-route]').forEach((b) => (b.onclick = () => {
    const r = P.routes[+b.dataset.route];
    if (save.gold < r.fare) return;
    save.gold -= r.fare;
    hideModal();
    startVoyage(pid, r.to, r);
  }));
  overlay.querySelectorAll('[data-own]').forEach((b) => (b.onclick = () => { hideModal(); (save.visitedPorts ||= {})[pid] = true; startVoyage(pid, b.dataset.own, { to: b.dataset.own, time: 12, own: true }); }));
}
function portShowTrade(pid) {
  const P = PORTS[pid];
  const draw = () => {
    rememberPrices(save, pid);
    const rows = Object.keys(P.market).filter((id) => P.market[id] < 1 || (save.bag[id] || 0) > 0 || !CARGO[id].island).map((id) => {
      const have = save.bag[id] || 0, bp = portBuy(save, pid, id), sp = portSell(save, pid, id), local = P.market[id] < 1;
      return `<div class="soc-row ${local ? 'on' : ''}"><span class="nm"><b>${esc(CARGO[id].name)}</b> <small class="muted">${local ? (P.inland ? '이 시장 특산품' : '이 항구 특산품') : P.market[id] >= 1.3 ? '여기서 귀하다' : ''} · 가진 것 ${have}</small></span>
        <span class="btns">${bp != null ? `<button class="sm" data-buy="${id}" data-n="1" ${save.gold >= bp ? '' : 'disabled'}>사기 ◆${bp}</button><button class="sm ghost" data-buy="${id}" data-n="5" ${save.gold >= bp * 5 ? '' : 'disabled'}>5개</button>` : ''}
        <button class="sm ${have ? '' : 'ghost'}" data-sell="${id}" data-n="1" ${have ? '' : 'disabled'}>팔기 ◆${sp}</button><button class="sm ghost" data-sell="${id}" data-n="${have}" ${have > 1 ? '' : 'disabled'}>모두</button></span></div>`;
    }).join('');
    showModal(`<h2>${esc(P.name)} 교역소 · ${esc(P.trader)}</h2>
      <p>"${P.inland ? '왕도에서' : '이 항구에서'} 나는 건 싸게 팔고, 다른 데서 나는 건 비싸게 사 주지. 많이 사 가면 값이 오르고, 많이 팔면 내려가오. 시간이 지나면 제자리로 돌아오고."</p>
      ${portGoldRow()}<div class="soc-list">${rows}</div>
      <p class="muted">지고 다닐 수 있는 교역품 ${CARGO_CAP}개</p>
      <div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
    overlay.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.buy; let n = +b.dataset.n, got = 0;
      while (n-- > 0) {
        const p = portBuy(save, pid, id);
        if (save.gold < p || cargoCount(save.bag) >= cargoCap(save) || !bagAdd(lifeOf(), id, 1)) break;
        save.gold -= p; noteTrade(save, pid, id, 'buy', 1); got++;
      }
      if (!got) renderer.banner = { text: cargoCount(save.bag) >= cargoCap(save) ? '짐이 너무 많다' : '구매 불가', t: 1.4, color: '#ffb0a0' };
      else sfx('coin', { vol: 0.5 });
      writeSave(save); draw();
    }));
    overlay.querySelectorAll('[data-sell]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.sell; let n = +b.dataset.n, earn = 0;
      while (n-- > 0 && (save.bag[id] || 0) > 0) { const p = portSell(save, pid, id); save.bag[id]--; save.gold += p; earn += p; noteTrade(save, pid, id, 'sell', 1); }
      (save.trade ||= { revenue: 0, joined: false }).revenue += earn;
      if (!save.bag[id]) delete save.bag[id];
      if (earn) { sfx('coin', { vol: 0.6 }); renderer.banner = { text: `◆ ${earn} 받았다`, t: 1.2, color: '#f0c878' }; }
      writeSave(save); draw();
    }));
  };
  draw();
}
const portAgo = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : `${Math.round(m / 60)}시간 전`; };
function portBoardHtml(pid) {
  const P = PORTS[pid], other = Object.keys(PORTS).filter((k) => k !== pid && PORTS[k].routes.length);
  const seen = save.market?.seen || {};
  const head = `<tr><th>물건</th><th>여기서 사기</th><th>여기서 팔기</th>${other.map((o) => `<th>${esc(PORTS[o].name)}에서 팔기<br><small>${seen[o] ? portAgo(seen[o].t) + ' 본 값' : '모름'}</small></th>`).join('')}</tr>`;
  const rows = Object.keys(P.market).filter((id) => !CARGO[id].island).map((id) => `<tr><td>${esc(CARGO[id].name)}</td><td>${portBuy(save, pid, id) ?? '—'}</td><td>${portSell(save, pid, id) ?? '—'}</td>${other.map((o) => `<td>${seen[o]?.prices?.[id]?.sell ?? '?'}</td>`).join('')}</tr>`).join('');
  return `<table class="price-board">${head}${rows}</table>`;
}
function portShowBoard(pid) {
  rememberPrices(save, pid);
  showModal(`<h2>${esc(PORTS[pid].name)} 시세판</h2><p class="muted">다른 항구 값은 마지막으로 본 값 · 지금 값은 배 위 상인 정보원</p>${portBoardHtml(pid)}<div class="actions"><button data-close>닫는다</button></div>`);
}
// ── 항해: 배 갑판 위를 걸어 다니며 간다 (약 1분, 사건이 나면 길어진다) ──
let voyStash = null;
function startVoyage(from, to, route) {
  const ow = world;
  save.zoneMemory ||= {};
  if (ow.zoneId === 'world' || ow.zone?.id === 'world') save.zoneMemory.world = ow.exportMemory();
  if (ISLAND_DEFS[ow.zoneId]) save.zoneMemory[ow.zoneId] = ow.exportMemory();
  save.atIsland = null;
  voyStash = { world: ow, from, to };
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: SHIP_ZONE, zoneId: 'ship', seed: (Date.now() % 1e6) | 0, map: buildShipDeck(), story: save.story, codex: save.codex, ...shared() });
  world.player.hp = ow.player.hp; world.player.res = ow.player.res;
  world.loot = ow.loot; world.discovered = ow.discovered; world.codexStart = ow.codexStart;
  world.explored.fill(1);
  const evs = { ...SEA_EVENTS }; if (route.own) evs.merchantShip = { ...SEA_EVENTS.merchantShip, chance: SEA_EVENTS.merchantShip.own };
  world.voyage = { from, to, t: 0, dur: (route.time || 12) * 5 * (route.own ? SHIPS[save.ship.tier].speed : 1), eventAt: 10 + Math.random() * 20, events: evs, rolled: false, extra: 0, own: !!route.own };
  worldExtras(world);
  renderer.setWorld(world);
  renderer.banner = { text: `${destName(to)}(으)로`, sub: '배 위를 걸어 다닐 수 있다 · 선장 · 선원 · 상인 정보원과 이야기해 보자', t: 3.4, color: '#8ccfc9' };
  startMusic('palace');
  sfx('open', { vol: 0.6, rate: 0.7 });
  writeSave(save);
  startLoop();
}
function shipTalk(role) {
  const v = world.voyage, left = Math.max(0, Math.ceil(v.dur - v.t));
  if (role === 'captain') {
    showModal(`<h2>선장</h2><p>"${esc(destName(v.to))}까지 ${v.fighting ? '— 지금은 배가 멈췄소! 갑판의 놈들부터 치워 주시오!' : `대략 ${left}초면 닿겠소.`} ${v.extra > 0 ? `소동 탓에 ${Math.round(v.extra)}초쯤 늦어졌소.` : '바다가 조용하길 빕시다.'}"</p><div class="actions"><button data-close>알겠다</button></div>`);
  } else if (role === 'sailor') {
    const k = Math.random() < 0.4 ? learnNoktWay() : null;
    const r = k ? NOKT_WAYS[k].rumor : SEA_RUMORS[Math.floor(Math.random() * SEA_RUMORS.length)];
    showModal(`<h2>선원</h2><p>"${esc(r)}"</p>${k ? `<p class="muted">새로 안 곳: ${esc(NOKT_WAYS[k].name)}</p>` : ''}<div class="actions"><button data-close>고개를 끄덕인다</button></div>`);
  } else if (role === 'info') {
    const to = v.to, can = PORTS[to];
    showModal(`<h2>상인 정보원</h2><p>"${can ? `${esc(PORTS[to].name)} 시세가 궁금하시오? ◆ 10이면 오늘 아침 소식을 알려 드리지.` : '그 섬 시세는 나도 모르오.'}"</p>${portGoldRow()}
      <div class="actions">${can ? `<button id="buyInfo" ${save.gold >= 10 ? '' : 'disabled'}>◆ 10 내고 듣는다</button>` : ''}<button data-close class="ghost">됐다</button></div>`);
    const b = document.getElementById('buyInfo');
    if (b) b.onclick = () => {
      save.gold -= 10; rememberPrices(save, to); writeSave(save); sfx('coin', { vol: 0.5 });
      showModal(`<h2>${esc(PORTS[to].name)} 시세 (지금)</h2>${portBoardHtml(to)}<div class="actions"><button data-close>고맙소</button></div>`);
    };
  }
}
function showSeaEvent(id) {
  const ev = SEA_EVENTS[id], v = world.voyage;
  showModal(`<h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p><div class="soc-list">${ev.choices.map((c) => `<div class="soc-row"><span class="nm"><b>${esc(c.label)}</b></span><span class="muted">${esc(c.hint)}</span><span class="btns"><button class="sm" data-ch="${c.id}">고른다</button></span></div>`).join('')}</div>`, () => {});
  const done = (msg, color = '#f6dfae') => { hideModal(); v.waiting = false; if (msg) renderer.banner = { text: msg.text, sub: msg.sub, t: 3.4, color }; writeSave(save); };
  overlay.querySelectorAll('[data-ch]').forEach((b) => (b.onclick = () => {
    const c = b.dataset.ch, lv = save.level || 1;
    if (c === 'fight') { done({ text: id === 'serpent' ? '바다뱀이 갑판으로 기어오른다!' : '해적이 갑판에 올라탔다!', sub: '모두 쓰러뜨려야 배가 다시 나아간다' }, '#ff9a7a'); world.spawnBoarders(id === 'serpent' ? 'serpent' : 'pirates', lv); return; }
    if (c === 'join') { const g = 40 + lv * 3; save.gold += g; repOf().infamy += 8; done({ text: `해적과 함께 승객들의 짐을 털었다 · ◆ ${g}`, sub: `악명 +8 (지금 ${repOf().infamy}): 언젠가 이 일이 소문날지도 모른다` }, '#ff7a7a'); return; }
    if (c === 'pay') { let lost = 0; for (const k of Object.keys(CARGO)) { const n = save.bag[k] || 0, l = Math.ceil(n / 2); if (l) { save.bag[k] = n - l; lost += l; if (!save.bag[k]) delete save.bag[k]; } } done({ text: lost ? `교역품 ${lost}개를 내주었다` : '내줄 짐이 없다는 걸 알자 해적이 침을 뱉고 떠났다', sub: '해적선이 멀어진다' }); return; }
    if (c === 'raid') { done({ text: '상선에 갈고리를 걸었다!', sub: '호위병을 모두 쓰러뜨리자' }, '#ff9a7a'); world.spawnBoarders('merchant', lv); return; }
    if (c === 'flee') { v.dur += 8; done({ text: '돛을 펴고 멀리 돌아갔다', sub: '뱃길이 8초 길어졌다' }); return; }
    if (c === 'save') {
      repOf().fame += 3; v.dur += 5;
      const gift = ['windWheat', 'woolBale', 'mistSalt', 'driedFish'][Math.floor(Math.random() * 4)];
      const gave = Math.random() < 0.5 && cargoCount(save.bag) + 2 <= CARGO_CAP && bagAdd(lifeOf(), gift, 2);
      if (!gave) save.gold += 25;
      done({ text: '표류자를 건져 올렸다', sub: `명성 +3 · 고맙다며 ${gave ? `${CARGO[gift].name} 2개` : '◆ 25'}를 건넸다` }, '#9fe8b0');
      return;
    }
    done(null);
  }));
}
function voyageResult(s) {
  const lv = save.level || 1;
  if (s.t === 'voyageWon' && s.kind === 'merchant') { const g = 120 + lv * 6; let n = 0; for (let i = 0; i < 6; i++) if (cargoCount(save.bag) < cargoCap(save) && bagAdd(lifeOf(), ['goldSilk', 'redSpice', 'iceCrystal', 'windWheat'][Math.floor(Math.random() * 4)], 1)) n++; polGain({ gold: g, infamy: 10, raid: 1 }); addChronicle(`바다에서 황금 돛 상선이 털렸다. ${heroName()}`); renderer.banner = { text: `상선을 털었다 · ◆ ${g}`, sub: `교역품 ${n}개 · 악명 +10`, t: 3.6, color: '#ff9a7a' }; writeSave(save); return; }
  if (s.t === 'voyageWon') {
    if (s.kind === 'serpent') { const g = 40 + lv * 3; save.gold += g; repOf().fame += 4; const sc = bagAdd(lifeOf(), 'serpentScale', 2); renderer.banner = { text: `거대 바다뱀을 물리쳤다 · ◆ ${g}`, sub: `명성 +4${sc ? ' · 바다뱀 비늘 2개' : ''} · 배가 다시 나아간다`, t: 3.6, color: '#9fe8b0' }; }
    else { const g = 50 + lv * 4; save.gold += g; repOf().fame += 5; const rum = cargoCount(save.bag) + 2 <= CARGO_CAP && bagAdd(lifeOf(), 'pirateRum', 2); renderer.banner = { text: `해적을 물리쳤다 · ◆ ${g}`, sub: `명성 +5${rum ? ' · 해적 럼주 2병' : ''} · 배가 다시 나아간다`, t: 3.6, color: '#9fe8b0' }; }
  } else {
    if (s.kind === 'serpent') renderer.banner = { text: '바다뱀에게 밀려 쓰러졌다', sub: '선원들이 작살로 쫓아냈다 · 배가 다시 나아간다', t: 3.6, color: '#ffb0a0' };
    else {
      let lost = 0; for (const k of Object.keys(CARGO)) { const n = save.bag[k] || 0, l = Math.ceil(n / 2); if (l) { save.bag[k] = n - l; lost += l; if (!save.bag[k]) delete save.bag[k]; } }
      const g = Math.floor(save.gold * 0.1); save.gold -= g;
      renderer.banner = { text: '해적에게 졌다', sub: `교역품 ${lost}개와 ◆ ${g}을(를) 빼앗겼다 · 해적은 떠났다`, t: 3.8, color: '#ffb0a0' };
    }
  }
  writeSave(save);
}
function arriveVoyage() {
  const ship = world, st = voyStash, P = overworldBase().ports?.[st?.to];
  voyStash = null;
  if (st && PORTS[st.to]?.island) { const took = Math.round(ship.voyage.t + ship.voyage.extra); enterIsland(st.to, { hp: ship.player.hp, res: ship.player.res, loot: ship.loot }); rememberPrices(save, st.to); renderer.banner = { text: `${PORTS[st.to].name}에 닿았다`, sub: `뱃길 ${took}초`, t: 3.4, color: '#8ccfc9' }; return; }
  if (!st || !P) { enterWorld(); return; }
  const took = Math.round(ship.voyage.t + ship.voyage.extra);
  if (PORTS[st.to]?.island) { enterIsland(st.to, { hp: ship.player.hp, res: ship.player.res, loot: ship.loot }); rememberPrices(save, st.to); return; }
  if (!st.world || st.world.zoneId !== 'world') enterWorld({ x: P.arrive.x, y: P.arrive.y - 24 });
  else {
    world = st.world;
    world.player.x = P.arrive.x; world.player.y = P.arrive.y; world.player.dashT = 0;
    world.signals.length = 0; world.events.length = 0;
    world.setBuild(buildNow()); world.applyPersist();
    for (const al of world.allies) { al.x = P.arrive.x + (Math.random() - 0.5) * 30; al.y = P.arrive.y + 10; }
    renderer.setWorld(world);
    startMusic('plaza'); startLoop();
  }
  world.player.hp = Math.min(world.d.maxHp, ship.player.hp); world.player.res = ship.player.res;
  world.reveal(true);
  rememberPrices(save, st.to);
  renderer.banner = { text: `${PORTS[st.to].name}에 닿았다`, sub: `뱃길 ${took}초 · 교역소에서 짐을 팔아 보자`, t: 3.6, color: '#8ccfc9' };
  sfx('open', { vol: 0.6 });
  writeSave(save);
}
function updateVoyBar() {
  let el = document.getElementById('voyBar');
  const v = world?.voyage;
  if (!v || gameEl.hidden) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('div'); el.id = 'voyBar'; gameEl.appendChild(el); }
  el.hidden = false;
  const k = Math.min(1, v.t / v.dur), txt = v.fighting ? '⚓ 배가 멈췄다. 갑판의 적을 모두 쓰러뜨리자' : `⛵ ${destName(v.to)}까지 약 ${Math.max(0, Math.ceil(v.dur - v.t))}초`;
  if (el.dataset.txt !== txt) { el.dataset.txt = txt; el.innerHTML = `<span>${esc(txt)}</span><i style="width:${Math.round(k * 100)}%"></i>`; }
  else el.querySelector('i').style.width = `${Math.round(k * 100)}%`;
}

// ═══════ 녹트 하벤 (반란 세력 녹타리스의 지하 도시) ═══════
// 숨은 입구 셋은 처음엔 모른다. 소문꾼 · 배 위 선원 · 녹트 하벤 사람들에게서 들어야 들어갈 수 있다.
const NOKT_WAYS = {
  well: { name: '폐허 도시의 무너진 우물', look: '돌 테두리가 무너진 오래된 우물이다. 밑에서 서늘한 바람과 함께 희미한 횃불 냄새가 올라온다.', rumor: '폐허 도시 한가운데 무너진 우물 말이오, 밧줄을 타고 내려가면 바닥이 아니라 굴이 나온다더군. 밤의 사람들이 드나든다오.' },
  sewer: { name: '왕도 하수구', look: '무너진 왕성 남쪽 들판의 녹슨 하수구 철창. 창살 하나가 유난히 매끈하다. 누군가 자주 열고 닫은 것처럼.', rumor: '왕성 남쪽 하수구 철창, 셋째 창살이 빠진다오. 왕국 수로를 따라가면 녹트 하벤이지. 경비병들 코앞이라 대담한 놈들만 쓰지만.' },
  mine: { name: '황야의 옛 광산', look: '황야 바위에 박힌 버려진 광산 입구. 「위험 · 출입 금지」 팻말 뒤로 새 발자국이 나 있다.', rumor: '황야의 버려진 광산은 진짜로 버려진 게 아니오. 드워프가 파던 갱도가 지하 도시까지 이어져 있지. 안쪽엔 괴물도 산다더군.' },
};
const noktOf = () => (save.nokt ||= { known: {} });
// 아직 모르는 입구 하나를 알려 준다 (없으면 null)
function learnNoktWay() {
  if (!isOpen(save, 'systems', 'politics')) return null; // 녹트 하벤은 뺐다
  const N = noktOf(), left = Object.keys(NOKT_WAYS).filter((k) => !N.known[k]);
  if (!left.length) return null;
  const k = left[Math.floor(Math.random() * left.length)];
  N.known[k] = true; writeSave(save);
  return k;
}
let noktStash = null;
function noktTalk(id) {
  if (id.startsWith('noktIn_')) {
    const k = id.slice(7), W = NOKT_WAYS[k];
    if (!noktOf().known[k]) { showModal(`<h2>${esc(W.name)}</h2><p>${esc(W.look)}</p><p class="muted">들어가는 길을 모른다 · 소문을 듣자</p><div class="actions"><button data-close>돌아선다</button></div>`); return true; }
    showModal(`<h2>${esc(W.name)}</h2><p>${esc(W.look)}</p><p>소문대로라면 이 아래가 녹트 하벤이다.</p><div class="actions"><button id="noktGo">내려간다</button><button data-close class="ghost">그만둔다</button></div>`);
    document.getElementById('noktGo').onclick = () => { hideModal(); enterNokt(k); };
    return true;
  }
  if (id === 'rumor_village' && !isOpen(save, 'systems', 'politics')) return villageTalk('theo');
  if (id === 'rumor_village') {
    const left = isOpen(save, 'systems', 'politics') ? Object.keys(NOKT_WAYS).filter((k) => !noktOf().known[k]) : [];
    showModal(`<h2>뒷골목 소문꾼 테오</h2><p>"정보는 공짜가 아니오. ◆ 15면 쓸 만한 이야기 하나 해 드리지. ${left.length ? '요즘 밤에 사람들이 사라지는 곳들 얘기라든가…' : '바다 건너 섬들 시세 얘기라든가…'}"</p>${portGoldRow()}
      <div class="actions"><button id="buyRumor" ${save.gold >= 15 ? '' : 'disabled'}>◆ 15 내고 듣는다</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('buyRumor').onclick = () => {
      save.gold -= 15; sfx('coin', { vol: 0.5 });
      const k = learnNoktWay();
      const text = k ? NOKT_WAYS[k].rumor : SEA_RUMORS[Math.floor(Math.random() * SEA_RUMORS.length)];
      showModal(`<h2>소문</h2><p>"${esc(text)}"</p>${k ? `<p class="muted">새로 안 곳: ${esc(NOKT_WAYS[k].name)}: 지도에서 찾아가 보자</p>` : ''}<div class="actions"><button data-close>고개를 끄덕인다</button></div>`);
      writeSave(save);
    };
    return true;
  }
  if (!id.startsWith('nokt_')) return false;
  const role = id.slice(5);
  const say = (title, text, extra = '') => showModal(`<h2>${esc(title)}</h2><p>"${esc(text)}"</p>${extra}<div class="actions"><button data-close>돌아선다</button></div>`);
  if (role.startsWith('exit_')) { exitNokt(role.slice(5)); return true; }
  if (role === 'broker') {
    const k = learnNoktWay();
    say('중개인 벡', `녹타리스? 처음 듣는 이름이오…라고 잡아떼려 했는데, 여기까지 내려온 걸 보니 눈치가 빠르구려. 아직은 믿기 어렵소. 밖에서 뭘 하는지 좀 지켜보겠소.${k ? ` 아, 그리고: ${NOKT_WAYS[k].rumor}` : ''}`, k ? `<p class="muted">새로 안 곳: ${esc(NOKT_WAYS[k].name)}</p>` : '');
    return true;
  }
  if (role === 'black') { portShowTrade('noktBlack'); return true; }
  if (role === 'rebel1' || role === 'rebel2') {
    const lines = ['카일라 단장님은 옛 기사단장이었소. 왕이 성지 조각을 빼앗아 가는 걸 보다 못해 나오셨지.', '여기선 칼집에서 칼 빼지 마시오. 시비는 투기장에서나 거는 거요.', '동쪽 갱도 깊은 곳에 이상한 표식이 늘고 있소. 교단이라나… 왕국보다 그쪽이 더 무섭소.', '안개 부두에 화약 통을 가져가면 값을 잘 쳐주는 사람이 있소. 경비병만 조심하면.'];
    say('녹타리스 반란군', lines[Math.floor(Math.random() * lines.length)]);
    return true;
  }
  if (role === 'guard') { say('갱도 파수꾼', '이 너머가 깊은 갱도요. 들어갈수록 험하오: 무너진 갱 Lv 15~22, 버려진 채굴장 Lv 22~30, 맨 안쪽 교단의 흔적은 Lv 32~40. 거기서 나는 소리는 들은 척도 하지 마시오.'); return true; }
  if (role === 'healer') {
    world.player.hp = world.d.maxHp; world.player.st = {};
    save.zoneMemory ||= {}; save.zoneMemory.nokt = world.exportMemory(); writeSave(save);
    say('치료사 엘레', '여긴 다친 반란군이 쉬어 가는 곳이오. 상처는 다 싸맸소. 몸 성히 다니시오.', '<p class="muted">체력을 모두 되찾았다 · 저장했다</p>');
    sfx('levelup', { vol: 0.4 });
    return true;
  }
  if (role === 'forge') {
    const R = repOf(), cost = 15;
    showModal(`<h2>위조꾼 몰</h2><p>"장부에 적힌 이름 한 줄 지우는 데 ◆ ${cost}씩. 소문이란 게 돈 앞에선 금방 잊히거든. 현상금이 붙으면 그것도 여기서 지워 드리지."</p>
      <p class="muted">지금 악명 <b>${R.infamy}</b> · 명성 <b>${R.fame}</b></p>${portGoldRow()}
      <div class="actions"><button id="wipe5" ${R.infamy > 0 && save.gold >= cost * Math.min(5, R.infamy) ? '' : 'disabled'}>악명 5 지우기 · ◆ ${cost * Math.min(5, R.infamy || 5)}</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('wipe5').onclick = () => { const n = Math.min(5, R.infamy); save.gold -= cost * n; R.infamy -= n; writeSave(save); sfx('coin', { vol: 0.5 }); noktTalk('nokt_forge'); };
    return true;
  }
  if (role === 'pit') { showPit(); return true; }
  return false;
}
// 지하 투기장: 돈을 걸고 싸운다. 이기면 건 돈의 두 배, 지면 건 돈을 잃는다 (쓰러지지는 않는다)
const PIT_TIERS = [
  { id: 'low', name: '하급 · 떠돌이 칼잡이', bet: 30, foe: 'bandit', lv: 15, hp: 2.2 },
  { id: 'mid', name: '중급 · 황야의 약탈자', bet: 80, foe: 'orcRaider', lv: 25, hp: 3 },
  { id: 'high', name: '상급 · 도마뱀 투사', bet: 200, foe: 'lizardWarrior', lv: 35, hp: 4 },
];
function showPit() {
  if (world.pit) { showModal('<h2>지하 투기장</h2><p>"싸움 중이오! 구경꾼들이 소리를 지른다."</p><div class="actions"><button data-close>알겠다</button></div>'); return; }
  showModal(`<h2>지하 투기장 · 주인 그롬</h2><p>"돈을 걸고 모래판에 들어가시오. 이기면 두 배, 지면 그 돈은 내 거요. 죽진 않소: 쓰러지면 끌어내 주지."</p>${portGoldRow()}
    <div class="soc-list">${PIT_TIERS.map((T, i) => `<div class="soc-row"><span class="nm"><b>${esc(T.name)}</b></span><span class="muted">상대 Lv ${T.lv} · 이기면 ◆ ${T.bet * 2}</span><span class="btns"><button class="sm" data-pit="${i}" ${save.gold >= T.bet ? '' : 'disabled'}>◆ ${T.bet} 건다</button></span></div>`).join('')}</div>
    <div class="actions"><button data-close class="ghost">됐다</button></div>`);
  overlay.querySelectorAll('[data-pit]').forEach((b) => (b.onclick = () => {
    const T = PIT_TIERS[+b.dataset.pit];
    if (save.gold < T.bet) return;
    save.gold -= T.bet; writeSave(save);
    hideModal();
    const P = world.map.pit, p = world.player;
    p.x = P.x * TILE + 8 - 40; p.y = P.y * TILE + 8; p.invuln = 1;
    const e = world.makeEnemy(T.foe, P.x * TILE + 8 + 40, P.y * TILE + 8, { noAffix: true });
    world.applyLevel(e, T.lv); e.hp = e.maxHp = Math.round(e.maxHp * T.hp); e.champion = T.name.split('· ')[1];
    e.state = 'chase'; e.home = { x: e.x, y: e.y };
    world.enemies.push(e);
    world.pit = { e, bet: T.bet, tier: T.id };
    renderer.banner = { text: '싸워라!', sub: `${T.name} · 걸린 돈 ◆ ${T.bet}`, t: 2.4, color: '#ff9a7a' };
    sfx('hitHeavy', { vol: 0.8, rate: 0.7 });
  }));
}
function pitResult(s) {
  if (s.tier === 'duel' && duelCb) { const cb = duelCb; duelCb = null; cb(s.t === 'pitWon'); writeSave(save); return; }
  if (s.t === 'pitWon') { save.gold += s.bet * 2; repOf().fame += 1; renderer.banner = { text: `이겼다! ◆ ${s.bet * 2}`, sub: '구경꾼들이 발을 구른다 · 명성 +1', t: 3, color: '#f0c878' }; sfx('levelup', { vol: 0.6 }); }
  else renderer.banner = { text: '모래판에 쓰러졌다', sub: `건 돈 ◆ ${s.bet}을 잃었다`, t: 3, color: '#ffb0a0' };
  writeSave(save);
}
function enterNokt(way) {
  const ow = world;
  save.zoneMemory ||= {};
  if (ow.zoneId === 'world') save.zoneMemory.world = ow.exportMemory();
  noktStash = { world: ow, way };
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: NOKT_ZONE, zoneId: 'nokt', seed: 333, map: buildNoktHaven(), memory: save.zoneMemory.nokt, story: save.story, codex: save.codex, ...shared() });
  const ex = world.map.exits[way];
  world.player.x = ex.x * TILE + 8; world.player.y = ex.y * TILE + 8 + 10;
  world.player.hp = ow.player.hp; world.player.res = ow.player.res;
  world.loot = ow.loot; world.discovered = ow.discovered; world.codexStart = ow.codexStart;
  world.reveal(true);
  renderer.setWorld(world);
  renderer.banner = { text: '녹트 하벤', sub: '밤의 항구: 반란 세력 녹타리스의 지하 도시', t: 3.6, color: '#c8a0ff' };
  noktOf().visited = true;
  worldExtras(world);
  startMusic('cave', 'combat'); sfx('drop', { vol: 0.6, rate: 0.7 });
  writeSave(save);
  startLoop();
}
function exitNokt(way) {
  save.zoneMemory ||= {}; save.zoneMemory.nokt = world.exportMemory();
  noktOf().known[way] = true; // 나가 본 길은 안다
  const city = world, st = noktStash; noktStash = null;
  const pos = overworldBase().hidden?.[way];
  const at = pos ? { x: pos.x * TILE + 8, y: pos.y * TILE + 8 } : null;
  if (!st?.world || st.world.zoneId !== 'world') { enterWorld(at ? { x: at.x, y: at.y - 24 + 30 } : null); }
  else {
    world = st.world;
    if (at) { world.player.x = at.x; world.player.y = at.y + 26; }
    world.signals.length = 0; world.events.length = 0;
    world.setBuild(buildNow()); world.applyPersist();
    for (const al of world.allies) { al.x = world.player.x + (Math.random() - 0.5) * 30; al.y = world.player.y + 10; }
    renderer.setWorld(world);
    startMusic('plaza'); startLoop();
  }
  world.player.hp = Math.min(world.d.maxHp, city.player.hp); world.player.res = city.player.res;
  world.reveal(true);
  renderer.banner = { text: NOKT_WAYS[way].name, sub: '땅 위로 나왔다', t: 2.6, color: '#f6dfae' };
  writeSave(save);
}

// ═══════ 바다 건너 섬 · 황금 돛 연맹(상인 길드 · 경매장 · 조선소 · 내 가게) · 섬의 일 · 성지의 새 시설 ═══════
// 사람 · 물건을 세울 자리: 마른 땅(물 · 건물 칸 아님) · 막히지 않음 · 다른 사람과 겹치지 않음 — 가까운 곳부터 넓혀 가며 찾는다
const freeSpot = (w, x, y) => {
  const dry = (tx, ty) => { const k = Math.floor(ty / TILE) * w.tw + Math.floor(tx / TILE); return w.tiles ? w.tiles[k] === 0 : true; };
  const crowd = (tx, ty) => w.objects.some((o) => o.kind !== 'door' && Math.abs(o.x - tx) < 18 && Math.abs(o.y - ty) < 14);
  for (let r = 0; r < 200; r += 4) for (let a = 0; a < 16; a++) { const tx = x + Math.cos(a / 16 * Math.PI * 2) * r, ty = y + Math.sin(a / 16 * Math.PI * 2) * r; if (!w.blocked(tx, ty, 6) && dry(tx, ty) && dry(tx, ty + 6) && !crowd(tx, ty)) return { x: tx, y: ty, ok: r < 72 }; }
  for (let r = 0; r < 60; r += 4) for (let a = 0; a < 12; a++) { const tx = x + Math.cos(a / 12 * Math.PI * 2) * r, ty = y + Math.sin(a / 12 * Math.PI * 2) * r; if (!w.blocked(tx, ty, 6)) return { x: tx, y: ty }; }
  return { x, y };
};
// 섬마다 따로 벤 나무 기록 (본섬 기록이 지워지지 않게)
function islandLife(id) { const L = lifeOf(); L.chopped = ((save.islandChop ||= {})[id] ||= {}); return L; }
function enterIsland(id, carry = null) {
  save.zoneMemory ||= {};
  keepMercs();
  world = new World({ build: buildNow(), mode: 'field', zone: islandZone(id), zoneId: id, seed: 700 + id.length * 13, map: islandMap(id), memory: save.zoneMemory[id], story: save.story, codex: save.codex, ...shared(), life: islandLife(id) });
  fieldMercs();
  const m = world.map;
  world.player.x = m.arrive.x; world.player.y = m.arrive.y;
  if (carry) { world.player.hp = Math.min(world.d.maxHp, carry.hp); world.player.res = carry.res; world.loot = carry.loot || world.loot; }
  world.reveal(true);
  save.atIsland = id; (save.visitedPorts ||= {})[id] = true;
  worldExtras(world);
  renderer.setWorld(world);
  const D = ISLAND_DEFS[id];
  renderer.banner = { text: D.name, sub: `${D.nation} · ${D.mood} · 권장 Lv ${D.lv[0]}~${D.lv[1]}`, t: 4, color: '#8ccfc9' };
  startMusic(id === 'frost' ? 'frost' : id === 'sand' ? 'rift' : id === 'mist' ? 'cave' : 'plaza'); startLoop();
  writeSave(save);
}
// 세계에 들어갈 때마다 붙이는 것: 이름 위 지위 · 아기 용 · 연대기 비석 · 고위 관계자 · 성지의 새 시설
function worldExtras(w) {
  if (save.migrateNote) { const t = save.migrateNote; delete save.migrateNote; setTimeout(() => renderer.note(t, '#f0b848'), 1200); } // 예전 저장을 바꾼 것 한 줄 알림
  w.title = isOpen(save, 'systems', 'politics') ? titleOf(save) : null; lastTitle = w.title?.text; // 머리 위 지위 글(여행자 · 방랑가 …)은 정치의 것이라 정치를 닫은 동안 없다
  if (save.whelp && !w.allies.some((a) => a.whelp)) w.allies.push({ id: w.nextId++, kind: 'spirit', elem: 'fire', whelp: true, x: w.player.x + 12, y: w.player.y - 10, t: 1e9, max: 1e9, atk: w.skillAtk('best') * 0.35, cd: 1, phase: 0, dir: 1 });
  if (w.zoneId === 'world' && !w.objects.some((o) => o.kind === 'npc' && o.id === 'chief')) { // 촌장: 내 집 문 앞 (여정을 맡긴다 · data/journey.js GIVERS)
    const hd = w.objects.find((o) => o.kind === 'door' && o.house === 'home');
    if (hd) { const at = w.openSpot(hd.x + 30, hd.y + 22); w.objects.push({ kind: 'npc', id: 'chief', art: 'chief', x: at.x, y: at.y, label: '촌장과 이야기', reusable: true }); }
  }
  if (w.zoneId === 'world') {
    const ow = overworldBase(), kd = ow.villages?.knight?.door || (ow.sanctums?.knight && { x: ow.sanctums.knight.x * TILE + 8, y: ow.sanctums.knight.y * TILE + 8 });
    if (kd) {
      const put = (o, dx, dy) => { const s = freeSpot(w, kd.x + dx * TILE, kd.y + dy * TILE); w.objects.push({ ...o, x: s.x, y: s.y, reusable: true }); };
      // 왕도: 모병관 · 연대기 비석은 남문 앞, 고위 관계자는 귀족 거리의 자기 저택 앞 (국왕은 왕성 문 앞)
      const CAPM = ow.capital, putAt = (o, tx, ty) => { const s = freeSpot(w, tx * TILE + 8, ty * TILE + 8); w.objects.push({ ...o, x: s.x, y: s.y, reusable: true }); };
      const POL = isOpen(save, 'systems', 'politics'); // 정치를 뺐다(2026-12-08): 모병관 · 연대기 · 고위 관계자 · 감옥 · 처형장 사람은 세계에 두지 않는다
      if (!POL) { const cut = /^(cap_jailer|cap_herald|cap_exec|cap_prisoner|cap_prisonerYard|cap_guard_prison)$/; for (let i = w.objects.length - 1; i >= 0; i--) if (cut.test(w.objects[i].id || '')) w.objects.splice(i, 1); }
      if (!POL) { /* 없음 */ } else if (CAPM) { putAt({ kind: 'npc', id: 'pol_recruiter', art: 'recruiter', label: '아우렐리온 모병관과 이야기 · 입단' }, CAPM.outside.recruiter.x, CAPM.outside.recruiter.y); putAt({ kind: 'chronicle', id: 'chronicle', label: '연대기 비석 읽기' }, CAPM.outside.chronicle.x, CAPM.outside.chronicle.y); }
      else { put({ kind: 'npc', id: 'pol_recruiter', art: 'recruiter', label: '아우렐리온 모병관과 이야기 · 입단' }, -15, 2); put({ kind: 'chronicle', id: 'chronicle', label: '연대기 비석 읽기' }, 15, 2); }
      if (POL) for (const id of Object.keys(OFFICIALS)) {
        const O = OFFICIALS[id]; if (O.where !== 'castle') continue; const now = officialNow(save, id); if (!now) continue;
        const o = { kind: 'npc', id: 'official_' + id, art: O.king ? 'king' : id, label: `${O.title} ${now.name}${now.gen > 1 ? ` (${now.gen}대째)` : ''}` };
        const home = O.king ? CAPM?.king : CAPM?.homes?.[id];
        if (home) putAt(o, home.x, home.y); else put(o, O.at[0], O.at[1] + 8);
      }
    }
    // 성지마다 숙소(부활 지점) · 종족 대장간 · 고유 콘텐츠
    for (const [race, v] of Object.entries(ow.villages || {})) {
      const d = v.door; if (!d) continue;
      // 문 앞이 바다 · 호수면 반대쪽 · 옆쪽으로 (바닷가 성지에서 사람이 물 위에 서지 않게)
      const put = (o, dx, dy) => {
        let s = null;
        for (const [a, b] of [[dx, dy], [dx, -dy], [dy, dx], [-dy, -dx]]) { const c = freeSpot(w, d.x + a * TILE, d.y + b * TILE); if (c.ok) { s = c; break; } }
        if (!s) { // 네 방향 다 물이면: 문 둘레 마른 땅 중 원래 자리에 가장 가까운 곳
          const tx0 = d.x + dx * TILE, ty0 = d.y + dy * TILE; let bd = 1e9;
          for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) {
            const px = d.x + x * TILE, py = d.y + y * TILE, k = Math.floor(py / TILE) * w.tw + Math.floor(px / TILE);
            if (w.tiles[k] !== 0 || w.blocked(px, py, 6) || w.objects.some((q) => Math.abs(q.x - px) < 18 && Math.abs(q.y - py) < 14)) continue;
            const dd = Math.hypot(px - tx0, py - ty0); if (dd < bd) { bd = dd; s = { x: px, y: py }; }
          }
          s ||= freeSpot(w, tx0, ty0);
        }
        w.objects.push({ ...o, x: s.x, y: s.y, reusable: true });
      };
      put({ kind: 'npc', id: 'sanct_inn_' + race, art: 'innkeeper', label: `${SANCTUMS[race].name} 숙소 · 쉬기 · 부활 지점` }, -9, 14);
      put({ kind: 'npc', id: 'sanct_forge_' + race, art: 'smith', label: `${SANCTUMS[race].name} 종족 대장간` }, 9, 14);
      if (UNIQ[race]) put({ kind: 'npc', id: 'sanct_uniq_' + race, art: UNIQ[race].art, label: UNIQ[race].label }, 0, 17);
    }
    if (save.respawnAt && w.respawnPending) { const v = ow.villages?.[save.respawnAt]; if (v?.door) { const s = freeSpot(w, v.door.x - 9 * TILE, v.door.y + 16 * TILE); w.player.x = s.x; w.player.y = s.y; w.reveal(true); } }
  }
  if (w.zoneId === 'nokt') {
    const put = (o, tx, ty) => { const s = freeSpot(w, tx * TILE + 8, ty * TILE + 8); w.objects.push({ ...o, x: s.x, y: s.y, reusable: true }); };
    put({ kind: 'chronicle', id: 'chronicle', label: '연대기 비석 읽기' }, 56, 46);
    for (const id of Object.keys(OFFICIALS)) { const O = OFFICIALS[id]; if (O.where !== 'nokt') continue; const now = officialNow(save, id); if (now) put({ kind: 'npc', id: 'official_' + id, art: O.king ? 'kaila' : id, label: `${O.title} ${now.name}${now.gen > 1 ? ` (${now.gen}대째)` : ''}` }, O.at[0], O.at[1]); }
  }
  // 비밀 의뢰 표적 · 용병 의뢰 대상이 이 세계에 있으면 세운다
  const C = save.contract;
  if (C && !C.done && C.zone === w.zoneId) {
    const [e] = w.spawnGroup([[C.foe, 1, null]], C.x, C.y, C.lv, { idle: true });
    e.champion = C.name; e.contract = true; e.hp = e.maxHp = e.maxHp * 4;
    w.track = { x: C.x, y: C.y, name: C.name };
  }
}
let lastTitle = null;

// ── 일반 결투 (모래판 · 창 시합 · 투기 대회): 쓰러지지 않고 진다 ──
let duelCb = null;
function startDuel({ foe, lv, hp = 3, name, at, onEnd }) {
  const p = world.player, c = at || { x: p.x + 50, y: p.y };
  const e = world.makeEnemy(foe, c.x, c.y, { noAffix: true });
  world.applyLevel(e, lv); e.hp = e.maxHp = Math.round(e.maxHp * hp); e.champion = name; e.state = 'chase'; e.home = { x: c.x, y: c.y };
  world.enemies.push(e); world.pit = { e, bet: 0, tier: 'duel' }; duelCb = onEnd;
  renderer.banner = { text: '결투!', sub: name, t: 2.2, color: '#ff9a7a' }; sfx('hitHeavy', { vol: 0.8, rate: 0.7 });
}
// ── 처치 의뢰 (용병 · 유령 · 현상금 · 교단): 받은 뒤 그 몬스터를 n마리 ──
const killsOf = (types) => types.reduce((s, t) => s + (save.codex?.kills?.[t] || 0), 0);
function killQuest(key, def) { // def: { types, n, title, reward:{gold, fame, infamy, cult, aff} }
  const Q = (save.kq ||= {}), q = Q[key];
  if (q) {
    const got = killsOf(q.types) - q.base;
    if (got >= q.n) {
      delete Q[key]; save.gold += q.reward.gold || 0; const R = repOf(); R.fame += q.reward.fame || 0; R.infamy += q.reward.infamy || 0; if (q.reward.cult) polOf().cult += q.reward.cult;
      writeSave(save); sfx('levelup', { vol: 0.6 });
      return `<p><b>의뢰 완료: ${esc(q.title)}</b>: ◆ ${q.reward.gold || 0}${q.reward.fame ? ` · 명성 +${q.reward.fame}` : ''}${q.reward.infamy ? ` · 악명 +${q.reward.infamy}` : ''}</p>`;
    }
    return `<p class="muted">맡은 의뢰: ${esc(q.title)}: ${Math.max(0, got)} / ${q.n}</p>`;
  }
  return null;
}
const takeQuest = (key, def) => { (save.kq ||= {})[key] = { ...def, base: killsOf(def.types) }; writeSave(save); };
const questBtn = (key, def) => `<button id="kq_${key}">받는다: ${esc(def.title)} (${def.n}마리 · ◆ ${def.reward.gold})</button>`;
function bindQuest(key, def, after) { const b = document.getElementById('kq_' + key); if (b) b.onclick = () => { takeQuest(key, def); renderer.banner = { text: '의뢰를 받았다', sub: def.title, t: 2.4, color: '#f6dfae' }; after?.(); }; }

// ── 성지 고유 콘텐츠 ──
const UNIQ = {
  // 엘프 정령 교감소 · 기사 창 시합 · 오크 등급전(나중에 온라인 대전) · 언데드 강령 의식 · 용알 부화장은 없앴다 (2026-12-15 사용자 · 코드는 남김)
  wizard: { art: 'altar', label: '주문 연구실 · 주문서 만들기' },
  assassin: { art: 'broker', label: '그림자 길드 · 비밀 의뢰' },
  dragon: { art: 'res_dragon_0', label: '용족 대장장이 카스 · 핵 승급' },
};
function sanctTalk(id) {
  const [, kind, race] = id.split('_');
  const own = save.race === race, S = SANCTUMS[race];
  const done = (msg) => { renderer.banner = { text: msg, t: 2.6, color: '#f6dfae' }; writeSave(save); };
  if (kind === 'inn') {
    const cost = own ? 0 : 20;
    showModal(`<h2>${esc(S.name)} 숙소</h2><p>"쉬어 가시오. 여기서 묵으면 쓰러져도 이 숙소에서 깨어나게 해 드리지."</p><p class="muted">${own ? '같은 종족은 공짜' : `하룻밤 ◆ ${cost}`}${save.respawnAt === race ? ' · 지금 이곳이 부활 지점' : ''}</p>${portGoldRow()}<div class="actions"><button id="innRest" ${save.gold >= cost ? '' : 'disabled'}>묵는다</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('innRest').onclick = () => { save.gold -= cost; save.respawnAt = race; world.player.hp = world.d.maxHp; save.zoneMemory.world = world.exportMemory(); hideModal(); done(`${S.name} 숙소에서 쉬었다 · 부활 지점이 되었다`); sfx('levelup', { vol: 0.4 }); };
    return;
  }
  if (kind === 'forge') { showRaceForge(race); return; }
  // 고유
  if (race === 'wizard') {
    const cost = own ? 20 : 40;
    showModal(`<h2>마탑 주문 연구실</h2><p>"마력 수정 하나와 연구비면 주문서 한 장을 써 주지. 한 번 쓰면 사라지는 강한 마법이야."</p><p class="muted">마력 수정 ${save.bag.manaCrystal || 0}개 · 연구비 ◆ ${cost}${own ? ' (마법사 할인)' : ''}</p>${portGoldRow()}
      <div class="soc-list">${SCROLL_SHOP.map((sid) => `<div class="soc-row"><span class="nm"><b>${esc(GOODS[sid].name)}</b></span><span class="muted">${esc(GOODS[sid].desc)}</span><span class="btns"><button class="sm" data-scroll="${sid}" ${(save.bag.manaCrystal || 0) >= 1 && save.gold >= cost ? '' : 'disabled'}>만든다</button></span></div>`).join('')}</div><div class="actions"><button data-close class="ghost">됐다</button></div>`);
    overlay.querySelectorAll('[data-scroll]').forEach((b) => (b.onclick = () => { if (!bagAdd(lifeOf(), b.dataset.scroll, 1)) return; save.bag.manaCrystal--; if (!save.bag.manaCrystal) delete save.bag.manaCrystal; save.gold -= cost; sfx('reaction', { vol: 0.5 }); writeSave(save); sanctTalk(id); }));
    return;
  }
  if (race === 'knight') {
    const P = polOf(), dub = P.faction === 'aurelion' && P.rank >= 2 && !P.dubbed;
    showModal(`<h2>마상 창 시합장</h2><p>"말을 타고 창을 겨루는 오래된 시합이오. 이기면 상금과 명예를 얻지!"${dub ? ' 그리고… 그대는 서임식을 받을 자격이 있구려.' : ''}</p>
      <div class="actions"><button id="joust">시합에 나간다 (상대 Lv ${Math.max(10, save.level)})</button>${dub ? '<button id="dubbing">기사 서임식을 받는다</button>' : ''}<button data-close class="ghost">됐다</button></div>`);
    document.getElementById('joust').onclick = () => { hideModal(); startDuel({ foe: 'royalGuard', lv: Math.max(10, save.level), hp: 4, name: '창 시합 기사', onEnd: (win) => { if (win) { const g = 60 + save.level * 4; save.gold += g; repOf().fame += 2; if (P.faction === 'aurelion') P.merit += 15; done(`창 시합에서 이겼다 · ◆ ${g}`); } else done('말에서 떨어졌다'); } }); };
    if (dub) document.getElementById('dubbing').onclick = () => { P.dubbed = true; P.merit += 50; addChronicle(`${heroName()}이(가) 왕성에서 기사 서임식을 받았다`); hideModal(); done('기사로 서임되었다 · 공훈 +50'); };
    return;
  }
  if (race === 'orc') {
    const A = (save.arena ||= { pts: 0, week: 0 }), wk = Math.floor(Date.now() / 6048e5); if (A.week !== wk) { A.week = wk; A.pts = 0; }
    const tierName = A.pts >= 300 ? '전설' : A.pts >= 150 ? '금' : A.pts >= 60 ? '은' : '동';
    showModal(`<h2>황야 투기 대회 · 이번 주 등급전</h2><p>"싸우고, 이기고, 점수를 쌓아라! 주마다 처음부터다."</p><p class="muted">이번 주 점수 <b>${A.pts}</b> · 등급 <b>${tierName}</b></p>
      <div class="actions"><button id="arenaFight">다음 상대 (Lv ${15 + Math.floor(A.pts / 10)})</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('arenaFight').onclick = () => { hideModal(); const lv = 15 + Math.floor(A.pts / 10); startDuel({ foe: ['orcRaider', 'lizardWarrior', 'bandit', 'swampTroll'][A.pts % 4], lv, hp: 3, name: `${tierName} 등급 도전자`, onEnd: (win) => { if (win) { A.pts += 20; save.gold += 40 + lv * 2; done(`이겼다! 등급전 점수 +20 (${A.pts})`); } else { A.pts = Math.max(0, A.pts - 10); done('졌다 · 점수 -10'); } } }); };
    return;
  }
  if (race === 'undead') {
    const def = { types: ['wraith', 'shadeWraith', 'ghoul', 'skeleton'], n: 10, title: '떠도는 영혼을 괴롭히는 것들', reward: { gold: 180, fame: 3 } };
    const st = killQuest('ghost', def);
    showModal(`<h2>강령 의식</h2><p>"떠도는 영혼 하나가 묘지를 떠나지 못하고 있소. 그를 괴롭히던 망령 · 그림자 · 구울 · 해골을 쓰러뜨려 주면 편히 잠들 수 있을 거요."</p>${st || ''}<div class="actions">${st ? '' : questBtn('ghost', def)}<button data-close class="ghost">돌아선다</button></div>`);
    bindQuest('ghost', def, hideModal);
    return;
  }
  if (race === 'assassin') {
    const C = save.contract;
    if (C && !C.done) { showModal(`<h2>그림자 길드 · 비밀 의뢰</h2><p>"표적은 아직 살아 있다. ${esc(C.name)}: ${esc(C.where)}. 화살표를 따라가라."</p><div class="actions"><button id="dropC" class="ghost">의뢰를 포기한다</button><button data-close>알겠다</button></div>`); document.getElementById('dropC').onclick = () => { save.contract = null; world.track = null; writeSave(save); hideModal(); }; return; }
    showModal(`<h2>그림자 길드 · 비밀 의뢰</h2><p>"무소속 일감이 하나 있다. 섬 어딘가 숨어 있는 현상금 붙은 도적 두목. 죽여서 오면 넉넉히 주지. 왕국은 모르는 일이다."</p><div class="actions"><button id="takeC">받는다 (◆ ${150 + save.level * 6})</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('takeC').onclick = () => {
      const ow = overworldBase(), regs = ow.regionInfo.filter((r) => r.lv && r.lv[0] <= save.level + 5), r = regs[Math.floor(Math.random() * regs.length)] || ow.regionInfo[0];
      const s = freeSpot(world, r.x * TILE + 8 || world.player.x + 300, r.y * TILE + 8 || world.player.y);
      save.contract = { zone: 'world', x: s.x, y: s.y, foe: 'bandit', lv: Math.max(5, save.level + 2), name: `현상금 표적 「${['붉은 손', '외눈 그락', '독사 벨', '칼날 미르'][Math.floor(Math.random() * 4)]}」`, where: r.name, reward: 150 + save.level * 6 };
      writeSave(save); hideModal();
      const [e] = world.spawnGroup([[save.contract.foe, 1, null]], s.x, s.y, save.contract.lv, { idle: true }); e.champion = save.contract.name; e.contract = true; e.hp = e.maxHp = e.maxHp * 4;
      world.track = { x: s.x, y: s.y, name: save.contract.name };
      done(`표적: ${save.contract.name} · ${r.name}`);
    };
    return;
  }
  if (race === 'dragon' && kind === 'uniq') { openPanel('dragonFuse', true); return; } // 핵 합치기는 용의 둥지에서 (2026-12-15 사용자)
  if (race === 'dragon' && kind === 'uniq_old') { // (예전) 각인 강화
    const owned = Object.keys(save.owned || {}).filter((k) => save.owned[k] > 0 && ENGRAVINGS[k]);
    const L = (save.engLv ||= {}), disc = own ? 0.7 : 1;
    const cost = (lv) => ({ gold: Math.round(150 * (lv + 1) * (lv + 1) * disc), obsidian: lv + 1, fireBloom: lv });
    const rows = owned.map((k) => { const lv = L[k] || 0, c = cost(lv), can = lv < ENG_MAX && save.gold >= c.gold && (save.bag.obsidian || 0) >= c.obsidian && (save.bag.fireBloom || 0) >= c.fireBloom;
      return `<div class="soc-row ${lv ? 'on' : ''}"><span class="nm"><b>${esc(ENGRAVINGS[k].name)}</b> <small class="muted">+${lv} / ${ENG_MAX} · 수치 +${Math.round(lv * ENG_STEP * 100)}%</small></span><span class="muted">${lv >= ENG_MAX ? '가장 높은 단계' : `◆ ${c.gold} · 흑요석 ${c.obsidian}${c.fireBloom ? ` · 불꽃 꽃 ${c.fireBloom}` : ''}`}</span><span class="btns">${lv < ENG_MAX ? `<button class="sm" data-elv="${k}" ${can ? '' : 'disabled'}>+${lv + 1}(으)로 강화</button>` : ''}</span></div>`; }).join('');
    showModal(`<h2>용족 대장장이 카스 · 각인 강화</h2><p>"용암 화로에 각인을 다시 달구면 문양이 깊어진다. 단계마다 각인의 능력치와 효과가 12%씩 강해지지. 흑요석과 불꽃 꽃을 가져와라."${own ? ' (용족은 30% 싸게)' : ''}</p>${portGoldRow()}<p class="muted">흑요석 ${save.bag.obsidian || 0} · 불꽃 꽃 ${save.bag.fireBloom || 0}</p>
      <div class="soc-list">${rows || '<p class="muted">새긴 각인이 없다. 공명 제단에서 먼저 새기자.</p>'}</div><div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
    overlay.querySelectorAll('[data-elv]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.elv, lv = L[k] || 0, c = cost(lv);
      save.gold -= c.gold; save.bag.obsidian -= c.obsidian; if (!save.bag.obsidian) delete save.bag.obsidian; if (c.fireBloom) { save.bag.fireBloom -= c.fireBloom; if (!save.bag.fireBloom) delete save.bag.fireBloom; }
      L[k] = lv + 1; world.setBuild(buildNow()); writeSave(save); sfx('reaction', { vol: 0.7, rate: 0.8 });
      renderer.banner = { text: `${ENGRAVINGS[k].name} +${lv + 1}`, sub: `각인 수치 +${Math.round((lv + 1) * ENG_STEP * 100)}%`, t: 2.8, color: '#ff9a3a' };
      if (lv + 1 === ENG_MAX) addChronicle(`${heroName()}이(가) 용의 둥지에서 「${ENGRAVINGS[k].name}」을(를) 끝까지 달궜다`);
      sanctTalk(id);
    }));
    return;
  }
  if (race === 'dragon') {
    const cost = own ? 250 : 400, EG = save.egg;
    if (save.whelp) { showModal('<h2>용알 부화장</h2><p>"네 작은 용이 무럭무럭 자라는구나. 불을 뿜어 너를 돕겠지."</p><div class="actions"><button data-close>고맙다</button></div>'); return; }
    if (EG) {
      const left = Math.max(0, EG.t + 20 * 60e3 - Date.now());
      if (!left) { save.whelp = true; save.egg = null; hideModal(); worldExtras(world); done('알이 깨어났다! 작은 용이 너를 따른다'); addChronicle(`${heroName()}의 용알에서 작은 용이 깨어났다`); return; }
      showModal(`<h2>용알 부화장</h2><p>"용암에 데워지는 중이다. 서두르지 마라."</p><p class="muted">깨어나기까지 약 ${Math.ceil(left / 60000)}분</p><div class="actions"><button data-close>기다린다</button></div>`); return;
    }
    showModal(`<h2>용알 부화장</h2><p>"주인 잃은 용알이 하나 있다. ◆ ${cost}와 불꽃 꽃 3송이를 바치면 너에게 맡기지. 20분쯤 데우면 깨어난다."</p><p class="muted">불꽃 꽃 ${save.bag.fireBloom || 0}송이</p>${portGoldRow()}<div class="actions"><button id="egg" ${save.gold >= cost && (save.bag.fireBloom || 0) >= 3 ? '' : 'disabled'}>알을 맡는다</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('egg').onclick = () => { save.gold -= cost; save.bag.fireBloom -= 3; if (!save.bag.fireBloom) delete save.bag.fireBloom; save.egg = { t: Date.now() }; hideModal(); done('용알을 맡았다 · 20분 뒤 다시 오자'); };
  }
}

// ── 황금 돛 섬: 상인 길드 · 납품 계약 · 경매장 · 조선소 · 내 가게 ──
const tradeOf = () => (save.trade ||= { revenue: 0, joined: false });
function guildTalk() {
  const T = tradeOf(), r = guildRank(save);
  if (!T.joined) {
    showModal(`<h2>황금 돛 상인 길드 · 길드장 벨루아</h2><p>"황금 돛 연맹은 깃발을 묻지 않아요. 아우렐리온이든 녹타리스든 은화는 은화죠. 가입비 ◆ 100이면 행상 패를 드리죠. 교역으로 번 만큼 계급이 오르고, 오를수록 교역소에서 더 받아요."</p>${portGoldRow()}<div class="actions"><button id="gjoin" ${save.gold >= 100 ? '' : 'disabled'}>가입한다 (◆ 100)</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('gjoin').onclick = () => { save.gold -= 100; T.joined = true; writeSave(save); sfx('levelup', { vol: 0.5 }); guildTalk(); };
    return;
  }
  const next = GUILD_RANKS[r + 1], C = T.contract;
  let ctext = '';
  if (C) {
    const have = save.bag[C.good] || 0, left = C.until - Date.now();
    if (left <= 0) { T.contract = null; ctext = '<p class="muted">납품 계약 기한이 지나 계약이 깨졌다.</p>'; }
    else ctext = `<p><b>납품 계약</b>: ${esc(CARGO[C.good].name)} ${C.n}개 · 가진 것 ${have} · 남은 시간 ${Math.ceil(left / 3600e3)}시간 · 보수 ◆ ${C.pay}</p>${have >= C.n ? '<button id="cdeliver">납품한다</button>' : ''}`;
  }
  showModal(`<h2>황금 돛 상인 길드</h2><p class="muted">계급 <b>${GUILD_RANKS[r].name}</b> · 교역으로 번 돈 ◆ ${T.revenue}${next ? ` · 다음 「${next.name}」까지 ◆ ${next.need - T.revenue}` : ' · 가장 높은 계급'} · 교역소에서 더 받는 몫 +${Math.round(GUILD_RANKS[r].bonus * 100)}%</p>
    <p class="muted">상인부터 경매장 · 대상인부터 내 가게를 쓸 수 있다.</p>${ctext}
    <div class="actions">${!T.contract ? '<button id="cnew">납품 계약을 받는다</button>' : ''}<button data-close class="ghost">돌아간다</button></div>`);
  const nb = document.getElementById('cnew');
  if (nb) nb.onclick = () => { const goods = ['iceCrystal', 'redSpice', 'pirateRum', 'windWheat', 'mistSalt', 'woolBale'], g = goods[Math.floor(Math.random() * goods.length)], n = 8 + Math.floor(Math.random() * 10); T.contract = { good: g, n, until: Date.now() + 48 * 3600e3, pay: Math.round(CARGO[g].price * n * 1.7) }; writeSave(save); guildTalk(); };
  const db = document.getElementById('cdeliver');
  if (db) db.onclick = () => { save.bag[C.good] -= C.n; if (!save.bag[C.good]) delete save.bag[C.good]; save.gold += C.pay; T.revenue += C.pay; T.contract = null; writeSave(save); sfx('coin', { vol: 0.7 }); renderer.banner = { text: `납품 완료 · ◆ ${C.pay}`, t: 2.4, color: '#f0c878' }; guildTalk(); };
}
const AUCTION_POOL = ['ruby', 'sapphire', 'emerald', 'pearl', 'serpentScale', 'truffle', 'obsidian', 'manaCrystal'];
function auctionState() {
  const A = (save.auction ||= { lots: [], sales: [], t: 0 }), now = Date.now();
  // 끝난 경매 정리
  const msgs = [];
  for (const L of A.lots) if (L.ends <= now && !L.closed) {
    L.closed = true;
    if (L.lead === 'me') { if (save.gold >= L.price && bagAdd(lifeOf(), L.good, L.n)) { save.gold -= L.price; msgs.push(`낙찰: ${GOODS[L.good].name} ×${L.n} (◆ ${L.price})`); } else msgs.push(`낙찰했지만 돈 · 가방이 모자라 무효: ${GOODS[L.good].name}`); }
  }
  for (const S of A.sales) if (S.ends <= now && !S.done) { S.done = true; const p = Math.round(GOODS[S.good].price * S.n * (0.9 + Math.random() * 0.8)); if (p >= S.min) { save.gold += p; tradeOf().revenue += p; msgs.push(`팔림: ${GOODS[S.good].name} ×${S.n} → ◆ ${p}`); } else { bagAdd(lifeOf(), S.good, S.n); msgs.push(`안 팔려서 돌아왔다: ${GOODS[S.good].name}`); } }
  A.lots = A.lots.filter((L) => !L.closed); A.sales = A.sales.filter((S) => !S.done);
  while (A.lots.length < 3) { const g = AUCTION_POOL[Math.floor(Math.random() * AUCTION_POOL.length)], n = 1 + Math.floor(Math.random() * 3), base = GOODS[g].price * n; A.lots.push({ good: g, n, price: Math.round(base * 0.6), rival: Math.round(base * (1.0 + Math.random() * 0.7)), lead: 'rival', ends: now + (8 + Math.random() * 8) * 60e3 }); }
  return msgs;
}
function auctionTalk() {
  if (guildRank(save) < 1) { showModal('<h2>황금 돛 경매장 · 경매사 오토</h2><p>"경매장은 길드 「상인」부터요. 상인 길드에서 계급을 올려 오시오."</p><div class="actions"><button data-close>알겠다</button></div>'); return; }
  const msgs = auctionState(), A = save.auction, now = Date.now();
  const lots = A.lots.map((L, i) => `<div class="soc-row ${L.lead === 'me' ? 'on' : ''}"><span class="nm"><b>${esc(GOODS[L.good].name)} ×${L.n}</b> <small class="muted">${L.lead === 'me' ? '내가 최고가' : '다른 사람이 최고가'} · ${Math.ceil((L.ends - now) / 60000)}분 남음</small></span><span class="btns"><button class="sm" data-bid="${i}" ${save.gold >= Math.ceil(L.price * 1.1) ? '' : 'disabled'}>◆ ${Math.ceil(L.price * 1.1)} 부른다</button></span></div>`).join('');
  const sellable = Object.entries(save.bag).filter(([id, n]) => n > 0 && GOODS[id] && GOODS[id].cat !== 'cargo' && GOODS[id].price >= 20).slice(0, 12);
  showModal(`<h2>황금 돛 경매장</h2>${msgs.map((m) => `<p><b>${esc(m)}</b></p>`).join('')}<p class="muted">끝날 때 최고가 · 정산은 다시 와서</p>
    <h4>지금 경매 중</h4><div class="soc-list">${lots}</div>
    <h4>내 물건 내놓기 <small class="muted">10분 뒤 시세의 0.9~1.7배 사이로 팔린다 (최저가 아래면 돌아온다)</small></h4>
    <div class="soc-list">${A.sales.map((S) => `<div class="soc-row"><span class="nm">${esc(GOODS[S.good].name)} ×${S.n}</span><span class="muted">${Math.ceil((S.ends - now) / 60000)}분 남음</span></div>`).join('')}${sellable.map(([id, n]) => `<div class="soc-row"><span class="nm">${esc(GOODS[id].name)} <small class="muted">${n}개 · 시세 ◆ ${GOODS[id].price}</small></span><span class="btns"><button class="sm ghost" data-list="${id}">1개 내놓기</button></span></div>`).join('')}</div>
    <div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  writeSave(save);
  overlay.querySelectorAll('[data-bid]').forEach((b) => (b.onclick = () => { const L = A.lots[+b.dataset.bid]; const bid = Math.ceil(L.price * 1.1); if (bid > L.rival) { L.price = bid; L.lead = 'me'; } else { L.price = Math.min(L.rival, Math.ceil(bid * 1.08)); L.lead = 'rival'; renderer.banner = { text: '누군가 더 높게 불렀다', t: 1.4, color: '#ffb0a0' }; } writeSave(save); auctionTalk(); }));
  overlay.querySelectorAll('[data-list]').forEach((b) => (b.onclick = () => { const id = b.dataset.list; save.bag[id]--; if (!save.bag[id]) delete save.bag[id]; A.sales.push({ good: id, n: 1, min: Math.round(GOODS[id].price * 0.8), ends: Date.now() + 10 * 60e3 }); writeSave(save); auctionTalk(); }));
}
function yardTalk() {
  const r = guildRank(save), cur = save.ship ? save.ship.tier : -1;
  const rows = SHIPS.map((S, i) => { const need = i === 0 ? 0 : i === 1 ? 1 : 2, owned = cur >= i; return `<div class="soc-row ${owned ? 'on' : ''}"><span class="nm"><b>${esc(S.name)}</b></span><span class="muted">${esc(S.desc)}${need && r < need ? ` · 길드 「${GUILD_RANKS[need].name}」 이상` : ''}</span><span class="btns">${owned ? '<b>가졌다</b>' : `<button class="sm" data-ship="${i}" ${save.gold >= S.price && r >= need && i === cur + 1 ? '' : 'disabled'}>◆ ${S.price}</button>`}</span></div>`; }).join('');
  showModal(`<h2>황금 돛 조선소 · 조선공 드레크</h2><p>"배 한 척 있으면 바다가 네 길이 되지. 배삯 없이 가 본 항구 어디로든 빨리 가고, 짐칸만큼 더 싣고, 마음만 먹으면… 남의 배도 털 수 있고."</p>${portGoldRow()}<div class="soc-list">${rows}</div><div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  overlay.querySelectorAll('[data-ship]').forEach((b) => (b.onclick = () => { const i = +b.dataset.ship; save.gold -= SHIPS[i].price; save.ship = { tier: i }; addChronicle(`${heroName()}이(가) 황금 돛 조선소에서 「${SHIPS[i].name}」을(를) 샀다`); writeSave(save); sfx('levelup', { vol: 0.6 }); yardTalk(); }));
}
function shopTalk() {
  if (guildRank(save) < 2) { showModal('<h2>점포 거리</h2><p>"내 가게는 길드 「대상인」부터 빌릴 수 있소."</p><div class="actions"><button data-close>알겠다</button></div>'); return; }
  const S = (save.shop ||= { rentUntil: 0, items: {}, last: Date.now(), earned: 0 }), now = Date.now();
  if (S.rentUntil > now) { // 10분마다 하나씩 팔린다 (접속하지 않아도)
    let n = Math.floor((now - S.last) / 600e3);
    while (n-- > 0) { const ids = Object.keys(S.items).filter((k) => S.items[k] > 0); if (!ids.length) break; const id = ids[Math.floor(Math.random() * ids.length)]; S.items[id]--; const p = Math.round(GOODS[id].price * 1.15); S.earned += p; tradeOf().revenue += p; S.last += 600e3; }
    if (!Object.values(S.items).some((v) => v > 0)) S.last = now;
  }
  const rented = S.rentUntil > now;
  const stock = Object.entries(S.items).filter(([, n]) => n > 0).map(([id, n]) => `${GOODS[id].name} ×${n}`).join(' · ') || '비어 있다';
  const can = Object.entries(save.bag).filter(([id, n]) => n > 0 && GOODS[id] && GOODS[id].price >= 5).slice(0, 12);
  showModal(`<h2>내 가게</h2><p class="muted">${rented ? `${Math.ceil((S.rentUntil - now) / 864e5)}일 남음 · 10분마다 하나씩 시세 ×1.15 (접속하지 않아도)` : '7일 ◆ 300'}</p>
    <p>진열: ${esc(stock)}</p><p>모인 돈: ◆ ${S.earned}</p>
    <div class="actions">${rented ? `<button id="collect" ${S.earned ? '' : 'disabled'}>돈을 걷는다</button>` : `<button id="rent" ${save.gold >= 300 ? '' : 'disabled'}>빌린다 (◆ 300)</button>`}<button data-close class="ghost">돌아간다</button></div>
    ${rented ? `<h4>가방에서 진열하기</h4><div class="soc-list">${can.map(([id, n]) => `<div class="soc-row"><span class="nm">${esc(GOODS[id].name)} <small class="muted">${n}개</small></span><span class="btns"><button class="sm ghost" data-stock="${id}">1개</button></span></div>`).join('')}</div>` : ''}`);
  const rb = document.getElementById('rent'); if (rb) rb.onclick = () => { save.gold -= 300; S.rentUntil = Date.now() + 7 * 864e5; S.last = Date.now(); writeSave(save); shopTalk(); };
  const cb = document.getElementById('collect'); if (cb) cb.onclick = () => { save.gold += S.earned; S.earned = 0; writeSave(save); sfx('coin', { vol: 0.7 }); shopTalk(); };
  overlay.querySelectorAll('[data-stock]').forEach((b) => (b.onclick = () => { const id = b.dataset.stock; save.bag[id]--; if (!save.bag[id]) delete save.bag[id]; S.items[id] = (S.items[id] || 0) + 1; if (S.last < Date.now() - 600e3) S.last = Date.now(); writeSave(save); shopTalk(); }));
}
// ── 다른 섬의 일 ──
function islandTalk(id) {
  if (id === 'gold_guild') { guildTalk(); return true; }
  if (id === 'gold_auction') { auctionTalk(); return true; }
  if (id === 'gold_yard') { yardTalk(); return true; }
  if (id === 'gold_shop') { shopTalk(); return true; }
  if (id === 'frost_merc') {
    const def = { types: ['frostWolf', 'yeti', 'iceGolem'], n: 12, title: '국경의 짐승 사냥', reward: { gold: 400, fame: 3 } };
    const st = killQuest('frostMerc', def);
    showModal(`<h2>용병대장 하르크</h2><p>"공국은 칼 잘 쓰는 사람을 늘 산다. 출신은 안 묻지. 서리 늑대 · 설원 오우거 · 얼음 오우거 12마리. 국경이 조용해지면 돈을 주지."</p>${st || ''}<p class="muted">하얀 왕관 공국은 에드릭 왕국과 사이가 나쁘다… 공국 창고에 「녹타리스」라고 적힌 상자가 쌓여 있다.</p><div class="actions">${st ? '' : questBtn('frostMerc', def)}<button data-close class="ghost">돌아선다</button></div>`);
    bindQuest('frostMerc', def, hideModal);
    return true;
  }
  if (id === 'sand_arena') {
    const A = (save.sultan ||= { wins: 0 });
    showModal(`<h2>술탄의 투기장 · 진행자 말리크</h2><p>"모래바람 술탄께서 보고 계신다! 세 판을 내리 이기면 술탄의 금잔을 주지!"</p><p class="muted">연승 ${A.wins} / 3</p><div class="actions"><button id="sfight">모래판에 선다 (Lv ${30 + A.wins * 5})</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('sfight').onclick = () => { hideModal(); const lv = 30 + A.wins * 5; startDuel({ foe: ['sandScorpion', 'lizardWarrior', 'orcRaider'][A.wins % 3], lv, hp: 3.5, name: `${A.wins + 1}번째 상대`, onEnd: (win) => { if (win) { A.wins++; save.gold += 100 + lv * 3; if (A.wins >= 3) { A.wins = 0; save.gold += 800; repOf().fame += 8; addChronicle(`${heroName()}이(가) 술탄의 투기장에서 세 판을 내리 이겨 금잔을 받았다`); renderer.banner = { text: '술탄의 금잔!', sub: '◆ 800 · 명성 +8', t: 3.5, color: '#f0c878' }; } else renderer.banner = { text: `이겼다 (${A.wins}연승)`, t: 2.4, color: '#f0c878' }; } else { A.wins = 0; renderer.banner = { text: '졌다 · 연승이 끊겼다', t: 2.4, color: '#ffb0a0' }; } writeSave(save); } }); };
    return true;
  }
  if (id === 'sand_caravan') {
    showModal(`<h2>대상 대장 오마르</h2><p>"사구를 건너는 낙타 행렬을 지켜 줄 사람이 필요하오. 전갈 떼가 습격해 오면 막아 주시오."</p><div class="actions"><button id="cesc">호위한다</button><button data-close class="ghost">됐다</button></div>`);
    document.getElementById('cesc').onclick = () => { hideModal(); const p = world.player; const foes = world.spawnGroup([['desertScorpion', 3, '사막 전갈'], ['sandScorpion', 2, '모래 전갈']], p.x + 60, p.y, Math.max(25, save.level), {}); world.skirmish = { id: 'sandCaravan', foes }; renderer.banner = { text: '전갈 떼가 몰려온다!', sub: '모두 물리치면 대상이 사례한다', t: 2.6, color: '#ff9a7a' }; };
    return true;
  }
  if (id === 'skull_captain') {
    const P = polOf();
    showModal(`<h2>해적왕 레드 메리</h2><p>"여기선 왕도 반란도 없어. 바다와 금화뿐이지. ${save.ship ? '배가 있네? 바다에서 연맹 상선을 털어 오면 술 한 잔 사지.' : '배가 없으면 황금 돛 조선소에서 한 척 사 와. 그럼 같이 놀아 주지.'}"</p><p class="muted">해적질 ${P.raids || 0}번 · 15번이면 「전설의 약탈자」</p><div class="actions"><button data-close>웃어 넘긴다</button></div>`);
    return true;
  }
  if (id === 'skull_bounty') {
    const b = bounty(save), def = { types: ['bandit', 'darkArcher', 'orcRaider'], n: 10, title: '수배된 도적 사냥', reward: { gold: 300, fame: 2 } };
    const st = killQuest('bountyHunt', def);
    showModal(`<h2>현상금 게시판 · 사냥꾼 브래그</h2><p>"${b ? `여기 네 얼굴도 붙어 있군. ◆ ${b}. 걱정 마, 해골 군도에선 아무도 안 잡아.` : '깨끗한 얼굴이네. 그럼 남의 현상금을 따 보겠나?'}"</p>${st || ''}<p class="muted">다른 사람의 현상금은 서버가 이어질 때 이곳에 붙는다.</p><div class="actions">${st ? '' : questBtn('bountyHunt', def)}<button data-close class="ghost">돌아선다</button></div>`);
    bindQuest('bountyHunt', def, hideModal);
    return true;
  }
  if (id === 'mist_cult') {
    const P = polOf(), def = { types: ['watcherEye', 'ruinSentinel', 'wraithKnight'], n: 8, title: '등불지기 쓰러뜨리기', reward: { gold: 250, cult: 1, infamy: 3 } };
    const st = killQuest('cultTask', def);
    showModal(`<h2>안개 속의 신도</h2><p>"여기까지 왔다면 너도 등불이 꺼지는 소리를 들었겠지. 빛은 끝나야 다시 시작된다. 유적을 지키는 등불지기들을 쓰러뜨려 다오. 그러면 스승님께 너를 알리겠다."</p>${st || ''}<p class="muted">교단을 도운 횟수 ${P.cult} / 3 (숨겨진 길)</p><div class="actions">${st ? '' : questBtn('cultTask', def)}<button data-close class="ghost">돌아선다</button></div>`);
    bindQuest('cultTask', def, hideModal);
    return true;
  }
  return false;
}

// ═══════ 정치: 세력 가입 · 계급 · 지위 · 고위 관계자 · 벌어지는 일 · 현상금 · 연대기 ═══════
function polOf() {
  if (!save.pol) { save.pol = newPol(save.race); const L = LOYALTY[save.race]?.lv || 0; if (L > 0) save.pol.merit = Math.round(L * 15); }
  save.pol.kills ||= {};
  return save.pol;
}
const heroName = () => cloud?.name || `${RACES[save.race]?.name || ''} 여행자`;
function addChronicle(text) { (save.chronicle ||= []).unshift({ t: Date.now(), text }); save.chronicle.length = Math.min(save.chronicle.length, 120); if (net.up) netSend({ t: 'chron', text }); } // 온라인이면 모두의 연대기에
// 서버와 이어지면 섬의 역사(고위 관계자의 생사 · 연대기)를 함께 쓴다
onNet('up', () => netSend({ t: 'worldGet' }));
onNet('worldState', (m) => {
  if (!save) return;
  const S = (save.officials ||= {});
  for (const [id, v] of Object.entries(m.officials || {})) { const L = S[id]; if (!L || v.gen > L.gen || (v.gen === L.gen && v.deadAt > (L.deadAt || 0))) S[id] = { gen: v.gen, deadAt: v.deadAt }; }
  if (m.chronicle) save.chronicle = m.chronicle.slice(0, 120);
  writeSave(save);
});
onNet('chron', (m) => { if (!save || !m.entry) return; (save.chronicle ||= []).unshift(m.entry); save.chronicle.length = Math.min(save.chronicle.length, 120); });
// 점수 · 평판을 더하고 계급 · 지위 변화를 알린다
// ───── NPC에게 한 일: 때리면 싸움 · 돈을 주면 받는 사람에 따라 뇌물 · 기부 · 후원 ─────
let talkNpc = null;
const ROYAL = /guard|king|taxChief|treasurer|knightCommander|royalMage|recruiter|exec|cap_/i, REBEL = /rebel|broker|kaila|quartermaster|spymaster|fence|forger|nokt/i, CULT = /cult/i;
function giveKind(o) {
  const a = `${o.art || ''} ${o.id || ''}`;
  if (CULT.test(a)) return 'cult';
  if (REBEL.test(a)) return 'rebel';
  if (ROYAL.test(a) || o.role === 'guard') return bounty(save) > 0 ? 'bribe' : 'gift';
  if (o.role === 'post') return 'tip';
  return 'donate';
}
const giveHint = (o) => ({ bribe: '경비에게 건네면 뇌물: 악명이 줄어든다', gift: '왕국 사람에게 건네면 선물: 공훈이 조금 오른다', rebel: '녹타리스에게 건네면 후원: 투쟁이 오른다', cult: '교단에 바치면 교단의 신뢰', tip: '일하는 사람에게 건네면 수고비: 명성 조금', donate: '어려운 사람에게 건네면 기부: 명성이 오른다' })[giveKind(o)];
function giveMoney(o, n) {
  if (save.gold < n) { renderer.banner = { text: '돈이 모자란다', t: 1.6, color: '#c8b8a0' }; return; }
  save.gold -= n;
  const k = giveKind(o), R = repOf(), P = polOf();
  let text = '';
  if (k === 'bribe') { const cut = Math.max(1, Math.round(n / 25)); R.infamy = Math.max(0, R.infamy - cut); text = `뇌물을 받았다 · 악명 -${cut}`; }
  else if (k === 'gift') { const g = Math.max(1, Math.round(n / 40)); P.merit += g; text = `선물을 받았다 · 공훈 +${g}`; }
  else if (k === 'rebel') { const g = Math.max(1, Math.round(n / 30)); P.struggle += g; text = `후원을 받았다 · 투쟁 +${g}`; }
  else if (k === 'cult') { if (n >= 50) { P.cult = (P.cult || 0) + 1; text = '교단이 당신 이름을 기억한다 · 신뢰 +1'; } else text = '교단 신도가 동전을 집어넣는다'; }
  else if (k === 'tip') { const g = n >= 50 ? 1 : 0; R.fame += g; text = `수고비를 받았다${g ? ' · 명성 +1' : ''}`; }
  else { const g = Math.max(1, Math.round(n / 40)); R.fame += g; text = `기부했다 · 명성 +${g}`; }
  witness(world, o.x, o.y, k === 'bribe' ? 'bribe' : k === 'donate' ? 'donate' : 'gift', k === 'bribe' ? 10 : -8, o); // 본 사람들이 기억한다
  if (o.mem && k !== 'bribe') o.mem.op = Math.min(100, o.mem.op + Math.min(25, n / 8)); // 받은 사람은 더 좋아한다
  writeSave(save); sfx('coin', { vol: 0.6 });
  world.emit({ t: 'text', x: o.x, y: (o._top ?? o.y - 24) - 6, text: k === 'bribe' ? '…못 본 걸로 하지' : k === 'donate' ? '고맙습니다!' : k === 'rebel' ? '밤의 사람들이 기억할 거요' : '고맙소', color: '#f6dfae' });
  renderer.banner = { text: `◆ ${n}을(를) 건넸다`, sub: text, t: 2.4, color: '#f0c878' };
}
function npcStruck(s) {
  const zone = world.zone?.id || '', inNokt = zone.includes('nokt'), royal = !inNokt && (s.role === 'guard' || zone.includes('capital'));
  if (s.t === 'npcHostile') {
    if (s.why === 'ally' || s.why === 'law') return; // 함께 덤빈 경비 · 나를 잡으러 온 경비는 따로 세지 않는다
    const k = Math.min(1, (s.seen || 0) / 2); // 본 사람이 많을수록 소문이 난다 (때린 사람 혼자만 봤으면 반만)
    polGain(inNokt ? { infamy: Math.round(2 * k), struggle: -8 } : royal ? { infamy: Math.round(3 * k), merit: -10 } : { infamy: Math.round(2 * k) });
    renderer.banner = { text: '사람을 공격했다', sub: `본 사람 ${s.seen || 0}명${s.fled ? ' · 겁먹고 달아났다' : ''}${royal ? ' · 경비가 덤빈다' : ''}`, t: 2.4, color: '#ff8a6a' };
  } else {
    const inf = Math.round(4 * Math.min(1, (s.seen || 0) / 2)); polGain({ infamy: inf });
    renderer.banner = { text: '쓰러뜨렸다', sub: `${s.seen ? `본 사람 ${s.seen}명 · 악명 +${inf}` : '아무도 못 봤다'} · 4분 뒤 깨어난다`, t: 2.2, color: '#ff8a6a' };
  }
}
function polGain(r = {}, aligned = false) {
  const P = polOf(), R = repOf(), mul = aligned ? 1.5 : 1;
  if (r.merit) P.merit = Math.max(0, P.merit + Math.round(r.merit * (r.merit > 0 ? mul : 1)));
  if (r.struggle) P.struggle = Math.max(0, P.struggle + Math.round(r.struggle * mul));
  if (r.fame) R.fame += r.fame; if (r.infamy) R.infamy += r.infamy;
  if (r.raid) P.raids = (P.raids || 0) + r.raid; if (r.cult) P.cult += r.cult;
  if (r.gold) save.gold += r.gold;
  // 아우렐리온 기사가 악명이 높아지면 계급을 빼앗긴다
  if (P.faction === 'aurelion' && R.infamy >= 40) { P.faction = null; P.rank = 0; P.left = Date.now(); addChronicle(`${heroName()}이(가) 악행이 드러나 아우렐리온에서 쫓겨났다`); renderer.banner = { text: '아우렐리온에서 쫓겨났다', sub: '악명이 너무 높아 계급을 빼앗겼다', t: 4, color: '#ff7a5a' }; }
  writeSave(save);
}
const rewardText = (r) => [r.gold ? `◆ ${r.gold}` : '', r.fame ? `명성 +${r.fame}` : '', r.infamy ? `악명 +${r.infamy}` : '', r.merit ? `공훈 ${r.merit > 0 ? '+' : ''}${r.merit}` : '', r.struggle ? `투쟁 +${r.struggle}` : ''].filter(Boolean).join(' · ');
function rankInfo(P) {
  const list = RANKS[P.faction], cur = list[P.rank], nx = list[P.rank + 1], pts = P[FACTIONS[P.faction].point];
  return { cur, nx, pts, can: nx && pts >= nx.need && (!nx.cond || P.kills[nx.cond]) };
}
function factionPanel(P) {
  const F = FACTIONS[P.faction], { cur, nx, pts, can } = rankInfo(P);
  const acts = HAPPEN_LIST.filter((h) => !h.o.gone && !h.o.engaged).map((h) => `<li>${esc(HAPPENINGS[h.type].name)}: ${esc(h.where)} <small class="muted">(${P.faction === 'aurelion' ? (h.type === 'caravan' ? '호위' : h.type === 'taxWagon' ? '지키기' : h.type === 'cult' ? '막기' : '순찰대 편') : (h.type === 'caravan' ? '습격' : h.type === 'taxWagon' ? '털기 · 장부' : h.type === 'patrol' ? '말리기' : '막기')}하면 ${F.pointName} 1.5배)</small></li>`).join('');
  return `<p class="muted">${F.name} <b>${cur.name}</b> · ${F.pointName} ${pts}${nx ? ` · 다음 「${nx.name}」: ${F.pointName} ${nx.need}${nx.cond ? ` + ${nx.condText}${P.kills[nx.cond] ? ' ✔' : ''}` : ''}` : ' · 가장 높은 계급'}</p>
    <h4>세력 의뢰 게시판</h4>${acts ? `<ul>${acts}</ul>` : '<p class="muted">지금 섬에 벌어지는 일이 없다. 조금 뒤 다시 보자.</p>'}
    <div class="actions">${can ? '<button id="promote">승진한다</button>' : ''}<button id="leaveF" class="ghost">${F.name}을(를) 떠난다</button><button data-close class="ghost">돌아간다</button></div>`;
}
function bindFaction(P, again) {
  const pb = document.getElementById('promote');
  if (pb) pb.onclick = () => { P.rank++; const nm = RANKS[P.faction][P.rank].name; addChronicle(`${heroName()}이(가) ${FACTIONS[P.faction].name}의 ${nm}이(가) 되었다`); polGain({}); sfx('levelup', { vol: 0.7 }); renderer.banner = { text: `${FACTIONS[P.faction].name} ${nm}`, sub: '계급이 올랐다', t: 4, color: FACTIONS[P.faction].color }; again(); };
  const lb = document.getElementById('leaveF');
  if (lb) lb.onclick = () => { const F = FACTIONS[P.faction]; addChronicle(`${heroName()}이(가) ${F.name}을(를) 떠났다`); P.left = Date.now(); P.faction = null; P.rank = 0; writeSave(save); hideModal(); renderer.banner = { text: `${F.name}을(를) 떠났다`, sub: '이제 무소속이다', t: 3, color: '#bfe8ff' }; };
}
function joinFaction(fid) {
  const P = polOf(), was = P.faction;
  if (was && was !== fid && P.rank >= 2) { P.traitor = Date.now(); addChronicle(`${RANKS[was][P.rank].name} ${heroName()}이(가) ${FACTIONS[was].name}을(를) 배신하고 ${FACTIONS[fid].name}(으)로 넘어갔다`); }
  P.faction = fid; P.rank = was && was !== fid && P.rank >= 2 ? Math.min(2, RANKS[fid].length - 1) : 0;
  addChronicle(`${heroName()}이(가) ${FACTIONS[fid].name}에 들어갔다`);
  writeSave(save); sfx('levelup', { vol: 0.7 });
  renderer.banner = { text: `${FACTIONS[fid].name} ${RANKS[fid][P.rank].name}`, sub: P.traitor && Date.now() - P.traitor < 1e4 ? '배신자. 원래 집단이 쫓는다' : FACTIONS[fid].desc, t: 4, color: FACTIONS[fid].color };
}
function recruiterTalk() {
  const P = polOf(), L = LOYALTY[save.race] || LOYALTY.elf, R = repOf();
  if (P.faction === 'aurelion') { showModal(`<h2>아우렐리온 모병관</h2>${factionPanel(P)}`); bindFaction(P, recruiterTalk); return; }
  const tone = L.lv >= 1 ? '"오, 왕가의 피를 이은 분이군요! 아우렐리온은 이런 분을 기다려 왔습니다."' : L.lv >= 0 ? '"입단을 원하시오? 맹세만 지키면 출신은 묻지 않소."' : L.lv >= -1 ? `"${RACES[save.race].name}이라… 솔직히 말하리다. 윗분들은 그대 종족을 반기지 않소. 시험 임무를 하나 해내야 하오."` : '"언데드가 왕의 기사가 되겠다고? …농담이 아니라면 남들보다 두 배는 더 증명해야 할 거요."';
  const block = R.infamy >= 20 || bounty(save) ? '악명이 너무 높다. 입단을 거절당한다' : P.faction === 'noctaris' ? '녹타리스에 몸담고 있다. 넘어오면 배신자가 된다' : '';
  const test = !P.tested ? '<p class="muted">시험 임무: 섬의 사건 하나를 왕국 편으로 (호위 · 세금 마차 · 교단 의식 · 순찰대)</p>' : '';
  showModal(`<h2>아우렐리온 모병관</h2><p>${tone}</p><p class="muted">${esc(RACES[save.race].name)}의 왕실 충성도: <b>${L.name}</b> (${esc(L.why)}) · 명성 ${R.fame} · 악명 ${R.infamy}</p>${test}${block ? `<p class="warn">${block}</p>` : ''}
    <div class="actions"><button id="joinA" ${R.infamy >= 20 || bounty(save) || !P.tested ? 'disabled' : ''}>${P.faction === 'noctaris' ? '배신하고 입단한다' : '입단한다'}</button><button data-close class="ghost">돌아간다</button></div>`);
  document.getElementById('joinA').onclick = () => { joinFaction('aurelion'); hideModal(); };
}
function brokerJoin() {
  const P = polOf();
  if (P.faction === 'noctaris') { showModal(`<h2>중개인 벡</h2>${factionPanel(P)}`); bindFaction(P, brokerJoin); return; }
  const wary = P.merit >= 100, hasProof = (save.bag.taxLedger || 0) > 0 || (save.bag.officialSeal || 0) > 0;
  showModal(`<h2>중개인 벡</h2><p>"${wary ? '왕국 장부에서 당신 이름은 봤소. 그래도 아직은 못 믿겠군. 세금 장부나 관리의 인장을 가져오면 생각해 보겠소.' : '여기까지 내려와 날 찾았으면 쓸 만한 사람이오. 녹타리스에 들겠소? 밤에 움직이고, 왕의 마차를 털고, 언젠가는 왕좌를 엎는 일이오.'}"</p>
    <p class="muted">녹타리스 계급: ${RANKS.noctaris.map((r) => r.name).join(' → ')}</p>
    <div class="actions"><button id="joinN" ${wary && !hasProof ? 'disabled' : ''}>${P.faction === 'aurelion' ? '배신하고 들어간다' : '들어간다'}${wary ? ' (증거를 넘긴다)' : ''}</button>${(save.bag.taxLedger || 0) > 0 && !wary ? '<button id="sellLedger">세금 장부를 판다 (◆ 120)</button>' : ''}<button data-close class="ghost">돌아간다</button></div>`);
  document.getElementById('joinN').onclick = () => { if (wary) { const k = (save.bag.taxLedger || 0) > 0 ? 'taxLedger' : 'officialSeal'; save.bag[k]--; if (!save.bag[k]) delete save.bag[k]; } joinFaction('noctaris'); hideModal(); };
  const sl = document.getElementById('sellLedger'); if (sl) sl.onclick = () => { save.bag.taxLedger--; if (!save.bag.taxLedger) delete save.bag.taxLedger; save.gold += 120; polGain({ struggle: 10 }); brokerJoin(); };
}
// ── 고위 관계자 ──
function officialTalk(oid) {
  const now = officialNow(save, oid); if (!now) return;
  const P = polOf(), mine = P.faction === now.side, enemy = P.faction && !mine;
  const label = `${now.title} ${now.name}${now.gen > 1 ? ` (${now.gen}대째)` : ''}`;
  const line = now.king ? (now.side === 'aurelion' ? '"빛은 다시 켜질 것이다. 조각만 모인다면… 그대는 무엇을 원하는가?"' : '"녹타리스의 칼은 왕좌를 향한다. 그대의 칼은 어디를 향하지?"') : mine ? '"동지여, 오늘도 수고가 많소."' : enemy ? '"…적의 냄새가 나는군. 호위병들, 눈 떼지 마라."' : '"무슨 볼일이오? 바쁜 몸이오."';
  showModal(`<h2>${esc(label)}</h2><p>${line}</p><p class="muted">호위 ${now.guards.reduce((s, g) => s + g[1], 0)}명 · Lv ${now.lv}${now.king ? ' · 여럿이 힘을 모아야 닿는 상대' : ''}</p>
    <div class="actions">${!mine ? `<button id="bribe" ${save.gold >= 100 ? '' : 'disabled'}>뇌물을 바친다 (◆ 100)</button>` : '<button id="salute">예를 갖춘다</button>'}<button id="attackO" class="warn">${mine ? '배신하고 공격한다' : '공격한다'}</button><button data-close class="ghost">물러난다</button></div>`);
  const close = hideModal;
  const bb = document.getElementById('bribe'); if (bb) bb.onclick = () => { save.gold -= 100; polGain(now.side === 'aurelion' ? { merit: 15, infamy: 1 } : { struggle: 15, infamy: 1 }); close(); renderer.banner = { text: '뇌물을 받았다', sub: `${label}이(가) 당신 이름을 기억한다`, t: 2.6, color: '#f6dfae' }; };
  const sb = document.getElementById('salute'); if (sb) sb.onclick = close;
  document.getElementById('attackO').onclick = () => {
    close();
    if (mine) { P.faction = null; P.rank = 0; P.traitor = Date.now(); addChronicle(`${heroName()}이(가) 자기 세력의 ${now.title}에게 칼을 겨눴다`); }
    startOfficialFight(oid);
  };
}
// 고위 관계자 · 호위와의 싸움 (말을 걸고 공격하든, 그냥 때리든) · 관계자와 호위는 플레이어처럼 기술을 쓴다
const OFFICIAL_SKILLS = {
  taxChief: { moves: ['retreat', 'fan', 'blink'], names: { retreat: '물러나며 쏘기', fan: '단검 흩뿌리기', blink: '연막 걸음' } },
  treasurer: { moves: ['pool', 'blink', 'spiral', 'heal'], names: { pool: '저주의 금화', blink: '점멸', spiral: '금화 소용돌이', heal: '치유의 물약' } },
  knightCommander: { moves: ['leap', 'whirl', 'combo', 'quake'], names: { leap: '도약 강타', whirl: '회전 베기', combo: '삼연격', quake: '대지 가르기' } },
  royalMage: { moves: ['fan', 'pool', 'blink', 'spiral', 'split'], names: { fan: '얼음 화살 부채', pool: '서리 장판', blink: '점멸', spiral: '냉기 소용돌이', split: '갈라지는 얼음창' } },
  king: { moves: ['leap', 'whirl', 'nova', 'combo', 'quake'], names: { leap: '왕의 도약', whirl: '왕검 회전', nova: '빛의 폭발', combo: '왕검 연격', quake: '대지 가르기' } },
  quartermaster: { moves: ['retreat', 'fan', 'pool'], names: { retreat: '물러나며 쏘기', fan: '화약 흩뿌리기', pool: '기름 웅덩이' } },
  spymaster: { moves: ['blink', 'fan', 'split', 'retreat'], names: { blink: '그림자 걸음', fan: '독침 부채', split: '갈라지는 화살', retreat: '물러나며 쏘기' } },
  leader: { moves: ['leap', 'whirl', 'blink', 'combo', 'nova'], names: { leap: '봉기의 도약', whirl: '잿빛 회전', blink: '그림자 걸음', combo: '연격', nova: '밤의 폭발' } },
};
const GUARD_SKILLS = { moves: ['combo', 'leap', 'shove', 'whirl'], names: { combo: '연속 베기', leap: '돌진 찌르기', shove: '방패 밀치기', whirl: '회전 베기' } };
function startOfficialFight(oid, at) {
  const now = officialNow(save, oid); if (!now) return;
  const label = `${now.title} ${now.name}${now.gen > 1 ? ` (${now.gen}대째)` : ''}`;
  const o = world.objects.find((q) => q.id === 'official_' + oid); if (o) { o.reusable = false; o.opened = true; o.gone = true; world.objects.splice(world.objects.indexOf(o), 1); }
  const x = at?.x ?? o?.x ?? world.player.x + 40, y = at?.y ?? o?.y ?? world.player.y;
  const [boss] = world.spawnGroup([[now.monster, 1, null]], x, y, now.lv, { r: 1 });
  boss.hp = boss.maxHp = Math.round(boss.maxHp * now.hp); boss.champion = label; boss.official = oid; boss.scale = now.king ? 1.5 : 1.2;
  const S = OFFICIAL_SKILLS[oid]; if (S) { boss.moves = S.moves; boss.skillNames = S.names; }
  const gl = now.guards.map(([m, n]) => [m, n, now.side === 'aurelion' ? '왕국 근위병' : '녹타리스 호위']);
  for (const g of world.spawnGroup(gl, x, y, now.lv - 2, { r: 46 }) || []) { g.moves = GUARD_SKILLS.moves; g.skillNames = GUARD_SKILLS.names; }
  renderer.banner = { text: `${label}을(를) 공격했다!`, sub: '호위병이 달려든다', t: 3, color: '#ff7a5a' };
}
function officialDown(s) {
  const now = officialNow(save, s.id), e = world.enemies.find((q) => q.id === s.eid); if (!now || !e) return;
  const label = `${now.title} ${now.name}`;
  showModal(`<h2>${esc(label)}이(가) 쓰러졌다</h2><p>"${now.king ? '…왕을 죽이면 섬이 뒤집힐 것이다. 그래도 하겠느냐?' : '살, 살려 주시오! 원하는 건 무엇이든…'}"</p>
    <div class="soc-list"><div class="soc-row"><span class="nm"><b>살린다</b></span><span class="muted">명성 · 그는 달아난다 (자리는 그대로)</span><span class="btns"><button class="sm" data-of="spare">고른다</button></span></div>
    <div class="soc-row"><span class="nm"><b>처형한다</b></span><span class="muted">자리가 빈다 · 지위가 크게 바뀐다 · 악명 · 현상금</span><span class="btns"><button class="sm" data-of="kill">고른다</button></span></div>
    <div class="soc-row"><span class="nm"><b>인장만 빼앗는다</b></span><span class="muted">관리의 인장 (녹타리스 증거 · 팔 수 있다) · 그는 달아난다</span><span class="btns"><button class="sm" data-of="seal">고른다</button></span></div></div>`, () => {});
  overlay.querySelectorAll('[data-of]').forEach((b) => (b.onclick = () => {
    hideModal();
    const c = b.dataset.of, P = polOf();
    if (c === 'kill') {
      e.finish = true; e.begging = false; world.killEnemy(e);
      (save.officials[s.id] ||= { gen: 1 }).deadAt = Date.now();
      if (net.up) netSend({ t: 'officialKill', id: s.id, gen: now.gen }); // 모두에게 자리가 비어 보인다
      P.kills[now.cond] = true; if (now.cond === 'aurCore') P.kills.aurOfficer = true;
      const big = now.king ? 1000 : now.cond === 'aurCore' || now.cond === 'nocOfficer' ? 300 : 120;
      polGain(now.side === 'aurelion' ? { struggle: big, infamy: now.king ? 40 : 15, gold: big } : { merit: big, fame: now.king ? 20 : 5, infamy: 5, gold: big });
      addChronicle(`${now.gen}대째 ${now.title} ${now.name} 피살: 범인 ${heroName()}${now.side === 'aurelion' ? ', 현상금 걸림' : ''}`);
      if (now.king) { addChronicle(now.side === 'aurelion' ? '에드릭 왕이 쓰러졌다. 하루 뒤 새 왕이 즉위한다' : '녹타리스의 수장이 쓰러졌다. 봉기군이 흩어진다'); renderer.banner = { text: now.side === 'aurelion' ? '왕이 쓰러졌다' : '녹타리스의 수장이 쓰러졌다', sub: '섬이 술렁인다 · 하루 뒤 새 사람이 자리에 앉는다', t: 5, color: '#ff5a5a' }; }
      else renderer.banner = { text: `${label} 처형`, sub: `자리가 비었다 · ${OFFICIALS[s.id].respawnH}시간 뒤 후임이 온다`, t: 4, color: '#ff7a5a' };
      // 군단장 · 공작 · 왕 시해자 같은 큰 지위는 계급 조건과 함께 열린다
    } else {
      e.finish = true; e.dead = true; world.emit({ t: 'death', x: e.x, y: e.y, color: '#8a8478' });
      for (const q of world.enemies) if (!q.dead && (q.tag === '왕국 근위병' || q.tag === '녹타리스 호위')) { q.dead = true; world.emit({ t: 'death', x: q.x, y: q.y, color: '#8a8478' }); }
      if (c === 'spare') { polGain({ fame: 6 }); addChronicle(`${heroName()}이(가) 쓰러진 ${now.title} ${now.name}의 목숨을 살려 주었다`); renderer.banner = { text: `${label}을(를) 살려 주었다`, sub: '명성 +6 · 그는 달아났다', t: 3, color: '#9fe8b0' }; }
      else { bagAdd(lifeOf(), 'officialSeal', 1); polGain(now.side === 'aurelion' ? { struggle: 40, infamy: 4 } : { merit: 40 }); addChronicle(`${now.title} ${now.name}의 인장을 누군가 빼앗았다`); renderer.banner = { text: '관리의 인장을 빼앗았다', sub: '녹타리스 가입 증거로 쓸 수 있다', t: 3, color: '#f6dfae' }; }
    }
    writeSave(save);
  }));
}
// ── 벌어지는 일: 바깥 세계(본섬 · 섬)에서 2~3분마다 생긴다 ──
let HAPPEN_LIST = [], happenClock = 0, hunterClock = 0, titleClock = 0, happenSeq = 0;
function spawnHappening() {
  const w = world, m = w.map, p = w.player;
  if (!m.outdoor || !m.onPath || w.voyage || w.pvp || w.raid) return;
  if (!isOpen(save, 'systems', 'politics')) return; // 정치를 잠가 두었다: 섬의 정치 사건(마차 · 교단 · 세금)도 일어나지 않는다
  const kinds = ['caravan', 'caravan', 'cult', /* 순찰대의 횡포는 이제 진짜 경비가 세금을 걷으며 벌인다 */ ...(officialNow(save, 'taxChief') && w.zoneId === 'world' ? ['taxWagon', 'taxWagon'] : [])];
  const type = kinds[Math.floor(Math.random() * kinds.length)];
  let at = null;
  for (let a = 0; a < 200 && !at; a++) { const r = 30 + Math.random() * 50, ang = Math.random() * Math.PI * 2, tx = Math.floor(p.x / TILE + Math.cos(ang) * r), ty = Math.floor(p.y / TILE + Math.sin(ang) * r); if (tx < 2 || ty < 2 || tx >= w.tw - 2 || ty >= w.th - 2) continue; const k = ty * w.tw + tx; if (m.onPath[k] && !w.blocked(tx * TILE + 8, ty * TILE + 8, 8)) at = { x: tx * TILE + 8, y: ty * TILE + 8 }; }
  if (!at) return;
  let dest = null;
  if (type === 'caravan' || type === 'taxWagon') for (let a = 0; a < 200 && !dest; a++) { const ang = Math.random() * Math.PI * 2, tx = Math.floor(at.x / TILE + Math.cos(ang) * 40), ty = Math.floor(at.y / TILE + Math.sin(ang) * 40); if (tx > 1 && ty > 1 && tx < w.tw - 2 && ty < w.th - 2 && m.onPath[ty * w.tw + tx]) dest = { x: tx * TILE + 8, y: ty * TILE + 8 }; }
  const cv = type === 'caravan' ? planCaravan(save) : null; // 남는 마을에서 모자란 마을로 진짜 물건을 싣고 간다
  if (type === 'caravan' && !cv) return; // 실어 나를 게 없으면 상단도 안 다닌다
  const H = HAPPENINGS[type], hid = `h${++happenSeq}`;
  const r = m.regions?.[Math.floor(at.y / TILE) * w.tw + Math.floor(at.x / TILE)], where = m.regionInfo?.[r]?.name || '근처';
  const o = { kind: 'happening', hid, etype: type, x: at.x, y: at.y, dest, dir: 1, endT: w.t + H.minutes * 60, label: `${H.name} · G 살펴보기 (${DEED_SHORT[type]})`, reusable: true };
  w.objects.push(o);
  HAPPEN_LIST.push({ id: hid, type, o, where, cv });
  if (cv) o.label = `상단 (${TOWNS[cv.from].name} → ${TOWNS[cv.to].name} · ${CARGO[cv.good].name} ${cv.n}) · G 살펴보기 (${DEED_SHORT.caravan})`;
  w.emit({ t: 'text', x: p.x, y: p.y - 30, text: `근처에서 ${H.name}`, color: '#f6dfae' });
}
const ALIGN = { aurelion: { caravan: 'escort', taxWagon: 'guard', cult: 'stop', patrol: 'side' }, noctaris: { caravan: 'raid', taxWagon: 'rob', patrol: 'stop', cult: 'stop' } };
// 벌어지는 일은 고르는 창이 없다: 공격하면 싸움 · 곁에 머물면 호위/엿듣기 · 돈을 건네면 뇌물 · 기부 · 헌금
const DEED = { // [하는 일, 그러면 되는 것]
  caravan: [['⚔ 상단을 공격한다', '습격: 호위병과 싸우고, 이기면 교역품 · 돈 (악명 · 투쟁 +)'], ['곁에서 같이 간다', '근처 도적 무리가 상단을 보고 덮치면 호위: 물리치면 수고비 (명성 · 공훈 +) · 아무도 안 지키면 털린다'], ['그냥 지나간다', '아무 일도 없다']],
  taxWagon: [['⚔ 마차를 공격한다', '약탈: 세금 호위병과 싸우고, 이기면 큰돈 (투쟁 · 악명 +)'], ['곁에서 같이 간다', '근처 도적이 덮치면 호위: 물리치면 공훈 · 명성'], ['그냥 지나간다', '아무 일도 없다']],
  patrol: [['⚔ 순찰대를 공격한다', '말리기: 이기면 명성 (공훈 -)'], ['◆ 순찰대에게 돈을 건넨다', '뇌물: 순찰대가 물러간다 (공훈 + · 악명 +)'], ['◆ 농부에게 돈을 건넨다', '기부: 명성 +'], ['그냥 지나간다', '아무 일도 없다']],
  cult: [['⚔ 신도를 공격한다', '막기: 이기면 명성'], ['가까이 숨어 지켜본다 (10초)', '엿듣기: 교단의 기록 (안개 너머 뱃길의 단서)'], ['◆ 돈을 바친다 (50 이상)', '교단의 신뢰 (숨겨진 길)'], ['그냥 지나간다', '아무 일도 없다']],
};
const DEED_SHORT = { caravan: '공격=습격 · 도적이 덮치면 호위', taxWagon: '공격=약탈 · 도적이 덮치면 호위', patrol: '공격=말리기 · 돈=뇌물/기부', cult: '공격=막기 · 숨어서=엿듣기 · 돈=헌금' };
// 도적은 땅에서 솟지 않는다: 길 근처 도적 무리(실제 몬스터)가 지나가는 상단을 보면 걸어와서 덮친다.
// 내가 곁에 있으면 호위 싸움이 되고, 아무도 안 지키면 털린다 (물건은 도착하지 않는다 · 값이 오른다).
const AMBUSHERS = new Set(['bandit', 'darkArcher', 'orcRaider', 'forestArcher', 'cultist', 'hyena']);
function ambushTick(h, dt) {
  const w = world, o = h.o, p = w.player;
  if (!h.ambush) {
    h.scanT = (h.scanT || 0) - dt; if (h.scanT > 0) return; h.scanT = 2;
    const foes = w.enemies.filter((e) => !e.dead && !e.npcRef && !e.ambushing && AMBUSHERS.has(e.defId) && e.state !== 'chase' && Math.hypot(e.x - o.x, e.y - o.y) < 26 * TILE).slice(0, 3);
    if (!foes.length) return;
    h.ambush = { foes, t: 0 }; for (const e of foes) { e.ambushing = h.id; w.emit({ t: 'text', x: e.x, y: e.y - 22, text: h.type === 'taxWagon' ? '세금 마차다!' : '상단이다!', color: '#ff9a7a' }); }
    if (Math.hypot(p.x - o.x, p.y - o.y) < 260) renderer.banner = { text: '도적들이 상단을 노린다', sub: '저쪽에서 다가오고 있다. 지키거나, 지켜보거나', t: 3, color: '#ffb07a' };
    return;
  }
  const A = h.ambush, alive = A.foes.filter((e) => !e.dead);
  if (!alive.length) { if (h.choice) return; happeningAct(h, h.type === 'caravan' ? 'escort' : 'guard'); return; } // 다 쓰러졌는데 싸움으로 안 잡혔으면(멀리서 쏴 쓰러뜨림) 호위로 친다
  let reached = false;
  for (const e of alive) {
    if (e.state === 'chase' && e.ambushing) continue; // 나와 싸우는 중
    const dx = o.x - e.x, dy = o.y - e.y, l = Math.hypot(dx, dy);
    if (l > 34) { w.move(e, dx / l * 55 * dt, dy / l * 55 * dt); e.dir = dx > 0 ? 1 : -1; e.moving = true; } else reached = true;
  }
  if (reached && !o.engaged) { o.engaged = true; w.emit({ t: 'text', x: o.x, y: o.y - 30, text: '도와줘요! 도적이다!', color: '#ffe0a0' }); }
  if (o.engaged && !h.choice) {
    if (Math.hypot(p.x - o.x, p.y - o.y) < 170 || alive.some((e) => e.state === 'chase')) { // 내가 곁에 있다 → 호위 싸움
      h.choice = HAPPENINGS[h.type].choices.find((q) => q.id === (h.type === 'caravan' ? 'escort' : 'guard')); h.aligned = !!(polOf().faction && ALIGN[polOf().faction][h.type] === h.choice.id);
      world.skirmish = { id: h.id, foes: alive }; renderer.banner = { text: h.type === 'caravan' ? '상단을 지켜라!' : '세금 마차를 지켜라!', sub: '덮친 도적을 모두 쓰러뜨리자', t: 2.4, color: '#ff9a7a' };
      return;
    }
    A.t += dt;
    if (A.t > 12) { // 아무도 안 지켰다 → 털렸다
      if (h.cv) caravanLost(save, h.cv); if (h.type === 'taxWagon') taxLost(save, 300);
      addChronicle(`${h.where}에서 ${h.type === 'taxWagon' ? '세금 마차' : '상단'}이(가) 도적에게 털렸다`);
      for (const e of alive) { e.ambushing = null; }
      o.gone = true; o.reusable = false; o.endT = w.t; HAPPEN_LIST = HAPPEN_LIST.filter((q) => q !== h);
      if (Math.hypot(p.x - o.x, p.y - o.y) < 400) renderer.banner = { text: '상단이 털렸다', sub: '실은 물건은 도착하지 못한다', t: 2.6, color: '#c8b8a0' };
    }
  }
}
function happeningAct(h, id) { // 행동이 정해졌다 → 싸우거나 바로 끝낸다
  const H = HAPPENINGS[h.type], P = polOf(), c = H.choices.find((q) => q.id === id); if (!c) return;
  const aligned = !!(P.faction && ALIGN[P.faction][h.type] === c.id);
  if (c.fight) {
    h.o.engaged = true; h.choice = c; h.aligned = aligned;
    const foes = world.spawnGroup(FOES[c.fight], h.o.x + 30, h.o.y, Math.max(5, Math.min(60, save.level + 1)), { r: 50 });
    world.skirmish = { id: h.id, foes };
    renderer.banner = { text: { raid: '상단 습격!', rob: '세금 마차 약탈!', escort: '매복이다! 상단을 지켜라', guard: '반란군이 마차를 노린다!', stop: '싸움이 붙었다' }[c.id] || c.label, sub: '모두 쓰러뜨리자', t: 2.4, color: '#ff9a7a' };
    return;
  }
  happeningDone(h, c, aligned);
}
function happeningTalk(hid) {
  const h = HAPPEN_LIST.find((q) => q.id === hid); if (!h || h.o.engaged || h.o.gone) return;
  const H = HAPPENINGS[h.type], D = DEED[h.type] || [];
  const gives = h.type === 'patrol' ? [['patrolBribe', '순찰대에게 ◆ 60'], ['farmerGive', '농부에게 ◆ 40']] : h.type === 'cult' ? [['cultGive', '교단에 ◆ 50']] : [];
  showModal(`<h2>${esc(H.name)}</h2><p>${esc(H.text)}</p><p class="muted">아래 일을 직접 하면 된다.</p><div class="soc-list">${D.map(([a, b]) => `<div class="soc-row"><span class="nm"><b>${esc(a)}</b></span><span class="muted">${esc(b)}</span></div>`).join('')}</div>
    <div class="actions">${gives.map(([k, l]) => `<button class="sm" data-hg="${k}">${esc(l)}</button>`).join('')}<button data-close class="ghost">닫기</button></div>`);
  overlay.querySelectorAll('[data-hg]').forEach((b) => (b.onclick = () => {
    const k = b.dataset.hg, cost = k === 'patrolBribe' ? 60 : k === 'farmerGive' ? 40 : 50;
    if (save.gold < cost) { renderer.banner = { text: '돈이 모자란다', t: 1.6, color: '#c8b8a0' }; return; }
    save.gold -= cost; hideModal(); sfx('coin', { vol: 0.6 });
    if (k === 'patrolBribe') happeningAct(h, 'side');
    else if (k === 'cultGive') happeningAct(h, 'help');
    else { polGain({ fame: 3 }); world.emit({ t: 'text', x: h.o.x, y: h.o.y - 30, text: '고맙습니다…!', color: '#f6dfae' }); renderer.banner = { text: '농부에게 돈을 건넸다', sub: '기부 · 명성 +3', t: 2.4, color: '#9fe8b0' }; }
  }));
}
function happeningDone(h, c, aligned) {
  const r = { ...c.reward }, P = polOf();
  let loot = '';
  if (c.id === 'raid' && h.cv) { // 상단을 털면: 그 상단이 실제로 싣고 가던 물건을 짐이 허락하는 만큼 가져온다
    let n = 0; while (n < h.cv.n && cargoCount(save.bag) < cargoCap(save) && bagAdd(lifeOf(), h.cv.good, 1)) n++;
    loot = n ? `${CARGO[h.cv.good]?.name || h.cv.good} +${n}${n < h.cv.n ? ` (짐 가득 · ${h.cv.n - n} 남김)` : ''}` : '짐 가득';
  } else if (r.cargo) { for (let i = 0; i < r.cargo; i++) bagAdd(lifeOf(), ['windWheat', 'woolBale', 'mistSalt', 'driedFish'][Math.floor(Math.random() * 4)], 1); }
  if (r.item) bagAdd(lifeOf(), r.item, 1);
  if (r.lore) { const t = CULT_LORE[Math.floor(Math.random() * CULT_LORE.length)]; save.codex.lore ||= []; if (!save.codex.lore.includes(t)) save.codex.lore.push(t); renderer.banner = { text: '교단의 기록을 엿들었다', sub: t.slice(0, 60) + '…', t: 4.5, color: '#b98aff' }; }
  if (!P.tested && P.faction !== 'noctaris' && ALIGN.aurelion[h.type] === c.id) P.tested = true;
  if (h.cv) { if (c.id === 'raid') caravanLost(save, h.cv); else deliver(save, h.cv); } // 털리면 안 닿고, 지켜 내면 닿는다
  if (h.type === 'taxWagon') { if (c.id === 'rob') taxLost(save, 300); else if (c.id === 'guard') taxArrived(save, 300); }
  witness(world, h.o.x, h.o.y, c.id, { raid: 25, rob: 20, escort: -20, guard: -15, stop: -10 }[c.id] || 0);
  polGain(r, aligned);
  if (c.id === 'raid' || c.id === 'rob') addChronicle(`${h.where}에서 ${h.type === 'taxWagon' ? '세금 마차' : '상단'}이(가) 털렸다. ${heroName()}`);
  if (!r.lore) renderer.banner = { text: c.label + (aligned ? ' · 세력 의뢰 완료' : ''), sub: [loot, rewardText(c.reward)].filter(Boolean).join(' · '), t: 3.2, color: '#f6dfae' };
  h.o.gone = true; h.o.reusable = false; h.o.endT = world.t;
  HAPPEN_LIST = HAPPEN_LIST.filter((q) => q !== h);
  writeSave(save);
}
function skirmishWon(s) {
  if (s.id === 'capGuard') { polGain({ infamy: 3 }); renderer.banner = { text: '왕도 경비대를 물리쳤다', sub: '악명 +3 · 더 많은 경비병이 올 것이다', t: 3, color: '#ffb0a0' }; return; }
  if (s.id === 'capRescue') { const P = polOf(); polGain({ infamy: 6, struggle: P.faction === 'noctaris' ? 20 : 0, fame: P.faction === 'noctaris' ? 0 : 3 }, P.faction === 'noctaris'); capExec.active = false; capExec.next = Date.now() + 6 * 60e3; capStageSync(); addChronicle(`${heroName()}이(가) 왕도 처형대에서 죄수 ${capExec.name}을(를) 구해 냈다`); renderer.banner = { text: `${capExec.name}을(를) 구해 냈다`, sub: P.faction === 'noctaris' ? '투쟁 +20 · 악명 +6' : '명성 +3 · 악명 +6', t: 3.4, color: '#c8a0ff' }; writeSave(save); return; }
  if (s.id === 'capRaid') { polGain({ struggle: 35, infamy: 10 }, true); (save.capital ||= {}).raidT = Date.now(); addChronicle(`${heroName()}이(가) 왕도 감옥을 습격해 갇힌 반란군을 풀어 줬다`); renderer.banner = { text: '감옥 습격 성공', sub: '갇힌 반란군이 풀려났다 · 투쟁 +35 · 악명 +10', t: 3.6, color: '#c8a0ff' }; writeSave(save); return; }
  if (s.id === 'hunt') { polGain({ infamy: 2 }); renderer.banner = { text: '쫓아온 경비병을 물리쳤다', sub: '악명 +2', t: 2.4, color: '#ffb0a0' }; return; }
  if (s.id === 'sandCaravan') { const g = 150 + save.level * 4; polGain({ fame: 4, gold: g }); renderer.banner = { text: '대상을 지켜 냈다', sub: `◆ ${g} · 명성 +4`, t: 3, color: '#9fe8b0' }; return; }
  const h = HAPPEN_LIST.find((q) => q.id === s.id); if (h) happeningDone(h, h.choice, h.aligned);
}
// 매 프레임: 벌어지는 일 · 쫓아오는 경비병 · 지위 · 오른쪽 패널 · 비밀 의뢰
// 지나가는 사람이 소문 · 요령을 한마디씩 (무엇을 할 수 있는지 자연스럽게 알게)
let barkClock = 0;
const BARK_TIPS = [
  '경비한테 돈을 쥐여 주면 못 본 척해 준다더군.', '사람을 함부로 때리면 경비가 몰려와. 조심해.', '녹타리스 중개인은 날마다 자리를 옮긴대.',
  '왕도 모병관한테 가면 아우렐리온에 들 수 있지.', '어려운 사람한테 돈을 건네면 다들 알아준다네.', '역마차 타면 왕도 남문까지 금방이야. 삯은 ◆ 20.',
  '상단 곁에 붙어 있으면 도적이 덤빌 때 돕게 될 거야.', '교단 의식 근처에 숨어 있으면 이상한 노래가 들린대.', '현상금이 붙으면 해골 군도로 도망가는 놈들이 많지.',
];
const BARK_GAME = [ // 정치를 뺀 뒤의 말풍선 — 짧은 게임 팁 (2026-12-08)
  '정예 몬스터는 핵을 잘 떨군다더군.', '바닥에 빨간 표시가 깔리면 구르는 게 상책이야.', '등급 · 단계가 같은 핵 둘을 작업대에 올리면 하나가 더 세진대.',
  '탑에 오르기 전에 요리를 챙겨 가. 탑 안엔 쉴 곳이 없으니까.', '탑은 열 층마다 주인이 지킨다지.', '역마차 타면 왕도 남문까지 금방이야. 삯은 ◆ 20.',
  '종족 성지에서 날마다 의뢰를 준다더군.',
];
function barkTick(dt) {
  const w = world, p = w.player; barkClock -= dt; if (barkClock > 0) return; barkClock = 1;
  const o = w.objects.find((q) => q.kind === 'npc' && q.home && !q.hostile && !q.away && q.act !== 'sleep' && Math.hypot(q.x - p.x, q.y - p.y) < 60 && (q.barkT || 0) < w.t);
  if (!o) return;
  o.barkT = w.t + 150 + Math.random() * 90;
  let line;
  const POL = isOpen(save, 'systems', 'politics');
  const h = POL && HAPPEN_LIST.find((q) => !q.o.gone && !q.o.engaged);
  const vac = POL && ['taxChief', 'treasurer', 'knightCommander', 'royalMage'].find((id) => !officialNow(save, id));
  if (h && Math.random() < 0.6) line = { caravan: `${h.where} 쪽으로 상단이 간다더군. 짐이 꽤 많던데…`, taxWagon: `${h.where}에 세금 마차가 지나가. 저걸 누가 털면 속이 시원할 텐데.`, patrol: `${h.where}에서 순찰대가 또 농부를 괴롭힌대.`, cult: `${h.where}에 검은 옷 사람들이 모였대. 소름 돋아.` }[h.type];
  else if (vac && Math.random() < 0.4) line = `${OFFICIALS[vac].title} 자리가 비었다더군. 누가 해치웠대.`;
  else { const SAIL = isOpen(save, 'systems', 'sailing') /* 교역을 닫은 동안 시세 소문은 없다 */, mg = SAIL ? marketGossip(save) : [], en = SAIL && econOf(save).news[0]; line = mg.length && Math.random() < 0.4 ? mg[Math.floor(Math.random() * mg.length)] : en && Date.now() - en.t < 20 * 60e3 && Math.random() < 0.4 ? `들었어? ${en.text}.` : (POL ? BARK_TIPS : BARK_GAME)[Math.floor(Math.random() * (POL ? BARK_TIPS : BARK_GAME).length)]; }
  renderer.texts.push({ x: o.x, y: (o._top ?? o.y - 24) - 4, text: line, color: '#f4ecd8', t: 4.5, vy: -3, vx: 0, label: true });
}
function politicsTick(dt) {
  if (!world || !save || gameEl.hidden || paused) return;
  const w = world;
  if (save.time && isOpen(save, 'systems', 'sailing')) econTick(save, absMin(save.time)); // 마을마다 만들고 쓴다 (교역을 닫은 동안은 셈하지 않는다)
  if (w.map.outdoor || w.objects.some((q) => q.kind === 'npc')) barkTick(dt);
  // 「사람들은 내가 한 일을 기억한다」 안내는 없앴다 (2026-12-13 · 사용자)
  if (false && !save.flags?.deedTip && w.state === 'play' && w.zone?.id === 'world' && save.tutorial?.done && save.journey?.f1) { (save.flags ||= {}).deedTip = true; renderer.banner = { text: '사람들은 내가 한 일을 기억한다', sub: '때리면 싸움 · 돈은 뇌물 · 기부', t: 7, color: '#f6dfae' }; }
  if (w.map.outdoor && !w.voyage && w.state === 'play') {
    happenClock -= dt;
    HAPPEN_LIST = HAPPEN_LIST.filter((h) => w.objects.includes(h.o) && !h.o.gone);
    for (const h of HAPPEN_LIST) { // 곁에 머물면: 상단 · 세금 마차는 매복이 오고(호위), 교단 의식은 엿듣게 된다
      if (h.o.engaged) continue;
      const d = Math.hypot(h.o.x - w.player.x, h.o.y - w.player.y);
      h.nearT = d < (h.type === 'cult' ? 60 : 100) ? (h.nearT || 0) + dt : 0;
      if (h.type === 'caravan' || h.type === 'taxWagon') ambushTick(h, dt);
      else if (h.type === 'cult' && h.nearT > 10 && !h.listened) { h.listened = true; const c = HAPPENINGS.cult.choices.find((q) => q.id === 'listen'); const r = { ...c.reward }; if (r.lore) { const t = CULT_LORE[Math.floor(Math.random() * CULT_LORE.length)]; save.codex.lore ||= []; if (!save.codex.lore.includes(t)) save.codex.lore.push(t); renderer.banner = { text: '교단의 기록을 엿들었다', sub: t.slice(0, 60) + '…', t: 4, color: '#c8a0ff' }; writeSave(save); } }
    }
    if (happenClock <= 0) { happenClock = 100 + Math.random() * 60; if (HAPPEN_LIST.length < 3) spawnHappening(); }
    // 현상금이 붙었으면 (해골 군도 빼고) 경비병이 쫓아온다, 배신자는 원래 집단이 쫓는다
    hunterClock -= dt;
    const P = polOf(), wanted = bounty(save) > 0 && !ISLAND_DEFS[w.zoneId]?.lawless && w.zoneId !== 'mist', hunted = P.traitor && Date.now() - P.traitor < 3 * 864e5;
    if (hunterClock <= 0) {
      hunterClock = 150 + Math.random() * 60;
      if (isOpen(save, 'systems', 'politics') && (wanted || hunted) && !w.skirmish?.foes?.some((e) => !e.dead) && w.zoneId === 'world') {
        const foes = w.spawnGroup([['royalGuard', 2, wanted ? '왕국 경비병' : '추격자']], w.player.x + 120, w.player.y + 40, Math.max(5, save.level + 2), {});
        w.skirmish = { id: 'hunt', foes };
        renderer.banner = { text: wanted ? `현상금 ◆ ${bounty(save)}: 경비병이 쫓아온다!` : '배신자를 쫓는 자들이 왔다!', t: 3, color: '#ff7a5a' };
      }
    }
  }
  capitalTick(dt);
  // 비밀 의뢰 표적을 쓰러뜨렸나
  const C = save.contract;
  if (C && !C.done && C.zone === w.zoneId && w.enemies.some((e) => e.contract && e.dead)) { C.done = true; save.contract = null; w.track = null; polGain({ gold: C.reward, infamy: 2 }); addChronicle(`${C.where}에 숨어 있던 ${C.name}이(가) 누군가에게 쓰러졌다`); renderer.banner = { text: '비밀 의뢰 완료', sub: `◆ ${C.reward} · 악명 +2`, t: 3, color: '#b89aff' }; }
  // 지위가 바뀌면 크게 알린다
  titleClock -= dt;
  if (titleClock <= 0 && isOpen(save, 'systems', 'politics')) {
    titleClock = 1;
    const T = titleOf(save); w.title = T;
    if (lastTitle && T.text !== lastTitle) { renderer.banner = { text: T.text, sub: '지위가 바뀌었다', t: 4, color: T.color }; sfx('levelup', { vol: 0.6 }); addChronicle(`${heroName()}의 지위: ${T.text}`); writeSave(save); }
    lastTitle = T.text;
  }
}
// ── 왕도 아우렐리온: 성문 검문 · 수배범 단속 · 처형대 · 감옥 · 시장 사람들 ──
const capExec = { active: false, next: Date.now() + 90e3, end: 0, name: '' };
let capWasIn = false, capGuardT = 0;
const capMap = () => (world?.zoneId === 'world' ? world.map.capital : null);
const capIn = (C, p) => { const tx = p.x / TILE, ty = p.y / TILE; return tx > C.x0 && tx < C.x1 + 1 && ty > C.y0 && ty < C.y1 + 1; };
const CONTRA = ['blackPowder', 'forbiddenTome'];
const PRISONER_NAMES = ['반란군 정찰병 로이', '밀수꾼 테사', '세금을 못 낸 농부 한스', '녹타리스 전령 미카', '탈영병 브루노', '금서를 베낀 필경사 오린'];
function capStageSync() { // 처형이 잡히면 처형대 위에 죄수를 세운다
  const w = world, C = capMap(); if (!C) return;
  w.objects = w.objects.filter((o) => o.id !== 'cap_prisoner');
  if (capExec.active) w.objects.push({ kind: 'npc', id: 'cap_prisoner', art: 'cap_prisoner', x: C.stage.x, y: C.stage.y, sortY: C.stage.sortY, label: `끌려온 죄수 ${capExec.name}`, reusable: true, onStage: true });
}
function capGuards(n, tag, at) {
  const w = world, p = w.player, a = at || { x: p.x + 90, y: p.y + 30 };
  return w.spawnGroup([['royalGuard', n, tag]], a.x, a.y, Math.max(8, save.level + 3), {});
}
function capitalTick(dt) {
  const w = world, C = capMap(); if (!C || w.state !== 'play') { capWasIn = false; return; }
  const now = Date.now(), inside = capIn(C, w.player);
  // 처형 일정: 6분마다 3분 동안 죄수가 처형대에 선다
  if (!capExec.active && now > capExec.next) { capExec.active = true; capExec.end = now + 180e3; capExec.name = PRISONER_NAMES[Math.floor(Math.random() * PRISONER_NAMES.length)]; capStageSync(); if (inside) renderer.banner = { text: '처형대에 죄수가 끌려 나왔다', sub: '전령에게 가 보자 (남서쪽 처형장)', t: 3, color: '#ffb0a0' }; }
  if (capExec.active && now > capExec.end && !w.skirmish?.foes?.some((e) => !e.dead && e.capRescue)) { capExec.active = false; capExec.next = now + 6 * 60e3; capStageSync(); addChronicle(`왕도 처형대에서 ${capExec.name}이(가) 처형됐다`); }
  if (capExec.active && !w.objects.some((o) => o.id === 'cap_prisoner')) capStageSync();
  // 성 안으로 들어온 순간: 이름 알림 · 검문
  if (inside && !capWasIn) {
    renderer.banner = { text: '왕도 아우렐리온', sub: '에드릭 왕국의 수도 · 귀족 거리 · 감옥 · 처형장 · 시장', t: 3, color: '#ffd76a' };
    const held = CONTRA.filter((k) => (save.bag[k] || 0) > 0);
    if (held.length && !modal && isOpen(save, 'systems', 'politics')) capContraband(held);
  }
  capWasIn = inside;
  // 수배범: 성 안에선 곧바로 경비대가 달려든다
  capGuardT -= dt;
  if (isOpen(save, 'systems', 'politics') && inside && bounty(save) > 0 && capGuardT <= 0 && !w.skirmish?.foes?.some((e) => !e.dead)) {
    capGuardT = 45;
    w.skirmish = { id: 'capGuard', foes: capGuards(3, '왕도 경비병') };
    renderer.banner = { text: `수배범이다! 현상금 ◆ ${bounty(save)}`, sub: '왕도 경비대가 달려든다 · 감옥 간수장에게 벌금을 내면 풀린다', t: 3.2, color: '#ff7a5a' };
  }
}
function capContraband(held) {
  const val = held.reduce((a, k) => a + (save.bag[k] || 0) * CARGO[k].price, 0), bribe = Math.round(val * 0.5);
  showModal(`<h2>성문 검문</h2><p>성문 대장 로웰: "짐을 풀어 보시오. …이건 왕국이 금한 물건이군. ${held.map((k) => `${esc(CARGO[k].name)} ${save.bag[k]}개`).join(', ')}."</p>
    <p class="muted">밀수품 값 ◆ ${val}</p>${portGoldRow()}
    <div class="actions"><button id="cbGive">내준다 (빼앗긴다)</button><button id="cbBribe" ${save.gold >= bribe ? '' : 'disabled'}>뒷돈을 찔러 준다 (◆ ${bribe})</button><button id="cbRun" class="ghost">밀치고 들어간다 (싸움 · 악명 +5)</button></div>`);
  const close = () => { hideModal(); writeSave(save); };
  document.getElementById('cbGive').onclick = () => { for (const k of held) delete save.bag[k]; close(); renderer.banner = { text: '밀수품을 빼앗겼다', t: 2.4, color: '#ffb0a0' }; };
  document.getElementById('cbBribe').onclick = () => { save.gold -= bribe; polGain({ infamy: 1 }); close(); sfx('coin', { vol: 0.5 }); renderer.banner = { text: '못 본 척해 준다', sub: '악명 +1', t: 2.4, color: '#f0c878' }; };
  document.getElementById('cbRun').onclick = () => { polGain({ infamy: 5 }); close(); world.skirmish = { id: 'capGuard', foes: capGuards(3, '성문 경비병') }; renderer.banner = { text: '검문을 뚫었다!', sub: '악명 +5 · 경비병이 쫓아온다', t: 2.6, color: '#ff7a5a' }; };
}
const CAP_LINES = {
  cap_noble1: ['"아버지는 재무대신 댁 연회에만 가라고 하세요. 시장은 냄새난다나요. 저는 시장이 더 좋은데."', '"요즘 밤마다 하수구 쪽에서 발소리가 들린대요. 쥐라기엔 너무 크고요."'],
  cap_noble2: ['"녹타리스? 굶주린 개들이지. 세금이 무거우면 덜 먹으면 될 일을."', '"남작 작위라… 공훈만 쌓으면 자네도 귀족 거리에 집을 얻을지 모르지. 물론 내 옆집은 사절이네."'],
  cap_maid: ['"세리장 나리 댁은 금고가 셋이에요. 열쇠는 늘 허리에 차고 다니시고요."', '"기사단장님은 새벽마다 혼자 성벽을 도세요. 누구를 기다리는 것처럼."'],
  cap_folk1: ['"왕성 술집 맥주가 반 잔으로 줄었소. 세금이 또 올랐다나."', '"처형대엔 가 보지 마시오. 볼 게 못 되오."'],
  cap_kid: ['"나 커서 기사단장 될 거야! …아니면 반란군. 반란군이 더 멋있대!"', '"감옥 마당 엘프 아저씨가 나한테 별 이야기 해 줬어."'],
  cap_folk2: ['"남쪽 항구 밀이 여기선 조금 싸요. 대신 금빛 비단은 여기서 금값이죠."', '"왕실 포도주를 섬으로 가져가면 곱절은 받는대요."'],
  cap_folk3: ['"짐 나르는 오크는 성문에서 두 번씩 뒤진다. 화약 같은 건 꿈도 꾸지 마라."'],
  cap_folk4: ['"내가 젊을 땐 처형이 한 해에 한 번이었네. 이젠 엿새에 한 번이지."', '"전령 피에르는 포고문을 읽기만 하지 쓰진 않아. 쓰는 건 재무대신이야."'],
  cap_folk5: ['"사면을 청할 수도 있대요. 돈이 있으면요. 이 나라에선 정의도 값이 있죠."'],
  cap_beggar: ['"한 푼만… 고맙소. 답례로 하나 알려 드리지. 저 구석 하수구 철창, 셋째 창살이 빠지오."', '"왕도 밑엔 또 하나의 도시가 있다오. 빛 대신 등불로 사는."'],
  cap_fruit: ['"사과 하나 들고 가요, 공짜야. 우리 손자가 성문 경비병이거든."', '"과일 값 올린 건 내가 아니라 세리장이야."'],
  cap_cloth: ['"세계수 숲 실로 짠 천이에요. 귀족 아가씨들이 줄을 서죠."'],
  cap_fish: ['"안개 부두 생선이 사흘이면 여기 오지. 마차가 털리지만 않으면."'],
  cap_prisonerYard: ['"나는 별을 읽은 죄로 갇혔소. 왕의 별이 지는 걸 봤다고 말했을 뿐인데."', '"간수장 그롬은 돈이면 다 되는 사람이오. 수배지에 이름이 오르면 그를 찾아가시오."'],
  cap_guard_prison: ['"면회는 간수장에게 말하시오."'], cap_guard_s1: ['"왕도에 온 것을 환영하오. 밀수품은 성문에서 빼앗소."'], cap_guard_s2: ['"수배지에 이름이 오른 자는 성 안에서 곧바로 잡아들인다."'],
  cap_guard_w: ['"서문 밖으로 가면 각인의 탑이오."'], cap_guard_e: ['"동문 밖은 원시림과 안개 부두로 가는 길이오."'],
};
function capitalTalk(id) {
  if (!isOpen(save, 'systems', 'politics')) { // 정치를 뺐다: 왕도 사람은 평범한 이야기만
    const POLW = /녹타리스|반란|하수구|수배|현상|처형|밀수|세리|세금|간수|감옥|죄수|별을 읽은|또 하나의 도시|작위|공훈|화약|금고|포도주|비단/; // 정치 · 교역 이야기는 뺀다
    const pool = id === 'cap_gate' ? ['"왕도 아우렐리온이오. 시장은 남동쪽이오."', '"서문 밖으로 가면 각인의 탑이오."'] : (CAP_LINES[id] || []).filter((l) => !POLW.test(l));
    const nm = world.objects.find((o) => o.id === id)?.label?.replace(/[와과] 이야기.*/, '').replace(/ · .*/, '') || '왕도 사람';
    showModal(`<h2>${esc(nm)}</h2><p>${pool.length ? pool[Math.floor(Math.random() * pool.length)] : '"좋은 하루요. 탑에 오른다니, 몸조심하시오."'}</p><div class="actions"><button data-close>고맙다</button></div>`);
    return true;
  }
  const P = polOf(), R = repOf(), done = () => { hideModal(); writeSave(save); };
  if (id === 'cap_gate') {
    const held = CONTRA.filter((k) => (save.bag[k] || 0) > 0);
    showModal(`<h2>성문 대장 로웰</h2><p>"왕도 아우렐리온이오. 규칙은 셋. 밀수품은 성문에서 빼앗고, 수배지에 오른 자는 잡아들이며, 왕의 사람에게 칼을 뽑으면 목이 처형대에 오르오."</p>
      <ul><li>북서쪽: 귀족 거리, 고위 관계자들의 저택</li><li>북동쪽: 감옥, 간수장 그롬 (벌금)</li><li>남서쪽: 처형장, 전령 피에르 (포고문)</li><li>남동쪽: 시장, 교역소 · 빵집 · 갑옷 장인</li></ul>
      <p class="muted">${bounty(save) ? `현상금: ◆ ${bounty(save)} · 성 안에 들어가면 경비대가 달려든다` : '수배 중이 아니다'}${held.length ? ' · 짐에 밀수품이 있다' : ''}</p><div class="actions"><button data-close>알겠다</button></div>`);
    return;
  }
  if (id === 'cap_jailer') {
    const fineEach = 25, fine = R.infamy * fineEach, canRaid = P.faction === 'noctaris' && P.rank >= 2, raidCool = Date.now() - (save.capital?.raidT || 0) < 30 * 60e3;
    showModal(`<h2>간수장 그롬</h2><p>"갇힌 놈은 지금 ${3 + Math.floor((Date.now() / 36e5) % 4)}명. 반란군 둘, 밀수꾼 하나… 면회? 그런 건 없소. 벌금이라면 받지."</p>
      <p class="muted">악명 ${R.infamy}${bounty(save) ? ` · 현상금 ◆ ${bounty(save)}` : ''} · 악명 1마다 벌금 ◆ ${fineEach}</p>${portGoldRow()}
      <div class="actions">${R.infamy ? `<button id="jFine" ${save.gold >= fine ? '' : 'disabled'}>벌금을 내고 악명을 지운다 (◆ ${fine})</button><button id="jHalf" ${save.gold >= Math.ceil(fine / 2) ? '' : 'disabled'}>절반만 낸다 (◆ ${Math.ceil(fine / 2)} · 악명 절반)</button>` : ''}
      ${canRaid ? `<button id="jRaid" ${raidCool ? 'disabled' : ''}>감옥을 습격한다 (경비 다섯 · 투쟁 +35)${raidCool ? ': 아직 경비가 삼엄하다' : ''}</button>` : ''}<button data-close class="ghost">됐다</button></div>`);
    document.getElementById('jFine')?.addEventListener('click', () => { save.gold -= fine; R.infamy = 0; done(); sfx('coin', { vol: 0.5 }); renderer.banner = { text: '벌금을 냈다', sub: '악명이 지워졌다 · 수배지에서 이름이 내려갔다', t: 3, color: '#9fe8b0' }; });
    document.getElementById('jHalf')?.addEventListener('click', () => { save.gold -= Math.ceil(fine / 2); R.infamy = Math.floor(R.infamy / 2); done(); sfx('coin', { vol: 0.5 }); renderer.banner = { text: '벌금 절반을 냈다', sub: `악명 ${R.infamy}`, t: 3, color: '#f0c878' }; });
    document.getElementById('jRaid')?.addEventListener('click', () => { done(); world.skirmish = { id: 'capRaid', foes: capGuards(5, '감옥 경비병', { x: 350 * TILE, y: 236 * TILE }) }; renderer.banner = { text: '감옥 습격!', sub: '경비병 다섯을 쓰러뜨려라', t: 3, color: '#c8a0ff' }; });
    return;
  }
  if (id === 'cap_herald' || id === 'cap_exec' || id === 'cap_prisoner') {
    const wanted = Object.keys(OFFICIALS).filter((k) => OFFICIALS[k].side === 'noctaris' && officialNow(save, k)).map((k) => { const O = OFFICIALS[k], n = officialNow(save, k); return `<li>${esc(O.title)} ${esc(n.name)}: 현상금 ◆ ${O.lv * 40}</li>`; }).join('');
    const ex = capExec.active ? `<h4>오늘의 처형</h4><p>"죄수 <b>${esc(capExec.name)}</b>, 왕국에 맞선 죄로 형을 집행한다!" <small class="muted">(${Math.max(1, Math.ceil((capExec.end - Date.now()) / 60e3))}분 뒤)</small></p>` : `<p class="muted">지금은 처형이 없다. 다음 처형까지 약 ${Math.max(1, Math.ceil((capExec.next - Date.now()) / 60e3))}분.</p>`;
    showModal(`<h2>전령 피에르 · 포고문</h2><p>"에드릭 국왕 폐하의 이름으로 알린다!"</p><h4>현상 수배</h4><ul>${wanted || '<li>지금은 수배된 녹타리스 간부가 없다</li>'}${bounty(save) ? `<li><b>${esc(heroName())}</b>: 현상금 ◆ ${bounty(save)}</li>` : ''}</ul>${ex}
      <div class="actions">${capExec.active ? `<button id="eWatch">지켜본다</button><button id="ePlea" ${save.gold >= 300 ? '' : 'disabled'}>사면을 청한다 (◆ 300)</button><button id="eFree" class="ghost">죄수를 빼낸다 (경비 넷과 싸움)</button>` : ''}<button data-close class="ghost">돌아선다</button></div>`);
    document.getElementById('eWatch')?.addEventListener('click', () => { capExec.active = false; capExec.next = Date.now() + 6 * 60e3; capStageSync(); if (P.faction === 'aurelion') polGain({ merit: 2 }); addChronicle(`왕도 처형대에서 ${capExec.name}이(가) 처형됐다`); done(); renderer.banner = { text: '형이 집행됐다', sub: P.faction === 'aurelion' ? '공훈 +2' : '군중이 흩어진다', t: 2.8, color: '#a8b0c0' }; });
    document.getElementById('ePlea')?.addEventListener('click', () => { save.gold -= 300; capExec.active = false; capExec.next = Date.now() + 6 * 60e3; capStageSync(); polGain({ fame: 5 }); addChronicle(`${heroName()}이(가) 돈을 내고 ${capExec.name}의 사면을 받아 냈다`); done(); sfx('coin', { vol: 0.5 }); renderer.banner = { text: `${capExec.name}이(가) 사면됐다`, sub: '명성 +5', t: 3, color: '#9fe8b0' }; });
    document.getElementById('eFree')?.addEventListener('click', () => { done(); const C = capMap(); const foes = capGuards(4, '처형장 경비병', { x: C.stage.x, y: C.stage.sortY + 40 }); foes.forEach((e) => (e.capRescue = true)); world.skirmish = { id: 'capRescue', foes }; renderer.banner = { text: '죄수를 빼내라!', sub: '처형장 경비병 넷', t: 3, color: '#c8a0ff' }; });
    return;
  }
  const lines = CAP_LINES[id];
  const lbl = world.objects.find((o) => o.id === id)?.label?.replace(/[와과] 이야기.*/, '') || '왕도 사람';
  showModal(`<h2>${esc(lbl)}</h2><p>${lines ? lines[Math.floor(Math.random() * lines.length)] : '"…"'}</p><div class="actions"><button data-close>고맙다</button></div>`);
}
function chronicleTalk() {
  const C = save.chronicle || [];
  const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const offs = Object.keys(OFFICIALS).map((id) => { const n = officialNow(save, id), O = OFFICIALS[id]; return `<li>${esc(O.title)}: ${n ? `${esc(n.name)}${n.gen > 1 ? ` (${n.gen}대째)` : ''}` : '<b>공석</b>'}</li>`; }).join('');
  showModal(`<h2>연대기 비석</h2><p class="muted">섬의 역사 (서버에 이어지면 친구들의 일도)</p>
    <h4>지금 자리에 있는 사람</h4><ul>${offs}</ul><h4>최근 일</h4>${C.length ? `<ul>${C.slice(0, 20).map((e) => `<li><small class="muted">${fmt(e.t)}</small> ${esc(e.text)}</li>`).join('')}</ul>` : '<p class="muted">아직 새겨진 일이 없다.</p>'}
    <div class="actions"><button data-close>돌아선다</button></div>`);
}
function arcTalk(id) {
  if ((id === 'cap_guild' || id === 'cap_merc') && MERCS_OFF) { renderer.banner = { text: '지금은 닫혀 있다', t: 2, color: '#b8a888' }; return true; }
  if (id === 'cap_guild' || id === 'cap_merc') { const gctx = { save, showModal, hideModal, writeSave, banner: (b) => (renderer.banner = b), sfx, overlay, today }; (id === 'cap_guild' ? showGuild : showMercs)(gctx); return true; } // 길드 회관 · 용병소 (정치 잠금과 상관없이)
  if (id.startsWith('cap_')) { capitalTalk(id); return true; }
  if (id === 'pol_recruiter') { if (!lockedMsg('systems', 'politics')) recruiterTalk(); return true; }
  if (id === 'chronicle') { chronicleTalk(); return true; }
  if (id.startsWith('official_')) { if (!lockedMsg('systems', 'politics')) officialTalk(id.slice(9)); return true; }
  if (id.startsWith('sanct_')) { sanctTalk(id); return true; }
  if (id === 'nokt_broker') { if (!lockedMsg('systems', 'politics')) brokerJoin(); return true; }
  return islandTalk(id);
}

let autosaveT = 0;
// 바깥 세계: 지역마다 곡이 바뀐다 (마을 · 들판 / 숲 / 늪 / 폐허 / 묘지 / 설원 · 바위산 / 화산 / 황야 · 협곡)
const REGION_MUSIC = { plains: 'plaza', meadow: 'plaza', lake: 'plaza', mistcoast: 'plaza', forest: 'forest', jungle: 'forest', swamp: 'swamp', ruins: 'labyrinth', graveyard: 'grave', snow: 'frost', mountains: 'frost', volcano: 'rift', wasteland: 'desert', canyon: 'desert', tower: 'title' };
function regionMusic() {
  if (world?.zone?.id !== 'world' || world.regionCur == null || world.regionCur === regionMusic.last) return;
  regionMusic.last = world.regionCur;
  startMusic(REGION_MUSIC[BIOME_LIST[world.regionCur]?.id] || 'plaza');
}
// 오류 알림: 조용히 삼키지 않고 오른쪽 아래에 작게 알린다 (같은 오류는 한 번만 · 콘솔에 자세히)
const seenErr = new Set();
function reportError(err) {
  const key = String(err?.message || err).slice(0, 120);
  if (seenErr.has(key)) return;
  if (/fetch|network|load failed|websocket/i.test(key)) { console.warn(err); return; } // 인터넷이 잠깐 끊긴 것은 알리지 않는다
  seenErr.add(key); console.error(err);
  let el = document.getElementById('errToast');
  if (!el) { el = document.createElement('div'); el.id = 'errToast'; document.body.appendChild(el); el.onclick = () => { el.hidden = true; }; }
  el.hidden = false; el.textContent = `오류 (게임은 계속된다): ${key} · 눌러서 닫기`;
  clearTimeout(reportError.t); reportError.t = setTimeout(() => { el.hidden = true; }, 12000);
}
addEventListener('error', (e) => reportError(e.error || e.message));
addEventListener('unhandledrejection', (e) => reportError(e.reason));
// 그림 보간: 세계는 1초에 60번 움직이지만 120 · 144Hz 화면은 그보다 자주 그린다 → 지난 틱과 이번 틱 사이 위치로 그려 덜컥이지 않게
// 바깥 세계는 몬스터가 수백이라 배열을 새로 만들지 않고 차례로 훑는다
const eachLerp = (w, f) => { f(w.player); for (const e of w.enemies) f(e); for (const q of w.projs || []) f(q); };
function snapPrev(w) { eachLerp(w, (e) => { if (e) { e._px = e.x; e._py = e.y; } }); }
function lerpIn(w, a) {
  if (a >= 0.999) return null;
  const done = [];
  eachLerp(w, (e) => {
    if (!e || e._px == null) return;
    const dx = e.x - e._px, dy = e.y - e._py;
    if (dx === 0 && dy === 0) return; // 서 있는 것(화면 밖에서 멈춘 몬스터)은 그대로
    if (dx * dx + dy * dy > 48 * 48) return; // 순간이동 · 문 지나기는 보간하지 않는다
    done.push([e, e.x, e.y]); e.x = e._px + dx * a; e.y = e._py + dy * a;
  });
  return done;
}
function lerpOut(list) { for (const [e, x, y] of list) { e.x = x; e.y = y; } }
// 저장이 안 될 때는 반드시 알린다: 브라우저가 저장을 거부(시크릿 창 · 저장 공간 꽉 참) · 다른 창에서 게임 중
function saveWarn(text) {
  let el = document.getElementById('saveWarn');
  if (!el) { el = document.createElement('div'); el.id = 'saveWarn'; document.body.appendChild(el); }
  el.hidden = !text; if (text) el.innerHTML = text;
}
onLocalSave((err) => {
  if (err && cloud.mode === 'local') saveWarn(`<b>저장되지 않는다.</b> 브라우저가 막았다 (${esc(err)}). 크롬 · 사파리로 열거나 설정에서 로그인하면 서버에 저장된다.`);
  else if (err) saveWarn(`<b>이 기기에는 저장되지 않는다</b> (${esc(err)}) · 서버 저장은 계속된다`);
  else if (!isStale()) saveWarn('');
});
// 앱 안 브라우저(카카오톡 · 네이버 · 인스타그램 · 페이스북 · 라인): 창을 닫으면 저장이 지워지는 일이 많다
const IN_APP = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|; wv\)/i.test(navigator.userAgent || '');
let padNow = null;
function padTick() { // 게임패드: 창이 떠 있으면 버튼 고르기, 아니면 싸움 입력 (readInput)
  const st = padNow = padState(); if (!st) return;
  if (!titleEl.hidden) { padMenu(st, titleEl); return; }
  if (!world || gameEl.hidden) return;
  if (st.pressed(9)) { escAction(); return; } // Start: 일시정지 · 창 닫기
  if (!panelEl.hidden) { padMenu(st, panelEl, () => closePanel()); return; }
  if (modal) { padMenu(st, overlay, () => modal?.()); return; }
  if (st.pressed(8) && world.state === 'play' && !world.practice) openPanel('char'); // Back: 캐릭터
}
// 레벨업으로 받은 내 클래스 스킬 각인을 알린다 (받은 뒤 처음 보이는 화면에서 한 번)
function announceClassEng() {
  const L = save.newEng.filter((id) => ENGRAVINGS[id]); save.newEng = [];
  for (const id of L) { const sk = SKILLS[ENGRAVING_SKILLS[id]]; renderer.note(`각인 획득: ${ENGRAVINGS[id].name}${sk ? ` · 스킬 「${sk.name}」` : ''}`, '#e9b85c'); }
  if (L.length) writeSave(save);
}
// 1초에 120 · 144 · 240번 바뀌는 모니터: 바뀔 때마다 다 그리면 일이 두 배 · 네 배가 되어 오히려 끊긴다 → 60~90번만 고르게 그린다 (세계는 1초에 60번 움직이고 사이는 보간한다 · 2026-12-25 사용자: 렉)
const pace = { last: 0, L: [], every: 1, n: 0 };
function paced(ts) {
  const d = ts - pace.last; pace.last = ts;
  if (d > 1 && d < 60) pace.L.push(d);
  if (pace.L.length >= 60) { const q = pace.L.sort((a, b) => a - b)[12]; pace.L = []; pace.every = Math.max(1, Math.floor(17.2 / q)); } // 가장 짧은 쪽의 간격 = 모니터의 박자
  if (++pace.n < pace.every) return false;
  pace.n = 0; return true;
}
function frame(ts) {
  if (paced(ts)) try { padTick(); tick(ts); updateVoyBar(); const pnow = performance.now(); politicsTick(Math.min(0.1, (pnow - (frame.pt || pnow)) / 1000)); frame.pt = pnow; } catch (err) { reportError(err); } // 한 번의 오류로 게임이 멈추지 않게 (대신 알린다)
  requestAnimationFrame(frame);
}
// 내 종족 성지가 잠긴 지역 안에 있고 성지는 열렸으면 그 성지 (마을 포탈로 오간다)
function mySanctumGate() {
  if (!save.gated || world?.zone?.id !== 'world' || !isOpen(save, 'systems', 'sanctum')) return null;
  const o = world.objects.find((q) => q.kind === 'sanctum' && q.race === save.race);
  const r = o && world.map.regions?.[Math.floor(o.y / TILE) * world.tw + Math.floor(o.x / TILE)];
  return o && world.locks?.regions.has(r) ? o : null;
}
// 해방: 세계에 잠금을 넘기고, 탑에서 새로 연 것이 있으면 바깥에서 알려 준다 (data/unlocks.js)
function unlockTick() {
  const key = save.gated ? towerBest(save) : -1;
  if (world.locksKey !== key) {
    world.locksKey = key; world.locks = makeLocks(save, BIOME_LIST); renderer.sealDirty = true;
    const sc = mySanctumGate(); if (sc) world.locks.keep = [{ x: sc.x, y: sc.y, r: 24 * TILE }]; // 내 종족 성지 둘레는 성지가 열리면 함께 연다
    const sOpen = isOpen(save, 'systems', 'sanctum');
    for (const o of world.objects) if (o.kind === 'waypoint' && o.home) { o.sealed = !sOpen; if (sOpen && !o.active) { o.active = true; o.label = '이동 포탈 · 다른 포탈로 가기'; } else if (!sOpen) { o.active = false; o.label = '잠든 포탈 · 성지가 열리면 깨어난다'; } } // 2026-12-13: 성지가 닫혀 있으면 곁 포탈도 잠든다 (예전에 깨운 것도) // 내 성지 곁 포탈은 성지가 열려야 깨어난다
  }
  if (!save.gated || world.climb || world.zone?.id !== 'world' || world.state !== 'play' || modal || paused) return;
  const seen = save.unlockSeen ?? 0, best = towerBest(save);
  if (best <= seen) return;
  const list = openedBetween(seen, best);
  save.unlockSeen = best; writeSave(save);
  if (!list.length) return;
  const name = (kind, id) => kind === 'regions' ? BIOME_LIST.find((b) => b.id === id)?.name : kind === 'entrances' ? ENTRANCES[id]?.name || (id === 'palace' ? '용궁' : id) : SYSTEM_NAME[id];
  const rows = list.map((u) => `<li><b>${u.f}층</b>: ${['regions', 'entrances', 'systems'].flatMap((k) => (u[k] || []).map((id) => esc(name(k, id) || id))).join(' · ')}</li>`).join('');
  sfx('levelup', { vol: 0.7 });
  showModal(`<h2>탑의 빛이 섬으로 퍼진다</h2><p>탑을 올라 새로 열렸다. 지도(M)에서 밝아진 곳으로 가 보자.</p><ul class="unlock-list">${rows}</ul><div class="actions"><button data-close>확인</button></div>`);
}
function tick(ts) {
  const dt = Math.min(0.1, (ts - last) / 1000 || 0);
  last = ts;
  if (world && !gameEl.hidden) {
    world.npcAttack = getNpcAttack(); world.econ = econOf(save); world.infamy = save.rep?.infamy || 0;
    if (save.newEng?.length && world.state === 'play') announceClassEng();
    unlockTick();
    if (renderer.hitstop > 0) renderer.hitstop -= dt;
    else if ((!paused || coRun) && world.state === 'play') { // 파티 탑: 창을 열어도 세계는 돈다 (동료가 기다리지 않게)
      acc += dt;
      if (!paused) readInput();
      while (acc >= DT) {
        snapPrev(world);
        if (!paused && (input.s1 || input.s2 || input.s3 || input.s4)) skillPresses++; // 첫 각인 안내: 스킬 키를 눌러 봤나 (자원이 모자라도)
        world.step(paused ? IDLE_INPUT : input);
        input.dash = false; input.interact = false; input.skill = false; input.s1 = false; input.s2 = false; input.s3 = false; input.s4 = false; input.wskill = false;
        acc -= DT;
        if (world.signals.length) { handleSignals(); break; }
      }
    }
    if (!paused && world.state === 'play' && !world.practice) { autosaveT += dt; if (autosaveT > 45) { autosaveT = 0; writeSave(save); } } // 시간 · 생활 기록을 가끔 저장
    if (world.practice && (frame.dpsT = (frame.dpsT || 0) + dt) > 0.4) { // 연습: 최근 5초 동안 준 피해
      frame.dpsT = 0;
      const el = document.getElementById('practiceDps'), log = world.dmgLog || [];
      while (log.length && world.t - log[0][0] > 5) log.shift();
      const sum = log.reduce((a, [, v]) => a + v, 0), span = log.length ? Math.max(1, world.t - log[0][0]) : 1;
      if (el) el.textContent = `최근 5초 피해 ${Math.round(sum)} · 초당 ${Math.round(sum / span)}`;
      // 다 잡으면 2초 뒤 같은 상대를 다시 부른다
      const set = ARENA_SETS[practice.arena];
      if (practice.refill && set?.list.length && world.enemies.every((e) => e.dead)) { frame.refillT = (frame.refillT || 0) + 0.4; if (frame.refillT >= 2) { frame.refillT = 0; spawnArena(practice.arena); } }
      else frame.refillT = 0;
    }
    tutorial.tick();
    guidebook.tick(1 / 60, paused || !overlay.hidden || !save?.tutorial?.done || !!firstEngState.phase || world?.state !== 'play');
    journeyTick(dt);
    onlineTick(dt);
    if (world.state === 'fell') endRun('fall');
    if (world.state === 'dead' || world.state === 'done') {
      endTimer += dt;
      if (endTimer > (world.state === 'dead' ? 1.4 : 0.3)) endRun(world.state === 'dead' ? 'dead' : 'clear');
    }
    regionMusic();
    { const p = world.player, boss = world.enemies.some((e) => !e.dead && e.def?.boss && (e.state === 'chase' || e.alert > 0) && Math.hypot(e.x - p.x, e.y - p.y) < 420);
      setMusicMood(boss ? 'boss' : world.night && world.map?.outdoor ? 'night' : null); }
    renderer.consume(world);
    renderer.walletGold = save?.gold | 0;
    const lerped = (!paused || coRun) && world.state === 'play' ? lerpIn(world, Math.min(1, acc / DT)) : null;
    try { renderer.draw(world, paused ? 0 : dt); } finally { if (lerped) lerpOut(lerped); }
  }
}

if (DEBUG) window.__game = { get world() { return world; }, get paused() { return paused; }, get coRun() { return coRun; }, get modal() { return !!modal; }, renderer, hub, dbg: { climb: climbUi, spawnHappening: () => spawnHappening(), enterIsland: (id) => enterIsland(id), save: () => save, talk: (id) => sanctTalk(id), talkId: (id) => arcTalk(id) || portTalk(id), capExec } }; // 디버그용

// ───── 체험실(lab.html?lab): 저장은 따로, 서버는 쓰지 않는다. 캐릭터를 꾸미고 장면(스승 · 보스 · 층 · 지역 · 몬스터)을 바로 연다 ─────
if (LAB) window.__lab = {
  get save() { return save; },
  sanct(race, tab) { showSanctum(race, tab); }, // 성지 창 (체험실 확인용)
  // 종족 · 레벨 · 무기 · 각인 칸을 정해 새 캐릭터로 마을에 선다
  build(cfg) {
    const race = cfg.race, cs = RACE_CLASSES(race), c0 = CLASSES[cs[0]];
    save = newSave(race); save.cls = cs[0]; save.style = c0.style; save.journeySkills = 1; save.gated = 0; save.gold = 99999;
    save.level = cfg.level; save.points = 0; save.alloc = {};
    const keys = ['str', 'mag', 'agi', 'vit', 'sen', 'spi'], pts = pointsAt(cfg.level);
    for (const k of keys) save.alloc[k] = Math.floor(pts / keys.length);
    save.items = [...new Set(['rustySword', 'bareHands', ...cs.map((id) => CLASSES[id].weapons[0]), cfg.weapon].filter(Boolean))];
    save.gear = { weapon: cfg.weapon || c0.weapons[0], ...(cfg.off ? { off: cfg.off } : c0.off ? { off: c0.off } : {}) };
    if (!save.items.includes(save.gear.off) && save.gear.off) save.items.push(save.gear.off);
    { // 체험실: 모든 무기 · 보조무기를 가방에 (작업대 무기는 갈래마다 하나씩 철로 · 없으면 첫 재료)
      for (const [id, it] of Object.entries(ITEMS)) if ((it.slot === 'weapon' || it.slot === 'off') && !/^cw\d/.test(id) && !save.items.includes(id)) save.items.push(id);
      save.crafted = {}; let n = 0;
      for (const [type, T] of Object.entries(WTYPES)) { const mat = T.mats.includes('iron') ? 'iron' : T.mats[0], id = `cw${++n}`; save.crafted[id] = { type, mat, parts: [] }; ITEMS[id] = craftItem(save.crafted[id]); save.items.push(id); }
      save.craftSeq = n;
    }
    save.owned = {}; for (const id of Object.keys(ENGRAVINGS)) save.owned[id] = 5;
    if (cfg.hidden) for (const h of HIDDEN) grantHidden(save, h.id);
    save.slots = {}; for (const [sl, id] of Object.entries(cfg.slots || {})) if (id && ENGRAVINGS[id]) save.slots[sl] = id;
    { const lv = Math.max(1, Math.min(5, +cfg.coreLv || 1)); save.coreLv = {}; save.coreBag = {}; for (const id of Object.keys(save.owned)) { save.coreLv[id] = 1; save.coreBag[id] = [0, 1, 0, 0, 0, 0]; } for (const id of Object.values(save.slots)) { save.coreLv[id] = lv; save.coreBag[id] = [0, 3, 1, 1, 1, 0]; save.coreBag[id][lv] += 1; } } // 핵 단계 (끼운 핵) · 작업대에서 합쳐 볼 여분
    save.owTutorial = 1; save.lifeIntro = 1;
    writeSave(save); titleEl.hidden = true; closePanel?.(); enterWorld(null, false);
  },
  bench() { if (!save) return; openPanel('dragonFuse', true); }, // 체험실: 핵 합치기 (용의 둥지)
  panel(tab) { if (!save) return; openPanel(tab, true); }, // 체험실: 아무 창이나
  house(id) { if (!save || !HOUSES[id]) return; enterHouse(id, { x: world.player.x, y: world.player.y }); }, // 마을 집 안 (내 집 · 대장간 · 제단 …)
  dream(race) { startAs(race); }, // 새 게임: 꿈 → 내 집 → 촌장 (처음 시작하는 사람이 보는 그대로)
  trial(fam) { if (!save) return; climbUi.startTrial(fam); },
  tower(f) { // f층 앞에 바로 선다
    if (!save) return;
    save.run = newRun({ startF: 1, seed: (Math.random() * 1e9) >>> 0, oath: (save.climb || {}).oath });
    save.run.f = f - 1; climbUi.enterFloor('fight');
  },
  fall() { if (world?.voidZone) { const p = world.player; p.skyFall = { t: 0, dur: 1.1, x: p.x, y: p.y, spin: p.dir || 1 }; } }, // 하늘 층에서 떨어지기 (추락 장면 확인)
  zone(id) { if (!save) return; enterZone(id); },
  // 용병과 함께 f층 (길드 레벨 4 · 오늘의 용병소에서 포지션이 다른 n명 · 체험실이라 내 레벨에 핵 셋을 쥐여 준다)
  mercTower(f, n) {
    if (!save) return;
    const R = mercRoster(save.seed || 1, 1, 4, save.level || 1), pick = [];
    for (const role of ['tank', 'support', 'ranged', 'melee']) { const used = new Set(pick.map((x) => x.id)); const m = R.find((x) => x.role === role && !used.has(x.id)) || R.find((x) => !used.has(x.id)); if (m) pick.push({ ...m, role, weapon: m.role === role ? m.weapon : MERC_ROLES[role].weapons[0], off: MERC_ROLES[role].off || null }); }
    save.guild = { lv: 4, merit: 999, members: pick.map(({ price, hired, ...m }) => ({ ...m, lv: save.level, xp: 0, cores: pickMercCores(m.role, m.race, 3, Math.random) })), party: pick.slice(0, n).map((m) => m.id) };
    save.run = newRun({ startF: 1, seed: (Math.random() * 1e9) >>> 0, oath: (save.climb || {}).oath });
    save.run.mercs = guildParty(save); save.run.f = f - 1; climbUi.enterFloor('fight');
  },
  guild(id) { if (!save) return; const gctx = { save, showModal, hideModal, writeSave, banner: (b) => (renderer.banner = b), sfx, overlay, today }; if (!Array.isArray(save.guild?.members)) save.guild = { lv: 2, merit: 40, members: [], party: [] }; (id === 'cap_guild' ? showGuild : showMercs)(gctx); },
  dungeon(id) { if (!save) return; const en = overworldBase().objects.find((o) => o.kind === 'entrance' && o.id === id); curInterior = { id, x: en?.x || 0, y: en?.y || 0 }; enterInterior(id); }, // 탑 밖 던전 (data/dungeons.js)
  practice() { if (!save) return; practice.useSave = true; enterPractice(); },
  home() { if (!save) return; enterWorld(null, false); },
  // 창 바로 열기 (UI 검토용): panel('altar', true) · quest() · settings() · pause()
  panel(tab, station = true) { if (world) openPanel(tab, station); },
  quest() { if (world) showQuestLog(); },
  settings() { if (world) showSettings(hideModal); },
  pause() { if (world) showPause(); },
  close() { if (!panelEl.hidden) closePanel(); if (modal) modal(); },
  hidden(id) { if (!save) return false; const ok = grantHidden(save, id); writeSave(save); return ok; },
  spawn(id, n = 1) { // 지금 세계에 몬스터를 부른다
    if (!world) return;
    const p = world.player;
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, e = world.makeEnemy(id, p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70, { noAffix: true }); if (e) { e.state = 'chase'; world.enemies.push(e); } }
  },
};

// 로그인·저장 상태 표시
const chip = document.createElement('div');
chip.id = 'cloudChip';
document.body.appendChild(chip);
onCloud(() => {
  chip.className = 'st-' + cloud.state;
  chip.replaceChildren();
  if (cloud.avatar && cloud.id) { const img = document.createElement('img'); img.src = cloud.avatar; img.alt = ''; chip.appendChild(img); }
  const t = document.createElement('span');
  t.textContent = (cloud.id ? (cloud.name || '내 계정') + ' · ' : '') + cloudLabel();
  chip.appendChild(t);
  chip.dataset.at = Date.now();
});
// 게임 중에는 상태가 바뀐 뒤 4초만 보인다 (타이틀 · 문제가 있을 때는 늘). HUD · 여정과 겹치지 않게
setInterval(() => {
  const important = ['error', 'expired', 'stale', 'connecting'].includes(cloud.state);
  chip.hidden = !(important || !titleEl.hidden || Date.now() - (+chip.dataset.at || 0) < 4000);
}, 500);

// 컴퓨터로만 한다 (2026-12-12 사용자): 마우스가 없는 기기(휴대폰 · 태블릿)는 시작하지 않는다
const PC_ONLY = typeof matchMedia === 'function' && !matchMedia('(any-pointer: fine)').matches;
if (PC_ONLY) { const d = document.createElement('div'); d.id = 'pcOnly'; d.innerHTML = '<b>ARCHE</b><p>컴퓨터에서만 할 수 있어요</p>'; document.body.appendChild(d); }
if (!PC_ONLY) (async () => {
  const [, , , remote] = await Promise.all([loadAssets(), document.fonts?.load('11px Galmuri11').catch(() => {}), document.fonts?.load('bold 11px Galmuri11').catch(() => {}), initCloud()]);
  // 서버 저장과 브라우저 저장 중 더 최근 것을 사용. 브라우저 저장이 다른 계정의 진행이면 쓰지 않는다 (그 진행으로 이 계정을 덮지 않게)
  if (save?.acct && cloud.id && save.acct !== cloud.id) save = remote || null;
  else if (remote && (!save || (remote.updatedAt || 0) >= (save.updatedAt || 0))) save = remote;
  const startStamp = save?.updatedAt || 0; // 이 판이 어느 저장에서 시작했는지 (나중에 서버에 붙을 때 견준다)
  save = migrateSave(save);
  setSaveHook(cloudSave);
  if (save && remote !== save) cloudSave(save);
  setupSaveGuards(startStamp);
  hideBusy();
  if (LAB) { titleEl.hidden = true; gameEl.hidden = true; } else showTitle(); // 게임을 켜면 타이틀부터 (로그인은 원할 때만) — 체험실(lab.html)은 자기 화면에서 시작
  requestAnimationFrame(frame);
})();
