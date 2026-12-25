// 그림판은 메모리에 둔다 (2026-12-25 사용자: 렉) — 화면에 붙은 그림판만 그래픽 카드가 그린다
// 브라우저는 안 보이는 작은 그림판도 하나하나 그래픽 카드에 올린다. 그러면 1배 도트 조각 수백 개 · 점 수천 개가 저마다 카드 명령이 되어
// 카드 쪽 일꾼이 밀리고(장면마다 20~40ms), 그림의 칸을 되읽을 때마다 카드가 일을 마칠 때까지 게임이 통째로 멈췄다(한 번에 100ms까지).
// 도트는 1배 크기라 메모리에서 그리는 편이 훨씬 싸고, 다 그린 세계 판 한 장만 화면으로 올라간다. main.js가 맨 먼저 부른다.
// 그래픽 카드 없는 기계에서 재면 이 차이가 안 보인다 (tools/perf/frame.mjs (GPU=1)로 잰다)
import { settle } from './render/late.js';
const RAM = { willReadFrequently: true };
for (const C of [globalThis.HTMLCanvasElement, globalThis.OffscreenCanvas]) {
  if (!C) continue; const get = C.prototype.getContext;
  C.prototype.getContext = function (kind, opt) { if (this._late) settle(this); return get.call(this, kind, kind === '2d' && !this.isConnected ? { ...RAM, ...opt } : opt); };
}
// 아직 다 안 구운 그림(render/late.js)을 다른 그림판에 베끼면 그 자리에서 마저 굽는다
for (const C of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D]) {
  if (!C) continue; const { drawImage, createPattern } = C.prototype;
  C.prototype.drawImage = function (im, a, b, c, d, e, f, g, h) { if (im._late) settle(im); const n = arguments.length; if (n === 3) drawImage.call(this, im, a, b); else if (n === 5) drawImage.call(this, im, a, b, c, d); else drawImage.call(this, im, a, b, c, d, e, f, g, h); };
  C.prototype.createPattern = function (im, rep) { if (im._late) settle(im); return createPattern.call(this, im, rep); };
}
