// view3d (the shared 3D base, handoff #117) through m-molecule's demo, built with the pinned Studio, in a browser:
//   - the viewer's rotation (spec §8.4 interaction state): a drag and the arrow keys (only while the element has focus) turn the
//     model; they never change the step; entering the step again (DECK.go, next and back) returns to the author's view;
//     without focus the arrow keys are the player's step keys
//   - without dragging (WCAG 2.5.7): a tap shows five buttons that turn the model and return to the author's view, and
//     leaves the arrow keys to the player; none before, after a press elsewhere or a new step, in print and in video
//   - print (beforeprint) and video (?mode=video) draw SVG at the author's view: the same picture on any machine; the SVG
//     DOM at (k, end) is the same with and without a drag before it
//   - a lost WebGL context draws SVG at once, and WebGL again when it comes back (only where WebGL is used: a GPU)
//   - the renderer in use is on the element (data-renderer); the page has one shared context however many models it has
//   node tools/test-view3d.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-view3d-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const deck = path.join(work, 'demo.html');
S.build(path.join(S.compDir('molecule'), 'demo.html'), deck);
const b = await S.browser.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(S.browser.fileUrl(deck));
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  const st = () => p.evaluate(() => { const e = DECK.slides[0]._comps[0], s = DECK.state(); return { yaw: e.orb.yaw, pitch: e.orb.pitch, slide: s.slide, step: s.step, r: e.getAttribute('data-renderer'), gl: e.glInfo }; });
  const svgDom = () => p.evaluate(() => DECK.slides[0]._comps[0].gModel.outerHTML + DECK.slides[0]._comps[0].gText.outerHTML);
  await p.evaluate(() => DECK.go(0, 3, false));
  const s0 = await st();
  console.log(`     renderer on this machine: ${s0.r}; shared context: ${JSON.stringify(s0.gl)}`);
  ok(s0.r === 'webgl' || s0.r === 'svg', 'the element says which renderer drew it (data-renderer)');
  if (s0.gl && !s0.gl.failed) ok(s0.gl.users === 2, 'one shared WebGL context for the two WebGL models of the demo');
  // a drag turns the model and keeps the step
  const box = await p.evaluate(() => { const r = DECK.slides[0]._comps[0].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 100, box.y + 30, { steps: 5 }); await p.mouse.up();
  const s1 = await st();
  ok(s1.yaw === 50 && s1.pitch === 15 && s1.slide === 1 && s1.step === 3, `a drag turns the model (yaw ${s1.yaw}, pitch ${s1.pitch}) and the step stays (${s1.slide}:${s1.step})`);
  // a tap (no drag) on the model reaches the player's window listeners (a tap on a touch screen shows the toolbar); a drag does not
  await p.evaluate(() => { window.__ups = 0; window.addEventListener('pointerup', () => { window.__ups++; }); });
  const yawBeforeTap = (await st()).yaw;
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 3, box.y + 2); await p.mouse.up();
  const tap = await p.evaluate(() => window.__ups), sT = await st();
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 40, box.y, { steps: 4 }); await p.mouse.up();
  const drag = await p.evaluate(() => window.__ups) - tap;
  ok(tap === 1 && sT.yaw === yawBeforeTap && drag === 0, `a tap reaches the player (${tap} pointerup) and does not turn the model; a drag does not reach it (${drag})`);
  await p.evaluate(() => { const e = DECK.slides[0]._comps[0]; DECK.go(0, 3, false); });
  const sR = await st();
  ok(sR.yaw === 0, 'back to the author\'s view before the key tests');
  // arrow keys while focused turn it; Home returns
  await p.evaluate(() => DECK.slides[0]._comps[0].focus());
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp');
  const s2 = await st();
  ok(s2.yaw === 15 && s2.pitch === -15 && s2.step === 3, `arrow keys on the focused model turn it (yaw ${s2.yaw}, pitch ${s2.pitch}), step stays`);
  await p.keyboard.press('Home');
  const s3 = await st();
  ok(s3.yaw === 0 && s3.pitch === 0, 'Home returns to the author\'s view');
  // entering the step again returns to the author's view, three ways
  for (const [label, enter] of [['DECK.go same step', () => p.evaluate(() => DECK.go(0, 3, false))], ['next and back', () => p.evaluate(() => { DECK.go(0, 4, false); DECK.go(0, 3, false); })],
    ['DECK.seek same step', () => p.evaluate(() => DECK.seek(0, 3, Infinity))]]) {
    await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
    const before = await st();
    await enter();
    const after = await st();
    ok(before.yaw === -30 && after.yaw === 0 && after.pitch === 0, `${label}: the viewer's rotation (yaw ${before.yaw}) goes back to the author's view`);
    await p.evaluate(() => DECK.slides[0]._comps[0].focus());
  }
  // the buttons: shown while selected
  const bar = () => p.evaluate(() => { const e = DECK.slides[0]._comps[0], n = e.querySelectorAll('.v3-turn button'); return { n: n.length, role: e.getAttribute('role'), focus: document.activeElement === e, names: [...n].map((x) => x.getAttribute('aria-label')).join(), min: Math.min(...[...n].map((x) => { const r = x.getBoundingClientRect(); return Math.min(r.width, r.height); })), in: [...n].every((x) => { const r = x.getBoundingClientRect(), q = e.getBoundingClientRect(); return r.left >= q.left - 1 && r.right <= q.right + 1 && r.top >= q.top - 1 && r.bottom <= q.bottom + 1; }) }; });
  await p.evaluate(() => { DECK.go(0, 3, false); document.activeElement && document.activeElement.blur(); });
  const b0 = await bar();
  ok(b0.n === 0 && b0.role === 'img', 'no buttons before the model is tapped');
  await p.mouse.click(box.x, box.y);
  const b1 = await bar();
  ok(b1.n === 5 && !b1.focus && b1.role === 'group' && b1.in && b1.min >= 24, `a tap shows five buttons inside the model and does not take the focus (${b1.names}; ${b1.min} px)`);
  const press = async (i) => { const q = await p.evaluate((j) => { const r = DECK.slides[0]._comps[0].querySelectorAll('.v3-turn button')[j].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); await p.mouse.click(...q); };
  const ups0 = await p.evaluate(() => window.__ups);
  await press(1); await press(1); await press(3);
  const t1 = await st(), b2 = await bar();
  ok(t1.yaw === 30 && t1.pitch === 15 && t1.step === 3 && b2.n === 5 && !b2.focus, `presses turn it 15° each (yaw ${t1.yaw}, pitch ${t1.pitch}); the step stays and so do the buttons`);
  ok(await p.evaluate(() => window.__ups) === ups0, 'a press of a button does not reach the player');
  await press(0); await press(2);
  const t2 = await st(); await press(4); const t3 = await st();
  ok(t2.yaw === 15 && t2.pitch === 0 && t3.yaw === 0 && t3.pitch === 0, 'left and up turn it back; the last button returns to the author\'s view');
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const bp = await bar();
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  const bq = await bar();
  ok(bp.n === 0 && bq.n === 5, `print leaves the buttons out (${bp.n}); they come back afterwards (${bq.n})`);
  await p.mouse.click(20, 20);
  const b3 = await bar();
  ok(b3.n === 0 && b3.role === 'img', 'a press elsewhere takes the buttons away');
  await p.mouse.click(box.x, box.y); await p.keyboard.press('ArrowRight');
  const bn = await st(), b4 = await bar();
  ok(bn.step === 4 && bn.yaw === 0 && b4.n === 0, `after a tap, → is still the player's next step (step ${bn.step}), and the new step has no buttons`);
  await p.evaluate(() => DECK.slides[0]._comps[0].focus());
  const b5 = await bar();
  // small screens: the slide shrinks, the buttons stay at least 24 px and inside the model (WCAG 2.5.8)
  for (const [w, h] of [[390, 844], [844, 390], [320, 568], [1280, 720]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
    const bs = await bar();
    ok(bs.n === 5 && bs.min >= 24 && bs.in, `${w}×${h}: the buttons follow the new size (${bs.min.toFixed(1)} px, ${bs.in ? 'inside' : 'outside'} the model)`);
  }
  await p.evaluate(() => document.activeElement.blur());
  ok(b5.n === 5 && (await bar()).n === 0, 'selected from the keyboard it shows them too, until the focus leaves');
  // without focus, the arrow keys move the steps and do not turn the model
  await p.evaluate(() => { DECK.go(0, 2, false); document.activeElement && document.activeElement.blur(); });
  await p.keyboard.press('ArrowRight');
  const s4 = await st();
  ok(s4.step === 3 && s4.yaw === 0, `without focus, → is the player's next step (step ${s4.step}, yaw ${s4.yaw})`);
  // print: SVG at the author's view, even after a drag; the same SVG as without the drag
  await p.evaluate(() => DECK.go(0, 3, false));
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const plain = await svgDom();
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 80, box.y, { steps: 4 }); await p.mouse.up();
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const pr = await st(), dragged = await svgDom();
  ok(pr.r === 'svg', 'print draws with SVG');
  ok(dragged === plain, 'print draws the author\'s view: the same SVG with and without a drag before it');
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  // a lost context: SVG at once, WebGL again when it comes back (a GPU only)
  if (s0.r === 'webgl') {
    const lost = await p.evaluate(async () => {
      const e = DECK.slides[0]._comps[0], gl = e.gl, x = gl && gl.getExtension('WEBGL_lose_context');
      if (!x) return null;
      x.loseContext(); await new Promise((r) => setTimeout(r, 100));
      const during = e.getAttribute('data-renderer');
      x.restoreContext(); await new Promise((r) => setTimeout(r, 300));
      return { during, after: e.getAttribute('data-renderer'), info: e.glInfo };
    });
    if (lost) ok(lost.during === 'svg' && lost.after === 'webgl' && lost.info.restored === 1, `a lost context draws SVG (${lost.during}) and WebGL again when restored (${lost.after})`);
  }
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await p.close();
  // video: SVG, no rotation, not focusable
  const v = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await v.goto(S.browser.captureUrl(S.browser.fileUrl(deck), 'video'));
  await v.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  await v.evaluate(() => DECK.seek(0, 3, Infinity));
  const vb = await v.evaluate(() => { const r = DECK.slides[0]._comps[0].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await v.mouse.move(vb.x, vb.y); await v.mouse.down(); await v.mouse.move(vb.x + 100, vb.y, { steps: 4 }); await v.mouse.up();
  const vs = await v.evaluate(() => { const e = DECK.slides[0]._comps[0]; return { r: e.getAttribute('data-renderer'), yaw: e.orb.yaw, tab: e.tabIndex, bar: e.querySelectorAll('.v3-turn').length }; });
  ok(vs.bar === 0, 'video: no buttons');
  ok(vs.r === 'svg' && vs.yaw === 0 && vs.tab === -1, `video: SVG (${vs.r}), no viewer rotation (${vs.yaw}), not focusable (${vs.tab})`);
  await v.close();
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-view3d: ok');
process.exit(fails ? 1 : 0);
