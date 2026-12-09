// Viewer state is outside (i, k, t): a part's state the viewer changed by hand (m-kobun's conjugation card, …) goes back to
// render(k, t)'s picture every time the runtime enters a step, the same step included (Egatari spec §8.4; Studio docs/contract.md §3).
// The same checks as Egatari Studio's tools/test-step-reset.mjs, on every part's demo, built with the pinned Studio (tools/studio.mjs)
// (handoff #123: the parts CI holds the all-parts demo tests; Studio's own run keeps a few representative parts).
//   node tools/test-step-reset.mjs [work folder] [--only name,name]
// For each slide with a part, at each step (m-kobun and m-menu, whose state a click changes; the other parts at the slide's last step):
//   shoot (A) → interact (m-kobun: click an auxiliary verb to open its card; m-menu: click a visible link, which navigates; any
//   other part: click its centre) → enter the step again, three ways: next step and back (at a slide's last step, the next slide
//   and back) / DECK.go(i, k) / DECK.seek(i, k, Infinity) → shoot (B) → A and B pixel-equal (with the same DOM, the small
//   anti-aliasing noise of kit/render-compare.mjs is allowed and logged).
// m-kobun is also opened with the keyboard (Tab focus, Enter); focus is removed before shooting (a focus ring is browser state).
// m-menu's "seen" marks are the session's record of opened slides (DECK.visited), not hand-changed state: every slide is opened first.
// m-kobun also: a card opened while its step plays stays open; printing draws the declared rendering; the presenter view's
// current frame is the declared rendering while the main window has a card open.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, studio } from './studio.mjs';

const S = await studio();
const { compareRenders, domSnapshot, noiseLog } = await import(pathToFileURL(path.join(S.dir, 'kit', 'render-compare.mjs')).href);
const { launch, fileUrl, prepareForCapture, releaseCapture } = S.browser;

const args = process.argv.slice(2);
const oi = args.indexOf('--only');
const only = oi >= 0 ? args.splice(oi, 2)[1].split(',') : null;
const out = path.resolve(args[0] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-step-reset-')));
fs.mkdirSync(out, { recursive: true });
const raw = Number(process.env.TEST_TIMEOUT_SCALE);
const scaled = (ms) => Math.round(ms * (Number.isFinite(raw) && raw >= 1 ? raw : 1));
let fail = 0;
const failed = new Set();
const ok = (c, m, name) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) { fail++; if (name) failed.add(name); } };

const names = fs.readdirSync(path.join(ROOT, 'components'))
  .filter((n) => fs.existsSync(path.join(ROOT, 'components', n, 'demo.html')) && (!only || only.includes(n)));
// Parts whose state a click or a key changes: every step. The others should not change on a click: their last steps only (time)
const FULL = ['kobun', 'menu'];
const CLIP = { x: 0, y: 0, width: 1280, height: 720 };
// The runtime's own controls (control bar, toast, the "back" button after a link) are outside the part: hidden when comparing
const HIDE = '#dt-cb,#deck-toast,#deck-back{display:none!important}';
const b = await launch();

const settle = (p) => p.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
let exactN = 0, tolN = 0;
const noise = noiseLog();
// The control bar and toast are not shot (kit/browser.mjs CAPTURE_HIDE): a mouse click shows the bar, which a clock hides later
const shot = async (p) => { await prepareForCapture(p); await settle(p); try { return await p.screenshot({ clip: CLIP }); } finally { await releaseCapture(p); } };
const goTo = (p, i, k) => p.evaluate(([i, k]) => DECK.go(i, k, false), [i, k]);
const ready = (p) => p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: scaled(15000) });

// Interact with the parts of slide i: how many targets (0: nothing to interact with); opened: a m-kobun card is open
async function interact(p, i, how) {
  const targets = await p.evaluate((i) => {
    const s = DECK.slides[i], r = [];
    s._comps.forEach((c, n) => {
      const tag = c.localName;
      const pick = tag === 'm-kobun' ? [...c.querySelectorAll('.kb-aux')].slice(0, 1) : tag === 'm-menu' ? [...c.querySelectorAll('a[href]')].filter((a) => +getComputedStyle(a).opacity > 0).slice(0, 1) : [c];
      pick.forEach((e) => { const b = e.getBoundingClientRect(); if (b.width > 0 && b.height > 0) r.push({ n, tag, x: b.x + b.width / 2, y: b.y + b.height / 2 }); });
    });
    return r;
  }, i);
  for (const t of targets) {
    if (how === 'key' && t.tag === 'm-kobun') {
      await p.evaluate(([i, n]) => DECK.slides[i]._comps[n].querySelector('.kb-aux').focus(), [i, t.n]);
      await p.keyboard.press('Enter');
    } else await p.mouse.click(t.x, t.y);
  }
  const opened = await p.evaluate((i) => [...DECK.slides[i].querySelectorAll('m-kobun .kb-pop')].some((e) => e.style.display === 'block'), i);
  return { n: targets.length, opened, kobun: targets.some((t) => t.tag === 'm-kobun') };
}

