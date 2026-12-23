// m-model3d: the readers (glb with node transforms, binary and ASCII STL), reports, the cutting plane, pulling apart,
// deterministic seeking of the SVG renderer, and the demo in a browser (ja, en)
//   node tools/test-model3d.mjs [work dir] | --node
import {harness, walk} from './stats-test-helpers.mjs';
import {assembly, glb, stl} from './model3d-demo.mjs';

const parts = assembly(), G = glb(parts).toString('base64'), gear = parts.find((p) => p.name === '歯車').tris, S = stl(gear).toString('base64');
const ASM = {models: [{src: 'data:model/gltf-binary;base64,' + G}], views: [{yaw: -30, pitch: 20}, {explode: 1, note: '分ける'}, {focus: '歯車', note: '歯車'}, {section: {axis: 'z', at: 0}, note: '断面'}]};
const {ok, make, common, finish} = harness('model3d', ASM, {libs: ['view3d']});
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
  ok(has({...ASM, parts: {軸: {color: 'emph'}}}, '"emph" is not one of'), 'a colour outside obj-/series- reports');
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
// 5. colours, mirrored nodes, explode lengths, cut faces in depth order, shared names, damaged numbers
// a .glb with its JSON changed (the binary chunk stays)
const patch = (b, f) => {
  const n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8')); f(j);
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
  const head = Buffer.from(b.subarray(0, 20)); head.writeUInt32LE(js.length, 12); head.writeUInt32LE(b.length - n + js.length, 8);
  return Buffer.concat([head, js, b.subarray(20 + n)]);
};
const box = (lo, hi) => { const v = (i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
  return [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]].flatMap(([a, b, c, d], f) => { const n = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]][f]; return [{n, p: [v(a), v(b), v(c)]}, {n, p: [v(a), v(c), v(d)]}]; }); };
const src = (b) => ({src: b.toString('base64')});
{
  const six = Array.from({length: 6}, (_, i) => ({name: 'p' + i, tris: box([i * 2, 0, 0], [i * 2 + 1, 1, 1])}));
  const def = make({models: [src(glb(six))]}, {}, dims);
  ok(def.el.scene.parts.map((p) => p.color).join() === 'series-1,series-2,series-3,series-4,series-1,series-2' && !def.reports.length, 'default colours: only the four the themes have');
  for (const color of ['obj-teal', 'series-5', 'series-99']) { const r = make({models: [src(glb(six))], parts: {p0: {color}}}, {}, dims); ok(r.reports.some((x) => x.code === 'data' && x.msg.includes('"' + color + '" is not one of')) && r.el.scene.parts[0].color === 'series-1', 'a colour no theme has reports: ' + color); }
}
{
  const check = (P) => { let vol = 0, worst = 0; for (let i = 0; i < P.pos.length; i += 9) { const [a, b, c] = [0, 3, 6].map((o) => Array.from(P.pos.slice(i + o, i + o + 3))), u = b.map((x, j) => x - a[j]), v = c.map((x, j) => x - a[j]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); vol += (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) / 6;
    worst = Math.max(worst, 1 - (n[0] * P.nor[i] + n[1] * P.nor[i + 1] + n[2] * P.nor[i + 2]) / l); } return {vol, worst}; };
  for (const scale of [[0.001, 0.001, 0.001], [-0.001, 0.001, 0.001], [0.001, 0.004, 0.002], [-0.003, 0.001, 0.002]]) {
    const {vol, worst} = check(make({models: [src(patch(glb([{name: '歯車', tris: gear}]), (j) => { j.nodes[0].scale = scale; }))]}, {}, dims).el.scene.parts[0]);
    ok(vol > 0 && worst < 1e-4, 'node scale ' + scale.map((x) => x * 1000).join(' ') + ': faces outward, normals square to them (' + worst.toExponential(1) + ')');
  }
}
{
  const at = (explode) => make({...ASM, parts: {歯車: {explode}}}, {}, dims), a = at([0, 0.4, 0]), far = at([0, 20, 0]);
  ok(Math.abs(a.el.scene.parts[3].shift[1] - 0.8) < 1e-9 && !a.reports.length, 'explode [0, 0.4, 0]: 0.4 of the diagonal, whatever the unit of the file');
  ok(far.reports.some((r) => r.code === 'size' && r.msg.includes('"歯車": explode [0, 20, 0]')), 'an explode that would shrink the model away reports');
}
{
  // the first part comes toward the viewer: its cut face must be drawn after the second's, and its sides over the second's cut face
  const two = glb([{name: 'near', tris: box([0, 0, 0], [10, 10, 10])}, {name: 'far', tris: box([4, 4, 0], [14, 14, 10])}]);
  const d = {models: [src(two)], parts: {near: {color: 'obj-blue', explode: [0, 0, 1]}, far: {color: 'obj-orange', explode: [0, 0, 0]}}};
  const draw = (view) => { const {el} = make({...d, views: [view]}, {}, dims); el.render(0, Infinity, {}); return drawn(el).map((e) => e.style.fill); };
  const f = draw({yaw: -30, pitch: 20, explode: 1, section: {axis: 'z', at: 0}}), cap = (c) => f.findIndex((x) => x.includes(c) && /50%, var\(--bg\)/.test(x));
  ok(cap('orange') >= 0 && cap('orange') < cap('blue') && f.slice(cap('orange') + 1, cap('blue')).some((x) => x.includes('blue')), 'section + explode: a part in front covers the cut face behind it');
}
{
  const bolts = {models: [src(glb([{name: 'ボルト', tris: box([0, 0, 0], [1, 1, 1])}, {name: '板', tris: box([0, 1, 0], [9, 2, 1])}, {name: 'ボルト', tris: box([8, 0, 0], [9, 1, 1])}]))], views: [{focus: 'ボルト'}]}, {el} = make(bolts, {}, dims);
  ok(el.cam(0, Infinity).dims.join() === '0,1,0' && el.named().length === 2 && el.scene.parts[0].color === el.scene.parts[2].color, 'parts with one name: focused together, one line in the key, one colour');
}
{
  const {el} = make({...ASM, views: [{section: {axis: 'z', at: 0}}, {section: {axis: 'x', at: 0}}]}, {}, dims), sec = (t) => el.cam(1, t).sec;
  ok(sec(0).n[2] && Math.abs(sec(0).w) < 1e-9 && sec(0.5).n[2] && sec(0.5).w > 0 && sec(1).n[0] && Math.abs(sec(Infinity).w) < 1e-9, 'section to another axis: the old plane goes out before the new one comes in');
}
{
  const says = (b, s) => make({models: [src(b)]}, {}, dims).reports.some((r) => r.code === 'data' && r.msg.includes(s));
  const g1 = glb([{name: '歯車', tris: gear}]), nan = Buffer.from(g1); nan.writeFloatLE(NaN, 20 + g1.readUInt32LE(12) + 8);
  ok(says(nan, 'are not all numbers'), 'a position that is not a number reports');
  ok(says(patch(g1, (j) => { j.accessors[0].count = 30; j.accessors[1].count = 30; }), 'a corner it does not have'), 'an index out of range reports');
  ok(make({models: [src(Buffer.concat([stl(gear), Buffer.from('trailing')]))]}, {}, dims).el.scene.n === gear.length, 'bytes after the last STL triangle do no harm');
}
for (const lang of ['ja', 'en']) { const {el} = make(ASM, {}, dims, lang); common(el, 'assembly ' + lang); }
await finish();
