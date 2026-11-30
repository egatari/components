// m-molecule (prototype, handoff #117): the scene the part builds (bonds from distances, multiple bonds, layout), reports,
// deterministic seeking of the SVG renderer (the Node harness has no WebGL, so the part falls back to SVG there), emphasis,
// and the demo in a browser (ja, en): text ≥ 24 px inside the element, no overlaps, no reports
//   node tools/test-molecule.mjs [work dir] | --node
import fs from 'node:fs';
import path from 'node:path';
import {harness, walk} from './stats-test-helpers.mjs';
import {ROOT} from './studio.mjs';
import {c2Bundle} from './parts.mjs';

const WATER = {name: '水', atoms: [['O', 0, 0, 0], ['H', 0.757, 0.586, 0], ['H', -0.757, 0.586, 0]]};
const ETH = {name: 'エタノール', atoms: [['C', -1.2229, -0.2153, 0], ['C', 0.0071, 0.6745, 0], ['O', 1.1712, -0.1374, 0], ['H', -2.122, 0.4104, 0],
  ['H', -1.226, -0.8554, 0.887], ['H', -1.226, -0.8554, -0.887], ['H', 0.0229, 1.3194, 0.8854], ['H', 0.0229, 1.3194, -0.8854], ['H', 1.9373, 0.4413, 0]]};
const ring = (r) => Array.from({length: 6}, (_, i) => [Math.round(r * Math.cos(Math.PI * i / 3) * 1000) / 1000, Math.round(r * Math.sin(Math.PI * i / 3) * 1000) / 1000, 0]);
const BENZ = {name: 'ベンゼン', atoms: [...ring(1.39).map((p) => ['C', ...p]), ...ring(2.48).map((p) => ['H', ...p])],
  bonds: [...Array.from({length: 6}, (_, i) => [i, (i + 1) % 6, i % 2 ? 1 : 2]), ...Array.from({length: 6}, (_, i) => [i, i + 6])]};
const THREE = {molecules: [WATER, ETH, BENZ], views: [{yaw: -20, pitch: 15}, {yaw: 40, pitch: 25, focus: '水', note: '水は折れ曲がった形'},
  {yaw: 100, pitch: 10, focus: 'エタノール', note: 'C–C–O の骨格'}, {yaw: 20, pitch: 70, focus: 'ベンゼン', note: 'ベンゼンは平ら'}]};
const {ok, make, common, finish} = harness('molecule', THREE, {libs: ['view3d']});
const dims = {clientWidth: 1184, clientHeight: 440};

