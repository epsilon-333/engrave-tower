// 모험 안내서 (2026-12-09): 첫걸음(프롤로그)에서 다 못 한 이야기를 따로 찾아 읽는 책. 다른 게임의 「튜토리얼 모음」 · 「사냥 수첩」처럼
// 해 보거나 만난 것만 열리고(open), 새로 열린 글은 점으로 알려 준다(s.gbSeen). 키는 L (settings.js KEY_ACTIONS)
// 글 속 [KeyG] 같은 표시는 지금 키 그림으로, [Mouse1] · [Mouse2]은 마우스 그림으로 바뀐다 (ui/guidebook.js)

import { SHELVED } from './unlocks.js';
const PARTY = !SHELVED.has('social'); // 길드 · 용병을 닫아 두면 그 글도 뺀다

const kills = (s) => Object.values(s.codex?.kills || {}).reduce((a, n) => a + n, 0);
const lv = (s) => s.level || 1;
const best = (s) => s.climb?.best || 0;
const lord = (s, n) => !!s.climb?.lords?.[n];
const J = (s, id) => !!s.journey?.[id];
const tip = (s, id) => !!s.tips?.[id];
const cores = (s) => Object.keys(s.coreLv || s.owned || {}).length;

export const GB_CATS = [
  ['basic', '기본 조작'], ['fight', '전투'], ['core', '핵과 각인'], ['tower', '각인의 탑'], ['grow', '성장'], ['island', '섬과 생활'], ['guild', '길드와 용병'],
].filter(([c]) => PARTY || c !== 'guild');

