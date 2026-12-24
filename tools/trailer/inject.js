// 트레일러 찍기: 페이지의 시계를 손으로 돌린다 (한 장면 = 1/60초) · 효과음은 같은 시계로 따로 그려 낸다
(() => {
  const R = { raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window), now: performance.now.bind(performance) };
  const STEP = 16.6668; let on = false, vt = 0, t0 = 0, q = [], tm = [], id = 1e6;
  window.requestAnimationFrame = (f) => { if (!on) return R.raf(f); q.push(f); return ++id; };
  performance.now = () => (on ? vt : R.now());
  window.setTimeout = (f, ms = 0, ...a) => { if (!on || typeof f !== 'function') return R.st(f, ms, ...a); tm.push({ id: ++id, at: vt + ms, f: () => f(...a) }); return id; };
  window.clearTimeout = (i) => { if (i >= 1e6) tm = tm.filter((x) => x.id !== i); else R.ct(i); };
  const Off = window.OfflineAudioContext, P = AudioScheduledSourceNode.prototype, start0 = AudioBufferSourceNode.prototype.start, start1 = P.start, stop1 = P.stop, live = new WeakSet();
  const go = (org) => function (when) { if (!on) return; live.add(this); org.call(this, Math.max(0, when || (vt - t0) / 1000)); };
  AudioBufferSourceNode.prototype.start = go(start0); P.start = go(start1);
  P.stop = function (when) { if (live.has(this)) stop1.call(this, Math.max(0, when || (vt - t0) / 1000)); };
  let actx = null;
  window.AudioContext = function () {
    const c = actx = new Off(2, 48000 * 75, 48000);
    Object.defineProperty(c, 'currentTime', { get: () => (on ? (vt - t0) / 1000 : 0) });
    c.resume = c.suspend = async () => {}; return c;
  };
  let sd = 1; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__cap = {
    seed(n) { sd = n * 7919; Math.random = rnd; }, // 찍을 때마다 같은 싸움이 나오게
    arm() { on = true; vt = t0 = R.now(); },
    step(k = 1) { vt += STEP * k; const due = tm.filter((x) => x.at <= vt); tm = tm.filter((x) => x.at > vt); for (const d of due) d.f(); const l = q; q = []; for (const f of l) f(vt); },
    ready: () => q.length > 0,
    t: () => (vt - t0) / 1000,
    grab() { return document.getElementById('canvas').toDataURL('image/png').slice(22); },
    async audio(from, len) { // → 16비트 스테레오 wav (base64)
      const b = await actx.startRendering(), s = Math.round(from * 48000), n = Math.round(len * 48000), L = b.getChannelData(0), Q = b.getChannelData(1), o = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { o[i * 2] = Math.max(-1, Math.min(1, L[s + i] || 0)) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, Q[s + i] || 0)) * 32767; }
      const u = new Uint8Array(o.buffer); let r = ''; for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(r);
    },
  };
  // 사람처럼 싸우는 봇: 거리를 재며 돌고 · 예고가 깔리면 구르고 · 스킬을 아끼지 않는다
  window.__pilot = (o = {}) => {
    let k = 0, dir = 1, turn = 0, dcd = 0, sk = 0;
    return (inp, w) => {
      const range = window.__rg ?? (o.range || 95), p = w.player; k++; dcd--; for (const s of ['s1', 's2', 's3', 's4', 'dash', 'attack', 'wskill', 'wHeld']) inp[s] = false; inp.moveX = inp.moveY = 0;
      const T = window.__cap.t() - (window.__recT || 0);
      if (o.path) { const s = o.path.find((x) => T < x[0]); if (s) { inp.moveX = s[1]; inp.moveY = s[2]; } inp.aimX = p.x + (inp.moveX || p.face || 1) * 60; inp.aimY = p.y + inp.moveY * 60; if (!o.fight) return; }
      let best = null, bd = 1e9; for (const e of w.enemies) { if (e.dead || e.gone || e.def?.npc) continue; const d = Math.hypot(e.x - p.x, e.y - p.y) - (e.def?.boss ? 60 : 0); if (d < bd) { bd = d; best = e; } }
      if (!best || bd > 330) return; if (best.def?.boss) bd += 60;
      const dx = best.x - p.x, dy = best.y - p.y, L = Math.hypot(dx, dy) || 1;
      inp.aimX = best.x; inp.aimY = best.y - 8;
      if (--turn < 0) { turn = 50 + (k * 37) % 60; dir = -dir; }
      const out = L < range - 18 ? -1 : L > range + 18 ? 1 : 0;
      let mx = (dx / L) * out - (dy / L) * dir * 0.8, my = (dy / L) * out + (dx / L) * dir * 0.8;
      const walk = (x, y) => !w.canWalk || w.canWalk(p.x + x * 26, p.y + y * 26);
      if (!walk(mx, my)) { dir = -dir; turn = 40; mx = -mx; my = -my; }
      const n = Math.hypot(mx, my) || 1; if (!(o.still && L < range + 20)) { inp.moveX = mx / n; inp.moveY = my / n; }
      if (dcd < 0 && w.t - (w.lastTeleT ?? -9) < 0.12 && !o.noDash) { inp.dash = true; dcd = 85; }
      inp.attack = L < (o.reach || range + 40);
      const every = o.every || 34; if (k % every === 0 && L < (o.cast || 230)) { const N = (o.skills || [1, 2, 3, 4]); inp['s' + N[sk++ % N.length]] = true; }
      const mh = w.d.maxHp; if (p.hp < mh * 0.7) p.hp += mh * 0.006; if (p.hp < mh * 0.42) p.hp = mh * 0.42; p.res = Math.max(p.res, (p.resMax || 100) * 0.55);
    };
  };
})();