// 1. the scene: bonds from distances, double bonds as two sticks, each bond split in two halves
{
  const {el, reports} = make(THREE, {}, dims);
  const S = el.scene;
  ok(reports.length === 0, 'three molecules: no reports: ' + JSON.stringify(reports));
  ok(S.atoms.length === 3 + 9 + 12 && S.nmol === 3, 'three molecules: 24 atoms in 3 molecules');
  // water 2 + ethanol 8 inferred single bonds; benzene 3 single + 3 double ring bonds + 6 C–H: sticks = 2 halves per stick
  ok(S.sticks.length === 2 * (2 + 8 + 3 + 3 * 2 + 6), `three molecules: ${S.sticks.length} stick halves (bonds from distances, doubles as two sticks)`);
  ok(S.names.every((n, i) => i === 0 || n.c[0] > S.names[i - 1].c[0]) && S.names.every((n) => n.c[1] === 0 && n.c[2] === 0), 'molecules side by side along x, in order');
  ok(el.steps === 3 && el.duration(1) === 1.5 && el.duration(4) === 0 && el.duration(0) === 0, '3 steps (one per view after the first), dur 1.5');
}
// 2. reports: an unknown element, a bond to an atom that is not there, a focus that names no molecule, too small
{
  const bad = make({molecules: [{name: 'x', atoms: [['Q', 0, 0, 0], ['H', 1, 0, 0]], bonds: [[0, 5]]}], views: [{}, {focus: 'y'}]}, {}, dims);
  ok(bad.reports.some((r) => r.code === 'data' && r.msg.includes('unknown element "Q"')), 'unknown element reports');
  ok(bad.reports.some((r) => r.code === 'data' && r.msg.includes('bond 0: atoms 0 and 5')), 'a bond to a missing atom reports');
  ok(bad.reports.some((r) => r.code === 'data' && r.msg.includes('focus "y" is not the name of a molecule')), 'an unknown focus reports');
  ok(make(THREE, {}, {clientWidth: 280, clientHeight: 120}).reports.some((r) => r.code === 'size'), 'a small element reports size');
}
// 3. the SVG renderer: deterministic seeking, text ≥ 24 px, preview draws nothing more (camera steps only)
for (const lang of ['ja', 'en']) {
  const {el} = make(THREE, {}, dims, lang);
  el.render(el.steps, Infinity, {});
  common(el, `three molecules ${lang}`);
  ok(el.getAttribute('aria-label').includes('水') && el.getAttribute('aria-label').includes('ベンゼンは平ら'), `${lang}: the name says the molecules and the current note`);
  const lab = el.getAttribute('aria-label');
  ok(lang === 'ja' ? lab.includes('原子の色：H 白、C 黒、O 赤') : lab.includes('atom colours: H white, C black, O red'), `${lang}: the name says the key (element and colour): ${lab}`);
  ok(!/webgl|svg/i.test(lab), `${lang}: the name does not mention the renderer`);
}
// 4. each molecule turns in place: centres and names do not move between views; the focus fades the others
{
  const {el} = make(THREE, {}, dims);
  const names = (k) => { el.render(k, Infinity, {}); return walk(el.svg).filter((e) => e.localName === 'text' && ['水', 'エタノール', 'ベンゼン'].includes(e.textContent)).map((e) => e.getAttribute('x') + ',' + e.getAttribute('y')); };
  const n0 = names(0);
  ok(n0.length === 3 && [1, 2, 3].every((k) => names(k).join() === n0.join()), 'each: the names stay put while the molecules turn');
  const c = el.cam(3, Infinity);
  ok(c.dims[2] === 0 && c.dims[0] === 1 && c.dims[1] === 1, 'focus on benzene: water and ethanol fade');
  const mid = el.cam(3, 0.75);
  ok(mid.dims[1] > 0 && mid.dims[1] <= 1 && mid.dims[2] > 0 && mid.dims[2] < 1, 'the fade moves between views during the step');
  const one = make({molecules: [BENZ], views: [{}, {pitch: 80}]}, {}, dims).el;
  ok(one.L.each === false, 'one molecule turns as a whole (spin all by default)');
}
// 5. symbols: on spheres large enough, none closer than 40 px, all ≥ 24 px
{
  const {el} = make({molecules: [BENZ], views: [{yaw: 0, pitch: 0}, {pitch: 80}]}, {}, dims);
  for (const k of [0, 1]) {
    el.render(k, Infinity, {});
    const sy = walk(el.svg).filter((e) => e.localName === 'text' && /^[A-Z][a-z]?$/.test(e.textContent) && e.getAttribute('text-anchor') === 'middle');   // the key's labels are start-anchored
    const far = sy.every((a, i) => sy.slice(i + 1).every((b) => Math.hypot(a.getAttribute('x') - b.getAttribute('x'), a.getAttribute('y') - b.getAttribute('y')) >= 40));
    ok(sy.length > 0 && far && sy.every((e) => +e.getAttribute('font-size') >= 24), `benzene k=${k}: ${sy.length} symbols, 40 px apart, ≥ 24 px`);
  }
}
// 6. the key: one swatch (outlined) and one symbol per element, in a column at the left; key="false" leaves it out
{
  const {el} = make(THREE, {}, dims);
  el.render(0, Infinity, {});
  const keyT = walk(el.svg).filter((e) => e.localName === 'text' && e.getAttribute('text-anchor') === 'start').map((e) => e.textContent);
  const sw = walk(el.svg).filter((e) => e.localName === 'circle' && e.getAttribute('r') === '12');
  ok(keyT.join() === 'H,C,O' && sw.length === 3 && sw.every((c) => /var\(--obj-/.test(c.style.fill || c.getAttribute('fill')) && /--fg/.test(c.style.stroke || c.getAttribute('stroke'))), `key: H, C, O with object-colour swatches outlined in --fg (${keyT.join()})`);
  const nk = make(THREE, {key: 'false'}, dims).el; nk.render(0, Infinity, {});
  ok(!walk(nk.svg).some((e) => e.localName === 'text' && e.getAttribute('text-anchor') === 'start'), 'key="false": no key');
}
// the browser check builds the demo in the work dir: put the part there (a new part is not in the pinned Studio's library)
if (!process.argv.includes('--node')) {
  const work = path.resolve(process.argv[2] || path.join(ROOT, 'components', 'molecule', 'out', 'test'));
  fs.mkdirSync(path.join(work, 'components', 'molecule'), {recursive: true});
  fs.writeFileSync(path.join(work, 'components', 'molecule', 'index.js'), c2Bundle(ROOT, 'molecule'));
}
await finish();
