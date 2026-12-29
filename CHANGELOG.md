# Changelog

Versions follow [README.md § Releases and versions](README.md#releases-and-versions). Tags are never moved.

## Unreleased

### Later (candidates, not in this release)

- `m-compare` `by="row"`; an "outside every set" region for `m-venn`; planned-vs-actual bars for `m-timeline`
- `m-fieldmap`: a short leader line from a number that was moved up or down to its box (with two or three boxes on one row a number can sit beside another row)

## 2.29.0 - 2026-12-30

3D models from files, conversations, climate graphs and population pyramids, and no part that can only be used by dragging.

### Added

- **`m-model3d` 2.0.0 (tier extra)**: 3D models from glTF (`.glb`) and STL files. Each step turns the model to the author's view, pulls its parts apart, cuts it with a plane or makes one part stand out; learners turn it by dragging, with buttons or with the arrow keys. WebGL on `view3d`, SVG for print, video and devices without a GPU (up to 4,000 triangles). Textures, animation and compressed files are not read.
- **`equal` for `m-curves` 2.5.0 and `m-scatter` 2.2.0**: one unit is the same length on both axes, so a calibration or ROC curve, or predicted against actual values, is drawn as a square (as `m-contour` does). Off by default; without it the drawings do not change.
- **`m-chat` 2.0.0 and `m-chat-choice` 2.0.0**: a conversation in speech balloons, and one in which the learner chooses what to say next, sees how the talk goes on and compares the other choices. Names, colours and faces come from the slide or from the document's characters (`cast`). Both use the new library part `chat-core` 1.0.0.
- **Climate graphs and population pyramids in `m-bars` 2.2.0**: `line` draws a line in another unit over the bars, with its own axis on the left; `mirror="true"` draws two series back to back with the first group at the bottom. Charts that use neither do not change.

### Changed

- **No part needs dragging any more (WCAG 2.5.7)**: `m-order` 2.1.0 moves a card with two presses (the card, then the card in the place it should go to); `m-molecule` 2.1.0 shows buttons that turn the model after a tap on it (`view3d` 1.1.0, also for `m-model3d`). Dragging and the keys work as before; the drawings do not change.

### Documentation

- READMEs of `m-chat-choice`, `m-numeric`, `m-order`, `m-predict` and `m-timer`: an internal remark is gone from the heading of the notes for authors.

### For Studio

- New: `m-model3d` 2.0.0 (tier extra), `m-chat` 2.0.0, `m-chat-choice` 2.0.0 and the library part `chat-core` 1.0.0. `m-molecule` 2.1.0 and `m-model3d` 2.0.0 require `view3d` 1.1.0.
- The conversation parts mark what people say with `data-speech` (docs/conventions.md §6.1). Studio's quality check needs its exception for that mark, or it reports です・ます in the balloons.
- Pack-visible bytes (`node tools/pack-bytes.mjs --base v2.28.1`): m-bars +1277, m-curves +490, m-scatter +348, m-order +84, m-molecule +48, every other part that was there +0; new: m-model3d 3,392, m-chat-choice 2,517, m-chat 1,885. The free-plan line for `m-bars` needs a shorter form (`FREE_EDITS`). Eval B before the tag.

## 2.28.1 - 2026-12-19

A display name for `m-molecule` in the manifest. No part's code changes.

### For Studio

- `m-molecule` 2.0.0 gets a display name in the manifest, 分子の模型 / Molecule model (README frontmatter `display:`), so Studio no longer needs its own label for it. Its code (`index.js`) keeps the same hash (changed without a version bump). Pack-visible bytes (`node tools/pack-bytes.mjs --base v2.28.0`): every part +0.

## 2.28.0 - 2026-12-17

A new part and its 3D base (#117), checks for the part rules that no test covered (#167), and the READMEs that explain the numbers (#174).

### Added

- **`m-molecule` 2.0.0 (handoff #117, tier extra)**: ball-and-stick models of molecules from atom coordinates (bonds found from distances, or given; double and triple bonds), turned between the author's views step by step, with a focus that fades the other molecules, a note per view and a key of the atom colours. Element colours are object colours (`--obj-*`, spec §8.4) with an outline in `--fg`, so white and black spheres show on any theme. The learner can turn the model (drag, or the arrow keys while it has focus; entering a step returns to the author's view). WebGL on a GPU, SVG without one, in print and in video. `tools/test-molecule.mjs`, `tools/test-view3d.mjs` and `tools/test-molecule-print.mjs` test it; print and PDF show the same atom symbols as the screen.
- **`view3d` 1.0.0**: the shared 3D base, a library part (one WebGL context per page, a lost context, no GPU, print, the learner's drag and arrow keys).

### Documentation

- README (en/ja) explains the three kinds of number (the 2.x release, each part's `version`, the 1.x releases Studio keeps), tells element parts (in CATALOG.md, with a demo) from library parts (`kind: library`), links the gallery and Studio, and says who the repository is for. Stale values are gone: the Studio pin is read from `tools/studio.json` instead of being copied, the update example uses `vX.Y.Z`, and the contract links point to `#3-parts-web-components`. SECURITY.md says "file" for "lesson", as the spec does; the Japanese README and CONTRIBUTING use the glossary's ビルド and say ファイル for 授業.

### Tests

- `tools/test-rules.mjs` (handoff #167): the part rules of spec §6.1 and §8.4 read from each part's code: no network loads, theme colours only (literal colours at their use sites), the §8.4 vocabulary or a `var()` with a fallback, fallbacks for `--lit`, `--obj-*` and `--ramp-N`, and no motion of its own (Web Animations, CSS animations and transitions, SVG SMIL, real-time clocks). Each exception is listed with its reason; 57 probes check the checker first.
- `tools/test-rules-browser.mjs` (handoff #167): on every element part's demo, `layout` called twice at an unchanged size leaves the part as it was and writes nothing (spec §8.4 Layout), and `var(--lit, …)` falls back to its own real colour on a theme without `--lit`.

### For Studio

- New: `m-molecule` 2.0.0 (tier extra) and the library part `view3d` 1.0.0. Pack-visible bytes (`node tools/pack-bytes.mjs --base v2.27.2`): m-molecule 3,840 (new), every other part +0.

## 2.27.2 - 2026-12-11

A README trim asked for when Egatari Studio imported 2.27.1. No part's code changes.

### Fixed

- **Studio's free plan with the Japanese `tools` set no longer drops a part.** The wording of 2.27.0 (#160) made the Japanese pack 109 bytes too long for the 45 KB limit (46,080 bytes), so Studio's `test-new-deck` dropped `m-fishbone`. Four `tools` READMEs lose text said twice, without changing a term: `m-checklist` drops the bullet that repeated its summary and its caution (the marks are slide content and nothing is stored), `m-fieldmap` the example that repeated its summary and `labels`, `m-callout` the uses in its summary that its first line already gives, and `m-order`'s summary says "the learner moves the cards" once.

### For Studio

- `m-callout` 2.2.1, `m-checklist` 2.0.2, `m-fieldmap` 2.0.2 and `m-order` 2.0.1 keep their code (`index.js`, the same hash); only their READMEs change (changed without a version bump). Pack-visible bytes (`node tools/pack-bytes.mjs --base v2.27.1`): m-checklist −176, m-fieldmap −60, m-callout −42, m-order −24 (−302 in all), every other part +0.

## 2.27.1 - 2026-12-10

A README fix found when Egatari Studio imported 2.27.0. No part's code changes.

### Fixed

- **`m-flow`'s README named an old skill where Studio's AI pack keeps it.** 2.27.0 (#160) shortened "（motion-slides スキル §6「図を組み立てる」）" to "（motion-slides スキル §6）", which Studio's `make-llm-guide.mjs` no longer drops (it drops the form with 「…」), so Studio's `test-selfcontained` failed on the import. The line is gone. `tools/lint.mjs` now applies the same drop to every part's README and fails on a skill named in what is left.

### For Studio

- `m-flow` 2.2.1 keeps its code (`index.js`, the same hash); only its README changes (changed without a version bump). Pack-visible bytes (`node tools/pack-bytes.mjs --base v2.27.0`): m-flow −34, every other part +0.

## 2.27.0 - 2026-12-10

One patch bump for every 2.0 part before GA: shape and base as Studio v0.6.26 (#163), keys as spec §8.4 (#162), READMEs in Studio's words (#160), ids with the part's own version (#177). Evaluated by standards.

### Changed

- **Keys follow spec §8.4 (handoff #162): a part marks the keys it acts on and stops none.** `m-numeric` 2.0.1, `m-order` 2.0.1, `m-predict` 2.3.1, `m-scroll` 2.0.1, `m-timer` 2.0.8 and `m-kobun` 2.0.5 call `preventDefault()` on exactly the keys their scripts act on and no longer call `stopPropagation()` on any key, so a key a part leaves alone (→ to go on) reaches the player. The fields of `m-numeric` and `m-predict` now mark Enter and Esc (they leave the field); `m-order` marks only Space, Enter and, while a card is held, ↑ ↓ Esc (before, every key but Tab). Space and Enter on a native button act once, in Chromium and in Firefox: `tools/test-keys.mjs` (CI also runs it in Firefox on Linux).
- **READMEs in the words of Studio v0.6.26's glossary (handoff #160).** About 120 places in the part READMEs, `README.ja.md` and `CONTRIBUTING.ja.md`: 組み立て → ビルド, 試験 → テスト, 実行系 → ランタイム, 写し → コピー or スクリーンショット, 約束事 → 規約, 字体 → フォント, and 札 → カード or ラベル (the glossary does not use 札 in any sense); 手元 and 下の帯 are reworded. `tools/test-terms.mjs` now runs Studio's checker at v0.6.26 (`termsCommit` = `aec1c4b`); four ordinary uses are on the allow list (試験 as an exam or a trial introduction, the default name 「縦に送る図」).
- **shape 1.0.1 and base 1.3.1 (handoff #163): data problems read as the player's.** `shape` is copied again from Egatari Studio v0.6.26 (`kit/shape.js@aec1c4b`); the only change is `brief`, which now writes every field's type (`{groups:[{label?:str,value?:num},…]}`; 1.0.0: the names only). `base` 1.3.1 requires it, so the short shape in a data problem (`problem.shape`) is the same as in Studio's check. plot 1.1.4, code-core 1.0.2, markup-reader 1.0.4 and every element part require them (patch versions); nothing draws differently. `tools/test-part-shape.mjs` and `tools/test-base.mjs` again compare every field with the pinned Studio's `DECK.shape`, `brief` included (known difference 1 of #157 is gone).
- **Ids name the part's own version (spec §6.1 Identifiers, handoff #177).** 16 element parts wrote clip-path ids or a style element's id with an older version in them (`m-callout`, `m-classify2d`, `m-contour`, `m-curves`, `m-heatmap`, `m-kakijun`, `m-kobun`, `m-menu`, `m-numeric`, `m-order`, `m-predict`, `m-scroll`, `m-syntax`, `m-timer`, `m-vector`, `m-venn`); they now use the version of this release, as `plot` does. `m-order`'s help text id (`aria-describedby`) had no prefix at all (`od-help-<n>`) and is now `order-2-0-1-help-<n>`. `tools/lint.mjs` checks every `<name>-X-Y-Z-` prefix in a part against its version, and that an id set from a string (`.id = "…"`, `setAttribute("id", "…")`) starts with that prefix. No drawing changes.

### For Studio

- The AI instruction packs change (README wording, #160): `node tools/pack-bytes.mjs --base v2.26.1` gives m-order +54, m-fieldmap +48, m-focus +30, m-contrast +24, m-menu +24, m-bars +6, m-fishbone +6, m-collect +3, m-flow −27, every other part +0. Eval B before the tag.
- Every 2.0 part has a new patch version (shape 1.0.1 → base 1.3.1, #163). Where the player asks for a library part by version, `"base@1.3.0"` becomes `"base@1.3.1"`, `"shape@1.0.0"` becomes `"shape@1.0.1"`.

## 2.26.1 - 2026-12-07

A follow-up to the standards evaluation of `cast-face` (handoff #148).

### Changed

- **`cast-face` 1.0.1**: its `styles`, `expressions` and `eyes` lists are frozen too (the standards eval of #148); the faces draw as in 1.0.0.

### For Studio

- The AI instruction packs do not change (`node tools/pack-bytes.mjs --base v2.26.0`: every part +0).
- `egatariParts.get` matches the version exactly: change `"cast-face@1.0.0"` to `"cast-face@1.0.1"` where the player asks for the face.

## 2.26.0 - 2026-12-06

This release adds the drawn faces of the `cast` extension as a library part (handoff #148) and keeps `m-hist` bars on whole pixels (handoff #146).

### Added

- **`cast-face` 1.0.0 (handoff #148)**: a library part with the drawn faces of the `cast` extension (§2.1): 3 head styles (round, square, drop) × 7 expressions (neutral, happy, sad, angry, surprised, fear, relaxed), eyes open / half / closed and mouth closed / open, in the character's colour. Players (in place of Studio's temporary face) and `m-chat` draw the same faces; blinking and the mouth's timing stay with the caller. `tools/test-cast-face.mjs` tests it and writes a sheet of every face.

### Changed

- **`m-hist` 2.0.8 (handoff #146)**: the bars sit on whole pixels, so a step draws the same whether it is opened directly or after other steps (Studio's call-order check failed now and then on slow macOS CI). `tools/probe-hist-order.mjs` replays that check on the parts-showcase histogram.

### For Studio

- The AI instruction packs do not change (`node tools/pack-bytes.mjs --base v2.25.1`: every part +0). `cast-face` is a library part: players and parts load it with `egatariParts.get("cast-face@1.0.0")`; it is not in the packs.

## 2.25.1 - 2026-12-05

Fixes to the two parts added in 2.25.0, found while building the e-Tax guide.

### Changed

- **`m-fieldmap` 2.0.1**: the numbers sit outside the images, at their boxes' height, instead of on the box corners, where they hid the figures in the fields. Numbers that would touch are spread apart vertically.
- **`m-focus` 2.0.1**: while the overview is hidden (step 0), the picture is centred instead of leaving the right column empty.
- `m-fieldmap`, `m-focus` and `m-callout`: README.en.md is shorter (the English free pack with the tools set).

### For Studio

- The English free pack with the tools set leaves out the guides of 6 standard parts (v2.25.0: 9). The other sets (math 10, stats 5, science 3) are as in 2.25.0; their size comes from those sets, not from these parts.
- `m-callout` stays 2.2.0: only its README.en.md changed (listed under changed without a version bump).

## 2.25.0 - 2026-12-04

This release adds two parts for procedure guides and extends three for manuals (handoff #131): field mapping (`m-fieldmap`), close-ups of a picture (`m-focus`), times of day in `m-timeline`, troubleshooting lists in `m-menu`, and touch gestures and a phone frame in `m-callout`. `m-ci` lines no longer shimmer (handoff #139).

### Added

- **`m-fieldmap` 2.0.0 (handoff #131)**: field mapping for procedure guides. Two child images (the document to copy from, then the screen to type into) side by side or stacked (`layout` row / col); each pair is a numbered box on both images joined by a line, one pair per step, with the latest pair's text in a strip below. Lines run only outside the images (between them, or left of both), so they hide nothing on the screen; numbers sit on a free corner of their box. Reports a missing image or alt, an image over 1 MiB, boxes outside their image (clamped), images drawn very small and text too wide. Purpose process; audiences working adults and the general public. `tools/test-fieldmap.mjs` tests it.
- **`m-focus` 2.0.0 (handoff #131)**: close-ups of a screenshot or a large figure. Step 0 shows the whole picture; each step moves to one place (`box`) in `dur` seconds, with its name in a strip below and an optional `mark` framing a key spot. While zoomed, an overview of the whole with the current place framed sits beside the picture, never over it. This is the zoom that left the format on 10/25 as a component effect. Reports places with too few pixels for the element (blurred), boxes outside the picture, a missing image or alt and names too wide. `tools/test-focus.mjs` tests it.

### Changed

- **`m-timeline` 2.2.0**: times of day. `when` and `end` may be `"HH:MM"` (`"9:30"`, up to `"24:00"`) for a day's schedule or a timetable: the axis is ticked every 5 minutes to 6 hours (the finest step whose "9:00" labels do not overlap), and `today="10:40"` draws the current-time line (今 / Now). Times of day are not mixed with dates or numbers: nodes of the other kind than the first are skipped and reported (`data`). Files without `"HH:MM"` draw as before. The demo gains a training day (fictional) with two lanes.
- **`m-menu` 2.1.0 (handoff #131)**: troubleshooting lists. `layout="list"` puts one wide card per row; `data-msg` frames the message as it appears on screen inside the card, and the spoken name reads it as 「…」と出たとき：title. Symptom cards link to fix slides as before (§9.1A), and the runtime's back returns to the list. Purposes are now contents and process. Menus without `layout` and cards without `data-msg` draw as before.
- **`m-callout` 2.2.0 (handoff #131)**: touch gestures and a phone frame for phone procedures. A callout's `gesture` (tap, double-tap, long-press, swipe-left/right/up/down) draws a moving mark at its circle (spreading rings, a filling ring, a dot along an arrow) that rests in earlier steps and print; `device="phone"` frames the image as a phone and centres it. Callouts without `gesture` and images without `device` draw as before.
- **`m-ci` 2.0.3 (handoff #139)**: each interval sits on a whole pixel row (lines move by at most half a pixel). Before, a line's edge row was anti-aliased, and on macOS without a GPU its shade depended on the steps shown before: the determinism test failed there 5 times in 6 (462 px, DOM identical).
- CI: on macOS the screenshots of a failed run are uploaded again (`TMPDIR` in the runner's temp; the `/var/folders` glob had failed with `EACCES` and uploaded nothing).

### For Studio

- The English free pack for lessons and training (`--category teaching`: the core four and `m-predict` described) stays within 31,000 paste units: 30,951 before fitting (v2.24.0: 30,988). To make room for the troubleshooting line, `m-menu`'s README.en.md is shorter: `per-step` and the card height moved into `llm: omit` (both are in the prop table or the example).
- The English free pack with the tools set leaves out the guides of 9 standard parts (v2.24.0: 2), because `m-fieldmap`, `m-focus` and `m-callout`'s gestures add to the tools set. The other sets are as in 2.24.0 or smaller.

## 2.24.0 - 2026-12-02

This release adds two question parts and school-mathematics constructions, lets the flow chart lay itself out (handoffs #101, #103, #106, for Studio v0.7.0), and keeps the KPI cards' numbers inside their cards (handoff #137).

### Added

- **`m-numeric` 2.0.0**: a question answered with a number. The viewer types a number (full-width digits, minus signs, decimals, digit separators and the declared `unit` are read; other text is no answer, with a hint); the answer step shows the right answer (± `tolerance`), a right/wrong mark beside the viewer's number and the note, and reports the answer once on arrival, `ctx.answer("q", correct, number)` (spec §8.4; `static questions = ["q"]`). Specialized (tools); purpose predict.
- **`m-order` 2.0.0**: an ordering question. `items` are written in the right order and start in `start` or rotated by one (no randomness); the viewer drags the cards or moves them from the keyboard (Space, ↑ ↓, Esc; moves announced). The answer step moves the cards into the right order, ✓ on the cards the viewer had in place, and reports once on arrival, `ctx.answer("q", correct, "2,0,1,3")` (the `items` indices in the viewer's order). Specialized (tools); purposes predict, process.
- Both answer on the viewer's device with the answer in the file: their READMEs say they are for checking understanding, not for exams. `tools/test-numeric.mjs` and `tools/test-order.mjs` test them.
- **`m-construct` 2.0.0**: constructions and figures for school mathematics. `mode="steps"` draws a compass-and-straightedge construction one op per step (points, segments, lines, rays, circles, compass arcs, angle marks and values, equal ticks, polygons), with the meeting points computed by the part (`meet`) and a numbered notes panel; `mode="invariant"` moves one point (on a circle by degrees, or by coordinates) while a measure is computed as it moves (an inscribed angle, the sum of a triangle's angles) and lists the value at each position. Reports arcs that do not meet with the radius they need, unknown names with the near one, and overlapping text. Specialized (mathematics); purposes process, model. `tools/test-construct.mjs` tests it.

### Changed

- **`m-flow` 2.2.0 (handoff #103)**: with no `x`, `y`, `w`, `h` on any node, the part lays the flow chart out itself: ranks by the longest path along the edges in the direction of the new attribute `orient` (`right`, default, or `down`), barycentre order within a rank, box sizes from the text, the room shared out evenly with at least 40 px between boxes. Edges that go back in rank are drawn as loops without `loop`, and edges that skip ranks and would cross a box run outside the boxes (reported, naming the edge, when neither side is free). If the boxes do not fit, the text is not shrunk and `layout` is reported. Diagrams with coordinates on every node draw exactly as in 2.1.2 (`tools/test-same-paint.mjs`); a mix of nodes with and without coordinates is reported (`data`) and not drawn. The README's first example and the data-shape example have no coordinates, so that AI authors stop choosing them; coordinates stay for fine placement. The demo has a slide without coordinates.
- **`m-kpi` 2.0.7 (handoff #137)**: the number and unit stay inside the card. When they are wider than the card, every card's number shrinks to one size (not below 40 px), so numbers in a row stay the same size; a card that alone would need less keeps its unit on the line below. The starting value (`from`) is measured too, so counting does not overflow midway. In one row, the numbers sit at one height when any card has a delta or a note (a card with neither now sits a little higher than before). Numbers that fitted keep their size. `tools/test-kpi-fit.mjs` tests it.

### For Studio

- `m-flow`'s data shape no longer requires `x`, `y`, `w`, `h`; Studio's checker sees the part's own `data` report for a mix. The new attribute is `orient`.
- The free-plan AI pack carries m-flow's README: pack-visible bytes grow by 245 in Japanese (`node tools/pack-bytes.mjs --base v2.23.0 flow`: README +183, prop docs +58, shape +4) and by 119 in English (README.en.md outside `llm: omit`, frontmatter included).
- Tests: `tools/test-step-reset.mjs` runs Studio's step-reset checks on every part's demo with the pinned Studio (state changed by a click is gone after entering the step again; m-kobun's card while playing, when printing and in the presenter view). Studio may keep a few representative parts in its own run (handoff #123).
- Tests: `tools/test-components.mjs` judges determinism as Studio does (the pinned Studio's `kit/render-compare.mjs` and `stableCapture`): with the part's DOM byte-identical (shadow DOM and attributes included), only edge anti-aliasing within `NOISE_BOUNDS` is allowed; the old 40-pixel allowance and the second try are gone (handoff #123).
- Tests: `tools/scan-code.mjs` refuses a part whose code (`components/<name>/index.js`) contains `<\/script`, `<\!--` (ASCII case-insensitive) or a carriage return: the producer escapes `</script` and `<!--` to these when it writes each part into its own script element, so such a part could not be read back (egatari-spec 8f4e357, §6.1 Placement). No part has them today.

## 2.23.0 - 2026-11-27

This release changes one writing guide: when to use the prediction part (handoff #109, for Studio v0.6.21). No part's code changes.

### Changed

- `m-predict` README: use it only when the audience really raises hands or makes a guess, not for a question asked in passing or a slide that only shows the answer (handoff #109, for Studio v0.6.21). A student's seminar slides used it with no show of hands; Studio now writes its full guide only for lessons and training (handoff #108).

## 2.22.0 - 2026-11-23

This release fixes the writing guides of five parts that evals and the gap audit found misleading (handoff #92, for Studio v0.6.20), and makes the flow chart say when its boxes overlap.

### Changed

- **`m-flow` 2.1.2**: reports `layout` when two boxes overlap, naming them. Cheaper models that place boxes by hand let a long box run into its neighbour; Studio's quality check now names the pair. The drawing does not change; no flow in the demos, Studio's examples or the sample decks has overlapping boxes. The README says to keep boxes about 40 px apart.
- `m-bars` README: what an error bar's interval is goes in the heading or a line under the chart (slides have no footnotes).
- `m-code` README: the `lang` line says which languages are coloured (python, r, shell, js; others stay plain).
- `m-kobun` README: two sentences a slide at most (three, set vertically, ran into the conclusion column in an eval), and auxiliary verbs always with all four fields, with examples (`けり[助動・けり・過去・終止]`); evals wrote `[助動・過去・終止]` without the base form.
- `m-callout` README: the screenshot is a `figs/` image of the working folder or a `data:` URL, as the editor inserts images (handoff #85); without the screenshot in hand, write a figure frame and the steps instead and place the circles once it is in.

### For Studio

- `m-flow` 2.1.2's new `layout` report shows in the quality check for decks whose boxes overlap; Studio's checker reports a part's report as an error (compData), so an author or AI is told to move the boxes.
- READMEs carried by the free-plan AI pack grow by 126 bytes in Japanese (m-bars +45, m-flow +81) and 20 bytes in English (m-flow; m-bars' English README does not change). The standards side measures the English free pack against the 31,000 paste limit in its evals.

## 2.21.0 - 2026-11-22

This release lets the prediction part declare its question, so that players count it when the file is opened (spec §8.4 `questions`, after WD 2026-11-22).

### Changed

- **`m-predict` 2.3.0 (handoff #84)**: declares `static questions = ["q"]`, the one id it passes to `ctx.answer` (egatari-spec 638f99a). Players count declared questions when the file is opened (spec §9.2), so `completion.checks` and the SCORM score also hold back a viewer who passed the answer step without a guess. The drawing and the answers do not change.
- `tools/lint.mjs` checks `static questions` (one line of JSON, distinct id strings, `viewerInput` present) and that every id written as `answer("…"` is declared; `tools/release.mjs` writes it to `manifest.json` as `components.<name>.questions`. `docs/conventions.md` says so.

### For Studio

- The manifest gains `components.predict.questions: ["q"]`; players read the class (spec §8.4), so the manifest entry is for catalogues and tools. Studio's player counts declared questions from v0.6.19 (handoff #84).
- The AI instruction pack does not change (`node tools/pack-bytes.mjs --base v2.20.0`: +0). The standards side runs evals on this candidate before the tag.

## 2.20.0 - 2026-11-22

This release lets the prediction part tell the player the viewer's answer, for completion and SCORM scores (spec WD 2026-11-22), and puts text ticks on the curve plot's x axis.

### Changed

- **`m-predict` 2.2.0 (handoff #84)**: reports the viewer's guess to the player through `ctx.answer("q", correct, label)` when the answer step is reached with a guess (spec §8.4 in the WD candidate of 2026-11-22), which players use for `completion.checks` and the SCORM score. A player without `ctx.answer` gets nothing; the drawing does not change. `tools/test-predict.mjs` checks both.
- **`m-curves` 2.4.0 (handoff #87)**: `xt` may hold text ticks: strings stand at x = 1, 2, … (months, quarters, fiscal years), `[x, "text"]` pairs at x. Numeric `xt` draws as before. The README says so in one line (the free-plan pack carries this README: +105 bytes).

### For Studio

- `m-predict` 2.2.0 calls `ctx.answer` (spec §8.4, WD 2026-11-22) only when the player passes it; players without it see no change. Studio's player and SCORM export use it from v0.6.19 (handoff #84).
- The AI instruction pack grows only by `m-curves`' text-tick line: +105 bytes in its README, which the free plan carries (`node tools/pack-bytes.mjs --base v2.19.0`). The standards side runs evals on this candidate before the tag.

## 2.19.0 - 2026-11-22

This release adds a contrast figure for positioning a study when the novelty is an answer or a view, and dashed boxes in the tree for a premise a study drops.

### Added

- **`m-contrast` 2.0.0 (handoff #71)**: a contrast figure for positioning a study when the novelty is an answer or a view rather than a place in a table. `kind: "answers"` (default) sets each question's earlier answer (or a dashed 不明 / Unknown with what is known nearby, cited) against this work's answer and its basis, framed in `--emph`; steps go questions → earlier answers → this work, or a row per step (`order="row"`). `kind: "assumptions"` sets near studies' assumptions, as chips with what each yields, against this work's row: what it keeps, what it drops (written 外した / dropped and struck through) and what it adds (written 加えた / added, in `--emph`), then what it newly yields. `selfLabel` and `heads` rename this work and the column heads. Specialized (univ); purposes compare and position.

### Changed

- `m-matrix` README: `steps` names each step's number and says the notes step (3) comes only with a `{"none"}` cell, so a narration does not count a step a table without notes lacks (handoff #82: 8 of 14 first replies in an eval wrote a step [3] for such a table).
- `m-matrix` README: when the novelty is an answer or a view, it points to `m-contrast`, and to `m-tree` with `dash` for premise by premise (the part's code does not change).
- **`m-tree` 2.2.0 (handoff #71)**: a node with `dash: true` is a dashed, unfilled box (a premise a study drops, something not yet there). The README shows a contrast of premises for positioning a study (question, positions, premises, what each can say). Trees without it draw as before.
- `tools/lint.mjs`: the check that README.en.md carries no more pack-visible text than README.md now cuts the Japanese 見せ方（`variant`） bullet to its names as Studio does before it compares, so it stops where Studio's `npm run gen` would (the first 2.19.0 candidate stopped there on `m-tree`). The English READMEs of `m-tree` and `m-scatter` say their variants by name only, as the Japanese pack does.
- `tools/test-same-paint.mjs` compares only the demo slides the baseline release had: slides appended since show what the baseline part cannot draw (here m-tree's `dash`).

### For Studio

- One new part, so the AI instruction pack grows: `m-contrast` 2331 bytes (README, frontmatter, props, shape; within the 2.5 KB the standards side set), `m-tree` +452 (the `dash` bullet and the premise contrast), `m-matrix` +55 (the pointer); `node tools/pack-bytes.mjs --base v2.18.0`. The standards side runs evals (pack size, replay, B free and paid) on this candidate before the tag.
- The replay corpus gets `m-contrast`'s demo after the tag (handoff #79).

## 2.18.0 - 2026-11-21

This release widens the comparison matrix for the ways fields position a study, and moves the subject keywords into the manifest.

### Changed

- **`m-matrix` 2.1.0 (handoff #71)**: for the ways fields position a study. In `cross`, this work's cell can carry its finding in one sentence (`{"self": "…"}`), and `design` adds rows under the table, at the same width, setting earlier work's design of the data or identification against this work's and what it made possible (this work's row framed, at this work's step). In `attributes`, a column can name where the requirement comes from (`{"name", "source"}`, muted over the name), and `marks` explains the symbols under the table (● ×, and — for "not stated"), on one line when short. The sentence, design cells and sources wrap to their column, after a particle or 、, balanced. The README says which table to use by where the novelty lies (the problem's description: cross or attributes; an answer's value or a point of view: not this table). Data from 2.0 draws as before.
- **Subjects carry keywords (handoff #69)**: each subject in `subjects.json` has `keywords: {ja, en}`, the words in a request that suggest it in Studio's new-deck flow (a word, or `{w, not}` for a word that does not count inside the words in `not`). They are the table Studio kept in its own code (`SUBJECT_WORDS`), moved to the manifest's `subjects` list so Studio reads them from the release. lint checks the form (docs/conventions §4.3). No part changes.
- `m-matrix` demo and README say 時系列予測 (an established term) instead of 系列予測; the part's code does not change.
- CI: the job timeout is 130 minutes (macOS took 88 minutes and then went over 90 with every test passing).

### For Studio

- `m-matrix` 2.1.0 changes what the AI instruction pack carries: +1245 bytes (README, frontmatter, shape; `node tools/pack-bytes.mjs --base v2.17.0`). No other part changes. The standards side runs eval B (free and paid packs) on this candidate before the tag.
- `subjects.json` carries `keywords` for each subject; Studio can read them from the release instead of its own table.

## 2.17.0 - 2026-11-20

This release adds two parts: a comparison matrix for positioning a study, and a frame that scrolls a tall figure by step.

### Added

- **`m-matrix` 2.0.0 (handoff #64)**: a table that positions a study among others. `kind: "cross"` (default) crosses two axes (2 to 4 values each); a cell lists the studies there, this work's cell is written out (本研究 / This work) and framed, an empty cell is — with a note under the table, and a third axis is a mark after a name (`marks`). Steps go axes → studies → this work → notes, or `order="whole"`. `kind: "attributes"` is studies × elements with short text (✓ △ × too), whole, by column or by row, with this work's row framed last. The readable table writes headers as "axis: value". Text shrinks to 24 px to fit, then reports size. Cells are `data-part` boxes for Studio's geometry check. Specialized (univ); purposes compare and position; audiences university and working adults.
- **`m-scroll` 2.0.0 (handoff #66)**: a tall figure (inline SVG, HTML) in a frame of fixed height; at step k the frame scrolls to the child marked `data-scroll-step="k"`. Inside the frame the wheel, touch, ↑ ↓ and PageUp / PageDown scroll it; ← → and Space stay the player's. A place scrolled by hand stays until the next step (viewer input); video and print show the author's place; reduced motion jumps. A student of the lab made it as an embedded part; it is taken in with `origin: kind student, from research`. Specialized (tools); interactive.

### Changed

- `tools/test-components.mjs`: text inside a frame that cuts on purpose (`data-clip`) and wholly outside it is not shown, so it is not checked for size, overlap or leaving the slide.

### For Studio

- Two new parts, so the AI instruction pack grows by their READMEs (English paid standard pack 49.9 → 51.3 KB; every pack within its cap). The standards side ran evals A and B on this candidate: no regression. No other part changes.
- `m-scroll` takes no data; its `static shape` is `{schema: null, example}` (as `m-sweep`). Every element part now declares `static shape` (lint), which Studio's AI pack reads.

## 2.16.0 - 2026-11-20

This release marks the drawings of fourteen more parts for Studio's geometry check, now that Studio 0.6.16 ships it, fixes two places it found, and labels the parts by subject, audience and origin.

### Changed

- **Fourteen more parts mark what they draw for Studio's geometry check (R-geometry, spec §8.4, handoff #45)**: `m-callout` 2.1.0, `m-collect` 2.1.0, `m-kakijun` 2.1.0, `m-map-japan` 2.3.0, `m-map-world` 2.3.0, `m-market` 2.1.0, `m-numberline` 2.1.0, `m-pie` 2.1.0, `m-scatter` 2.1.0, `m-seq` 2.2.0, `m-tape` 2.1.0, `m-vector` 2.1.0, `m-venn` 2.1.0, and `m-codetree` 2.1.0 put `data-part` on their boxes, marks, edges and labels (circle boxes, leaders from a mark, labels outside their box). Their drawing does not change, except `m-codetree` below. `tools/test-geometry.mjs` now runs the check from the Studio v0.6.16 tag (`geometryCommit` in tools/studio.json), at every step for shapes that must stay in a frame and strokes cut at the SVG edge; the 24 demos with marks show no geo* warning.
- **`m-codetree` 2.1.0: the bits no longer collide in a dense summary.** When levels stand closer than a 24 px digit (a 12-bit code), it writes only the bit that was taken, on its branch with a halo; the check had found 25 overlaps in the demo.
- **Labels for subjects and audiences (handoff #43)**: `subjects.json` and `audiences.json` list them, a part's README may name them (`subjects:`, `audiences:`; none = fits every one), and the manifest carries them beside `purposes`. 37 of the 55 element parts have them. CATALOG shows them. docs/conventions §4.3.
- **Where a part came from (`origin:`, docs/conventions §4.4)**: an optional README field with `kind` (maintainer, colleague, student, contributor, library) and optional `from` and `ref`; no personal names. Seven parts have it. It is not in the manifest or the AI instruction pack.
- **Wording (handoff #36)**: READMEs, CONTRIBUTING, the proposal template, CATALOG and docs say "Egatari file" (ファイル) instead of lesson (教材) where it is not teaching material, and 対話型の生成 AI / AI chatbot instead of chat AI. A group of specialized parts is a セット (set), not 束. Japanese text puts a space between full-width and half-width words (生成 AI, 北緯 50 度, 第 1 四分位数; the icon search words in `icons/ja.json` too).

### Fixed

- **`m-folds` 2.1.2**: a group's name stands in the middle of its frame (it stood about 5 px above it; Studio's text-box check found it), and a cell's corner radius is never negative in an element narrower than about 250 px (`tools/test-shape.mjs` draws it 20 px wide).

### For Studio

- Drawing changes: `m-codetree` (dense summary) and `m-folds` (group name position). The other part updates only add `data-part` marks. Many READMEs changed without a version change (manifest `changedWithoutBump`), so the AI instruction pack changes; standards runs eval B before the tag.

## 2.15.0 - 2026-11-18

This release marks the boxes, edges and labels of six more parts for Studio's geometry check, and reports values outside a range that was not written in `m-sweep` and `m-seq` as `m-curves` does.

### Changed

- **Parts that draw boxes and lines mark them for Studio's geometry check (R-geometry, handoff #45)**: `m-cards` 2.1.0, `m-cycle` 2.1.0, `m-mapping` 2.1.0, `m-network` 2.2.0, `m-timeline` 2.1.0 and `m-nnet` 2.1.0 put `data-part` on their boxes, edges and labels (as `m-flow`, `m-tree`, `m-quad` and `m-fishbone` already do), so the check can find labels that overlap, a line over a label, an edge through another box or a label outside its box. The drawing does not change. `tools/test-geometry.mjs` runs the check (from the Studio commit `geometryCommit` in tools/studio.json, v0.6.14) on every demo with marks; none shows a geo* warning.
- **Values outside a range that was not written are reported the same way in every axis part** (as `m-curves` 2.3.1): `m-sweep` 2.2.0 (`yr`, default `[0, 10]`, once per value) and `m-seq` 2.1.0 (`yr`, default `[0, 1]`, for `dens`; `xr`, default the ends of `xs`, for marks) report them with `ctx.report("range", …)`, a warning in Studio, with the values' range and the fix. A written range that cuts the drawing is taken as intended. The other axis parts take their default range from the data, so nothing falls outside. The drawing does not change; `tools/test-range-default.mjs`.

### For Studio

- No drawing changes. The AI instruction pack is the same as 2.14.1. The geometry check (R-geometry) now also measures `m-cards`, `m-cycle`, `m-mapping`, `m-network`, `m-timeline` and `m-nnet`.

## 2.14.1 - 2026-11-18

This release fixes how `m-curves` 2.3.0 reported a line outside the default range: Studio showed it as an error instead of a warning.

### Fixed

- **`m-curves` 2.3.1: the default-range report is a warning in Studio.** 2.3.0 reported a line outside the default `xr` or `yr` with the kind `data`, which Studio treats as data it cannot draw (an error), so a lesson that relied on the default range failed on import. It now uses `range`, which Studio shows as a warning with the fix (the owner's decision was a warning). The message and the drawing do not change.

### For Studio

- Only `m-curves` changes (2.3.0 → 2.3.1, `index.js` only). The AI instruction pack is the same as 2.14.0.

## 2.14.0 - 2026-11-17

This release makes sub- and superscripts read as such in every part (base 1.3.0), reports lines that leave the default range in `m-curves`, and adds the main fast-forward to RELEASING.md.

### Changed

- **base 1.3.0: sub- and superscripts that read as such.** `mtext` draws `_x` and `^x` at 0.7 of the text and at least 17 px, as Studio's `DECK.mtext` does (1.1.0–1.2.0: 3/4 and at least 24 px, so at 24 px a subscript was as large as the letter). Every part that draws `_` or `^` text changes there. The 24 px floor for figure text excludes these (docs/conventions.md §2.3). plot 1.1.3, code-core 1.0.1, markup-reader 1.0.3 and every element part require it (patch versions; m-curves is already 2.3.0).
- **`m-curves` 2.3.0: a report when a line leaves the default range.** When `xr` or `yr` is not written (the default `[0, 1]`) and a series goes outside it, the part reports it once per series and axis, with the values' range and the fix, so Studio's check can warn. A written range that cuts a line is taken as intended. The drawing does not change.
- **`m-hist` README:** a dot plot of integer values stacks on the values themselves only without `bins` (with `bins` the dots stack at the class mid-points).

### Releasing

- After a release made on a branch, `main` is fast-forwarded to the tag; the maintainer's OK to tag and release includes this. Tagging moves the gallery's baseline, so later branches regenerate `gallery.html`.

### For Studio

- Import with `node tools/components2-update.mjs v2.14.0 --default`. Studio's `DECK.mtext` already draws sub/superscripts at 17 px; no change is needed there.

## 2.13.0 - 2026-11-15

This release adds:
- vectors and 2 × 2 matrices for university mathematics (set `univ`);
- classification pictures from scikit-learn and contour plots with gradient descent (set `ml`), on a new library part `contour-core`;
- per-sample cross-validation splits in `m-folds`;
- `tools/sk2ega.py`, which writes these parts' JSON from scikit-learn.

### Added

- **`m-vector` 2.0.0 (new, specialized, set univ):** plane vectors and 2 × 2 matrices, step by step, with a formula panel beside the plane.
  - Ops: sum (tip to tail, then the resultant), difference, scalar multiple, projection (the perpendicular, then the shadow), dot product (with the component formula).
  - `matrix`: the grid, the unit square and the vectors move from I to M; the determinant and eigenvector spans. Complex eigenvalues report `data`.
  - `basis`: the new basis grid and each vector's coordinates in it.
  - The part computes; values written in the data are checked.
- **`m-classify2d` 2.0.0 (new, specialized, set ml):** 2-D classification drawn from scikit-learn's output, with no model maths in the part.
  - Regions from `predict` over a meshgrid, with the staircase boundary (or the smooth contour when a field is given).
  - Probability and decision-function contours with level labels; support-vector rings.
  - Voronoi cells computed from seed points (1-NN).
  - Decision-tree splits one per step inside their parent cells, then the leaves; node ids shared with m-tree.
  - k-means assignment and update steps; the centroids' Voronoi cells follow the moving centroids. Assignments and means are checked.
- **`m-contour` 2.0.0 (new, specialized, set ml):** contours of f(x, y) level by level, gradient arrows with optional tangents, and a descent path one iterate per step, with f per iterate beside the plot. `f` is an arithmetic formula (expr; never run as code) or a script's `grid`; `monotone` reports a rise.
- **`contour-core` 1.0.0 (new library part):** marching squares, joined polylines and label points.
- **`tools/sk2ega.py`:** one subcommand per scikit-learn module (`linear_model`, `svm`, `neighbors`, `tree`, `ensemble`, `cluster`, `model_selection`).
  - `--fit` builds the estimator from its name and literal keyword arguments only, and fits on the CSV. This is the documented way.
  - `--model` loads a pickle, with a warning that loading a pickle runs code.
  - `tree --tree-out` also writes m-tree data with the same node ids.

### Changed

- **`m-folds` 2.1.0: per-sample splits.** With `splits` (and `samples`), each sample is a cell and each row one split from a scikit-learn splitter: KFold, StratifiedKFold (クラスの比率を保つ KFold), GroupKFold, TimeSeriesSplit, ShuffleSplit or a holdout.
  - Class colours and names, group runs, the time at both ends; unused samples in a dashed outline.
  - Checks per splitter: each sample tested once (KFold types), groups kept together, training before the test (time series), stratified class counts, one holdout split.
  - The k mode draws exactly as 2.0.1. The new docs are under `llm: omit` (no pack growth).
- **One class colour order in m-classify2d and m-folds:** `--series-1`, `--series-3`, `--fg`, `--series-4`. `--series-2` (the marker colour `--emph` in the default theme) is not used, and the default theme's `--series-3` = `--accent2` and `--series-4` = `--muted` no longer give two classes one colour.
- **Subscripts that read as subscripts:** m-vector's labels (the default basis names *b*₁, *b*₂) and m-contour's axis names with `_` or `^` are set at 32 px or more, so the 24 px subscript is smaller than the letter.
- **`tools/sk2ega.py`:** a probability or decision field says which class it is for, in `class` (the id) and `name` (e.g. `P(B)`): with 2 classes, the second in sorted order (`predict_proba[:, 1]`). m-classify2d accepts `class` in a field and checks it is a class.
- **m-contour README:** a size guide for `equal` with a square range (about 740 px wide for 440 px high).

### Wording

- Rule 6b in READMEs and one demo, no code change: ビルドのときに (m-callout), ツール (m-cards), ステップのキー (m-menu), 比較のためのコピー (m-particles), プレーヤー (m-timer), キー (m-venn), 試しに導入 (m-kpi demo). These are phrases Studio's JA_WORDS rewrites in the ja pack; those entries can go.
- Rule 6b in property descriptions and data notes, patch versions with the same drawing (every demo frame compared with the 2.13 candidate before this change):
  - `m-heatmap` 2.1.2: [行, 列, ステップ]; `m-hist` 2.0.6: パーツが数える; `m-boxplot` 2.0.6: 表示する値; `m-score` 2.1.2: ビルドのときに足す; `m-timer` 2.0.6: 1 ステップ; `m-kpi` 2.0.5 and `m-menu` 2.0.4: 札 → カード.
  - `m-curves` and `m-timeline` keep their versions: their remaining words are in code comments, which no pack carries.

### For Studio

- Import after 2.12.0, with `node tools/components2-update.mjs v2.13.0 --default`.
- Sets: `univ` gains m-vector; `ml` gains m-classify2d and m-contour.
- Packs measured on a scratch Studio with the local-tier stand-in: every set fits. en free standard+data is at 30,982 of 31,000 paste units.

## 2.12.0 - 2026-11-15

This release adds:
- computed tables for university statistics, in a new set `univ` (大学の統計・数理 / University statistics and mathematics);
- graphical models, path diagrams and an HMM trellis in `m-network`;
- a code trace part in a new tier `local`, which no chat pack carries.

### Added

- **`m-ctable` 2.0.0 (new, specialized, set univ):** a table filled step by step, with the cells each step uses and fills marked and a formula line under the table.
  - `anova`: the columns SS → df → MS → F → p.
  - `contingency`: margins, expected counts, χ² (no continuity correction) and the 2 × 2 odds ratio.
  - `po`: potential outcomes. The unobserved half shows「?」on a light ground, then is revealed; then the individual effects; then the ATE against the naive difference.
  - `table`: a plain table, row by row.
  - Checks the arithmetic within the rounding carried through the formulas (p is not checked). The final table is in `table[data-readable]`. No preview of later steps.
  - The demo values come from `tools/ctable-demo.py` (numpy, scipy); all data are fictional.
- **`m-trace` 2.0.0 (new, tier local):** a short program run line by line. The current line is marked in the code, the variables after that line are shown with the changed ones marked (emph text, ground and bold), and the output so far.
  - Data only from the tracer `tools/trace.py` (`uv run`; `sys.settrace`; the full state per step, the output per line, an uncaught error as the last line's output, truncation past `--max-steps`, a warning for unseeded `random`). The part never runs code.
  - Long code scrolls with the current line in view and long lines wrap (on `code-core`).
  - `by="time"` plays the whole trace inside one step at `rate` lines per second, with a cue per line.
  - Checks line numbers, the value grammar and the caps (16 lines, 60 steps, 6 variables, 8 output lines). Code and output in `pre[data-readable]`, the final variables in `table[data-readable]`.
- **Set `univ`** and **tier `local`** (ローカル / Local) in `tools/lint.mjs`, CATALOG.md and the gallery.

### Changed

- **`m-network` 2.1.0: graphical models and path diagrams.** Same pixels as 2.0.0 for existing data (same-paint against v2.11.0, 4 themes).
  - Node `shape`: `circle`, `ellipse` (latent variables) or `box`; `observed: true` fills the node.
  - Edge `bi: true`: dashed with two arrowheads (an unmeasured common cause).
  - `plates: [{nodes, label}]`: a rounded frame around the nodes with N at its lower right.
  - `layout: "trellis"` with `states`, `T` and `transitions`: the HMM trellis laid out without coordinates; node ids are `"state@t"`.
  - Labels and notes take the `*x*_i` markup.
  - The demo adds a path diagram, a plate and an HMM Viterbi path from `tools/network-demo.py`.

### For Studio

- **Before importing 2.12.0, Studio must know the tier `local`** (#213). make-llm-guide stops on an unknown tier, on purpose: an ignored tier would put m-trace into the chat pack on an older Studio.
  - Leave `local` parts out of llm-pack-data (free and paid), the New… tiles and the per-purpose tables.
  - Write them only to the Claude Code skill references.
  - Where `tools/trace.py` lives (components `tools/` or Studio `kit/`) is dev's call; it is tested here.
- make-llm-guide needs `tools/llm-guide/sets/univ.md` and `univ.ja.md`, the label 大学の統計・数理 / University statistics and mathematics, and recommend words (分散分析・分割表・カイ二乗・オッズ比・因果推論).
- Import with `node tools/components2-update.mjs v2.12.0 --default`.

## 2.11.0 - 2026-11-15

This release adds:
- code that fits its box in `m-code` (on the new library part `code-core`);
- a new part for neural networks in a new set `ml` (機械学習 / Machine learning);
- island names and points on the maps only when needed;
- wording that uses established terms.

### Added

- **`m-nnet` 2.0.0 (new, specialized, set ml):** a neural network laid out in columns from the neuron counts, with no coordinates to write.
  - Neurons are drawn whole, or split into Σ (the weighted sum z) and f (the activation a, shown by its name). Activation curves are left to m-curves.
  - The forward pass goes layer by layer. `open` widens a layer into Σ | f, and `focus` shows one neuron's incoming weights and its weighted sum.
  - Edges can show |w| as width and the sign as solid or dashed. A wide layer shows its first neurons, "⋮", and its last ones.
  - Checks: the shapes, z = W·a + b and a = f(z), within the precision written. The backpropagation phases are reserved.
  - The demo values come from `tools/nnet-demo.py` (numpy).
- **`code-core` 1.0.0 (new library part):** code drawing shared by m-code and the coming m-trace. The helpers moved verbatim from m-code 2.1.0; `softWrap` and `windowFor` are new.
- **Set `ml`** in `tools/lint.mjs`.

### Changed

- **`m-code` 2.2.0: fit to the box.** When the 2.1.0 layout fits, the pixels are the same as 2.1.0. Same-paint against v2.9.1 passed on the demo, on 15 classic cases and on the 5 nightly decks that had no report.
  - Where 2.1.0 reported, it now draws a fit layout instead:
    - notes in the 説明欄, up to 2 rows each;
    - long lines wrapped under a "↪" gutter;
    - each step's lines shown by scrolling, with 「⋮（ほか n 行）」 for the hidden ones;
    - output beside the notes when there is room.
  - `lines` with 3 or more integers highlights exactly those lines.
  - A final note list that does not fit keeps the last note, with `data-fit="last-note"` instead of a report.
  - The full source and output are in `pre[data-readable]` for the readable layer.
  - The pack text now gives a size budget instead of the height formula.
- **`m-map-japan` 2.2.0 and `m-map-world` 2.2.0: island names and points only when needed** (owner decision, docs/map-design.md §4.5.1). Both take the new attribute `territory-islands="auto|show|hide"`.
  - m-map-japan: the default inset layout no longer writes the names of 竹島 and 尖閣諸島. Names are written with `layout="true"`, in the 小笠原諸島 inset, or with `"show"`.
  - m-map-world: the four island points are not drawn at world scale unless `"show"`.
  - The readable layers list these islands only when they are shown.
  - With `"show"`, both maps paint the same pixels as 2.1.0 (same-paint, 4 themes).

### Wording

All of these are owner rules, relayed by standards.
- **Established terms:**
  - 「ライブラリ」「訓練用・テスト用」「正解率」「交差検証」;
  - scrolling instead of 窓;
  - 「バージョン」;
  - 「はめ込み図」 (m-map-japan);
  - 「日本の見解のデータ」 (m-map-world);
  - 「組み立てのツール」 (m-score);
  - 「ツール」 (m-quad).
- **Rule 6b (no coined words):**
  - 札 → カード, ラベル, エラーの表示, ポップアップ, 言語名, タイル;
  - 帯 → 説明欄, カラーバー, 「カードの上の色の線」, 「薄く塗って残す」, 「細長い形の真ん中」, 「名前の行」;
  - m-timeline periods are 期間;
  - m-folds blocks are フォールド (「データを k 個に分けた 1 つ（フォールド）」);
  - 手元 is gone.
- None of these change a part's code. README and demo text only.

### For Studio

- Import with `node tools/components2-update.mjs v2.11.0 --default`, in the same Studio release as the readable-layer hook for `[data-readable]` (#216). Without the hook, scrolled code would be missing from the book.
- make-llm-guide needs `tools/llm-guide/sets/ml.md` and `ml.ja.md`, the label 機械学習 / Machine learning, and recommend words for the New… set chooser.

## 2.10.0 - 2026-11-15

A new part for graph search, tours and Markov chains, in a new set `algo` (アルゴリズム / Algorithms). No other part changes.

### Added

- **`m-network` 2.0.0 (new, specialized, set algo):** a graph with nodes at author coordinates and edges with optional weights and direction.
  - Each step sets the current node, the visited nodes and the frontier. The frontier is also shown as a queue, stack or priority-queue row under the graph.
  - Steps can add search-tree parents (drawn as arrows) and take or drop chosen edges, which are drawn end to end, with arrowheads in a directed graph. A running total counts up.
  - Self-loops are drawn outside the node, facing away from its other edges. Opposite directed edges are drawn as two arcs. `complete: true` draws no edges, for tours.
  - Checks, reported as `data`:
    - unknown ids;
    - `take` of a missing edge;
    - `drop` of an edge that was not chosen;
    - the total must match: with parents (a search), the path length from the source to the current node along them; otherwise (a path or tour), the sum of the chosen edges' weights. `total.of` sets this explicitly, a total written with more decimals than the weights may differ by their rounding, and `total.check: false` turns the check off;
    - with `stochastic: true`, each node's outgoing weights must sum to 1.
  - Layout checks (`layout`): overlapping nodes, no room for a weight, a note too long. There is no answer preview.
  - The demo has BFS, Dijkstra, nearest neighbour + 2-opt, and a weather Markov chain. Every state, total and probability comes from `tools/network-demo.py`; the graphs and numbers are fictional.
- **Set `algo`** in `tools/lint.mjs` (`SETS`, `SET_LABEL` アルゴリズム). The data set and its packs are unchanged.

### Removed

- Stray test output under `--node/` (5 HTML files committed by accident in 2.6.2). It was never in the tarball.

### For Studio

- Studio's make-llm-guide needs `tools/llm-guide/sets/algo.md` and `algo.ja.md` before importing 2.10.0. Without them it stops with "the part set algo is in manifest". New… also needs the set label and the recommend words (探索・最短経路・巡回セールスマン・グラフ・アルゴリズム).
- Import with `node tools/components2-update.mjs v2.10.0 --default`.

## 2.9.1 - 2026-11-15

A new-deck tile for 差・増減 and corrected import docs. No part changes: every part's code, version and hash are the same as 2.9.0. Studio vendors it in v0.6.13.

### Changed

- `purposes.json`: `deviation` (差・増減) has its own new-deck tile (`tile: "own"`, icon `waterfall`; label 差・増減 / Increase / decrease; example ウォーターフォール / waterfall). `m-diverge` is the only part under it. This was the owner's decision, made 2026-11-15.
- README, README.ja and RELEASING now say that Studio imports a 2.x release with `node tools/components2-update.mjs vX.Y.Z --default`, pinned in `components2.lock.json`. `npm run components:update` is the 1.x importer.

### For Studio

- The tile's icon key is `waterfall`, added to Studio's ICONS in v0.6.13. An older Studio that does not know the key draws the `other` icon.

## 2.9.0 - 2026-11-14

A waterfall part, error bars and significance brackets in `m-bars`, a manual set for training and how-to guides (`m-checklist`, `m-callout`), no negative SVG sizes in 12 parts at 0 px, TeX labels that fit their boxes, and a glossary check in the tests. Studio vendors it from v0.6.13.

### Added

- **`m-diverge` 2.0.0 (new, specialized, set business):** a waterfall. Total bars rise from 0 (or from `min`, which cuts the axis and draws a break mark), change bars from the running total; signed values above the bars, dotted links at the running total. A later total's `value` that differs from the running total is a `data` report. Totals `--term`, increases `--accent2`, decreases `--emph`.
- **`m-bars` 2.1.0:** `err` (± a number or `[low, high]`, per series for `values`), `mark="dot"`, and `sig` brackets (`[{from, to, group?, label, step}]`; vertical, unstacked bars only). The spoken name covers the intervals and brackets. Without these fields every demo paints the same pixels as 2.0.3 (4 themes × 76 frames).
- **`m-checklist` 2.0.0 (new, specialized, set tools):** items listed (or revealed by step), one mark per step: ✓ (`--term`), × (`--emph`) or none. The marks are the author's slide content; nothing a viewer does is stored.
- **`m-callout` 2.0.0 (new, specialized, set tools):** screen steps on a child `<img src alt width height>` (a missing alt, width or height is a `data` report): numbered circles, leader lines that never cross, labels beside the image. An inlined image over 1 MiB is a `size` report ending with `[image bytes=N]`, for Studio's lesson-wide image check (#207). The README says, in bold, that screenshots must not show real personal data.
- `purposes.json`: `deviation` (差・増減) is no longer reserved: tile `none`, icon `bars` (served by `m-diverge`).
- `tools/test-tex-width.mjs`: a TeX label in `m-tree`, `m-fishbone`, `m-cycle` and `m-timeline` stays inside its box, also with wide symbols.
- `tools/test-terms.mjs`: the public docs and `tools/gallery.mjs`'s text pass Studio's `lint-terms --prose` at `tools/studio.json` `termsCommit` (6ec2815; `STUDIO_TERMS_SHA` overrides). Kept wordings are listed with their reasons in `tools/terms-allow.components.json` (5 entries, among them `m-menu`'s 「どこから見るか」, which Studio's pack edits quote).

### Changed

- The tools set and group are called ツール (not 道具) in CATALOG, the gallery and the READMEs; 塗りの形 in `m-icons`' notes.
- `tools/gallery.mjs`: its own text uses パーツ, サンプル, ステップ, バージョン and 内容の分野.
- `tools/test-zero-size.mjs`: sizes are read from the DOM after each seek; it now covers the 16 hardened parts.

### Fixed

- **No negative SVG sizes at 0 px (hardening, patch bumps):** `m-codetree` 2.0.6, `m-collect` 2.0.4, `m-compare` 2.0.4, `m-heatmap` 2.1.1, `m-keyboard` 2.0.5, `m-kpi` 2.0.4, `m-market` 2.0.4, `m-orbit` 2.0.6, `m-predict` 2.1.1, `m-quad` 2.1.1, `m-tape` 2.0.4, `m-timer` 2.0.5. Before, 21 checks failed in these 12 parts; now 0. Drawing at normal sizes is unchanged (same pixels, 4 themes).
- **TeX labels fit their boxes:** `m-tree` 2.1.1, `m-fishbone` 2.1.1, `m-cycle` 2.0.5, `m-timeline` 2.0.4 size a TeX label from KaTeX's glyph widths (long arrows up to 1.86 em; never narrower than 0.62 em per character) instead of an estimate or a measurement at mount, and align it by CSS. Before, wide symbols stuck out by up to 63 px (Studio's geoLabelOutsideBox); the 2.8.0 known issue is closed. Demos without TeX paint the same pixels.

### For Studio

- New parts start at 2.0.0 (the 2.x part line). They are specialized parts in the business and tools sets, so the free standard pack carries only `m-bars`' new lines. Pack bytes (`node tools/pack-bytes.mjs --base v2.8.0`, ja): m-bars +567, m-callout 2107 (new), m-checklist 1735 (new), m-diverge 2197 (new); the rest unchanged.
- Studio's `make-llm-guide.mjs` on v0.6.12-comp280 with this release: exit 0; en free standard paste 30657 (cap 31000; 2.8.0: 30333); ja paid every set 148.9 KB (cap 150; 2.8.0: 141.5). The ja free standard warning (37.6 KB, target 35) was there on 2.8.0 too (37.0).
- en ≤ ja holds for every part (Studio's own `gen` check with this release's parts swapped in: ok).
- Whether `deviation` gets a new-deck tile is left to Studio (now `tile: "none"`).
- **Changed without a version bump:** `m-icons` README.md only (塗りの形; index.js unchanged).

## 2.8.0 - 2026-11-13

Marks for Studio's geometry check in four diagram parts, tests that hold drawing still, purposes labels and READMEs in Studio's glossary, a hardening of `m-particles`, and a link to samples in the gallery. Drawing is unchanged in every part. Studio vendors it from v0.6.12.

### Added

- **`m-flow` 2.1.0, `m-tree` 2.1.0, `m-fishbone` 2.1.0, `m-quad` 2.1.0:** what each part draws is marked for Studio's geometry check: boxes and marks (`data-part="box"` / `"mark"`, `data-part-id`), edges (`data-part="edge"` with `data-part-from` / `-to`, the line with `data-part-line`) and labels (`data-part="label"`, `data-part-of`, `data-part-at="outside"` for notes and point names). Edge ids are `from→to`, with `#2`, `#3` … for repeats; ids starting with `@` are kept for marks (`@head`, `@spine`, `@moved`), and an `m-fishbone` node id starting with `@` is reported. See each part's CHANGELOG.
- `tools/test-data-part.mjs`: every mark the four parts draw is checked against the spec's attributes.
- `tools/test-same-paint.mjs`: the four marked parts paint the same pixels as v2.7.0 on every theme and frame (`--only` takes any parts). A run that times out is reported as "aborted", apart from a pixel mismatch.
- `tools/test-zero-size.mjs`: hardened parts become ready within 30 s at 0 px wide and at 0 × 0, with no page error and no negative-size console error (now `m-particles`).
- `tools/gallery.mjs --pack`: `--samples-href '<…{tag}…>' --samples-tags m-a,m-b` adds a 「このパーツを使ったサンプル / Samples that use this part」 link under the listed parts' intro (both options or neither; `{tag}` is URL-encoded; `javascript:`, `data:` and `vbscript:` are refused; unknown tags are named on stderr).

### Changed

- `purposes.json`: the cycle "steps" label is 「順を追って 1 つずつ」 and the model label 「全体、それから動きを 1 つずつ」 (ステップ means a click forward; the English labels are unchanged).
- READMEs, CATALOG and `tools/catalog.mjs` use the rest of Studio's glossary: サンプル (not 見本), バージョン (not 版), パーツ, 内容の分野, ステップの数, 既定のステップ; `m-flow` `[ステップ, …]`, `m-menu` `<ステップの鍵>`. 系列 (a data series), 段階 in code and 「日本の見解版」 are kept.
- `tools/gallery.mjs --previous`: 「サンプルが変わった」 compares `demo.html` only.

### Fixed

- **`m-particles` 2.0.2 (hardening):** an `m-particles` element narrower than about 45 px no longer hangs the page (only an author's own layout can make it that narrow; Studio's panes and windows can't). The solid lattice keeps at least one column, and the layout box's width and height are at least 0. Drawing at normal sizes is the same as 2.0.1 (4 themes × 55 frames).

### For Studio

- Studio's geometry check (#201) on this release's gallery (45 parts, 202 slides): 0 geo findings, with marks measured on 12 slides. On seeded slides made with these parts, all four codes fire (geoEdgeThroughBox 4, geoLineOverLabel 11, geoLabelOverlap 7, geoLabelOutsideBox 7), and clean controls report 0.
- en ≤ ja holds for every part (Studio's own `gen` check with this release's parts swapped in: ok).
- Pack bytes (`node tools/pack-bytes.mjs --base v2.7.0`, ja): m-flow +6, m-menu +6, the rest unchanged.
- **Changed without a version bump:** 30 parts' README.md only (サンプル / バージョン wording; index.js and its hash unchanged): balance, bars, cards, ci, code, codetree, collect, compare, curves, cycle, folds, gendai, icons, kanbun, kobun, kpi, map-japan, map-world, market, menu, orbit, pie, sampling, scatter, score, seq, sweep, syntax, timeline, venn.
- Known, not new in 2.8.0: `m-tree` and `m-fishbone` size a TeX label by an estimate that is too small for wide symbols, so such a label can stick out of its box (Studio's check warns `geoLabelOutsideBox`). To be fixed in 2.8.1.

## 2.7.0 - 2026-11-12

Colour ramps from the theme (Egatari spec §8.4), built-in UI text that follows the lesson language, syntax colouring in `m-code`, and READMEs and docs in Studio's glossary. Lessons pinned to 2.6.x keep their drawing; on themes without ramps every part paints the same colours as 2.6.2. Studio vendors it from v0.6.11.

### Added

- **`base` 1.2.0:** `ramp(t, old)` and `rampStops(el)` read the theme's `--ramp-1` … `--ramp-5` (spec §8.4). Between stops the colour is mixed in oklab; every stop falls back to the colour the part drew before, so a theme without ramps gives the old colours. New `tools/test-ramp.mjs`.
- **`m-heatmap` 2.1.0:** with `scale="sequential"` and no `tone`, cells and the legend use the ramp; the text colour and halo are chosen from the resolved colour. Diverging scales and an explicit `tone` are unchanged.
- **`m-map-japan` 2.1.0, `m-map-world` 2.1.0:** class i of `values` takes the ramp at i/(n−1), in the map and the legend. On ramp themes the lightness-gap report is not made (the theme chooses the stops).
- **`m-code` 2.1.0:** syntax colouring with theme roles only (keywords `--term`, strings `--accent2`, comments `--muted`; Python, R, shell, JavaScript). `"lines":[[3,4]]` reads as the range 3–4.
- **`m-predict` 2.1.0:** every built-in UI text follows `ctx.lang`; a new optional child JSON field `labels.correct` overrides the correct mark's text.

### Changed

- **`base` 1.2.0 `mtext`:** a lone `*` stays literal (no emphasis without its closing `*`), and `\*` `\_` `\^` draw the character itself. Every element part requires base 1.2.0 (patch bumps; `plot` 1.1.2, `markup-reader` 1.0.2).
- READMEs, docs and the AI instruction text use Studio's glossary (docs/terms.md): パーツ / part, 台本 / script, 教材 / lesson, ステップ / step, 品質チェック (Studio's check) and 試験 (this repository's tests). Code, file names, URLs and CHANGELOGs are unchanged. The proposal template's heading is now "Steps and final state / ステップと最終状態".

### Fixed

- **`m-pie` 2.0.3, `m-timer` 2.0.4, `m-codetree` 2.0.5:** built-in text that was Japanese (or used full-width punctuation) whatever the lesson language now follows `ctx.lang`.

### For Studio

- en ≤ ja holds for every part (Studio's own `gen` check with this release's parts swapped in: ok).
- Pack bytes (`node tools/pack-bytes.mjs --base v2.6.2`, ja): 45 parts change, +1,641 in total, mostly the glossary (パーツ, ステップ are longer than 部品, 段階); the largest is m-predict +173 (`labels.correct`).

## 2.6.2 - 2026-11-11

### Fixed

- **`m-predict` 2.0.5:** the `answer-step` doc is shorter in English (`2 or more (default 2); after the step-1 count`), so the part's English pack text is again no longer than the Japanese (Studio refused 2.6.1: en 854 > ja 831). The Japanese doc says ステップ, the glossary term, instead of 段階.

### For Studio

- Pack bytes (`node tools/pack-bytes.mjs --base v2.6.1`, ja): m-predict +6; every other part +0. The English answer-step doc is 33 characters shorter.

## 2.6.1 - 2026-11-11

Fixes found in a lecture deck. Lessons pinned to 2.6.0 keep their drawing.

### Fixed

- **`m-flow` 2.0.4:** an edge between boxes that are apart along one axis ends at the middle of the target's facing side and starts on the source's facing side. Before, centre-to-centre lines entered wide, flat targets through their top or bottom, so a fan-out to stacked boxes ended between boxes or at the wrong box. `shift` runs along the facing sides; an end pushed off its side is reported (`layout`). New `tools/test-flow.mjs` checks every edge's start and end against its boxes.
- **`m-predict` 2.0.4:** the `answer-step` doc (in the AI instructions) now says 2 or more (default 2): the answer opens after step 1, where the class counts. A value of 1 still works as before; Studio's check warns about it.

### For Studio

- Pack bytes (`node tools/pack-bytes.mjs --base v2.6.0`): m-predict +15; every other part +0.

## 2.6.0 - 2026-11-11

A new set `data` (情報・データサイエンス / Data science and code) with six parts, and areas under curves in `m-curves`. Released after the standards side's eval A (34/0) and the topics ds-cv-code, joho-list-sum and en-stats-histogram (6/6 final each, 18/18). Studio vendors it from v0.6.9.

### Added

- `m-code` 2.0.0 (data): a short program with its lines highlighted in turn, a note for each and then the supplied output (the code is never run). Notes sit beside narrow code or in a band under wide code, and the final state lists every note with its line range. One height formula, ≈ 132 + 34 × lines + 35 × (note-list rows − 1), is used by the README and by every height report, and no report advises more than a 440px slide body. The full code and output stay readable to screen readers.
- `m-folds` 2.0.0 (data): k-fold cross-validation, one row per fold with the validation block moving along, then the errors and their mean. The rows shrink to 32px and drop the block letters before reporting (k = 5 needs about 316px).
- `m-balance` 2.0.0 (data): expectation as a balance point. A fulcrum slides to E[X] while the beam levels, then the formula line appears.
- `m-sampling` 2.0.0 (data): seeded samples drawn from a bag of balls or numbered cards, with or without replacement, and the sample proportion or mean collecting into a sampling distribution.
- `m-ci` 2.0.0 (data): repeated confidence intervals around μ. The ones that miss are marked, then counted (「μ を含む：38 / 40」).
- `m-mapping` 2.0.0 (data): a random variable as a mapping from outcomes to values to P(X = x). Outcomes can be drawn as dots, grapes, dice, coins or balls, and balls take the object colours of spec §8.4 (`--obj-*`, with the colour also named in words).

### Changed

- `m-curves` 2.2.0 (stats): `area` / `areaLabel` per series shade between a line and the x-axis over one or more spans (for rejection regions, p-values and probabilities), with a label above each span.
- `tools/lint.mjs`: the set `data` is known.

## 2.5.1 - 2026-11-09

The theme role `--lit` in m-orbit, and a clearer rule for map classes. Released after the standards side's eval A (34/0) and the en-maps-population topic (6/6 final, no class errors). The AI instruction pack is 14 paste units shorter in the en maps set.

### Changed

- `m-orbit` 2.0.4: the lit side of the Moon and Venus and the sun disc are filled with the theme's `--lit` (light and what it lights; spec §8.4) and outlined; a theme without it gets the colours as before (`--accent2` mixed with the background). The sun disc's thin `--muted` outline is the only visible change until themes ship `--lit`.
- `m-map-japan` README: `classes` are lower bounds; the first must be at or below the smallest value, or leave `classes` out for quartiles. The flows `value` widths moved into the omit block to keep the pack short.
- `tools/lint.mjs`: the English size pre-check keeps 3 % in hand (it reads 2–3 % low against Studio's gate).

## 2.5.0 - 2026-11-08

Balanced cards, card guidance, and English map readouts (owner, 2026-11-08). Released after the standards side's eval A (34/0) and eval B (12/12 final; cards not overused; English map legends). Lessons pinned to earlier releases keep their drawing; a rebuilt lesson whose m-cards leave spare height looks different (card frames stay where they were).

### Changed

- `m-cards` 2.0.3: in spare height, each card's content (icon, title, text) sits in the vertical middle of the card; the frames and the number circle do not move.
- `m-cards` README: "同じ重さの短い要点が 3〜4 個なら、箇条書きよりカード（アイコン付き）を検討する。事例の 2×2 にも。短い手順は arrows で順を示す。長い文や重さの違う項目は箇条書きのまま。" (and the same in README.en.md).
- `m-map-japan` 2.0.4: in a lesson whose language is not Japanese, prefecture and region names (MLIT/GSI romanisation: Hokkaido … Okinawa; Hokkaido, Tohoku, Kanto, Chubu, Kinki, Chugoku, Shikoku, Kyushu), the legend ("200 to under 500", "500 and over"), the readable summary and the default aria-label are English (WCAG 3.1.2). Data keys are unchanged; Japanese lessons draw the same.
- `m-fishbone` and `m-tree` 2.0.3: `static shape.note` is `{en, ja}`, so English instruction packs carry no Japanese for them.
- `m-compare` stays top-aligned (unchanged; the owner chose not to centre tables in spare height).

## 2.4.4 - 2026-11-08

Maps in English lessons. Studio's AI instruction pack is unchanged; Japanese lessons draw the same as before (eval A clean; the en-maps-population topic's six saved replies went from 1–4 svgTextBox findings each to 0).

### Fixed

- `m-map-japan` 2.0.3: in a lesson whose language is not Japanese, the built-in names are English, after MOFA and GSI usage: Takeshima, Senkaku Islands, Okinotorishima, Minamitorishima, Chichijima, Iwo To, and the inset captions Nansei Islands / Ogasawara Islands with "(different scale)".
- `m-map-japan` and `m-map-world` 2.0.3: in such a lesson, name and value chips are as tall as the English font's text box (Source Sans 3: 1.43 em), with the baseline inside it. They were 32 px for 24 px text, and the quality check reported the text 3 px outside.
- Both declare `static glyphs` (their built-in names, Japanese and English, and figures), so a built lesson keeps those characters when it subsets its fonts.

## 2.4.3 - 2026-11-07

English docs for the standard parts. No part version changes and no drawing changes; Studio's Japanese instruction packs are unchanged. Released after the standards side's en eval B (free and paid, 18/18 final).

### Added

- `README.en.md` for the 16 standard parts (bars, cards, compare, curves, cycle, fishbone, flow, kpi, menu, pie, predict, quad, scatter, timeline, tree, venn): the translated pack-visible text only (summary, steps, a props map, an English data example) and the same `llm: omit` blocks. They change without a version bump. Studio (v0.6.7) reads them for English instruction packs, so English lessons no longer see Japanese part docs (fishbone and tree keep one Japanese data-shape note until their next version).
- `tools/lint.mjs` checks every `README.en.md`: translated fields only; props exactly README.md's, in order; an `example` with the same structure as `static shape.example` (only strings may differ); the same number of omit blocks; no Japanese outside code and omit blocks; and pack-visible English no longer (in UTF-16 units) than the Japanese. Studio's gen:check holds the exact per-part gate.

## 2.4.2 - 2026-11-07

Layout fixes; Studio's AI instruction pack is unchanged (eval A clean). Lessons pinned to earlier releases keep their drawing.

### Fixed

- `plot` 1.1.1: the y-axis title no longer overlaps wide tick labels such as 1000 or 50000. When it would, it moves left of the widest label (measured in the theme fonts) and the left margin grows if needed; otherwise it stays where it was. `m-boxplot`, `m-hist`, `m-scatter`, `m-seq` 2.0.4 and `m-curves` 2.1.1 require it.
- `m-sweep` 2.1.1: grey-line names sit just above or below a line, never on one; a name that cannot avoid every line is reported (`layout`). Also requires plot 1.1.1.

## 2.4.1 - 2026-11-07

New attributes for `m-sweep` and `m-curves`, and fixes. Lessons pinned to earlier releases keep their drawing. Studio's AI instruction pack grows by the new attribute docs (m-sweep +561 B, m-curves +99 B); eval A clean, eval B 12/12 final.

### Added

- `m-sweep` 2.1.0:
  - `point`: a dot on the curve at a fixed `u`, labelled with the current value (`{y}`); it follows the curve as the parameter changes.
  - `at`: start seconds per change; with it, every change plays in step 1 (for music or narration).
  - `size`: text size (≥ 24 px).
- `m-curves` 2.1.0: `size` (text size ≥ 24 px; margins follow).
- `plot` 1.1.0: the option `fs` (tick and axis-title size). Without it the drawing is the same as 1.0.1.

### Fixed

- `m-hist` and `m-boxplot` 2.0.3: an element with no room (e.g. 0 px high) still reports `size`, but no longer draws negative heights, which caused console errors in the quality check. `plot` clamps its clip too.
- `m-codetree` 2.0.4: on a short element, the tree window shows fewer levels (down to 2), so levels stay ≥ 40 px apart and the 0/1 labels stay off the edges.
- `m-scatter` and `m-seq` 2.0.3 require plot 1.1.0. Their drawing does not change.

## 2.4.0 - 2026-11-07

A new part, `m-particles`. Studio's AI instruction pack adds it to the science set (released after the standards side's eval A and B: B 12/12 final on free and paid, every reaction balanced). No other part changes.

### Added

- `m-particles` 2.0.0 (粒子のモデル / Particle model; set science, #154 part A).
  - `mode="state"`: a fixed number of particles moves between solid, liquid and gas arrangements. Static motion marks keep a still frame readable.
  - `mode="reaction"`: reactant molecules come apart into atoms, which regroup into product molecules. The final state shows the equation and per-element counts.
  - Formulas are element symbols with counts. Atom conservation is checked: unbalanced data is reported, never fixed.
  - Molecule shapes come from a per-molecule `shape` or a small default table (CO2 linear, H2O bent, NH3, CH4).
  - `preview = "none"`, like `m-orbit`.

## 2.3.0 - 2026-11-05

No drawing changes: lessons look the same on 2.3.0. Studio's AI instruction pack changes by one README sentence (`m-predict`, +15 B; eval A clean, no eval B needed).

### Added

- `icons`: search words per language (#160), `components/icons/<lang>.json` — `{"_tabler": <version>, "_lang": <lang>, "<name>": [words, most common first]}`, the same shape for every language. `en.json` is Tabler's tags for all 4,808 icons, written by `tools/icons-import.mjs`; `ja.json` gives 441 core icons 3–6 Japanese words each (drafted with an LLM, checked by the owner). They are not in `index.js`: lesson subsets, the part's identity and the instruction pack do not change, and `icons` stays 1.0.0. The editor reads them to find an icon by a word. `icons-import --check` refuses a wrong Tabler version, an unknown name or repeated words.

### Changed

- `m-codetree` 2.0.3: its text equivalent (print, screen readers) says ハフマン木 / Huffman tree, matching the display name since 2.2.0 (#168). The README summaries of `m-codetree` and `codetree-core` and the demo say ハフマン木 too.

### Documentation

- `m-predict` README: 学ぶ人 → 学習者 (Studio's glossary).

## 2.2.0 - 2026-11-03

Changes what Studio's AI instruction pack carries (released after the standards side's eval B). Every part has a new version: lessons pinned to earlier releases keep their drawing; **rebuilding a lesson on 2.2.0 can change its layout** (measured text widths, larger sub- and superscripts).

### Changed

- `base` 1.1.0: `textWidth(str, size, {font, mark})`, per-character widths measured in the theme fonts (BIZ UDPGothic, BIZ UDPMincho, Source Sans 3), picked by the element's own font, the widest table for an unknown font. 28 element parts use it in place of their private estimates, which put Latin letters and digits at 0.56–0.6 em (25–35 % narrow), so long numbers and Latin labels overflowed. `mtext` draws sub- and superscripts at 3/4 of the text and never under 24 px (they were 17 px), shifted by a fixed −0.25 em / +0.45 em. `plot` and `markup-reader` 1.0.1 require it; every element part requires base 1.1.0 and has a new patch version.
- `m-kakijun` moves from the kokugo set to tier `extra` (#170, owner's decision): it covers kana stroke order only, too narrow for a subject set, so Studio's instruction packs no longer carry it; a lesson can still use it.
- `m-codetree`: shown as ハフマン木 / Huffman tree (was 文脈木 / Context tree; #168). The part draws Modified Huffman decoding.

### Added

- `m-score` 2.1.0: `per-step="N"` with `by="measure"` makes N measures one step, as long as the music (so the 1.2 s hold of spec §5.5 does not stretch it); a pickup measure joins the next step (also with the default N = 1, so a `by="measure"` lesson that opens with a pickup has one step fewer when rebuilt). The README says when to use `by="note"` (names and pitches, no rhythm) and `by="measure"`.

### Documentation

- READMEs of 30 parts corrected from the audit: `console.warn` → `ctx.report`; missing props (`m-kanbun` `order-by`, `m-codetree`'s 8 props and its step count, `m-bars` `stack="percent"`, `m-heatmap` `unit`/`digits`, `m-flow`'s shape schema: node `shape`, edge `loop` and `pulseAt`); `m-timeline`'s Gantt limits; `m-map-world` `shapes`/`valuesStep`/`labelAt`, `m-map-japan` `valuesStep` and flow widths; `tone` in `m-numberline`, `m-tape`, `m-market`, `m-collect`; `m-timer`'s `labels.ready` and 8 phases; `m-kpi`'s minus sign; `m-quad`'s label placement; `m-kobun`'s `detail` for print. Drawing details the AI does not need moved into `llm: omit` (kokugo parts, for room in the free pack). mtext's `*…*` / `_` / `^` markup is described once in Studio's pack body (v0.6.5), not in each README.
- Demos: `m-curves` uses current attributes; `m-tree` and `m-seq` mark their invented values 架空. Library READMEs no longer say "2.0 alpha".
- `docs/conventions`: `m-sweep` has no `xf`/`yf`; `m-orbit` is preview-exempt; §1.6's one owner-approved exception (v2.2.0 moves layouts, so `test-default-variant` compares only the default variant's name against older baselines).

## 2.1.2 - 2026-11-03

Fixes from an audit of all 38 element parts (wrong answers, drawings broken by ordinary data, information lost in the final state that print and small views show, and text equivalents). Code only: no README text, prop `doc` or `static shape` changed, so Studio's AI instruction pack is the same as with 2.1.1 but for version strings. 37 parts have a new patch version; `m-kakijun` is unchanged. Each part's CHANGELOG.md lists its fixes.

### Fixed

- Wrong answers: `m-hissan` 2.0.1 wrote products past 2^53 with wrong last digits, or NaN (123456789×987654321 ended …260); now exact. `m-boxplot` 2.0.1 rounded quartiles (6.25 shown as 6.3, against its README's table); now exact. `m-hist` 2.0.1 rounded relative frequencies unevenly (0.175 → 0.17); now half up.
- Drawings broken by ordinary data, now reported and kept inside the element: `m-kobun` 2.0.1 with `tate` (0 wide, its card off the slide) and 接頭/接尾 shown as 接; `m-market` 2.0.1 `scale="area"`; `m-curves`, `m-sweep`, `m-seq` 2.0.1 (one non-finite sample blanked the line; an unknown tone hid it); `m-flow` 2.0.2 (a self-edge); `m-pie` 2.0.1 (a ≥ 99.999 % slice); `m-scatter` 2.0.1 (points outside the axes, bad ranges); `m-venn` 2.0.1 (a negative radius); `m-heatmap` 2.0.1 (a range with lo = hi); `m-map-world` and `m-map-japan` 2.0.1 (one unknown key failed the whole map; class colours on a dark background); `m-predict` 2.0.2 (a narrow element); `m-cards` 2.0.1 (the 3×2 row-change arrow read 2→5); `m-orbit` 2.0.2 (lit and shadow inverted on a dark background); `m-cycle` 2.0.2 and `m-timeline` 2.0.1 (edge labels on their own line); and a non-number or too small `size` in several parts.
- Final state (print, the script view): `m-collect` 2.0.1 keeps what was collected, `m-sweep` and `m-seq` label their grey curves, `m-kanbun` 2.0.1 keeps the arcs and order numbers, `m-quad` 2.0.2 keeps a moved point's start, `m-codetree` 2.0.1 draws every decoded path in its summary, `m-menu` 2.0.1 prints each card's target slide, `m-keyboard` 2.0.2 keeps earlier steps' labels with `cumulative`.
- Text equivalents: every part but `m-kakijun` (already complete) now has a role and a name stating its final state; the svg is hidden from assistive technology; an author's `aria-label` is kept.

### Demos

- `m-tape`: rows A and B instead of colour names. `m-score`: the rhythm slide steps by measure, so eighth notes keep their length. `m-collect`: the coin tosses are marked 架空.

### Tools

- `node tools/gallery.mjs --pack <tarball or folder> --manifest <manifest.json> [--previous <manifest.json>] -o <dir>` (#158): the gallery of one release from its pack alone, with no git and no network, for Studio to build and put at studio.egatari.org/parts/vX.Y.Z/. It writes `deck.html` and `egatari.json` (the catalogue version), checks every file against the manifest's identity sha256 (a tarball byte-exact against `manifest.tarball`), groups the parts by purpose as Studio's new-deck list does (#124), and with `--previous` marks parts new, changed (another version) or サンプルが変わった (same version, another demo or README). The page is public, so its words are Studio's (パーツ, サンプル, ステップ, パーツライブラリ). It needs no npm dependencies: `tools/subset-produce.mjs` loads parse5 only when the lesson text is read.

- `node tools/release.mjs X.Y.Z --previous <manifest.json>` (#166): the manifest gets `changedWithoutBump: {since, parts: {<name>: [<files>]}}`, the parts whose version did not change but whose other files (README, demo, …) did, and the command prints them for the release notes. A part's version still follows `index.js` alone (spec §6.1); Studio's importer decides by the per-file sha256. RELEASING.md fetches the previous manifest for it.

### Fixed

- The gallery dropped demo slides whose class was more than `slide` (`slide noconcl`): `m-timer`, `m-codetree`, `m-gendai`, `m-kobun` and `m-syntax` had no demo slides in it, and `m-menu` lost its menu slide (13 slides in all). Demo slides without an id now get one (`g-<part>-<n>`), since demos of different parts share titles and so slide keys.

## 2.1.1 - 2026-11-02

Fixes only: no new part. One part changes (`m-orbit` 2.0.1); the rest is demos and tests.

### Fixed

- `m-orbit` 2.0.1: the person on Earth no longer spins a full turn on a step between two positions held at the same observer angle (e.g. `start` 1 → `visit` [2] with 8 positions, both at evening). A full turn is added only when the step passes position 0 (new moon), e.g. 7 → 1 or 2 → 1. `tools/test-orbit.mjs` checks it.

- `m-orbit`'s README closes its `<!-- llm: omit -->` block (the notes for authors at the end); Studio already read the unclosed block to the end of the file, so its AI instructions do not change.

### Demos

- `m-timer`: the first slide's body has a 10px inset, so the clock's 0 no longer sits on the left edge of Studio's part-list picture (taken from the first slide's body). The part is unchanged.
- `m-tape`: the demo opens with a two-row comparison (架空), which fills Studio's part-list picture; the □ equation follows.

### Tests

- Lint: every `<!-- llm: … -->` block in a README is closed by `<!-- llm: end -->` before the next one and before the end of the file.
- `tools/test-orbit.mjs`: the observer angle through four steps of `m-orbit` (still between equal angles, one full turn past new moon, forward only otherwise).
- The subset reference parses the slide source as a document with parse5 8.0.1 (a pinned devDependency, the same as Studio's; egatari-spec c6024bf) and walks it in tree order: text nodes, attribute values as the parser keeps them (the first of duplicates), template contents and JSON data; not the doctype, comments, `<style>` or other `<script>`. Character references and raw-text elements are the parser's. The regex scanner and `tools/html-entities.json` are gone; CI runs `npm ci`. `test-subset` §10 covers doctype, RCDATA/RAWTEXT, `<noscript>`, CDATA and processing instructions, duplicate attributes, templates, SVG CDATA and `<plaintext>`.

## 2.1.0 - 2026-11-01

For Egatari Studio v0.6.4. New parts only: no part released in 2.0.0 changes, except `m-keyboard` 2.0.1 (a clearer error). Studio needs subset by name (spec §6.2) before lessons use `m-cards`; without it, a lesson carries the whole `icons` block.

### Added

- `m-orbit` 2.0.0, in a new specialized set `science` (理科), with the new purpose `model` (仕組みをモデルで見る; `tile: "none"`, reached through the science set). It shows the phases of the Moon (`mode="moon"`) and of Venus (`mode="venus"`): a top view seen from above the North Pole beside the view from Earth, both driven by one position. Shapes come from the geometry (phase angle and lit side), not from drawn pictures. Phase labels follow the lesson language and can be set per position. It includes an observer on Earth with a line of sight, eclipse alignments (`eclipse`) and a southern-hemisphere option. Not to scale; the size ratios are attributes. It declares `preview = "none"`.

- `m-cards` 2.0.0 (#142): 2–6 cards with a badge, an icon by name, a title and a text, in a row or in two rows (`layout="grid"`: 2×2, or 3×2 with 5–6 cards), one per step. `arrows` shows the order (Z order in a grid), and `hilite` marks a card with the `--emph` frame and tint. Japanese text wraps at likely phrase boundaries and keeps numbers with their counters; text that does not fit is cut with … and reported. Variants rise, fade and draw. Its README lists about 120 icon names in 12 groups. Purposes `process` and `grouping`.
- Library part `icons` 1.0.0: line icons by name from Tabler Icons outline 3.49.0 (MIT; 4,808 icons; `brand-*` and filled icons left out), imported by `tools/icons-import.mjs` from the npm tarball pinned by version and sha256. `svg(name, {x, y, size, cls, missing})` draws with `currentColor` strokes; an unknown name draws a dashed placeholder and reports the closest names. Its data is subset by name (spec §6.2 `match: "name"`), declared as `build` in the value its factory returns (spec 3d4ead0); the manifest repeats it. A lesson naming a few icons carries about 5 KB of the 870 KB set.

### Changed

- `m-keyboard` 2.0.1: when keys in `steps` are outside `range`, the error lists them and names a range that covers every key (e.g. `use C4-D5`), or says to split them over two keyboards when they span more than 3 octaves.

### Tests

- `test-default-variant` serves a 2.x baseline part through the same registry shim bundle as the current part (against v2.0.0, the bare baseline code defined nothing).
- `test-c2-identity` lists parts that are new in 2.x (not in the v1.13.0 baseline) and does not compare them.
- Lesson text for subsetting (spec §6.2, egatari-spec 6f2670b): `tools/subset-produce.mjs` counts text nodes and attribute values (references decoded), the data passed to parts as parsed JSON (names, strings, numbers; invalid JSON as written), the narration as written and the part's `glyphs` (character references decoded as an HTML parser does, with the full WHATWG table in `tools/html-entities.json`), and no longer counts tag and attribute names, comments, `<style>` or other `<script>`. Keys must be strings. A lesson producer warns about a bad declaration and keeps the part whole; `lint` rejects such a part. With the glyphs counted, `m-kakijun` lessons now also keep the strokes of と め は ね ら い (about 7 KB). `test-subset` covers these rules.
- `test-cards`: m-cards' list roles and labels, fitting and its report, unknown icon and bad `hilite` reports, grid and arrows.
- `test-icons`: the import agrees with the pin, subset by name on the real data, and `svg()` in a browser. `lint` no longer reads a data block's strings as code.
- Subset by name (spec §6.2, egatari-spec 87175aa): `tools/subset-produce.mjs` accepts `match: "name"` entries with `keep`, and records `subset.names` beside `keys`. `test-subset` checks it on a stand-in part, including that `chart-bar-popular` does not keep `chart-bar`.

## 2.0.0 - 2026-10-31

Components 2.0, for Egatari Studio v0.6.3 (its 2.0 host). Lessons built with Studio up to v0.6.2 keep 1.13.x. Everything in 2.0.0-rc.1 below, plus this section.

- **Parts are named, versioned files** (spec §6.1): every part is `egatariParts.define({name, version, requires, element?})` and reaches the player only through the context of §8.4 (`ctx.report`, `ctx.lang`, `ctx.entered`, `ctx.reset`, `layout(ctx)`, `ctx.extend` …), not DECK globals. 36 element parts and 10 library parts. Formulas and music are rendered at build time (KaTeX, abcjs); m-kakijun's stroke data is subset per lesson.
- **Part versions**: every part keeps its 2.0.0-rc.1 version and hash, except the five changed since: `m-timer`, `m-predict`, `m-flow`, `m-quad` and `m-cycle` are **2.0.1**. A published `name@version` never gets a second hash (`published.json`, RELEASING.md). The catalogue version is 2.0.0.
- **The manifest** follows spec §6 Registry manifest (egatari-spec 0fcc556): `license` on every part, `withdrawn` per part version, `kind`, `tier` and `set` as in rc.1.
- **Viewer input** (#110): m-predict `input(choice, count)` and m-timer's ±1 min through `ctx.extend` (shown when the host passes it, Studio v0.6.3); `egatari-input` events for the presenter's view. Unchanged since rc.1.

### Added

- `layout(ctx)` (spec §8.4 Layout, design G1) in `m-timer` and `m-predict`: when the element's laid-out size differs from the last one (a column beside text whose fonts finish after mount; not the stage's transform scaling), the part redraws its picture and controls at the new size and reports size problems again; viewer input (counts, the learner's prediction, the extension) is kept, and so is focus: m-predict puts it back on the rebuilt control in the same row and place (a field keeps its caret); m-timer's ±1 min buttons are moved, not rebuilt. Same size or a box of size 0: nothing changes. `m-menu` measures nothing and has none (feedback from Studio's first 2.0 host, v0.6.3-c2host)

- Text that kept clear of nothing (#140, owner OK 10/30; from a deck an AI model wrote). The demos draw as before (test-c2-identity):
  - `m-flow`: two edges between the same two boxes in opposite directions, neither with `shift` or `loop`, are drawn 10 px each to their right (20 px apart) instead of on one line. An edge's label and amount keep clear, besides the boxes, of the other edges' lines (4 px), of the texts placed before them and of places where another edge's line runs between the text and its own line; the amount may now go to the label's side when its own side has no room. When no place is free, the text stays where it was and `ctx.report("layout", …)` says so
  - `m-quad`: a quadrant name goes to the first of its quadrant's four corners (the outer one first, as before) that no point, point name or axis-end word touches; when none is free it stays in the outer corner and the point names that touch it move to another side (`ctx.report("layout", …)` when one cannot)

- manifest.json (spec §6 Registry manifest, egatari-spec 0fcc556): every part's entry carries `license` (the README frontmatter `license:`, else `"MIT"`; before, only parts other than MIT had it), and a part's withdrawn versions as `withdrawn: {"<part version>": {replacement, reason, date}}` (from `yanked.json` `parts.<name>`; none yet, so no entry has it). `yanked.json` is now `{releases, parts}`; the catalogue-level `yanked` (from `releases`) is unchanged. `tier` and `set` are unchanged

- `published.json` and `tools/published.mjs` (in `tools/test-all.mjs`; `tools/release.mjs` refuses otherwise): every published part version with its identity hash, seeded from 2.0.0-rc.1 (equal to its release manifest); a recorded version whose code changed fails. RELEASING.md states the rule and records new versions before tagging

### Fixed

- `m-cycle` (same fix as 1.13.1): render writes an attribute only when its value changes. Writing the same value again still made Chrome repaint, and on macOS re-entering the same step moved two pixels on a box's edge while the DOM stayed byte-identical (Egatari Studio's `tools/test-step-reset.mjs`, demo slide 1 step 5). The DOM at every step is unchanged.

### Tests

- `tools/test-cycle-rewrite.mjs` (in `tools/test-all.mjs`): on every step of every m-cycle demo slide, entering the same step again makes no attribute mutation and keeps the DOM
- `tools/test-overlap.mjs` (in `tools/test-all.mjs`), with `tools/fixtures/overlap/overlap.html` (#140's data, and the cases the demos never reach): in m-flow and m-quad no two texts overlap, no edge text touches another edge's line, opposite edges without shift are drawn apart, no quadrant name touches a point or its name, and nothing is reported. All of these fail with the parts before this change
- `tools/test-layout.mjs` (in `tools/test-all.mjs`): `m-timer` and `m-predict` — five layout calls at the same size (`instant: true, entered: false`; spec 0bb840d: a player may call it on every resize) make no mutation, keep viewer input, focus and caret, and report nothing; at a new size one svg at that size, children in the mount order, one live region and one set of controls per choice, viewer input kept, focus on a control kept (m-predict's counter button, prediction and field with its caret; m-timer's button), reports only `size` with the part's prefix; a box of size 0 keeps the drawing
- The test-only registry shim (`tools/registry-shim.js`): the render it makes after a part's `layout` redraws the same position, so it no longer counts as entering the slide (it had cleared viewer input when a `deck:pos` came without a render; caught by `tools/test-timer.mjs` and `tools/test-predict.mjs` once the parts had `layout`), and it calls `layout` on a change of the laid-out size (clientWidth/Height) from the size at mount, not on the transformed box or on the observer's first notification (on macOS CI that late call re-rendered m-timer after a test's hand-made render and hid its buttons). `tools/test-layout.mjs` checks the shim's own calls

## 1.13.1 - 2026-10-28

A bug fix only (1.x takes fixes only until Egatari Studio v0.6.3).

### Fixed

- `m-cycle`: render writes an attribute only when its value changes. Writing the same value again still made Chrome repaint, and on macOS re-entering the same step moved two pixels on a box's edge by up to 54/255 while the DOM stayed byte-identical (Egatari Studio's `tools/test-step-reset.mjs`, demo slide 1 step 5; about 1 run in 3). The DOM at every step is unchanged.

### Tests

- `tools/test-cycle-rewrite.mjs` (in `tools/test-all.mjs`): on every step of every m-cycle demo slide, entering the same step again makes no attribute mutation and keeps the DOM (19 steps; v1.13.0 fails all 19). Checked with a MutationObserver, so on every platform

## 2.0.0-rc.1 - 2026-10-27 (pre-release)

Pre-release for building Egatari Studio's 2.0 host (v0.6.3). Not for lessons: Studio up to v0.6.2 stays on 1.13.x. The final 2.0.0 ships with Studio v0.6.3.

### 2.0 alpha.3

Every element part is at 2.0.0: the six parts that drew math at play time move to build-time KaTeX (c2-a3a), and m-score joins with build-time abcjs, subset blocks, tiers and the manifest fields (c2-a3b); both follow egatari-spec ce96072, pinned once.

#### Summary

- **36 element parts at 2.0.0**: alpha.2's 29, the six `tex` parts (m-collect, m-cycle, m-fishbone, m-flow, m-timeline, m-tree) and m-score. **Library parts at 1.0.0**: shape, base, plot, expr, markup-reader (new) and hist-core, boxplot-core, heatmap-core, kanbun-core, codetree-core. Identity: 50 decks (35 demos and 15 fixtures; m-collect's fixture replaces its demo), 4271 frames, 4982 component DOMs; DOM byte-identical but for 18951 ids rewritten as allowed, 1172 data scripts equal as data (`DATA_REWRITE`) and 2568 empty KaTeX classes (`KATEX_EMPTY_CLASS`), and m-score's 288 frames pixel-identical to cc0e60a.
- **Build-time formulas** (c2-a3a; spec §6.2): each `tex` part declares `static build = {fields: {…: "katex"}, options: {katex: {output: "html"}}}` and draws the producer's `texHtml` through **markup-reader 1.0.0**, which admits exactly egatari-spec's `schema/rendered-markup-1.json` (generated into it by `tools/markup-sync.mjs`), uses no browser parser, and reports drops once per instance and kind with the count; without `texHtml` the source shows as text and is reported. `tools/katex-produce.mjs` is the stand-in producer (KaTeX 0.19.0); identity compares the data as data (`DATA_REWRITE`), KaTeX's empty classes (`KATEX_EMPTY_CLASS`) and svg style text (`KATEX_SVG_STYLE`), approved by standards. m-collect's demo writes its data in the source; its fixture replaces the v1.13.0 demo
- **One spec pin**: `tools/spec.json` (egatari-spec ce96072, with the SHA-256 of `schema/rendered-markup-1.json`, checked by `tools/spec.mjs`) replaces c2-a3b's `tools/spec-schema.mjs`; the two wrote under `.spec/` in different layouts and could remove each other's files. markup-reader's list is regenerated from ce96072 (paint on `svg` and `g`, `stroke` on `text` and `tspan`)
- **One list**: m-score requires markup-reader 1.0.0 and takes its `MARKUP` from markup-reader's generated `LIST` (svg entries). It keeps its own tree reader, which its step plan reads without a DOM. Still 288 of 288 frames pixel-identical to cc0e60a
- **Corpus tests on ce96072**: KaTeX's 1209 formulas (html and htmlAndMathml) drop only their documented colour losses, and the pinned schema must still name them; abcjs's fixtures drop only text `font-family` and `text-decoration`, which the pinned list must not admit
- **Subset reports**: m-kakijun's stroke-meta block starts with `"_keys"` (every published character; a subset keeps `_` members unchanged), so a character the subset left out is reported "no stroke data for "い" (not in this lesson's subset: …)"; one without data keeps the 1.13.0 message
- **Pack bytes** (`node tools/pack-bytes.mjs --base v1.13.0`): +0 for every part but the known deltas: m-codetree +119 (its README's 文脈木 / Context tree line), m-collect, m-flow, m-timeline, m-tree +22 and m-cycle, m-fishbone +32 (the `texHtml` and `renderers` fields their shapes now allow), m-scatter −2 (alpha.2's README wording); m-score is new
- **Lint**: 0 warnings (m-timeline's deduplicating reporter dispatches literal codes)
- **Tests**: `tools/test-c2-noreports.mjs` plays once and waits until no font face is loading before it records (m-syntax reports measured sizes only once fonts are loaded); new `tools/test-markup-reader.mjs`, `tools/test-katex-produce.mjs`, `tools/test-subset.mjs`, `tools/test-score.mjs`, `tools/test-score-noclass.mjs`

#### c2-a3b in detail

- **m-score 2.0.0** (new; never released in 1.x): the branch `m-score` merged and migrated with the recipe (`components/score/CHANGELOG.md`). Its data format changed with egatari-spec 8a410b0 (`renderers: {abcjs: {version, options}}` at the top; the normative rendered-markup list), so by the identity rule (egatari-spec ce96072) it is compared at 0 pixels against cc0e60a, the last commit before that change (recorded in its CHANGELOG): all 288 frames equal (`tools/test-c2-identity.mjs`, `tools/parts.mjs` `C2_BASELINE_OF`). Abc without rendered output shows its source as text and is reported (spec §6.2 Missing output)
- **Rendered markup** (spec §6.2, egatari-spec ce96072): m-score's reader list equals `schema/rendered-markup-1.json`'s svg part (paint on `svg` and `g`, `stroke` on text, style shorthands, `xmlns` checked and never set, drops reported once per kind); the spec file was pinned by `tools/spec-schema.mjs` (now `tools/spec.json`, above); `tools/score-fixtures.mjs` renders with `foregroundColor: "currentColor"` and leaves out abcjs's `<style>`, `<title>` and own attributes; the corpus test (with the new test-only `fixtures/extras.json`: dynamics, articulations, chord symbols, lyrics, title, tempo) fails on anything dropped but the expected losses (text `font-family`, `text-decoration`)
- **Subset blocks** (spec §6.2): m-kakijun's data are `/*@egatari-block strokes*/` (OFL, the notice comment before it) and `/*@egatari-block stroke-meta*/` (MIT), both declared in `build.subset` (an array) with key `char`, plus `glyphs`; `tools/subset-produce.mjs` is the stand-in producer (canonical `JSON.stringify` of the kept value, `_` members first, every byte outside the markers kept; records `subset: {keys, sha256}`); `tools/test-subset.mjs` (in test-all). あさ: 35.3 KB, the demo: 64.5 KB, full: 207.9 KB
- **Tiers** (owner decision, parts-tiers-2026-10-27 §1): README frontmatter `tier` (`standard` / `specialized` / `extra`) and, for specialized parts, `set` (`stats`, `math`, `maps`, `kokugo`, `english`, `music`, `business`, `tools`), checked by lint; the manifest gives every part `kind` (`element` / `library`) and element parts `tier` and `set`, plus `display`, `build` and `glyphs` when the part has them; CATALOG.md shows 段 (標準・専門（束）・特殊) per part and a "By tier" table. `series` stays for now
- **m-codetree** is shown as 文脈木 / Context tree (frontmatter `display`, README, CATALOG.md); its tag and folder are unchanged
- **Lint**: no warnings left: m-boxplot, m-heatmap, m-hissan, m-hist, m-kakijun and m-map-world forward their collected notes with a literal code per `ctx.report` call

#### m-score before 2.0 (as on the branch m-score)

- `m-score` (series music 音楽, purpose `music`; not in the free pack for now): music notation per step, with sound. The first user of build-time rendering (components 2.0 design §4.1): the author writes `abc` (ABC notation); the build renders it with abcjs (`add_classes: true`) and adds `abcSvg`, `abcMap` (`tempo` in quarter notes per minute; per note `cls`, `measure`, `pitch[]`, `beat` and `dur` in quarter notes, `box`; `beams` as lists of note indices; `arcs` `[{kind: "tie" | "slur", from, to, pitch?, n}]`, a tie per pitch, with the build tagging every drawn arc line `data-arc="n"`) and `renderer`; the part carries no abcjs. Until Studio has that build step the data is written inline as the build would (the demo carries `components/score/fixtures/*.json`, rendered with abcjs 6.7.2); data with `abc` only shows the placeholder. The SVG is not trusted: it is rebuilt from allowed elements and attributes only (no innerHTML or DOMParser; style, title, other colours, links and handlers dropped). `by="note"` (default; one note, chord or rest per step) or `by="measure"`; staff, clef, key and time signature from step 0; bar lines with the last note of their measure; elements found only by the build's tags, never by an abcjs class (`cls` stays in abcMap as the adapter's record): `data-note="i"` on each note and rest, `data-beam="k"` on each beam path (with the first note of `beams[k]`), `data-measure="m"` on each bar line (with the last note of its measure), `data-arc="n"` on each drawn tie or slur line (a tie with its `to` note, a slur with its `from` note); untagged elements show from step 0, and a note, beam or arc without a tagged element, or an unknown tag value, warns; a staff line is one child of the root svg. `events(k)`: one `note` per pitch (`vel` 0.7, a chord at one t), `dur` from beats and tempo, a pitch tied by a tie arc sounding on past the end of its step (through a chain of ties), rests and the tied pitch at a tie's `to` silent (so `[C-EG] [CEG]` sounds E and G again but not C). `names="solfa|abc|iroha|none"` (default none) under the noteheads at 26 px, from the frozen notehead boxes; chords top note first; a measure where any names collide puts all its names in a zigzag (odd notes on the upper row, even notes on the lower), other measures stay on one row. The current note in `--emph`, earlier ones `--fg`; under preview later notes at `--preview-opacity`. Readable layer 「楽譜：ド レ ミ ファ｜…」, drawing aria-hidden. Variant `light`. Demo: a scale, a rhythm exercise, かえるの合唱 (German folk song, public domain) by measure, and I–IV–V–I
- `tools/test-score.mjs` (in `tools/test-all.mjs`): m-score without a browser on the fixtures: the SVG reader keeps only allowed elements and attributes, abcMap errors, steps by note and by measure, events (pitch, dur, chords at one t, notes of a measure at their beat, rests and ties), which note each SVG element appears with (from the data- tags only, the same with every `abcjs-*` class stripped; untagged notes and beams, unknown and duplicate tags reported; the test-only fixture `fixtures/ties.json` has ties in a chord, a chain of ties, a tie and a slur from one note, a chord tie and a slur across a line break, and a tie on one pitch of a chord, checked against the classes abcjs writes on each line), sound per pitch from tie arcs, note names and their placement (the zigzag of crowded measures), the readable layer, and the demo carrying the fixtures unchanged
- `tools/score-fixtures.mjs`: the stand-in for Studio's build hook: renders the m-score fixtures and demo with abcjs (installed outside the repository, `ABCJS_DIR`), records `beams` and `arcs`, tags notes (`data-note`), beams (`data-beam`), bar lines (`data-measure`) and arc lines (`data-arc`) and drops the hidden duplicate line; `components/score/fixtures/ABCJS-ADAPTER.md` keeps what a producer must know about abcjs 6.7.2 (classes, the order abcjs draws arcs in, its quirks), none of which is in the part
- `tools/test-score-noclass.mjs` (in `tools/test-all.mjs`): the demo with every `abcjs-*` class stripped from abcSvg has the same steps, events, note names and DOM (mid-step, final, preview) as the demo as built, in a browser
- `tools/test-shape.mjs`: m-score's wrong-shape case (`abc` without the rendered `abcSvg` / `abcMap`)

### 2.0 alpha.2

Every element part but the six that draw math with `svgMath` moves to `egatariParts.define` (Egatari spec §6.1, §8.4 as of egatari-spec 71cb10c; design `components-2.0-design.md` §11; recipe `docs/c2-migration.md`). The pattern was piloted on m-bars and m-menu, then applied to the other parts in four parallel branches (c2-w1 … c2-w4). Studio does not host 2.0 yet: the migrated parts reach the pinned Studio through the test-only registry shim.

#### Summary

- **29 element parts at 2.0.0**, each byte-identical in DOM to its v1.13.0 version on its v1.13.0 demo and on its identity fixture, at every step (35 %, 70 %, end), in the talk and preview views and after a tour of every slide, but for the id rewrites listed in `ID_REWRITES` (`tools/test-c2-identity.mjs`): 39 decks (29 demos and 10 fixtures), 3117 frames, 3522 component DOMs, 18951 ids rewritten as allowed
  - m-bars, m-menu (pilots); m-curves, m-hist, m-boxplot, m-scatter, m-seq, m-sweep, m-heatmap (c2-w1); m-gendai, m-kobun, m-kanbun, m-syntax, m-codetree, m-hissan, m-kakijun (c2-w2); m-quad, m-kpi, m-keyboard, m-map-japan, m-map-world, m-predict, m-timer (c2-w3); m-compare, m-market, m-pie, m-numberline, m-tape, m-venn (c2-w4)
  - still 1.x (alpha.3, build-time `tex`, spec §6.2): m-collect, m-cycle, m-fishbone, m-flow, m-timeline, m-tree
- **New library parts 1.0.0**, the logic tests and other parts used through `DECK.<name>` or a class static: `hist-core`, `boxplot-core`, `heatmap-core`, `kanbun-core`, `codetree-core` (each with its CATALOG.md line)
- **Each migrated part's own changelog** (`components/<name>/CHANGELOG.md`, `## 2.0.0`) says what moved: warnings about the lesson's data or markup became `ctx.report(code, "[<name>] …")`, `DECK.ja` became `/^ja\b/i.test(ctx.lang)` read in `mount`, position events became `layout(ctx)` or work on `ctx.entered`, embedded variant and expression blocks gave way to `base.variant` and the `expr` part
- **Ids** (spec §6.1 Identifiers): `ID_REWRITES` holds plot `plot-1-0-0-clip<n>`, m-curves `curves-2-0-0-<n>`, m-heatmap `heatmap-2-0-0-legend-<n>`, m-venn `venn-2-0-0-<n>` (was `m-venn-<n>`), and m-kakijun `kakijun-2-0-0-clip-<n>` and `…<n>h` (was `m-kakijun-clip-<n>`)
- **Pack bytes**: `node tools/pack-bytes.mjs --base v1.13.0` shows +0 for every part but m-scatter, −2 bytes: its README says that a line outside the frame and a name with no room are told with `ctx.report` instead of `console.warn`
- **Registry shim** (test only): printing is not entering a slide (egatari-spec 71cb10c): while printing, renders and position events neither move the viewer's slide, bump its epoch nor set `ctx.entered`, so viewer input survives a print (`tools/test-predict.mjs` 49/49); a report's record, and a registry failure's, has the slide's index also when made before DECK lists the slides; a registry failure's record has `code: "error"` (spec §8.4; was `"registry"`) and keeps `phase: "registry"`
- **base 1.0.0, data-shape reports** in spec §8.4's vocabulary: `ctx.report(reportCode(kind), "[<name>] data (<kind>): <summary>")`, where `reportCode` maps `attr` and `attrJson` to `attr` and every other kind (`shape`, `missing`, `json`, `notText`, `empty`, `notLinks`, `noLinks`) to `data` (was the kind itself, without a prefix). Base's own warnings start `[base]` (was `deck.js:` and `[deck]`). `tools/test-base.mjs` checks a mismatch of each of the nine kinds
- **Lint**: the `window` / `globalThis` rule skips object-literal keys (m-codetree's `window` prop); `ctx.report` codes must be spec §8.4's (`data`, `attr`, `range`, `size`, `layout`, `theme`, `error`) and an element part's messages start with `[<name>]`, wherever these are string literals, and warns (without failing) about a computed code unless it comes from a known mapping helper (`reportCode`); the language test is `/^ja\b/i.test(ctx.lang)`, never `startsWith("ja")`
- **Tests**: `tools/test-c2-noreports.mjs` (new, in test-all): every migrated part's demo and every identity fixture play without any `ctx.report`, but for the reports a fixture lists as expected; `tools/test-shape.mjs` accepts a contained throw (`code: "error"`) only for the cases it names as meant to throw (m-compare's and m-venn's semantic cases, m-curves' and m-sweep's mount exceptions, m-hissan's `expr="12+"` and `3-5`); `tools/test-stats.mjs` and `tools/test-heatmap.mjs` read hist-core, boxplot-core and heatmap-core; the 1.x tests read moved statics through `partClass` (`static testing`) or the core parts

#### The pilots (m-bars, m-menu)

- **`m-bars` 2.0.0** and **`m-menu` 2.0.0**: `egatariParts.define({name, version: "2.0.0", requires: {base: "1.0.0"}, element})`, extending `base.MotionElement`, with `base.el` / `mtext` / `prog` / `lerp` / `previewOpacity` and `ctx` instead of `DECK`. Their DOM is byte-identical to v1.13.0 (below). README frontmatter `version: 2.0.0`
  - m-bars: an element too small for the bars is reported with `ctx.report("size", "[bars] …")` (1.x: `console.warn("m-bars: …")`); `ctx.preview` alone means the preview view (no `mode === "lecture"`)
  - m-menu: parses its cards' fragments itself (spec §9.1A: `#<key>`, `#<key>:<stepKey>`, legacy `#N`) against `ctx.slides`, and asks `ctx.visited(key)`; the visited marks are refreshed on the render where `ctx.entered` is true (1.x listened to DECK's `deck:pos`); `DECK.ja` → `/^ja\b/i.test(ctx.lang)`. Its style element is `menu-2-0-0-css` (was `m-menu-css`; spec §6.1 Identifiers; in `<head>`, not in the component's DOM). Out-of-range step keys: see the standards decisions below
- **The 1.x path**: until Studio hosts 2.0, `tools/studio.mjs` overlays a migrated part as the registry shim, the parts it requires and the part (`tools/parts.mjs` `c2Bundle`, guarded so that a page with several migrated parts loads each once). Every 1.x test then builds, plays and checks m-bars and m-menu through the shim's bridge; none had to be skipped. `tools/test-map-small.mjs` matches m-bars's size report instead of its old warning
- **Registry shim**: `ctx.entered` also follows DECK's `deck:pos`, so that a slide is entered again after the viewer was on a slide without 2.0 parts (found by the identity test's tour: m-menu's marks were not refreshed)
- **Lint**: a 2.0 part must not use `window` or `globalThis` either
- **Recipe** `docs/c2-migration.md`: the checklist for migrating a part (the define wrapper, base, variants and preview, helpers, reports, language, position events, navigation, errors, test exports, ids, README), how to check it, the six svgMath parts that wait for alpha.3 (m-collect, m-cycle, m-fishbone, m-flow, m-timeline, m-tree), and the points that need a standards decision

#### Tests

- `tools/test-c2-identity.mjs` (in `tools/test-all.mjs`): for each migrated element part, its v1.13.0 demo built twice with the pinned Studio — with the part's v1.13.0 `index.js`, and with the 2.0 part through the shim — and played the same way: every slide with components, every step at 35 % and 70 % of its length and at its end, in the talk and preview views, then after a tour that goes to every slide (viewer state such as visited marks). The components' outerHTML must be byte-identical at every frame, except plot's prefixed clip ids (none in these two parts). m-bars: 141 frames (174 component DOMs), m-menu: 15 frames (4 visited marks after the tour), and 3 frames on its fixture (6 visited marks, 6 cards refused). Also: the part is defined through the registry, no console error on either side, no report on its own demo
- `tools/test-dom-order.mjs`: also checks that a migrated part runs through the registry shim
- `tools/test-registry.mjs`: lint refuses `window` and `globalThis`

#### Standards decisions applied (egatari-spec b7520a8)

- **Report prefix**: each element class declares `static partName = "<folder>"`; base prefixes containment reports with it, else the tag without `m-`, else the whole tag. Lint: an element part declares it, equal to its meta name. m-bars and m-menu declare it
- **`ctx.slides`** entries are `[{key, title, steps}]` (`steps`: the slide's largest numbered step key, 0 if none, `concl` not counted); the shim bridges it from DECK (`_cstep − 1` with a conclusion, else `_max`). m-menu refuses a numbered step key above it, as `DECK.resolveFragment` did, so it matches 1.x again; `tools/fixtures/c2-identity/menu.html` checks 12 cards (valid, out of range, non-canonical, the concl step by number, legacy numbers, unknown, escaped, another file) after a tour. `ctx.slides` entries also carry `concl` (egatari-spec d2b2474), so m-menu refuses `#<key>:concl` on a slide without a conclusion, as 1.x did (the fixture has that case: 13 cards)
- **Ids a part writes itself**: renamed `<name>-<x-y-z>-…`, deterministic. `tools/test-c2-identity.mjs` has an explicit table `ID_REWRITES` (plot `plot-1-0-0-clip<n>`, m-curves `curves-2-0-0-<n>`, m-heatmap `heatmap-2-0-0-legend-<n>`); ids are matched where written or referred to (`id="…"`, `url(#…)`, `href="#…"`) and numbered by first appearance on both sides; nothing else may differ. Each rewrite is noted in the part's own changelog
- **Test exports**: real logic moves to a library part (`<name>-core`, exact version, its own catalogue line); otherwise `static testing = {…}`. Lint: no part reads `.testing`
- **Steps** depend only on attributes and content, never on ctx or the language (spec §8.4): in the recipe, with m-keyboard's `plan()` as the known case

#### Parallel migration

- **Derived lists**: the migrated parts are `migratedNames()` = `egatariParts.define` with an element and README `version: 2.x`; `tools/variant-sync.mjs` and `tools/expr-sync.mjs` drop a migrated part from `USERS` by themselves (a copied block left in one is an error), `tools/test-default-variant.mjs` and `tools/test-variant.mjs` keep testing every part with variants (`VARIANT_PARTS`); `tools/gallery.mjs` does not mark a part "changed" for its migration (gallery.html is back to its v1.13.0 content); `partClass()` reads 1.x and 2.0 parts without a browser for `tools/pack-bytes.mjs` and `tools/test-part-shape.mjs` (m-bars's shape was silently skipped after its migration; 35 shapes again)
- **Per-part changelogs**: a migrated part keeps `components/<name>/CHANGELOG.md` with a `## <version>` section (lint); m-bars and m-menu have theirs. Per-part identity fixtures: `tools/fixtures/c2-identity/<name>.html`
- Recipe `docs/c2-migration.md` updated with all of the above

### 2.0 alpha.1

Components 2.0 starts on the branch `c2-base` (Egatari spec §6.1 parts and their dependencies, as of egatari-spec 56061ac; design `components-2.0-design.md` §11). No element part changes behaviour: every `index.js` of the 35 components is unchanged, and Studio still sees exactly those 35. New library parts start at 1.0.0; migrated element parts will be 2.0.0 (alpha.2), and the catalogue 2.0.0 later.

- **Library parts** (`egatariParts.define` without `element`; dependency order shape → base → plot, and expr alone):
  - **`shape` 1.0.0**: the data-shape checker, Studio's `kit/shape.js` (`DECK.shape`) unchanged but for the wrapper; requires nothing
  - **`base` 1.0.0**, requiring `shape`: returns exactly `{MotionElement, el, lerp, prog, clamp, mtext, variant, previewOpacity}`. `MotionElement`, `el`, `mtext`, `lerp`, `prog` and `clamp` (DECK's `clamp01`) are copied from the pinned Studio's `kit/deck.js`; `variant(el, names?)` is `VARIANT.of` taking the names (default `el.constructor.variants`) instead of looking the tag up in `customElements`; `previewOpacity(el)` reads `--preview-opacity`, else 0.45. **Data shapes** (spec §6.1; players stop validating component data): `MotionElement` checks the part's `static shape` and json-prop shapes with `shape` before the part counts its steps or mounts, with deck.js's own check; on a mismatch `steps` is the `steps` attribute (else 0), `mount` calls `ctx.report(kind, message)` once and shows deck.js's `.m-error` placeholder (Japanese when `ctx.lang` is `ja`), and nothing is drawn. The direction is base → shape because shape is pure and needs nothing from base (no cycle), while base needs it in every element. Warning texts stay verbatim (`deck.js:`, `[deck]`) until alpha.2
  - **`plot` 1.0.0**, requiring `base`: `{Plot}`, Studio's `DECK.Plot` unchanged, drawing with base's `el` and `mtext` (for m-boxplot, m-curves, m-hist, m-scatter, m-seq, m-sweep in alpha.2)
  - **`expr` 1.0.0**: the safe expression evaluator of `tools/expr.js` (kept equal by `tools/expr-sync.mjs`, which now also writes it); `m-sweep` and `m-curves` keep their own copy until they move to 2.0
- **Per-part versions**: README frontmatter `version:` is required (lint); the 35 1.x parts carry `version: 1.13.0`. It is not pack-visible: `tools/pack-bytes.mjs` leaves the line out, as Studio's pack generator will (`--base v1.13.0`: +0 for every part). `tools/release.mjs` writes `version` into each manifest entry; a library part's entry is `{kind: "library", version, requires, license?, sha256, files}` (no tag). `package.json` keeps the catalogue version. CATALOG.md lists the library parts in a section of their own
- **Lint for 2.0 parts**: the define meta is plain values with an exact `version` and exact `requires` (no ranges); for an element part the registry name is the folder name (`bars`) and `element` the tag (`m-bars`); no `DECK`, `import` or `require`; every requirement is a part here at that exact version, with no cycle. A library part's README has `name` (the folder), `version` (the meta's), `kind: library`, `summary`, `requires` (as in the meta) and no demo. `tools/scan-code.mjs` allows `components/base/index.js` exactly its reads of static declarations (`constructor.steps`, `.props`, `.shape`, `.variants`, and one `var C = c.constructor`) and any class's own `constructor(){…}`; any other `.constructor` stays refused
- **Test-only registry shim** `tools/registry-shim.js` (never in a lesson or a release): `egatariParts.define` with the §6.1 behaviour (dependency order, forward references refused, `name@version` side by side, exact versions, each returned value frozen shallowly, failure of a part and its dependants with a text-equivalent fallback for elements), plus a bridge that lets the pinned Studio's DECK seek loop drive 2.0 element parts with the 2.0 ctx (`lang`, `slides`, slide key, `preview`, `entered`, `go`, `visited` → `DECK.visited`, `report`, `layout(ctx)`)
- **Containment in base** (spec §6.1 as of egatari-spec 48da212): `MotionElement` wraps the part's `steps`, `mount`, `render` and `layout` (and `duration`, `cues`). An exception never escapes to the player: the first is reported once per instance with `ctx.report("error", "[<name>] <phase>: <error>")` (`<name>` = the tag without `m-`; a throw from `steps`, `duration` or `cues`, which get no ctx, is reported at the next `mount`, `render` or `layout`), the element shows the `.m-error` placeholder (`data-part-failure="error"`) with its text equivalent (`aria-label`, else its own text), `steps` becomes the `steps` attribute (else 0), and the part is not called again. `layout` is wrapped only when the part has one. Handlers a part registers itself are not wrapped
- **Registry failures** (shim): a throw from a factory is caught at define time; the part stays undefined, and the console line says what happened and what follows (`[egatariParts] bars@2.0.0: factory: its factory threw TypeError: …; it is not defined, and the parts that require it fail too`). A dependant's own failure names the part it requires and that part's cause (`requires c2badlib@0.0.1, which failed (factory: its factory threw …)`), and each fallback element adds its own report (`code: "registry"`, `[<name>] <key> is not defined (…)`) to the shim's reports and DECK.componentErrors. A throw from `customElements.define` is caught too
- **plot clip ids** (spec §6.1 Identifiers): `plot-1-0-0-clip1`, `plot-1-0-0-clip2`, … (name and version, dots replaced, then plot's own module counter; deterministic). **A deliberate deviation from `DECK.Plot` parity**, which writes `clip1`, `clip2`, …: `tools/test-part-plot.mjs` allows exactly this (every clip id and `url(#…)` has the prefix; with it removed the markup equals `DECK.Plot`'s), and so does `tools/test-c2-identity.mjs`
- m-menu's fragment parsing (today `DECK.resolveFragment`) moves inside m-menu in alpha.2 (done; see above)
- `tools/studio.mjs`: `componentNames()` is the element parts; `libraryNames()` and `partNames()` are new (library parts are not overlaid into Studio). `tools/parts.mjs` reads a part's meta without running it and gives the dependency order

#### Tests

- `tools/test-registry.mjs`: resolver order, forward-reference refusal, two versions of base coexisting, exact-version matching and refusal of ranges, a factory throw leading to the fallback (and its dependants), element defined once, frozen values (a strict-mode write to a dependency fails, sloppy writes are ignored, the freeze is shallow), lint of 2.0 names; the library parts load in dependency order and expr equals `tools/expr.js`; in a browser, a 2.0 element part driven by DECK through the bridge (ctx members, no `ctx.deck`, `entered`, `report`, `go`, `visited`, `layout` then render), and a failing element part showing its text equivalent
- `tools/test-base.mjs`: the parity guarantee for alpha.2 — each base helper equals the pinned Studio's DECK version (`clamp`/`lerp`/`prog` on 1007 inputs with Object.is, including `prog(x, 0, 1)` ≡ `DECK.ease(x)`, `el` and `mtext` by outerHTML, `MotionElement` on 21 attribute/child cases with its warnings), `variant` equals `VARIANT.of` with the same warnings, `previewOpacity` equals the parts' own read; the data check gives DECK's record, placeholder, fallback steps and message on 20 cases (16 mismatches of every kind)
- `tools/test-part-shape.mjs`: `shape` ≡ `DECK.shape` text for text (check, describe, brief, gotOf, typeOf, near, dataLike) on the components' 30 declared shapes and 5 more, with altered data reaching every kind of mismatch (about 10,000 comparisons)
- `tools/test-part-plot.mjs`: `plot.Plot` ≡ `DECK.Plot` (SVG markup and returned values) on 24 boxes × options; clip paths numbered from `plot-1-0-0-clip1` by its own counter, the prefix being the one allowed difference
- `tools/test-registry.mjs`, containment (in a browser, through the bridge): a part throwing from `steps`, `mount`, `render` (two instances) and `layout` → exactly one `ctx.report("error", "[c2throw] <phase>: …")` per instance, one placeholder with the text equivalent, `steps` = the attribute or 0, the part not called again, DECK never sees an exception, no page error, and the other part and the slide's items are unaffected. Registry: the factory-throw message and console line, the dependant's message naming the cause, a thrown non-Error, `define` never rethrowing; in a browser, a dependant of a failing library part shows its text equivalent and has its own report

## 1.13.0 - 2026-10-27

### Added

- `m-heatmap` (series academic 数理・統計, purposes `compare`, `correlation`; paid packs only, not in the free pack for now): a grid of cells coloured by value, for confusion matrices, correlation matrices and attention maps. Child JSON `{"rows": [labels], "cols": [labels], "values": [[…]], "unit"?, "digits"?, "highlight"?: [[row, col] or [row, col, step]]}` (0-based; a row or column count that does not match the labels is an error and shows the placeholder). Colours are theme colours only, mixed with `color-mix(in oklab, …, var(--bg))`: `scale="sequential"` (default) from `--bg` to `tone` (`term` default, `emph`, `accent2`), `scale="diverging"` around `center` (default 0) with `tone` above and `lowtone` (`emph` default) below; `range="[lo,hi]"` fixes the scale (otherwise [min(0, smallest), largest], or symmetric around the centre). Cell colours follow the scale exactly (the colour is the data). Each cell's number is drawn in `--fg` or `--bg`, whichever has the higher computed contrast against that cell; where even that is under 4.5:1 (mid lightness) the number gets a 3 px halo in the other colour (`paint-order: stroke`). A legend bar on the right (min, centre, max). `normalize="row"` (proportions per row, confusion matrix; numbers `show="percent" | "count" | "both"`), `diag="on"` (diagonal outlined in `--fg`), highlights outlined in `--emph` (both over a `--bg` halo), `numbers="auto" | "on" | "off"`. Steps: `build="rows"` (one row per step; the default with `normalize="row"`), `"whole"`, `"cells"` (the grid, then one highlight per step; the default with highlights). Labels at 26 px or 24 px, never smaller: long column labels turn vertical (`rotate="auto" | "0" | "90"`), and when there are too many only every k-th label is shown, with a warning; above 12×12 the cell numbers turn off automatically, with a warning, and they turn off whenever they would need less than 24 px. Row labels, column labels, the legend and the empty grid show from step 0; under `ctx.preview` later cells and outlines at the theme's `--preview-opacity`. Readable layer: a `<table>` of the values (the standard visually-hidden pattern: absolute, 1 px, clip, overflow hidden; highlighted cells marked); the drawing is aria-hidden. Variants `fade` (0) and `sweep` (cells of a step from the top left, within the same step length)
- `m-map-world` (series social 社会, purpose `spatial`; not in the free pack for now): the countries and regions of the world, the companion of `m-map-japan` (docs/map-design.md). Equal Earth, central meridian 150°E (Pacific-centred only, map-design §6 2; the seam is at 30°W and a flow whose short way crosses it warns). Child JSON as in `m-map-japan`: `regions` (`id` = ISO alpha-3 / Natural Earth code / Japanese name, or `group` = the six regions 六州 from Natural Earth's `REGION_UN`; overseas parts are coloured with the region of their geography: the overseas departments and territories フランス領ギアナ → 南アメリカ州 and レユニオン → アフリカ州, while parts of a country's own territory stay with it: ハワイ州 and アラスカ州 with the United States in 北アメリカ州, カナリア諸島 (an autonomous community) with Spain in ヨーロッパ州; Antarctica is in no region, grey, and named 南極大陸 with `labels="all"`), `categories` (sets of countries with a legend, up to 4 series colours), `values` + `classes` (choropleth with a legend; classes as in `m-map-japan`), `points`, `flows`, `shapes`; `grid="equator|graticule"`; variants `fade` `sweep` `draw`; readable layer
- Territory and names (map-design §4.5, §4.8; a fixed property of the data): data from Natural Earth 5.1.1's Japan point-of-view admin-0, so 北方領土・竹島・尖閣諸島 are Japan (竹島・尖閣諸島・沖ノ鳥島・南鳥島 drawn as dots of Japan); 南樺太 (south of 50°N) and the Kurils from 得撫島 north are cut out of Russia as 帰属未定地 (`XUD`): ground-coloured, never coloured by a lesson, no name, with the four dashed boundary lines. Country names are the authorised-atlas names of `tools/map/atlas-names.csv` (15 differ from Natural Earth's `NAME_JA`: 中国, 韓国, 北朝鮮, 台湾, ホンコン, …; ヴ is written with バ行 as in the atlases, dependencies too: イギリス領バージン諸島, アメリカ領バージン諸島). Taiwan is coloured with China in country colourings (`regions`, `categories`) and by its own value in `values` (map-design §4.8.4)
- `tools/map/build-world.mjs` (with `atlas-names.csv` and `world.sha256`): builds the embedded data (Visvalingam 22 km, 2 km for Japan and 帰属未定地; data block 54,568 bytes) and checks the owner of key points on the source and the final geometry; `--cache <dir>` downloads outside the repository. `map-data-world` in `tools/test-all.mjs` checks the block's sha256
- `m-tree`: branch labels and a highlighted path (GA item 7, owner-approved via standards). Node `branch` puts text on the link from its parent (a probability, a condition, yes/no): 24 px `--fg`, on the link into the child, clear of the line and of other labels (`elbow`: the bend moves to 20 px from the parent and the label sits on the longer last segment, above it with `orient="right"`, beside it on the outer side with `down`; the level gap widens to fit the labels and `down` reserves their width beside the boxes; children are not folded into two rows; `straight`: beside the middle of the line on the outer side). Top-level `path: ["root", …, "leaf"]` (parent to child from the root; otherwise the placeholder) is highlighted in `--emph`: a 6 px line traced over the link, a 4 px frame around each box it reaches, and that link's `branch` turned `--emph`; by default one link per step after the tree's last step (the step count grows), or all links in turn within `pathStep`. `pathNote` (for example the product of the probabilities) appears beyond the last box (right of it with `orient="right"`, below it with `down`) at the box text size once the last link arrives; room for it is kept beyond the deepest level. The lecture view shows later steps' path at the theme's `--preview-opacity`. A tree without these fields renders as before (`tools/test-default-variant.mjs`). Demo slide 「確率の木：雨の日に遅れる確率」. Pack-visible bytes (`tools/pack-bytes.mjs --base v1.11.0`) +197 for `m-tree` (one README bullet, `branch?` `path?` `pathStep?` `pathNote?` in the shape summary; details in an `llm: omit` block); docs/conventions(.ja).md §2.2
- `m-flow`: decision nodes and loop-back edges for algorithm flowcharts (GA item 7, owner-approved via standards). Node `shape: "diamond"` draws a diamond inscribed in the node's `x` `y` `w` `h` (same tones, `class="box"`), and arrows are cut at its sides; yes/no go in the outgoing edges' `label` as before. Edge `loop` (`true`, `"left"`, `"right"`, `"top"`, `"bottom"`; `true` is `right` when the ends are stacked vertically, `bottom` when side by side) routes an edge back to an earlier node around the outside instead of straight through boxes: it leaves and enters at the middle of that side of both boxes and runs 34 px beyond every box between the two ends (right angles), drawn from its start with the arrowhead riding its tip; its `label` goes outside the long run (inside when outside would leave the figure), `amount` inside, and `pulse` dots follow the bends. Without these fields a lesson's DOM is byte-identical to v1.11.0 at every step in the talk and lecture views (checked on the v1.11.0 demo; m-flow has no variants, so `tools/test-default-variant.mjs` does not compare it). Demo slide 「1 から n までの和を求める手順」. Pack-visible bytes (`tools/pack-bytes.mjs --base v1.11.0`) −50 for `m-flow`: `shape:"diamond"`（判断） and `loop:true`（戻る辺） named in the node and edge bullets, the details in an `llm: omit` block, the shape schema unchanged; paid for by moving the colour bullet's history note (「v1.2.0 から。前は…薄かった」, not an authoring rule) into an `llm: omit` block
- `m-bars`: negative values and 100 % stacked bars (GA item 7, owner-approved via standards). **Negative values** (bars that are not stacked): the value axis includes 0 and the bars grow from a `--fg` zero baseline, downwards (leftwards with `orient="h"`) for negative values; ticks run both ways from 0 at the same interval and the 0 tick label follows the baseline; the range below 0 leaves room for the lowest bar's value label (40 px, or the label's width + 24 px across); value labels sit outside the bar end on its own side (above or right for positive values, below or left for negative ones), and so do series names. Before, a negative value drew no bar and its label fell below the axis; values that are all ≥ 0 render as before. **100 % stacked bars**: `stack="percent"` divides each group's values by the group's total, on a 0–100 % axis (ticks with %), with each segment's share as `digits`-digit % inside it, drawn only when its estimated text box (bold 24 px digit widths) fits inside the segment with at least 6 px on every side (ordinary stacks keep the v1.11.0 rule: under this rule the v1.11.0 demo would lose 「1.0」 and 「1.1」 of 卸 in 1 年目 and 2 年目, 31 and 34 px tall); the total at the bar end is not drawn (always 100 %). `stack` stays a `bool` prop (`"percent"` reads as true, so older releases draw an ordinary stack). Without these, a lesson's DOM is byte-identical to v1.11.0 at every step in the talk and lecture views (checked on the v1.11.0 demo; m-bars has no variants, so `tools/test-default-variant.mjs` does not compare it). Demo slide 「前の年からの増減と、答えの割合」 (both, side by side). Pack-visible bytes (`tools/pack-bytes.mjs --base v1.11.0`) −12 for `m-bars`: `"percent"` named in the stack bullet, negative values and the details in an `llm: omit` block, paid for by shortening the stack bullet's usage example

### Tests

- `tools/test-heatmap.mjs` (in `tools/test-all.mjs`): m-heatmap's scale mapping (sequential, diverging, centre, clamping), row normalisation, the per-cell text colour and halo over full ramps (no browser), label thinning and rotation, number sizes and steps; in a browser in the default, kokugo and business themes, cell colours equal the scale exactly, every cell's number ≥ 4.5:1 against its own cell or its halo (the halo case occurs and reaches 4.5:1 against the text), fills only theme colours, steps and highlight timing, numbers off above 12×12, thinned labels ≥ 24 px with warnings, and the readable table
- `tools/test-contrast.mjs`: a text with a 2–3 px halo (`paint-order: stroke`) counts against its halo colour
- `tools/test-shape.mjs`: m-heatmap's wrong-shape case (`data` instead of `values`); `tools/variant-sync.mjs`: m-heatmap in `USERS`
- `tools/test-map-world.mjs` (in `tools/test-all.mjs`): names equal the table; at 6 heights × 5 widths and two label settings, 北方領土 lies in Japan's land, the island dots, 帰属未定地 (white, in no coloured path even with Russia coloured) and its 4 lines are drawn, the readable layer lists them once; each region coloured alone colours exactly the places on its continent (overseas departments and territories by geography; Hawaii and Alaska with the United States, the Canaries with Spain in ヨーロッパ州; Antarctica in none); 南極大陸 is named with labels="all"; no name has ヴ; Taiwan with China / by its own value; XUD refused with a warning; small elements (no error, sizes ≥ 0, inside, text ≥ 24 px); the seam warning
- `tools/test-shape.mjs`: m-map-world's wrong-shape case; `tools/test-classes.mjs`: its generated 4- and 5-class deck uses 47 country codes for m-map-world

## 1.12.0 - 2026-10-26

### Added

- `m-syntax` (series english 英語, purpose `text-structure`; not in the free pack for now): English sentence structure for 中学・高校 English lessons, the English counterpart of `m-kobun` / `m-gendai`. Short marked-up text inside the element, one sentence per line, `= …` the Japanese translation of the sentence above. `[S …] [V …] [O …] [C …] [M …]` (also `O1` `O2`) mark the sentence elements: an underline under the words and the letter under it (28 px; colours `--series-1..4`, M `--muted`, the letter always carries the role); elements inside a bracket show in lower case (s v o c m) one row above, so the sentence's S V O C line up on one row. `{形 …}` `{副 …}` `{名 …}` mark phrases and clauses, drawn as ( ) < > [ ] (shape and name both carry the kind) with the name (形容詞句, 副詞節, …, 24 px) above the opening bracket; 句 or 節 is decided by a `[V …]` inside, or written (`{形節 …}`). Modifier arrows (`--emph`): `{形^ …}` to the word before the bracket, `tall^` to the next word, `{副^plays …}` to the nearest `plays` outside the bracket; overlapping arrows take separate lanes, arrows to one word are spread over its width. `boy[名]` parts of speech (`名 代 動 助 形 副 冠 前 接 関 間`), shown under the words with `pos="on"`. Steps: (parts of speech) → each element present, in the order S V O C M (shared by all sentences) → brackets (with the lower-case elements inside) → arrows → translation; `build="whole"` puts them all in one step, one after another; `yaku="false"` drops the translation step. Words are HTML in `var(--font-sans)` (36 px by default, never below 27; translation 28 px) and wrap between words; the space for brackets is kept from step 0 so the sentence never moves, underlines are cut per line and brackets stay beside their words across a wrap. Writing errors (unclosed or crossed brackets, unknown letters, kinds or parts of speech, an arrow head not found, a translation before any sentence), an arrow across lines and a sentence taller than the element are reported with `console.warn`. Lecture view: later steps at the theme's `--preview-opacity`. Readable layer (sr-only): sentence, elements, brackets, arrows, parts of speech, translation. Variants `fade` (0) and `draw` (underlines, brackets and arrows drawn as lines). README pack-visible 941 bytes (`tools/pack-bytes.mjs`)
- Series `english` (英語, a subject series like kokugo and music) in `tools/lint.mjs` (`SERIES`, `SERIES_LABEL`) and CONTRIBUTING. No new purpose: `m-syntax` declares `text-structure` like the kokugo parts (pending the owner's and standards' approval)

### Fixed

- `m-predict`, `m-timer`: viewer input follows egatari-spec §8.4 (881bf76): `ctx.reset` (a touched part entering a step) no longer clears the counts, the learner's prediction or the ±1 分 extension; it only drops focus inside the part. Viewer input is cleared only on the render with `ctx.entered`, or, with a player that never passes `ctx.entered`, when `deck:pos` shows the slide entered from another slide. With Studio main@03eaf06 (which resets touched parts on every step entry) a prediction or count clicked at step 1 used to be gone at the answer step. `m-timer` also no longer re-applies a stored `ctx.reset` when it redraws after ±1 分. Notes in the READMEs' `llm: omit` blocks only: pack-visible bytes +0 for both (`tools/pack-bytes.mjs`)

### Tests

- The tests pin Egatari Studio by commit instead of by tag: `tools/studio.json` holds the full sha (now `03eaf06` on Studio's `main`, was v0.4.3 `8419183`), and `tools/studio.mjs` fetches exactly that commit (shallow fetch by sha), checks `HEAD` and refuses a short sha. `EGATARI_STUDIO=` still uses a checkout of your own. The overlay goes to `vendor/components/<name>/0.0.0-test/`, the default in `components.lock.json`
- `tools/test-studio-check.mjs` (in `tools/test-all.mjs`): Studio's own checker (`kit/check.mjs`) on every demo; any error fails, R-narr-steps warnings are ignored (demos have no narration), other warnings are listed
- `tools/test-contrast.mjs`: the business theme's `--emph` known issue is gone (business 1.0.1 reaches 4.66:1); `tools/test-predict.mjs`: digits typed into a counter (Studio #69) are now tested
- `tools/test-predict.mjs` and `tools/test-timer.mjs`: real clicks with the pinned Studio (touch, next step, answer step keeps the value; a jump away and back clears it); `ctx.reset` keeps viewer input, `ctx.entered` clears it
- `tools/test-syntax.mjs` (in `tools/test-all.mjs`): reading the mark-up (words and punctuation, roles and O1/O2, lower case inside brackets, nested brackets and 句/節, arrows to the next / previous / named nearest word and their lanes, parts of speech, translations), every writing error's warning, the steps (order S V O C M, two sentences sharing a step, pos, yaku, build="whole"), and in a browser: the arrow ends on top of its head word and starts on its bracket's name, brackets between the right words, the clause's s above the sentence's S, underlines and brackets across a wrapped line, console.warn for errors and for an arrow across lines, the readable layer
- `tools/test-shape.mjs`: m-syntax's wrong-shape case (JSON instead of text); `tools/variant-sync.mjs` USERS: syntax

## 1.11.0 - 2026-10-26

### Added

- `m-keyboard` (series music 音楽, purpose `music`; not in the free pack for now): a piano keyboard for school music lessons. Child JSON `{"range": "C4-C6", "names": "solfa" | "abc" | "iroha" | "none", "cumulative": bool, "dur": s, "steps": [{"keys": ["C4", "E4", "G4"], "label", "t": [s per key], "tone", "dur"}]}`. `range` covers 1–3 octaves (12–36 semitones) and starts and ends on white keys; the part draws its own SVG keyboard: white keys as rectangles, black keys 0.58 wide and 0.62 long, on top, centred as on a real keyboard (the C–E group split into fifths and the F–B group into sevenths: C♯/D♯ and F♯/A♯ lean outwards, G♯ is centred). White-key names under the keyboard (ドレミファソラシ, CDEFGAB or ハニホヘトイロ); black-key names (ド♯ / C♯ / 嬰ハ, レ♭ / D♭ / 変ニ) only on lit keys, above the keyboard (a second row when two would touch). Each step lights its keys in `--emph` (or the step's `tone`) with a filled dot; a lit black key keeps its dark rim around the coloured inside; `cumulative: true` keeps earlier steps' keys lit, faded, with a ring instead of the dot (never colour alone). Per-key `t` staggers a scale or arpeggio, equal `t` is a chord. `events(k)` (spec §8.4 "Component sounds"): one `note` per key, `pitch` the key name, `vel` 0.7, `dur` from `dur` (step, then top level) or else to the next later `t` (0.8 s for the last); `duration(k)` reaches the end of the last note. Sound is never the only carrier: the lit keys show the same. Step labels 30 px above the keyboard. The lecture view (`ctx.preview`, or `ctx.mode === "lecture"` from older players) shows later steps' keys faint without the dot, at the theme's `--preview-opacity` read with getComputedStyle (spec §8.4 "Answers under preview"; 0.45 only when the variable is missing). The part has no controls. Variants `light` (0, the light fades in), `press` (the key dips 4 px and comes back), `rise` (the light fills the key from the bottom), all within 0.3 s and within the note. Range, key-name and `t`-length errors show the placeholder
- Series `music` (音楽, a subject series like kokugo) in `tools/lint.mjs` (`SERIES`, `SERIES_LABEL`) and CONTRIBUTING; purpose `music` (「音楽（音の高さ・和音・リズム）」 / "Music (pitch, chords, rhythm)", `tile: "none"` like `text-structure`, icon key `music`) in `purposes.json` and docs/conventions(.ja).md §4. `tools/lint.mjs` now also fails when a series has no label
- `tools/test-keyboard.mjs` (in `tools/test-all.mjs`): m-keyboard's key geometry without a browser (black-key centres 0.9, 2.1, 3+6/7, 5, 3+22/7 in white-key widths, width 0.58, over the line between their two white keys, the same offsets in every octave and from a range starting on D), key names (solfa, abc, iroha with 嬰・変, none, ♯ and ♭, E♯/B♯/F♭/C♭ refused), the events per step (a chord at one t, a scale with increasing t, pitches, dur to the next t or 0.8 s, step dur and top-level dur, the step length), the key state per step and time (current, cumulative, and the lecture preview: later steps faint, the current step's unlit keys and keys lit now not marked) and the range errors (one key, not key names, black ends, under 1 or over 3 octaves, backwards)
- `tools/test-keyboard-preview.mjs` (in `tools/test-all.mjs`): m-keyboard's lecture preview in a browser: later steps' keys faint without the dot at the theme's `--preview-opacity` (0.45 when missing; 0.3 when set), also with `ctx.mode === "lecture"`, keys lit now unchanged, nothing without preview
- `tools/test-shape.mjs`: m-keyboard's wrong-shape case (`notes` instead of `keys`)
- `m-timeline`: project-plan (Gantt) features, as an extension of the timeline (standards decision, owner-approved; not a new part). Node `after: ["id", …]` draws a finish-to-start arrow (`--muted`, 3 px, right angles) from the end of each predecessor to the start of the dependent item, in the step where the dependent item appears, drawn while it appears; vertical runs are placed so as not to cross other bands or their names where that is possible; a dependent that starts on its predecessor's end day is entered from its edge near the start. With any `after`, each item of a lane gets its own row (author order). Node `progress` (0–100) fills the band from its start in a stronger tone, with the % after the name when it fits (24 px). Attribute `today="2026-11-02"` draws a vertical `--accent2` line with 今日 / Today (with periods only). Attribute `unit="day" | "week" | "month"` chooses the axis ticks: labels at the finest interval whose 24 px labels do not overlap, short unlabelled ticks between, weekends shaded lightly in day mode; without `unit` the ticks are as before. A lesson that uses none of these renders as before (`tools/test-seed0.mjs`). The today line is drawn beneath the bars and their names, so it never strikes through bar text. Demo slide 「アプリ開発の工程表（架空）」. Pack-visible bytes (`tools/pack-bytes.mjs`) +278 for `m-timeline` (README one bullet, the `unit` / `today` prop docs, `after?` `progress?` in the shape summary; details in an `llm: omit` block)
- `tools/pack-bytes.mjs`: the pack-visible bytes of each component (README outside `llm: omit` without lines about demo.html, examples/, tools/ or the motion-components skill; frontmatter name, summary, steps; each prop's type, default and doc; the shape summary), at a git ref or the working tree, with `--base <ref>` for the difference to report in release notes
- `tools/test-timeline-gantt.mjs` (in `tools/test-all.mjs`): arrows start at the predecessor's end and end at the dependent's start with right angles and without crossing bands, the progress fill is progress % of the band, the today line sits at the date's position, and day / week / month tick labels do not overlap and stay at 24 px (the demo's plan and four made-up cases, including `orient="v"`)
- `m-kakijun` (series kokugo 国語, purpose `process`; not in the free pack for now): stroke order (書き順) of kana. `text="あさ"` (ひらがな・カタカナ, 濁音・半濁音, small kana, ー; 166 characters), one step per character with its strokes drawn one by one within the step (about 0.6 s a stroke, scaled by its inked length; `per="stroke"`: one step per stroke; cues at each stroke start). The shapes are derived from strokesvg (Klee One), SIL OFL 1.1: `data/kana/strokes.ofl.json`, embedded verbatim (its `_license` first) in index.js as the only thing between `/* BEGIN OFL-1.1 data … */` and `/* END OFL-1.1 data */`; the part's licence is `MIT AND OFL-1.1` (README `license:`, manifest `components.kakijun.license`), with `OFL.txt`, `LICENSE-strokesvg.txt` and `strokes-CHANGES.md` in the part's folder and a `NOTICE` entry (Studio inlines only a part's index.js, so a separate data file cannot ship yet). Each stroke is drawn as strokesvg does (`data/kana/proto.html`): a round brush along the centreline, clipped by the stroke's own outline, advanced by dash offset, no fleck behind the start; finished strokes in full, nothing of a later stroke early. `grid="cross" | "none"` (box with dashed 十字 guides), `ghost` (unwritten strokes faint), `nums` (circled stroke numbers at each start, 24 px, placed off each other, off the ink and without crossing leaders), `ends="on"` (とめ・はね・はらい at each end, 24 px, with a dotted leader when moved away), `writing="tate"` (top to bottom, columns right to left, boxes of a column touching; small kana in the upper-right quarter, lower-left in horizontal writing; a small kana's numbers and ending labels stay inside its own square on the empty side, and other characters' labels keep out of it; a warning when they cannot fit), `size`. A character without data warns and is drawn plainly in the theme font. The drawing is aria-hidden; accessible name 「あさ（書き順）」 and a readable layer (characters, stroke counts, endings) in real kana. Under `ctx.preview`, later steps at the theme's `--preview-opacity` (0.45 without it). Variants `draw` (the default, first), `pen` (no fade: the order and direction are the content); the chooser is the seedless one. The part is about 210 KB (the shapes about 175 KB) Without numbers and ending labels (`nums="off"`, no `ends`), the margin around the boxes shrinks from 36 to 8 px.
- `tools/kana-embed.mjs`: writes `components/kakijun/index.js`'s two data blocks (kakijun-data, MIT: count, ends, place and each stroke's inked length from `data/kana/kana.json`; the OFL-1.1 data between `/* BEGIN OFL-1.1 data … */` and `/* END OFL-1.1 data */`: `data/kana/strokes.ofl.json` verbatim) and copies the licence files into the part's folder; `--check` compares them
- `tools/test-kakijun.mjs` (in `tools/test-all.mjs`): both embedded blocks equal the data files (the OFL block verbatim, `_license` first) and the licence files are in place; for all 166 characters the final state covers 100 % of the outlines and nothing outside them, and in the middle of a stroke the ink stays inside the outlines drawn so far (no bleed); small kana inside their quarter in both writings, and their labels inside their own square on the empty side; the OFL-1.1 data markers and the manifest licence; steps, unknown characters, the accessible name and readable layer in real kana
- `NOTICE`: lists the licence of m-kakijun's stroke shapes (SIL OFL 1.1) next to the repository's MIT licence; README.md / README.ja.md say that `components/kakijun/index.js` contains an OFL-1.1 data block
- README frontmatter `license:` (optional SPDX expression, `MIT AND <id>`; checked by `tools/lint.mjs`, the licence text must be in the part's folder) goes into manifest.json as `components.<name>.license` (`tools/release.mjs`)

### Changed

- **Visible change: preview views.** In the lecture or preview view (`ctx.preview`, or `ctx.mode === "lecture"` from the current bundled player) every component except `m-predict`, `m-hissan` and `m-timer` now shows its later steps faintly, at the theme's `--preview-opacity`; 13 components do so for the first time and the others change how faint they are (details below). Talk, learn and video views are unchanged
- `m-predict`, `m-hissan`: **visible change.** Under preview they no longer show anything ahead: no later step is drawn faintly, so the answer (`m-predict`) and the digits still to be computed (`m-hissan`) appear only at their own step. Lessons pinned to v1.10.0 or earlier keep the faint later steps
- Answers under preview (egatari-spec §8.4, Egatari Player P1): **visible change, in the lecture or preview view only** (`ctx.preview`, or `ctx.mode === "lecture"` from the current bundled player); normal rendering is byte-identical. Every component now draws the content its later steps would add, in its final state, at the theme's `--preview-opacity` (read with getComputedStyle on the element; 0.45 only when the variable is missing), with controls inert for that content; the current step renders as usual. Newly previewing: `m-bars` (later bars that fit the current axis), `m-codetree` (the later codewords' pixel cells and bit brackets; not the tree paths, whose window moves each step), `m-collect` (the summary boxes), `m-curves`, `m-flow`, `m-gendai`, `m-kanbun` (訓点, reading-order numbers and arcs, 書き下し文), `m-kobun` (slashes, part-of-speech labels and 現代語訳; the text keeps its colour until its step), `m-kpi`, `m-market`, `m-quad`, `m-seq` (the final curve and later dots), `m-sweep` (the curves for later values). Components that already previewed read `--preview-opacity` instead of a fixed 0.45 (`m-boxplot` `m-cycle` `m-fishbone` `m-hist` `m-map-japan` `m-numberline` `m-pie` `m-scatter` `m-tape` `m-timeline` `m-tree`), `--lecture-dim` (`m-compare` `m-venn`) or 0.28 (`m-menu`, whose faint cards are no longer clickable or focusable); `m-numberline` and `m-tape` also honour `ctx.preview`. Exempt: `m-predict` (the answer), `m-hissan` (the digits are the computation) and `m-timer` (time ahead is not content) declare `static preview = "none"` and show nothing ahead (`m-predict` and `m-hissan` no longer show later steps faintly); `tools/lint.mjs` checks the flag and `tools/release.mjs` writes it to manifest.json as `components.<name>.preview: "none"`. Authors hide a particular answer with `data-preview="none"`, honoured by the player. New `tools/test-preview.mjs` (in `tools/test-all.mjs`); docs/conventions(.ja).md §1.2. Pack-visible README text: `m-cycle` `m-fishbone` `m-pie` `m-scatter` `m-timeline` `m-tree` +5 bytes each (「薄く（0.45）」 became 「テーマの薄さで」); all other README notes, including the parts whose preview is partial (`m-bars` `m-codetree` `m-kobun` `m-seq` `m-sweep`), are in `llm: omit` blocks (pack-visible bytes unchanged)
- No lesson seed (egatari-spec 28d8801, spec §8.4; Studio no longer writes `data-egatari-seed`): a part's variant is its `variant="<name>"` attribute when it names one of its variants, otherwise the **first** name in `static variants`. `tools/variant.js` drops the seed steps (the component's `seed` attribute, the lesson's `data-egatari-seed`, the hashing and the seeded generator; `VARIANT` now has only `of`), re-synced into every part with variants (17, and `m-kakijun`, merged after it). **No visible change for lessons without a seed**: seed 0 always gave the first variant, checked for every part (boxplot, compare, cycle, fishbone, hissan, hist, keyboard, kpi, map-japan, numberline, pie, predict, scatter, tape, timeline, tree, venn), and no part read the seed elsewhere. A lesson that carried a non-zero seed and pins v1.10.0 or earlier keeps its look; moved to this release, its parts without `variant` show their first variant. `seed` and `data-egatari-seed` are ignored without a warning; an unknown `variant` still warns
- `tools/test-seed0.mjs` becomes `tools/test-default-variant.mjs` (same comparison: each part's demo, built with the last release's index.js and with the current one, must be pixel-identical; the default is now "the first variant" rather than "seed 0"). `tools/test-variant.mjs` checks every part with variants: nothing written gives the first variant, `seed` and `data-egatari-seed` are ignored, each name selects itself, an unknown name warns
- READMEs of `m-compare` `m-cycle` `m-fishbone` `m-kpi` `m-pie` `m-scatter` `m-timeline` `m-tree` `m-venn`: 「書かなければ資料のシード値（`data-egatari-seed`）で選ばれる」 became 「書かなければ最初の見せ方」 (pack-visible bytes −43 each). The variants slides of 13 demos say 「→ 書かなければ最初の見せ方（fade）になる」 (`m-kpi`: count); `m-hist`'s demo drops 「見せ方はシード値で選ばれる」. docs/conventions(.ja).md §1 (variants without a seed; §5 item 1 withdrawn), CONTRIBUTING(.ja), docs/input-components.ja.md

### Fixed

- `.gitattributes`: `data/** -text`, so a Windows checkout keeps `data/kana/` byte-identical to the copies in `components/kakijun/` (`tools/kana-embed.mjs --check` failed there)
- `m-tree`, `m-venn`, `m-numberline`: the same step could come out with tens of different edge pixels (rounded box corners, circles, arcs) depending on how often it had been drawn before, so Egatari Studio's determinism check, its call-order check and test-step-reset failed now and then on CI's Linux and Windows (#1101). The DOM was always the same: Chrome draws an SVG shape that is rasterized again without being rebuilt (because something near it changed) with a different outline from its second raster on, on a software GPU, and how often that happened depended on the frames painted between calls. `render` now rebuilds the part's shapes at its end (the same attribute values; the DOM and a single render's pixels are unchanged). m-tree and m-venn had this since their first release (v1.9.1 behaves the same)
- `tools/test-raster-history.mjs` (in `tools/test-all.mjs`): for each demo step of the three parts, the pixels after the step was drawn again several times and after a click with ctx.reset equal those of a fresh draw
- `m-numberline` demo: the 2本の数直線 slide overflowed the slide body by 47 px in Egatari Studio's checker (the part needed 478 px with arcs on both lines). It now shows the ×2/3 arc on the price line only, at 440 px; the part is unchanged
- The same step left a different DOM depending on the calls before it (docs/contract.md §3; Egatari Studio's harness now compares the component DOM byte for byte between two renders of the same state). Drawing is unchanged. `m-cycle`: a hidden arrowhead kept the `transform` of an earlier render (demo slide 3, step 4); render now removes it. `m-codetree`: colours were written with `style.fill = …` (serialised as `fill: var(--muted);`) next to `DECK.el`'s `fill:var(--muted);`, so the `style` text depended on the history; render now writes the `style` attribute in `DECK.el`'s form. A hidden run swatch is reset to its `x="0"` instead of losing `x`, which had moved the attribute. `m-seq`, `m-sweep`: the faint curves' `stroke` is written the same way (same `style.stroke` issue). `m-seq`: the mark line and its label go back to x = 0 on steps without a mark instead of keeping the previous step's position. `m-hist`: the frequency polygon drops `stroke-dashoffset` with `stroke-dasharray` when it is not being drawn in (`grow`). `m-map-japan` (`variant="draw"`): areas and lines not yet shown get the same outline, fill and dash attributes as at the start of their draw, instead of keeping an earlier render's. `m-menu`: each render writes the card's `style` as one string after the author's own, and `tabindex` / `aria-hidden` in a fixed order (with `style.pointerEvents` and toggled attributes, the attribute text and order depended on the steps shown before)
- `tools/test-dom-order.mjs` (in `tools/test-all.mjs`): for every part's demo, every slide and every step k at its end, in the talk and lecture views, the components' DOM (outerHTML, byte for byte, no tolerance and no pixels) after seeking straight to k on a fresh deck equals the DOM after then seeking k+1, 0 and k. It caught the seven parts above

## 1.10.0 - 2026-10-26

### Added

- `m-numberline` (series academic 数理・統計, purpose `compare`; not in the free pack for now): number line. `lines` (1 or 2; `from`, `to`, `step`, `sub`, `label`, `unit`, `labels: "all" | "ends" | "none" | [values]`; by default both line ends are always labelled and only the generated labels between them are thinned, never a label the author named); values are numbers or fractions written `"1/3"`, computed exactly and drawn as stacked fractions (numerator and denominator 24 px), negative numbers with the minus sign (−). `marks` (`dot`, `open`, `box` = □), `jumps` (arcs with arrowheads, either direction; nested arcs are raised above the inner arc and its label), `ranges` (`incl: [bool, bool]`, a missing end runs to the edge with an arrow; overlapping ranges at stacked heights, the shared part drawn thick on the line and shaded), two lines aligned at 0 (比例数直線) with `link` (dashed correspondence lines, or an arrow with a label such as 「×3」), `magnify` (an interval grows into a longer line drawn below, with funnel lines; 10 subdivisions by default; a second entry magnifies the first, 0.1 → 0.01; the motion is a part effect, the same in both variants). `build` orders the kinds (default `ticks,marks,links,jumps,ranges,magnify`, one item per step) or `whole`; an item's `show` sets its step. `arrow="on"`. Variants `fade`, `draw`. The draft name `zoom` became `magnify` (m-bars already has `zoom`)
- `m-tape` (series academic, purposes `part-whole`, `compare`; not in the free pack for now): tape diagram (テープ図) and line-segment diagram (線分図, `kind="line"`). `rows: [{label, segs: [{v, label, unknown: "?" | "□"}]}]` on one shared scale (an unknown segment still has its `v`; other `unknown` values warn and draw "?"), `brace: [{row, from, to, label, side: "above" | "below"}]` over segment numbers (nested braces stacked), `times: [{from, to, label: "2 倍"}]` between rows (drawn at the rows' left ends, which always line up). `build="steps"` (rows, then braces, then arrows, one per step), `rows` (annotations with their row) or `whole`; `show` per item. Variants `fade`, `grow`
- `tools/test-numberline.mjs` (in `tools/test-all.mjs`): m-numberline's geometry without a browser: fractions and decimals, tick positions and labels (common denominator, no trailing zeros, the minus sign), sub-ticks, two lines aligned at 0, splitting labels into text and stacked fractions, label thinning (line ends, named labels and □ marks are never dropped), range and jump levels, the shared part of ranges, arc heights
- `m-hissan` (series academic 数理・統計, purpose `process`; paid packs only, not in the free pack for now): written column arithmetic (筆算) as taught in Japanese elementary school. The author writes only `expr` (`487+356`, `1003-457`, `38×24`, `851÷23`, `3.6×2.4`, `7.56÷1.8`; `*` and `/` accepted) and the part computes and writes every step. + and −: one step per place from the ones, くり上がり as a small 1 in the column it goes to, just above the answer line (`carry="top"`: above the first number), くり下がり as a slash, the reduced digit small above and the borrowed 1 at the left shoulder of the receiving digit (beside its reduced digit when it has one, reading 「12」), chained through zeros as in the textbook (1003−457), leading zeros of the answer not written, decimals aligned at the point with zeros appended where the first number is short. ×: one partial product per multiplier digit (`fine="on"`: digit by digit with small carries), shifted by place, the zero row of a multiplier skipped, trailing zeros of integers set out to the right and brought down (340×26), decimals multiplied as integers and the point placed by counting both factors' decimal places (labels and numbered arcs), trailing zeros after the point struck. ÷: the Japanese layout (divisor, 「）」, bar, quotient above), the quotient starting above the first digit where division is possible, rounds of たてる・かける・ひく・おろす (`per="round"`, default: one step per quotient digit, the step name changing within the step; `per="phase"`: one step each), `kari="on"` (for the first round whose estimate is off, the divisor rounded to the nearest ten (23→20, 27→30): each try written, multiplied (and subtracted when too small; a too-big product wider than the partial dividend, such as 126 under 99, is given in the words only so that no column is reserved), crossed out and corrected by 1 with words saying why: 「ひけないので、1 小さくする」 or 「あまりが 27 より大きいので、1 大きくする」), a decimal divisor's point moved with arrows and the dividend's moved the same (zeros appended), the quotient's point above the moved point, `rem="on"` (the remainder read at the dividend's original point: 7.5÷2.3 = 3 あまり 0.6) or `digits` decimal places (integers default to the remainder; decimals without `digits` run until exact within the slide body's height, with a warning if they do not end). `build="steps" | "whole"`, `focus` (a tint on the place or row being worked), step words beside the figure (`words="off"` hides them). All SVG text (52 px digits, 26 px small marks, nothing below 24 px), no KaTeX. Variants `fade`, `draw`
- `tools/test-hissan.mjs` (in `tools/test-all.mjs`): about 20,000 checks over a sweep of exercises (2–4 digit + and −, borrowing across zeros, 2–3 digit × 1–2 digit with and without `fine`, decimals × decimals, ÷ by 1- and 2-digit divisors with and without remainders and to `digits` places, decimal ÷ decimal, 仮の商 rounds too big and too small by 1 and by 2): the written answer, partial products, rounds (P − q×d = r) and remainders reproduce exact arithmetic, and every digit stands in the column of its place, the quotient digits above the right dividend digits
- `tools/test-shape.mjs`: a part whose data are attributes only can give its whole element as the wrong-shape case (`m-hissan`: `digits="2けた"`); `m-hissan` expressions that are not one calculation and negative differences show the placeholder

### Changed

- Previewing later steps (egatari-spec §8.4): it is now a flag, `ctx.preview === true`, and `ctx.mode` is "talk" | "learn" | "video". The 13 components that showed later steps faintly when `ctx.mode === "lecture"` (`m-boxplot` `m-compare` `m-cycle` `m-fishbone` `m-hist` `m-map-japan` `m-menu` `m-pie` `m-predict` `m-scatter` `m-timeline` `m-tree` `m-venn`) now test `ctx.preview || ctx.mode === "lecture"`, so they work with the current bundled player and the next one (`m-predict` also keeps `preview` in the context it re-renders with after input). Drawing is unchanged in every mode the pinned Studio v0.4.3 passes. READMEs, docs/conventions(.ja).md and docs/input-components.ja.md say `ctx.preview` instead of `?mode=lecture` / `lecture`. Pack-visible README text: `m-cycle` `m-fishbone` `m-pie` `m-scatter` `m-timeline` `m-tree` −2 bytes each; the other changed lines are in `llm: omit` blocks (pack-visible bytes unchanged)
- `m-timer`: **visible change.** The built-in Japanese label at the end of a phase is now 「時間」 (was 「時間です」): slides are written in plain style, and Egatari Studio's checker flagged it (R-style). Lessons that set `labels.done` (or the old `done`) are unchanged; lessons pinned to an earlier version keep 「時間です」. English unchanged. `m-timer` has no variants, so `tools/test-seed0.mjs` does not compare it
- `m-predict`: **visible change.** The −1 / +1 buttons and the count field use 27 px text (was 26 px). Egatari Studio's checker requires at least 26.6 px for HTML text outside tables and figures (`smallText`, R-fit) and flagged the buttons on every slide. Buttons and field keep their size (60 × 48 and 80 × 48 px). `tools/test-seed0.mjs` compares `m-predict` with releases before 1.10.0 with its controls hidden (the drawing must still be pixel-identical)
- `m-timer`: the +1 min / −1 min buttons use 27 px text (was 26 px), for the same checker rule. They appear only when the player passes `ctx.extend` (not in the pinned Studio v0.4.3), so no demo or test screenshot changes; button size unchanged (at least 112 × 52 px)

### Fixed

- Demos flagged by Egatari Studio's checker (Studio 77588a4, `kit/check.mjs`): `m-boxplot`'s first conclusion line was 36.5 units long (limit 35, R-concl), now 「→ 小さい順に並べ、中央値と前半・後半の中央値（四分位数）で箱にする」 (34.5); `m-predict`'s body ran 9, 7 and 17 px past the conclusion line on its three slides (R-fit), the elements are now 390, 440 and 2 × 210 px high (were 400, 450, 2 × 220); `m-timer`'s 「時間です」 (above); `m-timer`'s second demo slide sets `labels` in plain style, 「合図で始める」 and 「そこまで。次へ進む」 (were 「合図で始めます」 and 「そこまで。次へ進みます」; the checker only sees the final state, so it did not flag them)

## 1.9.1 - 2026-10-25

### Changed

- README text only, no code or behaviour change (Egatari Studio's free ja kokugo pack, with `m-predict` added to its core, was 40.2 KB against the 40 KB cap): `m-kobun`'s section 「押すと出る札」 (a player interaction) and, in `m-kanbun`, the line on the 明朝 font and the console warning for `不` without `{=ず}` move into `llm: omit` blocks. They stay for human readers. Pack-visible text: `m-kobun` −645 bytes, `m-kanbun` −163 bytes

## 1.9.0 - 2026-10-25

### Added

- `m-hist` (series academic 数理・統計, purpose `spread`): histogram (柱状グラフ), frequency polygon (度数折れ線) and dot plot (ドットプロット). Data: raw `values` with `bins: {start, width}` (the part counts; classes are 以上・未満) or a frequency `table: [{from, to, count}]`; up to 2 `series`, drawn overlaid (solid and dashed outlines). Attributes: axes as `m-curves` (`xr yr xt yt xf yf xl yl`), `unit`, `digits`, `polygon` / `relative` / `cumulative` (`"on"`), `kind="bars" | "dots"`, `marks="mean,median,mode"` (labelled vertical lines, one step each), `build="whole" | "values" | "bins"` (`values`: the values drop into their classes one at a time, the step kept to about 3 s). Variants `fade`, `grow`. Mean, median and mode are computed exactly from the values (from a table: Σ class mark × count ÷ n, the median class, the modal class mark)
- `m-boxplot` (series academic, purposes `spread`, `compare`): box plot built like the textbook procedure (`build="steps"`: sorted values → 中央値 → 第1・第3四分位数 → box → whiskers 最小値・最大値, with the values printed and, for one group, the sorted row with the positions framed), or `build="whole"` (one group per step). `groups: [{label, tone, values | five}]`; `orient` `h | v`; `method="jp"` (default: the median of each half, leaving out the median when n is odd; 中2・数学Ⅰ), `inc`, `exc` (spreadsheet QUARTILE.INC / QUARTILE.EXC; the README notes compare them on a worked example); `outliers="on"` (1.5 × IQR fences); `dots="on"`. Variants `fade`, `draw`
- `tools/test-stats.mjs` (in `tools/test-all.mjs`): the statistics of both parts on textbook examples (odd and even n, several modes, no mode, classes at boundaries, the frequency-table mean / mode / median class, quartiles by jp / inc / exc, fences)
- `tools/test-contrast.mjs`: shapes a part marks with `class="outline"` (m-hist's bars; the second group is dashed over the first) must reach 3:1 against what is around them (WCAG 1.4.11), in all three themes
- `purposes.json`: the `spread` tile's examples are now 「ヒストグラム・箱ひげ図・ドットプロット」 / "histogram, box plot, dot plot"

## 1.8.0 - 2026-10-25

### Changed

- `m-map-japan`: **the default drawing changes** (owner's decision, docs/map-design.md §5.3.1). The 小笠原諸島 inset (鳥島・父島・硫黄島・沖ノ鳥島・南鳥島) is no longer drawn by default; the main map is laid out without it (it is larger only where the inset limited the width; at the demo's 440 px height the map is height-limited and keeps its size, centred). The new attribute `islands="all"` (default `main`) brings the inset back, and then its 沖ノ鳥島 and 南鳥島 are always named (in the nearby sea with a leader line if needed); if even that cannot fit, the whole inset is left out with a `console.warn` instead of being shown unnamed. The 南西諸島 inset (沖縄県, 尖閣諸島) stays. 北方領土・竹島・尖閣諸島 are drawn at every size; `layout="true"` draws every island at its true position and names 竹島・尖閣諸島・沖ノ鳥島・南鳥島・父島・硫黄島 (the last two with a warning if they cannot fit). The readable layer now always lists the islands drawn (北方領土, 竹島, 尖閣諸島, and 沖ノ鳥島・南鳥島 when drawn; 父島・硫黄島 in `layout="true"`). Lessons pinned to v1.7.x keep the v1.7.x drawing. `tools/test-seed0.mjs` skips m-map-japan against baselines older than v1.8.0 (approved change)

### Added

- `m-map-japan`: demo slide 「日本の範囲（本当の位置）」 with `layout="true"` and the four extremities (択捉島・南鳥島・沖ノ鳥島・与那国島, coordinates from 国土地理院「日本の東西南北端点の経度緯度」), and `islands="all"` on the population slide. README: one pack-visible sentence pointing to `layout="true"` for the extent of Japan, its extremities and the EEZ; the island rule in the implementation notes. `tools/test-map-territory.mjs` (in `tools/test-all.mjs`): 192 maps (heights 200–700 px in 9 steps × widths 300–1184 px in 5 × both layouts × with and without labels, `islands="all"` at 300/380/520 px and two tiny sizes, author points on territory islands) check that the territories are drawn inside the element and not hidden at step 0 and in the final state, that the inset is off by default, the names required above, and that the readable layer lists exactly what is drawn
- Tools (道具, docs/conventions.md §7): `m-timer` declares `static group = "tool"` and its new-deck tile (`static tile`: 「タイマー」 / "Timer", 「グループワークの時間・残り時間・ベル」, icon `timer`); manifest.json carries `components.timer.group` and `.tile`. Checked by `tools/lint.mjs`. README text unchanged
- `m-timer`: bells like a conference timer (`bells`: `[{left, count}]`, for all phases or per phase; off unless written). The part declares them with `events(k)` (spec §8.4 "Component sounds"); the player rings them on forward crossings during a live presentation and puts them into video. A player without component sounds ignores them; the clock and colours still carry the information

### Fixed

- `m-map-japan`: an author point with a label on a territory island (e.g. 「南鳥島（東端）」 at 南鳥島 or 「沖ノ鳥島（南端）」 at 沖ノ鳥島 in `layout="true"`) was drawn next to the built-in 「南鳥島」/「沖ノ鳥島」 name, with two dots. When a labelled author point is within 15 px of a territory dot, the built-in dot and name fade out as the author's point appears (one dot and one name in the final state; the built-in name still shows before that step), and the readable layer has one entry for the island (the author's label). All layouts
- `m-map-japan`: a point label that fits at none of the spots next to its point (near the element's edge, or a point inside an inset frame) was drawn over the edge with an "overlaps another" warning; it is now placed nearby with a leader line
- `m-map-japan`: a label could be drawn inside the 南西諸島 inset frame (on the demo's 八地方区分 slide, 「九州地方」 and its leader sat in the frame and read as part of the inset). Region, point, flow/shape and built-in island labels now treat the inset frames and their captions as obstacles: a label lies inside a frame only when its own point is in that frame, and leader lines do not enter another frame or cross a caption. Region labels near a frame (within 150 px) are placed first, and a leader crossing an earlier leader counts as farther. On the demo only the 八地方区分 slide changes, from step 4 (labels move; 九州地方 is now below-right of 九州); every other slide is byte-identical. `tools/test-map-territory.mjs` checks every map it draws (now 241, including the demo slide and 八地方区分 at 6 heights × 4 widths with and without the 小笠原諸島 inset) for labels and leaders on frames or captions; v1.8.0 as merged fails 19 of them

## 1.7.1 - 2026-10-25

### Fixed

- `m-bars`: an element with no height (0 px high, as in a nightly-evaluation deck with `orient="h"` and no `style="height:…"`) gave negative `<rect>` heights ("-52", "-3.3"), logged by the browser as console errors; the plot area is now clamped at 0 and the component warns that the element is too small. Unchanged at every size that worked before (demo screenshots byte-identical)
- `m-map-japan` in small elements (below 360 px high or 340 px wide): the territory names 竹島・尖閣諸島・沖ノ鳥島・南鳥島 that did not fit next to their dot were silently left out; they are now placed in the nearby sea with a leader line (outside the inset frame if needed), and a name, frame caption or legend that still cannot be drawn is reported in one `console.warn` per element. The legend is laid out again with a wider estimate when the estimated digits would run past the right edge (they did by 17 px at 420 px wide), and is left out (warned; the values stay in the readable layer) when it is taller than the element or would leave the map under 120 px wide. Computed sizes are clamped at ≥ 0 (scale, inset frames, chips). Larger elements, including every demo slide, are unchanged (screenshots byte-identical). `tools/test-map-small.mjs` (in `tools/test-all.mjs`) renders 300 px and 240 px high and 420 px wide maps with points, a choropleth and legend, and `labels="none"`, plus the 0 px m-bars, at every step

## 1.7.0 - 2026-10-25

### Added

- `m-predict` (series `common`): predict, then reveal. A question and 2–6 choices (step 0), the class's counts as horizontal bars in the `m-bars` look (step 1), and the answer at `answer-step` (default 2): the right choice framed with 「✓ 正解」 and the `note`, the others dimmed but readable. The first component that takes viewer input (spec §8.4 "Viewer input", docs/input-components.ja.md): the presenter counts a show of hands with −1/+1 buttons (48 px high) or by typing into a field, on the stage or (through Studio) from the presenter's view with `input(choice, count)`; `counts()` and an `egatari-input` event let Studio follow; a learner clicks a choice to mark their own prediction. Input is viewer state (spec §8.4, egatari-spec 241770f): the counts and the learner's prediction stay while the viewer is on the slide, forward to the answer step and back, so the reveal shows the class's counts and whether the prediction was right; they go back to the author's `counts` on `ctx.reset` (Studio v0.5.0: entering from another slide, a jump) and, for earlier Studio, when `deck:pos` says the slide was entered from another slide. Never in video (`?mode=video` builds no controls); print shows the author's counts with the controls hidden, and the screen keeps the viewer's afterwards. `static viewerInput = true` in index.js, carried into manifest.json as `components.predict.viewerInput` (CATALOG marks it 「入力あり」). Optional `poll="p1"`: the live poll's counts from `ctx.live.poll(id)` when the player allows them (live §2.5). Variants `fade`, `draw`. `tools/test-predict.mjs` (in `tools/test-all.mjs`); the digits-in-the-field case waits for Studio v0.5.0 (#69) and is skipped with the pinned v0.4.3
- Interactive parts (操作できるパーツ, docs/conventions.md §6): `static interactive = true` in the index.js of `m-predict`, `m-kobun` and `m-menu` (one line each; their drawing and READMEs are unchanged), written to manifest.json as `components.<name>.interactive` (and `viewerInput` for `m-predict`) by `tools/release.mjs`. `tools/lint.mjs` fails a part whose index.js has an `input()` method, click/pointer/key/input/change listeners, creates links or controls, or takes links as data without the flag, and `viewerInput` without `interactive`. Marked by text and a dashed frame, not colour alone: 「操作できる」 next to the name in CATALOG.md, a 「操作できる / Interactive」 badge (first in the body) and a dashed `--accent2` frame on the part's intro slide in the gallery, and a 「操作できる」 badge as the first element of the body of each part's first demo slide (not in the h2, which Studio uses as the slide's title and key)
- `m-timer` (series `common`): a group-work timer, from 雲居玄道's deck-local component for a training session. Step 0 is the ready screen with the total; step k counts down phase k (`duration(k)` = its `sec`, so the clock is a pure function of (k, t)): title, two lines of text, a big clock, a progress bar, the phase list on the right (current phase framed, finished ones `--muted`, still ≥ 4.5:1), the last minute in `--emph` and the clock blinking each second in the last 10 s (not in video or the final state). Strings come from built-in Japanese and English tables (`<html lang>`) and can be overridden with `labels`; the old `"done"` member still works. +1 min / −1 min buttons call `ctx.extend(±60)` (spec §8.4, egatari-spec 485ae54) and appear only when the player passes `ctx.extend` (not in the pinned Studio v0.4.3, never in video, hidden in print); the extension is viewer state that persists within the slide like m-predict's counts. `static interactive` / `static viewerInput`. Variant `fade` only. `tools/test-timer.mjs` (in `tools/test-all.mjs`) It declares `static clock = true` (manifest `clock`): under prefers-reduced-motion the player keeps real time for it (spec §9.1). The ±1 min total comes from the player: `ctx.extend(0)` reads it on every render
- `purposes.json`: `timebox` (時間を区切る / Time-boxing; no tile)
- `purposes.json`: `predict` (予想してから確かめる / Predict, then check). It adds a new-deck tile (approved by the owner, 2026-10-25) (`tile: "own"`, label 予想して確かめる / Predict, then check, icon `predict`, examples 手を挙げて数える・答えを開く / show of hands, then the answer)
### Fixed
- `m-map-japan` demo: the population slide's conclusion is within Egatari Studio's 35-character limit (the source moved to the heading)

### Security

- `tools/map` (build-time only, not in the release): adm-zip 0.6.1 through an npm `overrides` entry (Dependabot alerts on mapshaper's dependency); the rebuilt map data is unchanged. `.github/dependabot.yml` with a 7-day cooldown (14 for majors); the tool is installed with `npm ci --ignore-scripts`; SECURITY.md § Dependencies

## 1.6.0 - 2026-10-25

### Added

- `purposes.json`: `tile` (`"own"`, `{"into": id}` or `"none"`), `label`, `icon` and `examples` for each purpose, so that Egatari Studio builds its new-deck tiles from the manifest instead of its own list. 15 tiles: the 14 of 2026-10-24 and `spatial` (場所・地図). `ranking` folds into `compare`; `grouping`, `text-structure` and `parameter` have no tile. Checked by `tools/lint.mjs`

### Changed

- People-facing text calls the purposes 「伝えたいこと」 / "What to convey" (was 言いたいこと); the ids are unchanged

## 1.5.0 - 2026-10-25

### Changed

- `m-curves`, `m-scatter`, `m-map-japan`: `anchor` also accepts `top` and `bottom`, as names for `above` and `below` (AI authors guess them)

### Added

- `m-map-japan` (new series `social`): the 47 prefectures of Japan for geography and history lessons. Regions by JIS code or the 八地方区分 (`group`), a choropleth (default 4 classes, up to 5; classes evenly spaced in OKLab lightness, boundaries always drawn, class ranges in the legend, values on the regions where they fit only with `show="value"`; legend ranges like 「500 以上」), points, arrows (`via`: waypoints the arrow passes through, e.g. to keep a sea route offshore; `labelAt`) and author-drawn lon/lat shapes, each with `step` `at` `tone`. The map itself is shown from step 0. The territory dots 竹島, 尖閣諸島, 沖ノ鳥島 and 南鳥島 are always named. Insets for 南西諸島 (a frame tight to the islands, left of 九州) and 小笠原 with 沖ノ鳥島・南鳥島 (0.5×), captioned 「縮尺は本図と異なる」, beside a main map that fills the element's height (or in the main map's empty corners in small elements); `layout="true"` for true positions. A hidden list gives the final state's text (regions, every value, labels). `data-mark="JP-<code>"` on each prefecture for Studio's camera; variants `fade`, `sweep`, `draw`. Map data: Natural Earth 5.1.1 (public domain), modified, built by `tools/map/build-japan.mjs` with the Japanese government's position on the territories fixed in the data (docs/map-design.md §4.5) and ownership checks at build time. New series `social` and purpose `spatial` (場所・地図)
- `tools/test-classes.mjs`: choropleth legends in the default, kokugo and business themes, with 4 and 5 classes: adjacent classes ≥ 0.08 apart in OKLab lightness and evenly spaced, the lightest class ≥ 3:1 against the background or outlined, every region's boundary drawn. `npm test` also checks the map block's sha256 (`tools/map/build-japan.mjs --check`, no network)

## 1.4.1 - 2026-10-25

### Fixed

- `m-kanbun` (issue #3): the columns now fit the element's height and width. Before, the layout came from `size` alone (60 px by default) and ignored the element's height, so a 五言 line (about 690 px with kunten) overflowed the slide whatever `style="height:…"` the author wrote; an AI author in the nightly evaluation changed the height three times without converging. When the longest column (with 振り仮名・送り仮名・返り点・句読点) exceeds the element's height by more than 6 px, or the columns and the 書き下し文 exceed its width, the character size and the column pitch go down together, 1 px at a time, to 42 px at the least (振り仮名・送り仮名・返り点 stay 24 px; below 42 a 返り点 comes closer than 4 px to the next column's 送り仮名). If it still does not fit, a `console.warn` gives the missing px and what to do. When the text fits at `size`, nothing changes (the demo is pixel-identical). A 再読文字's second-reading number moves above its 送り仮名 when the characters are small. The README says in one pack-visible sentence (+23 B) that the size follows the element and that a poem that still does not fit is split (2 句 per slide), not given another height. `tools/test-kanbun-fit.mjs` (in `tools/test-all.mjs`): a 五言 two-line text at 260 px fits (inside the slide and the element, text ≥ 24 px, no overlaps), and a 9-character line at 260 px stops at 42 and warns

### Changed

- CATALOG.md, the gallery and CONTRIBUTING name the `common` series 標準パーツ / Standard parts (the series id `common` and README frontmatter are unchanged)

## 1.4.0 - 2026-10-25

### Changed

- `m-kanbun`: **the number of steps changes.** The reading-order phase (`order`) is now one step per line (column, one 句 of a poem) instead of one step for the whole text: the default `phases="kunten order kaki"` gives kunten 1 + one step per column read + kaki 1. A new step starts wherever the reading moves to another column (where `cues(k)` used to fire; a return to an earlier column by 返り点 or a 再読文字 starts a step of its own). Each step lasts (characters read in it) × `slot` + 0.3 s; `slot` is unchanged and earlier columns stay marked. **Lessons moving to this version must re-align their narration `[n]` (one `[n]` per 句).** `order-by="all"` keeps the old single step, with the same drawing and timing as 1.3.0. The README says it in one pack-visible sentence; the demo's first and third slides show per-line steps, the second keeps `order-by="all"`. `DECK.kanbun.stepGroups` gives the grouping (tested in `tools/test-kokugo.mjs`)

### Fixed

- `m-kanbun` (issue #2): at the end of a reading-order step, the current-character highlight (red frame and red glyph) and the bright arc fade out during the step's last 0.3 s, so the picture at the step's declared length equals its final state (before, they stayed until the next step)
- `m-kobun`: the translation step (0.6 s) staggered its lines by 0.12 s each, so with more than two sentences the last lines were still fading in after the step ended; the stagger is now shortened to fit the step (unchanged for one or two sentences)
- `tools/test-duration.mjs`: no component is listed as known any more (`m-kanbun` and `m-kobun` pass)

## 1.3.0 - 2026-10-25

### Added

- `m-curves`: series `step` (the step at which the line is drawn; series sharing a step draw together; steps = the largest step; default unchanged, series i at step i + 1), series `tone` (the colour field of the other components), `labelAt` (the x value where the line's name goes) and `anchor` values `right` `left` `above` `below` (the words of `m-scatter`'s point labels). The demo has a third slide (demand and supply drawn in one step, a `below` name). Existing lessons draw exactly as before: `color`, `at` (as the x of the name, only when `labelAt` is absent) and `anchor` `start` `middle` `end` still work and are documented only in the README's maintainer notes
- docs/conventions.md §3: chart parts share one series vocabulary (`label`, `tone`, `step`, `at` = start s within the step, `anchor`, `labelAt`)

### Changed

- READMEs of `m-curves` and `m-scatter`: one wording for series, steps and label sides. `m-curves` says how its steps are counted (one series = one step, in order, unless `step`); `m-scatter` no longer says its axes are "the same as `m-curves`" (in the README and in its data-shape note), it lists them. AI authors had mixed the two schemas (`"anchor": "below"` and `"step"` on `m-curves` series, nightly evaluation 2026-10-25)
- `tools/test-components.mjs`: a renderer difference it passes (identical component DOM) is logged with the component, position and pixel count, the two screenshots are kept (`renderer_s*_k*_A/B.png`), and a summary line lists them all

## 1.2.1 - 2026-10-25

### Fixed

- Demos of `m-compare`, `m-cycle`, `m-fishbone`, `m-pie`, `m-timeline`, `m-tree` and `m-venn`: the captions of the variants slide are 27 px (they are body text outside the figure; Egatari Studio's quality check flagged 24–26 px as `smallText`). `tools/test-components.mjs` now checks body text outside figures against 27 px
- READMEs of `m-scatter`, `m-pie`, `m-cycle`, `m-fishbone`, `m-timeline`, `m-tree`: mentions of other components are a sentence of their own or a closing parenthetical, or are dropped where they were consistency notes, so that Studio's pack keeps the attribute descriptions when the named component is not in the pack (docs/conventions.md §4.1.1)
- `tools/test-components.mjs`: when the determinism check's screenshots still differ after a retry, it compares the components' DOM; if the DOM is identical the difference is Chrome's rendering (seen on CI's Linux and Windows at rounded corners), and the check passes with a note
- `RELEASING.md`: release notes give the README byte change of `m-bars`, `m-flow`, `m-menu`, `m-curves`, `m-quad` and `m-kpi` (Egatari Studio's free-plan AI pack carries them and sits near its size cap)

## 1.2.0 - 2026-10-25

### Added

- Shared conventions for components (`docs/conventions.md`, `docs/conventions.ja.md`): presentation variants and the lesson seed (spec §8.4), box-and-line diagrams, chart attribute names, purpose declarations
- `purposes.json`: the purposes a slide may want to say, with default step patterns. Every README declares `purposes:` (checked by `tools/lint.mjs`); CATALOG.md gains a purpose and variant column and a "by purpose" table; `manifest.json` carries `purposes` and each component's `purposes` and `variants` (the tarball is unchanged in layout)
- `tools/variant.js`, copied into components with variants by `tools/variant-sync.mjs` (checked by `npm test`); `tools/test-variant.mjs` (the choice), `tools/test-seed0.mjs` (variant 0 is pixel-identical to the last release)
- `m-kpi`: variants `count` (default, unchanged), `rise`, `flip`, `underline`, chosen by `variant`, `seed` or the lesson's `data-egatari-seed`. A lesson without a seed draws the same pixels as before. `count="false"` turns a counting variant into `rise` (with a `console.info`)
- `m-compare` (series common, purpose `compare`): two or three things side by side in a table. A column per side with its heading, a row per criterion, and an optional difference per row (`diff` in a right-hand column, `better` framing the better value). Steps: one side, then the other, then the differences. Variants `fade` (default), `slide`, `reveal`
- `m-venn` (series common, purpose `overlap`): a Venn diagram of two or three sets (fixed symmetric layout, not area-proportional), with items placed inside each region (`A`, `AB`, `ABC`, …). Steps: one set at a time, then the overlaps highlighted with their items (`overlaps="each"`: one overlap per step). Variants `fade` (default), `draw`
- `m-tree` (series common, purpose `hierarchy`): a hierarchy or classification tree laid out from the data (no coordinates; parents centred over their children, subtrees packed by their per-level contours). `orient` down or right, `link` elbow or straight, steps `by="level"` (default) or `by="node"`, optional dashed `edges`; variants `fade`, `draw`, `grow`
- `m-fishbone` (series common, purpose `cause-effect`): a cause-and-effect (Ishikawa) diagram laid out from the data: effect head on the right, main bones alternating above and below, causes and sub-causes as labelled ticks. Steps `order="causes-first"` (default; one main bone per step, the head last) or `order="effect-first"`; optional dashed `edges`; causes may carry `tex` and a `note`; variants `fade`, `draw`, `grow`
- `m-scatter` (series `common`, purpose `correlation`): a scatter plot. Groups of points (series) appear one step each, then a trend line (`"linear"`: least squares over all points or chosen series, or two points written in `pts`). Axis attributes `xr yr xt yt xf yf xl yl` have the names and meaning of `m-curves` (ranges and ticks are chosen from the data when left out). Labelled points, a marker shape per series, series and trend names above the plot (`{r}` `{a}` `{b}` in a trend name become the correlation, slope and intercept). Variants `fade` (default), `sweep`, `grow`
- `m-pie` (series `common`, purpose `part-whole`): pie and donut charts (`donut`). Labels inside large slices, outside with leader lines otherwise; values with `unit`/`digits` and percentages that add up to 100 (`show`, `pct-digits`); text in the donut's hole (`center`, `{total}`). The whole pie in one step by default; `per-step` reveals it slice by slice. Variants `fade` (default), `sweep`, `grow`
- `m-bars`: `stack="true"` draws each group's values stacked in one bar (stacked bars): the bar grows to the total while the series fill it from the bottom, the total is written at the end of the bar and each value inside its part when it fits; series names beside the last bar (vertical) or above the first (horizontal). Without `stack` the drawing is unchanged (the demo's first three slides are pixel-identical to before)
- `m-timeline` (series common, purpose `timeline`): a timeline laid out from the data (no coordinates). Events (`when`: a number, `"YYYY"`, `"YYYY-MM"` or `"YYYY-MM-DD"`) sit on the axis with their date and label in boxes alternating above and below (`orient="v"`: left and right; two rows when crowded); periods (`end`) are bands in lanes under the axis, overlapping periods stack in separate lanes automatically, and `lane` groups them into named lanes (a `lane` event without `end` is a milestone ◆ in its lane); band and milestone labels may have several lines; `whenLabel` replaces the computed date text (明治元年) while `when` keeps the position; `end` is exclusive. `scale` `time` (default) or `even`; ticks when there are periods. One event per step in time order (`per-step`, node `step`); the axis appears with the first event. Variants `fade` (default), `draw`, `grow`
- `m-cycle` (series common, purpose `cycle`): stages in array order on a circle (an ellipse in a wide box) from 12 o'clock, clockwise, joined by arrows along the circle; the arrow from the last stage back to the first comes with the last stage. Optional `center` label. 3 to 8 stages. One stage per step (`per-step`, node `step`). Variants `fade` (default), `draw`, `grow`

### Changed

- `m-flow`: edge labels without a `tone`, and the text of `muted` boxes, are drawn in `--fg` instead of `--muted` (the box border stays `--muted`). They read too pale on a projector. **This changes how existing lessons look when rebuilt with v1.2.0** (owner-approved, issue #1). Edges themselves were already `--fg` and are unchanged
- `m-cycle`, `m-timeline`: a `note` inside an `emph` box is drawn in `--fg` (`--muted` on `--emph-tint` is below 4.5:1)
- `m-curves`, `m-quad` and `m-kpi`: series `common` (were `academic`, `business` and `business`). Only the catalogue and the AI pack's grouping change; tag names and drawing are unchanged

## 1.1.0 - 2026-10-24

### Fixed

- `m-kanbun`: reading-order numbers of two or more digits (10 and up) no longer spill out of their box into the character next to them. Only their font size is reduced (for example 24 px to 18.5 px at the default size) so that the text fits the box; the box, its position and everything about one-digit numbers are unchanged (a lesson whose kanbun has at most nine reading events draws the same pixels as before). This changes how existing two-digit numbers are drawn, so it needs a minor version at least. Every reading-order number also carries `data-annot` (the small-annotation mark of Egatari Studio's quality check, which then does not apply its 24 px minimum text size to it). Checked by `tools/test-kanbun-num.mjs`
- `m-kobun`: the conjugation card the viewer opened also closes when the runtime passes `ctx.reset` to `render` (Egatari Studio re-entering a step after the viewer touched a component; contract §3), as it already did when `k` changes. Without `ctx.reset` and with the same `k` the card stays open. Normal stepping draws the same pixels as before. Checked by `tools/test-kobun-reset.mjs`
- `m-codetree`: `render` no longer leaves the state of an earlier call on elements that are not drawn (opacity 0), so the DOM, attributes included, no longer depends on the order of `render` calls. What was left: the position (`x1 y1 x2 y2`, `x`, `y`) and the bit of the dashed branch and the `×` for an unknown code, the bracket path (`d`), the swatch and label `x` and the label text of a pixel run that is not shown yet, and the text of the "so far" line above the window. They are now removed (or emptied) when not drawn, which is how they were created. Nothing visible changes: the screenshots of the demos at every step are byte-identical to before. Checked by `tools/test-codetree-dom.mjs` (`render(a)` then `render(b)` against a fresh `render(b)`: same DOM, same pixels)

## 1.0.3 - 2026-10-20

### Security

- **1.0.0 and 1.0.1 are yanked; use 1.0.2.** Both let `m-sweep` and `m-curves` run a lesson's expressions as JavaScript (fixed in 1.0.2). Their tags and release assets are untouched (a tag is never moved); this release's `manifest.json` carries the withdrawal in a new field, `yanked`: `{"1.0.0": {"replacement": "1.0.2", "reason": …, "date": …}, "1.0.1": …}` (Egatari spec §6: the release stays available, the manifest marks it withdrawn and names the replacement). An editor that opens a lesson recording a yanked version should offer a rebuild with the replacement and must not substitute it silently; it may still play the old version isolated from its own origin ([SECURITY.md](SECURITY.md))

### Added

- `yanked.json` (the source of the manifest's `yanked`), checked by `tools/release.mjs` and `tools/test-yanked.mjs`

No component changed: every file is identical to v1.0.2.

## 1.0.2 - 2026-10-20

### Security

- `m-sweep` (`f`) and `m-curves` (each series' `f`) no longer run their expressions as JavaScript (`new Function`; any code in a lesson's attribute or data ran, even in a Core document). They now use a small arithmetic parser (`tools/expr.js`, copied into both components): numbers, the component's variables, the listed `Math` functions and constants, `+ - * / % **`, comparisons, `&& || !`, `? :` and parentheses. Anything else is refused with a `SyntaxError` and the component shows its inline placeholder. Values of every expression the demos, Studio's examples and docs used are identical to v1.0.1 ([SECURITY.md](SECURITY.md), Egatari spec §6)
- `tools/scan-code.mjs` (in `npm test` and CI): fails on `eval`, `Function`, `constructor` access, string arguments to `setTimeout` / `setInterval`, `import`, `document.write`, `javascript:` and HTML sinks in component code (one listed exception: constant SVG icons in `m-menu`)
- `SECURITY.md`: the expression grammar, the code scan, the audit of every component and how to report a vulnerability

### Changed

- `m-sweep` and `m-curves` are wrapped in a function scope (their helpers are no longer globals)
- Tests: `tools/test-expr.mjs` (allowed and refused expressions, values identical to v1.0.1, limits, determinism, the code scan), `tools/expr-sync.mjs --check` (the copies equal `tools/expr.js`), and refused expressions in the browser (`tools/test-shape.mjs`)

## 1.0.1 - 2026-10-20

- `m-kanbun` demo: the 『史記』 slide uses `size="56"` so that the figure fits above the conclusion (Studio's quality check reported R-fit, 20 px)
- `m-sweep`: a demo (`demo.html`, two slides); every component now has one
- Tests build the demos with Egatari Studio v0.4.3 (was v0.4.2)
- `.gitattributes`: component files are checked out byte for byte on every OS
- `manifest.json`: per-file and component sha256 values are identity hashes (Egatari spec §6: line endings normalized for text files, leading BOM removed); the tarball's sha256 stays byte-exact. All files are LF without BOM, so the v1.0.0 values already meet this definition

## 1.0.0 - 2026-10-20

First release as a separate repository. The 14 components (`m-bars`, `m-codetree`, `m-collect`, `m-curves`, `m-flow`, `m-gendai`, `m-kanbun`, `m-kobun`, `m-kpi`, `m-market`, `m-menu`, `m-quad`, `m-seq`, `m-sweep`) moved from Egatari Studio with their history; every file is byte-identical to `components/` in Studio v0.4.3 (commit 8419183), so lessons built with Studio up to v0.4.3 record the same `index.js` hashes.

- Tests (`npm test`) build every demo with a pinned Egatari Studio release and check rendering, determinism, text size and overlap, and wrong-shaped data; CI on Linux, macOS and Windows
- Releases: a deterministic tarball and `manifest.json` with the sha256 of the tarball and of every file
- Proposals through an issue template; `CONTRIBUTING.md` (English and Japanese)
