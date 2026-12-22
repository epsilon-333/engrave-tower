// 첫걸음(프롤로그) · 모험 안내서 시험 (2026-12-09)
const root = process.argv[2] || new URL('../../public/js', import.meta.url).href;
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { PROLOGUE, PRO_N, prologueNow, prologueIndex } = await import(root + '/data/prologue.js');
const { GUIDEBOOK, GB_CATS, gbOpen, gbNew } = await import(root + '/data/guidebook.js');
const { gbKeys } = await import(root + '/ui/guidebook.js');
const { JOURNEY } = await import(root + '/data/journey.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };

// 장: 튜토리얼 → 여정 순서
ok(PRO_N === 6, '장은 여섯 (2026-12-22 · 탑 1층에서 끝)');
const s = { npcJourney: 1, tutorial: { step: 0 }, journey: {} };
ok(prologueNow(s)?.ch.id === 'wake', '처음은 눈뜨기');
s.tutorial.step = 1; ok(prologueNow(s)?.ch.id === 'chief', '두 번째는 부름');
s.tutorial.done = true;
for (const id of ['hunt', 'altarEng', 'door', 'f1']) { ok(prologueNow(s)?.ch.id === id, `${id} 장`); ok(JOURNEY.some((j) => j.id === id), `여정 ${id}가 있다`); s.journey[id] = 1; }
ok(prologueNow(s) === null, '다 마치면 없음');
ok(prologueNow({ journey: {} }) === null, '예전 저장은 첫걸음 없음');
ok(prologueNow({ npcJourney: 1, prologue: { done: 1 }, journey: {} }) === null, '끝낸 저장은 없음');
ok(prologueIndex('f1') === PRO_N - 1 && prologueIndex('lord1') === -1, 'prologueIndex');
ok(PROLOGUE[2].count({ codex: { kills: { a: 3, b: 4 } } })[0] === 5, '사냥 수는 다섯까지');

// 안내서: 글 · 갈래 · 열림
const ids = new Set();
for (const e of GUIDEBOOK) {
  ok(!ids.has(e.id), `글 id 겹침 ${e.id}`); ids.add(e.id);
  ok(GB_CATS.some(([c]) => c === e.cat), `${e.id}: 없는 갈래`);
  ok(e.body.length >= 1 && e.body.length <= 4, `${e.id}: 문단 수`);
  for (const p of e.body) {
    ok(p.length <= 90, `${e.id}: 문단이 너무 길다 (${p.length})`);
    ok(!/세린|피노/.test(p), `${e.id}: 세린 이야기`);
    const k = gbKeys(p);
    ok(!/\[(Key|Mouse|Space|Escape)/.test(k), `${e.id}: 키 표시가 남았다 ${p}`);
  }
}
for (const [c] of GB_CATS) ok(GUIDEBOOK.some((e) => e.cat === c), `빈 갈래 ${c}`);
const fresh = { npcJourney: 1, tutorial: { step: 0 }, journey: {}, level: 1 };
const o0 = gbOpen(fresh).map((e) => e.id);
ok(o0.includes('move') && o0.includes('attack') && o0.includes('tele'), '처음부터 기본 조작 · 빨간 범위');
ok(!o0.includes('merc') && !o0.includes('teacher'), '처음엔 용병 · 스승 글이 닫혀 있다');
const late = { ...fresh, tutorial: { done: true }, level: 40, climb: { best: 50, lords: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } }, guild: { lv: 1 }, flags: { firstEng: 'x', towerSeen: 1 }, fishLog: { a: 1 }, codex: { kills: { a: 99 } } };
ok(gbOpen(late).length === GUIDEBOOK.length, `끝까지 가면 모든 글 (${gbOpen(late).length}/${GUIDEBOOK.length})`);
ok(gbNew({ ...late, gbSeen: Object.fromEntries(GUIDEBOOK.map((e) => [e.id, 1])) }).length === 0, '다 읽으면 새 글 없음');

console.log(fails ? `${fails} FAIL` : 'ALL OK');
process.exit(fails ? 1 : 0);
