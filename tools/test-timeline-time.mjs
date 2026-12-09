// m-timeline 2.2.0: times of day ("HH:MM"), built with the pinned Studio, in a browser
//   1. a day's schedule: ticks are "H:MM", boxes and the spoken summary show "9:30", the summary starts with 1 日の流れ
//   2. today="10:40" draws the current-time line labelled 今 (Now in English)
//   3. mixing a time of day with dates skips the other kind and reports data; unit is ignored with attr
//   4. a date today with times of day is reported and not drawn; bad times ("25:00", "9:75") are not times
//   5. files without "HH:MM" draw as before (the demo's first slides are covered by test-components)
//   node tools/test-timeline-time.mjs [work folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studio } from './studio.mjs';

const S = await studio();
const work = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'test-timeline-time-')));
fs.mkdirSync(work, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const tl = (attrs, nodes) => `<m-timeline ${attrs}><script type="application/json">${JSON.stringify({ nodes })}</script></m-timeline>`;
let n = 0;
const slide = (body) => `<section class="slide noconcl"><h2>t${++n}</h2><div class="body">${body}</div></section>`;
const day = [
  { label: '受付', when: '9:00', end: '9:30', lane: 'A' },
  { label: '講義', when: '9:30', end: '10:30', lane: 'A' },
  { label: '演習', when: '10:45', end: '12:00', lane: 'A' },
  { label: '昼休み', when: '12:00', end: '13:00', lane: 'A' },
];
const build = (name, lang, slides) => {
  const src = path.join(work, name + '.html'), out = path.join(work, name + '.out.html');
  fs.writeFileSync(src, `<!DOCTYPE html><html lang="${lang}" data-theme="default"><head><meta charset="utf-8"><title>timeline ${name}</title></head><body><div id="stage">\n${slides.join('\n')}\n</div></body></html>`);
  S.build(src, out); return out;
};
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
  const look = (p, i) => p.evaluate((i) => {
    DECK.seek(i, DECK.slides[i]._max, Infinity);
    const e = DECK.slides[i]._comps[0];
    const texts = [...e.querySelectorAll('text')].filter((t) => +(t.closest('g[opacity]') || t).getAttribute('opacity') !== 0).map((t) => t.textContent);
    return { texts, aria: e.getAttribute('aria-label'), today: !!e.querySelector('g.today') };
  }, i);
  const reports = (p) => p.evaluate(() => [...DECK.componentReports, ...DECK.componentErrors.filter((x) => x.phase === "define")].map((x) => x.code + ' ' + x.msg));

  n = 0;
  const ja = build('ja', 'ja', [
    slide(tl('today="10:40" style="height:400px"', day)),
    slide(tl('style="height:400px"', [{ label: '朝', when: '8:00' }, { label: '昼', when: '12:30' }, { label: '夜', when: '19:15' }])),
    slide(tl('unit="day" style="height:400px"', [...day, { label: '日付', when: '2026-12-04', end: '2026-12-05', lane: 'A' }])),
    slide(tl('today="2026-12-04" style="height:400px"', day)),
    slide(tl('style="height:400px"', [{ label: 'x', when: '25:00' }, { label: 'y', when: '9:75' }, { label: 'z', when: '24:00' }, { label: 'w', when: '7:05' }])),
  ]);
  const { p, errs } = await open(ja);
  const s0 = await look(p, 0), s1 = await look(p, 1), s2 = await look(p, 2), s3 = await look(p, 3), s4 = await look(p, 4);
  const rep = await reports(p);
  const ticks = s0.texts.filter((t) => /^\d{1,2}:\d{2}$/.test(t));
  ok(ticks.length >= 3 && ticks.includes('10:00') && ticks.every((t) => /:(00|15|30|45)$/.test(t)), `schedule: ticks are "H:MM" (${ticks.join(' ')})`);
  ok(/^1 日の流れ：9:00〜9:30 受付/.test(s0.aria) && /10:45〜12:00 演習/.test(s0.aria) && /今：10:40$/.test(s0.aria), 'spoken summary: 1 日の流れ, "9:00〜9:30", 今：10:40 (' + s0.aria + ')');
  ok(s0.today && s0.texts.includes('今') && !s0.texts.includes('今日'), 'today="10:40": the current-time line labelled 今');
  ok(/8:00 朝、12:30 昼、19:15 夜/.test(s1.aria), 'events at times of day (' + s1.aria + ')');
  ok(rep.some((r) => /^data \[timeline\] when="2026-12-04".*is not a time of day/.test(r)), 'a date among times of day is skipped and reported (data)');
  ok(!/日付/.test(s2.aria), 'the skipped date is not drawn');
  ok(rep.some((r) => /^attr \[timeline\] unit="day" needs dates.*times of day/.test(r)), 'unit with times of day: ignored and reported (attr)');
  ok(rep.some((r) => /^attr \[timeline\] today="2026-12-04" is a date, but the nodes are times of day/.test(r)) && !s3.today, 'a date today with times of day: reported, no line');
  ok(rep.filter((r) => /is not a time \(number/.test(r)).length === 2 && /7:05 w、24:00 z/.test(s4.aria), '"25:00" and "9:75" are not times; "24:00" and "7:05" are (' + s4.aria + ')');
  ok(errs.length === 0, 'ja: no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await p.close();

  n = 0;
  const en = build('en', 'en', [slide(tl('today="9:45" style="height:400px"', day))]);
  const o = await open(en), e0 = await look(o.p, 0);
  ok(/^Schedule: 9:00 to 9:30/.test(e0.aria) && /Now: 9:45$/.test(e0.aria) && e0.texts.includes('Now'), 'en: Schedule, "9:00 to 9:30", Now (' + e0.aria + ')');
  ok(o.errs.length === 0, 'en: no page errors' + (o.errs.length ? ': ' + o.errs.join(' | ') : ''));
} finally { await b.close(); }
console.log(fails ? `\nFAIL: ${fails}` : '\ntest-timeline-time: ok');
process.exit(fails ? 1 : 0);
