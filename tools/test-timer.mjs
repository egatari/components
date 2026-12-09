// m-timer, built with the pinned Egatari Studio:
//   1. duration(k) = phases[k-1].sec (0 for the ready step)
//   2. the clock at t and in the final state; the total on the ready step
//   3. strings: Japanese and English decks (<html lang>), and the labels override
//   4. the player passes ctx.extend: +1/−1 min buttons on the timer of the slide shown
//   5. ctx.extend from the player (spec §8.4): ±60 is asked and the player's total (DECK.stepExtension) and the clock follow,
//      −1 min stops at 0:00 (asks −10), + and − keys on a focused button; the extension persists across step moves on the slide
//      (ctx.reset MUST NOT clear viewer input) and an autoplay toggle, and resets when the slide is entered from another slide or
//      by a jump (ctx.entered); deck:pos alone does nothing (timer 2.0.0 listens to no player event); egatari-input is
//      dispatched; with a ctx of its own: entered clears the extension, a returned total is used
//   5b. real clicks and keys: +1 min clicked at step 1 is kept after → and ←; a jump to another slide and back clears it
//   6. video: no buttons, the author's seconds; print: buttons hidden; the screen keeps the extension afterwards
// A render with a hand-made ctx calls the part's own render (__r: the class's prototype method, below base's instance wrapper).
//   node tools/test-timer.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-timer-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const demo = path.join(ROOT, 'components', 'timer', 'demo.html');
const out = path.join(work, 'demo.out.html');
S.build(demo, out);
// the same demo as an English deck (in the Studio copy, where the component is overlaid)
const enSrc = S.catalogue ? path.join(work, 'demo-en-src.html') : path.join(S.compDir('timer'), 'out', 'test-timer-en-src.html'), enOut = path.join(work, 'demo-en.out.html');
fs.mkdirSync(path.dirname(enSrc), { recursive: true });
fs.writeFileSync(enSrc, fs.readFileSync(demo, 'utf8').replace('<html lang="ja"', '<html lang="en"'));
S.build(enSrc, enOut);
const browser = await S.browser.launch();
try {
  const open = async (file, query = '') => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    await page.goto(S.browser.fileUrl(file) + query);
    await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      window.__c = (i) => DECK.slides[i]._comps[0];
      // a move to step k: within the slide by the viewer's step moves (DECK.next / DECK.prev, not a jump: viewer input stays,
      // spec §8.4 Viewer input); to another slide by DECK.go (a jump: entering, input reset)
      window.__to = (i, k) => {
        const at = () => DECK.state();
        if (at().slide - 1 !== i) { DECK.go(i, k, false); return; }
        for (let n = 0; n < 64 && at().step !== k; n++) { if (at().step < k) DECK.next(); else DECK.prev(); }
      };
      window.__r = (c, k, t, ctx) => { let p = Object.getPrototypeOf(c); while (p && !Object.prototype.hasOwnProperty.call(p, 'render')) p = Object.getPrototypeOf(p); return p.render.call(c, k, t, ctx); };
      window.__v = (c) => ({ clock: c.clock.textContent, lab: c.lab.textContent, foot: c.foot.textContent, rows: c.rows.map((r) => r.tx.textContent) });
    });
    return { page, errors };
  };

  // ---- 1–4 (Japanese deck)
  {
    const { page, errors } = await open(out);
    const r = await page.evaluate(() => {
      const c = __c(0), o = {};
      o.dur = [0, 1, 2, 3].map((k) => c.duration(k));
      DECK.seek(0, 0, Infinity); o.ready = __v(c);
      DECK.seek(0, 1, 30); o.t30 = __v(c);
      DECK.seek(0, 1, 31.2); o.t31 = __v(c).clock;
      DECK.seek(0, 1, Infinity); o.end1 = __v(c); o.say1 = c.say.textContent;
      DECK.seek(0, 3, Infinity); o.end3 = __v(c);
      o.listDone = c.rows.map((x) => x.tx.style.fill);
      o.buttons = c.querySelectorAll('button').length;
      const d = __c(1); DECK.seek(1, 0, Infinity); o.lab0 = __v(d); DECK.seek(1, 1, 5); o.lab1 = __v(d); DECK.seek(1, 1, Infinity); o.lab1end = __v(d); DECK.seek(1, 2, Infinity); o.lab2end = __v(d);
      return o;
    });
    ok(r.dur.join() === '0,90,15,20', 'duration(k) = sec (0 for the ready step): ' + r.dur.join());
    ok(r.ready.clock === '2:05' && r.ready.lab === '合計', 'ready step: the total 2:05 under 合計');
    ok(r.t30.clock === '1:00' && r.t30.lab === '残り' && r.t30.foot === '', 't = 30 s of 90: 1:00 remaining');
    ok(r.t31 === '0:59', 't = 31.2 s: 0:59 (rounded up to the second)');
    ok(r.end1.clock === '0:00' && r.end1.lab === '時間' && /次へ/.test(r.end1.foot), 'final state of a phase: 0:00, 時間, → for the next');
    ok(r.say1 === '① 付箋に書く：時間', 'ja: the finished announcement joins title and "done" with a full-width colon: ' + r.say1);
    ok(r.end3.foot === '終了', 'final state of the last phase: 終了');
    ok(r.listDone.slice(0, 2).every((f) => f === 'var(--muted)') && r.listDone[2] === 'var(--fg)', 'finished phases are --muted in the list (not transparent)');
    ok(r.ready.rows[0] === '1　1分30秒　付箋に書く' && r.ready.rows[1] === '2　15秒　島で読み上げる', 'Japanese list: 1分30秒, 15秒');
    ok(r.lab0.lab === '全部で' && r.lab1.lab === 'あと' && r.lab1end.lab === 'そこまで' && r.lab1end.foot === 'そこまで。次へ進む' && r.lab2end.foot === 'そこまで' && r.lab0.foot === '合図で始める', 'labels override the built-in strings');
    ok(r.buttons === 2, `the player passes ctx.extend: +1/−1 min buttons on the timer of the slide shown (${r.buttons})`);
    ok(errors.length === 0, 'no console error or warning' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  {
    const { page } = await open(enOut);
    const r = await page.evaluate(() => { const c = __c(0); DECK.seek(0, 0, Infinity); const a = __v(c); DECK.seek(0, 1, 10); const b = __v(c); DECK.seek(0, 1, Infinity); return { a, b, e: __v(c), say: c.say.textContent }; });
    ok(r.a.lab === 'Total' && /press → to start/.test(r.a.foot) && r.a.rows[0] === '1  1 min 30 s  付箋に書く', 'English deck: Total, press → to start, 1 min 30 s');
    ok(r.b.lab === 'Remaining' && r.e.lab === "Time's up", 'English deck: Remaining, Time\'s up');
    ok(r.say === '① 付箋に書く: Time\'s up' && !r.say.includes('：'), 'English deck: the finished announcement joins title and "Time\'s up" with ": " (no full-width colon): ' + r.say);
    await page.close();
  }

  // ---- bells (spec §8.4 Component sounds): events(k) declares {t, sound: "bell", count} from `bells`; none when not written
  {
    const { page } = await open(out);
    const r = await page.evaluate(() => ({ e1: __c(0).events(1), e2: __c(0).events(2), e0: __c(0).events(0), other: __c(1).events(1) }));
    ok(JSON.stringify(r.e1) === JSON.stringify([{ t: 30, sound: 'bell', count: 1 }, { t: 80, sound: 'bell', count: 2 }, { t: 90, sound: 'bell', count: 3 }]), 'bells: phase 1 (90 s) rings at 30 s, 80 s and 90 s, 1, 2 and 3 times');
    ok(JSON.stringify(r.e2) === JSON.stringify([{ t: 5, sound: 'bell', count: 2 }, { t: 15, sound: 'bell', count: 3 }]), 'bells: a bell longer than the phase (60 s left in a 15 s phase) is left out');
    ok(r.e0.length === 0 && r.other.length === 0, 'bells: none at the ready step, and none when `bells` is not written');
    await page.close();
  }
  // ---- 5. ctx.extend from the player (spec §8.4 Viewer input): the player keeps the step's total extension (DECK.stepExtension)
  {
    const { page, errors } = await open(out);
    await page.evaluate(() => {
      window.__ev = [];
      __c(0).addEventListener('egatari-input', (e) => __ev.push(e.detail.extend));
      __to(0, 1); DECK.seek(0, 1, 10);
    });
    const at10 = () => page.evaluate(() => { DECK.seek(0, 1, 10); return { clock: __c(0).clock.textContent, total: DECK.stepExtension(0, 1) }; });
    ok(await page.locator('m-timer').first().locator('button').count() === 2, 'with ctx.extend: two buttons');
    const plus = page.locator('m-timer').first().locator('button').nth(1), minus = page.locator('m-timer').first().locator('button').nth(0);
    const big = await plus.evaluate((e) => { const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && parseFloat(getComputedStyle(e).fontSize) >= 24; });
    ok(big, 'buttons are at least 44 × 44 px with text ≥ 24 px');
    await plus.click();
    let r = await page.evaluate(() => ({ total: DECK.stepExtension(0, 1), ev: __ev.slice(), focus: document.activeElement.tagName }));
    r.clock = (await at10()).clock;   // the clock at t = 10 s (the player draws again at its own position after the input)
    ok(r.total === 60 && r.clock === '2:20', `+1 min asks ctx.extend(60): the player's total ${r.total}, the clock 2:20 (90 + 60 − 10 s; ${r.clock})`);
    ok(r.ev.join() === '60', 'egatari-input carries the extension');
    ok(r.focus !== 'BUTTON', 'a mouse click leaves no focus on the button (Space goes on to the next step)');
    await minus.click(); await minus.click();
    r = await at10();
    ok(r.total === -60 && r.clock === '0:20', `−1 min twice: 0:20 (total ${r.total})`);
    await minus.focus(); await page.keyboard.press('+');
    // the clock read at t = 10 s, as above (after the input the player draws again at its own position, which a slow runner has moved on)
    r = await page.evaluate(() => ({ step: DECK.state().step }));
    Object.assign(r, await at10());
    ok(r.total === 0 && r.clock === '1:20' && r.step === 1, `the + key on a focused button adds a minute (the slide does not move; total ${r.total}, ${r.clock}, step ${r.step})`);
    await minus.focus(); await page.keyboard.press('-');   // focus again: the seek to t = 10 s above leaves the focus on the page
    r = await page.evaluate(() => {
      const c = __c(0), o = { focus: document.activeElement.tagName };
      DECK.seek(0, 1, 10); o.clock = c.clock.textContent;
      __to(0, 2); __to(0, 1); DECK.seek(0, 1, 10); o.back = c.clock.textContent;   // step moves: the player passes ctx.reset to the touched part
      DECK.autoplay(true); DECK.autoplay(false); DECK.seek(0, 1, 10); o.auto = c.clock.textContent;
      // the part listens to no player event: deck:pos for another slide and back, without a render, resets nothing
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 1, k: 0 } }));
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 0, k: 1 } }));
      DECK.seek(0, 1, 10); o.posIgnored = c.clock.textContent;
      __to(1, 0); __to(0, 1); DECK.seek(0, 1, 10); o.otherSlide = c.clock.textContent + ' ' + DECK.stepExtension(0, 1);
      c.extend(60); DECK.seek(0, 1, 10); o.beforeJump = c.clock.textContent;
      DECK.go(0, 1, false); DECK.seek(0, 1, 10); o.jump = c.clock.textContent + ' ' + DECK.stepExtension(0, 1);   // a jump to the same slide is entering too
      DECK.seek(0, 1, 80); c.extend(-60); o.stop = c.clock.textContent + ' ' + DECK.stepExtension(0, 1);
      return o;
    });
    ok(r.clock === '0:20', `the − key: back to 0:20 (${r.clock}; focus on ${r.focus})`);
    ok(r.back === '0:20', 'the extension persists across steps on the same slide (and through ctx.reset on the step entry)');
    ok(r.auto === '0:20', 'an autoplay toggle does not reset it');
    ok(r.posIgnored === '0:20', 'deck:pos alone (no render with ctx.entered) does not reset');
    ok(r.otherSlide === '1:20 0', `entering the slide from another slide restores the author's 90 s, and the player's total is 0 (${r.otherSlide})`);
    ok(r.beforeJump === '2:20' && r.jump === '1:20 0', `a jump to the same slide (DECK.go) is entering: the author's 90 s again (${r.beforeJump} → ${r.jump})`);
    ok(r.stop === '0:00 -10', `−1 min with 10 s left ends the phase now (asks −10, not −60: ${r.stop})`);
    // the part with a ctx of its own (no player render in between): entered clears its extension on that render only; a total
    // returned by ctx.extend is used
    r = await page.evaluate(() => {
      const c = __c(0), o = {}; let tot = 0;
      const X = { mode: 'talk', extend: (s) => { tot += s; return tot; } };
      __r(c, 1, 10, { ...X, entered: true }); c.extend(60); o.beforeEntered = c.clock.textContent;
      tot = 0; __r(c, 1, 10, { ...X, entered: true }); o.entered = c.clock.textContent;
      c.extend(60); __r(c, 1, 10, { ...X, entered: false }); o.notEntered = c.clock.textContent;
      __r(c, 1, 10, { mode: 'talk', entered: true });
      __r(c, 1, 10, { mode: 'talk', extend: () => 30 }); c.extend(60); o.returned = c.clock.textContent;
      DECK.seek(0, 1, 10);
      return o;
    });
    ok(r.beforeEntered === '2:20' && r.entered === '1:20', 'ctx.entered restores the author\'s 90 s');
    ok(r.notEntered === '2:20', 'entered: false keeps the extension');
    ok(r.returned === '1:50', 'a total returned by ctx.extend is used (30 s: 90 + 30 − 10)');
    ok(errors.length === 0, 'no console error' + (errors.length ? ': ' + errors[0] : ''));
    // print: buttons hidden, the author's seconds; the screen keeps the extension afterwards
    await page.evaluate(() => { __to(1, 0); __to(0, 1); DECK.seek(0, 1, 10); __c(0).extend(60); });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.emulateMedia({ media: 'print' });
    r = await page.evaluate(() => { const c = __c(0); return { vis: [...document.querySelectorAll('m-timer button')].filter((e) => e.getBoundingClientRect().width > 0).length, clock: c.clock.textContent }; });
    ok(r.vis === 0, 'print: no buttons');
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    r = await page.evaluate(() => { DECK.seek(0, 1, 10); return __c(0).clock.textContent; });
    ok(r === '2:20', 'after printing, the screen keeps the extension');
    await page.close();
  }

  // ---- 5b. real clicks with real step moves: +1 min at step 1 is kept after step 2 and back; a jump to another slide and back
  // clears it
  {
    const { page, errors } = await open(out);
    await page.evaluate(() => { __to(0, 1); DECK.seek(0, 1, 10); });
    await page.locator('m-timer').first().locator('button').nth(1).click();
    const clock = () => page.evaluate(() => { DECK.seek(0, 1, 10); return __c(0).clock.textContent; });
    const a = await clock();
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
    const st = await page.evaluate(() => DECK.state().step);
    const b = await clock();
    await page.evaluate(() => { __to(1, 0); __to(0, 1); });
    const c = await clock();
    ok(a === '2:20' && b === '2:20' && st === 1, `real click: +1 min at step 1 is kept after → and ← (${a}, ${b}, step ${st})`);
    ok(c === '1:20', `real click: a jump to another slide and back clears it (${c})`);
    ok(errors.length === 0, 'real clicks: no console error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }

  // ---- 6. video
  {
    const { page, errors } = await open(out, '?mode=video');
    const r = await page.evaluate(() => {
      const c = __c(0), calls = [];
      DECK.seek(0, 1, 10); __r(c, 1, 10, { mode: 'video', extend: (s) => calls.push(s) }); c.extend(60);
      return { buttons: document.querySelectorAll('m-timer button').length, clock: c.clock.textContent, calls: calls.length };
    });
    ok(r.buttons === 0 && r.calls === 0 && r.clock === '1:20', 'video: no buttons, no extension, the author\'s 90 s');
    ok(errors.length === 0, 'video: no console error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
} finally { await browser.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\nOK');
process.exit(fails ? 1 : 0);