export const GUIDEBOOK = [
  // ── 기본 조작 ──
  { id: 'move', cat: 'basic', title: '이동과 구르기', open: () => true, body: [
    '[KeyW][KeyA][KeyS][KeyD]로 움직여요.',
    '[Space]를 누르면 움직이는 방향으로 굴러요. 구르는 중에도 맞으니 범위 밖으로 빠져나가세요.',
    '구르기는 몇 번 연달아 쓰면 잠깐 쉬어야 해요. 아껴 두었다가 큰 공격에 쓰세요.'] },
  { id: 'attack', cat: 'basic', title: '평타와 무기 기술', open: () => true, body: [
    '[Mouse1]은 평타예요. 무기마다 2~3타 콤보가 있어요.',
    '[Mouse2]은 무기 기술이에요. 무기 갈래마다 동작이 다르고, 평타 직후에 누르면 자연스럽게 이어져요.',
    '빠른 무기는 한 대가 약하고 느린 무기는 한 대가 세요. 1초 동안 주는 피해는 거의 같아요.'] },
  { id: 'talk', cat: 'basic', title: '말 걸기와 상호작용', open: (s) => !!s.tutorial?.done || tip(s, 'talk'), body: [
    '사람 · 문 · 상자 · 제단 앞에서 [KeyG]를 누르세요.',
    '머리 위에 「!」가 떠 있는 사람은 부탁할 일이 있어요. 「?」는 끝낸 일을 알리러 갈 사람이에요.',
    '퀘스트 창([KeyJ])에서 「따라가기」를 켜면 화면 가장자리의 노란 화살표가 길을 알려 줘요.'] },
  { id: 'windows', cat: 'basic', title: '창 단축키', open: () => true, body: [
    '[KeyC] 캐릭터 · [KeyI] 장비 · [KeyB] 가방 · [KeyK] 스킬 · [KeyJ] 퀘스트 · [KeyM] 지도 · [KeyL] 모험 안내서',
    '[Escape]를 누르면 창이 닫히고, 창이 없을 때는 메뉴가 열려요.'] },
  { id: 'keys', cat: 'basic', title: '키 바꾸기', open: () => true, body: [
    '[Escape] → 설정에서 모든 키를 원하는 대로 바꿀 수 있어요.',
    '안내에 나오는 키 그림도 바꾼 키를 따라가요.'] },

  // ── 전투 ──
  { id: 'tele', cat: 'fight', title: '빨간 범위', open: () => true, practice: true, body: [
    '적이 큰 공격을 하기 전에 땅에 빨간 범위나 선이 깔려요.',
    '범위가 차오르는 동안 밖으로 빠져나가거나 [Space]를 눌러 굴러 피하세요.',
    '보스일수록 범위가 넓고 준비가 짧아요. 처음 보는 기술은 일단 피하고 보세요.'] },
  { id: 'res', cat: 'fight', title: '자원', open: () => true, body: [
    '스킬([KeyQ][KeyE][KeyR][KeyF])은 체력 아래 막대의 자원을 써요. 스킬마다 쓰는 양이 달라요. 평타와 무기 기술은 자원을 쓰지 않아요.',
    '자원은 1초마다 조금씩 차고, 적을 쓰러뜨리면 더 차요. 보스와 싸울 때는 더 빨리 차요.',
    '자원을 모으는 스킬도 있어요. 자원 10만 쓰고 더 많이 돌려받는 대신 재사용이 길어요. 맞거나 피하거나 치명타가 터질 때 자원을 주는 각인도 있어요.'] },
  { id: 'heal', cat: 'fight', title: '회복', open: (s) => tip(s, 'potion') || tip(s, 'eat') || lv(s) >= 2, body: [
    '[KeyZ] 물약, [KeyH] 음식.',
    '가방에서 왼쪽에 있는 것부터 먹어요. 끌어서 자리를 바꾸면 순서도 바뀌어요.',
    '마시는 데 1초, 먹는 데 1.6초가 걸려요. 그동안 느려지고 공격도 못 해요. 맞으면 끊기지만 아이템은 남아요.',
    '탑 안에는 쉼터가 없어요. 오르기 전에 요리를 챙기세요.'] },
  { id: 'status', cat: 'fight', title: '상태 이상', open: (s) => kills(s) >= 10, body: [
    '화상 · 독 · 출혈은 시간이 지나며 피해를 줘요.',
    '냉기는 느려지고, 기절과 경직은 잠깐 움직일 수 없어요.',
    '저주는 겹칠수록 받는 피해가 늘고 주는 피해가 줄어요. 피해는 없지만 오래 두면 위험해요.'] },
  { id: 'traits', cat: 'fight', title: '몬스터 특성', open: (s) => kills(s) >= 20, body: [
    '몬스터마다 상대하는 요령이 하나씩 있어요.',
    '방패 든 적은 등 뒤를 노리세요. 치유사를 먼저 쓰러뜨리고, 죽은 척하는 적은 다시 일어나는지 확인하세요.',
    '폭탄 든 적과는 거리를 두세요.'] },
  { id: 'boss', cat: 'fight', title: '수호자와 주인', open: (s) => tip(s, 'boss') || best(s) >= 4, practice: true, body: [
    '탑의 5층마다 수호자, 10층마다 주인이 기다려요.',
    '보스는 거리와 상황을 보고 기술을 골라요. 큰 기술 뒤에는 빈틈이 생기니 그때 몰아치세요.',
    '수호자나 주인을 쓰러뜨리면 체력을 40% 되찾아요.'] },

  // ── 핵과 각인 ──
  { id: 'core', cat: 'core', title: '핵', open: (s) => !!s.flags?.firstEng || tip(s, 'pickup'), body: [
    '몬스터는 쓰러질 때 드물게 자기 핵을 떨궈요. 보통 몬스터 3%, 정예 10%, 보스 25%예요.',
    '주운 핵은 바로 내 것이 되고, 쓰러져도 잃지 않아요.',
    '어떤 핵은 그 몬스터만 떨궈요. 원하는 핵이 있으면 그 몬스터를 찾아가세요.'] },
  { id: 'altar', cat: 'core', title: '공명 제단과 각인', open: (s) => !!s.flags?.firstEng, body: [
    '핵은 공명 제단에서 칸에 끼워야 힘을 써요. 끼운 핵을 각인이라고 불러요.',
    '[KeyQ][KeyE][KeyR][KeyF] 칸의 각인은 그 키로 쓰는 스킬이 돼요. 스킬이 없는 각인은 능력치나 패시브를 줘요.',
    '탑 안에서는 각인을 바꿀 수 없어요. 오르기 전에 정해 두세요.'] },
  { id: 'load', cat: 'core', title: '부하', open: (s) => cores(s) >= 3 || lv(s) >= 5, body: [
    '각인마다 부하가 있고, 끼운 각인의 부하를 합한 값이 한도를 넘을 수 없어요.',
    '센 각인일수록 부하가 커요. 한도는 25예요. 오크 성지에서 보석으로 단련하면 5까지 더 늘어요.'] },
  { id: 'weaponfit', cat: 'core', title: '무기와 스킬', open: (s) => !!s.flags?.firstEng && lv(s) >= 3, body: [
    '스킬은 그 동작을 할 수 있는 무기를 들어야 써요. 베기는 칼 · 도끼 · 창, 쏘기는 활 · 바람총, 마법은 지팡이 · 마도서처럼요.',
    '몸 기술 · 외침 · 회복은 무기와 상관없어요.',
    '지금 무기로 못 쓰는 칸은 화면 아래에서 어둡게 보여요.'] },
  { id: 'fuse', cat: 'core', title: '핵 승급', open: (s) => lv(s) >= 6 || Object.values(s.coreBag || {}).some((b) => (b || []).reduce((a, n) => a + n, 0) >= 2), body: [
    '같은 핵을 또 주우면 가방에 쌓여요.',
    '내 집 작업대나 용의 둥지에서 별 수가 같은 똑같은 핵 둘을 올리면 별이 하나 늘어요. 별은 다섯까지예요.',
    '별이 늘면 그 스킬이나 능력에 새 힘이 붙어요. 다음 별에 무엇이 붙는지는 올려 봐야 알아요.'] },
  { id: 'hidden', cat: 'core', title: '숨은 각인', open: (s) => best(s) >= 20 || Object.keys(s.hidden || {}).length > 0, body: [
    '얻는 방법을 알려 주지 않는 각인이 있어요. 아주 세지만 부하도 커요.',
    '한 번에 해내기 어려운 일을 해내거나, 일부러 노려야만 쌓이는 일을 하면 얻게 돼요.'] },

  // ── 각인의 탑 ──
  { id: 'towerRule', cat: 'tower', title: '탑의 규칙', open: (s) => J(s, 'door') || !!s.flags?.towerSeen, body: [
    '층마다 적을 모두 쓰러뜨리면 다음 층으로 가는 문이 열려요.',
    '탑 안에는 상점 · 제단 · 쉼터가 없어요. 회복은 요리와 물약으로만 해요.',
    '쓰러지면 바깥으로 돌아와요. 10층마다 주인을 쓰러뜨리면 체크포인트예요.'] },
  { id: 'float', cat: 'tower', title: '허공과 부양 물약', open: (s) => lord(s, 5), body: [
    '51층부터는 떠 있는 섬이에요. 섬 밖 허공에 빠지면 탑 밖으로 떨어지고, 그 등반은 거기서 끝나요.',
    '부양 물약을 마시면 허공 위에 15초 동안 떠 있을 수 있어요. 땅에 서 있는 동안은 시간이 줄지 않고, 남은 시간은 머리 위 깃털로 보여요.',
    '수호자와 주인이 있는 층에서는 효력이 없어요. 마탑(마법사 성지)의 가게에서 팔아요.'] },
  { id: 'unlock', cat: 'tower', title: '탑을 오르면 열리는 곳', open: (s) => lord(s, 1), body: [
    '10층마다 주인을 쓰러뜨리면 섬의 새 지역과 할 일이 열려요.',
    '지도([KeyM])에서 밝아진 곳이 새로 갈 수 있는 곳이에요.'] },
  { id: 'teacher', cat: 'tower', title: '스승의 방', open: (s) => lord(s, 4), body: [
    '40층 주인을 쓰러뜨린 무기의 스승이 탑 문 앞의 스승의 방에 나타나요.',
    '스승은 자기 무기와 스킬로 싸워요. 이기면 그 스승의 각인을 얻어요. 져도 죽지는 않아요.'] },
  { id: 'oath', cat: 'tower', title: '서약', open: (s) => lord(s, 5), body: [
    '50층을 넘으면 탑 문 앞에서 서약을 걸 수 있어요.',
    '서약을 걸면 더 어렵게 오르는 대신, 기록에 서약 점수가 남아요.'] },

  // ── 성장 ──
  { id: 'level', cat: 'grow', title: '레벨과 도감', open: (s) => tip(s, 'level') || lv(s) >= 2, body: [
    '레벨은 사냥 경험치가 아니라 도감으로 올라요.',
    '처음 잡은 몬스터(1 · 5 · 15마리째), 처음 가 본 곳, 처음 낚은 물고기가 모두 도감에 남아요.',
    '막히면 안 가 본 곳을 돌아다녀 보세요.'] },
  { id: 'stats', cat: 'grow', title: '스탯', open: (s) => tip(s, 'points') || lv(s) >= 2, body: [
    '레벨이 오르면 스탯 포인트를 받아요. [KeyC] 캐릭터 창에서 나눠요.',
    '근력 · 마력은 공격, 민첩은 공격 속도와 회피, 체력은 최대 체력, 감각은 치명타, 정신은 시전 시간과 상태 이상 저항이에요.',
    '근력은 물리 피해를, 마력은 마법 피해를 조금 덜 받게 해 줘요.'] },
  { id: 'gear', cat: 'grow', title: '장비와 강화', open: (s) => lv(s) >= 3 || J(s, 'forge'), body: [
    '[KeyI] 장비 창에서 무기 · 보조무기 · 방어구 · 장신구를 바꿔요.',
    '무기는 누구나 무엇이든 들 수 있어요. 무기 갈래마다 평타와 무기 기술이 달라요.',
    '대장간에서 강화하면 한 단계마다 모든 피해가 6%씩 올라요.'] },

  // ── 섬과 생활 ──
  { id: 'map', cat: 'island', title: '지도와 지역', open: (s) => tip(s, 'map') || J(s, 'hunt') || lv(s) >= 2, body: [
    '[KeyM]으로 섬 지도를 열어요.',
    '지역 이름 아래에 권장 레벨이 있어요. 탑을 오를수록 갈 수 있는 지역이 늘어나요.'] },
  { id: 'gather', cat: 'island', title: '채집', open: (s) => lv(s) >= 3, body: [
    '바위 · 나무 앞에서 [KeyG]를 누르고 있으면 캐고 베요.',
    '모은 재료는 장비 강화와 요리에 써요.'] },
  { id: 'fish', cat: 'island', title: '낚시', open: (s) => best(s) >= 5 || Object.keys(s.fishLog || {}).length > 0, body: [
    '물가에서 [KeyG]로 낚싯대를 던지세요. 「!」가 뜨면 바로 [Mouse1]이에요.',
    '물마다 사는 물고기가 달라요. 강 · 호수 · 바다 · 늪을 돌아다녀 보세요.'] },
  { id: 'cook', cat: 'island', title: '요리', open: (s) => Object.keys(s.fishLog || {}).length > 0 || Object.keys(s.dishLog || {}).length > 0, body: [
    '잡은 물고기와 작물은 내 집 부엌에서 요리해요.',
    '요리마다 회복량과 붙는 힘이 달라요. 탑에 오르기 전에 넉넉히 챙기세요.'] },
  { id: 'farm', cat: 'island', title: '농사', open: (s) => lord(s, 2), body: [
    '내 집 앞 밭을 갈고, 씨앗을 심고, 물을 주면 자라요.',
    '[KeyX]로 심을 씨앗을 골라요.'] },
  { id: 'sanct', cat: 'island', title: '종족 성지', open: (s) => lord(s, 1) || J(s, 'sanct'), body: [
    '종족마다 성지가 있어요. 의뢰를 하고 선물을 하면 친해지고, 그 땅의 물건과 무기를 살 수 있어요.',
    '내 종족 성지의 일일 의뢰를 끝내면 종족 스킬의 핵을 받아요.'] },
  { id: 'dungeon', cat: 'island', title: '던전', open: (s) => lv(s) >= 8, body: [
    '섬 곳곳의 던전에는 그곳에만 사는 우두머리가 있어요. 우두머리가 떨구는 핵도 그곳에서만 나와요.',
    '깊이 내려갈수록 몬스터가 세지고, 처음 정복하면 보상을 받아요.'] },

  // ── 길드와 용병 ──
  { id: 'guild', cat: 'guild', title: '길드', open: (s) => lord(s, 1) || !!s.guild, body: [
    '왕도 처형장 광장 옆 길드 회관에서 3000골드로 길드를 세울 수 있어요.',
    '탑 · 던전 · 성지 의뢰를 하면 명성이 쌓여요. 명성이 기준을 넘으면 골드를 내고 길드 등급을 올려요.'] },
  { id: 'merc', cat: 'guild', title: '용병', open: (s) => !!s.guild, body: [
    '길드 회관이나 용병소에서 용병과 계약해요. 길드 등급이 높을수록 많이 데려갈 수 있어요.',
    '용병은 핵 없이 와요. 「선물」로 핵을 나눠 주면 그 스킬을 써요(넷까지). 내 핵은 그대로 남아요.',
    '용병과 함께 오르면 적도 많아지고 세져요. 용병에게 맡기지 말고 같이 싸우세요.'] },
].filter((e) => PARTY || e.cat !== 'guild');

// 지금 읽을 수 있는 글 · 아직 안 읽은 새 글
export const gbOpen = (s) => GUIDEBOOK.filter((e) => { try { return e.open(s); } catch { return false; } });
export const gbNew = (s) => gbOpen(s).filter((e) => !s.gbSeen?.[e.id]);
