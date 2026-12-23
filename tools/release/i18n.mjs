// 번역 점검: 데이터에 든 모든 글(이름 · 설명 · 대사)을 실제 번역기에 통과시켜 이상한 결과를 찾는다
// node tools/release/i18n.mjs <en|zh|ru|es> — 비어 버림 · 한글 남음 · 괄호 겹침 · 숫자 깨짐 · 숫자 사라짐
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { pathToFileURL } from 'node:url';
const L = process.argv[2] || 'en', PUB = path.resolve(import.meta.dirname, '../../public/js');
export function translator(L) {
  const c = { window: { __lang: L, alert() {}, confirm() {}, prompt() {} }, CanvasRenderingContext2D: { prototype: { fillText() {}, strokeText() {}, measureText() {} } }, document: { documentElement: null, addEventListener() {} }, MutationObserver: class {} };
  vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(PUB, 'i18n', `${L}.js`), 'utf8'), c); return c.window.__tr;
}
const tr = translator(L), got = new Map(), seen = new Set();
const walk = (v, at, d = 0) => {
  if (typeof v === 'string') { if (/[가-힣]/.test(v) && v.length < 600 && !got.has(v)) got.set(v, at); return; }
  if (!v || typeof v !== 'object' || seen.has(v) || d > 9) return; seen.add(v);
  if (v instanceof Map || v instanceof Set) { for (const x of v) walk(x, at, d + 1); return; }
  for (const k of Object.keys(v)) if (!/^(note|cm|memo|en)$/.test(k)) walk(v[k], d < 3 ? `${at}.${k}` : at, d + 1);
};
const files = fs.readdirSync(path.join(PUB, 'data')).filter((f) => f.endsWith('.js'));
globalThis.window ??= globalThis; globalThis.localStorage ??= { getItem() { return null; }, setItem() {} };
for (const f of files) { try { const m = await import(pathToFileURL(path.join(PUB, 'data', f))); for (const [k, v] of Object.entries(m)) walk(v, `${f}:${k}`); } catch (e) { console.log('못 읽음', f, e.message); } }
const nums = (t) => (t.replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) || []).sort().join(' ');
let n = 0;
for (const [t, at] of got) {
  const r = tr(t), why = [];
  if (/[가-힣]/.test(r)) why.push('한글');
  if (r.replace(/[^\p{L}]/gu, '').length < t.replace(/[^\p{L}]/gu, '').length * (L === 'zh' ? 0.25 : 0.5)) why.push('짧음');
  if (/\)\)|%%|\ds%|seconds?%|damage%|\+\d+ \d+%|undefined|NaN| {2}|\( | [,.;](\s|$)/.test(r) && !/\)\)|%%/.test(t)) why.push('깨짐');
  if (nums(t) !== nums(r) && L !== 'ko') why.push('숫자');
  if (why.length) { n++; console.log(`${why.join('+')} | ${at.slice(0, 46)} | ${t.slice(0, 200)} → ${r.slice(0, 260)}`); }
}
console.log(`${L}: 글 ${got.size} · 이상 ${n}`);
