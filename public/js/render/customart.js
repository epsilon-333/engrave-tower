// 직접 그린 도트: 0x72 시트에 없는 모습(돌 골렘, 후드 암살자, 대검). 불 용인족 · 불 용은 assets/custom 의 PNG
// 글자 한 칸 = 픽셀 하나. 아틀라스에 base_idle_anim_f0~3 / base_run_anim_f0~3 으로 등록한다.

// 골렘족: 왼쪽 절반만 그리고 좌우 대칭으로 펼친다 (12칸 → 24칸)
const GOLEM_HALF = [
  '.........KKK',
  '........KgGG',
  '........KGEG',
  '........KGGd',
  '..KKKKKKKddd',
  '.KggGGKKGGGG',
  '.KgGGGdKgGGG',
  '.KGGGdKKGGGc',
  '.KKdddKgGGcc',
  'KgGGKKgGGGGc',
  'KGGdKKGGMGGG',
  'KGGdKKGGGGGd',
  'KGMdK.KdGGdd',
  'KgGdK.KKdddK',
  'KggGdK.KGGGd',
  'KGGGGdK.KGGd',
  '.KdddK..KddK',
  '......KgGdK.',
  '......KGGdK.',
  '......KGGdK.',
  '.....KgGGdK.',
  '.....KKKKKK.',
];
const GOLEM_PAL = {
  K: '#1a1614', G: '#8a8478', g: '#b4ac9a', d: '#5e584e', M: '#5f7f3c', E: '#7ae8ff', c: '#ffb04a',
};

// 암살자: 후드를 푹 눌러쓴 작은 도적. 0x72 캐릭터처럼 큰 머리 · 짙은 외곽선 · 단순한 면
const ASSASSIN = [
  '.....KKKKK......',
  '...KKhHHHHKK....',
  '..KhHHHHHHHHK...',
  '.KhHHHHHHHHHHK..',
  '.KhHHHHHHHHHHK..',
  'KhHHHHHHHHHHHHK.',
  'KhHHHKKKKKKKHHK.',
  'KhHHKSSSSSSSKHK.',
  'KhHHKSESSSESKHK.',
  'KhHHKSESSSESKHK.',
  '.KhHHKKKKKKKHK..',
  '..KKMMMMMMMMKK..',
  '..KCcCCCCMmCcK..',
  '..KgKCCCCCCKgK..',
  '...KCBBbbBBCK...',
  '...KCcCCCCcCK...',
  '...KLLKKKLLK....',
  '...KFFK.KFFK....',
  '..KFFFK.KFFFK...',
];
const ASSASSIN_PAL = {
  K: '#1b1626', h: '#5e588a', H: '#3e3a5e', S: '#100d18', E: '#f0f6ff', C: '#302c48', c: '#4a4468',
  M: '#7a2838', m: '#a8364a', g: '#3a3248', B: '#5a3e2a', b: '#e0b860', L: '#262234', F: '#4a3628',
};

// 용창: 손잡이가 아래인 세로 그림. 불꽃 모양 창날 · 금색 가드 · 붉은 자루와 금띠
const DRAGON_SPEAR = [
  '...K...',
  '..KwK..',
  '..KwK..',
  '.KwWsK.',
  '.KwWsK.',
  'KrwWsrK',
  'KrwWsrK',
  '.KwWsK.',
  '..KWK..',
  'KKKGKKK',
  'KgGGGgK',
  '.KKGKK.',
  ...Array(5).fill('..KRK..'),
  '..KgK..',
  ...Array(5).fill('..KRK..'),
  '..KgK..',
  ...Array(4).fill('..KRK..'),
  '..KdK..',
  '..KgK..',
  '...K...',
];
const DRAGON_SPEAR_PAL = { K: '#1a0c0a', w: '#f4f6ff', W: '#b8c0d0', s: '#6a7284', r: '#e8482a', g: '#ffe08a', G: '#c89a3a', R: '#a8281a', d: '#6a1410' };

