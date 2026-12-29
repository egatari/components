// m-chat, m-chat-choice and chat-core: steps, places that never move, faces (drawn, layered, none), the learner's choice (spec
// §8.4 Viewer input), ctx.answer with the first choice, keys and touch, video, print, reports.
//   node tools/test-chat.mjs [work dir]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-chat-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const same = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} (${JSON.stringify(a)})`);
for (const n of ['chat', 'chat-choice']) S.build(path.join(ROOT, 'components', n, 'demo.html'), path.join(work, n + '.html'));
const b = await S.browser.launch();
const errs = [];
const open = async (n, query = '', opts = {}) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, ...opts });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(S.browser.fileUrl(path.join(work, n + '.html')) + query);
  await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
  await p.evaluate(() => {
    window.__ans = [];
    document.addEventListener('deck:answer', (e) => window.__ans.push([e.detail.id, e.detail.correct, e.detail.value]));
    window.__vis = (e) => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0;
    window.__cc = (i) => { const c = DECK.slides[i]._comps[0]; return { k: DECK.state().step, ask: __vis(c.askEl), mine: c.btns.filter((x) => x.mine && __vis(x.mine)).map((x) => x.i), on: c.btns.filter((x) => x.el.classList.contains('cc-on')).map((x) => x.i), seen: c.branches.map((x, j) => x.rows.some((r) => __vis(r.el)) ? j : -1).filter((j) => j >= 0), live: c.live.textContent, off: c.btns.every((x) => x.el.disabled) }; };
  });
  return p;
};
const go = (p, i, k) => p.evaluate(([a, c]) => { DECK.go(a, c, false); DECK.seek(a, c, Infinity); }, [i, k]);
const to = async (p, d) => { await p.evaluate((x) => { DECK[x](); }, d); await p.waitForTimeout(60); };
const cc = (p, i = 0) => p.evaluate((x) => __cc(x), i);
try {
  // ---- m-chat
  let p = await open('chat');
  const rows = (i) => p.evaluate((n) => { const c = DECK.slides[n]._comps[0], h = c.getBoundingClientRect(); return { steps: c.steps, list: c.rows.map((q) => { const r = q.r.el.getBoundingClientRect(); return { v: __vis(q.r.el), y: r.top, o: q.r.el.offsetTop, x: r.left, r: r.right, b: r.bottom, s: q.r.el.textContent }; }), top: h.top, bottom: h.bottom, font: Math.min(...[...c.querySelectorAll('.ch-say,.ch-name,.ch-note')].map((e) => parseFloat(getComputedStyle(e).fontSize))), faces: c.querySelectorAll('.ch-face svg').length }; }, i);
  await go(p, 0, 2); const two = await rows(0); await go(p, 0, 5); const all = await rows(0);
  ok(all.steps === 5 && two.list.filter((r) => r.v).length === 2 && all.list.every((r) => r.v), 'chat: one line per step');
  ok(all.list.every((r, i) => r.o === two.list[i].o), 'chat: lines keep their places as others appear');
  ok(all.list.every((r, i) => !i || r.y >= all.list[i - 1].b) && all.list.at(-1).b <= all.bottom + 1, 'chat: no line on another or below the element');
  ok(all.font >= 27 && all.faces === 4, `chat: text ${all.font} px or more, a drawn face per spoken line`);
  await p.evaluate(() => { const c = DECK.slides[0]._comps[0]; c.render(1, Infinity, { preview: true, mode: 'talk' }); });
  ok(await p.evaluate(() => DECK.slides[0]._comps[0].rows.slice(1).every((q) => { const o = +q.r.el.style.opacity; return o > 0 && o < 1; })), 'chat: preview shows later lines faintly');
  await go(p, 1, 1); const pair = await rows(1); ok(pair.steps === 2 && pair.list.filter((r) => r.v).length === 2 && pair.faces === 0, 'chat: per-step="2", no faces without look');

  // characters of the document (ctx.cast), layered pictures, unknown ids, long text: a ctx of our own
  const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const lab = await p.evaluate(async (px) => {
    const mount = (data, ctx, style) => {
      const e = document.createElement('m-chat'); e.innerHTML = '<script type="application/json">' + JSON.stringify(data) + '<\/script>';
      e.style.cssText = 'position:absolute;left:0;top:0;width:900px;' + (style || 'height:440px'); document.querySelector('.slide').appendChild(e);
      const reps = []; e.mount({ mode: 'talk', lang: 'ja', report: (c, m) => reps.push(c + ' ' + m), ...ctx }); e.render(9, Infinity, { mode: 'talk' });
      const r = { html: e.innerHTML, names: [...e.querySelectorAll('.ch-name')].map((x) => x.textContent), svg: e.querySelectorAll('.ch-face svg').length, img: [...e.querySelectorAll('.ch-face img')].map((x) => x.src.split('#')[1]), colour: [...e.querySelectorAll('.ch-row')].map((x) => x.style.getPropertyValue('--ch-colour')), reps, err: !!e.querySelector('.m-error'), rows: e.querySelectorAll('.ch-row').length };
      e.remove(); return r;
    };
    const L = (who, face) => ({ who, text: 'はい。', ...(face ? { face } : {}) });
    const im = (n) => px + '#' + n;
    const cast = { bob: { name: 'ボブ', colour: 'emph', look: { kind: 'face', style: 'drop' } }, eve: { name: 'イブ', colour: 'accent2', look: { kind: 'layers', size: [10, 10], layers: [
      { part: 'base', images: { default: im('base') } }, { part: 'eyes', images: { open: im('open'), closed: im('closed'), 'open@happy': im('openhappy') } }, { part: 'mouth', images: { closed: im('shut'), open: im('wide') } }] } } };
    return {
      cast: mount({ lines: [L('bob'), L('eve', 'happy'), L('eve', 'sad')] }, { cast }),
      over: mount({ people: { bob: { name: '店長', tone: 'term' } }, lines: [L('bob')] }, { cast }),
      none: mount({ people: { a: { name: '客', look: 'round' } }, lines: [L('a'), L('zoe')] }, {}),
      typo: mount({ people: { a: { name: '客', colour: 'accent2' }, b: { tone: 'red' }, c: { side: 'Right' }, d: { look: 'circle' }, e: '店員', f: { name: 3, foo: 1 } }, lines: ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => L(x)) }, {}),
      fine: mount({ people: { a: { name: '客', side: 'right', tone: 'series-2', look: 'drop' } }, lines: [L('a')] }, {}),
      tall: mount({ people: { a: {} }, lines: Array.from({ length: 12 }, () => L('a')) }, {}),
    };
  }, PX);
  same([lab.cast.names, lab.cast.svg, lab.cast.colour[0]], [['ボブ', 'イブ', 'イブ'], 1, 'var(--emph)'], 'cast: names, colours and faces of the document\'s characters');
  same(lab.cast.img, ['base', 'openhappy', 'shut', 'base', 'open', 'shut'], 'cast: pictures with eyes open and mouth closed, the expression\'s own where there is one');
  same([lab.over.names, lab.over.colour], [['店長'], ['var(--term)']], 'people comes before cast');
  ok(lab.none.names[1] === 'zoe' && !lab.none.err && lab.none.reps.length === 1 && /data .*"zoe"/.test(lab.none.reps[0]) && lab.none.svg === 1, 'unknown id: shown as the name, reported once, no error box; people work without cast');
  { const t = lab.typo.reps.join('\n'), want = [/people\.a\.colour is not a field; did you mean tone\?/, /people\.b\.tone "red" is not one of term/, /people\.c\.side "Right" is not one of left, right/, /people\.d\.look "circle" is not one of round/, /people\.e: write an object/, /people\.f\.name 3 is not text/, /people\.f\.foo is not a field; use name/];
    ok(want.every((w) => w.test(t)) && lab.typo.reps.length === want.length && lab.typo.reps.every((x) => x.startsWith('data ')), 'people: each wrong field or value reported once\n     ' + lab.typo.reps.join('\n     '));
    same([lab.typo.err, lab.typo.names, lab.typo.svg], [false, ['客', 'b', 'c', 'd', 'e', 'f'], 0], 'people: the conversation is still drawn, wrong values left out');
    same(lab.fine.reps, [], 'people: right fields and values are not reported'); }
  ok(lab.tall.rows === 12 && lab.tall.reps.some((r) => /^size .*px too tall/.test(r)), 'too many lines: reported, all still there');
  await p.close();

  // ---- m-chat-choice: choosing, comparing, going on and back, answers
  p = await open('chat-choice');
  const btn = (i, j) => p.locator('section').nth(i).locator('button.cc-btn').nth(j);
  await go(p, 0, 1); let r = await cc(p); ok(!r.ask && !r.seen.length && r.off, 'choice: before the question nothing of it shows');
  await to(p, 'next'); await go(p, 0, 2); r = await cc(p); ok(r.ask && !r.on.length && !r.mine.length && !r.off, 'choice: the question, nothing chosen yet');
  const box = await btn(0, 0).boundingBox(), z = await p.evaluate(() => document.querySelector('m-chat-choice').getBoundingClientRect().width / document.querySelector('m-chat-choice').offsetWidth);
  ok(box.height / z >= 44 && box.width / z >= 44, `choice: buttons ${Math.round(box.width / z)} × ${Math.round(box.height / z)} px`);
  await btn(0, 0).click(); r = await cc(p); same([r.k, r.on, r.mine, r.seen], [2, [0], [0], [0]], 'choice: a press shows what follows and marks the choice, the step stays');
  ok(/先に謝ってほしかったです.*置き去り/.test(r.live), 'choice: what follows is announced: ' + r.live);
  await btn(0, 1).click(); r = await cc(p); same([r.on, r.mine, r.seen], [[1], [0], [1]], 'choice: another press compares; the mark stays on the first');
  await to(p, 'next'); await p.waitForTimeout(100); r = await cc(p); same([r.k, r.on, r.mine, r.off, await p.evaluate(() => __ans)], [3, [1], [0], true, [['q', false, '保証書はお持ちですか。']]], 'summary: the example branch, and one answer with the first choice');
  await to(p, 'prev'); r = await cc(p); same([r.k, r.mine, r.on], [2, [0], [1]], 'back: the choice is kept');
  await to(p, 'next'); same(await p.evaluate(() => __ans.length), 2, 'arriving again reports again');
  await go(p, 1, 1); await go(p, 0, 2); r = await cc(p); same([r.mine, r.on, r.seen, r.live], [[], [], [], ''], 'from another slide: cleared');
  await to(p, 'next'); same([await p.evaluate(() => __ans.length), (await cc(p)).seen], [2, [1]], 'not chosen: no answer, the example branch still shown');
  await go(p, 0, 2); await btn(0, 1).click(); await to(p, 'next'); same((await p.evaluate(() => __ans)).at(-1), ['q', true, 'ご不便をおかけしました。'], 'the right choice first: correct');
  await go(p, 1, 2); await btn(1, 2).click(); await to(p, 'next'); same([(await p.evaluate(() => __ans)).at(-1), (await cc(p, 1)).seen], [['q', null, '私もやめたい。'], [0]], 'without answer: correct is null; the summary shows the example');
  const fix = await p.evaluate(() => { const c = DECK.slides[1]._comps[0], h = c.getBoundingClientRect(); return { steps: c.steps, d: [1, 2, 3].map((k) => c.duration(k) > 0), fit: c.branches.every((x) => x.el.getBoundingClientRect().bottom <= h.bottom + 1), q: c.constructor.questions, pv: c.constructor.preview }; });
  same(fix, { steps: 3, d: [true, true, true], fit: true, q: ['q'], pv: 'none' }, 'every branch fits; one question; nothing ahead under preview');
  // keys: Tab to a button, Enter and Space choose, → goes on
  await go(p, 0, 1); await go(p, 1, 2); await go(p, 0, 2); await btn(0, 1).focus(); await p.keyboard.press('Enter'); r = await cc(p); same([r.k, r.mine], [2, [1]], 'Enter chooses, the slide stays');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Space'); r = await cc(p); same([r.k, r.on, r.mine], [2, [0], [1]], 'Space on the other one compares');
  await p.evaluate(() => addEventListener('keydown', (e) => { window.__pd = e.defaultPrevented; }, { once: true, capture: false }));
  await p.locator('section').first().locator('button.cc-btn').first().dispatchEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
  ok(await p.evaluate(() => window.__pd === false), '→ on a button is left to the player (spec §8.4 Keys)');
  await go(p, 0, 2); await p.screenshot({ path: path.join(work, 'choice.png') });
  // print: the author's branch, no marks; afterwards the learner's choice is back
  await btn(0, 0).click(); await p.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); });
  r = await cc(p); const pr = [r.mine, r.on]; await go(p, 0, 3); const pe = (await cc(p)).seen; await p.evaluate(() => { window.dispatchEvent(new Event('afterprint')); });
  same([pr, pe], [[[], [1]], [1]], 'print (the player shows the last step): no mark, the example branch');
  await p.close();
  // touch
  p = await open('chat-choice', '', { hasTouch: true }); await go(p, 0, 2); await p.locator('section').first().locator('button.cc-btn').first().tap(); r = await cc(p); same([r.k, r.mine], [2, [0]], 'touch: a tap chooses, the slide stays'); await p.close();
  // video
  p = await open('chat-choice', '?mode=video'); await go(p, 0, 3);
  same(await p.evaluate(() => [document.querySelectorAll('m-chat-choice button').length, DECK.slides[0]._comps[0].branches.map((x) => __vis(x.rows[0].el))]), [0, [false, true]], 'video: no buttons, the example branch');
  await p.close();
  // reports: the longest branch, a wrong index
  p = await open('chat-choice');
  const reps = await p.evaluate(() => {
    const e = document.createElement('m-chat-choice'), T = (n) => Array.from({ length: n }, () => ({ who: 'b', text: 'とても長い台詞です。'.repeat(8) }));
    e.innerHTML = '<script type="application/json">' + JSON.stringify({ lines: [], people: { a: {}, b: {} }, ask: '？', who: 'a', choices: [{ text: 'あ', then: T(1) }, { text: 'い', then: T(3) }], example: 7 }) + '<\/script>';
    e.style.cssText = 'position:absolute;left:0;top:0;width:700px;height:300px'; document.querySelector('.slide').appendChild(e);
    const out = []; e.mount({ mode: 'talk', lang: 'ja', report: (c, m) => out.push(c + ' ' + m) }); e.render(2, Infinity, { mode: 'talk' }); return [out, e.steps];
  });
  ok(reps[0].some((x) => /size .*choice 1\) is \d+ px too tall/.test(x)) && reps[0].some((x) => /data .*example 7 is not a choice/.test(x)) && reps[1] === 2, 'reports: which branch is too tall, an index that is not a choice; lines may be empty ' + reps[0].join(' | '));
  // the sizes README.md promises: 380 px holds one line, 3–4 choices, one line after each and a remark, with or without faces
  const tall = await p.evaluate(() => {
    const cases = [];
    for (const [lang, choice, line] of [['ja', 'あ'.repeat(15), 'い'.repeat(25)], ['en', 'Could you tell me the price?', 'I bought these earphones here only yesterday, sir.']]) for (const n of [3, 4]) for (const look of [null, 'round']) {
      const e = document.createElement('m-chat-choice'), who = (name) => ({ name, ...(look ? { look } : {}) });
      e.innerHTML = '<script type="application/json">' + JSON.stringify({ lines: [{ who: 'b', text: line }], people: { a: who(lang === 'ja' ? '店員' : 'Staff'), b: who(lang === 'ja' ? 'お客さま' : 'Guest') }, ask: line, who: 'a', example: 0, choices: Array.from({ length: n }, () => ({ text: choice, then: [{ who: 'b', text: line }], note: line })) }) + '<\/script>';
      e.style.cssText = 'position:absolute;left:0;top:0;width:1184px;height:380px'; document.querySelector('.slide').appendChild(e);
      const out = []; e.mount({ mode: 'talk', lang, report: (c, m) => out.push(m) }); cases.push([lang, n, !!look, e.box.offsetHeight, out.length]); e.remove();
    }
    return cases;
  });
  ok(tall.length === 8 && tall.every((c) => c[3] <= 381 && !c[4]), 'the usual size fits 380 px: ' + JSON.stringify(tall));
  same(await p.evaluate(() => { const m = document.querySelector('m-chat-choice .cc-mine'); return [m.textContent, m.getAttribute('aria-label')]; }), ['あなた', 'あなたの選択'], 'the mark is one short word, read out in full');
  await p.close();
  // what people say is marked data-speech (Studio's check leaves its です・ます alone); names, notes and the question are not
  for (const [name, said, not] of [['chat', ['.ch-say'], ['.ch-name', '.ch-note']], ['chat-choice', ['.ch-say', '.cc-text', '.cc-live'], ['.ch-name', '.cc-ask', '.cc-note', '.cc-key', '.cc-mine']]]) {
    p = await open(name);
    const m = await p.evaluate(([y, n]) => { const all = (q) => [...document.querySelectorAll('m-chat ' + q + ',m-chat-choice ' + q)]; return [y.map((q) => all(q).length > 0 && all(q).every((e) => e.closest('[data-speech]') === e)), n.map((q) => all(q).length > 0 && all(q).every((e) => !e.closest('[data-speech]')))]; }, [said, not]);
    ok(m.flat().every(Boolean), `${name}: data-speech on ${said.join(' ')}, not on ${not.join(' ')} ${JSON.stringify(m)}`);
    await p.close();
  }
  ok(errs.length === 0, 'no page errors ' + errs.join());
} finally { await b.close(); }
console.log(fails ? `\n${fails} failed` : `\nall passed (${work})`);
process.exit(fails ? 1 : 0);
