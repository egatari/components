// equal of m-curves (2.5.0) and m-scatter (2.2.0): one unit has the same length on both axes, in wide and in tall elements;
// the axes start at the left as without equal, the x title stays by the axis, the names stay inside the element, and a figure
// that gets too small is reported. Without equal (and with equal="false") the SVG is the same as if the attribute did not exist.
//   node tools/test-equal.mjs [work dir]   (writes a screenshot of each slide there)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-equal-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const LINES = '[{"label": "理想", "f": "x", "dash": true}, {"label": "モデル A", "pts": [[0, 0.1], [0.5, 0.4], [1, 0.8]]}]';
const POINTS = '{"series": [{"label": "学習に使ったデータ", "points": [[1, 2], [5, 4], [9, 8]]}, {"label": "使わなかったデータ", "points": [[2, 3], [6, 7]]}], "trend": {"pts": [[0, 0], [10, 10]], "label": "予測＝実際"}}';
const T01 = 'xt="[0,0.5,1]" yt="[0,0.5,1]" xl="予測" yl="実際"', T10 = 'xr="[0,10]" yr="[0,10]" xt="[0,5,10]" yt="[0,5,10]" xl="予測" yl="実際"';
const LONG = 'xr="[0,20000]" yr="[0,20000]" xt="[0,20000]" yt="[0,10000,20000]" yf="2" xl="予測" yl="実際"';
const CASES = [   // [name, element, attributes, data, style, unit ratio x span / y span]
  ['curves wide', 'curves', 'equal ' + T01, LINES, 'height:420px', 1],
  ['curves tall', 'curves', 'equal ' + T01, LINES, 'height:470px;width:380px', 1],
  ['curves 2:1', 'curves', 'equal xr="[0,2]" xt="[0,1,2]" yt="[0,1]"', LINES.replace('"x"', '"0.5 * x"'), 'height:420px', 2],
  ['curves size 34', 'curves', 'equal size="34" ' + T01, LINES, 'height:440px', 1],
  ['curves long ticks', 'curves', 'equal ' + LONG, '[{"label": "A", "f": "x"}]', 'height:420px', 1],
  ['scatter wide', 'scatter', 'equal ' + T10, POINTS, 'height:420px', 1],
  ['scatter tall', 'scatter', 'equal ' + T10, POINTS.replace(/"label": "[^"]*", /g, ''), 'height:470px;width:400px', 1],
];
const PLAIN = [
  ['curves', T01, LINES], ['scatter', T10, POINTS],
];
const ROC = (n, at) => `[{"label": "${n}", "pts": [[0, 0], [0.1, 0.6], [0.4, 0.85], [1, 1]]${at}}, {"label": "${n.replace("A", "B").replace("91", "78")}", "pts": [[0, 0], [0.3, 0.6], [0.6, 0.8], [1, 1]]}, {"f": "x", "dash": true}]`;
const slide = (el, attrs, data, style) => `<section class="slide noconcl"><h2>${el}</h2><div class="body"><m-${el} ${attrs} style="${style}"><script type="application/json">${data}</script></m-${el}></div></section>`;
const body = [...CASES.map((c) => slide(c[1], c[2], c[3], c[4])),
  ...PLAIN.flatMap(([el, a, d]) => [slide(el, a, d, 'height:420px'), slide(el, a + ' equal="false"', d, 'height:420px')]),
  // names: short ones fit to the right (no report); long ones go into the axes over another line (reported); placed by the author (not)
  ...['A', 'モデル A（AUC 0.91）'].map((n) => slide('curves', 'equal ' + T01, ROC(n, ''), 'height:420px;width:520px')),
  slide('curves', 'equal ' + T01, ROC('モデル A（AUC 0.91）', ', "labelAt": 0.6, "anchor": "below"').replace('0.8], [1, 1]]', '0.8], [1, 1]], "labelAt": 0.7, "anchor": "below", "dy": 60'), 'height:420px;width:520px'),
  slide('curves', 'equal xr="[0,10]" yr="[0,1000]" xt="[0,10]" yt="[0,1000]"', '[{"f": "x"}]', 'height:420px')].join('\n');
fs.writeFileSync(path.join(work, 'deck.html'), `<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><title>equal</title></head><body><div id="stage">\n${body}\n</div></body></html>\n`);
const out = path.join(work, 'out.html');
S.build(path.join(work, 'deck.html'), out);
const b = await S.browser.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(S.browser.fileUrl(out));
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  const at = (i) => p.evaluate((n) => {
    const s = DECK.slides[n]; DECK.go(n, s._max, false); DECK.seek(n, s._max, Infinity);
    const e = s._comps[0], q = e.p, xr = e.props.xr, yr = e.props.yr, box = e.getBoundingClientRect(), k = box.width / e.offsetWidth;
    const lines = [...e.querySelectorAll('g.axes > line')].slice(0, 2).map((l) => l.getBoundingClientRect());
    const texts = [...e.querySelectorAll('text')].filter((t) => t.textContent && t.getBoundingClientRect().width).map((t) => { const r = t.getBoundingClientRect(); return { s: t.textContent, l: r.left - box.left, r: box.right - r.right, t: r.top - box.top, b: box.bottom - r.bottom, top: r.top }; });
    return { w: lines[0].width / k, h: lines[1].height / k, l: q.m.l, svgs: e.querySelectorAll('svg').length, ux: Math.abs(q.x(xr[1]) - q.x(xr[0])) / (xr[1] - xr[0]), uy: Math.abs(q.y(yr[1]) - q.y(yr[0])) / (yr[1] - yr[0]),
      out: texts.filter((t) => t.l < -1 || t.r < -1 || t.t < -1 || t.b < -1).map((t) => t.s), xl: (texts.find((t) => t.s === '予測') || { top: 0 }).top, axis: lines[0].bottom, k,
      svg: e.querySelector('svg').outerHTML.replace(/(curves|plot)-[\d-]+-?(clip)?\d+(m\d+)?/g, 'ID') };
  }, i);
  for (const [i, [name, el, , , , ratio]] of CASES.entries()) {
    const r = await at(i);
    ok(Math.abs(r.ux / r.uy - 1) < 1e-9 && Math.abs(r.w - ratio * r.h) < 0.5, `${name}: one unit is as long on x as on y (axes ${r.w.toFixed(1)} × ${r.h.toFixed(1)} px)`);
    ok(r.svgs === 1 && r.out.length === 0, `${name}: one figure, every text inside the element${r.out.length ? ': ' + r.out.join() : ''}`);
    if (r.xl) ok((r.xl - r.axis) / r.k < 60, `${name}: the x title is right under the axis (${((r.xl - r.axis) / r.k).toFixed(0)} px)`);
    await p.screenshot({ path: path.join(work, name.replace(/\W+/g, '-') + '.png') });
  }
  for (const [j, [el]] of PLAIN.entries()) {
    const a = await at(CASES.length + 2 * j), c = await at(CASES.length + 2 * j + 1);
    ok(a.svg === c.svg && a.w > 1.5 * a.h, `${el}: without equal (or equal="false") the axes fill the width (${a.w.toFixed(0)} × ${a.h.toFixed(0)} px)`);
  }
  const reps = await p.evaluate(() => { DECK.slides.forEach((x, n) => DECK.go(n, x._max, false)); return DECK.componentReports.map((r) => r.code + ' ' + r.msg); });
  const named = reps.filter((r) => /AUC 0/.test(r)), size = reps.filter((r) => /^size \[curves\] with equal, the axes are only 3 × /.test(r)), tall = reps.filter((r) => /モデル A"\) does not fit/.test(r));
  ok(named.length === 1 && /^layout \[curves\] the name of series 1 .* lies on a line/.test(named[0]), `a long name that goes back into the axes over a line is reported once; one above the lines, short ones and those the author placed are not (${named.length})`);
  ok(size.length === 1, `axes that get too small are reported (${size.join(' | ')})`);
  ok(tall.length === 1 && reps.length === 3, `the tall figure's name over the diagonal is reported, and nothing else is (${reps.length} reports: ${reps.map((r) => r.slice(0, 70)).join(' | ')})`);
  ok(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs[0] : ''));
} finally { await b.close(); }
console.log(fails ? `${fails} failed` : 'all ok');
process.exit(fails ? 1 : 0);
