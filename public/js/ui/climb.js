// 탑 등반 화면과 흐름: 탑 문 · 층 들어가기 · 층 돌파 · 결산 · 서약 · 기록
// 규칙 (2026-11-03): 탑 안에서는 각인 · 축복 · 상인 · 제단이 없다. 층마다 몬스터만 나온다.
// 강해지는 것은 탑 밖(제단 각인 · 장비 · 성지 수련)에서. 탑에서는 몬스터 부산물을 얻는다.
// 세이브는 10층마다: 구역의 주인을 쓰러뜨리면 다음 구역 첫 층부터 시작할 수 있다. 중간에 쓰러지거나 나가면 그 등반은 끝난다.
// main.js 의 상태(저장 · 세계 · 창)는 ctx 로 받는다.
import { esc } from '../text.js';
import { World } from '../sim/world.js';
import { computeBuild } from '../sim/build.js';
import { buildClimbFloor } from '../sim/climbmap.js';
import { toLoadout, applyRun } from '../save.js';
import { ALL_ZONES } from '../data/monsters.js';
import { eatInfo } from '../data/cooking.js';
import { climbFeats } from '../sim/hidden.js';
import { TEACHERS } from '../data/hidden.js';
import { CLIMB_TOP, ACTS, actOf, floorKind, recLevel, newRun, runEffects, OATHS, oathScore, climbStarts, newClimbSave, FLOOR_MODS } from '../data/climb.js';

