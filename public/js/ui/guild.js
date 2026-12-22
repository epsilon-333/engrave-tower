// 길드 회관(명부 · 용병 뽑기 · 계약 해지 · 등급 올리기) · 용병소 NPC도 같은 뽑기 화면 (왕도 · 2026-12-03 · data/guild.js · sim/mercs.js)
// ctx: { save, showModal, hideModal, writeSave, banner, sfx, overlay, today }
import { esc } from '../text.js';
import { GUILD, guildLv, ROLES, ROLE_LIST, mercRoster, mercXpNeed, raceName, mercPrice, addFame, fameTier, mercXpGain, mercLvCap, MERC_ROSTER_V, MERC_CORE_MAX, takenNames, fixRosterNames } from '../data/guild.js';
import { ENGRAVINGS } from '../data/engravings.js';
import { ENGRAVING_SKILLS, SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/items.js';
import { SUP_ENGS } from '../data/supporteng.js';
import { raceCoreIds } from '../save.js';
import { mercBuild } from '../sim/mercs.js';
import { rollCore, gainCore, coreName } from '../data/cores.js';
import { ALL_ZONES } from '../data/monsters.js';
import { RACE_ART } from '../data/art.js';
import { sprite, frames } from '../render/assets.js';
import { actOf, recLevel } from '../data/climb.js';

const SUP_IDS = SUP_ENGS.filter((e) => e[6]).map((e) => e[0]);
// 용병 핵 고르기 (체험실에서만 · 진짜 용병은 핵 없이 와서 내가 나눠 준다): 지원은 지원 각인 하나 이상 · 나머지는 그 종족 스킬의 핵
export function pickMercCores(role, race, n, rnd) {
  const pool = raceCoreIds(race).filter((id) => ENGRAVING_SKILLS[id]), out = [];
  if (role === 'support') { out.push(SUP_IDS[Math.floor(rnd() * SUP_IDS.length) % SUP_IDS.length]); if (n >= 3) { const b = SUP_IDS[Math.floor(rnd() * SUP_IDS.length) % SUP_IDS.length]; if (!out.includes(b)) out.push(b); } }
  let guard = 0;
  while (out.length < n && pool.length && guard++ < 40) { const id = pool[Math.floor(rnd() * pool.length) % pool.length]; if (!out.includes(id)) out.push(id); }
  return out;
}

const G = (s) => (s.guild && Array.isArray(s.guild.members) ? s.guild : null); // 용병 길드만 (온라인 길드 { id, name }는 netGuild)
export const mercById = (s, id) => G(s)?.members.find((m) => m.id === id);
// 이번 등반에 데려갈 용병 (명부의 「함께」 표시 · 길드 레벨만큼)
export const MERCS_OFF = true; // 2026-12-22 사용자: 동료 기능은 없앤다 (코드는 그대로 · false면 다시 열린다)
export function guildParty(s) {
  const g = G(s); if (!g || MERCS_OFF) return [];
  const n = guildLv(s).party;
  return (g.party || []).map((id) => mercById(s, id)).filter(Boolean).slice(0, n).map((m) => ({ ...m, hpFrac: 1, down: false }));
}
// 층을 깼다: 길드 명성(길드만 있으면 · 용병과 함께면 ×2) · 용병 경험 · 용병과 주인을 쓰러뜨리면 길드 상자. 돌려주는 것: 알릴 글 (없으면 null)
export function guildOnCleared(s, run, f, kind) {
  const g = G(s); if (!g) return null;
  const alive = (run?.mercs || []).filter((m) => !m.down), F = GUILD.fame;
  const fame = (kind === 'lord' ? F.lord : kind === 'guardian' ? F.guardian : F.floor) * fameTier(f) * (alive.length ? F.mercK : 1); // 난이도(층)를 따른다
  const msg = [], up = addFame(s, fame);
  if (alive.length) {
    const ups = [];
    for (const sm of alive) {
      const m = mercById(s, sm.id); if (!m) continue;
      const cap = mercLvCap(s.level);
      if (m.lv >= cap) { m.xp = Math.min(m.xp || 0, mercXpNeed(m.lv) - 1); continue; } // 내 레벨까지 (내가 오르면 다시 자란다)
      m.xp = (m.xp || 0) + mercXpGain(m.lv, recLevel(f), kind);
      while (m.xp >= mercXpNeed(m.lv) && m.lv < cap) { m.xp -= mercXpNeed(m.lv); m.lv++; ups.push(m.name); }
    }
    if (kind === 'lord') { // 길드 상자
      const gold = GUILD.chestGold(f); s.gold = (s.gold || 0) + gold;
      const zone = ALL_ZONES.find((z) => z.id === actOf(f).zone), mon = zone?.pool?.length ? zone.pool[Math.floor(Math.random() * zone.pool.length)] : null;
      const c = mon && Math.random() < GUILD.chestCoreRate ? rollCore(mon, 'boss', () => 0) : null;
      const r = c ? gainCore(s, c) : null;
      msg.push(`길드 상자 · 금화 ${gold}${r ? ` · ${coreName(c)}${r.isNew ? ' (새 각인)' : r.gold ? '' : ` ${r.lv}단계`}` : ''}`);
    }
    if (ups.length) msg.push(`용병 레벨 업: ${[...new Set(ups)].join(' · ')}`);
  }
  if (up) msg.push(up);
  return msg.length ? msg.join(' · ') : null;
}
// 탑 밖 활동의 명성 (던전 정복 · 성지 일일 의뢰): lv = 그 일의 레벨 (없으면 내 레벨) · 알릴 글 (없으면 null)
export const guildActivity = (s, kind, lv) => addFame(s, (GUILD.fame[kind] || 0) * fameTier(lv ?? s.level));

const coreChip = (id) => { const e = ENGRAVINGS[id], sk = SKILLS[ENGRAVING_SKILLS[id]]; return e ? `<span class="tag" style="--c:#c8b8ff">${esc(e.name)}${sk ? ` · ${esc(sk.name)}` : ''}</span>` : ''; };
function mercCard(m, s, btns) {
  const R = ROLES[m.role], b = mercBuild(m), d = b.derived, it = ITEMS[m.weapon];
  return `<div class="card merc-card" style="--g:${R.color}"><div class="c-head"><canvas class="mport" width="32" height="32" data-race="${m.race}"></canvas><b>${esc(m.name)}</b><span class="grade" style="--g:${R.color}" data-tip="${esc(R.desc)}">${R.name}</span></div>
    <div class="c-meta">${raceName(m.race)} · Lv ${m.lv}${m.xp != null && s.guild?.members.includes(m) ? ` <small class="muted">(경험 ${m.xp || 0}/${mercXpNeed(m.lv)} 층)</small>` : ''} · 체력 ${Math.round(d.maxHp)} · 공격 ${Math.round(Math.max(d.physAtk, d.magAtk, d.dexAtk || 0))}</div>
    <div class="c-meta">무기 ${esc(it?.name || '맨손')}${m.off && ITEMS[m.off] ? ` · 보조무기 ${esc(ITEMS[m.off].name)}` : ''}${m.armor && ITEMS[m.armor] ? ` · 방어구 ${esc(ITEMS[m.armor].name)}` : ''}</div>
    <div class="c-meta">핵 ${(m.cores || []).map(coreChip).join(' ') || '<span class="muted">없음</span>'}</div>
    <div class="c-act">${btns}</div></div>`;
}

const fameBar = (cur, need) => `<span style="display:inline-block;width:120px;height:6px;background:#2a2630;vertical-align:middle;margin:0 6px"><span style="display:block;height:100%;width:${Math.min(100, (cur / need) * 100)}%;background:#ffd76a"></span></span>`;
const TABS = (on) => `<div class="actions" style="justify-content:flex-start">${[['list', '명부'], ['hire', '용병 뽑기']].map(([k, n]) => `<button class="sm ${on === k ? '' : 'ghost'}" data-gtab="${k}">${n}</button>`).join(' ')}</div>`;
// 용병 그림 (종족 서기 첫 장 · 빈 칸을 잘라 칸에 맞춘다)
function paintPorts(ctx) {
  for (const cv of ctx.overlay.querySelectorAll('canvas.mport')) {
    const art = RACE_ART[cv.dataset.race] || RACE_ART.knight, f = frames(art.base, 'idle')[0], img = f && sprite(f, art.tint || ''); if (!img) continue;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 32, 32);
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const tg = t.getContext('2d'); tg.drawImage(img, 0, 0);
    const px = tg.getImageData(0, 0, t.width, t.height).data; let x0 = t.width, y0 = t.height, x1 = -1, y1 = -1;
    for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (px[(y * t.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) continue; const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.max(1, Math.floor(Math.min(30 / bw, 30 / bh)));
    g.drawImage(img, x0, y0, bw, bh, Math.round((32 - bw * k) / 2), 31 - bh * k, bw * k, bh * k);
  }
  ctx.overlay.querySelector('.modal')?.classList.add('wide');
}
function bindTabs(ctx) { paintPorts(ctx); ctx.overlay.querySelectorAll('[data-gtab]').forEach((b) => (b.onclick = () => (b.dataset.gtab === 'hire' ? showMercs : showGuild)(ctx))); }

export function showGuild(ctx) {
  const { save: s } = ctx, g = G(s);
  if (!g) {
    ctx.showModal(`<h2>길드 회관</h2><p>"혼자서는 탑의 위층을 넘기 어렵지. 길드를 세우면 용병을 뽑아 함께 오를 수 있다네."</p>
      <p>1등급: 용병 1명과 함께 오른다 · 명부 3명<span class="help" data-tip="용병은 처음엔 약하고 핵이 없다. 핵을 나눠 주고 함께 오르며 키운다. 탑 · 던전 · 성지 의뢰로 명성이 쌓이면 등급을 올린다(최대 4등급). 함께 오르면 적이 많아지고 세진다.">?</span></p>
      <div class="actions"><button id="gFound" ${s.gold >= GUILD.foundCost ? '' : 'disabled'}>길드를 세운다 (◆ ${GUILD.foundCost})</button><button data-close class="ghost">돌아간다</button></div>`);
    document.getElementById('gFound')?.addEventListener('click', () => { if (s.gold < GUILD.foundCost) return; s.gold -= GUILD.foundCost; s.guild = { lv: 1, merit: 0, members: [], party: [] }; ctx.writeSave(s); ctx.sfx('levelup', { vol: 0.6 }); ctx.banner({ text: '길드를 세웠다', sub: '「용병 뽑기」에서 용병과 계약하자', t: 3, color: '#ffd76a' }); showMercs(ctx); });
    return;
  }
  const L = guildLv(s), next = GUILD.levels[L.lv], party = new Set(g.party || []), fame = g.merit || 0;
  const rows = g.members.map((m) => mercCard(m, s, `<button class="sm ${party.has(m.id) ? 'on' : ''}" data-gparty="${m.id}">${party.has(m.id) ? '함께 오른다 ✓' : '함께 오르기'}</button><button class="sm ghost" data-ggift="${m.id}">선물</button><button class="sm ghost" data-gfire="${m.id}">계약 해지</button>`)).join('');
  const canUp = !!next && fame >= next.merit && s.gold >= next.gold;
  ctx.showModal(`<h2>길드 회관 <small>길드 ${L.lv}등급</small></h2>${TABS('list')}
    <p class="muted">함께 오르는 용병 ${party.size} / ${L.party} · 명부 ${g.members.length} / ${L.roster} · 보유 ◆ ${s.gold}</p>
    ${next ? `<p>명성 ${fame} ${fameBar(fame, next.merit)} ${next.merit} — ${fame >= next.merit ? `<b class="ok">${next.lv}등급으로 올릴 수 있다</b>` : '명성을 더 쌓자'}<span class="help" data-tip="${next.lv}등급: 함께 ${next.party}명 · 명부 ${next.roster}명. 탑 층 · 수호자 · 주인 · 던전 정복 · 성지 의뢰로 쌓인다.">?</span> <button class="sm" id="gUp" ${canUp ? '' : 'disabled'}>등급 올리기 (◆ ${next.gold})</button></p>` : `<p class="muted">명성 ${fame} · 길드 등급이 가장 높다</p>`}
    <div class="cards">${rows || '<p class="muted">아직 용병이 없다. 「용병 뽑기」에서 계약하자.</p>'}</div>
    <div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  bindTabs(ctx);
  const $$ = (q) => ctx.overlay.querySelectorAll(q);
  document.getElementById('gUp')?.addEventListener('click', () => { if (!canUp) return; s.gold -= next.gold; g.lv = next.lv; ctx.writeSave(s); ctx.sfx('levelup', { vol: 0.6 }); ctx.banner({ text: `길드 ${next.lv}등급`, sub: `함께 오르는 용병 ${next.party}명 · 명부 ${next.roster}명`, t: 3, color: '#ffd76a' }); showGuild(ctx); });
  $$('[data-gparty]').forEach((b) => (b.onclick = () => { const id = b.dataset.gparty; g.party = (g.party || []).filter((x) => mercById(s, x)); if (g.party.includes(id)) g.party = g.party.filter((x) => x !== id); else { if (g.party.length >= L.party) g.party.shift(); g.party.push(id); } ctx.writeSave(s); showGuild(ctx); }));
  $$('[data-gfire]').forEach((b) => (b.onclick = () => { // 계약 해지: 한 번 더 눌러야 (계약금은 돌아오지 않는다)
    const id = b.dataset.gfire, m = mercById(s, id); if (!m) return;
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '정말 해지? (계약금은 돌아오지 않는다)'; b.classList.remove('ghost'); return; }
    g.members = g.members.filter((x) => x.id !== id); g.party = (g.party || []).filter((x) => x !== id);
    ctx.writeSave(s); ctx.banner({ text: `${m.name} 계약 해지`, sub: '명부에서 빠졌다', t: 2.5, color: '#c8b8a8' }); showGuild(ctx);
  }));
  $$('[data-ggift]').forEach((b) => (b.onclick = () => showGift(ctx, b.dataset.ggift)));
}

// 선물: 장비는 넘겨주고(내 가방에서 빠진다) · 핵은 공명을 나눠 준다 (내 것은 그대로 · 용병 하나에 넷까지)
function showGift(ctx, mid) {
  const s = ctx.save, m = mercById(s, mid); if (!m) return showGuild(ctx);
  const worn = new Set(Object.values(s.gear || {}));
  const gear = (s.items || []).filter((id) => ITEMS[id] && !worn.has(id) && id !== 'bareHands' && (ITEMS[id].slot === 'weapon' || ITEMS[id].slot === 'off' || ITEMS[id].slot === 'armor'));
  const cores = Object.keys(s.owned || {}).filter((id) => s.owned[id] > 0 && ENGRAVINGS[id] && ENGRAVING_SKILLS[id] && !(m.cores || []).includes(id) && !ENGRAVINGS[id].hidden);
  ctx.showModal(`<h2>${esc(m.name)}에게 선물</h2>
    <h4>장비 <small class="muted">넘겨주면 내 가방에서 빠진다</small></h4><div class="list">${gear.map((id) => `<button class="sm ghost" data-gg="${id}">${esc(ITEMS[id].name)} <small>(${ITEMS[id].slot === 'weapon' ? '무기' : ITEMS[id].slot === 'off' ? '왼손' : '방어구'})</small></button>`).join(' ') || '<span class="muted">줄 수 있는 장비가 없다 (끼고 있는 것은 못 준다)</span>'}</div>
    <h4>핵 <small class="muted">공명을 나눠 준다 · 내 핵은 그대로 · ${(m.cores || []).length} / ${MERC_CORE_MAX}</small></h4><div class="list">${(m.cores || []).length >= MERC_CORE_MAX ? '<span class="muted">핵이 가득 찼다 (하나를 빼면 다시 줄 수 있다)</span>' : cores.map((id) => `<button class="sm ghost" data-gc="${id}">${esc(ENGRAVINGS[id].name)}</button>`).join(' ') || '<span class="muted">나눠 줄 스킬 핵이 없다</span>'}</div>
    <h4>가진 핵 빼기</h4><div class="list">${(m.cores || []).map((id) => `<button class="sm ghost" data-gx="${id}">${esc(ENGRAVINGS[id]?.name || id)} ✕</button>`).join(' ') || '<span class="muted">없음</span>'}</div>
    <div class="actions"><button id="gBack" class="ghost">길드로</button></div>`);
  const $$ = (q) => ctx.overlay.querySelectorAll(q);
  $$('[data-gg]').forEach((b) => (b.onclick = () => { const id = b.dataset.gg, it = ITEMS[id], k = it.slot === 'weapon' ? 'weapon' : it.slot === 'off' ? 'off' : 'armor'; const old = m[k]; m[k] = id; s.items.splice(s.items.indexOf(id), 1); if (old && k !== 'weapon' && old !== 'buckler') s.items.push(old); ctx.writeSave(s); ctx.sfx('coin', { vol: 0.4 }); showGift(ctx, mid); }));
  $$('[data-gc]').forEach((b) => (b.onclick = () => { (m.cores ||= []).push(b.dataset.gc); ctx.writeSave(s); showGift(ctx, mid); }));
  $$('[data-gx]').forEach((b) => (b.onclick = () => { m.cores = (m.cores || []).filter((x) => x !== b.dataset.gx); ctx.writeSave(s); showGift(ctx, mid); }));
  document.getElementById('gBack').onclick = () => showGuild(ctx);
}

// 동료: 어디서나 함께할 용병을 고른다 (계약 · 해지는 길드 회관 · 2026-12-14)
export function showParty(ctx) {
  const { save: s } = ctx, g = G(s);
  if (!g || !g.members.length) { ctx.showModal(`<h2>동료</h2><p class="muted">${g ? '명부에 용병이 없다. 왕도 길드 회관에서 계약한다.' : '왕도 길드 회관에서 길드를 세우면 용병과 함께할 수 있다.'}</p><button data-close class="mx" title="닫기">×</button>`); return; }
  const L = guildLv(s), party = new Set(g.party || []), down = new Set(ctx.downMercs?.() || []);
  const rows = g.members.map((m) => mercCard(m, s, `<button class="sm ${party.has(m.id) ? 'on' : ''}" data-pp="${m.id}">${party.has(m.id) ? '함께한다 ✓' : '함께하기'}</button>${down.has(m.id) ? '<span class="muted">쓰러짐</span>' : ''}`)).join('');
  ctx.showModal(`<h2>동료 <small>${party.size} / ${L.party}</small></h2><div class="cards">${rows}</div><button data-close class="mx" title="닫기">×</button>`);
  ctx.overlay.querySelector('.modal')?.style.setProperty('position', 'relative');
  ctx.overlay.querySelectorAll('[data-pp]').forEach((b) => (b.onclick = () => {
    const id = b.dataset.pp; g.party = (g.party || []).filter((x) => mercById(s, x));
    if (g.party.includes(id)) g.party = g.party.filter((x) => x !== id); else { if (g.party.length >= L.party) g.party.shift(); g.party.push(id); }
    ctx.writeSave(s); ctx.onParty?.(); showParty(ctx);
  }));
}

export function showMercs(ctx) {
  const s = ctx.save, g = G(s), day = ctx.today();
  if (!g) return showGuild(ctx); // 용병은 길드에서 뽑는다
  if (s.mercDay !== day || !s.mercRoster || s.mercRosterV !== MERC_ROSTER_V) { s.mercDay = day; s.mercRosterV = MERC_ROSTER_V; s.mercRoster = mercRoster(s.seed || 1, day, guildLv(s).lv, s.level || 1, [...takenNames(g)]); }
  fixRosterNames(s.mercRoster, g); // 이미 데려온 이름과 겹치면 다시 고른다
  const L = guildLv(s), full = g.members.length >= L.roster;
  for (const m of s.mercRoster) m.price = mercPrice(m.lv); // 값을 바꿨을 때 오늘 명단도 따라간다
  const rows = s.mercRoster.map((m) => mercCard(m, s, m.hired ? '<span class="muted">계약했다</span>' : `<button class="sm" data-hire="${m.id}" ${!full && s.gold >= m.price ? '' : 'disabled'}>계약한다 (◆ ${m.price})</button>`)).join('');
  ctx.showModal(`<h2>길드 회관 <small>용병 뽑기</small></h2>${TABS('hire')}<p class="muted">명부 ${g.members.length} / ${L.roster}${full ? ' · 가득 참' : ''} · ◆ ${s.gold}<span class="help" data-tip="용병은 핵 없이 온다. 「명부 → 선물」로 핵을 나눠 줘야 스킬을 쓴다. 함께 오르며 내 레벨까지 자란다. 오는 레벨은 길드 등급을 따른다 (Lv ${guildLv(s).hire[0]}~${Math.min(guildLv(s).hire[1], s.level || 1)}). 매일 새 얼굴.">?</span></p>
    <div class="cards">${rows}</div><div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  bindTabs(ctx);
  ctx.overlay.querySelectorAll('[data-hire]').forEach((b) => (b.onclick = () => {
    const m = s.mercRoster.find((x) => x.id === b.dataset.hire); if (!m || m.hired || s.gold < m.price || g.members.length >= L.roster) return;
    s.gold -= m.price; m.hired = true;
    const { price, hired, ...keep } = m; g.members.push({ ...keep, xp: 0 }); g.usedNames = [...new Set([...(g.usedNames || []), m.name])];
    if ((g.party || []).length < L.party) (g.party ||= []).push(m.id);
    ctx.writeSave(s); ctx.sfx('coin', { vol: 0.5 }); ctx.banner({ text: `${m.name} 합류`, sub: `${ROLES[m.role].name} · Lv ${m.lv}`, t: 3, color: ROLES[m.role].color });
    showMercs(ctx);
  }));
}
export { mercPrice, ROLE_LIST };
