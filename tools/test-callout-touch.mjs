// m-callout 2.2.0 (handoff #131): touch gestures and a phone frame, built with the pinned Studio, in a browser
//   1. the demo's phone slide: a frame around the image, the image's corners clipped, the image centred in its area
//   2. gestures appear only after their circle; they move during their step and rest afterwards (and at t = ∞)
//   3. a swipe's arrow points its way and stays inside the image; tap rings grow while moving
//   4. the spoken name carries the gesture words (ja, en); an unknown gesture is data, an unknown device attr
//   5. the first two slides (no gesture, no device) still draw no gesture marks and no frame
//   node tools/test-callout-touch.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-callout-touch-')));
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
    const e = DECK.slides[i]._comps[0], svg = e.querySelector('svg'), im = svg.querySelector('image');
    const img = { x: +im.getAttribute('x'), y: +im.getAttribute('y'), w: +im.getAttribute('width'), h: +im.getAttribute('height'), clip: im.getAttribute('clip-path') };
    const g = (e.items || []).map((o) => {
      if (!o.g) return null;
      const G = o.g, r = { kind: G.kind, op: +G.el.getAttribute('opacity') };
      if (G.rings.length) r.rings = G.rings.map((x) => [+x.getAttribute('r'), +x.getAttribute('opacity')]);
      if (G.arc) r.arc = +G.arc.getAttribute('stroke-dashoffset');
      if (G.path) { r.from = [G.cx, G.cy]; r.to = G.to; r.dot = [+G.dot.getAttribute('cx'), +G.dot.getAttribute('cy')]; r.dash = +G.path.getAttribute('stroke-dashoffset'); }
      return r;
    });
    const frame = [...svg.querySelectorAll('rect')].some((x) => /color-mix\(in srgb, ?var\(--fg\)/.test((x.getAttribute('fill') || '') + ' ' + (x.getAttribute('style') || '')));
    return { img, g, frame, w: e.clientWidth, aria: e.getAttribute('aria-label') };
  }, [i, k, t]);
  {
    const out = path.join(work, 'demo.out.html');
    S.build(path.join(ROOT, 'components', 'callout', 'demo.html'), out);
    const { p, errs } = await open(out);
    const end = await look(p, 2, 3);
    ok(end.frame && /^url\(#callout-\d+-\d+-\d+-clip-\d+\)$/.test(end.img.clip || ''), 'phone: a frame, the image clipped to its rounded corners');
    ok(end.img.x > 100, `phone: the image is centred in its area (x ${Math.round(end.img.x)})`);
    const [sw, lp, tap] = end.g;
    ok(sw.kind === 'swipe-up' && lp.kind === 'long-press' && tap.kind === 'tap', 'the three gestures are read');
    ok(end.g.every((x) => x.op === 1), 'at the end every gesture mark rests visible');
    ok(sw.to[1] < sw.from[1] && Math.abs(sw.to[0] - sw.from[0]) < 0.5 && sw.dash === 0, 'swipe-up: the arrow points up and is drawn');
    ok(sw.to[1] >= end.img.y + 7.9, 'swipe: the arrow stays inside the image');
    ok(lp.arc === 0, 'long press: the ring is full at rest');
    const s1a = await look(p, 2, 1, 0.1), s1m = await look(p, 2, 1, 0.9), s1z = await look(p, 2, 1, 5);
    ok(s1a.g[0].op === 0, 'step 1, t = 0.1: the swipe mark waits for its circle');
    ok(s1m.g[0].op === 1 && s1m.g[0].dot[1] < s1m.g[0].from[1] && s1m.g[0].dot[1] > s1m.g[0].to[1] && s1m.g[0].dash > 0, 'step 1 mid-move: the dot runs along a half-drawn arrow');
    ok(s1z.g[0].dash === 0 && s1z.g[1].op === 0 && s1z.g[2].op === 0, 'step 1 at rest: the arrow drawn; later gestures not shown');
    const t1 = await look(p, 2, 3, 0.5), t2 = await look(p, 2, 3, 0.9);
    const r1 = t1.g[2].rings[0], r2 = t2.g[2].rings[0];
    ok(r2[0] > r1[0], `tap: the ring grows while moving (${r1[0]} → ${r2[0]})`);
    ok(/：1\. （上へスワイプ）上へスワイプして 続きを見る、2\. （長押し）/.test(end.aria) && /3\. （タップ）/.test(end.aria), 'spoken name: gesture words (ja)');
    const plain = await look(p, 0, 5);
    ok(!plain.frame && !plain.img.clip && plain.g.every((x) => x === null) && plain.img.x === 0, 'the first slide: no frame, no gesture marks, image at the left as before');
    ok(errs.length === 0, 'demo: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }
  {
    const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    const deck = (lang, body) => {
      const src = path.join(work, lang + '.html'), out = path.join(work, lang + '.out.html');
      fs.writeFileSync(src, `<!DOCTYPE html><html lang="${lang}" data-theme="default"><head><meta charset="utf-8"><title>t</title></head><body><div id="stage"><section class="slide noconcl"><h2>t</h2><div class="body">${body}</div></section></div></body></html>`);
      S.build(src, out); return out;
    };
    const co = (attrs, callouts) => `<m-callout ${attrs} style="height:400px"><img src="${GIF}" alt="Screen" width="750" height="1500"><script type="application/json">${JSON.stringify({ callouts })}</script></m-callout>`;
    const en = await open(deck('en', co('device="phone"', [{ x: 0.5, y: 0.5, text: 'Open it', gesture: 'double-tap' }])));
    const e = await look(en.p, 0, 1);
    ok(e.aria === 'Screen: 1. (double-tap) Open it' && e.g[0].rings.length === 4, 'en: spoken name; double-tap has two pairs of rings (' + e.aria + ')');
    await en.p.close();
    const ja = await open(deck('ja', co('device="tablet"', [{ x: 0.5, y: 0.5, text: 'x', gesture: 'pinch' }])));
    await look(ja.p, 0, 1);
    const rep = await ja.p.evaluate(() => [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ' ' + x.msg));
    ok(rep.some((r) => /^data \[callout\] callout 1: gesture "pinch" is not/.test(r)), 'an unknown gesture: data');
    ok(rep.some((r) => /^attr \[callout\] device="tablet" is not phone/.test(r)), 'an unknown device: attr');
    ok(en.errs.length === 0 && ja.errs.length === 0, 'no page errors');
    await ja.p.close();
  }
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-callout-touch: ok');
process.exit(fails ? 1 : 0);
