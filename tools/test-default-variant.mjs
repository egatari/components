// The default variant does not change by a single pixel (docs/conventions.md §1.6). The default is the first name in
// `static variants` (tools/variant.js; there is no lesson seed since egatari-spec 28d8801, and releases up to v1.10.0 drew
// the same variant for a lesson without one). A 2.x baseline part goes through the same registry shim bundle as the current one.
// For every component with variants that existed in the baseline release, build
// the baseline's demo.html twice, once with the baseline's index.js and once with the current one, and compare screenshots at
// each step (35 %, 70 % and the final state). Demo slides that name a variant are compared too: a named variant must not change
// either (the runtime's interface hidden, and the anti-aliasing tolerance of tools/shot-helpers.mjs).
// Deliberate exception approved by the owner (v1.2.0, issue #1): m-flow's edge labels and muted-box text became --fg, so
// lessons using m-flow look different when rebuilt; m-flow has no variants and is not compared here.
// Deliberate exception approved by the owner (v1.8.0): m-map-japan's default drawing changed (no 小笠原諸島 inset unless
// islands="all"; territory names and the readable layer per docs/map-design.md §5.3), so it is not compared with a baseline
// older than v1.8.0 (CHANGED_IN). Pinned lessons keep the drawing of the version they pin.
// Deliberate change approved by the owner (components 2.11.0, 2026-11-15): m-map-japan 2.2.0 and m-map-world 2.2.0 show the names
// and points of 竹島・尖閣諸島・沖ノ鳥島・南鳥島 only when needed (docs/map-design.md §4.5.1), so neither is compared with a baseline older
// than 2.11.0 (CHANGED_IN). With territory-islands="show" both paint exactly as 2.1.0 (checked with tools/test-same-paint.mjs).
// Deliberate change approved by the owner (v2.2.0, 2026-11-03): base 1.1.0 measures text widths in the theme fonts and draws
// sub/superscripts at 24px or more, so every part's layout may move by some pixels when a lesson is rebuilt. Against a baseline
// older than v2.2.0 the default variant's NAME is compared instead (the first of `static variants`, which a lesson without a
// variant gets); pixels are compared again from a v2.2.0 baseline on. Pinned lessons keep the drawing of the version they pin.
// Deliberate change (components 2.26.0, handoff #146): m-hist 2.0.8 puts its bars on whole pixels (they move by at most half a
// pixel) so that Studio's call-order check draws a step the same after other steps; it is not compared with a baseline older
// than 2.26.0 (CHANGED_IN). tools/probe-hist-order.mjs replays that check.
// Deliberate change (v1.10.0, for Egatari Studio's checker, which requires ≥ 26.6 px HTML text): m-predict's −1 / +1 buttons
// and count field went from 26 to 27 px text. Against a baseline older than v1.10.0, its controls (.pd-ctl, the presenter's
// input, not part of the figure) are hidden in both builds (MASKED_IN); everything else must still be pixel-identical.
//   node tools/test-default-variant.mjs [shots dir]      baseline: the release before package.json's version (tools/baseline.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, studio } from './studio.mjs';
import { VARIANT_PARTS as USERS } from './variant-sync.mjs';
import { baseline } from './baseline.mjs';
import { partMeta } from './parts.mjs';
import { LAUNCH, TOLERANCE, hideChrome, settle, pixelDiff } from './shot-helpers.mjs';

