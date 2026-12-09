// m-heatmap: the colour scale, row normalisation, label thinning and steps without a browser (the library part heatmap-core), then in a
// browser with the pinned Egatari Studio, in the default, kokugo and business themes:
//   - cell colours equal the scale exactly (never moved for the text); every cell's number reaches 4.5:1 against its own cell
//     (the text colour picked per cell from --fg / --bg), or, in the mid-lightness band, against its 2–3 px halo in the other
//     colour (paint-order: stroke), over fine sequential ramps in each tone and a full diverging ramp, plus the demo-like matrices
//   - cell fills use only theme colours (var(--…) or color-mix of them)
//   - colour ramps (spec §8.4): without ramps every cell and legend colour paints the same 8-bit sRGB as 2.0.2; on a theme with
//     --ramp-1…5 only sequential parts without tone take the ramp (the oklab mix of the neighbouring stops), the rest keep their roles
//   - steps and durations per build (rows, whole, cells), highlights at their steps
//   - more than 12×12: numbers off with a warning; too many labels: every k-th label with a warning, labels ≥ 24 px;
//     long column labels turn vertical
//   - the readable layer is a table of the values (header row + one row per label)
//   node tools/test-heatmap.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, studio } from './studio.mjs';

let fails = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fails++; console.log('FAIL ' + msg); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

// ---- without a browser ----
let C = null;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'components', 'heatmap-core', 'index.js'), 'utf8'),
  { egatariParts: { define: (meta, f) => { C = f({}); } }, console, Math, String, JSON, Number, Array, Object, Error, isFinite });

// row normalisation (confusion matrix): each row sums to 1; a zero row stays 0
const N = C.normalizeRows([[45, 3, 2], [6, 38, 6], [0, 0, 0]]);
ok(near(N[0][0], 0.9) && near(N[1][1], 0.76) && near(N[0][2], 0.04), `normalizeRows: 45/50 = 0.9, 38/50 = 0.76 (${N[0]})`);
ok(N.slice(0, 2).every((r) => near(r.reduce((a, v) => a + v, 0), 1)), 'normalizeRows: rows sum to 1');
ok(N[2].every((v) => v === 0), 'normalizeRows: a zero row stays 0');

// domain and mapping
let d = C.domain([[2, 8], [5, 10]], 'sequential', 0, null);
ok(d.lo === 0 && d.hi === 10 && d.c === 5, `sequential domain from 0 to the maximum (${JSON.stringify(d)})`);
ok(near(C.frac(5, 'sequential', d), 0.5) && C.frac(10, 'sequential', d) === 1 && C.frac(0, 'sequential', d) === 0, 'sequential: 0 → 0, 5 → 0.5, 10 → 1');
ok(C.frac(12, 'sequential', d) === 1 && C.frac(-3, 'sequential', d) === 0, 'sequential: outside the range clamps');
d = C.domain([[-3, 1], [0.5, 2]], 'sequential', 0, null);
ok(d.lo === -3 && d.hi === 2, 'sequential domain keeps a negative minimum');
d = C.domain([[1, 0.6], [-0.2, 1]], 'diverging', 0, null);
ok(d.lo === -1 && d.hi === 1 && d.c === 0, `diverging domain symmetric around 0 (${JSON.stringify(d)})`);
d = C.domain([[0.3, 0.6]], 'diverging', 0.5, null);
ok(near(d.lo, 0.3) && near(d.hi, 0.7) && d.c === 0.5, `diverging around center 0.5 (${JSON.stringify(d)})`);
d = C.domain([[0.3]], 'diverging', 0, [-1, 1]);
ok(near(C.frac(-0.5, 'diverging', d), -0.5) && near(C.frac(0.25, 'diverging', d), 0.25) && C.frac(0, 'diverging', d) === 0, 'diverging range [-1, 1]: −0.5 → −0.5 (low side), 0.25 → 0.25, 0 → 0');
ok(C.frac(-2, 'diverging', d) === -1 && C.frac(3, 'diverging', d) === 1, 'diverging clamps at ±1');

