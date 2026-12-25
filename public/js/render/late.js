// 처음 나오는 그림을 한 장면에 몰아 굽지 않는다 (2026-12-25 사용자: 렉) — 보스 기술 · 스킬이 처음 나올 때 20~60ms 씩 뚝 끊기던 것
//   한 장면에 CAP ms 넘게 구웠으면 빈 그림판만 먼저 내주고(c._late) 다음 장면 첫머리부터 이어 굽는다. 세계 판은 다 구워질 때까지 그 그림을 건너뛴다 → 한두 장면 늦게 나타날 뿐 그림은 같다
//   다른 그림판에 베끼거나 속을 읽으려 하면 그 자리에서 마저 굽는다 (softcanvas.js) · 그림을 굽다가 부른 다른 그림도 그 자리에서 다 굽는다
//   이어지는 장면(열쇠 끝의 번호가 하나 앞인 그림)이 이미 있으면 그동안 그것을 보여 준다 (c._like)
//   gen: () → 쉬는 곳마다 yield 하는 굽기. 언제 이어 구워도 같은 그림이어야 한다 (장면마다 바뀌는 값을 안에서 읽지 않는다)
const CAP = 5, Q = [], S = []; let ms = 0, deep = 0;
const run = (J, lim) => { if (J.on) return false; J.on = true; deep++; const t0 = performance.now(); let end = true; try { const it = (J.it ||= J.gen()); do { end = !!it.next().done; } while (!end && performance.now() - t0 < lim); } finally { deep--; J.on = false; ms += performance.now() - t0; if (end) J.c._late = J.c._like = null; } return end; };
export const spent = () => ms;                                   // 이 장면에 굽느라 쓴 시간
export const spend = (t) => { ms += t; };
// 굽는 동안 대신 보여 줄 그림: 아직이면 그 앞 그림으로 거슬러 간다 · 여덟 장까지만 (어쩌다 서로를 가리켜도 게임이 멈추지 않는다)
export const shown = (im) => { for (let i = 0; im && im._late && i < 8; i++) im = im._like; return im && !im._late ? im : null; };
// 앞 장면의 열쇠: 끝이 세 자리까지의 장면 번호일 때만 — 긴 소수에서 1을 빼면 제자리로 돌아와 그림이 저 자신을 가리켰다 (2026-12-25 · 80층에서 게임이 통째로 멈추던 것)
export const before = (key) => { const m = /^(.*[^\d.])(\d{1,3})$/.exec(key); return m && +m[2] > 0 ? m[1] + (m[2] - 1) : null; };
export const settle = (c) => { const J = c._late; if (J) run(J, 1e9); };
export const late = (c, gen) => { const J = { c, gen, it: null, on: false }; if (deep) { run(J, 1e9); return c; } if (ms < CAP && run(J, CAP - ms)) return c; c._late = J; Q.push(J); return c; };
// 곧 쓸 것을 한가할 때 미리 (gen 은 위와 같다 · 그림판 없이 셈만 해도 된다)
export const soon = (gen) => { S.push({ c: {}, gen, it: null, on: false }); };
// 장면 첫머리마다: 밀린 것을 이어 굽고 · 남으면 미리 구울 것을 조금
export const lateTick = () => { ms = 0; for (const [L, cap] of [[Q, CAP], [S, 1.6]]) while (L.length && ms < cap) { const J = L[0]; let end = true; try { end = L === Q && !J.c._late ? true : run(J, cap - ms); } catch (e) { console.error('late', e); } if (!end) break; L.shift(); } };
// 아주 큰 함수는 처음 부를 때 브라우저가 옮기느라 3~10ms 멈칫한다 → 첫 싸움 전에 한 번씩 헛불러 둔다 (무엇을 읽든 곧바로 멈추는 빈 껍데기를 넘겨서 아무 일도 일어나지 않는다)
const STOP = {}, no = () => { throw STOP; }, HUSK = new Proxy({}, { get: no, set: no, has: no });
export function* warmCode(list) { for (const o of list) { const P = Object.getPrototypeOf(o); for (const k of ['origOp', 'corePerk', 'attack0', 'killEnemy', 'castSkillId0', 'useSkill', 'drawOfx', 'motionPose', 'aoeFxFull', 'drawProj', 'origFx']) { const f = P[k]; if (typeof f !== 'function') continue; try { f.call(HUSK, HUSK, HUSK, HUSK); } catch { /* 늘 여기로 온다 */ } yield; } } }
