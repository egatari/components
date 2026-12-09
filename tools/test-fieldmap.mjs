// m-fieldmap 2.0.0 (handoff #131): field mapping between a document and a screen, built with the pinned Studio, in a browser
//   1. the demo: one step per pair; each pair numbers a box on both images; numbers do not overlap and sit beside their image, never on it (2.0.1)
//   2. lines never cross an image: row lines run between the two images, col lines left of both
//   3. the strip shows only the latest pair's text; the spoken name lists every pair (ja and en)
//   4. reports: one image (data), no alt (data), a box outside its image (data, clamped), text too wide (size), bad layout (attr)
//   node tools/test-fieldmap.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-fieldmap-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const img = (alt, w = 1000, h = 620) => `<img src="${GIF}"${alt === null ? '' : ` alt="${alt}"`} width="${w}" height="${h}">`;
const fm = (attrs, data, imgs = [img('書類'), img('画面')]) => `<m-fieldmap ${attrs}>${imgs.join('')}<script type="application/json">${JSON.stringify(data)}</script></m-fieldmap>`;
let n = 0;
const slide = (body) => `<section class="slide noconcl"><h2>t${++n}</h2><div class="body">${body}</div></section>`;
const build = (name, lang, slides) => {
  const src = path.join(work, name + '.html'), out = path.join(work, name + '.out.html');
  fs.writeFileSync(src, `<!DOCTYPE html><html lang="${lang}" data-theme="default"><head><meta charset="utf-8"><title>fieldmap ${name}</title></head><body><div id="stage">\n${slides.join('\n')}\n</div></body></html>`);
  S.build(src, out); return out;
};
const b = await S.browser.launch();
try {
  const open = async (file) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(S.browser.fileUrl(file));
    await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    return { p, errs };
  };
  // what is drawn at (i, k, t): images, numbered circles (by image), line extents, visible strip texts
  const look = (p, i, k, t = Infinity) => p.evaluate(([i, k, t]) => {
    DECK.seek(i, k, t);
    const e = DECK.slides[i]._comps[0], svg = e.querySelector('svg');
    const ims = [...svg.querySelectorAll('image')].map((x) => ({ x: +x.getAttribute('x'), y: +x.getAttribute('y'), w: +x.getAttribute('width'), h: +x.getAttribute('height') }));
    const vis = (el) => { for (let x = el; x && x !== svg; x = x.parentNode) if (x.getAttribute && x.getAttribute('opacity') !== null && +x.getAttribute('opacity') === 0) return false; return true; };
    const dots = [...svg.querySelectorAll('circle[data-part="mark"]')].map((c) => ({ id: c.getAttribute('data-part-id'), x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), r: +c.getAttribute('r'), on: vis(c) }));
    const lines = [...svg.querySelectorAll('path[data-part-line]')].map((l) => { const bb = l.getBBox(); return { x0: bb.x, x1: bb.x + bb.width, y0: bb.y, y1: bb.y + bb.height, on: vis(l) && +l.getAttribute('stroke-dashoffset') < 1 }; });
    const strip = [...svg.querySelectorAll('text[data-part-id^="text"]')].filter(vis).map((x) => x.textContent);
    return { ims, dots, lines, strip, steps: e.steps, aria: e.getAttribute('aria-label') };
  }, [i, k, t]);
  const reports = (p) => p.evaluate(() => [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ' ' + x.msg));

  // ---- 1–3. the demo
  {
    const out = path.join(work, 'demo.out.html');
    S.build(path.join(ROOT, 'components', 'fieldmap', 'demo.html'), out);
    const { p, errs } = await open(out);
    const r1 = await look(p, 0, 1), r3 = await look(p, 0, 3), c = await look(p, 1, 2);
    ok(r3.steps === 3 && c.steps === 2, `one step per pair (${r3.steps}, ${c.steps})`);
    ok(r1.dots.filter((d) => d.on).map((d) => d.id).sort().join() === 'nfrom1,nto1', 'step 1 shows only pair 1, numbered on both images');
    const beside = (d, im, left) => (left ? d.x + d.r <= im.x - 0.5 : d.x - d.r >= im.x + im.w + 0.5) && d.y - d.r >= im.y - 4.5 && d.y + d.r <= im.y + im.h + 4.5;
    for (const [tag, r] of [['row', r3], ['col', c]]) {
      const ds = r.dots, bad = [];
      ds.forEach((d, j) => ds.slice(j + 1).forEach((e) => { if (Math.hypot(d.x - e.x, d.y - e.y) < d.r + e.r) bad.push(d.id + '/' + e.id); }));
      ok(ds.length === 2 * (tag === 'row' ? 3 : 2) && !bad.length, `${tag}: numbers do not overlap (${bad.join(' ') || ds.length + ' numbers'})`);
      ok(ds.every((d) => (d.id.startsWith('nfrom') ? beside(d, r.ims[0], tag === 'row') : beside(d, r.ims[1], false))), `${tag}: every number beside its image (row: left of the document, right of the screen; col: right), within its height`);
    }
    const [A, B] = r3.ims;
    ok(r3.lines.every((l) => l.x0 >= A.x + A.w - 0.5 && l.x1 <= B.x + 0.5), 'row: lines run only between the two images');
    ok(c.lines.every((l) => l.x0 < Math.min(c.ims[0].x, c.ims[1].x) && l.x1 <= Math.max(c.ims[0].x, c.ims[1].x) + 0.5), 'col: lines run left of both images (to their left edges)');
    ok(r1.strip.join() === '1. 支払金額 → 支払金額' && r3.strip.join() === '3. 社会保険料等の金額 → 同じ名前の欄', `the strip shows the latest pair only (${r1.strip} / ${r3.strip})`);
    ok(/^欄の対応：給与の支払の証明/.test(r3.aria) && /1\. 支払金額 → 支払金額、2\. 源泉徴収税額 → 源泉徴収税額、3\./.test(r3.aria), 'the spoken name lists every pair');
    const mid = await look(p, 0, 2, 0.45);
    ok(mid.lines[1].on === false && mid.dots.some((d) => d.id === 'nfrom2' && d.on) && !mid.dots.some((d) => d.id === 'nto2' && d.on), 'mid-step: the document box first, the screen box after the line');
    ok(errs.length === 0, 'demo: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }

  // ---- 4. reports, and English
  {
    n = 0;
    const pair = { from: [0.1, 0.1, 0.2, 0.1], to: [0.5, 0.5, 0.2, 0.1], text: '支払金額 → 収入金額' };
    const file = build('rep', 'ja', [
      slide(fm('style="height:400px"', { pairs: [pair] }, [img('書類')])),
      slide(fm('style="height:400px"', { pairs: [pair] }, [img(null), img('画面')])),
      slide(fm('style="height:400px"', { pairs: [{ from: [0.9, 0.9, 0.3, 0.2], to: [0.5, 0.5, 0.2, 0.1] }] })),
      slide(fm('style="height:400px"', { pairs: [{ ...pair, text: 'とても長い説明の文がここに続いて要素の幅にはとても入りきらないくらいの長さになっている' }] })),
      slide(fm('layout="grid" style="height:400px"', { pairs: [pair] })),
    ]);
    const { p, errs } = await open(file);
    for (let i = 0; i < 5; i++) await look(p, i, 1);
    const rep = await reports(p);
    ok(rep.some((r) => /^data \[fieldmap\] put two child <img.*found 1/.test(r)), 'one image: data');
    ok(rep.some((r) => /^data \[fieldmap\] the first \(the document\) <img> needs alt/.test(r)), 'no alt: data');
    ok(rep.some((r) => /^data \[fieldmap\] pair 1: a box reaches outside its image/.test(r)), 'a box outside its image: data, clamped');
    ok(rep.some((r) => /^size \[fieldmap\] the text of pair 1/.test(r)), 'text too wide: size');
    ok(rep.some((r) => /^attr \[fieldmap\] layout="grid" is not row or col/.test(r)), 'bad layout: attr');
    ok(errs.length === 0, 'reports: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
    n = 0;
    const en = build('en', 'en', [slide(fm('style="height:400px"', { pairs: [{ ...pair, text: 'Amount paid → Income' }] }, [img('Pay slip'), img('Input screen')]))]);
    const o = await open(en), e = await look(o.p, 0, 1);
    ok(e.aria === 'Fields: from Pay slip to Input screen. 1. Amount paid → Income', 'en: spoken name (' + e.aria + ')');
    await o.p.close();
  }
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-fieldmap: ok');
process.exit(fails ? 1 : 0);
