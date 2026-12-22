// m-solid (prototype): the readers (glb with node transforms, binary and ASCII STL), reports, the cutting plane, pulling apart,
// deterministic seeking of the SVG renderer, and the demo in a browser (ja, en)
//   node tools/test-solid.mjs [work dir] | --node
import {harness, walk} from './stats-test-helpers.mjs';
import {assembly, glb, stl} from './solid-demo.mjs';

const parts = assembly(), G = glb(parts).toString('base64'), gear = parts.find((p) => p.name === '歯車').tris, S = stl(gear).toString('base64');
const ASM = {models: [{src: 'data:model/gltf-binary;base64,' + G}], views: [{yaw: -30, pitch: 20}, {explode: 1, note: '分ける'}, {focus: '歯車', note: '歯車'}, {section: {axis: 'z', at: 0}, note: '断面'}]};
const {ok, make, common, finish} = harness('solid', ASM, {libs: ['view3d']});
const dims = {clientWidth: 1184, clientHeight: 440};
const near = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-3);
const drawn = (el) => walk(el.gModel).filter((e) => e.localName === 'path');

// 1. reading: names, counts, and the same shape from every format
{
  const {el, reports} = make(ASM, {}, dims), P = el.scene.parts;
  ok(!reports.length, 'glb: no reports ' + JSON.stringify(reports));
  ok(P.map((p) => p.name).join() === '台,軸受け,軸,歯車,止め輪', 'glb: one part per node, UTF-8 names');
  ok(P.every((p, i) => p.n === parts[i].tris.length), 'glb: every triangle is read: ' + el.scene.n);
  // outward normals: the corners' winding agrees with the stored normal
  const bad = P.reduce((c, p) => { for (let i = 0; i < p.pos.length; i += 9) { const a = [0, 1, 2].map((j) => p.pos[i + 3 + j] - p.pos[i + j]), b = [0, 1, 2].map((j) => p.pos[i + 6 + j] - p.pos[i + j]);
    if ((a[1] * b[2] - a[2] * b[1]) * p.nor[i] + (a[2] * b[0] - a[0] * b[2]) * p.nor[i + 1] + (a[0] * b[1] - a[1] * b[0]) * p.nor[i + 2] <= 0) c++; } return c; }, 0);
  ok(bad === 0, 'glb: winding and normals agree (' + bad + ' do not)');
  const one = (src) => make({models: [{src, name: '歯車'}]}, {}, dims).el.scene.parts[0];
  const bin = one(S), plain = one(Buffer.from('solid g\n' + gear.map((t) => 'facet normal 0 0 0\nouter loop\n' + t.p.map((v) => 'vertex ' + v.join(' ')).join('\n') + '\nendloop\nendfacet').join('\n') + '\nendsolid g').toString('base64'));
  const single = make({models: [{src: glb([{name: '歯車', tris: gear}]).toString('base64')}]}, {}, dims).el.scene.parts[0];
  ok(bin.n === gear.length && near(Array.from(bin.pos), Array.from(plain.pos)) && near(Array.from(bin.pos), Array.from(single.pos)), 'binary STL, ASCII STL and glb give the same shape, whatever the unit');
}
// 2. reports
{
  const has = (d, s) => make(d, {}, dims).reports.some((r) => r.code === 'data' && r.msg.includes(s));
  ok(has({models: [{src: Buffer.from('hello').toString('base64')}]}, 'not an STL file'), 'a file that is neither reports');
  ok(has({models: [{src: G.slice(0, 400)}]}, 'models[0]'), 'a cut .glb reports');
  ok(has({...ASM, parts: {ネジ: {color: 'obj-red'}}}, '"ネジ" is not the name of a part'), 'an unknown part name reports');
  ok(has({...ASM, views: [{focus: 'ネジ'}]}, 'focus "ネジ"'), 'an unknown focus reports');
  ok(has({...ASM, parts: {軸: {color: 'emph'}}}, 'is not obj-… or series-…'), 'a colour outside obj-/series- reports');
}
// 3. views: parts move apart along the axis in order, the plane comes in from outside and removes the viewer's side
{
  const {el} = make(ASM, {}, dims);
  const mid = (p, ex) => (p.lo[1] + p.hi[1]) / 2 + p.shift[1] * ex, P = el.scene.parts;
  ok([0, 1, 2, 3, 4].every((i) => Math.abs(P[i].shift[0]) < 1e-6) && mid(P[4], 1) - mid(P[3], 1) > mid(P[4], 0) - mid(P[3], 0), 'explode: parts of an axial assembly move apart along its axis');
  ok(el.cam(3, 0).sec === null && el.cam(3, Infinity).sec.w === 0 && el.cam(3, 0.75).sec.w > 0, 'section: from outside the model to the plane');
  el.render(2, Infinity, {}); const whole = drawn(el).length; el.render(3, Infinity, {}); const cut = drawn(el);
  const back = make({...ASM, views: [{yaw: 150, pitch: 20, section: {axis: 'z', at: 0.2}}]}, {}, dims).el.cam(0, Infinity).sec;
  ok(back.n[2] === -1 && Math.abs(back.w + 0.2 * el.scene.half[2]) < 1e-9, 'section: seen from behind, the other side goes and the plane stays where at says');
  const caps = cut.filter((e) => /50%, var\(--bg\)/.test(e.style.fill)), rings = caps.map((e) => e.getAttribute('d').split('M').length - 1);
  ok(caps.length === 5 && rings.join() === '1,2,1,2,2', 'section: one cut face per part; a ring is cut in two pieces: ' + rings.join());
  ok(cut.some((e) => /50%, var\(--bg\)/.test(e.style.fill)), `section: the cut shows the inside (${whole} faces whole, ${cut.length} cut)`);
}
// 4. too many triangles without WebGL: boxes and one report
{
  const many = Array.from({length: 4001}, (_, i) => gear[i % gear.length]), {el, ctx, reports} = make({models: [{src: stl(many).toString('base64')}]}, {}, dims);
  el.render(0, Infinity, ctx); el.render(0, 0, ctx);
  ok(drawn(el).length === 12 && reports.filter((r) => r.msg.includes('4001 triangles')).length === 1, 'over the SVG limit: a box and one report');
}
for (const lang of ['ja', 'en']) { const {el} = make(ASM, {}, dims, lang); common(el, 'assembly ' + lang); }
await finish();
