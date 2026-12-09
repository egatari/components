// m-focus 2.0.0 (handoff #131): close-ups of a picture, built with the pinned Studio, in a browser
//   1. step 0 shows the whole picture; step k ends on view k (its box inside the visible range, centred), never past the picture
//   2. the move is continuous: mid-step the range lies between the two views; the same (k, t) gives the same range
//   3. the overview sits beside the picture (not over it), hidden at step 0, shown while zoomed, framing the current range;
//      while it is hidden the picture is centred in the element (2.0.1: no empty column at step 0)
//   4. the label strip shows the current view's name only; mark frames its key spot at the end of the step
//   5. reports: no image / no alt (data), a box outside (data, clamped), too few pixels (size), name too wide (size)
//   node tools/test-focus.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-focus-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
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
  const look = (p, i, k, t = Infinity) => p.evaluate(([i, k, t]) => {
    DECK.seek(i, k, t);
    const e = DECK.slides[i]._comps[0], svg = e.querySelector(':scope > svg'), inner = svg.querySelector('svg');
    const vb = inner.getAttribute('viewBox').split(' ').map(Number);
    const g = e.mapG, mapOn = g ? +g.getAttribute('opacity') : null, mapBox = g ? g.getBBox() : null;
    const labels = (e.labels || []).map((l) => (l && +l.getAttribute('opacity') > 0 ? l.textContent : null)).filter(Boolean);
    const marks = (e.marks || []).map((m) => (m ? +m.getAttribute('opacity') : null));
    const tr = (e.picG && e.picG.getAttribute('transform')) || '', dx = +((/translate\(([-\d.]+)/.exec(tr) || [])[1] || 0);
    return { dx, shift: e.shift, W: e.clientWidth, vb, pic: { w: +inner.getAttribute('width'), h: +inner.getAttribute('height') }, mapOn, mapX: mapBox && mapBox.x, labels, marks,
      views: e.views.map((r) => r.src), iw: e.geo.iw, ih: e.geo.ih, aria: e.getAttribute('aria-label') };
  }, [i, k, t]);
  {
    const out = path.join(work, 'demo.out.html');
    S.build(path.join(ROOT, 'components', 'focus', 'demo.html'), out);
    const { p, errs } = await open(out);
    const s0 = await look(p, 0, 0), s1 = await look(p, 0, 1), s3 = await look(p, 0, 3), mid = await look(p, 0, 2, 0.6), mid2 = await look(p, 0, 2, 0.6);
    const inside = (vb, r) => vb[0] <= r[0] * s1.iw + 0.5 && vb[1] <= r[1] * s1.ih + 0.5 && vb[0] + vb[2] >= (r[0] + r[2]) * s1.iw - 0.5 && vb[1] + vb[3] >= (r[1] + r[3]) * s1.ih - 0.5;
    ok(s0.vb[2] >= s0.iw - 0.5 || s0.vb[3] >= s0.ih - 0.5, `step 0 shows the whole picture (${s0.vb.map(Math.round)})`);
    ok(inside(s1.vb, s1.views[0]) && inside(s3.vb, s3.views[2]), 'steps 1 and 3 end on their views (the box inside the range)');
    const centre = (vb, r) => Math.abs(vb[1] + vb[3] / 2 - (r[1] + r[3] / 2) * s1.ih) < 1;
    ok(centre(s1.vb, s1.views[0]), 'the view is centred vertically on its box');
    ok([s0, s1, s3].every((s) => s.vb[0] >= -0.5 || s.vb[2] >= s.iw), 'the range never goes past the picture (left)');
    const between = (a, x, c) => (x >= Math.min(a, c) - 0.5 && x <= Math.max(a, c) + 0.5);
    const s2 = await look(p, 0, 2);
    ok(between(s1.vb[0], mid.vb[0], s2.vb[0]) && between(s1.vb[2], mid.vb[2], s2.vb[2]) && mid.vb[0] !== s1.vb[0], `mid-step the range is between views 1 and 2 (${mid.vb.map(Math.round)})`);
    ok(mid.vb.join() === mid2.vb.join(), 'the same (k, t) gives the same range');
    ok(s0.mapOn === 0 && s1.mapOn === 1 && s1.mapX >= s1.pic.w, `overview: hidden at step 0, shown zoomed, beside the picture (x ${Math.round(s1.mapX)} ≥ ${s1.pic.w})`);
    ok(s0.shift > 0 && Math.abs(s0.dx - s0.shift) < 0.5 && Math.abs(s0.dx + s0.pic.w / 2 - s0.W / 2) < 1 && s1.dx === 0, `step 0: the picture is centred (shift ${s0.dx}); zoomed: back at the left (${s1.dx})`);
    ok(s0.labels.length === 0 && s1.labels.join() === '1. 提出する人の名前と住所' && s3.labels.join() === '3. 還付される金額', 'the strip shows the current name only');
    ok(s3.marks[2] === 1 && (await look(p, 0, 3, 0.2)).marks[2] === 0, 'mark: framed at the end of its step, not at the start');
    ok(/^申告書の確認の画面（架空）.*。寄って見る所：1\. 提出する人の名前と住所、2\./.test(s1.aria), 'spoken name: alt and the places');
    ok(errs.length === 0, 'demo: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }
  {
    let n = 0;
    const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    const slide = (body) => `<section class="slide noconcl"><h2>t${++n}</h2><div class="body">${body}</div></section>`;
    const fo = (imgs, data) => `<m-focus style="height:400px">${imgs}<script type="application/json">${JSON.stringify(data)}</script></m-focus>`;
    const v = { views: [{ box: [0.1, 0.1, 0.3, 0.3], label: 'a' }] };
    const src = path.join(work, 'rep.html'), out = path.join(work, 'rep.out.html');
    fs.writeFileSync(src, `<!DOCTYPE html><html lang="ja" data-theme="default"><head><meta charset="utf-8"><title>focus rep</title></head><body><div id="stage">
${slide(fo('', v))}
${slide(fo(`<img src="${GIF}" width="2000" height="1200">`, v))}
${slide(fo(`<img src="${GIF}" alt="x" width="2000" height="1200">`, { views: [{ box: [0.8, 0.8, 0.5, 0.5] }] }))}
${slide(fo(`<img src="${GIF}" alt="x" width="400" height="300">`, v))}
${slide(fo(`<img src="${GIF}" alt="x" width="4000" height="3000">`, { views: [{ box: [0.1, 0.1, 0.5, 0.5], label: 'とても長い名前がここに続いて要素の幅にはとても入りきらないくらいの長さになっている名前' }] }))}
</div></body></html>`);
    S.build(src, out);
    const { p, errs } = await open(out);
    for (let i = 0; i < 5; i++) await p.evaluate((i) => DECK.seek(i, 1, Infinity), i);
    const rep = await p.evaluate(() => [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ' ' + x.msg));
    ok(rep.some((r) => /^data \[focus\] put the picture in/.test(r)), 'no image: data');
    ok(rep.some((r) => /^data \[focus\] the <img> needs alt/.test(r)), 'no alt: data');
    ok(rep.some((r) => /^data \[focus\] view 1: a box reaches outside the picture/.test(r)), 'a box outside: data, clamped');
    ok(rep.some((r) => /^size \[focus\] view 1 shows \d+ px of the picture across \d+ px/.test(r)), 'too few pixels: size');
    ok(rep.some((r) => /^size \[focus\] the label of view 1/.test(r)), 'name too wide: size');
    ok(errs.length === 0, 'reports: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-focus: ok');
process.exit(fails ? 1 : 0);