// 대검: 손잡이가 아래인 세로 그림 (0x72 무기와 같은 방향). 날 5칸 · 가운데 홈 · 넓은 가드
const GREATSWORD = [
  '....K....',
  '...KwK...',
  '..KwWsK..',
  ...Array(26).fill('.KwWfWsK.'),
  '.KwWWWsK.',
  'KKKKKKKKK',
  'KgGGGGGgK',
  '.KKKKKKK.',
  '...KhK...',
  '...KHK...',
  '...KhK...',
  '...KHK...',
  '..KpPpK..',
  '...KKK...',
];
const GREATSWORD_PAL = { K: '#16141c', w: '#f4f6ff', W: '#b8c0d0', s: '#6a7284', f: '#8a92a6', g: '#ffe08a', G: '#c89a3a', h: '#6a4a30', H: '#4a3020', p: '#ffe08a', P: '#c89a3a' };

// 도끼창: 창날 + 한쪽 도끼날 + 반대쪽 갈고리, 금빛 고리, 긴 자루
const HALBERD = [
  '.....K.....', '....KwK....', '....KwK....', '...KwWsK...', '...KwWsK...', '...KwWsK...', '....KWK....',
  '...KKGKKK..', '..KsKGKwwK.', '.KssKGKwWWK', 'KssKKGKwWWK', '.KssKGKwWWK', '..KsKGKwwK.', '...KKGKKK..', '....KGK....',
  ...Array(6).fill('....KRK....'), '....KrK....', ...Array(6).fill('....KRK....'), '....KrK....', ...Array(5).fill('....KRK....'), '....KgK....', '.....K.....',
];
const HALBERD_PAL = { K: '#16141c', w: '#f4f6ff', W: '#b8c0d0', s: '#6a7284', G: '#c89a3a', R: '#8a5a32', r: '#5a3a22', g: '#c89a3a' };
// 낫: 자루 위에서 왼쪽으로 휘어 내려오는 긴 날 (안쪽 날이 빛난다)
const SCYTHE = [
  '....KKKKKKK...', '..KKsssssssKK.', '.KssWWWWWWWWKK', 'KsWWWWWWWWWWGK', 'KWwwwwwwwwwKGK', 'KwKKKKKKKKKKRK', 'KK.........KRK',
  ...Array(10).fill('...........KRK'), '...........KrK', ...Array(10).fill('...........KRK'), '...........KrK', ...Array(3).fill('...........KRK'), '...........KgK', '............K.',
];
const SCYTHE_PAL = { K: '#16141c', w: '#f4f6ff', W: '#b8c0d0', s: '#6a7284', G: '#c89a3a', R: '#8a5a32', r: '#5a3a22', g: '#c89a3a' };
// 석궁 (가로, 오른쪽이 앞): 나무 개머리 · 쇠 활대 · 방아쇠
const CROSSBOW = [
  '................KK..', '...............KwK..', '..............KwK...', 'KKKKKKKKKKKKKKKWKKK.', 'KRRRRRRRRRRRRRGGGGsK', 'KrrrrrKKKKKKKKKWKKK.', '.KrrK..KK.....KwK...', '..KK...KK......KwK..', '................KK..',
];
const CROSSBOW_PAL = { K: '#16141c', w: '#f4f6ff', W: '#b8c0d0', s: '#6a7284', G: '#c89a3a', R: '#a0703e', r: '#6a4024' };
// 부메랑: V 모양 나무 날개, 가운데 띠
const BOOMERANG = ['KK........KK', 'KwK......KwK', 'KWwK....KwWK', '.KWwK..KwWK.', '..KWwKKwWK..', '...KWbbWK...', '....KKKK....'];
const BOOMERANG_PAL = { K: '#1a1410', w: '#e8c890', W: '#b8844a', b: '#c84a3a' };
// 채찍 손잡이 (가죽 감은 자루 + 금빛 끝)
const WHIP = ['.KK.', 'KwbK', 'KbbK', 'KbBK', 'KbbK', 'KbBK', 'KbbK', 'KbBK', 'KGGK', '.KK.'];
const WHIP_PAL = { K: '#1a1410', w: '#a07a52', b: '#6a4a2a', B: '#4a3018', G: '#c89a3a' };
// 마도서 (닫힌 책): 표지 · 금장 · 책장
const TOME = ['.KKKKKKKK.', 'KRRRRRRRpK', 'KRgRRRRgpK', 'KRRRGGRRpK', 'KRRGRRGRpK', 'KRRRGGRRpK', 'KRgRRRRgpK', 'KRRRRRRRpK', 'KRRRRRRRpK', 'KrrrrrrrpK', '.KKKKKKKK.'];
const TOME_PAL = { K: '#16141c', R: '#7a3a8a', r: '#5a2a6a', g: '#e8c060', G: '#ffe08a', p: '#f4ecd8' };

