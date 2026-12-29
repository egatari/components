// Every test, in order (npm test). No network except the first fetch of the pinned Egatari Studio (tools/studio.mjs) and of
// the pinned egatari-spec commit whose files the tests compare with (tools/spec.json, tools/spec.mjs: schema/rendered-markup-1.json).
//   1. lint             layout and README frontmatter of each component (tools/lint.mjs)
//   2. catalog          CATALOG.md is up to date (tools/catalog.mjs --check); gallery.html likewise (tools/gallery.mjs --check)
//   3. scan-code        no eval-like code path in component code (tools/scan-code.mjs; Egatari spec §6)
//      rules          no network, theme colours and vocabulary only, fallbacks of --lit / --obj-* / --ramp-*, no motion on its own
//                     clock (tools/test-rules.mjs; spec §6.1, §8.4; handoff #167). In a browser, tools/test-rules-browser.mjs:
//                     layout at an unchanged size changes and writes nothing; var(--lit, …) falls back on a theme without --lit
//   4. expr-sync        the evaluator copied into m-sweep / m-curves equals tools/expr.js (tools/expr-sync.mjs --check)
//      variant-sync  the variant chooser copied into components equals tools/variant.js (tools/variant-sync.mjs --check)
//   5. release          the release tarball and manifest can be made and are deterministic (tools/release.mjs --check)
//   6. unit             the safe expression evaluator (tools/test-expr.mjs), m-codetree, m-kanbun / m-kobun / m-gendai parsing
//                       (tools/test-codetree.mjs, tools/test-kokugo.mjs, tools/test-flow.mjs, tools/test-data-part.mjs, tools/test-ramp.mjs; no browser)
//      (also tools/test-yanked.mjs: yanked.json becomes manifest.json's `yanked`; tools/test-gallery-pack.mjs: the gallery of a
//       release from its pack and manifest alone (gallery.mjs --pack): every demo slide, unique slide ids, refused if a file
//       is not the manifest's, marks against --previous, no git; tools/test-changed-without-bump.mjs: release.mjs --previous
//       lists same-version parts whose other files changed; tools/test-variant.mjs: the variant choice; tools/test-labels.mjs: subjects / audiences ids;
//       tools/test-stats.mjs: m-hist / m-boxplot mean, median, mode, classes and quartiles by jp / inc / exc;
//       tools/test-numberline.mjs: m-numberline tick positions and labels, fractions, two lines aligned at 0, range levels and shared part)
//       tools/test-hissan.mjs: m-hissan's written calculations reproduce plain arithmetic; places in columns, quotient over the right digits;
//       tools/test-keyboard.mjs: m-keyboard's black-key positions and widths, key names, sound events per step, range errors;
//       tools/test-score.mjs: m-score's frozen abcjs SVG read with allowed elements only, abcMap parsing, steps by note and by measure,
//         sound events (pitch, dur from beats and tempo, chords at one t, ties), elements per note, note names and their placement;
//       tools/test-kakijun.mjs: m-kakijun's embedded stroke data equals data/kana/kana.json and its font block is the Egatari Kana subset;
//       every one of the 166 characters shows ≥ 99 % of its glyph in the final state; small kana inside their quarter in both writings)
//   7. studio           fetch Egatari Studio at the pinned commit and overlay these components (tools/studio.mjs)
//      registry       the test-only parts registry (tools/registry-shim.js, spec §6.1): dependency order, forward references refused,
//                     two versions of base side by side, exact versions, a factory throw and its fallback, frozen values, lint of names;
//                     the library parts load through it in dependency order;
//                     a 2.0 element part driven by the pinned Studio's DECK through the shim's ctx bridge (tools/test-registry.mjs)
//      base           components/base gives the same output as the pinned Studio's DECK helpers and tools/variant.js, and its data check
//                     before mount the same records, placeholder and messages as DECK's (tools/test-base.mjs)
//      part-shape     components/shape ≡ the pinned Studio's DECK.shape on the components' shapes and altered data (tools/test-part-shape.mjs)
//      part-plot      components/plot ≡ the pinned Studio's DECK.Plot, but for its prefixed clip ids (tools/test-part-plot.mjs)
//      katex-produce  the stand-in producer of build-time tex (spec §6.2): KaTeX = the pinned Studio's, deterministic bytes, the
//                     renderers record once at the top of the data, <field>Html beside each declared field (tools/test-katex-produce.mjs)
//      markup-reader  components/markup-reader admits exactly egatari-spec's schema/rendered-markup-1.json (pinned in tools/spec.json),
//                     drops and reports the rest, reads KaTeX's html as katex.render drew it; KaTeX 0.19.1's documented corpus
//                     read with nothing dropped, else each gap listed for the spec (tools/test-markup-reader.mjs)
//      c2-identity    each migrated element part (2.0, e.g. m-bars, m-menu) draws byte-identical DOM to its v1.13.0 version on the
//                     v1.13.0 demo, through the registry shim: every step at 35 %, 70 % and its end, talk and preview views,
//                     and after a tour of every slide (tools/test-c2-identity.mjs; docs/c2-migration.md); parts with tex fields
//                     with their formulas rendered at build time on the 2.0 side (tools/katex-produce.mjs)
//      c2-noreports   every migrated part's demo.html and every identity fixture play without any ctx.report record, but for the
//                     reports a fixture lists as expected (tools/test-c2-noreports.mjs)
//      studio-check     Studio's own checker (kit/check.mjs) on each demo.html: no error; warnings other than R-narr-steps listed (tools/test-studio-check.mjs)
//   8. components       each demo.html: builds, no console errors, screenshots per step, determinism, text ≥ 24px, overlap, outside the slide (tools/test-components.mjs)
//      subset         the producer's subset step (spec §6.2) on m-kakijun: あさ keeps only those strokes, the licence notice survives,
//                     the recorded {keys, sha256} is reproduced from the trusted full copy, same DOM as the full part (tools/test-subset.mjs)
//      icons          the library part icons: the import agrees with the pinned Tabler, subset by name, svg() draws the data with
//                     currentColor strokes, an unknown name a placeholder and one message (tools/test-icons.mjs)
//                     cast-face: 3 styles × 7 expressions × eyes × mouth, the same DOM in any order, inside the head, no size/id/animation (tools/test-cast-face.mjs)
//      cards          m-cards: list roles and labels, text cut with … and reported, unknown icon and bad hilite reported, grid and
//                     Z-order arrows, numbers kept with their counters (tools/test-cards.mjs)
//      orbit          m-orbit: the person on Earth stays still between positions with the same angle and adds a full turn
//                     only on a step that passes new moon (tools/test-orbit.mjs)
//      molecule       m-molecule (prototype, handoff #117): bonds from distances, multiple bonds, reports, each molecule turning in
//                     place, the focus fading the others, SVG renderer seeking; the demo in a browser (tools/test-molecule.mjs)
//      view3d         the shared 3D base through m-molecule: drag and arrow keys turn the model without moving a step, entering the step
//                     returns to the author's view, print and video draw SVG, a lost context and its return (tools/test-view3d.mjs)
//      molecule-print m-molecule in print and PDF: the same atom symbols as the screen, shown under print media, text in the PDF
//                     (tools/test-molecule-print.mjs)
//      model3d        m-model3d: glb and STL readers, reports, the cutting plane, parts pulled apart, SVG renderer seeking; the demo in
//                     a browser (tools/test-model3d.mjs); model3d-demo: demo.html holds what tools/model3d-demo.mjs computes
//   9. kanbun-num      m-kanbun's two-digit reading-order numbers stay inside their box and off the character boxes; one-digit numbers unchanged (tools/test-kanbun-num.mjs)
//      kanbun-fit     m-kanbun fits its columns to the element's height and width (size down to 42, kana ≥ 24 px, no overlap) and warns when it cannot (tools/test-kanbun-fit.mjs)
//  10. kobun-reset     m-kobun's open conjugation card closes on ctx.reset (tools/test-kobun-reset.mjs)
//      step-reset     every part's demo: state changed by a click (or m-kobun's keys) is gone after entering the step again, three ways;
//                     m-kobun while playing, printing and in the presenter view (Studio's tools/test-step-reset.mjs, handoff #123)
//      predict        m-predict's viewer input: ±1, typed counts, input(), reset on step entry, video, print, live, keys (tools/test-predict.mjs)
//      numeric        m-numeric: parsing, tolerance, ctx.answer on arrival, keyboard, persistence, video, print, en, vertical slides (tools/test-numeric.mjs)
//      order          m-order: start orders, keyboard and pointer moves, ctx.answer on arrival, answer marks, video, print, en, vertical slides (tools/test-order.mjs)
//      construct      m-construct: meeting points, arcs, angles, reports, invariant measures, seeking, the demo in ja and en (tools/test-construct.mjs)
//      keyboard-preview m-keyboard's lecture preview: later keys faint at the theme's --preview-opacity, no dot (tools/test-keyboard-preview.mjs)
//      score-noclass  m-score reads no abcjs class: the demo with every abcjs-* class stripped has the same steps, events, names and DOM (tools/test-score-noclass.mjs)
//      timer          m-timer: duration = sec, the clock, ja/en strings and labels, ctx.extend buttons (fake), video, print (tools/test-timer.mjs)
//      keys           spec §8.4 Keys: m-numeric, m-order, m-predict, m-scroll, m-timer, m-kobun mark exactly the keys they act on and stop
//                     none; Space and Enter on a native button act once (tools/test-keys.mjs; CI also runs it in Firefox on Linux)
//      overlap        m-flow / m-quad keep their own text apart: edge text off other lines and texts, opposite edges apart, quadrant names off points (tools/test-overlap.mjs)
//      layout         m-timer / m-predict layout(ctx): nothing at the same size; a new size redraws in place and keeps viewer input (tools/test-layout.mjs)
//  11. codetree-dom    m-codetree's DOM and pixels do not depend on the order of render calls (tools/test-codetree-dom.mjs)
//      dom-order      every part's DOM at (k, end) is byte-identical straight and after seeking k+1, 0, k, in the talk and lecture views (tools/test-dom-order.mjs)
//      raster-history m-tree / m-venn / m-numberline: the pixels of a step do not depend on how often it was drawn before, nor on a click and ctx.reset (tools/test-raster-history.mjs)
//      cycle-rewrite  m-cycle: entering the same step again writes no attribute (a same-value write repaints; macOS edge pixels moved) (tools/test-cycle-rewrite.mjs)
//      syntax         m-syntax: reading the mark-up (roles, nested brackets, arrows, parts of speech, errors), steps, and in a browser the arrow ends,
//                     brackets beside their words across a wrapped line, console.warn for errors (tools/test-syntax.mjs)
//      heatmap        m-heatmap's colour scale, row normalisation, label thinning and steps (no browser); every cell's number
//                     ≥ 4.5:1 against its own cell in the three themes, numbers off above 12×12, the readable table (tools/test-heatmap.mjs)
//      timeline-gantt m-timeline's after arrows (ends, right angles, no band crossed), progress width, today line position, unit ticks (tools/test-timeline-gantt.mjs)
//  12. shape            wrong-shaped data and refused expressions: inline placeholder and DECK.componentErrors, no exception (tools/test-shape.mjs)
//  13. default-variant the default (first) variant of every component with variants is pixel-identical to the last release (tools/test-default-variant.mjs)
//      same-paint      m-flow, m-tree, m-fishbone, m-quad paint the same pixels as the last release in every theme and a dark one (tools/test-same-paint.mjs)
//      zero-size       parts hardened for a 0-px element (m-particles and the parts clamped in 2.9.0) mount at 0 wide and 0 × 0: no hang, page error or negative SVG size (tools/test-zero-size.mjs)
//      timeline-time  m-timeline times of day ("HH:MM"): ticks, 今 / Now line, summary; dates mixed in and unit reported (tools/test-timeline-time.mjs)
//      fieldmap       m-fieldmap: one pair per step, numbers on both images without overlap, lines outside the images, strip text, reports (tools/test-fieldmap.mjs)
//      menu-list      m-menu layout="list" and data-msg (troubleshooting): one column, framed message, spoken names, click to the fix slide (tools/test-menu-list.mjs)
//      focus          m-focus: whole then each view, continuous move, overview beside the picture, names and marks, reports (tools/test-focus.mjs)
//      callout-touch  m-callout gestures (tap, long press, swipe) and the phone frame: timing, rest, arrow inside, spoken names, reports (tools/test-callout-touch.mjs)
//      kpi-fit         m-kpi keeps the number and unit inside the card: one shrunk size for all cards, an outlier's unit below, rows aligned (tools/test-kpi-fit.mjs)
//      tex-width       a TeX label in m-tree and m-fishbone stays inside its box, also with wide symbols (tools/test-tex-width.mjs)
//      terms           the public docs use Studio's glossary: Studio's lint-terms --prose at tools/studio.json termsCommit, with tools/terms-allow.components.json (tools/test-terms.mjs)
//      preview        answers under preview: with ctx.preview a part draws its later steps at --preview-opacity, or declares static preview = "none"
//                     and draws exactly the same; lecture-view screenshots (tools/test-preview.mjs)
//  14. duration        every step is complete when its declared length ends (tools/test-duration.mjs)
//  15. contrast        every component text ≥ 4.5:1 in the default, kokugo and business themes (tools/test-contrast.mjs)
//  16. classes         choropleth classes evenly spaced in lightness (adjacent ΔL ≥ 0.08), lightest outlined, boundaries drawn (tools/test-classes.mjs)
//      map-small      m-map-japan at 300 / 240 px high and 420 px wide, and m-bars at 0 px: no console error, sizes ≥ 0, inside, text ≥ 24 px, territory names or a warning (tools/test-map-small.mjs)
//      map-territory  m-map-japan's territory rule at 9 heights × 5 widths × 2 layouts × 2 label settings, islands="all", author points on
//                     territory islands: 北方領土・竹島・尖閣諸島 always drawn, 沖ノ鳥島・南鳥島 drawn and named when shown, readable layer = drawn; no label or leader on an inset frame or caption (tools/test-map-territory.mjs)
//      map-world      m-map-world: names = tools/map/atlas-names.csv; 北方領土 in Japan, 竹島・尖閣諸島・沖ノ鳥島・南鳥島 as dots of Japan,
//                     帰属未定地 white and never coloured with its 4 dashed lines, at 6 heights × 5 widths; Taiwan coloured with China
//                     as a country and by its own value; small sizes; the seam warning (tools/test-map-world.mjs)
//      map-data        m-map-japan's generated map block matches the sha256 recorded by tools/map/build-japan.mjs (no network)
//      map-data-world  the same for m-map-world (tools/map/build-world.mjs)
//   node tools/test-all.mjs [--only name,name]
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ROOT } from './studio.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'egatari-components-test-'));
const TESTS = [
  ['lint', ['tools/lint.mjs']],
  ['catalog', ['tools/catalog.mjs', '--check']],
  ['gallery', ['tools/gallery.mjs', '--check']],
  ['scan-code', ['tools/scan-code.mjs']],
  ['test-rules', ['tools/test-rules.mjs']],
  ['expr-sync', ['tools/expr-sync.mjs', '--check']],
  ['variant-sync', ['tools/variant-sync.mjs', '--check']],
  ['map-data', ['tools/map/build-japan.mjs', '--check']],
  ['map-data-world', ['tools/map/build-world.mjs', '--check']],
  ['release', ['tools/release.mjs', '--check']],
  ['published', ['tools/published.mjs']],
  ['test-expr', ['tools/test-expr.mjs']],
  ['test-yanked', ['tools/test-yanked.mjs']],
  ['test-gallery-pack', ['tools/test-gallery-pack.mjs']],
  ['test-changed-without-bump', ['tools/test-changed-without-bump.mjs']],
  ['test-variant', ['tools/test-variant.mjs']],
  ['test-labels', ['tools/test-labels.mjs']],
  ['test-stats', ['tools/test-stats.mjs']],
  ['test-numberline', ['tools/test-numberline.mjs']],
  ['test-hissan', ['tools/test-hissan.mjs']],
  ['test-keyboard', ['tools/test-keyboard.mjs']],
  ['test-score', ['tools/test-score.mjs']],
  ['test-codetree', ['tools/test-codetree.mjs']],
  ['test-flow', ['tools/test-flow.mjs']],
  ['test-data-part', ['tools/test-data-part.mjs']],
  ['test-ramp', ['tools/test-ramp.mjs']],
  ['test-kokugo', ['tools/test-kokugo.mjs']],
  ['studio', ['tools/studio.mjs']],
  ['test-registry', ['tools/test-registry.mjs', path.join(tmp, 'registry')]],
  ['test-base', ['tools/test-base.mjs', path.join(tmp, 'base')]],
  ['test-part-shape', ['tools/test-part-shape.mjs']],
  ['test-part-plot', ['tools/test-part-plot.mjs', path.join(tmp, 'part-plot')]],
  ['test-katex-produce', ['tools/test-katex-produce.mjs']],
  ['test-markup-reader', ['tools/test-markup-reader.mjs', path.join(tmp, 'markup-reader')]],
  ['test-c2-identity', ['tools/test-c2-identity.mjs', path.join(tmp, 'c2-identity')]],
  ['test-c2-noreports', ['tools/test-c2-noreports.mjs', path.join(tmp, 'c2-noreports')]],
  ['test-studio-check', ['tools/test-studio-check.mjs']],
  ['test-components', ['tools/test-components.mjs', '--shots', path.join(tmp, 'shots')]],
  ['test-kakijun', ['tools/test-kakijun.mjs', path.join(tmp, 'kakijun')]],
  ['test-subset', ['tools/test-subset.mjs', path.join(tmp, 'subset')]],
  ['test-icons', ['tools/test-icons.mjs', path.join(tmp, 'icons')]],
  ['test-cast-face', ['tools/test-cast-face.mjs', path.join(tmp, 'cast-face')]],
  ['test-cards', ['tools/test-cards.mjs', path.join(tmp, 'cards')]],
  ['test-particles', ['tools/test-particles.mjs', path.join(tmp, 'particles')]],
  ['test-sampling', ['tools/test-sampling.mjs', path.join(tmp, 'sampling')]],
  ['test-code', ['tools/test-code.mjs', path.join(tmp, 'code')]],
  ['test-ci', ['tools/test-ci.mjs', path.join(tmp, 'ci')]],
  ['test-folds', ['tools/test-folds.mjs', path.join(tmp, 'folds')]],
  ['test-balance', ['tools/test-balance.mjs', path.join(tmp, 'balance')]],
  ['test-network', ['tools/test-network.mjs', path.join(tmp, 'network')]],
  ['test-nnet', ['tools/test-nnet.mjs', path.join(tmp, 'nnet')]],
  ['test-ctable', ['tools/test-ctable.mjs', path.join(tmp, 'ctable')]],
  ['test-trace', ['tools/test-trace.mjs', path.join(tmp, 'trace')]],
  ['test-vector', ['tools/test-vector.mjs', path.join(tmp, 'vector')]],
  ['test-classify2d', ['tools/test-classify2d.mjs', path.join(tmp, 'classify2d')]],
  ['test-contour-core', ['tools/test-contour-core.mjs']],
  ['test-contour', ['tools/test-contour.mjs', path.join(tmp, 'contour')]],
  ['test-mapping', ['tools/test-mapping.mjs', path.join(tmp, 'mapping')]],
  ['test-orbit', ['tools/test-orbit.mjs', path.join(tmp, 'orbit')]],
  ['test-molecule', ['tools/test-molecule.mjs', path.join(tmp, 'molecule')]],
  ['test-view3d', ['tools/test-view3d.mjs', path.join(tmp, 'view3d')]],
  ['test-molecule-print', ['tools/test-molecule-print.mjs', path.join(tmp, 'molecule-print')]],
  ['model3d-demo', ['tools/model3d-demo.mjs', '--check']],
  ['test-model3d', ['tools/test-model3d.mjs', path.join(tmp, 'model3d')]],
  ['test-kanbun-num', ['tools/test-kanbun-num.mjs', path.join(tmp, 'kanbun-num')]],
  ['test-kanbun-fit', ['tools/test-kanbun-fit.mjs', path.join(tmp, 'kanbun-fit')]],
  ['test-kobun-reset', ['tools/test-kobun-reset.mjs', path.join(tmp, 'kobun-reset')]],
  ['test-step-reset', ['tools/test-step-reset.mjs', path.join(tmp, 'step-reset')]],
  ['test-predict', ['tools/test-predict.mjs', path.join(tmp, 'predict')]],
  ['test-numeric', ['tools/test-numeric.mjs', path.join(tmp, 'numeric')]],
  ['test-order', ['tools/test-order.mjs', path.join(tmp, 'order')]],
  ['test-construct', ['tools/test-construct.mjs', path.join(tmp, 'construct')]],
  ['test-timer', ['tools/test-timer.mjs', path.join(tmp, 'timer')]],
  ['test-keys', ['tools/test-keys.mjs', path.join(tmp, 'keys')]],
  ['test-curves-range', ['tools/test-curves-range.mjs', path.join(tmp, 'curves-range')]],
  ['test-equal', ['tools/test-equal.mjs', path.join(tmp, 'equal')]],
  ['test-chat', ['tools/test-chat.mjs', path.join(tmp, 'chat')]],
  ['test-bars-axes', ['tools/test-bars-axes.mjs', path.join(tmp, 'bars-axes')]],
  ['test-range-default', ['tools/test-range-default.mjs', path.join(tmp, 'range-default')]],
  ['test-geometry', ['tools/test-geometry.mjs', path.join(tmp, 'geometry')]],
  ['test-layout', ['tools/test-layout.mjs', path.join(tmp, 'layout')]],
  ['test-rules-browser', ['tools/test-rules-browser.mjs', path.join(tmp, 'rules-browser')]],
  ['test-overlap', ['tools/test-overlap.mjs', path.join(tmp, 'overlap')]],
  ['test-score-noclass', ['tools/test-score-noclass.mjs', path.join(tmp, 'score-noclass')]],
  ['test-keyboard-preview', ['tools/test-keyboard-preview.mjs', path.join(tmp, 'keyboard-preview')]],
  ['test-codetree-dom', ['tools/test-codetree-dom.mjs', path.join(tmp, 'codetree-dom')]],
  ['test-dom-order', ['tools/test-dom-order.mjs', path.join(tmp, 'dom-order')]],
  ['test-raster-history', ['tools/test-raster-history.mjs', path.join(tmp, 'raster-history')]],
  ['test-cycle-rewrite', ['tools/test-cycle-rewrite.mjs', path.join(tmp, 'cycle-rewrite')]],
  ['test-syntax', ['tools/test-syntax.mjs', path.join(tmp, 'syntax')]],
  ['test-timeline-gantt', ['tools/test-timeline-gantt.mjs', path.join(tmp, 'timeline-gantt')]],
  ['test-heatmap', ['tools/test-heatmap.mjs', path.join(tmp, 'heatmap')]],
  ['test-shape', ['tools/test-shape.mjs', path.join(tmp, 'shape')]],
  ['test-default-variant', ['tools/test-default-variant.mjs', path.join(tmp, 'default-variant')]],
  ['test-same-paint', ['tools/test-same-paint.mjs', path.join(tmp, 'same-paint')]],
  ['test-zero-size', ['tools/test-zero-size.mjs']],
  ['test-timeline-time', ['tools/test-timeline-time.mjs', path.join(tmp, 'timeline-time')]],
  ['test-fieldmap', ['tools/test-fieldmap.mjs', path.join(tmp, 'fieldmap')]],
  ['test-menu-list', ['tools/test-menu-list.mjs', path.join(tmp, 'menu-list')]],
  ['test-focus', ['tools/test-focus.mjs', path.join(tmp, 'focus')]],
  ['test-callout-touch', ['tools/test-callout-touch.mjs', path.join(tmp, 'callout-touch')]],
  ['test-kpi-fit', ['tools/test-kpi-fit.mjs']],
  ['test-tex-width', ['tools/test-tex-width.mjs']],
  ['test-terms', ['tools/test-terms.mjs']],
  ['test-preview', ['tools/test-preview.mjs', path.join(tmp, 'preview')]],
  ['test-duration', ['tools/test-duration.mjs']],
  ['test-contrast', ['tools/test-contrast.mjs']],
  ['test-classes', ['tools/test-classes.mjs']],
  ['test-map-small', ['tools/test-map-small.mjs', path.join(tmp, 'map-small')]],
  ['test-map-territory', ['tools/test-map-territory.mjs', path.join(tmp, 'map-territory')]],
  ['test-map-world', ['tools/test-map-world.mjs', path.join(tmp, 'map-world')]],
];
const oi = process.argv.indexOf('--only');
const only = oi >= 0 ? new Set(process.argv[oi + 1].split(',')) : null;
const failed = [];
const out = (s) => { const b = Buffer.from(s); for (let o = 0; o < b.length;) { try { o += fs.writeSync(1, b, o); } catch (e) { if (e.code !== 'EAGAIN') throw e; } } };
for (const [name, args] of TESTS) {
  if (only && !only.has(name)) continue;
  const t0 = Date.now();
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const ok = r.status === 0;
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  // written synchronously: the loop never yields, so an asynchronous pipe write (stdout on Linux and macOS) would wait until the
  // end and be cut off by process.exit (CI logs ended mid-line, without the failures)
  out(`${ok ? 'ok  ' : 'FAIL'} ${name} (${secs}s)\n`);
  if (!ok || process.env.CI) out((r.stdout || '') + (r.stderr || ''));
  if (!ok) failed.push(name);
}
out(failed.length ? `\nFAIL: ${failed.join(', ')}\nscreenshots: ${tmp}\n` : `\nOK (screenshots: ${tmp})\n`);
process.exit(failed.length ? 1 : 0);