// the text colour per cell: the cell colour is never moved (it is the data); the text is --fg or --bg, whichever contrasts more,
// and where that is under 4.5:1 the number gets a halo in the other colour, which itself reaches 4.5:1 against the text
const THEMES = { default: { bg: [255, 255, 255], fg: [34, 34, 34], tones: [[0x1f, 0x4e, 0x8c], [0xc5, 0x05, 0x16], [0x74, 0x44, 0x00]] } };
let halos = 0;
for (const [name, th] of Object.entries(THEMES)) for (const tone of th.tones) {
  let bad = [];
  for (let i = 0; i <= 200; i++) {
    const p = i / 200, o = C.pick(tone, th.bg, th.fg, p), col = C.mix(tone, th.bg, p), text = o.text === 'fg' ? th.fg : th.bg, other = o.text === 'fg' ? th.bg : th.fg;
    if (o.p !== p) bad.push(`p ${p} moved to ${o.p}`);
    const onCell = C.contrast(col, text), alt = C.contrast(col, other);
    if (onCell < alt) bad.push(`p ${p}: the lower-contrast text colour`);
    if (o.halo) { halos++; if (C.contrast(text, other) < 4.5) bad.push(`p ${p}: halo under 4.5:1 against the text`); }
    else if (onCell < 4.5) bad.push(`p ${p}: ${onCell.toFixed(2)}:1 without a halo`);
  }
  ok(bad.length === 0, `pick (${name}, tone ${tone}): p unchanged, the higher-contrast text colour, ≥ 4.5:1 on the cell or with a halo (${bad.slice(0, 3).join('; ')})`);
}
ok(halos > 0, `pick: the mid-lightness band needs a halo somewhere on the ramps (${halos} of 603)`);
ok(C.pick([0x1f, 0x4e, 0x8c], [255, 255, 255], [34, 34, 34], 0).text === 'fg' && C.pick([0x1f, 0x4e, 0x8c], [255, 255, 255], [34, 34, 34], 1).text === 'bg', 'pick: dark text on the background colour, light text on the full tone');

// label thinning and rotation
const est = (s) => C.est(s, 24);
let L = C.layout({ W: 1180, H: 440, rows: ['ねこ', 'いぬ', 'うさぎ'], cols: ['ねこ', 'いぬ', 'うさぎ'], legend: ['100%', '50%', '0%'], xl: '予測', yl: '正解' });
ok(L.kc === 1 && L.kr === 1 && L.fs === 26 && L.orient === 'h', `3×3: every label, 26 px, horizontal (${L.kc}, ${L.kr}, ${L.fs}, ${L.orient})`);
const many = Array.from({ length: 40 }, (_, i) => 'w' + i);
L = C.layout({ W: 1180, H: 440, rows: many, cols: many, legend: ['1', '0.5', '0'] });
ok(L.kr > 1 && L.kc > 1 && L.fs >= 24, `40×40 in 440 px: thinned (every ${L.kc} / ${L.kr}), ${L.fs} px`);
ok(L.kr * L.cs >= 24 * 1.25 - 1e-6, `40×40: row label pitch ${(L.kr * L.cs).toFixed(1)} px ≥ 30 px`);
ok(L.notes.length === 2 && /every \d+(st|nd|rd|th) column/.test(L.notes[0]), `40×40: two warnings (${L.notes.join(' | ')})`);
ok(JSON.stringify(C.shown(10, 3)) === '[0,3,6,9]', 'shown(10, 3): every 3rd label from the first');
const longCols = ['とても長い列の名前その一', 'とても長い列の名前その二', 'とても長い列の名前その三', 'とても長い列の名前その四', 'とても長い列の名前その五', 'とても長い列の名前その六'];
L = C.layout({ W: 1180, H: 440, rows: ['a', 'b', 'c'], cols: longCols, legend: ['1', '0'] });
ok(L.orient === 'v' && L.kc === 1, `long column labels: vertical, all shown (${L.orient}, every ${L.kc})`);
L = C.layout({ W: 1180, H: 440, rows: ['a', 'b', 'c'], cols: longCols, legend: ['1', '0'], rotate: '0' });
ok(L.orient === 'h' && L.kc > 1, `rotate="0": horizontal, thinned (every ${L.kc})`);
ok(est('12') < est('ねこ') && near(C.est('−0.5', 10, 0.7), 28, 1e-6), 'est: digits narrower than kana; cell numbers at 0.7 em, the minus sign too');