const decks = {};
for (const name of names) {
  const deck = path.join(out, name, 'demo.html');
  fs.mkdirSync(path.dirname(deck), { recursive: true });
  try { S.build(path.join(S.compDir(name), 'demo.html'), deck); } catch (e) {
    ok(false, `${name}: build: ${String(e.stderr || e.message).trim().split('\n')[0]}`, name); continue;
  }
  decks[name] = deck;
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  let n = 0;
  // Open again (also after a failure, so the next check does not start from the last one's leftovers)
  const open = async () => {
    await p.goto(fileUrl(deck));
    await ready(p);
    await p.addStyleTag({ content: HIDE });
    n = await p.evaluate(() => DECK.slides.length);
    for (let i = 0; i < n; i++) await goTo(p, i, 0);   // every slide seen once (m-menu's marks)
  };
  await open();
  const pos = await p.evaluate((full) => DECK.slides.flatMap((s, i) => (!s._comps.length ? [] : full ? Array.from({ length: s._max + 1 }, (_, k) => [i, k]) : [[i, s._max]])), FULL.includes(name));
  let tried = 0;
  for (const [i, k] of pos) {
    const max = await p.evaluate((i) => DECK.slides[i]._max, i);
    const ways = [
      ['next and back', async () => { if (k < max) await goTo(p, i, k + 1); else if (i + 1 < n) await goTo(p, i + 1, 0); else await goTo(p, i, Math.max(0, k - 1)); await goTo(p, i, k); }],
      ['DECK.go same step', () => goTo(p, i, k)],
      ['DECK.seek same step', () => p.evaluate(([i, k]) => DECK.seek(i, k, Infinity), [i, k])],
    ];
    const hows = name === 'kobun' ? ['mouse', 'key'] : ['mouse'];
    for (const how of hows) {
      for (const [label, enter] of ways) {
        // Reference: enter the step twice before shooting (Chrome repaints even a same-value write; the first one or two may move edge pixels)
        for (let r = 0; r < 2; r++) { await goTo(p, i, k); await settle(p); }
        const A = await shot(p), DA = await domSnapshot(p, i);
        const it = await interact(p, i, how);
        if (!it.n) break;
        if (it.kobun) ok(it.opened, `${name}: slide ${i + 1} step ${k}: ${how} opens the card`, name);
        tried++;
        // a link may have moved the deck (m-menu): come back first
        const st = await p.evaluate(() => DECK.state());
        if (st.slide !== i + 1 || st.step !== k) await goTo(p, i, k);
        await enter();
        await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
        await p.mouse.move(0, 0);
        const B = await shot(p), DB = await domSnapshot(p, i);
        const cmp = await compareRenders(p, A, B, DA, DB);
        if (cmp.exact) exactN++; else if (cmp.same) tolN++;
        const tag = `${name}-s${i + 1}-k${k}-${how}-${label.replace(/\W+/g, '_')}`;
        if (!cmp.exact) console.log(`     ${cmp.same ? 'note' : 'diff'} [${process.platform}] ${name} slide ${i + 1} step ${k} (${how}, ${label}): ${cmp.note}`);
        noise.add(`${name} slide ${i + 1} step ${k} (${how}, ${label})`, cmp);
        if (!cmp.same) { fs.writeFileSync(path.join(out, tag + '-A.png'), A); fs.writeFileSync(path.join(out, tag + '-B.png'), B); }
        ok(cmp.same, `${name}: slide ${i + 1} step ${k}: ${how} interaction, then ${label} = before (pixel-equal)`, name);
        if (!cmp.same) await open();
      }
    }
  }
  console.log(tried ? `---- ${name}: ${tried} interactions checked` : `---- ${name}: nothing to interact with`);
  ok(!errs.length, `${name}: no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`, name);
  await p.close();
}

