// m-molecule in print and PDF (handoff #117: "the atom symbols did not show in a PDF"), through its demo built with the pinned
// Studio, in a browser. For every model in the demo, at its last step:
//   - print (beforeprint, as Studio's tools/pdf.mjs and the browser's print dispatch it) draws SVG, with the same atom symbols
//     as the screen at that state (the same set, in the same places): print does not lose symbols
//   - under print media each symbol is shown (not display:none, not hidden, opacity > 0), inside the element and the page, at
//     24 px or more, and its fill differs from its halo (the sphere's colour)
//   - the models that show symbols on screen show at least one in print
//   - a PDF is made (page.pdf, 1280 × 720 as tools/pdf.mjs); where pdftotext is installed, each page with a model carries the
//     letters of its symbols: for every capital letter, the page's count is at least the count of that letter in the slide's
//     other shown text (title, key, names, notes) plus the symbols with it, so a page that lost its symbols fails even when the
//     key and the text have the same letters (otherwise noted and skipped; the ubuntu CI installs poppler-utils)
//   node tools/test-molecule-print.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-molecule-print-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const deck = path.join(work, 'demo.html');
S.build(path.join(S.compDir('molecule'), 'demo.html'), deck);
// the symbols an element draws now: text over a sphere (centred, one or two letters), with what print needs to show them
const symbols = () => [...document.querySelectorAll('m-molecule')].map((c) => {
  const box = c.getBoundingClientRect();
  return [...c.querySelectorAll('text')].filter((t) => t.getAttribute('text-anchor') === 'middle' && /^[A-Z][a-z]?$/.test(t.textContent)).map((t) => {
    const cs = getComputedStyle(t), b = t.getBoundingClientRect();
    let shown = true;
    for (let e = t; e && e !== c; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) shown = false; }
    return { s: t.textContent, x: t.getAttribute('x'), y: t.getAttribute('y'), shown, size: parseFloat(cs.fontSize), fill: cs.fill, halo: cs.stroke,
      inside: b.left >= box.left - 1 && b.right <= box.right + 1 && b.top >= box.top - 1 && b.bottom <= box.bottom + 1 && b.width > 0 };
  });
});
const b = await S.browser.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(S.browser.fileUrl(deck));
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  await p.evaluate(() => document.fonts.ready);
  const n = await p.evaluate(() => document.querySelectorAll('m-molecule').length);
  // the screen at each model's last step, drawn with SVG (the renderer print uses; with WebGL the symbols are the same SVG text)
  const screen = await p.evaluate(`(() => { const els = [...document.querySelectorAll('m-molecule')];
    els.forEach((c) => { c._forceSvg = true; });
    const out = els.map((c, i) => { const si = DECK.slides.findIndex((s) => s._comps && s._comps.includes(c)); DECK.go(si, c.steps, false); DECK.seek(si, c.steps, Infinity); return (${symbols})()[i]; });
    els.forEach((c) => { c._forceSvg = false; c.redraw(); });
    return out; })()`);
  await p.emulateMedia({ media: 'print' });
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const print = await p.evaluate(`(${symbols})()`), renderers = await p.evaluate(() => [...document.querySelectorAll('m-molecule')].map((c) => c.getAttribute('data-renderer')));
  ok(n >= 2 && renderers.every((r) => r === 'svg'), `print draws every model (${n}) with SVG (${renderers.join(' ')})`);
  for (let i = 0; i < n; i++) {
    const key = (l) => l.map((t) => `${t.s}@${t.x},${t.y}`).sort().join(' ');
    ok(screen[i].length > 0, `model ${i}: the screen at the last step shows symbols (${screen[i].map((t) => t.s).join('')})`);
    ok(key(print[i]) === key(screen[i]), `model ${i}: print draws the same symbols in the same places as the screen at the last step (print ${print[i].map((t) => t.s).join('') || 'none'}, screen ${screen[i].map((t) => t.s).join('')})`);
    const bad = print[i].filter((t) => !t.shown || !t.inside || t.size < 24 || t.fill === t.halo || t.fill === 'none');
    ok(print[i].length > 0 && !bad.length, `model ${i}: under print media every symbol is shown, inside, ≥ 24 px, its fill unlike its halo${bad.length ? ': ' + JSON.stringify(bad[0]) : ''}`);
  }
  // per slide with a model, in print: the capital letters of the shown text that is not an atom symbol, letter by letter
  const others = await p.evaluate(() => [...document.querySelectorAll('m-molecule')].map((c) => {
    const slide = DECK.slides.find((s) => s._comps && s._comps.includes(c)), count = {};
    const isSym = (t) => t && t.localName === 'text' && t.closest('m-molecule') && t.getAttribute('text-anchor') === 'middle' && /^[A-Z][a-z]?$/.test(t.textContent);
    const shown = (e) => { for (; e && e !== slide.parentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; };
    const w = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const e = n.parentElement;
      if (!e || /^(script|style|template|title|desc)$/i.test(e.localName) || isSym(e) || !shown(e)) continue;
      for (const ch of n.textContent.match(/[A-Z]/g) || []) count[ch] = (count[ch] || 0) + 1;
    }
    return count;
  }));
  // check the check: with TEST_MOLECULE_PRINT_DROP=1 the parts draw no symbols for the PDF (page.pdf sends beforeprint again), which must fail
  if (process.env.TEST_MOLECULE_PRINT_DROP) await p.evaluate(() => document.querySelectorAll('m-molecule').forEach((c) => { c.props.symbols = false; c.redraw(); }));
  const pdf = path.join(work, 'demo.pdf');
  await p.pdf({ path: pdf, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  ok(fs.statSync(pdf).size > 1000, `a PDF is made (${fs.statSync(pdf).size} bytes)`);
  let text = null;
  try { text = execFileSync('pdftotext', ['-raw', pdf, '-'], { encoding: 'utf8' }); } catch { console.log('note pdftotext is not installed here: the PDF text check is skipped'); }
  if (text !== null) {
    const pages = text.split('\f'), sPages = await p.evaluate(() => [...document.querySelectorAll('m-molecule')].map((c) => DECK.slides.findIndex((s) => s._comps && s._comps.includes(c))));
    for (let i = 0; i < n; i++) {
      const have = {}, need = { ...others[i] };
      for (const ch of (pages[sPages[i]] || '').match(/[A-Z]/g) || []) have[ch] = (have[ch] || 0) + 1;
      for (const t of print[i]) for (const ch of t.s.match(/[A-Z]/g)) need[ch] = (need[ch] || 0) + 1;
      const short = Object.keys(need).filter((ch) => (have[ch] || 0) < need[ch]).map((ch) => `${ch} ${have[ch] || 0} < ${need[ch]}`);
      ok(!short.length, `PDF page ${sPages[i] + 1}: the symbols are text in the PDF, letter by letter beyond the slide's other text (${print[i].map((t) => t.s).join('')})${short.length ? ': ' + short.join(', ') : ''}`);
    }
  }
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-molecule-print: ok');
process.exit(fails ? 1 : 0);