// number size: ≥ 24 px or none
ok(C.numberSize(120, ['45', '90%'], 2) >= 24, 'numberSize: two lines fit in 120 px');
ok(C.numberSize(40, ['−0.35'], 1) === 0, 'numberSize: −0.35 does not fit 40 px at 24 px → 0 (off)');
ok(C.numberSize(98, ['−0.35'], 1) >= 24, 'numberSize: −0.35 fits 98 px');

// steps
let s = C.steps(3, 3, 'rows', []);
ok(s.steps === 3 && s.cell[0][2] === 1 && s.cell[2][0] === 3, `rows: one row per step (${s.steps} steps)`);
s = C.steps(3, 3, 'rows', [[0, 1], [2, 2]]);
ok(s.steps === 4 && s.hl.every((h) => h.st === 4), 'rows: highlights together after the rows');
s = C.steps(4, 4, 'whole', [[0, 1]]);
ok(s.steps === 1 && s.hl[0].st === 1 && s.cell[3][3] === 1, 'whole: everything at step 1');
s = C.steps(4, 4, 'cells', [[0, 1], [2, 2], [3, 0]]);
ok(s.steps === 4 && s.hl.map((h) => h.st).join() === '2,3,4' && s.cell[3][3] === 1, 'cells: grid at step 1, one highlight per step');
s = C.steps(4, 4, 'cells', [[0, 1, 5]]);
ok(s.steps === 5 && s.hl[0].st === 5, 'a highlight with its own step');

// base.ramp (the helper the part uses) and its inverse: the fallback inside var(--ramp-k, …) is the colour before ramps
let B = null;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'components', 'base', 'index.js'), 'utf8'),
  { egatariParts: { define: (meta, f) => { if (meta.name === 'base') B = f({ shape: {} }); } }, console, Math, String, JSON, Number, Array, Object, Error, isFinite, HTMLElement: class {} });