const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function createClimb(ctx) {
  const S = () => ctx.save();
  const CS = () => { const c = (S().climb ||= newClimbSave()); for (const [k, v] of Object.entries(newClimbSave())) if (c[k] === undefined) c[k] = v; return c; }; // 예전 · 반쯤 만든 기록도 빈칸을 채운다
  const run = () => S().run;

  // 탑 안의 빌드: 탑 밖에서 갖춘 그대로 (+ 탑의 가호 · 서약)
  function buildFor(r) {
    const lo = toLoadout(S());
    lo.extraEffects = runEffects(r);
    return computeBuild(lo);
  }
  function close() { ctx.closeModal(); }

  // ───── 탑 문 앞 ─────
  function showTowerMenu() {
    const c = CS(), sc = oathScore(c.oath);
    if (run()) S().run = null; // 예전 저장에 남은 중간 등반: 세이브는 10층마다라서 이어 하지 않는다
    const starts = climbStarts(c.lords);
    const lordsDone = Object.keys(c.lords || {}).length;
    const acts = ACTS.filter((a) => c.lords?.[a.n] || c.best >= a.from - 1).map((a) => { /* 깬 구역과 지금 오를 구역만 (그 위는 보이지 않는다 · 2026-12-12 사용자) */ const st = c.lords?.[a.n] ? 'done' : c.best >= a.from - 1 ? 'now' : 'locked'; return `<span class="cl-act ${st}" style="--c:${a.color}"><b>${a.from}~${a.to}층</b>${a.name}<small>${st === 'done' ? '돌파' : st === 'locked' ? '잠김' : `권장 Lv ${a.rec}+`}</small></span>`; }).join('');
    const food = Object.entries(S().bag || {}).filter(([k, n]) => n > 0 && eatInfo(k)).reduce((a, [, n]) => a + n, 0);
    ctx.showModal(`<h2>각인의 탑</h2>
      <p class="muted">5층 수호자 · 10층 주인 (쓰러뜨리면 체력 40% · 체크포인트) · 가방의 음식 ${food || '없음'}</p>
      <div class="cl-acts">${acts}</div>
      <p>최고 기록 <b>${c.best}층</b>${lordsDone ? ` · 서약 <b>${sc}</b>` : ''} · 내 레벨 <b>Lv ${S().level}</b></p>
      <div class="actions">${starts.map((f, i) => `<button data-clstart="${f}" class="${i === starts.length - 1 ? '' : 'ghost'}">${f}층부터</button>`).join('')}</div>
      ${S().hidden?.teacher && TEACHERS[S().hidden.teacher] ? `<p class="muted">탑 문 옆 작은 방에 <b>${TEACHERS[S().hidden.teacher].name}</b>이(가) 기다린다.</p><div class="actions"><button id="clTrial">스승의 방</button></div>` : ''}
      <div class="actions">${lordsDone && !ctx.locked?.('oath') ? '<button id="clOath" class="ghost">서약 (난이도)</button>' : ''}${c.runs ? '<button id="clRec" class="ghost">기록</button>' : ''}<button data-close class="ghost">돌아간다</button></div>
      ${ctx.partyLeader?.() ? `<div class="actions">${starts.map((f) => `<button data-clparty="${f}" class="ghost">${f}층부터 파티와 오르기</button>`).join('')}</div>` : ''}`);
    const go = (f) => { // 음식 없이 오르려 하면 한 번 묻는다 (탑 안의 회복은 보스 처치 · 음식 · 물약뿐)
      if (food) { close(); startClimb(f); return; }
      ctx.showModal(`<h2>음식 없이 오를까?</h2><p class="muted">모닥불에서 요리해 가방에 넣어 두자.</p>
        <div class="actions"><button id="clGoAnyway">그래도 오른다</button><button id="clBack" class="ghost">돌아간다</button></div>`);
      document.getElementById('clGoAnyway').onclick = () => { close(); startClimb(f); };
      document.getElementById('clBack').onclick = () => showTowerMenu();
    };
    document.querySelectorAll('[data-clstart]').forEach((b) => (b.onclick = () => go(+b.dataset.clstart)));
    document.querySelectorAll('[data-clparty]').forEach((b) => (b.onclick = () => { close(); ctx.startCoClimb?.(+b.dataset.clparty); }));
    const $ = (id) => document.getElementById(id);
    if ($('clOath')) $('clOath').onclick = () => showOath(showTowerMenu);
    if ($('clRec')) $('clRec').onclick = () => showRecords(showTowerMenu);
    if ($('clTrial')) $('clTrial').onclick = () => { close(); startTrial(S().hidden.teacher); };
  }

  // ───── 등반 시작 · 층 들어가기 ─────
  function startClimb(startF = 1, co = null) {
    const c = CS();
    if (!climbStarts(c.lords).includes(startF) && !co) startF = 1;
    S().run = newRun({ startF, seed: co?.seed ?? ((Math.random() * 1e9) >>> 0), oath: c.oath });
    if (!co) S().run.mercs = ctx.partyMercs?.() || []; // 길드 용병 (data/guild.js · sim/mercs.js)
    ctx.beforeClimb?.();
    enterFloor('fight', co ? { role: co.role, host: co.host } : null);
  }
  // ───── 숨은 스승의 방 (40층의 주인을 쓰러뜨린 무기 갈래의 스승 · sim/teacher.js) ─────
  function startTrial(fam) {
    const T = TEACHERS[fam]; if (!T) return;
    if (run()) S().run = null;
    ctx.beforeClimb?.();
    const act = actOf(40), zone = ALL_ZONES.find((z) => z.id === act.zone), seed = 40404;
    const map = buildClimbFloor(zone, seed, 40, 'lord');
    const w = new World({ build: computeBuild(toLoadout(S())), mode: 'field', zone: { ...zone, dark: 0.15, name: '스승의 방' }, zoneId: zone.id, seed, map, story: S().story, codex: S().codex, ...ctx.shared() });
    w.explored.fill(1);
    ctx.setWorld(w, null);
    w.startTrial(fam);
    ctx.music(`boss_${zone.id}`); ctx.sfx('open'); ctx.startLoop();
  }
  function enterFloor(door, co = ctx.coSpec?.() || null) {
    const r = run();
    r.f++; r.door = door;
    const f = r.f, act = actOf(f), zone = ALL_ZONES.find((z) => z.id === act.zone);
    const fk = floorKind(f);
    const seed = (r.seed + f * 7919) >>> 0;
    const map = buildClimbFloor(zone, seed, f, fk);
    const prev = ctx.world();
    const w = new World({ build: buildFor(r), mode: 'field', zone: { ...zone, dark: zone.dark * 0.45 }, zoneId: zone.id, seed, map, tower: { f }, climb: { run: r, f, kind: fk }, story: S().story, codex: S().codex, ...ctx.shared(), coop: co ? { role: co.role } : null });
    const same = prev?.climb?.run === r; // 같은 등반의 다음 층이면 주운 것을 이어서
    if (same && prev.loot) { w.loot = prev.loot; w.discovered = prev.discovered; }
    w.codexStart = same ? prev.codexStart : ctx.codexNow();
    w.player.hp = Math.max(1, Math.round((r.hpFrac ?? 1) * w.d.maxHp));
    if (r.res != null) w.player.res = r.res;
    if (same) for (const k of ['skyWalk', 'scrollHaste', 'scrollLight', 'waterBreath']) if (prev.player.buffs[k]?.t > 0) w.player.buffs[k] = { ...prev.player.buffs[k] }; // 주문서는 층을 넘어가도 남은 시간만큼 (2026-12-15 사용자)
    if (r.mercs?.length) w.addMercs(r.mercs); // 함께 오르는 용병 (쓰러진 용병은 다음 층에서 30%로 일어난다)
    ctx.setWorld(w, co);
    const rec = recLevel(f), low = S().level < rec;
    const MOD = FLOOR_MODS[w.climb.mod];
    const zoneStart = fk === 'fight' && f % 10 === 1; // 새 구역의 첫 층: 구역 이름과 장치를 알려 준다
    ctx.banner({ text: fk === 'lord' ? `${f}층 · ${act.name}의 주인` : fk === 'guardian' ? `${f}층 · 수호자` : zoneStart ? `${f}층 · ${act.name}` : MOD ? `${f}층 · ${MOD.name}` : `각인의 탑 ${f}층`, sub: `${MOD ? `${MOD.text} · ` : ''}${zoneStart && act.gimmick ? act.gimmick : act.name}${low ? ` · 권장 Lv ${rec} (지금 Lv ${S().level} · 적이 더 세다)` : ''}`, t: 2.6, color: fk === 'lord' ? '#ff7a5a' : fk === 'guardian' ? '#ffb07a' : act.color });
    ctx.music(fk === 'fight' ? zone.id : f === 50 || f === CLIMB_TOP ? 'boss_final' : `boss_${zone.id}`); ctx.sfx('open'); ctx.startLoop(); // 수호자 · 주인 층은 보스곡
    ctx.onEvent?.('floor', { f });
  }

  // 파티 등반 (동료): 파티장이 문을 지나면 함께 간다
  function follow(door) {
    const w = ctx.world(), r = run(); if (!w || !r) return;
    if (ctx.modalOpen()) close();
    r.hpFrac = Math.max(0.05, w.player.hp / w.d.maxHp); r.res = w.player.res; r.time += w.tower?.t || 0;
    enterFloor(door || 'fight');
  }

  // ───── 신호 (세계 → 화면) ─────
  function signal(s) {
    const w = ctx.world(), r = run();
    if (!r || !w?.climb) return false;
    if (s.t === 'climbCleared') {
      const c = CS();
      if (s.f > c.best) c.best = s.f;
      r.floorsCleared = (r.floorsCleared || 0) + 1;
      if (s.kind === 'lord') {
        const act = actOf(s.f), first = !c.lords[act.n];
        c.lords[act.n] = (c.lords[act.n] || 0) + 1;
        if (first && act.n === 5) setTimeout(() => ctx.showModal(`<h2>각인의 왕이 쓰러졌다</h2>
          <p class="lvup">탑 한가운데의 빛이 다시 타오른다.</p>
          <p>삼백 년 전 마지막 왕이 닫은 문 너머, 잠들어 있던 <b>탑의 기억</b>이 깨어난다. 오를수록 그날의 진실에 다가간다.</p>
          <p class="muted">본편 끝 · 위쪽 탑이 열렸다</p>
          <div class="actions"><button data-close>계속</button></div>`), 1200); // 본편 끝 (50층)
        if (s.f < CLIMB_TOP) ctx.banner({ text: '체크포인트', sub: `${s.f + 1}층${first && act.n === 1 && !ctx.locked?.('oath') ? ' · 서약이 열렸다' : ''}`, t: 4, color: '#8ad8ff' });
      }
      if (s.kind === 'guardian' || s.kind === 'lord') r.bosses.push(w.climb.boss?.def.name || '');
      for (const id of climbFeats(r, w, s.f, s.kind)) ctx.awardHidden?.(id); // 숨은 각인: 탑의 위업 · 스승(teacher:) · 쌓는 것(count:)
      r.hpFrac = w.player.hp / w.d.maxHp;
      ctx.save0();
      ctx.onEvent?.('cleared', { f: s.f, kind: s.kind });
      return true;
    }
    if (s.t === 'climbDoor') {
      r.hpFrac = Math.max(0.05, w.player.hp / w.d.maxHp); r.res = w.player.res; r.time += w.tower?.t || 0;
      if (r.mercs?.length) r.mercs = w.mercSnapshot(r.mercs);
      ctx.onDoor?.(s.next);
      enterFloor(s.next);
      return true;
    }
    if (s.t === 'climbTop') { r.time += w.tower?.t || 0; finish('top', r, w); return true; }
    return false;
  }

  // ───── 등반 끝 (쓰러짐 · 물러남 · 꼭대기) ─────
  function finish(kind, r, w) {
    const c = CS(), s = S();
    if (!r) return;
    c.runs++;
    if (kind === 'top') c.wins = (c.wins || 0) + 1;
    const reached = kind === 'top' ? CLIMB_TOP : Math.max(r.startF - 1, r.f - (w?.climb?.phase === 'fight' ? 1 : 0));
    if (reached > c.best) c.best = reached;
    const sc = oathScore(r.oath);
    if (kind === 'top') c.oathBest = Math.max(c.oathBest || 0, sc);
    let res = { kept: {}, gold: 0, ups: 0 };
    if (w?.loot) res = applyRun(s, w.loot, 1, w.discovered || new Set()); // 쓰러져도 주운 것은 모두 가져온다
    const rec = { f: reached, kind, time: Math.round(r.time + (w?.tower?.t || 0)), oath: sc, date: Date.now(), startF: r.startF };
    (c.history ||= []).unshift(rec); c.history.length = Math.min(c.history.length, 12);
    if (!c.bestRun || reached > c.bestRun.f || (reached === c.bestRun.f && sc > (c.bestRun.oath || 0))) c.bestRun = rec;
    s.run = null;
    ctx.save0(true);
    ctx.onEvent?.('end', { kind, f: reached });
    if (w) w.state = 'over';
    const title = kind === 'top' ? '탑의 꼭대기에 닿았다!' : kind === 'dead' ? '쓰러졌다…' : '탑에서 물러났다';
    const by = kind === 'dead' && w?.climb?.lastBy ? `${w.climb.f}층에서 ${w.climb.lastBy}에게 쓰러졌다` : '';
    if (kind === 'fall') { ctx.fallOut({ f: w.climb.f, keptN: Object.values(res.kept || {}).reduce((a, b) => a + b, 0), gold: res.gold || 0, ups: res.ups || 0, next: climbStarts(c.lords).at(-1) }); return; } // 창 대신: 떨어지는 장면 → 바깥 들판
    const keptN = Object.values(res.kept || {}).reduce((a, b) => a + b, 0);
    const starts = climbStarts(c.lords), next = starts[starts.length - 1];
    ctx.sfx(kind === 'dead' ? 'error' : 'levelup', { vol: 0.7 });
    ctx.showModal(`<h2>${title}</h2>
      ${kind === 'top' ? `<p class="lvup">일식의 왕이 무릎을 꿇었다. 「…이제 빛을 맡기마.」</p><p>삼백 년 동안 꺼져 가던 꼭대기의 빛이 다시 타오르고, 섬의 하늘이 새벽빛으로 바뀐다.</p><p class="muted">${c.wins > 1 ? '다시 꼭대기에 닿았다' : '진짜 끝을 보았다'} · 이제 서약을 걸고 다시 오를 수 있다</p>` : ''}${by ? `<p class="muted">${esc(by)}</p>` : ''}
      <div class="cl-sum"><div><small>오른 층</small><b>${reached}층</b></div><div><small>걸린 시간</small><b>${fmtT(rec.time)}</b></div><div><small>가져온 부산물</small><b>${keptN}개</b></div><div><small>골드</small><b class="cl-gold">◆ ${res.gold || 0}</b></div></div>
      ${kind === 'dead' ? '<p class="muted">쓰러져도 주운 것은 모두 가져온다.</p>' : ''}${sc ? `<p class="muted">서약 ${sc}</p>` : ''}
      ${res.ups ? `<p class="lvup">레벨 업! Lv ${s.level}</p>` : ''}
      <p class="muted">다음 등반: <b>${next}층</b>부터</p>
      <div class="actions"><button id="clAgain">${next}층부터 다시 오르기</button><button data-close class="ghost">탑 밖으로</button></div>`, () => { close(); ctx.leave(); });
    const ab = document.getElementById('clAgain'); if (ab) ab.onclick = () => { close(); startClimb(next); };
  }
  function end(kind) { // 세계가 쓰러졌을 때 · 긴급 귀환
    const r = run(), w = ctx.world();
    if (!r) return false;
    finish(kind === 'dead' || kind === 'fall' ? kind : 'retreat', r, w);
    return true;
  }

  // ───── 서약 · 기록 ─────
  function showOath(back) {
    const c = CS(), o = c.oath;
    const rows = Object.entries(OATHS).map(([id, O]) => {
      const n = o[id] || 0;
      return `<div class="cl-meta"><div><b>${O.name}</b> <span class="cl-pips">${Array.from({ length: O.max }, (_, i) => `<i class="${i < n ? 'on red' : ''}"></i>`).join('')}</span><p class="muted">${n ? O.text(n) : `→ ${O.text(1)}`}</p></div>
        <span><button class="sm ghost" data-oath="${id}" data-d="-1" ${n ? '' : 'disabled'}>−</button> <button class="sm" data-oath="${id}" data-d="1" ${n < O.max ? '' : 'disabled'}>+</button></span></div>`;
    }).join('');
    const sc = oathScore(o);
    ctx.showModal(`<h2>서약</h2><p class="muted">탑을 더 어렵게 만드는 맹세. 기록에 서약 점수가 남는다.</p><p>지금 서약 <b>${sc}</b>${c.oathBest ? ` · 꼭대기 최고 서약 ${c.oathBest}` : ''}</p><div class="cl-metas">${rows}</div><div class="actions"><button id="clBack">정했다</button></div>`, () => {});
    document.querySelectorAll('[data-oath]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.oath, d = +b.dataset.d; o[id] = Math.max(0, Math.min(OATHS[id].max, (o[id] || 0) + d)); if (!o[id]) delete o[id]; ctx.save0(); showOath(back);
    }));
    document.getElementById('clBack').onclick = () => { close(); back?.(); };
  }
  function showRecords(back) {
    const c = CS();
    const rows = (c.history || []).map((h) => `<tr><td>${h.startF || 1}→${h.f}층</td><td>${h.kind === 'top' ? '꼭대기!' : h.kind === 'dead' ? '쓰러짐' : h.kind === 'fall' ? '떨어짐' : '물러남'}</td><td>${fmtT(h.time)}</td><td>${h.oath ? `서약 ${h.oath}` : ''}</td></tr>`).join('');
    ctx.showModal(`<h2>등반 기록</h2><p>오른 횟수 ${c.runs} · 꼭대기 ${c.wins || 0}번 · 최고 ${c.best}층</p><table class="cl-rec">${rows}</table><div class="actions"><button id="clBack">돌아간다</button></div>`, () => {});
    document.getElementById('clBack').onclick = () => { close(); back?.(); };
  }

  return { startTrial, showTowerMenu, startClimb, enterFloor, follow, signal, end, showOath, buildFor, active: () => !!run() && !!ctx.world()?.climb };
}