const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' });
const { base } = baseline();
if (!base) { console.log('test-default-variant: no earlier release tag (fetch tags: git fetch --tags), nothing to compare'); process.exit(0); }
const shotsRoot = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'egatari-default-variant-')));
const S = await studio();
const b = await S.browser.launch(LAUNCH);
let fail = 0, n = 0;
const CHANGED_IN = { 'map-japan': '2.11.0', 'map-world': '2.11.0', hist: '2.26.0' };
const MASKED_IN = { predict: { since: '1.10.0', css: 'm-predict .pd-ctl{visibility:hidden!important}' } };
const older = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };
const ALL_CHANGED_IN = '2.2.0';
const firstVariant = (js) => { const m = /static\s+variants\s*=\s*\[\s*["']([^"']+)["']/.exec(js); return m ? m[1] : null; };
if (older(base.slice(1), ALL_CHANGED_IN)) {
  for (const name of USERS) {
    let oldJs; try { oldJs = git('show', `${base}:components/${name}/index.js`); } catch { console.log(`-- ${name}: not in ${base} (new component, nothing to compare)`); continue; }
    const a = firstVariant(oldJs), c = firstVariant(fs.readFileSync(path.join(ROOT, 'components', name, 'index.js'), 'utf8'));
    n++;
    if (a !== c) { fail++; console.log(`FAIL ${name}: default variant ${a} in ${base}, ${c} now`); }
    else console.log(`ok   ${name}: default variant ${c} (layouts changed on purpose in v${ALL_CHANGED_IN}: pixels not compared with ${base})`);
  }
  await b.close();
  console.log(fail ? `\n${fail} component(s) changed their default variant` : `test-default-variant: ok (${n} component(s), default variant names against ${base})`);
  process.exit(fail ? 1 : 0);
}
for (const name of USERS) {
  if (CHANGED_IN[name] && older(base.slice(1), CHANGED_IN[name])) { console.log(`-- ${name}: changed on purpose in v${CHANGED_IN[name]} (see the notes at the top), not compared with ${base}`); continue; }
  let oldJs, demo;
  try { oldJs = git('show', `${base}:components/${name}/index.js`); demo = git('show', `${base}:components/${name}/demo.html`); }
  catch { console.log(`-- ${name}: not in ${base} (new component, nothing to compare)`); continue; }
  const cd = S.compDir(name), cur = fs.readFileSync(path.join(cd, 'index.js'), 'utf8');
  // a 2.x baseline part is served like the current one (tools/parts.mjs c2Bundle: the registry shim and the parts it requires),
  // with the baseline's own code in place of the current part's; a 1.x baseline part stands alone
  const curPart = fs.readFileSync(path.join(ROOT, 'components', name, 'index.js'), 'utf8');
  // a library the baseline part required may have moved on (plot 1.0.1 → 1.1.0 in 2.4.1, with the same drawing without the new
  // option): the bundle carries only the current libraries, so the baseline part is given the current part's requires
  const reqOf = (js) => (js.match(/requires:\s*\{[^}]*\}/) || [''])[0];
  if (partMeta(oldJs) && reqOf(oldJs) && reqOf(oldJs) !== reqOf(curPart)) oldJs = oldJs.replace(reqOf(oldJs), reqOf(curPart));
  if (partMeta(oldJs) && cur.split(curPart).length === 2) oldJs = cur.split(curPart).join(oldJs);
  const shots = {};
  const mask = MASKED_IN[name] && older(base.slice(1), MASKED_IN[name].since) ? MASKED_IN[name] : null;
  if (mask) console.log(`-- ${name}: controls hidden against ${base} (text size changed on purpose in v${mask.since})`);
  for (const [which, js] of [['base', oldJs], ['head', cur]]) {
    fs.writeFileSync(path.join(cd, 'index.js'), js);
    fs.writeFileSync(path.join(cd, 'default-variant-demo.html'), demo);
    const out = path.join(cd, 'out', 'default-variant-demo.html');
    S.build(path.join(cd, 'default-variant-demo.html'), out);
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto(S.browser.fileUrl(out));
    await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 10000 });
    await p.evaluate(() => document.fonts.ready);
    await hideChrome(p);
    if (mask) await p.addStyleTag({ content: mask.css });
    const plan = await p.evaluate(() => { const tl = DECK.timeline(); return DECK.slides.map((s, i) => ({ i, max: s._max, comps: s._comps.length, anim: tl.filter((x) => x.i === i).map((x) => x.anim) })).filter((s) => s.comps); });
    shots[which] = {};
    for (const s of plan) for (let k = 0; k <= s.max; k++) {
      const a = s.anim[k];
      for (const t of a > 0 ? [a * 0.35, a * 0.7, null] : [null]) {
        await p.evaluate(([i, k, t]) => DECK.seek(i, k, t === null ? Infinity : t), [s.i, k, t]);
        await settle(p);
        const key = `s${s.i}_k${k}_${t === null ? 'end' : t.toFixed(2)}`;
        const png = await p.screenshot();
        fs.mkdirSync(path.join(shotsRoot, name, which), { recursive: true });
        fs.writeFileSync(path.join(shotsRoot, name, which, key + '.png'), png);
        shots[which][key] = png;
      }
    }
    await p.close();
  }
  fs.writeFileSync(path.join(cd, 'index.js'), cur);
  fs.rmSync(path.join(cd, 'default-variant-demo.html'));
  const keys = Object.keys(shots.base);
  // pixel-identical in practice (byte-identical on macOS); Chrome's anti-aliasing may vary by a few pixels between page loads elsewhere
  const cmp = await b.newPage();
  const diff = [];
  for (const k of keys) if (!shots.head[k] || (await pixelDiff(cmp, shots.head[k], shots.base[k])) > TOLERANCE) diff.push(k);
  await cmp.close();
  if (Object.keys(shots.head).length !== keys.length) diff.push('(different number of frames)');
  n++;
  if (diff.length) { fail++; console.log(`FAIL ${name}: differs from ${base} at ${diff.join(', ')} (shots: ${path.join(shotsRoot, name)})`); }
  else console.log(`ok   ${name}: ${keys.length} frames identical to ${base}`);
}
await b.close();
console.log(fail ? `\n${fail} component(s) changed their default variant` : `test-default-variant: ok (${n} component(s), baseline ${base})`);
process.exit(fail ? 1 : 0);
