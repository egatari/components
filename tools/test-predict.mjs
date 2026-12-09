// m-predict: viewer input (Egatari spec §8.4 "Viewer input", Studio contract §3), built with the pinned Egatari Studio.
//   1. +1 / −1 / a typed number / input(choice, count) change the counts and the bars at once; never below 0; bad input() ignored
//   2. the counts persist while the viewer stays on the slide (spec §8.4, 241770f): forward to the answer step and back; an autoplay
//      toggle or deck:pos on the same slide keep them; ctx.reset keeps them (spec §8.4: it MUST NOT clear viewer input); entering
//      from another slide or ctx.entered restores the author's (egatari-input); deck:pos alone does nothing (predict 2.0.0 listens
//      to no player event: ctx.entered only)
// The part comes from the test catalogue and Studio's player passes the ctx (tools/studio.mjs). Moves within the slide are the
// viewer's step moves (__to: DECK.next / DECK.prev); DECK.go is a jump, which enters the slide (spec §8.4 entered). A render
// with a hand-made ctx (entered, reset, live) calls the part's own render (__r: the class's prototype method, below base's
// instance wrapper).
//   3. ?mode=video: no buttons or fields, input() and clicks change nothing
//   4. print (media emulation): no buttons shown, the author's counts as text; afterwards the screen keeps the viewer's counts
//   5. the learner's own prediction: marked, kept into the answer step and told right or wrong there, reset on entering the slide
//   6. live (a fake ctx.live passed to render): counts shown only when poll(id) gives an array; never in video
//   7. keyboard: + − and the arrows on a focused counter change the count, the slide does not move
//   8. digits typed into the field do not move slides (Studio #69; the pinned Studio has it)
//   9. real clicks with the pinned Studio, whose step entry passes ctx.reset to a part the viewer touched: +1 and a prediction
//      clicked at step 1 are kept at the answer step and on going back; a jump to another slide and back clears them
//   node tools/test-predict.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-predict-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const out = path.join(work, 'demo.out.html');
S.build(path.join(ROOT, 'components', 'predict', 'demo.html'), out);
const browser = await S.browser.launch();
const AUTHOR = [17, 2, 11];
try {
  const open = async (query = '') => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [], warns = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (m.type() === 'warning') warns.push(m.text()); });
    await page.goto(S.browser.fileUrl(out) + query);
    await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    // events from the first component, and a reader of what it shows
    await page.evaluate(() => {
      // a move to step k: within the slide by the viewer's step moves (DECK.next / DECK.prev, not a jump: viewer input stays,
      // spec §8.4 Viewer input); to another slide by DECK.go (a jump: entering, input reset)
      window.__to = (i, k) => {
        const at = () => DECK.state();
        if (at().slide - 1 !== i) { DECK.go(i, k, false); return; }
        for (let n = 0; n < 64 && at().step !== k; n++) { if (at().step < k) DECK.next(); else DECK.prev(); }
      };
      // the player's ctx.answer (spec §8.4) reaches the page as deck:answer {slideKey, index, id, correct, value?}: the first part's
      window.__ans = [];
      document.addEventListener('deck:answer', (e) => { const d = e.detail; if (d.slideKey === DECK.slides[0]._key && d.index === 0) window.__ans.push('value' in d ? [d.id, d.correct, d.value] : [d.id, d.correct]); });
      window.__ev = [];
      const c = DECK.slides[0]._comps[0];
      c.addEventListener('egatari-input', (e) => window.__ev.push(e.detail.counts));
      window.__shown = (c) => c.rows.map((r) => r.val.textContent);
      window.__w = (c) => c.rows.map((r) => +r.bar.getAttribute('width'));
      window.__r = (c, k, t, ctx) => { let p = Object.getPrototypeOf(c); while (p && !Object.prototype.hasOwnProperty.call(p, 'render')) p = Object.getPrototypeOf(p); return p.render.call(c, k, t, ctx); };
    });
    return { page, errors, warns };
  };

  // ---- 1. buttons, typed numbers, input()
  {
    const { page, errors, warns } = await open();
    await page.evaluate(() => __to(0, 1));
    const comp = page.locator('m-predict').first();
    const w0 = await page.evaluate(() => __w(DECK.slides[0]._comps[0]));
    await comp.locator('.pd-ctl').nth(1).locator('button').nth(1).click();   // +1 on 軽い球
    let r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { counts: c.counts(), shown: __shown(c), w: __w(c), ev: __ev.slice() }; });
    ok(r.counts.join() === '17,3,11' && r.shown[1] === '3人', '+1 changes the count and its label at once');
    ok(r.w[1] > w0[1], '+1 makes the bar longer at once');
    ok(r.ev.length === 1 && r.ev[0].join() === '17,3,11', 'egatari-input is dispatched with the new counts');
    for (let j = 0; j < 5; j++) await comp.locator('.pd-ctl').nth(1).locator('button').nth(0).click();   // −1 five times from 3
    r = await page.evaluate(() => DECK.slides[0]._comps[0].counts());
    ok(r[1] === 0, '−1 stops at 0 (never below)');
    const f = comp.locator('.pd-num').nth(2);
    await f.fill('25');
    r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { counts: c.counts(), shown: __shown(c) }; });
    ok(r.counts[2] === 25 && r.shown[2] === '25人', 'a typed number changes the count at once');
    await f.fill('');
    r = await page.evaluate(() => DECK.slides[0]._comps[0].counts());
    ok(r[2] === 0, 'an emptied field counts as 0');
    r = await page.evaluate(() => {
      const c = DECK.slides[0]._comps[0], n = __ev.length;
      c.input(0, 5);
      const after = c.counts();
      c.input(-1, 3); c.input(3, 3); c.input(0, -2); c.input(0, 1.5); c.input('0', 2); c.input(0, '7');
      const ret = c.input(0, 6);
      return { after, bad: c.counts(), ev: __ev.length - n, ret, shown: __shown(c), copy: c.counts() !== c.counts() };
    });
    ok(r.after[0] === 5, 'input(choice, count) sets the absolute count');
    ok(r.bad[0] === 6 && r.ev === 2, 'out-of-range or non-integer input() is ignored (and dispatches nothing)');
    ok(warns.filter((w) => /input\(/.test(w)).length === 6, 'each ignored input() is warned about');
    ok(r.ret === undefined && r.copy, 'input() returns nothing; counts() returns a new array');
    ok(errors.length === 0, 'no console error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }

  // ---- 2. the counts persist within the slide (spec §8.4, 241770f); entering from another slide or ctx.reset restores the author's
  {
    const { page } = await open();
    const r = await page.evaluate(() => {
      const c = DECK.slides[0]._comps[0], o = {};
      __to(0, 1); c.input(0, 30); c.input(1, 9);
      __ev.length = 0;
      __to(0, 2); o.answer = c.counts().join(); o.answerShown = __shown(c).join();
      __to(0, 1); o.back = c.counts().join();
      __to(0, 1); o.same = c.counts().join();
      __to(0, 3); __to(0, 2); o.fwd = c.counts().join();
      __r(c, 2, 0.3, { mode: 'talk', entered: false }); o.frame = c.counts().join();
      o.evSameSlide = __ev.length;
      // autoplay toggled on and off, the presenter view connecting: deck:pos on the same slide
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 0, k: 2 } }));
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 0, k: 2, auto: true } }));
      DECK.autoplay(true); DECK.autoplay(false); __to(0, 2);
      o.auto = c.counts().join(); o.evAuto = __ev.length;
      // another slide and back
      __to(1, 0); __to(0, 2);
      o.otherSlide = c.counts().join(); o.otherShown = __shown(c).join(); o.otherEv = __ev.map((x) => x.join());
      __ev.length = 0;
      __to(1, 0); __to(0, 1); o.noDirtyEv = __ev.length;   // nothing changed: no event
      c.input(0, 30); __ev.length = 0;
      __r(c, 1, Infinity, { mode: 'talk', entered: false, reset: true }); o.ctxReset = c.counts().join(); o.ctxResetEv = __ev.length;
      __r(c, 1, Infinity, { mode: 'talk', entered: false }); o.notEntered = c.counts().join();
      __r(c, 1, Infinity, { mode: 'talk', entered: true }); o.ctxEntered = c.counts().join(); o.ctxEv = __ev.map((x) => x.join());
      // the part listens to no player event: deck:pos for another slide and back, without a render, resets nothing
      c.input(0, 30); __ev.length = 0;
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 1, k: 0 } }));
      document.dispatchEvent(new CustomEvent('deck:pos', { detail: { i: 0, k: 1 } }));
      o.posIgnored = c.counts().join(); o.posEv = __ev.length;
      return o;
    });
    const V = '30,9,11';
    ok(r.answer === V && r.answerShown === '30人,9人,11人', 'counts set at step 1 are shown at the answer step');
    ok(r.back === V && r.same === V && r.fwd === V && r.frame === V, 'they survive going back to step 1, the same step again, and forward again');
    ok(r.evSameSlide === 0, 'step changes within the slide dispatch nothing');
    ok(r.auto === V && r.evAuto === 0, 'an autoplay toggle and deck:pos on the same slide do not reset');
    ok(r.otherSlide === AUTHOR.join() && r.otherShown === '17人,2人,11人', 'entering the slide from another slide restores the author\'s counts');
    ok(r.otherEv.length === 1 && r.otherEv[0] === AUTHOR.join(), 'that reset dispatches egatari-input with the author\'s counts');
    ok(r.noDirtyEv === 0, 'entering the slide without viewer changes dispatches nothing');
    ok(r.ctxReset === '30,2,11' && r.ctxResetEv === 0, 'render(k, t, {reset: true}) keeps the viewer\'s counts and dispatches nothing');
    ok(r.notEntered === '30,2,11', 'render(k, t, {entered: false}) keeps them');
    ok(r.ctxEntered === AUTHOR.join() && r.ctxEv.length === 1 && r.ctxEv[0] === AUTHOR.join(), 'render(k, t, {entered: true}) restores the author\'s counts and dispatches egatari-input');
    ok(r.posIgnored === '30,2,11' && r.posEv === 0, 'deck:pos alone (no render with ctx.entered) does not reset');
    await page.close();
  }

  // ---- 3. video mode
  {
    const { page, errors } = await open('?mode=video');
    const r = await page.evaluate(() => {
      const c = DECK.slides[0]._comps[0];
      DECK.seek(0, 2, Infinity);
      const ctl = document.querySelectorAll('m-predict button, m-predict input').length;
      c.input(0, 30); c.choose && c.choose(0); c.set && c.set(1, 9);
      return { ctl, counts: c.counts().join(), shown: __shown(c).join(), ev: __ev.length, marks: c.querySelectorAll('.pd-mark').length };
    });
    ok(r.ctl === 0 && r.marks === 0, 'video: no buttons, fields or prediction marks');
    ok(r.counts === AUTHOR.join() && r.shown === '17人,2人,11人' && r.ev === 0, 'video: input() changes nothing');
    ok(errors.length === 0, 'video: no console error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }

  // ---- 4. print: the author's counts; the screen keeps the viewer's
  {
    const { page } = await open();
    await page.evaluate(() => { __to(0, 2); const c = DECK.slides[0]._comps[0]; c.input(0, 30); c.choose(1); });
    await page.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); });
    await page.emulateMedia({ media: 'print' });
    let r = await page.evaluate(() => {
      const c = DECK.slides[0]._comps[0];
      const vis = [...document.querySelectorAll('m-predict button, m-predict input, m-predict .pd-mark')].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0);
      return { vis: vis.length, shown: __shown(c).join(), op: c.rows.map((x) => +x.val.getAttribute('opacity')), note: c.noteEl.textContent };
    });
    ok(r.vis === 0, 'print: no buttons, fields or prediction marks are shown');
    ok(r.shown === '17人,2人,11人' && r.op.every((o) => o === 1), 'print: the author\'s counts as text');
    ok(!/^予想/.test(r.note), 'print: no learner\'s result in the note');
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { counts: c.counts().join(), shown: __shown(c).join(), pick: c.rows[1].dot.getAttribute('opacity') }; });
    ok(r.counts === '30,2,11' && r.shown === '30人,2人,11人' && r.pick === '1', 'after printing, the screen keeps the viewer\'s counts and prediction');
    await page.close();
  }

  // ---- 5. the learner's prediction
  {
    const { page } = await open();
    await page.evaluate(() => __to(0, 1));
    const comp = page.locator('m-predict').first();
    await comp.locator('.pd-pick').nth(0).click();
    let r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { dot: c.rows.map((x) => x.dot.getAttribute('opacity')).join(), pressed: c.rows[0].pick.getAttribute('aria-pressed'), say: c.say.textContent }; });
    ok(r.dot === '1,0,0' && r.pressed === 'true' && /重い球/.test(r.say), 'a click on a choice marks it as my prediction (and announces it)');
    await page.evaluate(() => __to(0, 2));
    r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { dot: c.rows.map((x) => x.dot.getAttribute('opacity')).join(), note: c.noteEl.textContent }; });
    ok(r.dot === '1,0,0' && /^予想ははずれ/.test(r.note), 'the prediction made at step 1 is kept and told wrong at the answer step');
    await comp.locator('.pd-pick').nth(2).click();
    r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { note: c.noteEl.textContent, say: c.say.textContent }; });
    ok(/^予想は当たり/.test(r.note) && /当たり/.test(r.say), 'a right prediction is told right');
    await page.evaluate(() => { __to(1, 0); __to(0, 2); });
    r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { dot: c.rows.map((x) => x.dot.getAttribute('opacity')).join(), note: c.noteEl.textContent }; });
    ok(r.dot === '0,0,0' && !/^予想/.test(r.note), 'the prediction is dropped on entering the slide from another slide');
    await page.close();
  }

  // ---- 5b. answers to the player (predict 2.2.0, spec §8.4 ctx.answer): the pinned Studio passes no ctx.answer, so the part
  //      got none at mount (nothing called, nothing thrown); with one set (as mount would keep it), reaching the answer step
  //      with a guess reports it once; again after going back; nothing without a guess or on a re-render of the same step
  {
    const { page } = await open();
    await page.evaluate(() => __to(0, 1));
    const comp = page.locator('m-predict').first();
    await comp.locator('.pd-pick').nth(0).click();
    await page.evaluate(() => __to(0, 2));
    let r = await page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { has: typeof c._answer === 'function', dot: c.rows[0].dot.getAttribute('opacity') }; });
    ok(r.has && r.dot === '1', 'the player passes ctx.answer; the answer step shows the guess');
    await page.evaluate(() => { window.__ans = []; __to(0, 1); });
    await comp.locator('.pd-pick').nth(2).click();                 // the right guess, at step 1: not yet
    const n1 = await page.evaluate(() => window.__ans.length);
    await page.evaluate(() => { __to(0, 2); DECK.seek(0, 2, 0.3); DECK.seek(0, 2, Infinity); });   // arrive, then re-render
    await page.evaluate(() => __to(0, 1));
    await comp.locator('.pd-pick').nth(1).click();                 // a wrong guess
    await page.evaluate(() => __to(0, 2));               // arrive again
    await page.evaluate(() => __to(0, 1));
    await comp.locator('.pd-pick').nth(1).click();                 // taken back
    await page.evaluate(() => __to(0, 2));               // arrive without a guess
    r = await page.evaluate(() => JSON.stringify(window.__ans));
    ok(n1 === 0 && r === '[["q",true,"同時"],["q",false,"軽い球"]]', 'ctx.answer("q", correct, label) once on reaching the answer step with a guess, again after going back, not without one (' + r + ')');
    // predict 2.3.0 (spec §8.4 questions): the class declares the one id it answers, so players count it before the slide is shown
    r = await page.evaluate(() => JSON.stringify(DECK.slides[0]._comps[0].constructor.questions));
    ok(r === '["q"]', 'the class declares static questions = ["q"] (' + r + ')');
    await page.close();
  }

  // ---- 6. live (fake ctx.live; the runtime does not pass one yet)
  {
    const { page } = await open();
    const r = await page.evaluate(() => {
      const c = DECK.slides[1]._comps[0], o = {};   // poll="p1" in the demo
      __to(1, 1);
      const live = (v) => ({ poll: (id) => (id === 'p1' ? v : null) });
      __r(c, 1, Infinity, { mode: 'talk', live: live([3, 4, 5, 6]) });
      o.shown = __shown(c).join(); o.label = +c.liveEl.getAttribute('opacity'); o.ctl = c.rows.every((x) => x.ctl.style.display === 'none');
      __r(c, 1, Infinity, { mode: 'talk', live: live(null) }); o.nullShown = __shown(c).join(); o.nullLabel = +c.liveEl.getAttribute('opacity');
      __r(c, 1, Infinity, { mode: 'talk', live: null }); o.absent = __shown(c).join();
      __r(c, 1, Infinity, { mode: 'talk', live: { poll: () => [1, 1, 1, 1] } }); o.otherShown = __shown(c).join();
      const d = DECK.slides[0]._comps[0]; __r(d, 1, Infinity, { mode: 'talk', live: live([3, 4, 5]) }); o.noPoll = __shown(d).join();
      return o;
    });
    ok(r.shown === '3人,4人,5人,6人' && r.label === 1 && r.ctl, 'live: an array from poll(id) is shown in the bars, labelled, controls hidden');
    ok(r.nullShown === '12人,10人,6人,2人' && r.nullLabel === 0, 'live: null shows the author\'s counts and no label');
    ok(r.absent === '12人,10人,6人,2人', 'live: no ctx.live is a no-op');
    ok(r.otherShown === '1人,1人,1人,1人', 'live: poll() is called with the component\'s poll id');
    ok(r.noPoll === '17人,2人,11人', 'live: a component without poll ignores ctx.live');
    await page.close();
    const v = await open('?mode=video');
    const rv = await v.page.evaluate(() => { const c = DECK.slides[1]._comps[0]; DECK.seek(1, 1, Infinity); __r(c, 1, Infinity, { mode: 'video', live: { poll: () => [3, 4, 5, 6] } }); return __shown(c).join(); });
    ok(rv === '12人,10人,6人,2人', 'live: never in video');
    await v.page.close();
  }

  // ---- 7. keyboard
  {
    const { page } = await open();
    await page.evaluate(() => __to(0, 1));
    const comp = page.locator('m-predict').first();
    const f = comp.locator('.pd-num').nth(0);
    await f.focus();
    const seq = [];
    for (const k of ['+', 'ArrowUp', 'ArrowUp', 'ArrowDown', '-']) { await page.keyboard.press(k); seq.push(await page.evaluate(() => DECK.slides[0]._comps[0].counts()[0])); }
    ok(seq.join() === '18,19,20,19,18', 'focused field: + ↑ ↑ ↓ − give 18,19,20,19,18 (got ' + seq.join() + ')');
    const plus = comp.locator('.pd-ctl').nth(0).locator('button').nth(1);
    await plus.focus();
    const seq2 = [];
    for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', '+', '-']) { await page.keyboard.press(k); seq2.push(await page.evaluate(() => DECK.slides[0]._comps[0].counts()[0])); }
    ok(seq2.join() === '19,20,19,20,19', 'focused +1 button: → ↑ ← + − change the count (got ' + seq2.join() + ')');
    await page.keyboard.press('Enter');
    const st = await page.evaluate(() => ({ s: DECK.state(), c: DECK.slides[0]._comps[0].counts()[0] }));
    ok(st.s.slide === 1 && st.s.step === 1, 'the keys on a counter do not move the slide');
    ok(st.c === 20, 'Enter on the focused +1 button presses it');
    await page.close();
  }

  // ---- 8. digits typed into the field (Studio #69)
  {
    const { page } = await open();
    await page.evaluate(() => __to(0, 1));
    const f = page.locator('m-predict').first().locator('.pd-num').nth(0);
    await f.focus(); await f.selectText();
    await page.keyboard.type('3'); await page.keyboard.press('Enter');
    const st = await page.evaluate(() => ({ s: DECK.state(), c: DECK.slides[0]._comps[0].counts()[0] }));
    ok(st.s.slide === 1 && st.s.step === 1 && st.c === 3, 'digits and Enter typed into the field set the count and do not jump to a page');
    await page.close();
  }

  // ---- 9. real clicks: touch, next step, answer step (the pinned Studio passes ctx.reset to the touched part on each step entry)
  {
    const { page, errors } = await open();
    await page.evaluate(() => __to(0, 1));
    const comp = page.locator('m-predict').first();
    await comp.locator('.pd-ctl').nth(0).locator('button').nth(1).click();   // +1 on 重い球
    await comp.locator('.pd-pick').nth(0).click();                           // my prediction: 重い球 (wrong)
    const read = () => page.evaluate(() => { const c = DECK.slides[0]._comps[0]; return { counts: c.counts().join(), shown: __shown(c).join(), dot: c.rows.map((x) => x.dot.getAttribute('opacity')).join(), note: c.noteEl.textContent, pos: DECK.state().step }; });
    const a = await read();
    await page.evaluate(() => __to(0, 2));
    const b = await read();
    await page.evaluate(() => __to(0, 1));
    const c = await read();
    ok(a.counts === '18,2,11' && a.dot === '1,0,0', 'real clicks at step 1: +1 and the prediction are set');
    ok(b.pos === 2 && b.counts === '18,2,11' && b.shown === '18人,2人,11人' && b.dot === '1,0,0' && /^予想ははずれ/.test(b.note), 'real clicks: the answer step keeps the count and the prediction, told wrong');
    ok(c.counts === '18,2,11' && c.dot === '1,0,0', 'real clicks: going back to step 1 keeps them');
    await page.evaluate(() => { __to(1, 0); __to(0, 2); });
    const d = await read();
    ok(d.counts === AUTHOR.join() && d.dot === '0,0,0' && !/^予想/.test(d.note), 'real clicks: a jump to another slide and back clears them');
    ok(errors.length === 0, 'real clicks: no console error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }

  // ---- 10. ctx.lang (document language, not the viewer's): the built-in UI text follows it; question/choices/note stay the
  //      author's own text. en: an all-English fixture shows no Japanese anywhere. ja: the default (demo.html) still shows
  //      「✓ 正解」. override: a child JSON `labels.correct` replaces the mark text regardless of ctx.lang, and its width
  //      estimate (okW) follows the string actually drawn (no "does not fit" report for a longer override)
  {
    const mpredict = (attrs, data) => `<m-predict ${attrs}><script type="application/json">${JSON.stringify(data)}</script></m-predict>`;
    const openAt = async (filePath) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(S.browser.fileUrl(filePath));
      await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {   // as in open() above
        window.__to = (i, k) => {
          const at = () => DECK.state();
          if (at().slide - 1 !== i) { DECK.go(i, k, false); return; }
          for (let n = 0; n < 64 && at().step !== k; n++) { if (at().step < k) DECK.next(); else DECK.prev(); }
        };
      });
      return { page, errors };
    };
    const buildDeck = (name, lang, slideHtml) => {
      const html = `<!DOCTYPE html><html lang="${lang}" data-theme="default"><head><meta charset="utf-8"><title>m-predict ${name}</title></head><body><div id="stage">\n<section class="slide"><h2>t</h2><div class="body">${slideHtml}</div></section>\n</div></body></html>`;
      const src = path.join(work, `${name}.html`), o = path.join(work, `${name}.out.html`);
      fs.writeFileSync(src, html); S.build(src, o); return o;
    };

    // en: content and UI both English; no Japanese anywhere, including the aria-labels
    const enData = { question: 'Which lands first?', choices: [{ label: 'Heavy' }, { label: 'Light' }, { label: 'Same' }], answer: 2, counts: [17, 2, 11], note: 'Without air resistance they land together' };
    const enOut = buildDeck('lang-en', 'en', mpredict('unit="people" poll="p1" style="height:440px"', enData));
    {
      const { page, errors } = await openAt(enOut);
      await page.evaluate(() => __to(0, 1));
      const comp = page.locator('m-predict').first();
      await comp.locator('.pd-pick').nth(0).click();   // guess "Heavy" (wrong: the answer is "Same")
      let r = await page.evaluate(() => {
        const c = DECK.slides[0]._comps[0], btns = c.rows[0].ctl.querySelectorAll('button');
        return {
          ok: c.rows[c.data.answer].ok.textContent,
          live: c.liveEl.textContent,
          pick: c.rows[0].pick.getAttribute('aria-label'),
          ctl: c.rows[0].ctl.getAttribute('aria-label'),
          field: c.rows[0].field.getAttribute('aria-label'),
          minus: btns[0].getAttribute('aria-label'),
          plus: btns[1].getAttribute('aria-label'),
          say: c.say.textContent,
          allText: [...c.querySelectorAll('text')].map((t) => t.textContent).join(' '),
        };
      });
      ok(r.ok === '✓ Correct', 'en: the correct mark is "✓ Correct" (got ' + r.ok + ')');
      ok(r.live === 'Poll results', 'en: the live heading is "Poll results" (got ' + r.live + ')');
      ok(r.pick === 'Guess: Heavy' && r.ctl === 'Heavy count' && r.field === 'Heavy count (people)', 'en: pick/group/field aria-labels are English (got ' + JSON.stringify({ pick: r.pick, ctl: r.ctl, field: r.field }) + ')');
      ok(r.minus === 'Heavy: decrease by 1' && r.plus === 'Heavy: increase by 1', 'en: the −1/+1 aria-labels are English (got ' + r.minus + ' / ' + r.plus + ')');
      ok(r.say === 'My guess: Heavy', 'en: picking a choice announces it in English (got ' + r.say + ')');
      const jp = /[぀-ヿ一-鿿]/;
      ok(![r.ok, r.live, r.pick, r.ctl, r.field, r.minus, r.plus, r.say, r.allText].some((s) => jp.test(s)), 'en: no Japanese anywhere in the SVG text or the UI aria-labels');
      await page.evaluate(() => __to(0, 2));
      r = await page.evaluate(() => ({ note: DECK.slides[0]._comps[0].noteEl.textContent }));
      ok(/^Wrong\. /.test(r.note), 'en: a wrong guess is told "Wrong. " at the answer step (got ' + JSON.stringify(r.note) + ')');
      ok(errors.length === 0, 'en: no console error' + (errors.length ? ': ' + errors[0] : ''));
      await page.close();
    }

    // ja: the default (demo.html, no override) still shows 「✓ 正解」 and 「投票の結果」
    {
      const { page, errors } = await openAt(out);
      await page.evaluate(() => __to(1, 0));
      const r = await page.evaluate(() => ({
        ok: DECK.slides[0]._comps[0].rows[DECK.slides[0]._comps[0].data.answer].ok.textContent,
        live: DECK.slides[1]._comps[0].liveEl.textContent,
      }));
      ok(r.ok === '✓ 正解', 'ja: the correct mark is still "✓ 正解" (got ' + r.ok + ')');
      ok(r.live === '投票の結果', 'ja: the live heading is still "投票の結果" (got ' + r.live + ')');
      ok(errors.length === 0, 'ja: no console error' + (errors.length ? ': ' + errors[0] : ''));
      await page.close();
    }

    // override: child JSON labels.correct replaces the mark text, and okW follows it (no "does not fit" report)
    const ovData = { question: '重い球と軽い球、どちらが先に着く？', choices: [{ label: '重い球' }, { label: '軽い球' }, { label: '同時' }], answer: 2, counts: [17, 2, 11], note: '空気の抵抗を除けば同時に着く', labels: { correct: 'これが正解！' } };
    const ovOut = buildDeck('lang-override', 'ja', mpredict('unit="人" style="height:390px"', ovData));
    {
      const { page, errors } = await openAt(ovOut);
      const r = await page.evaluate(() => {
        const c = DECK.slides[0]._comps[0], el = c.rows[c.data.answer].ok;
        const box = c.getBoundingClientRect(), okBox = el.getBoundingClientRect();
        return { ok: el.textContent, fits: okBox.right <= box.right + 1, reports: [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ': ' + x.msg) };
      });
      ok(r.ok === 'これが正解！', 'labels.correct overrides the default mark (got ' + r.ok + ')');
      ok(r.fits, 'labels.correct: the overriding mark stays inside the element');
      ok(!r.reports.some((m) => /does not fit/.test(m)), 'labels.correct: the width estimate (okW) follows the overriding string (no size report): ' + r.reports.join('; '));
      ok(errors.length === 0, 'override: no console error' + (errors.length ? ': ' + errors[0] : ''));
      await page.close();
    }
  }
} finally { await browser.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\nOK');
process.exit(fails ? 1 : 0);
