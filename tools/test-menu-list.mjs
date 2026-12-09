// m-menu 2.1.0 (handoff #131): troubleshooting lists, built with the pinned Studio, in a browser
//   1. layout="list": one column, every card the full width; layout absent: the grid as before (columns from the count)
//   2. data-msg: framed inside the card, after the title, not monospace; the card stays a plain link to its slide
//   3. the spoken name: 「…」と出たとき：title in Japanese, When "…" appears: title in English; cards without data-msg as before
//   4. an unknown layout is reported (attr) and drawn as the grid
//   5. clicking a symptom card goes to its fix slide
//   node tools/test-menu-list.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio, ROOT } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-menu-list-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await S.browser.launch();
try {
  const open = async (file) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(S.browser.fileUrl(file));
    await p.waitForFunction(() => window.DECK && DECK.ready, null, { timeout: 15000 });
    return { p, errs };
  };
  const look = (p, sel) => p.evaluate((sel) => {
    const e = document.querySelector(sel), r0 = e.getBoundingClientRect();
    const cards = [...e.children].filter((x) => x.localName === 'a').map((a) => {
      const r = a.getBoundingClientRect(), m = a.querySelector('.mm-msg'), t = a.querySelector('.mm-title');
      return { x: Math.round(r.left), w: Math.round(r.width), href: a.getAttribute('href'), msg: m ? m.textContent : null,
        msgAfterTitle: m ? !!(t.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
        mono: m ? /mono/i.test(getComputedStyle(m).fontFamily) : null, border: m ? getComputedStyle(m).borderTopStyle : null };
    });
    return { cards, width: Math.round(r0.width), aria: e.getAttribute('aria-label'), list: e.classList.contains('mm-list') };
  }, sel);

  // ---- 1–3, 5. the demo (its troubleshooting slide has an author aria-label, so the name is checked on decks below)
  {
    const out = path.join(work, 'demo.out.html');
    S.build(path.join(ROOT, 'components', 'menu', 'demo.html'), out);
    const { p, errs } = await open(out);
    await p.evaluate(() => DECK.go(4, 0, false));
    const L = await look(p, '#s-trouble m-menu');
    await p.evaluate(() => DECK.go(0, 2, false));
    const G = await look(p, '#s-menu01 m-menu');
    ok(L.list && L.cards.length === 3 && new Set(L.cards.map((c) => c.x)).size === 1 && L.cards.every((c) => c.w >= L.width - 2), `list: one column, full-width cards (${L.cards.map((c) => c.x + '/' + c.w)} of ${L.width})`);
    ok(!G.list && new Set(G.cards.map((c) => c.x)).size === 2, `grid: 4 cards in 2 columns as before (${G.cards.map((c) => c.x)})`);
    const m = L.cards[0];
    ok(m.msg === 'カードを読み取れませんでした' && m.msgAfterTitle && !m.mono && m.border === 'solid', `data-msg: framed after the title, not monospace (${JSON.stringify(m)})`);
    ok(L.cards[2].msg === null && L.cards.every((c) => /^#s-fix0[123]$/.test(c.href)), 'cards stay plain links; a card without data-msg has no frame');
    await p.evaluate(() => DECK.go(4, 0, false));
    await p.click('#s-trouble m-menu a[href="#s-fix02"]');
    await p.waitForTimeout(300);
    const at = await p.evaluate(() => DECK.slides[DECK.state().slide - 1].id);   // the player's position (the URL fragment is a slide key or a number, by player)
    ok(at === 's-fix02', 'clicking a symptom card goes to its fix slide (' + at + ')');
    ok(errs.length === 0, 'demo: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }

  // ---- 3, 4. spoken names and an unknown layout
  const deck = (lang, body) => {
    const src = path.join(work, lang + '.html'), out = path.join(work, lang + '.out.html');
    fs.writeFileSync(src, `<!DOCTYPE html><html lang="${lang}" data-theme="default"><head><meta charset="utf-8"><title>menu ${lang}</title></head><body><div id="stage">
<section class="slide noconcl" id="s-a"><h2>a</h2><div class="body">${body}</div></section>
<section class="slide noconcl" id="s-b"><h2>b</h2><div class="body"><p>b</p></div></section>
<section class="slide noconcl" id="s-c"><h2>c</h2><div class="body"><p>c</p></div></section>
</div></body></html>`);
    S.build(src, out); return out;
  };
  {
    const { p, errs } = await open(deck('ja', '<m-menu layout="list"><a href="#s-b" data-msg="通信に失敗しました">送れない</a><a href="#s-c">ほかのとき</a></m-menu><m-menu layout="table"><a href="#s-b">x</a></m-menu>'));
    const r = await look(p, 'm-menu');
    ok(r.aria === 'スライドへのリンク 2 件：「通信に失敗しました」と出たとき：送れない、ほかのとき', 'ja: spoken name (' + r.aria + ')');
    const rep = await p.evaluate(() => [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ' ' + x.msg));
    const t = await look(p, 'm-menu[layout="table"]');
    ok(rep.some((x) => /^attr \[menu\] layout="table" is not grid or list; grid/.test(x)) && !t.list, 'an unknown layout: attr, drawn as the grid');
    ok(errs.length === 0, 'ja: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }
  {
    const { p, errs } = await open(deck('en', '<m-menu layout="list"><a href="#s-b" data-msg="Connection failed">Cannot send</a><a href="#s-c">Something else</a></m-menu>'));
    const r = await look(p, 'm-menu');
    ok(r.aria === '2 links: When "Connection failed" appears: Cannot send, Something else', 'en: spoken name (' + r.aria + ')');
    ok(errs.length === 0, 'en: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await p.close();
  }
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-menu-list: ok');
process.exit(fails ? 1 : 0);
