// 엘프 스킬 핵 단계 (손으로 하나씩 · 형식은 data/skillstage.js)
export const ELF = {
  // 바람 걸음: 돌풍 → 잔상 화살 → 내리며 셋을 쏜다 → 질풍 잔상 (sim/handstage.js)
  windStep: { th: 'wind',
    2: { name: '떠나는 돌풍', d: '떠난 자리에 돌풍 · 공격력 40% · 밀쳐 냄', en: ['Parting Gust', 'A gust bursts where you left · 40% attack · Knockback'] },
    3: { name: '잔상 화살', d: '떠난 자리의 잔상이 가까운 적에게 화살을 쏜다 · 공격력 75%', en: ['Afterimage Shot', 'Your afterimage looses an arrow at the nearest enemy · 75% attack'] },
    4: { name: '내리며 쏘기', d: '내리며 가까운 적 셋에게 한 발씩 · 하나에 공격력 65%', en: ['Landing Volley', 'Looses an arrow at up to three nearby enemies as you land · 65% attack each'] },
    5: { name: '질풍 잔상', d: '지나온 길에 잔상 셋이 남아 일제히 쏜다 · 하나에 공격력 60%', en: ['Gale Afterimages', 'Three afterimages left along your path fire together · 60% attack each'] },
  },
  // 덩굴 속박: 가시 덩굴 → 조여 터진다 → 뿌리가 번진다 → 세계수 뿌리 (sim/handstage.js)
  vineSnare: { th: 'petal',
    2: { name: '가시 덩굴', d: '묶인 적을 감은 덩굴에 가시가 돋는다 · 0.5초마다 공격력 25%', en: ['Thorned Vines', 'Thorns sprout on the vines binding enemies · 25% attack every 0.5s'] },
    3: { name: '조이는 덩굴', d: '풀릴 때 덩굴이 조여 터진다 · 공격력 100%', en: ['Crushing Vines', 'The vines crush as they release · 100% attack'] },
    4: { name: '번지는 뿌리', d: '묶인 적에게서 뿌리가 곁의 적에게 번져 1.2초 묶는다 · 공격력 60%', en: ['Spreading Roots', 'Roots crawl from bound enemies to nearby ones, binding them for 1.2s · 60% attack'] },
    5: { name: '세계수 뿌리', d: '거대한 뿌리가 솟아 적을 들어 올렸다 내리꽂는다 · 공격력 390% · 2.6초 묶음', en: ['World Tree Roots', 'Giant roots burst out, lifting enemies and slamming them down · 390% attack · Binds for 2.6s'] },
  },
  // 자연의 분노: 가시 덤불 → 번지는 가시 → 꽃가루 독 → 가시나무 (sim/handstage.js)
  natureWrath: { th: 'petal',
    2: { name: '가시 덤불', d: '그 자리에 가시 덤불이 3초 남는다 · 느려지고 0.5초마다 공격력 12%', en: ['Bramble', 'A bramble remains for 3s · Slows · 12% attack every 0.5s'] },
    3: { name: '번지는 가시', d: '가시가 바깥으로 번져 솟는다 · 공격력 60%', en: ['Spreading Thorns', 'Thorns spread outward and burst up · 60% attack'] },
    4: { name: '꽃의 분노', d: '맞은 적 머리에 꽃이 피었다 터진다 · 공격력 45% · 독 3중첩', en: ['Wrathful Bloom', 'Flowers bloom on enemies hit and burst · 45% attack · 3 poison stacks'] },
    5: { name: '가시나무', d: '거대한 가시나무가 솟아 가지로 사방을 꿰뚫는다 · 공격력 320% · 독 3중첩 · 1.5초 묶음', en: ['Thorn Tree', 'A giant thorn tree erupts and its branches pierce in every direction · 320% attack · 3 poison stacks · Binds for 1.5s'] },
  },
  // 관통 화살: 쇠 화살촉 → 꿰뚫을수록 세진다 → 꿰인 적을 끌고 간다 → 거대 쇠뇌살 (sim/handstage.js)
  pierceArrow: { th: 'metal',
    2: { name: '쇠 화살촉', d: '화살이 더 빠르다 · 꿰뚫을 때마다 충격 · 피해 +20%', en: ['Steel Arrowhead', 'Faster arrow · Impact on each pierce · +20% damage'] },
    3: { name: '연속 관통', d: '꿰뚫을 때마다 다음 적에게 피해 +30%', en: ['Chain Pierce', '+30% damage to each next enemy pierced'] },
    4: { name: '꿰어 가기', d: '꿰인 적을 끝까지 끌고 가 떨군다 · 공격력 50% · 0.6초 기절', en: ['Skewer', 'Drags pierced enemies to the end and drops them · 50% attack · 0.6s stun'] },
    5: { name: '거대 쇠뇌살', d: '거대한 쇠뇌살이 적을 꿰어 끝에 박는다 · 박힌 자리 충격 · 1.5초 기절', en: ['Ballista Bolt', 'A giant bolt skewers enemies and pins them at the end · Impact where it lands · 1.5s stun'] },
  },
  // 화살비: 꽂히는 비 → 화살밭 → 무거운 넷째 비 → 하늘을 덮는 비 (sim/handstage.js)
  arrowRain: { th: 'metal',
    2: { name: '꽂히는 비', d: '화살이 땅에 꽂힌다 · 피해 +15%', en: ['Piercing Rain', 'Arrows stick in the ground · +15% damage'] },
    3: { name: '화살밭', d: '꽂힌 화살 위의 적은 느려지고 찔린다 · 공격력 15%', en: ['Arrow Field', 'Enemies among the stuck arrows are slowed and pricked · 15% attack'] },
    4: { name: '무거운 비', d: '무거운 화살이 한 번 더 쏟아진다 · 공격력 85% · 0.4초 기절', en: ['Heavy Rain', 'Heavy arrows rain down once more · 85% attack · 0.4s stun'] },
    5: { name: '하늘을 덮는 비', d: '그림자가 넓게 드리우고 비가 휩쓸고 지나간다 · 공격력 85% 다섯 번 · 화살밭', en: ['Sky-Darkening Rain', 'A wide shadow falls and the rain sweeps across · 85% attack five times · Arrow field'] },
  },
  // 조준: 표식 → 길게 → 첫 화살 → 끝날 때 화살 폭풍
  aimedShot: { th: 'wind',
    2: { name: '매의 눈', d: '가장 가까운 적에게 조준 표식 · 잠기면 화살이 꽂힌다 · 공격력 60%', en: ['Hawk Eye', 'Locks a sight on the nearest foe · An arrow strikes once locked · 60% attack'] },
    3: { name: '긴 조준', d: '조준 시간 1.4배', en: ['Long Aim', '1.4x duration'], dur: 1.4 },
    4: { name: '셋을 겨눈다', d: '표식 셋 · 잠기면 하나에 화살 · 공격력 70%', en: ['Triple Sight', 'Three sights · An arrow for each once locked · 70% attack'] },
    5: { name: '필중', d: '표식 다섯 · 잠기면 굵은 화살이 꿰어 박힌다 · 하나에 공격력 160% · 기절 0.5초', en: ['Sure Shot', 'Five sights · Heavy arrows pin each target once locked · 160% attack each · Stuns for 0.5s'] },
  },

  // 질풍 사격: 바람 꼬리 → 바람 칼날 → 굵은 바람 화살 하나(진화) → 질풍 줄기 (2026-12-16 사용자 · 동작은 sim/skillstage.js RUN.galeShot)
  galeShot: { th: 'wind',
    2: { name: '바람 꼬리', d: '화살이 더 빠르고 바람 꼬리를 끈다 · 피해 +15%', en: ['Wind Tail', 'Arrows fly faster, trailing wind · +15% damage'] },
    3: { name: '바람 칼날', d: '화살을 감아 도는 바람 칼날이 곁의 적도 벤다 · 공격력 45%', en: ['Wind Blades', 'Wind blades coiling around each arrow cut nearby enemies · 45% attack'] },
    4: { name: '질풍 한 줄기', d: '화살 다섯이 꼬여 굵은 바람 화살 하나가 된다 · 지나가며 곁의 적을 끌어당긴다', en: ['Gale Spear', 'The five arrows twist into one thick wind arrow · Pulls in enemies along its path'] },
    5: { name: '폭풍 관통', d: '굵은 바람 줄기가 곧게 뻗고 둘레를 도는 회오리가 적을 빨아들인다 · 지나간 땅이 파인다', en: ['Storm Lance', 'A thick wind beam shoots straight out as a whirlwind around it pulls enemies in · Gouges the ground it passes'] },
  },
  // 정령 부르기: 바람 → 오래 → 축복 → 정령 폭풍
  summonSpirit: { th: 'wind',
    2: { name: '정령의 인사', d: '정령이 가까운 적 셋을 꿰뚫으며 날아온다 · 하나에 공격력 50% · 그 속성', en: ['Spirit Greeting', 'The spirit darts through three nearby foes on arrival · 50% attack each · Its element'] },
    3: { name: '오래 머문다', d: '정령이 1.4배 오래 머문다 · 꿰뚫기 공격력 60%', en: ['Long Stay', 'The spirit stays 1.4x longer · Darts deal 60% attack'], dur: 1.4 },
    4: { name: '계약 문양', d: '발밑에 계약 문양이 차올라 터진다 · 공격력 80% · 밀쳐 냄', en: ['Pact Sigil', 'A pact sigil fills beneath you and bursts · 80% attack · Knockback'] },
    5: { name: '정령왕 강림', d: '그 속성의 정령왕이 하늘에서 내리꽂힌다 · 공격력 190% · 기절 0.8초 · 이어서 90%', en: ['Spirit Lord Descent', 'The spirit lord of that element crashes down from the sky · 190% attack · Stuns for 0.8s · Then 90%'] },
  },

  // 정령 강화: 물의 장막 → 길게 → 물보라 → 해일
  spiritEmpower: { th: 'water',
    2: { name: '물의 장막', d: '쓸 때 물 막이 몸을 감싼다 · 보호막 (최대 체력 10%)', en: ['Water Veil', 'Water wraps around you on use · Shield (10% max health)'] },
    3: { name: '긴 강화', d: '강해지는 시간 1.4배', en: ['Long Empowerment', '1.4x duration'], dur: 1.4 },
    4: { name: '물줄기', d: '정령이 가까운 적 셋에게 물줄기를 뿜는다 · 하나에 공격력 70% · 밀쳐 냄', en: ['Water Jets', 'The spirit blasts three nearby foes with jets of water · 70% attack each · Knockback'] },
    5: { name: '정령의 샘', d: '물줄기에 이어 겨눈 쪽으로 땅이 지그재그로 차례차례 물기둥을 뿜는다 · 하나에 공격력 75% · 기절 0.6초', en: ['Spirit Spring', 'After the water jets, geysers erupt one after another in a zigzag toward your aim · 75% attack each · Stuns for 0.6s'] },
  },

  // 정령의 품: 굳은 품 → 길게 → 유리 가시 → 깨지는 품
  spiritGuard: { th: 'forest',
    2: { name: '감싸는 잎', d: '잎이 몸을 감고 돈다 · 보호막 (최대 체력 10%)', en: ['Wrapping Leaves', 'Leaves swirl around you · Shield (10% max health)'] },
    3: { name: '긴 품', d: '감싸는 시간 1.4배', en: ['Long Embrace', '1.4x duration'], dur: 1.4 },
    4: { name: '되돌리는 품', d: '품이 풀릴 때 잎이 사방으로 밀어낸다 · 공격력 80%', en: ['Returning Embrace', 'When the embrace ends, leaves burst outward · 80% attack · Knockback'] },
    5: { name: '정령의 고치', d: '쓸 때 잎이 터져 밀어낸다(80%) · 꽃잎 고치에 싸였다가 열리며 꽃잎 칼날이 나선으로 퍼진다 · 하나에 공격력 50% · 가운데 120%', en: ['Spirit Cocoon', 'Leaves burst outward on use (80%) · A petal cocoon closes, then opens, spiraling petal blades outward · 50% attack each · 120% at the center'] },
  },

  // 생기 흡수: 생기 실 → 끌어당긴다 → 거둔 생기가 터진다 → 세계수의 숨 (sim/handstage.js)
  spiritAbsorb: { th: 'petal',
    2: { name: '생기 실', d: '빨아들일 때마다 적 하나에 체력 0.5% 회복', en: ['Life Threads', 'Restores 0.5% health per enemy each pulse'] },
    3: { name: '끌어당기는 숨', d: '범위 1.3배 · 적을 내 쪽으로 끌어당긴다', en: ['Drawing Breath', '1.3x area · Pulls enemies toward you'] },
    4: { name: '생기 폭발', d: '끝날 때 거둔 생기가 터진다 · 공격력 90%', en: ['Life Burst', 'The gathered life bursts when it ends · 90% attack'] },
    5: { name: '세계수의 숨', d: '뿌리가 사방으로 번져 묶고 크게 빨아들인다 · 공격력 580% · 체력 회복', en: ['World Tree Breath', 'Roots spread out to bind and drain deeply · 580% attack · Restores health'] },
  },
  // 정령의 화살: 정령 꼬리 → 곁을 나는 정령 → 정령 셋으로 갈라진다 → 날개 단 화살이 되돌아온다 (sim/handstage.js)
  spiritArrow: { th: 'wind',
    2: { name: '정령 꼬리', d: '화살이 정령 빛을 끈다 · 피해 +15%', en: ['Spirit Trail', 'The arrow trails spirit light · +15% damage'] },
    3: { name: '정령 동행', d: '곁을 나는 정령이 꿰인 적을 한 번 더 친다 · 공격력 35%', en: ['Spirit Escort', 'A spirit flying alongside strikes each pierced enemy again · 35% attack'] },
    4: { name: '갈라지는 정령', d: '화살이 멈춘 곳에서 정령 셋이 적을 쫓는다 · 하나에 공격력 60%', en: ['Splitting Spirits', 'Three spirits chase enemies from where the arrow stops · 60% attack each'] },
    5: { name: '정령의 날개', d: '날개 단 화살이 끝에서 되돌아와 다시 꿰뚫는다 · 공격력 130%', en: ['Spirit Wings', 'The winged arrow returns from the end and pierces again · 130% attack'] },
  },
  // 정령 폭발: 정령 셋 → 끌어모은다 → 정령 물결 → 네 정령 강림 (sim/handstage.js)
  spiritBurst: { th: 'holy',
    2: { name: '튀는 정령', d: '터질 때 작은 정령 셋이 적을 쫓아간다 · 하나에 공격력 35%', en: ['Leaping Spirits', 'Three small spirits chase enemies when it bursts · 35% attack each'] },
    3: { name: '모이는 바람', d: '터지기 전에 둘레의 적을 끌어모은다 · 피해 +15%', en: ['Gathering Wind', 'Pulls nearby enemies in before bursting · +15% damage'] },
    4: { name: '정령 물결', d: '정령들이 고리로 퍼져 나간다 · 공격력 60%', en: ['Spirit Wave', 'Spirits spread out in a ring · 60% attack'] },
    5: { name: '네 정령 강림', d: '불 · 물 · 바람 · 숲 정령이 사방에서 달려와 부딪친다 · 공격력 190%', en: ['Four Spirits Descend', 'Fire, water, wind and forest spirits charge in from all sides and collide · 190% attack'] },
  },
  // 밀쳐내기 화살: 바람 터짐 → 벽에 박기 → 날아간 적이 다른 적을 친다 → 공성 화살 (sim/handstage.js)
  pushArrow: { th: 'wind',
    2: { name: '바람 터짐', d: '맞은 자리에서 바람이 터져 곁의 적도 민다 · 공격력 40%', en: ['Wind Burst', 'Wind bursts where it hits, pushing nearby enemies too · 40% attack'] },
    3: { name: '벽에 박기', d: '밀려난 적이 벽에 부딪히면 공격력 100% · 1.2초 기절', en: ['Wall Slam', 'Enemies knocked into a wall take 100% attack · 1.2s stun'] },
    4: { name: '부딪히는 몸', d: '날아간 적이 다른 적을 쳐서 함께 날려 보낸다 · 공격력 60%', en: ['Bowling', 'Flying enemies crash into others and send them flying · 60% attack'] },
    5: { name: '공성 화살', d: '앞의 적을 모두 밀고 가 끝에 처박는다 · 공격력 160% · 1.4초 기절', en: ['Siege Arrow', 'Plows every enemy ahead and slams them at the end · 160% attack · 1.4s stun'] },
  },
  // 천공의 한 발: 별빛 흉터 → 뒤따르는 화살 → 하늘에서 화살 → 천공 낙하 (sim/handstage.js)
  skyPiercer: { th: 'holy',
    2: { name: '별빛 흉터', d: '지나간 땅이 빛으로 탄다 · 0.5초마다 공격력 6%', en: ['Starlight Scar', 'The ground it passes burns with light · 6% attack every 0.5s'] },
    3: { name: '뒤따르는 화살', d: '빛 화살 셋이 같은 길을 뒤따른다 · 하나에 공격력 10%', en: ['Following Arrows', 'Three light arrows follow the same path · 10% attack each'] },
    4: { name: '천공의 비', d: '지나간 길에 하늘에서 화살 일곱이 꽂힌다 · 하나에 공격력 12%', en: ['Heaven Rain', 'Seven arrows plunge from the sky along the path · 12% attack each'] },
    5: { name: '천공 낙하', d: '하늘로 쏜 한 발이 거대한 빛 화살이 되어 내리꽂힌다 · 공격력 150% · 0.8초 기절', en: ['Heavenfall', 'The arrow shot skyward plunges back as a giant arrow of light · 150% attack · 0.8s stun'] },
  },
};
