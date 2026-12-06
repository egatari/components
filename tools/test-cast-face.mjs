// The library part `cast-face` (handoff #148, spec extensions/cast.md §2.1), in a browser through the registry shim:
//   1. defined through the registry, frozen; styles, expressions and eye states as in cast §2.1
//   2. every style × expression × eye × mouth: the same state draws the same DOM whatever was drawn before (the player calls
//      set from the time; video frames come in any order); features stay inside the head; eyes and mouth differ by state;
//      the seven expressions differ from each other in every style
//   3. what the player needs (dev, 12/5): no width, height, style or id on the svg or inside it, no animation elements or CSS
//      animation, aria-hidden; colours from opts.colour, else var(--cast-colour), and var(--bg)
//   4. unknown style → round, unknown expression → neutral, unknown eye → open
//   and a sheet of all faces (sheet.png in the work folder) for looking at them
//   node tools/test-cast-face.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, studio } from './studio.mjs';
import { c2Bundle } from './parts.mjs';

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-cast-face-')));
fs.mkdirSync(work, { recursive: true });
const page0 = path.join(work, 'cast-face.html');
fs.writeFileSync(page0, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
:root{--bg:#fff;--fg:#222;--term:#1f4e8c;--emph:#b8321f;--accent2:#2e7d4f}
body{margin:0;background:var(--bg);font:14px sans-serif;color:var(--fg)}
#sheet{display:grid;grid-template-columns:90px repeat(7,104px);gap:6px 4px;padding:10px}
#sheet div{text-align:center} #sheet svg{width:96px;height:96px;display:block;margin:auto}
.row{display:flex;gap:2px;justify-content:center} .row svg{width:48px!important;height:48px!important}
</style></head><body><div id="sheet"></div>
<script>${c2Bundle(ROOT, 'cast-face').replace(/<\/script/gi, '<\\/script')}</script></body></html>`);
const b = await S.browser.launch();
try {
  const page = await b.newPage({ viewport: { width: 900, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(S.browser.fileUrl(page0));
  const r = await page.evaluate(() => {
    const F = EGATARI_PARTS_SHIM.get('cast-face', '1.0.1'), out = { frozen: Object.isFrozen(F) && Object.isFrozen(F.styles) && Object.isFrozen(F.expressions) && Object.isFrozen(F.eyes), styles: F.styles, expressions: F.expressions, eyes: F.eyes };
    const host = document.createElement('div'); document.body.appendChild(host);
    const snap = (f) => f.el.outerHTML;
    const states = [];
    for (const st of F.styles) for (const x of F.expressions) for (const e of F.eyes) for (const o of [false, true]) states.push([st, x, e, o]);
    // 2. order: draw each state fresh, then again after drawing every other state of that style in a shuffled order
    const fresh = {}, faces = {};
    for (const st of F.styles) { faces[st] = F.make(st, { colour: 'var(--term)' }); host.appendChild(faces[st].el); }
    const draws = {};
    for (const [st, x, e, o] of states) { const f = F.make(st, { colour: 'var(--term)' }); host.appendChild(f.el); f.set(e, o, x); fresh[[st, x, e, o]] = snap(f); f.el.remove(); }
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const order = states.slice().sort(() => rnd() - 0.5), orderBad = [];
    for (const s of order) { const [st, x, e, o] = s; faces[st].set(e, o, x); if (snap(faces[st]) !== fresh[s]) orderBad.push(s.join('/')); }
    out.orderBad = orderBad;
    // inside the head: every feature's box within the head's box (2 units of margin for the stroke)
    const outside = [], stateSame = [];
    for (const [st, x, e, o] of states) {
      const f = F.make(st, { colour: 'var(--term)' }); host.appendChild(f.el); f.set(e, o, x);
      const kids = [...f.el.children], hb = kids[0].getBBox();
      for (const k of kids.slice(1)) {
        if (k.getAttribute('opacity') === '0') continue;
        const bb = k.getBBox();
        if (bb.x < hb.x + 2 || bb.y < hb.y + 2 || bb.x + bb.width > hb.x + hb.width - 2 || bb.y + bb.height > hb.y + hb.height - 2) outside.push([st, x, e, o, k.tagName].join('/'));
      }
      f.el.remove();
    }
    out.outside = outside;
    // eyes differ by eye state, mouth by open; expressions differ (open eyes, closed mouth, and open mouth)
    const part = (h, i) => { const d = document.createElement('div'); d.innerHTML = h; return [...d.firstChild.children][i].outerHTML; };
    for (const st of F.styles) for (const x of F.expressions) {
      const eyes = F.eyes.map((e) => part(fresh[[st, x, e, false]], 5));
      if (new Set(eyes).size !== 3) stateSame.push(`${st}/${x} eyes`);
      if (part(fresh[[st, x, 'open', false]], 7) === part(fresh[[st, x, 'open', true]], 7)) stateSame.push(`${st}/${x} mouth`);
    }
    out.stateSame = stateSame;
    out.exprSame = [];
    for (const st of F.styles) for (const o of [false, true]) {
      const seen = {};
      for (const x of F.expressions) { const h = fresh[[st, x, 'open', o]].replace(/data-expr="[^"]*"/, ''); if (seen[h]) out.exprSame.push(`${st} ${o ? 'open' : 'closed'}: ${seen[h]} = ${x}`); seen[h] = x; }
    }
    // 3
    const all = Object.values(fresh).join('');
    const probe = F.make('drop'); probe.set('half', true, 'happy');
    out.svgAttrs = [...probe.el.attributes].map((a) => a.name).sort();
    out.ids = /\sid="/.test(all);
    out.anim = /<(animate|animateTransform|animateMotion|set)\b|transition|animation/.test(all);
    out.aria = probe.el.getAttribute('aria-hidden');
    out.defColour = /var\(--cast-colour\)/.test(probe.el.outerHTML) && !/var\(--term\)/.test(probe.el.outerHTML);
    out.colours = [...new Set((all.match(/var\(--[a-z0-9-]+\)/g) || []))].sort();
    // 4
    const u = F.make('hexagon'); u.set('wink', 0, 'bored');
    out.unknown = [u.el.getAttribute('data-style'), u.el.getAttribute('data-eye'), u.el.getAttribute('data-mouth'), u.el.getAttribute('data-expr')].join(' ');
    host.remove();
    // the sheet: per style a row of expressions (open eyes, mouth closed), and under each the five other states, small
    const sheet = document.getElementById('sheet');
    const cell = (html) => { const d = document.createElement('div'); d.innerHTML = html; sheet.appendChild(d); return d; };
    cell(''); F.expressions.forEach((x) => cell(x));
    F.styles.forEach((st, si) => {
      const col = ['var(--term)', 'var(--emph)', 'var(--accent2)'][si];
      cell(st);
      F.expressions.forEach((x) => {
        const d = cell(''), f = F.make(st, { colour: col }); f.set('open', false, x); d.appendChild(f.el);
        const row = document.createElement('div'); row.className = 'row'; d.appendChild(row);
        [['half', false], ['closed', false], ['open', true]].forEach(([e, o]) => { const g = F.make(st, { colour: col }); g.set(e, o, x); row.appendChild(g.el); });
      });
    });
    return out;
  });
  ok(r.frozen && r.styles.join() === 'round,square,drop' && r.expressions.join() === 'neutral,happy,sad,angry,surprised,fear,relaxed' && r.eyes.join() === 'open,half,closed',
    'cast-face@1.0.1 defined through the registry, frozen (and its lists); 3 styles, 7 expressions (cast §2.1), eyes open/half/closed');
  ok(!r.orderBad.length, `the same state draws the same DOM after any other states (126 states)${r.orderBad.length ? ': ' + r.orderBad.slice(0, 5).join(' ') : ''}`);
  ok(!r.outside.length, `features inside the head${r.outside.length ? ': ' + r.outside.slice(0, 6).join(' ') : ''}`);
  ok(!r.stateSame.length, `eyes differ by eye state, the mouth by open/closed${r.stateSame.length ? ': ' + r.stateSame.join(' ') : ''}`);
  ok(!r.exprSame.length, `the seven expressions differ in every style, mouth closed and open${r.exprSame.length ? ': ' + r.exprSame.join('; ') : ''}`);
  ok(r.svgAttrs.join() === 'aria-hidden,class,data-expr,data-eye,data-mouth,data-style,focusable,viewBox' && !r.ids && !r.anim && r.aria === 'true',
    `svg without width, height, style or id; no animation (${r.svgAttrs.join(' ')})`);
  ok(r.defColour && r.colours.join() === 'var(--bg),var(--term)', `colours: opts.colour (else var(--cast-colour)) and var(--bg) only (${r.colours.join(' ')})`);
  ok(r.unknown === 'round open closed neutral', `unknown style, eye and expression fall back (${r.unknown})`);
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await (await page.$('#sheet')).screenshot({ path: path.join(work, 'sheet.png') });
  console.log(`sheet: ${path.join(work, 'sheet.png')}`);
  await page.close();
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-cast-face: ok');
process.exit(fails ? 1 : 0);
