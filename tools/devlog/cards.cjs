// 자막 그림: node tools/devlog/cards.cjs <나올 폴더> [장면표 이름] [ko|en] (PORT=5290 서버의 글꼴을 쓴다)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); const fs = require('fs'), path = require('path');
const [OUT, KEY = 'main', LANG = 'ko'] = process.argv.slice(2), L = LANG === 'ko' ? 0 : 1, V = KEY !== 'main', W = V ? 1080 : 1920, H = V ? 1920 : 1080, cuts = JSON.parse(fs.readFileSync(path.join(__dirname, 'script.json')))[KEY];
const edge = (n) => { const a = []; for (let x = -n; x <= n; x += n) for (let y = -n; y <= n; y += n) if (x || y) a.push(`${x}px ${y}px 0 #14100c`); a.push(`0 ${n * 1.8}px 0 #14100c`); return a.join(','); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(`http://localhost:${process.env.PORT || 5290}/assets/fonts/OFL.txt`);
  const css = `@font-face{font-family:G;font-weight:700;src:url(/assets/fonts/Galmuri11-Bold.woff2)}body{margin:0;width:${W}px;height:${H}px;position:relative;font:700 ${V ? 66 : 55}px/1.35 G;-webkit-font-smoothing:none;text-align:center;word-break:keep-all}
    .t{position:absolute;left:${V ? 50 : 140}px;right:${V ? 50 : 140}px;${V ? 'top:1420px' : 'bottom:74px'};color:#fff8e8;text-shadow:${edge(5)};text-wrap:balance}
    .g{position:absolute;${V ? 'left:0;right:0;top:290px' : 'left:64px;top:52px'};font-size:${V ? 66 : 44}px;color:#ffc85a;text-shadow:${edge(4)}}
    .g.l,.g.r{font-size:72px;color:#fff;padding:6px 0}.g.r{color:#ffc85a}${V ? '.g.l{top:60px}.g.r{top:1024px}.vs .t{top:auto;bottom:978px}' : '.g.l{left:0;width:956px;top:44px}.g.r{left:964px;width:956px;top:44px}'}
    .e{position:absolute;left:0;right:0;top:${V ? 760 : 360}px;color:#ffe9b8;font-size:${V ? 176 : 198}px;line-height:1.1}.e small{display:block;font-size:${V ? 55 : 55}px;color:#d8c8a8;margin-top:44px}`;
  for (const [i, c] of cuts.entries()) {
    const f = `${OUT}/${String(i).padStart(2, '0')}.png`, body = c.c === 'END' ? `<div class="e">ARCHE<small>${['아르케', ''][L]}</small></div>` : `${c.vs ? `<div class="g l">${c.vt[0][L]}</div><div class="g r">${c.vt[1][L]}</div>` : c.tag ? `<div class="g">${c.tag[L]}</div>` : ''}<div class="t">${c.t[L]}</div>`;
    await pg.setContent(`<style>${css}</style><div class="${c.vs ? 'vs' : ''}">${body}</div>`); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(60); await pg.screenshot({ path: f, omitBackground: true });
  }
  await b.close();
})();