const fallbackAt = (s, i) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { if (d === 0) return s.slice(i, j); d--; } } return null; };
const unramp = (s) => { const m = /var\(--ramp-\d, /.exec(s); return m ? fallbackAt(s, m.index + m[0].length) : s; };
// the ramp string base.ramp gives for the same fallback at the same t (t from the fallback's percentage)
const rampOf = (s) => { const old = unramp(s), m = /^color-mix\(in oklab, var\(--\w+\) ([\d.]+)%, var\(--bg\)\)$/.exec(old); const t = m ? +m[1] / 100 : old === 'var(--bg)' ? 0 : 1; return B.ramp(t, old); };
const rgbHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---- in a browser ----
const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-heatmap-')));
fs.mkdirSync(work, { recursive: true });
const ramp = Array.from({ length: 11 }, (_, i) => +(i / 10).toFixed(1));
const el = (attrs, data, h = 300) => `<m-heatmap ${attrs} style="height:${h}px"><script type="application/json">${JSON.stringify(data)}</script></m-heatmap>`;
const cols11 = ramp.map((_, i) => 'c' + i);
const FINE = [0, 0.025, 0.05, 0.075].map((o) => ramp.map((v) => Math.min(1, +(v + o).toFixed(3))));
const slides = [
  // 0–2: sequential ramps in each tone, 0 to 1 by 0.025 (range fixed so the colour of value v is v × 100 %), 3: a full diverging ramp
  ...['term', 'emph', 'accent2'].map((t) => el(`id="seq-${t}" tone="${t}" range="[0,1]" digits="2"`, { rows: ['a', 'b', 'c', 'd'], cols: cols11, values: FINE }, 430)),
  el('id="div" scale="diverging" range="[-1,1]" digits="1"', { rows: ['−', '+'], cols: cols11, values: [ramp.map((v) => -v), ramp] }, 230),
  el('id="conf" normalize="row" show="both" diag="on" xl="予測" yl="正解"', { rows: ['ねこ', 'いぬ', 'うさぎ'], cols: ['ねこ', 'いぬ', 'うさぎ'], values: [[45, 3, 2], [6, 38, 6], [1, 4, 45]] }, 430),
  el('id="cells" digits="2"', { rows: ['a', 'b', 'c', 'd'], cols: ['a', 'b', 'c', 'd'], values: [[0.6, 0.1, 0.2, 0.1], [0.4, 0.3, 0.2, 0.1], [0.1, 0.1, 0.7, 0.1], [0.1, 0, 0.6, 0.3]], highlight: [[2, 2], [3, 2], [0, 0, 6]] }, 430),
  el('id="big"', { rows: Array.from({ length: 40 }, (_, i) => 'w' + i), cols: Array.from({ length: 40 }, (_, i) => 'w' + i), values: Array.from({ length: 40 }, (_, r) => Array.from({ length: 40 }, (_, c) => Math.abs(Math.sin(r * 0.3 + c * 0.17)))) }, 430),
  el('id="long"', { rows: ['a', 'b', 'c'], cols: longCols, values: [[1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [1, 3, 5, 2, 4, 6]] }, 430),
];
// a theme with colour ramps (spec §8.4): the default theme plus --ramp-1…5 (pale yellow → orange → dark violet, lightness monotone)
const RAMP = ['#f7f3e3', '#f4c56a', '#e07b39', '#8e3b46', '#2b2350'];
// a theme without ramps: the shipped themes have --ramp-1…5 since Studio 0.6.2x, so here they are cleared (initial: the
// guaranteed-invalid value, so var(--ramp-k, …) takes its fallback), as in a theme from before ramps
const NO_RAMP_CSS = `<style>:root{${[1, 2, 3, 4, 5].map((i) => `--ramp-${i}:initial !important`).join(';')}}</style>`;
const deck = (theme) => `<!DOCTYPE html>
<html lang="ja" data-theme="${theme.replace('+ramp', '')}"><head><meta charset="utf-8"><title>m-heatmap test</title>${theme.endsWith('+ramp') ? `<style>:root{${RAMP.map((c, i) => `--ramp-${i + 1}:${c}`).join(';')}}</style>` : NO_RAMP_CSS}</head><body><div id="stage">
${slides.map((b, i) => `<section class="slide noconcl" id="s-h${i}"><h2>ヒートマップ ${i}</h2><div class="body">${b}</div></section>`).join('\n')}
</div></body></html>`;

const b = await S.browser.launch();
try {
  for (const theme of ['default', 'kokugo', 'business', 'default+ramp']) {
    const src = path.join(work, `heatmap-${theme}-src.html`), out = path.join(work, `heatmap-${theme}.html`);
    fs.writeFileSync(src, deck(theme));
    S.build(src, out);
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const warns = [], errors = [];
    p.on('console', (m) => { if (m.type() === 'warning') warns.push(m.text()); if (m.type() === 'error') errors.push(m.text()); });
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(S.browser.fileUrl(out));
    await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    const r = await p.evaluate(async () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const g = cv.getContext('2d', { willReadFrequently: true });
      const rgb = (s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
      const lum = (c) => { const f = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const out = { cells: [], fills: [], cellFill: [], steps: {}, dur: {}, labels: {}, table: {}, hl: {}, stops: [] };
      for (let i = 0; i < DECK.slides.length; i++) {
        const s = DECK.slides[i];
        DECK.seek(i, s._max, Infinity);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        for (const c of s._comps) {
          out.steps[c.id] = c.steps;
          out.dur[c.id] = Array.from({ length: c.steps + 2 }, (_, k) => c.duration(k));
          const texts = [...c.querySelectorAll('svg text')];
          out.labels[c.id] = { n: texts.length, min: Math.min(...texts.map((t) => parseFloat(t.getAttribute('font-size')))), rotated: texts.filter((t) => /rotate\(-90/.test(t.getAttribute('transform') || '')).length,
            rowLabels: texts.filter((t) => t.getAttribute('text-anchor') === 'end').length };
          const svg = c.querySelector('svg');
          const cellGroups = [...svg.children[1].children];
          for (const cg of cellGroups) {
            const rect = cg.querySelector('rect'), fill = getComputedStyle(rect).fill, style = rect.getAttribute('style') || '';
            out.fills.push(style);
            const idx = cellGroups.indexOf(cg);
            out.cellFill.push({ id: c.id, i: idx, style, paint: rgb(fill).join() });
            for (const t of cg.querySelectorAll('text')) {
              const ts = getComputedStyle(t), tf = rgb(ts.fill), halo = ts.stroke !== 'none' && /^stroke/.test(ts.paintOrder) ? rgb(ts.stroke) : null;
              out.cells.push({ id: c.id, txt: t.textContent, cr: +cr(tf, rgb(fill)).toFixed(2), fill, halo: halo ? { cr: +cr(tf, halo).toFixed(2), w: parseFloat(ts.strokeWidth) } : null });
            }
          }
          for (const st of svg.querySelectorAll('linearGradient stop')) out.stops.push({ id: c.id, style: st.getAttribute('style') || '', paint: rgb(getComputedStyle(st).stopColor).join() });
          const tb = c.querySelector('.sr-only table');
          out.table[c.id] = tb ? { rows: tb.querySelectorAll('tr').length, cells: tb.querySelectorAll('td').length, first: (tb.querySelector('td') || {}).textContent, hl: [...tb.querySelectorAll('td')].filter((x) => /強調/.test(x.textContent)).length } : null;
          // highlight frames per step (opacity of the frame groups at each step's end)
          const frames = [...svg.children[2].children];
          out.hl[c.id] = [];
          for (let k = 0; k <= c.steps; k++) { c.render(k, Infinity, {}); out.hl[c.id].push(frames.filter((f) => +f.getAttribute('opacity') === 1).length); }
          c.render(c.steps, Infinity, {});
        }
      }
      return out;
    });
    // the 2.0.2 colour of each fill: the fallback inside the ramp wrapper (base.ramp gives every stop the same fallback)
    const items = [...r.cellFill.map((x) => ({ ...x, prop: 'fill' })), ...r.stops.map((x) => ({ ...x, prop: 'stop-color' }))];
    const olds = items.map((x) => ({ id: x.id, css: x.prop + ':' + unramp(x.style.replace(/^[\w-]+:|;$/g, '')) + ';' }));
    const oldPaint = await p.evaluate((list) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const g = cv.getContext('2d', { willReadFrequently: true });
      const rgb = (s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1, 1); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(); };
      return list.map(({ id, css }) => { const svg = document.getElementById(id).querySelector('svg'), e = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); e.setAttribute('style', css.replace(/^stop-color:/, 'fill:')); svg.appendChild(e); const v = rgb(getComputedStyle(e).fill); e.remove(); return v; });
    }, olds);
    await p.close();
    const ramped = items.filter((x) => /--ramp-/.test(x.style));
    if (!theme.endsWith('+ramp')) {
      const diff = items.filter((x, i) => x.paint !== oldPaint[i]);
      ok(diff.length === 0 && items.length > 400, `${theme}: without ramps every cell and legend colour (${items.length}) paints the same 8-bit sRGB as 2.0.2${diff.length ? ': ' + diff.slice(0, 3).map((x) => `${x.id} ${x.style}`).join('; ') : ''}`);
    } else {
      // conf has no tone: the ramp; seq-* (tone written) and div (diverging) keep their roles
      ok(ramped.length > 0 && ramped.every((x) => x.id === 'conf' || x.id === 'cells' || x.id === 'big' || x.id === 'long'), `${theme}: only sequential parts without tone use the ramp (${[...new Set(ramped.map((x) => x.id))]})`);
      const want = (t) => { const x = Math.max(0, Math.min(1, t)) * 4, k = Math.min(3, Math.floor(x + 1e-9)); return C.mix(rgbHex(RAMP[k]), rgbHex(RAMP[k + 1]), 1 - (x - k)); };
      const conf = r.cellFill.filter((x) => x.id === 'conf'), V = [[45, 3, 2], [6, 38, 6], [1, 4, 45]];
      const bad = conf.filter((x) => { const w = want(V[Math.floor(x.i / 3)][x.i % 3] / 50), got = x.paint.split(',').map(Number); return got.some((v, j) => Math.abs(v - w[j]) > 1.5); });
      ok(conf.length === 9 && bad.length === 0, `${theme}: conf cells paint the ramp colour at their value (±1 of the oklab mix of the neighbouring stops)${bad.length ? ': ' + bad.map((x) => x.i + ' ' + x.paint).join('; ') : ''}`);
      const same = items.filter((x, i) => !/--ramp-/.test(x.style) && x.paint !== oldPaint[i]);
      ok(same.length === 0, `${theme}: parts that keep their roles paint the same as without ramps`);
    }
    ok(errors.length === 0, `${theme}: no console errors (${errors.join(' | ')})`);
    // contrast counting the halo: on the cell ≥ 4.5:1, or a 2–3 px halo (paint-order: stroke) that reaches 4.5:1 against the text
    const low = r.cells.filter((x) => x.cr < 4.5 && !(x.halo && x.halo.cr >= 4.5 && x.halo.w >= 2 && x.halo.w <= 3));
    const haloed = r.cells.filter((x) => x.halo);
    ok(r.cells.length > 150 && low.length === 0, `${theme}: all ${r.cells.length} cell numbers ≥ 4.5:1 against their cell or their halo${low.length ? ': ' + low.map((x) => `${x.id} "${x.txt}" ${x.cr}`).join(', ') : ''} (lowest on the cell ${Math.min(...r.cells.map((x) => x.cr))}, ${haloed.length} with a halo)`);
    ok(haloed.length > 0 && haloed.every((x) => x.halo.cr >= 4.5), `${theme}: the halo case occurs on the ramps and each halo reaches 4.5:1 against its text (${haloed.map((x) => x.halo.cr).join(', ')})`);
    // cell colours equal the scale exactly (never moved for the text): value v on [0, 1] → v × 100 % of the tone
    const want = (id, i) => {
      if (id.startsWith('seq-')) { const v = FINE[Math.floor(i / 11)][i % 11], t = id.slice(4); return v <= 0 ? 'fill:var(--bg);' : v >= 1 ? `fill:var(--${t});` : `fill:color-mix(in oklab, var(--${t}) ${+(v * 100).toFixed(2)}%, var(--bg));`; }
      if (id === 'div') { const v = ramp[i % 11], t = i < 11 ? 'emph' : 'term'; return v <= 0 ? 'fill:var(--bg);' : v >= 1 ? `fill:var(--${t});` : `fill:color-mix(in oklab, var(--${t}) ${+(v * 100).toFixed(2)}%, var(--bg));`; }
      if (id === 'conf') { const V = [[45, 3, 2], [6, 38, 6], [1, 4, 45]], v = V[Math.floor(i / 3)][i % 3] / 50; return `fill:color-mix(in oklab, var(--term) ${+(v * 100).toFixed(2)}%, var(--bg));`; }
      return null;
    };
    const off = r.cellFill.filter((x) => want(x.id, x.i) !== null && 'fill:' + unramp(x.style.slice(5, -1)) + ';' !== want(x.id, x.i));
    ok(r.cellFill.filter((x) => want(x.id, x.i) !== null).length === 3 * 44 + 22 + 9 && off.length === 0, `${theme}: cell colours equal the scale exactly${off.length ? ': ' + off.slice(0, 4).map((x) => `${x.id}[${x.i}] ${x.style} ≠ ${want(x.id, x.i)}`).join('; ') : ''}`);
    ok(r.fills.every((f) => /^(var\(--(bg|term|emph|accent2)\)|color-mix\(in oklab, var\(--(term|emph|accent2)\) [\d.]+%, var\(--bg\)\))$/.test(unramp(f.slice(5, -1))) && (!/--ramp-/.test(f) || f.slice(5, -1) === rampOf(f.slice(5, -1)))), `${theme}: cell fills are theme colours or color-mix of them (${[...new Set(r.fills.filter((f) => !/var\(--/.test(f)))].join(', ')})`);
    if (theme !== 'default') continue;
    // steps and durations
    ok(r.steps.conf === 3 && r.dur.conf.join() === '0,0.8,0.8,0.8,0', `normalize="row": build rows, 3 steps, 0.8 s each (${r.steps.conf}: ${r.dur.conf})`);
    ok(r.steps['seq-term'] === 1, 'whole: 1 step');
    ok(r.steps.cells === 6 && r.hl.cells.join() === '0,0,1,2,2,2,3', `cells: grid, then one highlight per step; the third at its own step 6 (${r.hl.cells})`);
    ok(r.hl.conf.join() === '0,1,2,3', `diag: the diagonal frame comes with its row (${r.hl.conf})`);
    // numbers, labels, warnings
    ok(!r.cells.some((x) => x.id === 'big'), '40×40: no numbers in the cells');
    ok(warns.some((w) => /40×40 cells is more than 12×12/.test(w)), '40×40: warns that numbers are off');
    ok(warns.some((w) => /40 rows are too many to label/.test(w)) && warns.some((w) => /40 columns are too many to label/.test(w)), '40×40: warns about thinned labels');
    ok(r.labels.big.min >= 24 && r.labels.big.rowLabels < 40 && r.labels.big.rowLabels >= 5, `40×40: labels ≥ 24 px, ${r.labels.big.rowLabels} of 40 row labels`);
    ok(r.labels.long.rotated === 6 && r.labels.long.min >= 24, `long column labels drawn vertically (${r.labels.long.rotated}), ≥ 24 px`);
    ok(r.cells.filter((x) => x.id === 'conf').length === 18, 'show="both": count and percent in each of the 9 cells');
    ok(r.cells.some((x) => x.id === 'conf' && x.txt === '90%') && r.cells.some((x) => x.id === 'conf' && x.txt === '76%'), 'confusion matrix: 45/50 → 90%, 38/50 → 76%');
    ok(r.cells.some((x) => x.id === 'div' && x.txt === '−1.0'), 'negative numbers with the minus sign (−)');
    // readable layer
    ok(r.table.conf && r.table.conf.rows === 4 && r.table.conf.cells === 9 && r.table.conf.first === '45（90%）', `readable layer: a table of the values (${JSON.stringify(r.table.conf)})`);
    ok(r.table.cells && r.table.cells.hl === 3, 'readable layer marks the highlighted cells');
  }
} finally { await b.close(); }
console.log(fails ? `\ntest-heatmap: ${fails} of ${n} failed` : `test-heatmap: ok (${n} checks)`);
process.exit(fails ? 1 : 0);
