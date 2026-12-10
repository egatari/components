// Keys (Egatari spec §8.4 "Keys", handoff #162): a part marks (preventDefault) the keydown of each key its script acts on, and only
// those, and never stops a key's propagation. For every part that reads keys (m-numeric, m-order, m-predict, m-scroll, m-timer,
// m-kobun), on the demo built with the pinned Studio:
//   - each key reaches the window (it was not stopped), and its keydown is marked by the part (read on the part's element, before
//     the player) exactly when the part acts on it;
//   - a key that a native button turns into a click (Space, Enter) acts once, not twice (keydown and click).
//   node tools/test-keys.mjs [work folder]          (Chromium, as the other tests)
//   KEYS_BROWSER=firefox node tools/test-keys.mjs   (Playwright's Firefox: npx playwright-core install firefox)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-keys-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

const which = process.env.KEYS_BROWSER || 'chromium';
let browser;
if (which === 'chromium') browser = await S.browser.launch();
else {
  const pw = await import(pathToFileURL(path.join(S.dir, 'node_modules', 'playwright-core', 'index.mjs')).href);
  browser = await pw[which].launch();
}
console.log(`(browser: ${which} ${browser.version()})`);

// state(c): what the part's own action changes, read after each key; inputs: the egatari-input events the part sent
const PARTS = {
  numeric: { step: 0, state: () => document.activeElement && document.activeElement.className },
  order: { step: 0, state: (c) => (c._held ? 'held ' + c._held.item : 'none') + ' ' + c.order().join('') },
  predict: { step: 1, state: (c) => c.counts().join() },
  scroll: { step: 0, state: (c) => Math.round(c.querySelector('.sc-frame').scrollTop) },
  timer: { step: 1, state: () => DECK.stepExtension(DECK.state().slide - 1, DECK.state().step) },
  kobun: { step: 0, state: (c) => JSON.stringify(c._open && [c._open.li, c._open.wi]) },
};

