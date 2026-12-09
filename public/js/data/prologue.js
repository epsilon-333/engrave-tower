// 첫걸음 (프롤로그 · 2026-12-09): 새 게임의 처음 30분. 다른 게임의 프롤로그처럼 장(章)을 차례로 넘기며 조작 · 핵 · 탑을 한 번씩 해 본다.
// 마치면 큰 마무리 화면이 뜨고, 그 뒤로 궁금한 것은 모험 안내서(data/guidebook.js)에서 따로 찾아본다.
// 장은 따로 상태를 두지 않고 튜토리얼 단계(s.tutorial)와 여정(s.journey)만 보고 정한다. 새 저장(s.npcJourney)만.

const kills = (s) => Object.values(s.codex?.kills || {}).reduce((a, n) => a + n, 0);

export const PROLOGUE = [
  { id: 'wake', name: '눈뜨기', goal: '집 밖으로 나가기' },
  { id: 'chief', name: '부름', goal: '촌장과 이야기하기' },
  { id: 'hunt', name: '첫 사냥', goal: '시작 평원의 몬스터 사냥', count: (s) => [Math.min(5, kills(s)), 5] },
  { id: 'altarEng', name: '첫 각인', goal: '공명 제단에서 핵 끼우기' },
  { id: 'door', name: '탑 문', goal: '각인의 탑 문 앞에 서기' },
  { id: 'f1', name: '첫 층', goal: '탑 1층 돌파' },
  { id: 'f5', name: '수호자', goal: '5층 수호자 쓰러뜨리기', count: (s) => [Math.min(5, s.climb?.best || 0), 5] },
];
export const PRO_N = PROLOGUE.length;

// 지금의 장: { i, ch } · 다 마쳤거나 프롤로그가 없는 저장이면 null
export function prologueNow(s) {
  if (!s?.npcJourney || s.prologue?.done || s.journey?.f5) return null;
  const T = s.tutorial;
  if (T && !T.done) return { i: Math.min(1, T.step || 0), ch: PROLOGUE[Math.min(1, T.step || 0)] };
  for (let i = 2; i < PRO_N; i++) if (!s.journey?.[PROLOGUE[i].id]) return { i, ch: PROLOGUE[i] };
  return null;
}
// 여정 하나가 첫걸음의 장인가 (끝낼 때 「첫걸음 n/7」로 알린다)
export const prologueIndex = (jid) => PROLOGUE.findIndex((c) => c.id === jid);
