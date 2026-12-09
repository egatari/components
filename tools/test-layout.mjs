// layout(ctx) (spec §8.4 Layout; design G1) in m-timer and m-predict, built with the pinned Egatari Studio. The player calls
// layout on laid-out size changes, font loading and when the slide shows, then renders again. Studio scales the stage only
// with a transform, so a part's box changes only when the page lays it out anew (a column next to text whose fonts finish
// decoding after mount). Checks 1–3 call it with a hand-made ctx; check 4 sees the player's own calls:
//   1. the same size (spec 0bb840d: a player MAY call layout on every resize or each time the slide becomes current; a call at
//      an unchanged size MUST be harmless): five calls with instant true and entered false, with focus on a control (m-predict:
//      the count field with its caret; m-timer: the +1 min button), change nothing (no mutation in the part), keep viewer input,
//      focus and caret, and report nothing
//   2. a new width and height: one svg at the new size, the part's children in the same order as after mount, the live region
//      kept (one); reports only of the size code, with the part's prefix (820 px is narrower than the demos); viewer input kept
//      (m-predict: counts and the learner's prediction, one set of controls per choice; m-timer: the extension, and the
//      clock shows it); m-predict: focus on a control comes back to the rebuilt control in the same row and place (the field with
//      its caret), m-timer: its ±1 min buttons are moved, not rebuilt, so a focused button keeps focus
//   3. a box of size 0 (display:none): layout keeps the last drawing
//   4. a stage scaled by a transform leaves the drawing as it is; when the slide becomes current again after the part's box
//      changed, the player calls layout (instant true, entered false) and the part draws at its new size
//   node tools/test-layout.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-layout-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const browser = await S.browser.launch();
try {
  for (const name of ['predict', 'timer']) {
    const out = path.join(work, `${name}.out.html`);
    S.build(path.join(ROOT, 'components', name, 'demo.html'), out);
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(S.browser.fileUrl(out));
    await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(async (name) => {
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const reports = [];
      const ctx = { mode: 'talk', lang: document.documentElement.lang, instant: true, entered: false, report: (code, msg) => reports.push(code + ' ' + msg) };
      const own = (c, m) => { let p = Object.getPrototypeOf(c); while (p && !Object.prototype.hasOwnProperty.call(p, m)) p = Object.getPrototypeOf(p); return p[m]; };
      const i = DECK.slides.findIndex((s) => s.querySelector('m-' + name));
      DECK.go(i, 1, false); await frame();
      const c = DECK.slides[i].querySelector('m-' + name), o = { has: typeof c.layout === 'function' };
      // viewer input
      if (name === 'predict') { c.input(0, 30); c.choose(1); }
      else { let tot = 0; own(c, 'render').call(c, 1, 10, { mode: 'talk', extend: (d) => (tot += d) }); c.extend(60); }
      const state = () => (name === 'predict' ? c.counts().join() + '/' + c._pick : String(c._ext[1]) + '/' + c.clock.textContent);
      o.state0 = state();
      // 1. the same size, called again and again
      const f0 = name === 'predict' ? c.rows[1].field : c.btns.children[1];
      f0.focus(); if (name === 'predict') f0.setSelectionRange(1, 1);
      const seen = [], ob = new MutationObserver((ms) => seen.push(...ms)); ob.observe(c, { attributes: true, childList: true, subtree: true, characterData: true });
      for (let j = 0; j < 5; j++) c.layout(ctx);
      seen.push(...ob.takeRecords()); ob.disconnect();
      o.same = { writes: seen.length, state: state(), focus: document.activeElement === f0, caret: name === 'predict' ? f0.selectionStart + ',' + f0.selectionEnd : '-', reports: reports.length };
      f0.blur();
      // 2. a new size
      const kids = () => [...c.children].map((e) => e.localName + (e.className && typeof e.className === 'string' ? '.' + e.className : '')).join(' ');
      const order0 = kids(), svg0 = c.querySelector('svg');
      c.style.width = '820px'; c.style.height = (c.clientHeight + 40) + 'px';
      const W = c.clientWidth, H = c.clientHeight;
      c.layout(ctx);
      const svgs = c.querySelectorAll(':scope > svg');
      o.size = { W, H, svgW: +svgs[0].getAttribute('width'), svgH: +svgs[0].getAttribute('height'), svgs: svgs.length, order: kids() === order0, kids: kids(), fresh: svgs[0] !== svg0 };
      o.say = c.querySelectorAll(name === 'predict' ? '.pd-say' : '.tm-say').length;
      if (name === 'predict') o.ctl = { ctl: c.querySelectorAll('.pd-ctl').length, pick: c.querySelectorAll('.pd-pick').length, n: c.rows.length };
      // focus on a control survives a rebuild
      const where = () => { const a = document.activeElement; if (name === 'timer') return c.btns && c.btns.contains(a) ? 'btn' + [...c.btns.children].indexOf(a) : String(a && a.localName);
        const i = c.rows.findIndex((r) => r.pick === a || (r.ctl && r.ctl.contains(a))); return i < 0 ? String(a && a.localName) : i + ':' + (a === c.rows[i].pick ? 'pick' : [...c.rows[i].ctl.children].indexOf(a)); };
      const sizes = [[760, H], [700, H + 20], [660, H + 40]];
      const targets = name === 'predict' ? [() => c.rows[1].ctl.children[2], () => c.rows[0].pick, () => { const f = c.rows[2].field; f.focus(); f.setSelectionRange(1, 1); return f; }] : [() => c.btns.children[1]];
      o.focus = [];
      for (let j = 0; j < targets.length; j++) {
        const t = targets[j](); t.focus(); const before = where(), caret = t.selectionStart;
        c.style.width = sizes[j][0] + 'px'; c.style.height = sizes[j][1] + 'px'; c.layout(ctx);
        const a = document.activeElement;
        o.focus.push({ before, after: where(), caret: caret == null ? null : [caret, a.selectionStart], value: a.value });
      }
      o.state2 = state();
      o.state1 = state();
      o.reports = reports.slice();
      // 3. size 0
      const svg1 = c.querySelector('svg'); c.style.display = 'none'; c.layout(ctx); o.hidden = c.querySelector('svg') === svg1; c.style.display = 'block';
      // 4. the player's own calls (spec §8.4 Layout): a stage scaled by a transform is not a new size (the drawing stays at the
      // part's own size); each time the slide becomes current the player calls layout (instant, not entered) and renders again
      await frame(); await frame();
      const ctxs = []; const lay = c.layout; c.layout = function (x) { ctxs.push({ instant: x && x.instant, entered: x && x.entered }); return lay.call(this, x); };
      const stage = c.closest('.slide').parentElement, tf = stage.style.transform;
      const w0 = +c.querySelector('svg').getAttribute('width');
      stage.style.transform = (tf || '') + ' scale(0.9)'; await frame(); await frame();
      o.scaled = { svgW: +c.querySelector('svg').getAttribute('width'), w0 }; stage.style.transform = tf; await frame();
      c.style.width = '780px'; await frame();
      const si = DECK.slides.findIndex((x) => x._comps && x._comps.includes(c)), at = DECK.state();
      DECK.go(si === 0 ? 1 : 0, 0, false); await frame(); DECK.go(si, at.step, false); await frame(); await frame();
      o.resized = { calls: ctxs.length, ctx: ctxs.every((x) => x.instant === true && x.entered === false), svgW: +c.querySelector('svg').getAttribute('width'), W: c.clientWidth };
      c.layout = lay;
      return o;
    }, name);
    ok(r.has, `${name}: has layout(ctx)`);
    const q = r.same;
    ok(q.writes === 0 && q.state === r.state0 && q.focus && (name !== 'predict' || q.caret === '1,1') && q.reports === 0,
      `${name}: five layout calls at the same size (instant, not entered) change nothing (${q.writes} mutation(s)), keep viewer input (${q.state}), focus (${q.focus}) and caret (${q.caret}), and report nothing (${q.reports})`);
    const z = r.size;
    ok(z.svgs === 1 && z.order && z.fresh && z.svgW === z.W && z.svgH === z.H, `${name}: layout at a new size draws one svg at ${z.W}×${z.H}, the children in the same order (${z.svgs} svg, ${z.svgW}×${z.svgH}; ${z.kids})`);
    ok(r.say === 1, `${name}: one live region after layout (${r.say})`);
    if (r.ctl) ok(r.ctl.ctl === r.ctl.n && r.ctl.pick === r.ctl.n, `${name}: one set of controls per choice after layout (${r.ctl.ctl} counters, ${r.ctl.pick} picks, ${r.ctl.n} choices)`);
    ok(r.state1 === r.state0 && r.state2 === r.state0, `${name}: viewer input survives layout (${r.state0} → ${r.state1} → ${r.state2})`);
    for (const f of r.focus) ok(f.before === f.after && (!f.caret || f.caret[0] === f.caret[1]), `${name}: focus on ${f.before} comes back after layout (${f.after}${f.caret ? `, caret ${f.caret.join('→')}, value ${f.value}` : ''})`);
    ok(r.reports.every((x) => x.startsWith(`size [${name}] `)), `${name}: layout reports with ctx, size code and prefix only (${r.reports.length}${r.reports.length ? ': ' + r.reports.join(' | ') : ''})`);
    ok(r.hidden, `${name}: layout in a box of size 0 keeps the drawing`);
    ok(r.scaled.svgW === r.scaled.w0, `${name}: a stage scaled by a transform leaves the drawing at the part's own size (svg ${r.scaled.svgW}, was ${r.scaled.w0})`);
    ok(r.resized.calls >= 1 && r.resized.ctx && r.resized.svgW === r.resized.W, `${name}: the player calls layout (instant, not entered) when the slide becomes current, and the part draws at its new size (${r.resized.calls} call(s), svg ${r.resized.svgW} for ${r.resized.W})`);
    ok(!errors.length, `${name}: no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (fails) { console.log(`test-layout: ${fails} failure(s)`); process.exit(1); }
console.log('test-layout: ok');