try {
  const open = async (name) => {
    const out = path.join(work, name + '.out.html');
    S.build(path.join(ROOT, 'components', name, 'demo.html'), out);
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(S.browser.fileUrl(out));
    await page.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    const si = await page.evaluate(([tag, step, st]) => {
      const si = DECK.slides.findIndex((s) => s._comps && s._comps.some((c) => c.localName === tag));
      DECK.go(si, step, false);
      window.__c = DECK.slides[si]._comps.find((c) => c.localName === tag);
      window.__state = new Function('c', 'return (' + st + ')(c)');
      window.__keys = []; window.__win = []; window.__inputs = 0;
      // the part's own mark: read on the part's element as the key bubbles out of it (before the player, which reads at the document
      // or the window and may mark a key it acts on); and whether the key reaches the window
      __c.addEventListener('keydown', (e) => __keys.push([e.key, e.defaultPrevented]));
      window.addEventListener('keydown', (e) => __win.push(e.key));
      __c.addEventListener('egatari-input', () => __inputs++);
      return si;
    }, ['m-' + name, PARTS[name].step, PARTS[name].state.toString()]);
    return { page, errors, si };
  };
  // press key on the element sel (the n-th) of the part; returns {reached, marked, before, after, inputs}
  const press = async (page, sel, n, key) => {
    await page.evaluate(([sel, n]) => { const e = __c.querySelectorAll(sel)[n]; e.focus(); __keys = []; __win = []; __inputs = 0; window.__before = __state(__c); }, [sel, n]);
    await page.keyboard.press(key);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    return page.evaluate((key) => {
      const k = __keys.filter((x) => x[0] === key);
      return { reached: __win.filter((x) => x === key).length, marked: k.length ? k[0][1] : null, before: __before, after: __state(__c), inputs: __inputs };
    }, key);
  };
  const show = (r) => `reached ${r.reached}, marked ${r.marked}, ${JSON.stringify(r.before)} → ${JSON.stringify(r.after)}${r.inputs ? ', inputs ' + r.inputs : ''}`;
  const check = (r, marked, what) => ok(r.reached === 1 && r.marked === marked, `${what}: ${marked ? 'marked' : 'not marked'} by the part and reaches the window (${show(r)})`);

  // ---- m-numeric: the field is an editable control; Enter and Esc leave it (acted on, marked); other keys are the field's own
  {
    const { page, errors } = await open('numeric');
    for (const k of ['ArrowRight', 'ArrowLeft', '5', ' ', 'Backspace']) check(await press(page, '.nm-in', 0, k), false, `m-numeric field, ${k}`);
    for (const k of ['Enter', 'Escape']) {
      const r = await press(page, '.nm-in', 0, k);
      check(r, true, `m-numeric field, ${k}`);
      ok(r.after !== 'nm-in', `m-numeric field, ${k} leaves the field (focus: ${r.after})`);
    }
    ok(errors.length === 0, 'm-numeric: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  // ---- m-order: Space and Enter (taken over from the card's button) and, while a card is held, ↑ ↓ Esc
  {
    const { page, errors } = await open('order');
    let r = await press(page, '.od-card', 0, 'ArrowUp'); check(r, false, 'm-order, ↑ with no card held');
    r = await press(page, '.od-card', 0, 'ArrowRight'); check(r, false, 'm-order, → with no card held');
    for (const k of [' ', 'Enter']) {
      r = await press(page, '.od-card', 0, k); check(r, true, `m-order, ${k === ' ' ? 'Space' : k} takes the card up`);
      ok(/^held /.test(r.after), `m-order, ${k === ' ' ? 'Space' : k} takes the card up once (${r.before} → ${r.after}; a second action would put it down)`);
      r = await press(page, '.od-card', 0, 'ArrowRight'); check(r, false, 'm-order, → while a card is held');
      r = await press(page, '.od-card', 0, 'Tab'); check(r, false, 'm-order, Tab while a card is held');
      await page.evaluate(() => { const b = __c.cards[__c._held ? __c._held.item : 0].btn; b.focus(); });
      if (!(await page.evaluate(() => !!__c._held))) { r = await press(page, '.od-card', 0, k); }
      const held = await page.evaluate(() => __c._held && __c._held.item);
      const sel = await page.evaluate((j) => [...__c.querySelectorAll('.od-card')].indexOf(__c.cards[j].btn), held);
      r = await press(page, '.od-card', sel, 'ArrowDown'); check(r, true, 'm-order, ↓ moves the held card');
      r = await press(page, '.od-card', await page.evaluate((j) => [...__c.querySelectorAll('.od-card')].indexOf(__c.cards[j].btn), held), 'Escape');
      check(r, true, 'm-order, Esc puts the held card back');
      ok(r.after.startsWith('none'), `m-order, Esc: no card held (${r.after})`);
    }
    r = await press(page, '.od-card', 1, 'Enter'); ok(/^held /.test(r.after), `m-order, Enter takes a card up (${r.after})`);
    r = await press(page, '.od-card', await page.evaluate(() => [...__c.querySelectorAll('.od-card')].indexOf(__c.cards[__c._held.item].btn)), 'Enter');
    check(r, true, 'm-order, Enter puts the card down'); ok(r.after.startsWith('none'), `m-order, Enter puts it down once (${r.before} → ${r.after})`);
    ok(errors.length === 0, 'm-order: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  // ---- m-predict: + − ↑ ↓ on the field and the ±1 buttons (and ← → on the buttons) change the count; Enter and Esc leave the
  //      field; Space and Enter on a ±1 button are the button's own click (not marked), which changes the count once
  {
    const { page, errors } = await open('predict');
    for (const k of ['+', 'ArrowUp', 'ArrowDown', '-']) { const r = await press(page, '.pd-num', 0, k); check(r, true, `m-predict field, ${k}`); ok(r.after !== r.before, `m-predict field, ${k} changes the count (${r.before} → ${r.after})`); }
    for (const k of ['ArrowRight', '3', ' ']) check(await press(page, '.pd-num', 0, k), false, `m-predict field, ${k}`);
    await page.evaluate(() => { const f = __c.querySelectorAll('.pd-num')[0]; f.value = '5'; f.dispatchEvent(new Event('input')); });
    check(await press(page, '.pd-num', 0, 'Enter'), true, 'm-predict field, Enter');
    check(await press(page, '.pd-num', 0, 'Escape'), true, 'm-predict field, Escape');
    // .pd-btn: [−1, +1] per row
    for (const k of ['ArrowRight', 'ArrowUp', '+']) { const r = await press(page, '.pd-btn', 1, k); check(r, true, `m-predict +1 button, ${k}`); }
    for (const k of ['Enter', ' ']) {
      const r = await press(page, '.pd-btn', 1, k);
      check(r, false, `m-predict +1 button, ${k === ' ' ? 'Space' : k} (the button's own click)`);
      const d = +r.after.split(',')[0] - +r.before.split(',')[0];
      ok(d === 1, `m-predict +1 button, ${k === ' ' ? 'Space' : k} adds 1 once (${r.before} → ${r.after})`);
    }
    check(await press(page, '.pd-btn', 1, 'PageDown'), false, 'm-predict +1 button, PageDown');
    ok(errors.length === 0, 'm-predict: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  // ---- m-scroll: ↑ ↓ PageUp PageDown scroll the frame (marked); → ← are left to the player
  {
    const { page, errors } = await open('scroll');
    const r = await press(page, '.sc-frame', 0, 'ArrowDown'); check(r, true, 'm-scroll, ↓');
    ok(r.after > r.before, `m-scroll, ↓ scrolls the frame (${r.before} → ${r.after})`);
    check(await press(page, '.sc-frame', 0, 'PageDown'), true, 'm-scroll, PageDown');
    for (const k of ['ArrowRight', 'ArrowLeft', ' ']) check(await press(page, '.sc-frame', 0, k), false, `m-scroll, ${k}`);
    ok(errors.length === 0, 'm-scroll: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  // ---- m-timer: + − on a button extend (marked); Space and Enter are the button's own click, which extends once
  {
    const { page, errors } = await open('timer');
    const nb = await page.evaluate(() => __c.querySelectorAll('.tm-btn').length);
    ok(nb === 2, `m-timer: two buttons at the running step (${nb})`);
    if (nb === 2) {
      let r = await press(page, '.tm-btn', 1, '+'); check(r, true, 'm-timer +1 min button, +'); ok(r.after - r.before === 60, `m-timer, + adds a minute (${r.before} → ${r.after})`);
      r = await press(page, '.tm-btn', 1, '-'); check(r, true, 'm-timer +1 min button, −');
      for (const k of ['Enter', ' ']) {
        r = await press(page, '.tm-btn', 1, k);
        check(r, false, `m-timer +1 min button, ${k === ' ' ? 'Space' : k} (the button's own click)`);
        ok(r.after - r.before === 60 && r.inputs === 1, `m-timer +1 min button, ${k === ' ' ? 'Space' : k} adds a minute once (${r.before} → ${r.after}, inputs ${r.inputs})`);
      }
      for (const k of ['ArrowRight', 'ArrowLeft']) check(await press(page, '.tm-btn', 1, k), false, `m-timer button, ${k}`);
    }
    ok(errors.length === 0, 'm-timer: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
  // ---- m-kobun: an auxiliary verb (role="button", not a native button): Enter and Space open and close its table (marked)
  {
    const { page, errors } = await open('kobun');
    const n = await page.evaluate(() => __c.querySelectorAll('.kb-aux').length);
    ok(n > 0, `m-kobun: the demo has auxiliary verbs to open (${n})`);
    for (const k of ['Enter', ' ']) {
      const r = await press(page, '.kb-aux', 0, k);
      check(r, true, `m-kobun word, ${k === ' ' ? 'Space' : k}`);
      ok(r.after !== r.before, `m-kobun word, ${k === ' ' ? 'Space' : k} toggles the table once (${r.before} → ${r.after})`);
    }
    for (const k of ['ArrowRight', 'ArrowLeft']) check(await press(page, '.kb-aux', 0, k), false, `m-kobun word, ${k}`);
    ok(errors.length === 0, 'm-kobun: no page error' + (errors.length ? ': ' + errors[0] : ''));
    await page.close();
  }
} finally { await browser.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-keys: ok');
process.exit(fails ? 1 : 0);
