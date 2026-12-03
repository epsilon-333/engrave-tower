// 길드 회관 · 용병소 (왕도 · 2026-12-03 · data/guild.js · sim/mercs.js)
// ctx: { save, showModal, hideModal, writeSave, banner, sfx, overlay, today }
import { esc } from '../text.js';
import { GUILD, guildLv, ROLES, ROLE_LIST, mercRoster, mercXpNeed, raceName, mercPrice } from '../data/guild.js';
import { ENGRAVINGS } from '../data/engravings.js';
import { ENGRAVING_SKILLS, SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/items.js';
import { SUP_ENGS } from '../data/supporteng.js';
import { raceCoreIds } from '../save.js';
import { mercBuild } from '../sim/mercs.js';
import { rollCore, gainCore, coreName } from '../data/cores.js';
import { ALL_ZONES } from '../data/monsters.js';
import { actOf } from '../data/climb.js';

const SUP_IDS = SUP_ENGS.filter((e) => e[6]).map((e) => e[0]);
// 용병 핵 고르기: 지원은 지원 각인 하나 이상 · 나머지는 그 종족 스킬의 핵
export function pickMercCores(role, race, n, rnd) {
  const pool = raceCoreIds(race).filter((id) => ENGRAVING_SKILLS[id]), out = [];
  if (role === 'support') { out.push(SUP_IDS[Math.floor(rnd() * SUP_IDS.length) % SUP_IDS.length]); if (n >= 3) { const b = SUP_IDS[Math.floor(rnd() * SUP_IDS.length) % SUP_IDS.length]; if (!out.includes(b)) out.push(b); } }
  let guard = 0;
  while (out.length < n && pool.length && guard++ < 40) { const id = pool[Math.floor(rnd() * pool.length) % pool.length]; if (!out.includes(id)) out.push(id); }
  return out;
}

const G = (s) => s.guild;
export const mercById = (s, id) => G(s)?.members.find((m) => m.id === id);
// 이번 등반에 데려갈 용병 (명부의 「함께」 표시 · 길드 레벨만큼)
export function guildParty(s) {
  const g = G(s); if (!g) return [];
  const n = guildLv(s).party;
  return (g.party || []).map((id) => mercById(s, id)).filter(Boolean).slice(0, n).map((m) => ({ ...m, hpFrac: 1, down: false }));
}
// 층을 깼다: 공적 · 용병 경험 · 주인이면 길드 상자. 돌려주는 것: 알릴 글 (없으면 null)
export function guildOnCleared(s, run, f, kind) {
  const g = G(s), alive = (run?.mercs || []).filter((m) => !m.down);
  if (!g || !alive.length) return null;
  g.merit = (g.merit || 0) + GUILD.meritFloor + (kind === 'lord' ? GUILD.meritLord : 0);
  const ups = [];
  for (const sm of alive) {
    const m = mercById(s, sm.id); if (!m) continue;
    m.xp = (m.xp || 0) + 1;
    while (m.xp >= mercXpNeed(m.lv) && m.lv < Math.max(10, (s.level || 1) + 10)) { m.xp -= mercXpNeed(m.lv); m.lv++; ups.push(m.name); }
  }
  let text = ups.length ? `용병 레벨 업: ${[...new Set(ups)].join(' · ')}` : '';
  if (kind === 'lord') { // 길드 상자
    const gold = GUILD.chestGold(f); s.gold = (s.gold || 0) + gold;
    const zone = ALL_ZONES.find((z) => z.id === actOf(f).zone), mon = zone?.pool?.length ? zone.pool[Math.floor(Math.random() * zone.pool.length)] : null;
    const c = mon && Math.random() < GUILD.chestCoreRate ? rollCore(mon, 'boss', () => 0) : null;
    const r = c ? gainCore(s, c) : null;
    text = `길드 상자 · 금화 ${gold}${r ? ` · ${coreName(c)}${r.isNew ? ' (새 각인)' : r.gold ? '' : ` ${r.lv}단계`}` : ''}${text ? ' · ' + text : ''}`;
  }
  return text || null;
}

const coreChip = (id) => { const e = ENGRAVINGS[id], sk = SKILLS[ENGRAVING_SKILLS[id]]; return e ? `<span class="tag" style="--c:#c8b8ff">${esc(e.name)}${sk ? ` · ${esc(sk.name)}` : ''}</span>` : ''; };
function mercCard(m, s, btns) {
  const R = ROLES[m.role], b = mercBuild(m), d = b.derived, it = ITEMS[m.weapon];
  return `<div class="card" style="--g:${R.color}"><div class="c-head"><b>${esc(m.name)}</b><span class="grade" style="--g:${R.color}">${R.name}</span></div>
    <div class="c-meta">${raceName(m.race)} · Lv ${m.lv}${m.xp != null && s.guild?.members.includes(m) ? ` <small class="muted">(경험 ${m.xp || 0}/${mercXpNeed(m.lv)} 층)</small>` : ''} · 체력 ${Math.round(d.maxHp)} · 공격 ${Math.round(Math.max(d.physAtk, d.magAtk, d.dexAtk || 0))}</div>
    <div class="c-meta">무기 ${esc(it?.name || '맨손')}${m.off && ITEMS[m.off] ? ` · 왼손 ${esc(ITEMS[m.off].name)}` : ''}${m.armor && ITEMS[m.armor] ? ` · 방어구 ${esc(ITEMS[m.armor].name)}` : ''}</div>
    <div class="c-meta">핵 ${(m.cores || []).map(coreChip).join(' ') || '<span class="muted">없음</span>'}</div>
    <div class="c-meta muted">${R.desc}</div><div class="c-act">${btns}</div></div>`;
}

export function showGuild(ctx) {
  const { save: s } = ctx, g = G(s);
  if (!g) {
    ctx.showModal(`<h2>길드 회관</h2><p>"혼자서는 탑의 위층을 넘기 어렵지. 길드를 세우면 용병소의 용병들과 함께 오를 수 있다네."</p>
      <ul><li>길드 레벨 1: 용병 1명과 함께 · 명부 3명</li><li>레벨이 오를수록 함께 오르는 용병이 늘어난다 (최대 4명)</li><li>용병과 함께 층의 주인을 쓰러뜨리면 길드 상자 (금화 · 핵)</li><li class="muted">함께 오르면 적이 단단해진다: 체력 ×(1 + 0.6 × 용병 수)</li></ul>
      <div class="actions"><button id="gFound" ${s.gold >= GUILD.foundCost ? '' : 'disabled'}>길드를 세운다 (◆ ${GUILD.foundCost})</button><button data-close class="ghost">돌아간다</button></div>`);
    document.getElementById('gFound')?.addEventListener('click', () => { s.gold -= GUILD.foundCost; s.guild = { lv: 1, merit: 0, members: [], party: [] }; ctx.writeSave(s); ctx.sfx('levelup', { vol: 0.6 }); ctx.banner({ text: '길드를 세웠다', sub: '용병소에서 용병을 데려오자', t: 3, color: '#ffd76a' }); showGuild(ctx); });
    return;
  }
  const L = guildLv(s), next = GUILD.levels[L.lv], party = new Set(g.party || []);
  const rows = g.members.map((m) => mercCard(m, s, `<button class="sm ${party.has(m.id) ? 'on' : ''}" data-gparty="${m.id}">${party.has(m.id) ? '함께 오른다 ✓' : '함께 오르기'}</button><button class="sm ghost" data-ggift="${m.id}">선물</button><button class="sm ghost" data-gfire="${m.id}">내보내기</button>`)).join('');
  ctx.showModal(`<h2>길드 회관 <small>길드 레벨 ${L.lv}</small></h2>
    <p class="muted">함께 오르는 용병 ${party.size} / ${L.party} · 명부 ${g.members.length} / ${L.roster} · 공적 ${g.merit || 0}</p>
    ${next ? `<p>다음 레벨 ${next.lv}: 함께 ${next.party}명 · 명부 ${next.roster}명 — ◆ ${next.gold} · 공적 ${next.merit} <button class="sm" id="gUp" ${s.gold >= next.gold && (g.merit || 0) >= next.merit ? '' : 'disabled'}>올린다</button></p>` : '<p class="muted">길드 레벨이 가장 높다</p>'}
    <div class="cards">${rows || '<p class="muted">아직 용병이 없다. 시장 옆 용병소에서 데려오자.</p>'}</div>
    <div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  const $$ = (q) => ctx.overlay.querySelectorAll(q);
  document.getElementById('gUp')?.addEventListener('click', () => { s.gold -= next.gold; g.lv = next.lv; ctx.writeSave(s); ctx.sfx('levelup', { vol: 0.6 }); showGuild(ctx); });
  $$('[data-gparty]').forEach((b) => (b.onclick = () => { const id = b.dataset.gparty; g.party = (g.party || []).filter((x) => mercById(s, x)); if (g.party.includes(id)) g.party = g.party.filter((x) => x !== id); else { if (g.party.length >= L.party) g.party.shift(); g.party.push(id); } ctx.writeSave(s); showGuild(ctx); }));
  $$('[data-gfire]').forEach((b) => (b.onclick = () => { const id = b.dataset.gfire; g.members = g.members.filter((m) => m.id !== id); g.party = (g.party || []).filter((x) => x !== id); ctx.writeSave(s); showGuild(ctx); }));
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
    <h4>핵 <small class="muted">공명을 나눠 준다 · 내 핵은 그대로 · ${(m.cores || []).length} / 4</small></h4><div class="list">${(m.cores || []).length >= 4 ? '<span class="muted">핵이 가득 찼다 (하나를 빼면 다시 줄 수 있다)</span>' : cores.map((id) => `<button class="sm ghost" data-gc="${id}">${esc(ENGRAVINGS[id].name)}</button>`).join(' ') || '<span class="muted">나눠 줄 스킬 핵이 없다</span>'}</div>
    <h4>가진 핵 빼기</h4><div class="list">${(m.cores || []).map((id) => `<button class="sm ghost" data-gx="${id}">${esc(ENGRAVINGS[id]?.name || id)} ✕</button>`).join(' ') || '<span class="muted">없음</span>'}</div>
    <div class="actions"><button id="gBack" class="ghost">길드로</button></div>`);
  const $$ = (q) => ctx.overlay.querySelectorAll(q);
  $$('[data-gg]').forEach((b) => (b.onclick = () => { const id = b.dataset.gg, it = ITEMS[id], k = it.slot === 'weapon' ? 'weapon' : it.slot === 'off' ? 'off' : 'armor'; const old = m[k]; m[k] = id; s.items.splice(s.items.indexOf(id), 1); if (old && k !== 'weapon' && old !== 'buckler') s.items.push(old); ctx.writeSave(s); ctx.sfx('coin', { vol: 0.4 }); showGift(ctx, mid); }));
  $$('[data-gc]').forEach((b) => (b.onclick = () => { (m.cores ||= []).push(b.dataset.gc); ctx.writeSave(s); showGift(ctx, mid); }));
  $$('[data-gx]').forEach((b) => (b.onclick = () => { m.cores = (m.cores || []).filter((x) => x !== b.dataset.gx); ctx.writeSave(s); showGift(ctx, mid); }));
  document.getElementById('gBack').onclick = () => showGuild(ctx);
}

export function showMercs(ctx) {
  const s = ctx.save, g = G(s), day = ctx.today();
  if (!g) { ctx.showModal(`<h2>용병소</h2><p>"용병은 길드에만 붙는다. 길드 회관에서 길드부터 세우시오."</p><div class="actions"><button data-close>알았다</button></div>`); return; }
  if (s.mercDay !== day || !s.mercRoster) { s.mercDay = day; s.mercRoster = mercRoster(s.seed || 1, day, s.level || 1, pickMercCores); }
  const L = guildLv(s), full = g.members.length >= L.roster;
  const rows = s.mercRoster.map((m) => mercCard(m, s, m.hired ? '<span class="muted">데려왔다</span>' : `<button class="sm" data-hire="${m.id}" ${!full && s.gold >= m.price ? '' : 'disabled'}>데려온다 (◆ ${m.price})</button>`)).join('');
  ctx.showModal(`<h2>용병소 <small>오늘 온 용병 여섯</small></h2><p class="muted">레벨이 높을수록 비싸다 · 하루가 지나면 새 얼굴 · 명부 ${g.members.length} / ${L.roster}${full ? ' (가득 참 · 길드 레벨을 올리거나 내보내자)' : ''} · 보유 ◆ ${s.gold}</p>
    <div class="cards">${rows}</div><div class="actions"><button data-close class="ghost">돌아간다</button></div>`);
  ctx.overlay.querySelectorAll('[data-hire]').forEach((b) => (b.onclick = () => {
    const m = s.mercRoster.find((x) => x.id === b.dataset.hire); if (!m || m.hired || s.gold < m.price || g.members.length >= L.roster) return;
    s.gold -= m.price; m.hired = true;
    const { price, hired, ...keep } = m; g.members.push({ ...keep, xp: 0 });
    if ((g.party || []).length < L.party) (g.party ||= []).push(m.id);
    ctx.writeSave(s); ctx.sfx('coin', { vol: 0.5 }); ctx.banner({ text: `${m.name} 합류`, sub: `${ROLES[m.role].name} · Lv ${m.lv} · 길드 회관에서 함께 오를 용병을 고른다`, t: 3, color: ROLES[m.role].color });
    showMercs(ctx);
  }));
}
export { mercPrice, ROLE_LIST };
