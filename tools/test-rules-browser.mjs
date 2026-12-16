// The part rules of handoff #167 that need a browser, on every element part's demo built with the pinned Egatari Studio:
//   1. layout at an unchanged size (spec §8.4 Layout, M141): "a call at an unchanged size MUST be harmless, and a part SHOULD
//      do nothing then". At every slide and step (t = ∞), the player's own path is taken twice (a resize event at the same
//      viewport: the player calls layout on every part that has one and draws again at the same position). Each part with
//      layout must then be exactly as before (outerHTML), and its layout calls must write nothing (no DOM mutation inside the
//      call). tools/test-layout.mjs goes deeper for m-predict and m-timer (focus, viewer input, new sizes).
//   2. the fallback of --lit (spec §8.4, M143): with --lit made invalid (`--lit: initial`, as on a theme made before --lit),
//      every element the part paints through var(--lit, …) gets the colour of its fallback, which is a real colour (not
//      transparent); with --lit set, it gets --lit (the property is used, not shadowed).
//   node tools/test-rules-browser.mjs [work dir] [--only name,name]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, studio, pinLabel } from './studio.mjs';
import { migratedNames } from './parts.mjs';

const args = process.argv.slice(2);
const oi = args.indexOf('--only');
const only = oi >= 0 ? new Set(args.splice(oi, 2)[1].split(',').map((n) => n.replace(/^m-/, ''))) : null;
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const S = await studio();
const work = path.resolve(args[0] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-rules-browser-')));
fs.mkdirSync(work, { recursive: true });
const names = migratedNames(ROOT).filter((n) => !only || only.has(n));
ok(names.length > 0, `element parts: ${names.length} (Studio ${pinLabel()})`);
const usesLit = (n) => /var\(--lit\b/.test(fs.readFileSync(path.join(ROOT, 'components', n, 'index.js'), 'utf8'));

const browser = await S.browser.launch();
let withLayout = 0, litParts = 0;
try {
  for (const name of names) {
    const out = path.join(work, `demo-${name}.html`);
    try { S.build(path.join(S.compDir(name), 'demo.html'), out); }
    catch (e) { ok(false, `components/${name}/demo.html: build: ${String(e.stderr || e.message).slice(0, 400)}`); continue; }
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(S.browser.fileUrl(out));
    await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    // 1. layout at the same size
    const r = await page.evaluate(async () => {
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const tag = (c) => c.localName;
      const res = { parts: 0, positions: 0, changed: [], writes: [] };
      // the fonts first (as tools/test-c2-noreports.mjs): play once so that every face a slide needs has loaded
      DECK.slides.forEach((s, i) => { for (let k = 0; k <= s._max; k++) DECK.seek(i, k, Infinity); });
      await document.fonts.ready; await frame();
      const all = [...new Set(DECK.slides.flatMap((s) => s._comps || []))].filter((c) => typeof c.layout === 'function');
      res.parts = new Set(all.map(tag)).size;
      if (!all.length) return res;
      // count the DOM writes made inside each layout call
      let writes = 0;
      const ob = new MutationObserver(() => {});
      for (const c of all) {
        const lay = c.layout;
        c.layout = function (x) {
          ob.observe(c, { attributes: true, childList: true, subtree: true, characterData: true });
          try { return lay.call(this, x); } finally { writes += ob.takeRecords().length; ob.disconnect(); }
        };
      }
      for (let i = 0; i < DECK.slides.length; i++) {
        const s = DECK.slides[i], here = (s._comps || []).filter((c) => all.includes(c));
        if (!here.length) continue;
        for (let k = 0; k <= s._max; k++) {
          DECK.seek(i, k, Infinity); await frame();
          const before = here.map((c) => c.outerHTML);
          for (let n = 0; n < 2; n++) { writes = 0; window.dispatchEvent(new Event('resize')); await frame();
            if (writes) res.writes.push(`slide ${i + 1} step ${k}, call ${n + 1}: ${writes} write(s)`); }
          res.positions++;
          here.forEach((c, j) => { if (c.outerHTML !== before[j]) {
            const a = before[j], b = c.outerHTML; let d = 0; while (d < a.length && a[d] === b[d]) d++;
            res.changed.push(`${tag(c)} slide ${i + 1} step ${k}: …${a.slice(Math.max(0, d - 40), d + 60)}… → …${b.slice(Math.max(0, d - 40), d + 60)}…`); } });
        }
      }
      return res;
    });
    if (r.parts) {
      withLayout++;
      ok(r.changed.length === 0, `${name}: layout twice at the same size leaves the part as it was (${r.positions} positions)` + (r.changed.length ? ': ' + r.changed.slice(0, 2).join(' | ') : ''));
      ok(r.writes.length === 0, `${name}: layout at the same size writes nothing` + (r.writes.length ? ': ' + r.writes.slice(0, 3).join('; ') : ''));
    }
    // 2. the fallback of --lit
    if (usesLit(name)) {
      litParts++;
      const L = await page.evaluate(async () => {
        const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        const root = document.documentElement, out = { n: 0, bad: [] };
        const col = (v, prop) => { const p = document.createElement('div'); p.style.display = 'none'; p.style.color = v; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };
        const transparent = (c) => /^rgba\(.*,\s*0\)$/.test(c) || c === 'transparent';
        const PROPS = ['fill', 'stroke', 'color', 'stop-color', 'background-color'];
        for (let i = 0; i < DECK.slides.length; i++) {
          const s = DECK.slides[i];
          for (let k = 0; k <= s._max; k++) {
            DECK.seek(i, k, Infinity); await frame();
            const els = [...s.querySelectorAll('*')].filter((e) => /var\(--lit\b/.test((e.getAttribute('style') || '') + ' ' + PROPS.map((p) => e.getAttribute(p) || '').join(' ')));
            for (const e of els) {
              const raw = (e.getAttribute('style') || '').split(';').map((d) => d.split(':')).find((d) => d.length > 1 && /var\(--lit\b/.test(d.slice(1).join(':')));
              const prop = raw ? raw[0].trim() : PROPS.find((p) => /var\(--lit\b/.test(e.getAttribute(p) || ''));
              const expr = raw ? raw.slice(1).join(':').trim() : e.getAttribute(prop);
              const fb = expr.replace(/^.*?var\(--lit\s*,\s*/, '').replace(/\)\s*$/, '');
              const cssProp = prop === 'stop-color' ? 'stopColor' : prop.replace(/-([a-z])/g, (_, x) => x.toUpperCase());
              root.style.setProperty('--lit', 'initial');
              const got = getComputedStyle(e)[cssProp], want = col(fb);
              root.style.setProperty('--lit', 'rgb(1, 2, 3)');
              const lit = getComputedStyle(e)[cssProp];
              root.style.removeProperty('--lit');
              out.n++;
              if (got !== want || transparent(got) || lit !== 'rgb(1, 2, 3)') out.bad.push(`slide ${i + 1} step ${k} <${e.localName}> ${prop}: without --lit ${got} (fallback ${fb} = ${want}), with --lit ${lit}`);
            }
          }
        }
        return out;
      });
      ok(L.n > 0 && L.bad.length === 0, `${name}: var(--lit, …) falls back to its own colour on a theme without --lit (${L.n} painted elements)` + (L.n ? '' : ': none found') + (L.bad.length ? ': ' + L.bad.slice(0, 2).join(' | ') : ''));
    }
    ok(errors.length === 0, `${name}: no page error` + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
} finally { await browser.close(); }
ok(withLayout > 0, `parts with layout checked: ${withLayout}`);
console.log(fails ? `\n${fails} failure(s)` : `test-rules-browser: ok (${names.length} demos, ${withLayout} with layout, ${litParts} with --lit)`);
process.exit(fails ? 1 : 0);
