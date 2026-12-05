// 무기 재질 (2026-12-05): 무기 그림을 CSS 색 돌리기(hue-rotate)로 물들이면 형광색이 나와서
// 그림의 칸마다 쇠 · 손잡이 · 보석을 가려 그 재질의 색 띠(어두운 → 밝은 다섯 칸)로 다시 칠한다 (render/assets.js `sprite(name, 'mat:<재질>')`)
export const MATS = {
  iron: ['#24262f', '#474c5a', '#7a8394', '#b8c0cc', '#eef2f6'],
  steel: ['#1e2430', '#3e4a5e', '#6e7e96', '#a8b8cc', '#f0f6fc'],
  silver: ['#2a2c36', '#565a6a', '#8e94a6', '#c8ccd8', '#ffffff'],
  gold: ['#3e220c', '#7e4e14', '#c08a2a', '#f0c448', '#fff2b0'],
  copper: ['#341810', '#703418', '#ae5c2a', '#e09258', '#ffd2a2'],
  bronze: ['#2c1e0e', '#5e4218', '#9a742e', '#d2aa54', '#f8e2a0'],
  obsidian: ['#0a0812', '#1c1828', '#363048', '#5a5474', '#a49cc4'],
  shadow: ['#10081a', '#28143c', '#482866', '#7a4aa6', '#c6a0ee'],
  void: ['#0a0614', '#1e0e34', '#3c1a62', '#6a34a8', '#b88af0'],
  ice: ['#10223a', '#284c74', '#4886b6', '#88c6ea', '#e6f8ff'],
  magma: ['#280a06', '#661a0a', '#c03e18', '#ee8a2a', '#ffe28a'],
  flame: ['#2e0e06', '#7a240a', '#d4521a', '#f8a03a', '#fff0a8'],
  bone: ['#2c241a', '#5c4e3e', '#968870', '#cec2a2', '#f6f0dc'],
  grave: ['#16181c', '#30343a', '#565c64', '#8a9098', '#c8ccd2'],
  verdant: ['#0c2212', '#1c4822', '#367834', '#66ac48', '#bee688'],
  moss: ['#142010', '#2a4018', '#4a6a26', '#7c9a3a', '#c2d882'],
  poison: ['#1a2210', '#3a4a1a', '#5e7428', '#8ea040', '#cad888'],
  coral: ['#36101e', '#762838', '#c45858', '#ee9878', '#ffe0c8'],
  crystal: ['#0c283a', '#185668', '#289ca6', '#6cdcd4', '#dcfff6'],
  star: ['#141a3c', '#2a3a7a', '#5070c4', '#98b8f4', '#f4f8ff'],
  storm: ['#121a36', '#283874', '#466ec4', '#88b6f6', '#f0f8ff'],
  blood: ['#1e0608', '#4c0c12', '#8c1a22', '#cc3238', '#ff8e8e'],
  holy: ['#46361a', '#9a7c3e', '#dcbc6c', '#fff0ae', '#ffffff'],
  dragon: ['#280808', '#661410', '#b22e1a', '#ec682e', '#ffcc6c'],
  stone: ['#1c1a18', '#3c3834', '#66605a', '#98928a', '#d0ccc4'],
  wood: ['#1e120a', '#4a2c16', '#7e4e28', '#b07c46', '#e0b884'],
  rift: ['#160a24', '#341656', '#5e2a96', '#9a5ad8', '#e6c4ff'],
  world: ['#2a0e24', '#5e1e4a', '#a43c7c', '#e07cb4', '#ffd6ec'],
};
// 손잡이 (나무 · 가죽): 밝은 쇠 재질은 원래 갈색 그대로, 어두운 재질은 검은 가죽
const DARK_GRIP = ['#0c0a10', '#1e1a24', '#34303c', '#4e4858', '#6e6878'];
const DARK = new Set(['obsidian', 'shadow', 'void', 'grave', 'rift']);

