// 마을 사람과 이야기 (2026-12-10 · data/talk.js): 사람마다 대사가 다 있고 · 일거리를 맡고 · 하고 · 받는다 · 친해진다
import { TALKERS, TALKER_IDS, BOND, jobOffer, takeJob, jobProgress, jobState, payJob, chatLine, greetLine, topicsFor, topicLine, bondOf, bondTier, jobGoal } from '../../public/js/data/talk.js';
let ok = true;
const fail = (m) => { ok = false; console.log('FAIL', m); };
for (const id of TALKER_IDS) {
  const P = TALKERS[id];
  if (!P.name || !P.first || !P.greet?.morning?.length || !P.greet?.day?.length || !P.greet?.night?.length) fail(`${id}: 인사`);
  if (P.chat?.length !== BOND.length || P.chat.some((c) => !c?.length)) fail(`${id}: 잡담이 친밀도마다 있어야 한다`);
  if (!P.rumor?.length || !P.unknown || !P.gift) fail(`${id}: 소문 · 모름 · 선물`);
  if (P.jobs?.length && (!P.job?.wait || !P.job?.done)) fail(`${id}: 일거리 대사`); // 테오는 일거리 대신 소문을 판다
  for (const k of P.jobs || []) if (!P.job[k]) fail(`${id}: 일거리 「${k}」 맡기는 대사`);
}
// 레벨마다 일거리가 나온다 (보수는 0보다 크다)
for (const lv of [1, 8, 15, 25, 35, 45]) {
  const s = { level: lv, seed: 7, time: { day: 3, min: 600 }, codex: { kills: {} }, bag: {}, climb: { best: lv }, gated: 1 };
  const offers = TALKER_IDS.map((id) => jobOffer(s, id)).filter(Boolean);
  if (offers.length < 4) fail(`Lv ${lv}: 일거리 ${offers.length}개`);
  for (const o of offers) if (!(o.gold > 0) || !(o.n > 0) || !jobGoal(o)) fail(`Lv ${lv}: ${JSON.stringify(o)}`);
}
// 맡기 → 하기 → 받기 → 오늘은 끝
const s = { level: 5, seed: 1, time: { day: 1, min: 600 }, codex: { kills: {} }, bag: {}, climb: { best: 5 }, gated: 1, gold: 0 };
const id = TALKER_IDS.find((k) => jobOffer(s, k)?.kind === 'kill'), o = jobOffer(s, id);
takeJob(s, o);
if (jobState(s, id) !== 'doing' || jobProgress(s, s.jobs[id]) !== 0) fail('맡은 직후');
s.codex.kills[o.mon] = 99;
if (jobState(s, id) !== 'ready') fail('다 한 뒤');
payJob(s, id);
if (jobState(s, id) !== 'rest' || !(s.gold > 0) || s.jobsDone !== 1) fail(`받은 뒤 ${jobState(s, id)} ${s.gold}`);
// 처음 만남 → 그다음은 시간 인사 · 잡담은 하루 한 번 친밀도
const g1 = greetLine(s, 'rune', 9).text, g2 = greetLine(s, 'rune', 9).text;
if (g1 !== TALKERS.rune.first || g2 === g1) fail('처음 인사');
for (let d = 1; d < 40; d++) { s.time.day = d; chatLine(s, 'rune'); chatLine(s, 'rune'); }
if (bondTier(bondOf(s, 'rune')) < 2) fail(`잡담 친밀도 ${bondOf(s, 'rune')}`);
if (topicsFor(s, 'chief').length < 3 || !topicLine(s, 'chief', 'tower').text) fail('이야기 주제');
console.log(ok ? 'TALK OK' : 'TALK FAIL');
process.exitCode = ok ? 0 : 1;