// 보주 (구슬 아이콘 · 손에 들면 renderer가 따로 그린다) · 너클 (주먹 장갑 아이콘): 쇠 · 유리는 무채색으로 그려 재질 색으로 칠한다 (data/wpnmat.js)
const ORB = ['...KKK...', '..KwWAK..', '.KwWAABK.', '.KWAABBK.', '.KAABBCK.', '..KBBCK..', '...KKK...', '..KgKgK..', '.KgGGGgK.', '..KKhKK..', '...KhK...', '...KKK...'];
const ORB_PAL = { K: '#16121c', w: '#ffffff', W: '#e6eaf0', A: '#b4bcc8', B: '#7a8394', C: '#4a5060', g: '#8a6a2a', G: '#c89a3a', h: '#6a4428' };
const KNUCKLE = ['.KKKKKK..', 'KAWAWAWK.', 'KBABABAKK', 'KBBBBBBAK', 'KhhhhhKBK', '.KhHHhKK.', '..KKKK...'];
const KNUCKLE_PAL = { K: '#16121c', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394', h: '#6a4428', H: '#8a5a32' };

// 채찍 아이콘 (감은 줄 + 손잡이 · 손에 든 채찍은 renderer가 줄을 따로 그린다)
const WHIP_ICON = ['...KKKKK....', '.KKAAAAAKK..', 'KAWKKKKKBAK.', 'KAK.....KBK.', 'KAK.KKK.KBK.', 'KAKKABBKKBK.', 'KBAABKKBBCK.', '.KKKKKBCKK..', '.....KBK....', '....KGGK....', '...KhhK.....', '..KhHK......', '..KKK.......'];
const WHIP_ICON_PAL = { K: '#16121c', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394', C: '#4a5060', G: '#c89a3a', h: '#5a3a20', H: '#8a5a32' };

// 큰 망치 (0x72 큰 망치는 머리가 손잡이보다 작아 보여서 다시 그림): 쇠는 무채색 → 재질 색
const MAUL = ['.KKKKKKKKKKKKKKK.', 'KWWAAAAKGKAAAABBK', 'KWAAAAAKGKAAABBCK', 'KWAAAAAKGKAABBBCK', 'KAAAAABKGKABBBBCK', 'KAAABBBKGKBBBBCCK', 'KABBBBBKGKBBBCCCK', 'KBBBCCCKGKBCCCCCK', '.KKKKKKKGKKKKKKK.', '.......KGK.......', ...Array(5).fill(0).flatMap(() => ['.......KhK.......', '.......KHK.......']), '.......KhK.......', '.......KGK.......', '.......KhK.......', '.......KhK.......', '.......KGK.......', '........K........']; // 2026-12-11 사용자: 머리를 크게 (11×5 → 17×8)
const MAUL_PAL = { K: '#16121c', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394', C: '#4a5060', G: '#c89a3a', h: '#5a3a20', H: '#8a5a32' };

// 지팡이 (2026-12-05 · 다시 그림): 머리 모양이 여섯 가지 · 키 26(손에 들 때 1배) · 자루는 나무 · 보석은 재질 색을 받는다
const SHAFT = (top, wrap = 9) => { const r = [...top]; while (r.length < 24) r.push(r.length === wrap || r.length === wrap + 1 ? '..KgGgK..' : r.length % 2 ? '...KhK...' : '...KHK...'); r.push('...KGK...', '....K....'); return r; };
const STAFF_TOPS = {
  orb: ['...KKK...', '..KJJjK..', '.KJWJjiK.', '.KJJjjiK.', '.KjjjiiK.', '..KjiiK..', '.KgKKKgK.', '.KGgKgGK.', '..KGGGK..'],
  crystal: ['....K....', '...KWK...', '...KJjK..', '..KWJjiK.', '..KJJjiK.', '..KJjjiK.', '...KjiK..', '..KGGGK..', '..KgGgK..'],
  skull: ['..KKKKK..', '.KBBBBbK.', 'KBBBBBBbK', 'KBKKBKKbK', 'KBKJBKJbK', '.KBBKBbK.', '.KBbBbbK.', '..KKGKK..', '..KgGgK..'],
  moon: ['..KKK....', '.KAABK...', 'KAKKKBK..', 'KAK.KJK..', 'KAK.KjK..', 'KABKKGK..', '.KABBGK..', '..KKgGK..', '...KGK...'],
  root: ['.KK...KK.', 'KLlK.KlLK', '.KlK.KlK.', '..KhKhK..', '..KhJhK..', '..KhjhK..', '...KhK...', '..KhHK...', '...KhK...'],
  scepter: ['....K....', '...KJK...', '...KjK...', 'K.KGGGK.K', 'KGKGjGKGK', '.KGGGGGK.', '..KgGgK..', '...KGK...', '..KgGgK..'],
};
const STAFF_PAL = { K: '#16121c', h: '#5a3a20', H: '#8a5a32', G: '#e0b048', g: '#9a6a24', W: '#ffffff', J: '#8ad8f8', j: '#3a98d8', i: '#1e4a8a', B: '#ece4cc', b: '#b0a488', A: '#d8dce6', L: '#8ac858', l: '#4a8a2e' };
const STAFF_GEM = { orb: ['#c8a8f8', '#8a5ad8', '#4a2a8a'], crystal: ['#a8f0e8', '#3ab8b0', '#1a6a72'], skull: ['#a8f070', '#5ab030', '#2a6a18'], moon: ['#e8d8ff', '#9a7ae0', '#4a3a8a'], root: ['#f8e070', '#d89a2a', '#8a5a14'], scepter: ['#ff9a9a', '#d8343a', '#7a1420'] };
// 창 (2026-12-05 · 다시 그림): 뾰족한 잎 모양 날 · 키 30
const SPEAR = ['...K...', '..KWK..', '..KWK..', '.KWABK.', '.KWABK.', 'KWAABBK', 'KWAABCK', '.KABCK.', '.KABCK.', '..KBK..', '.KGGGK.', '..KgK..', ...Array(16).fill(0).map((_, i) => (i === 7 || i === 8 ? '.KgGgK.' : i % 2 ? '..KhK..' : '..KHK..')), '..KGK..', '...K...'];
const SPEAR_PAL = { K: '#16121c', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394', C: '#4a5060', G: '#c89a3a', g: '#8a6a2a', h: '#5a3a20', H: '#8a5a32' };

// 족쇄 철퇴 (2026-12-06): 가시 쇠공 · 사슬 · 짧은 자루 (키 26)
const FLAIL = ['....K....', '.K.KWK.K.', '..KWAAK..', '.KWAAABK.', 'KWAABBBCK', '.KABBBCK.', '..KBCCK..', '.K.KCK.K.', '....K....', '...KCK...', '....K....', '...KAK...', '....K....', '...KCK...', '....K....', '...KAK...', '....K....', '...KGK...', '..KGGGK..', '...KhK...', '...KHK...', '...KhK...', '...KHK...', '...KhK...', '...KGK...', '....K....'];
const FLAIL_PAL = { K: '#16121c', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394', C: '#4a5060', G: '#c89a3a', h: '#5a3a20', H: '#8a5a32' };
// 전투 방패 (2026-12-06): 놋쇠 테 · 가운데 쇠 돌기 · 아래가 뾰족한 연 모양
const SHIELD = ['.KKKKKKKKK.', 'KGGGGGGGGGK', 'KGrRRRRRrGK', 'KGrRRRRRrGK', 'KGrRRKRRrGK', 'KGrRKWKRrGK', 'KGrKWABKrGK', 'KGrRKBKRrGK', 'KGrRRKRRrGK', '.KGrRRRrGK.', '.KGrRRRrGK.', '..KGrRrGK..', '...KGrGK...', '....KGK....', '.....K.....'];
const SHIELD_PAL = { K: '#16121c', G: '#d8a840', R: '#8a2a2a', r: '#5a1a1e', W: '#eef2f6', A: '#b4bcc8', B: '#7a8394' };

function paint(rows, pal) {
  const c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}

const mirror = (half) => half.map((r) => r + [...r].reverse().join(''));

// rows: 그림, legFrom: 다리가 시작하는 줄. 프레임마다 몸 흔들림(bob)과 양다리 들기(lift)를 준다
function makeFrames(rows, pal, H, legFrom, poses) {
  const w = rows[0].length, h = rows.length, top = H - h;
  return poses.map(({ bob, liftL, liftR }) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = H;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x], col = pal[ch];
        if (!col) continue;
        let dy = top + y;
        if (y < legFrom) dy += bob;
        else {
          const lift = x < w / 2 ? liftL : liftR;
          // 들린 다리: 맨 아랫줄부터 접혀 짧아 보이게
          if (y >= h - lift) continue;
          dy += 0;
        }
        g.fillStyle = col; g.fillRect(x, dy, 1, 1);
      }
    }
    return c;
  });
}

const IDLE = [{ bob: 0, liftL: 0, liftR: 0 }, { bob: 0, liftL: 0, liftR: 0 }, { bob: 1, liftL: 0, liftR: 0 }, { bob: 1, liftL: 0, liftR: 0 }];
const RUN = [{ bob: 0, liftL: 2, liftR: 0 }, { bob: 1, liftL: 0, liftR: 0 }, { bob: 0, liftL: 0, liftR: 2 }, { bob: 1, liftL: 0, liftR: 0 }];

export function registerCustomArt(atlas) {
  const add = (base, rows, pal, H, legFrom) => {
    for (const [kind, poses] of [['idle', IDLE], ['run', RUN]]) {
      makeFrames(rows, pal, H, legFrom, poses).forEach((c, i) => {
        atlas[`${base}_${kind}_anim_f${i}`] = { x: 0, y: 0, w: c.width, h: c.height, src: c };
      });
    }
  };
  // 바람총 (세로로 긴 무기 그림, 0x72 무기처럼 손잡이가 아래)
  const bg = document.createElement('canvas'); bg.width = 4; bg.height = 18;
  const g = bg.getContext('2d');
  g.fillStyle = '#1a140c'; g.fillRect(0, 0, 4, 18);
  g.fillStyle = '#8a7a3a'; g.fillRect(1, 1, 2, 16);
  g.fillStyle = '#c8b860'; g.fillRect(1, 1, 1, 16);
  g.fillStyle = '#5a3a20'; g.fillRect(1, 5, 2, 1); g.fillRect(1, 11, 2, 1);
  g.fillStyle = '#9be15d'; g.fillRect(1, 0, 2, 1);
  atlas.weapon_blowgun = { x: 0, y: 0, w: 4, h: 18, src: bg };
  add('stone_golem', mirror(GOLEM_HALF), GOLEM_PAL, 28, 17);
  add('hood_assassin', ASSASSIN, ASSASSIN_PAL, 28, 16);
  const sp = paint(DRAGON_SPEAR, DRAGON_SPEAR_PAL);
  atlas.weapon_dragon_spear = { x: 0, y: 0, w: sp.width, h: sp.height, src: sp };
  const gs = paint(GREATSWORD, GREATSWORD_PAL);
  atlas.weapon_greatsword = { x: 0, y: 0, w: gs.width, h: gs.height, src: gs };
  for (const [name, rows, pal] of [['cw_halberd', HALBERD, HALBERD_PAL], ['cw_scythe', SCYTHE, SCYTHE_PAL], ['cw_crossbow', CROSSBOW, CROSSBOW_PAL], ['cw_boomerang', BOOMERANG, BOOMERANG_PAL], ['cw_whip', WHIP, WHIP_PAL], ['cw_tome', TOME, TOME_PAL], ['cw_orb', ORB, ORB_PAL], ['cw_knuckle', KNUCKLE, KNUCKLE_PAL], ['cw_whip_icon', WHIP_ICON, WHIP_ICON_PAL], ['cw_maul', MAUL, MAUL_PAL], ['cw_spear', SPEAR, SPEAR_PAL], ['cw_flail', FLAIL, FLAIL_PAL], ['cw_shield', SHIELD, SHIELD_PAL], ...Object.entries(STAFF_TOPS).map(([k, top]) => { const [J, j, i] = STAFF_GEM[k]; return ['cw_staff_' + k, SHAFT(top), { ...STAFF_PAL, J, j, i }]; })]) {
    const c = paint(rows, pal); atlas[name] = { x: 0, y: 0, w: c.width, h: c.height, src: c };
  }
}
