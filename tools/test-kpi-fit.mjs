// m-kpi 2.0.7 (handoff #137): the number and unit stay inside the card, built with the pinned Studio, in a browser
//   - a long number and unit ("852.1 M トークン" in a 3-card row) shrink every card's number by the same ratio to fit
//   - one card that would need less than 40 px goes on alone: its unit moves to the line below; the others keep their size
//   - cards in one row put their numbers at one height when any of them has a delta or a note
//   - the numbers that fitted before keep their size (no change for decks that did not overflow)
//   node tools/test-kpi-fit.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-kpi-fit-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const kpi = (attrs, cards) => `<m-kpi ${attrs}><script type="application/json">${JSON.stringify({ cards })}</script></m-kpi>`;
const slide = (h, body) => `<section class="slide"><h2>${h}</h2><div class="body">${body}</div></section>`;
const deck = path.join(work, 'deck.html');
fs.writeFileSync(deck, `<!DOCTYPE html><html lang="ja" data-theme="default"><head><meta charset="utf-8"><title>kpi fit</title></head><body><div id="stage">
${slide('long unit', kpi('style="height:300px"', [{ label: '学習データ', value: 852.1, digits: 1, unit: 'M トークン' }, { label: '利用者', value: 1240, unit: '万人', delta: { dir: 'up', text: '前年から 12 %' } }, { label: '応答', value: 7.5, digits: 1, unit: '秒', note: '中央値' }]))}
${slide('one outlier', kpi('style="height:300px" cols="4"', [{ label: 'A', value: 123456789, unit: 'トークン／日' }, { label: 'B', value: 62, unit: '%' }, { label: 'C', value: 3.25, digits: 2, unit: '倍' }, { label: 'D', value: 1500, unit: '件', note: '1 か月' }]))}
${slide('fits already', kpi('style="height:300px"', [{ label: 'a', value: 64, unit: '%' }, { label: 'b', value: 6, unit: '社' }, { label: 'c', value: 97.5, digits: 1, unit: '%' }]))}
${slide('count from a wider value', kpi('style="height:300px"', [{ label: 'a', value: 7.5, digits: 1, unit: '分', from: 123456 }, { label: 'b', value: 2, unit: '分' }, { label: 'c', value: 3, unit: '分' }]))}
</div></body></html>`);
const out = path.join(work, 'out.html');
S.build(deck, out);
const b = await S.browser.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(S.browser.fileUrl(out));
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  // every card: [number size, number baseline y, unit y, texts outside the card (with 1 px slack)] at time t of the last step
  const cards = (i, t = Infinity) => p.evaluate(([i, t]) => {
    DECK.seek(i, DECK.slides[i]._max, t);
    const e = DECK.slides[i]._comps[0];
    return [...e.querySelectorAll('svg > g')].map((g) => {
      const r = g.querySelector('rect').getBBox();
      const num = g.querySelector('text[text-anchor="end"]'), unit = num && num.nextElementSibling;
      const out = [...g.querySelectorAll('text')].filter((x) => { const bb = x.getBBox(); return bb.width && (bb.x < r.x - 1 || bb.x + bb.width > r.x + r.width + 1); }).map((x) => x.textContent);
      return { size: +num.getAttribute('font-size'), y: +num.getAttribute('y'), uy: unit ? +unit.getAttribute('y') : null, out };
    });
  }, [i, t]);
  const s0 = await cards(0), s1 = await cards(1), s2 = await cards(2), s3 = await cards(3), s3mid = await cards(3, 0.2);
  ok(s0.every((c) => !c.out.length), `long unit: every text inside its card ${JSON.stringify(s0.map((c) => c.out))}`);
  ok(new Set(s0.map((c) => c.size)).size === 1 && s0[0].size >= 40 && s0[0].size < 84, `long unit: one size for the row, shrunk (${s0.map((c) => c.size)})`);
  ok(new Set(s0.map((c) => c.y)).size === 1, `numbers at one height in a row with a delta or a note (${s0.map((c) => c.y)})`);
  ok(s0.every((c) => c.uy === c.y), 'long unit: units on the number\'s line when the shrunk size is at least 40 px');
  ok(s1.every((c) => !c.out.length), `one outlier: every text inside its card ${JSON.stringify(s1.map((c) => c.out))}`);
  ok(s1[0].uy > s1[0].y && s1.slice(1).every((c) => c.uy === c.y), `one outlier: only its unit moves below (unit y ${s1.map((c) => c.uy)}, number y ${s1.map((c) => c.y)})`);
  ok(s1[0].size < s1[1].size && new Set(s1.slice(1).map((c) => c.size)).size === 1 && s1[1].size >= 60, `one outlier: the others keep a common, larger size (${s1.map((c) => c.size)})`);
  const fitted = Math.max(48, Math.min(84, 300 * 0.3, ((1280 - 56) / 3) * 0.24));
  ok(s2.every((c) => c.size === fitted && !c.out.length), `fits already: the size as before (${s2.map((c) => c.size)} = ${fitted})`);
  ok(s3.every((c) => !c.out.length) && s3mid.every((c) => !c.out.length), `count from a wider value: inside the card at the end and mid-count (${JSON.stringify(s3mid.map((c) => c.out))})`);
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-kpi-fit: ok');
process.exit(fails ? 1 : 0);
