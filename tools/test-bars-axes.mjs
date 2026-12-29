// m-bars 2.2.0: `line` (climate graph: line axis left, bar axis right, one grid) and `mirror` (population pyramid).
//   node tools/test-bars-axes.mjs [work dir]   (writes a screenshot of each slide there)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-bars-axes-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const MM = [42, 51, 88, 120, 135, 196, 162, 148, 215, 174, 96, 55], COLD = [-8.2, -7.1, -1.5, 6, 12, 17, 21, 22, 17.5, 10, 2.2, -5.1], WARM = [3.2, 4.1, 7.8, 13.5, 18.2, 21.9, 25.8, 27.1, 23, 17.2, 11.4, 5.9];
const months = (show = []) => MM.map((v, i) => ({ label: String(i + 1), value: v, ...(show.includes(i) ? { show: 'value' } : {}) }));
const line = (values, more = {}) => ({ label: '気温', unit: '℃', values, ...more });
const ages = (n, more = () => ({})) => Array.from({ length: n }, (_, i) => ({ label: `${i * 5}〜${i * 5 + 4}`, values: [Math.max(0.1, 4 - Math.abs(i - 9) * 0.35), Math.max(0.1, 4 - Math.abs(i - 9) * 0.35)], ...more(i) }));
const two = [{ label: '男' }, { label: '女' }], C = 'unit="mm" al="降水量" per-step="0"', H = 'height:440px';
const D = {   // name: [attributes, data, style]
  warm: [C, { groups: months([8]), line: line(WARM) }, H],
  cold: [C, { groups: months(), line: line(COLD) }, H],
  given: [C + ' max="400"', { groups: months(), line: line(COLD, { range: [-10, 30] }) }, H],
  onlyMax: [C + ' max="400"', { groups: months(), line: line(COLD) }, H],
  onlyRange: [C, { groups: months(), line: line(COLD, { range: [-10, 30] }) }, H],
  clash: [C + ' max="700"', { groups: months(), line: line(COLD, { range: [-13, 30] }) }, H],
  gap: [C, { groups: months(), line: line(WARM.map((v, i) => i === 5 ? null : v), { step: 1 }) }, H],
  allShown: [C, { groups: months([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), line: line(WARM) }, H],
  narrow: [C, { groups: months([5]), line: line(WARM) }, H + ';width:560px'],
  count: [C, { groups: months(), line: line(WARM.slice(1)) }, H],
  over: [C, { groups: months(), line: line(COLD, { range: [0, 30] }) }, H],
  stacked: [C + ' stack="true"', { groups: months(), line: line(WARM) }, H],
  noUnit: ['per-step="0"', { groups: months(), line: line(WARM) }, H],
  pyramid: ['mirror="true" unit="%" digits="1"', { series: two, groups: ages(21) }, H],
  tones: ['mirror="true" unit="%" digits="1" max="8"', { series: two, groups: ages(21, (i) => i === 7 ? { show: 'value' } : i >= 13 ? { tone: 'emph' } : {}) }, H],
  steps: ['mirror="true" unit="%"', { series: two, groups: ages(6, (i) => ({ step: i < 3 ? 1 : 2 })) }, H],
  crowded: ['mirror="true" unit="%" digits="1"', { series: two, groups: ages(21, (i) => i > 3 && i < 8 ? { show: 'value' } : {}) }, H],
  negative: ['mirror="true"', { series: two, groups: [{ label: 'a', values: [-2, 2] }] }, H],
  vertical: ['mirror="true" orient="v"', { series: two, groups: ages(4) }, H],
  one: ['mirror="true"', { series: [{ label: '男' }], groups: [{ label: 'a', value: 2 }] }, H],
  both: ['mirror="true"', { series: two, groups: ages(2), line: line([1, 2]) }, H],
  small: ['mirror="true"', { series: two, groups: ages(4) }, 'height:60px'],
};
const names = Object.keys(D), ix = (n) => names.indexOf(n);
const body = names.map((n) => `<section class="slide noconcl"><h2>${n}</h2><div class="body"><m-bars ${D[n][0]} style="${D[n][2]}"><script type="application/json">${JSON.stringify(D[n][1])}</script></m-bars></div></section>`).join('\n');
fs.writeFileSync(path.join(work, 'deck.html'), `<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><title>bars axes</title></head><body><div id="stage">\n${body}\n</div></body></html>\n`);
const out = path.join(work, 'out.html');
S.build(path.join(work, 'deck.html'), out);
const b = await S.browser.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(S.browser.fileUrl(out));
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  const at = (n, k, t = Infinity) => p.evaluate(([i, k0, t0]) => {
    const s = DECK.slides[i], k = k0 === null ? s._max : k0, t = t0 === null ? Infinity : t0; DECK.go(i, k, false); DECK.seek(i, k, t);
    const e = s._comps[0], box = e.getBoundingClientRect(), z = box.width / e.offsetWidth;
    const texts = [...e.querySelectorAll('text')].filter((x) => x.textContent && +(x.getAttribute('opacity') ?? 1) > 0).map((x) => { const r = x.getBBox(); return { s: x.textContent, w: getComputedStyle(x).fontWeight, c: getComputedStyle(x).fill, x0: r.x, x1: r.x + r.width, y0: r.y + r.height * 0.18, y1: r.y + r.height * 0.86, y: +x.getAttribute('y'), a: x.getAttribute('text-anchor') }; });
    const over = [];
    texts.forEach((a, j) => texts.slice(j + 1).forEach((c) => { if (a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 - 1 && c.y0 < a.y1 - 1) over.push(a.s + '/' + c.s); }));
    const path = e.path && e.path.getAttribute('d');
    return { steps: e.steps, dur: e.duration(k), W: e.clientWidth, H: e.clientHeight, texts, over, out: texts.filter((q) => q.x0 < -1 || q.x1 > e.clientWidth + 1 || q.y0 < -1 || q.y1 > e.clientHeight + 1).map((q) => q.s),
      dual: e.dual, x0: e.x0, x1: e.x1, y0: e.y0, y1: e.y1, pts: e.pts, path, dots: (e.dots || []).filter((c) => c && +c.getAttribute('opacity')).length,
      rows: (e.rows || []).map((r) => r.bars.map((q) => ({ x: +q.rect.getAttribute('x'), w: +q.rect.getAttribute('width'), y: +q.rect.getAttribute('y'), o: +q.rect.getAttribute('opacity') }))), mir: e.mir,
      grid: [...e.querySelectorAll('line[stroke="var(--line)"]')].map((l) => +l.getAttribute('y1')), aria: e.getAttribute('aria-label'), html: e.querySelector('svg').outerHTML };
  }, [ix(n), k, t === Infinity ? null : t]);
  const near = (a, c, d = 0.2) => Math.abs(a - c) <= d;
  const range = (r) => `${r.dual.lo}..${r.dual.hi} / 0..${r.dual.M}, ${r.dual.lt.length - 1} parts`;

  // ---- line
  for (const [n, lo, hi, M] of [['warm', 0, 30, 300], ['cold', -10, 40, 250], ['given', -10, 30, 400], ['onlyMax', -10, 30, 400], ['onlyRange', -10, 30, 400]]) {
    const r = await at(n, null), v = D[n][1].line.values;
    ok(r.dual.lo === lo && r.dual.hi === hi && r.dual.M === M && r.dual.lt.length === r.dual.bt.length && r.dual.same, `${n}: both sides have the same number of round ticks (${range(r)})`);
    ok(r.pts.every((q, i) => near(q.y, r.y1 - (v[i] - lo) / (hi - lo) * (r.y1 - r.y0))), `${n}: every point sits at its value on the left axis`);
    const L = r.dual.lt.map((q) => r.texts.find((x) => x.a === 'end' && x.s === String(q).replace('-', '−') && x.x1 < r.x0)), B = r.dual.bt.map((q) => r.texts.find((x) => x.a === 'start' && x.s === String(q) && x.x0 > r.x1));
    ok(L.every((x, i) => x && B[i] && near(x.y, B[i].y)), `${n}: left and right tick texts at the same heights`);
    ok(!r.over.length && !r.out.length, `${n}: no text on another or outside ${r.over.concat(r.out).join()}`);
    ok(r.texts.some((x) => x.s === '気温（℃）') && r.texts.some((x) => x.s === '降水量（mm）'), `${n}: both axes named with their units`);
    if (lo < 0) ok(r.texts.some((x) => x.s === '0' && x.w === '700' && x.x1 < r.x0), `${n}: the line axis's 0 is bold`);
    await p.screenshot({ path: path.join(work, n + '.png') });
  }
  let r = await at('warm', null);
  ok(r.steps === 2 && r.texts.filter((x) => /mm$/.test(x.s)).length === 1 && r.texts.some((x) => x.s === '215mm'), 'warm: two steps; only the group with show has its value');
  ok(/降水量（mm）：1 42mm.*12 55mm。気温（℃）：1 3\.2℃.*12 5\.9℃$/.test(r.aria), 'warm: the spoken name holds all 12 months of both');
  r = await at('warm', 1); ok(!r.path && r.dots === 0 && r.texts.some((x) => x.s === '気温（℃）'), 'step 1: bars only, both axes already there');
  r = await at('warm', 2, 0.8); const all = await at('warm', 2); ok(r.path.length < all.path.length && r.dots > 0 && r.dots < 12 && all.dots === 12, `step 2: the line runs left to right (${r.dots} points half way)`);
  ok(all.dur > 1 && all.dur < 3, 'step 2: lasts ' + all.dur + ' s');
  { const v = all.texts.find((x) => x.s === '215mm'), n = all.texts.find((x) => x.s === '降水量（mm）'), l = all.texts.find((x) => x.s === '気温（℃）'); ok(v.c === n.c && v.c !== l.c, 'a bar value is in the bars\' colour, not the line\'s'); }
  const direct = (await at('warm', 2)).html; await at('warm', 0); await at('warm', 1, 0.4); ok((await at('warm', 2)).html === direct, 'the same step draws the same whatever was drawn before');
  r = await at('gap', null); ok(r.steps === 1 && (r.path.match(/M/g) || []).length === 2 && r.dots === 11, 'gap: null breaks the line; step 1 draws it with the bars');
  r = await at('allShown', null); ok(!r.over.length && !r.out.length, 'all 12 values: none on another or outside ' + r.over.concat(r.out).join()); await p.screenshot({ path: path.join(work, 'allShown.png') });
  r = await at('narrow', null); ok(!r.over.length && !r.out.length, 'narrow: no text on another or outside ' + r.over.concat(r.out).join()); await p.screenshot({ path: path.join(work, 'narrow.png') });
  r = await at('clash', null); ok(r.dual.M === 700 && r.dual.lo === -13 && r.dual.hi === 30 && !r.dual.same, 'clash: the written max and range are kept'); await p.screenshot({ path: path.join(work, 'clash.png') });
  for (const n of ['count', 'stacked']) { r = await at(n, null); ok(!r.path && !r.dots, n + ': the line is not drawn'); }

  // ---- mirror
  r = await at('pyramid', null);
  ok(r.steps === 1 && r.rows.length === 21, 'pyramid: 21 groups in one step');
  ok(r.rows.every(([a, c]) => near(a.w, c.w, 0.02) && near(a.x + a.w, r.mir.cL, 0.02) && near(c.x, r.mir.cR, 0.02)), 'pyramid: equal values are equally long on both sides, from the middle column');
  ok(r.rows.every((q, i) => !i || q[0].y < r.rows[i - 1][0].y), 'pyramid: the first group is at the bottom');
  ok(r.texts.some((x) => x.s === '0〜4') && !r.over.length && !r.out.length, 'pyramid: names thinned without overlap, the bottom one kept ' + r.over.concat(r.out).join());
  ok(!r.texts.some((x) => /−/.test(x.s)) && r.texts.filter((x) => x.s === '4').length === 2, 'pyramid: positive ticks on both sides');
  ok(Array.from({ length: 21 }, (_, i) => `${i * 5}〜${i * 5 + 4} `).every((s) => r.aria.includes(s)), 'pyramid: the spoken name holds all 21 groups');
  await p.screenshot({ path: path.join(work, 'pyramid.png') });
  r = await at('pyramid', 1, 0.3); ok(r.rows[0][0].w > 0 && near(r.rows[0][0].w, r.rows[0][1].w, 0.02), 'pyramid: both sides grow together');
  r = await at('tones', null); ok(r.mir.M === 8 && r.texts.some((x) => x.s === '35〜39') && r.texts.some((x) => x.s === '65〜69') && !r.over.length, 'tones: max kept; the group with show and the first highlighted one keep their names'); await p.screenshot({ path: path.join(work, 'tones.png') });
  r = await at('steps', 1); ok(r.steps === 2 && r.rows[5][0].o === 0 && r.rows[0][0].o === 1, 'steps: groups appear at their step');
  r = await at('crowded', null); ok(!r.over.length, 'crowded: values never on each other');

  // ---- reports
  const reps = await p.evaluate(() => { DECK.slides.forEach((x, n) => DECK.go(n, x._max, false)); return DECK.componentReports.map((q) => ({ i: q.slide, s: q.code + ' ' + q.msg })); });
  const want = { clash: /cannot share round ticks.*for example use max \d+ with range \[-?\d+, \d+\]/, count: /11 values for 12 groups/, over: /leaves its range \[0, 30\]/, stacked: /vertical, unstacked/, noUnit: /name the bars' axis/,
    crowded: /size .*too close/, negative: /0 or more on both sides/, vertical: /remove orient/, one: /exactly 2 series/, both: /line is for vertical/, small: /size .*too small/ };
  for (const n of names) {
    const got = reps.filter((q) => q.i === ix(n)).map((q) => q.s);
    ok(want[n] ? got.some((s) => want[n].test(s)) : got.length === 0 || n === 'allShown', `${n}: ${want[n] ? 'reported' : 'nothing to report'}${got.length ? ' (' + got.join(' | ') + ')' : ''}`);
  }
  // the pair a report proposes is itself accepted
  const m = reps.find((q) => q.i === ix('clash')).s.match(/use max ([\d.]+) with range \[(-?[\d.]+), (-?[\d.]+)\]/);
  ok([2, 3, 4, 5, 6, 7, 8, 9, 10].some((k) => [m[1] / k, (m[3] - m[2]) / k].every((x) => [1, 2, 2.5, 5, 10].includes(+(x / 10 ** Math.floor(Math.log10(x) + 1e-9)).toFixed(6)))), `clash: the proposed max ${m[1]} and range [${m[2]}, ${m[3]}] do share round ticks`);
  ok(errs.length === 0, 'no page errors ' + errs.join());
} finally { await b.close(); }
console.log(fails ? `\n${fails} failed` : `\nall passed (${work})`);
process.exit(fails ? 1 : 0);