// m-kobun: a card opened while the step plays (later frames of the same step) stays open; printing closes it
if (decks.kobun) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(fileUrl(decks.kobun));
  await ready(p);
  await goTo(p, 0, 1);
  await p.evaluate(() => DECK.go(0, 2, true));
  const it = await interact(p, 0, 'mouse');
  await p.waitForTimeout(1500);
  const still = await p.evaluate(() => [...document.querySelectorAll('m-kobun .kb-pop')].some((e) => e.style.display === 'block'));
  ok(it.opened && still, 'kobun: a card opened while the step is moving stays open until the next step is entered', 'kobun');
  const printed = await p.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); const r = [...document.querySelectorAll('m-kobun .kb-pop')].some((e) => e.style.display === 'block'); window.dispatchEvent(new Event('afterprint')); return r; });
  ok(!printed, 'kobun: printing draws the declared rendering (the open card is closed)', 'kobun');
  await p.close();
}

// Presenter view: with a card open on the main window, the presenter view's current frame is the declared rendering (m-kobun, slide 1 step 2)
if (decks.kobun) {
  const ref = await b.newPage({ viewport: { width: 1280, height: 720 } });
  // the presenter frame as the pinned Studio writes it: view=follow, and preview=1 where its presenter always previews (Player 1.5.0;
  // kit/presenter.js)
  const FOLLOW = /view=follow&preview=1/.test(fs.readFileSync(path.join(S.dir, 'kit', 'presenter.js'), 'utf8')) ? '?view=follow&preview=1' : '?view=follow';
  await ref.goto(fileUrl(decks.kobun) + FOLLOW);
  await ready(ref);
  await ref.addStyleTag({ content: HIDE });
  await goTo(ref, 0, 2);
  const R = await shot(ref);
  const main = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await main.goto(fileUrl(decks.kobun));
  await ready(main);
  const popP = main.waitForEvent('popup');
  await main.keyboard.press('p');
  const pv = await popP;
  await pv.setViewportSize({ width: 1400, height: 820 });
  await pv.waitForSelector('#f-cur');
  const fr = await (await pv.$('#f-cur')).contentFrame();
  await ready(fr);
  await fr.addStyleTag({ content: HIDE });
  await goTo(main, 0, 2);
  await fr.waitForFunction(() => DECK.state().slide === 1 && DECK.state().step === 2, null, { timeout: scaled(15000) });
  const it = await interact(main, 0, 'mouse');
  ok(it.opened, 'presenter: the card is open on the main window', 'kobun');
  await pv.waitForTimeout(2500);   // the presenter frame animates to the position it was sent
  await pv.evaluate(() => { const f = document.getElementById('f-cur'); Object.assign(f.style, { position: 'fixed', left: '0px', top: '0px', width: '1280px', height: '720px', aspectRatio: 'auto', zIndex: 99 }); });
  await fr.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
  const P = await pv.screenshot({ clip: CLIP });
  const popupInFrame = await fr.evaluate(() => [...document.querySelectorAll('m-kobun .kb-pop')].some((e) => e.style.display === 'block'));
  ok(!popupInFrame, 'presenter: no card is open in the presenter view while the main window has one open', 'kobun');
  const DF = await domSnapshot(fr, 0), DR = await domSnapshot(ref, 0);
  ok(DF.dom === DR.dom, 'presenter: the part in the presenter view = the declared rendering of (1, 2) (DOM)', 'kobun');
  const pc = await compareRenders(ref, R, P, DR, DF);
  if (!pc.exact) console.log(`     ${pc.same ? 'note' : 'diff'} [${process.platform}] kobun slide 1 step 2 (presenter view): ${pc.note}`);
  noise.add('kobun slide 1 step 2 (presenter view)', pc);
  if (!pc.same) { fs.writeFileSync(path.join(out, 'presenter-ref.png'), R); fs.writeFileSync(path.join(out, 'presenter-cur.png'), P); }
  ok(pc.same, 'presenter: the presenter view\'s current frame = the declared rendering of (1, 2) (pixel-equal)', 'kobun');
  await pv.close(); await main.close(); await ref.close();
}
await b.close();
console.log(`comparisons: ${exactN} exactly equal, ${tolN} within the anti-aliasing tolerance (the pinned Studio's kit/render-compare.mjs)`);
console.log(noise.summary('renderer-noise acceptances (DOM byte-identical, NOISE_BOUNDS of kit/render-compare.mjs)'));
if (failed.size) console.log('failed parts: ' + [...failed].join(', '));
console.log(fail ? `\nFAIL: ${fail}` : '\nOK');
process.exit(fail ? 1 : 0);