// 무기 이름 · id의 낱말로 재질을 고른다 (위에서부터 먼저 맞는 것)
const RULES = [
  [/blood|bloodthirst|leech|hangman/, 'blood'],
  [/frost|ice|rime|glacier|glacial|snow|polar|blizzard|hail|icicle|winter|yeti|eternalFrost/i, 'ice'],
  [/aurora|star|eclipse/i, 'star'],
  [/magma|lava|cinder|brimstone|gateAxe/i, 'magma'],
  [/ember|flame|inferno|phoenix|fire/i, 'flame'],
  [/demon|infernal/i, 'dragon'],
  [/dragon|wyrm|elderHeart/i, 'dragon'],
  [/obsidian/i, 'obsidian'],
  [/void|^night|Night|shadow/, 'shadow'],
  [/rift/i, 'rift'],
  [/worldTree/i, 'verdant'],
  [/world/i, 'world'],
  [/thunder|storm|spark|gale/i, 'storm'],
  [/king|tower|engrave|light|bastion|holy|royal|queenScepter/i, 'gold'],
  [/gold/i, 'gold'],
  [/bone|skull|lich|crypt|coffin|grave|dead|wraith|soul|reaper|doom/i, 'bone'],
  [/venom|viper|plague|poison|hag|spore|rot/i, 'poison'],
  [/moss|thorn|root|willow|canopy|hive|beetle|bog|swamp|marsh|frog|toad|reed|mud|mire|spirit|ranger|elem|world/i, 'verdant'],
  [/coral|bubble|shell|queen/i, 'coral'],
  [/crystal|glow|mirror|orb/i, 'crystal'],
  [/copper/i, 'copper'],
  [/silver|rapier/i, 'silver'],
  [/stone|tectonic|mountain|club|ogre/i, 'stone'],
  [/hourglass|aeon|pendulum/i, 'bronze'],
  [/ash/i, 'grave'],
  [/iron|steel|guard|knight|warden/i, 'steel'],
];
// 탑 무기 · 만든 무기의 예전 틴트 이름 → 재질 (낱말로 못 고른 것만)
export const TINT_MAT = { moss: 'moss', bone: 'bone', ember: 'flame', reed: 'wood', bog: 'moss', blood: 'blood', hex: 'shadow', toad: 'moss', shell: 'coral', queen: 'crystal', magma: 'magma', ash: 'grave', rift: 'rift', obsidian: 'obsidian', flame: 'flame', frost: 'ice', glacier: 'ice', aurora: 'star', grave: 'grave', wraith: 'shadow', soul: 'crystal', gold: 'gold', thorn: 'verdant', spore: 'poison', venom: 'poison', mirror: 'silver', infernal: 'dragon', star: 'star', storm: 'storm', void: 'void', light: 'holy', dragon: 'dragon', world: 'world',
  wood: 'wood', stone: 'stone', hardwood: 'wood', copper: 'copper', iron: 'iron', coral: 'coral', silver: 'silver', crystal: 'crystal' };

export function matFor(id, art) {
  if (art.mat) return art.mat;
  const key = String(id).split('#')[0];
  for (const [re, m] of RULES) if (re.test(key)) return m;
  if (art.tintKey && TINT_MAT[art.tintKey]) return TINT_MAT[art.tintKey];
  return /staff|bow|tome|orb|blowgun|whip/.test(art.s || '') || art.tome || art.orb ? null : 'steel'; // 아무 낱말도 없는 쇠붙이는 강철 (0x72 그림의 청록 날을 맞춘다) · 지팡이 · 활 · 책은 원래 색
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RAMP = {}; const rampOf = (k) => RAMP[k] || (RAMP[k] = (MATS[k] || MATS.iron).map(hex));
// 칸마다: 외곽선은 그대로 · 무채색 · 옅은 청록(0x72 그림의 쇠 날)은 재질 띠 · 갈색(손잡이)은 원래 색(어두운 재질이면 검은 가죽) · 그 밖의 색(보석 · 장식)은 재질 띠의 밝은 쪽
export function recolorMat(g, w, h, mat) {
  const R = rampOf(mat), grip = DARK.has(mat) ? DARK_GRIP.map(hex) : null;
  const im = g.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 10) continue;
    const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx ? (mx - mn) / mx : 0;
    let hue = 0; if (mx !== mn) hue = mx === r ? ((gg - b) / (mx - mn)) % 6 : mx === gg ? (b - r) / (mx - mn) + 2 : (r - gg) / (mx - mn) + 4; hue = (hue * 60 + 360) % 360;
    const lum = 0.3 * r + 0.59 * gg + 0.11 * b;
    if (v < 0.16) continue; // 외곽선
    let c;
    if (s < 0.28 || (hue >= 140 && hue <= 205 && s < 0.6 && lum > 0.45)) c = R[Math.min(4, Math.max(0, Math.round(lum * 4.6 - 0.3)))]; // 쇠 날
    else if (hue >= 12 && hue <= 48 && v < 0.82 && s > 0.3) { if (!grip) continue; c = grip[Math.min(4, Math.max(0, Math.round(lum * 6)))]; } // 손잡이
    else c = R[Math.min(4, Math.max(1, Math.round(lum * 4.4 + 0.6)))]; // 보석 · 장식: 명암은 살리고 조금 밝게
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  g.putImageData(im, 0, 0);
}
export const matGlow = (mat) => (MATS[mat] || MATS.crystal)[3]; // 구슬 · 빛 색
