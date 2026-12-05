// probe for handoff #146: replays Studio's call-order check (kit/check.mjs D) on the parts-showcase m-hist slide
//   node tools/probe-hist-order.mjs [runs]   (not in npm test) prints, per step, runs where the two screenshots differ (pixels, DOM same?)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';
const S = await studio();
const runs = +(process.argv[2] || 3);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-hist-'));
const src = path.join(work, 'd.html'), out = path.join(work, 'd.out.html');
const data = {values:[85,12,10,62,19,38,39,38,22,29,6,55,41,14,19,26,44,15,15,33,41,23,21,30,42,24,26,23,71,29,24,19,21,31,17,36,90,20,38,37,13,51,42,26,32,36,20,27,45,34,35,34,42,20,15,20,47,45,22,30],bins:{start:0,width:10}};
fs.writeFileSync(src, `<!DOCTYPE html><html lang="ja" data-theme="default"><head><meta charset="utf-8"><title>probe</title></head><body><div id="stage">
<section class="slide"><h2>ばらつき：社員の通勤時間の分布</h2><div class="body"><m-hist style="height:330px" marks="mean,median" unit="分" digits="1" xl="片道の通勤時間（分）" yl="人数" aria-label="x"><script type="application/json">${JSON.stringify(data)}</script></m-hist></div><div class="concl"><span>c</span></div></section>
</div></body></html>`);
S.build(src, out);
const b = await S.browser.launch();
const CLIP = { x: 0, y: 0, width: 1280, height: 720 };
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const settle = () => p.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
const dom = () => p.evaluate(() => DECK.slides[0]._comps[0].outerHTML + (DECK.slides[0]._comps[0].shadowRoot ? DECK.slides[0]._comps[0].shadowRoot.innerHTML : ''));
const pixels = (a, c) => p.evaluate(async ([a, c]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [A, C] = await Promise.all([load(a), load(c)]);
  const cv = (i) => { const x = document.createElement('canvas'); x.width = 1280; x.height = 720; const g = x.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, 1280, 720).data; };
  const da = cv(A), dc = cv(C); const pts = []; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, mx = 0;
  for (let j = 0; j < da.length; j += 4) { const d = Math.max(Math.abs(da[j] - dc[j]), Math.abs(da[j + 1] - dc[j + 1]), Math.abs(da[j + 2] - dc[j + 2])); if (d) { n++; if (pts.length < 80) pts.push(((j/4)%1280)+','+(((j/4)/1280)|0)+':'+d); mx = Math.max(mx, d); const q = j / 4, x = q % 1280, y = (q / 1280) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
  return n ? `${n} px, max ${mx}, box ${x0},${y0}-${x1},${y1}\n    ${pts.join(' ')}` : '0 px';
}, [a.toString('base64'), c.toString('base64')]);
const url = S.browser.fileUrl(out);
await p.goto(url); await p.waitForFunction(() => window.DECK && DECK.ready);
const max = await p.evaluate(() => DECK.slides[0]._max);
for (let k = 1; k <= max; k++) {
  const res = [];
  for (let r = 0; r < runs; r++) {
    await p.goto(url); await p.waitForFunction(() => window.DECK && DECK.ready);
    await settle(); await p.evaluate((k) => DECK.seek(0, k, 0.4), k); await settle();
    const A = await p.screenshot({ clip: CLIP }), dA = await dom();
    await p.evaluate((m) => DECK.seek(0, m, Infinity), max); await p.evaluate(() => DECK.seek(0, 0, Infinity)); await p.evaluate((k) => DECK.seek(0, k, 0.4), k); await settle();
    let B = await p.screenshot({ clip: CLIP });
    if (!A.equals(B)) { await settle(); B = await p.screenshot({ clip: CLIP }); }
    if (!A.equals(B) && process.env.PROBE_OUT) { fs.writeFileSync(path.join(process.env.PROBE_OUT, 'A' + k + '.png'), A); fs.writeFileSync(path.join(process.env.PROBE_OUT, 'B' + k + '.png'), B); }
    if (!A.equals(B)) res.push(`run ${r}: ${await pixels(A, B)}, DOM ${dA === (await dom()) ? 'same' : 'differs'}`);
  }
  console.log(`step ${k}: ${res.length}/${runs} differ${res.length ? '\n  ' + res.join('\n  ') : ''}`);
}
await b.close();
