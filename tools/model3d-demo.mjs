// m-model3d demo data: computes a small machine assembly (a plate, a bushing, a shaft, a spur gear and a
// collar) and writes it as a binary glTF (.glb, one named node per part) and the gear alone as a binary STL, both base64, into
// components/model3d/demo.html. The shapes are computed here from a few dimensions (mm); no one else's model is used.
//   node tools/model3d-demo.mjs            rewrite demo.html
//   node tools/model3d-demo.mjs --check    exit 1 if demo.html does not hold what this computes
//   node tools/model3d-demo.mjs --stl <out.stl> | --glb <out.glb>   write the files themselves (for measuring)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const r4 = (x) => Math.round(x * 1e4) / 1e4;

// a mesh: triangles with a face normal; hint = the side the face looks to (the winding is turned to match)
function mesh() {
  const tris = [];
  return {tris, tri(a, b, c, hint) {
    let n = nrm(cross(sub(b, a), sub(c, a)));
    if (dot(n, hint) < 0) { [b, c] = [c, b]; n = n.map((x) => -x); }
    tris.push({p: [a, b, c].map((p) => p.map(r4)), n: n.map(r4)});
  }};
}
// a solid of revolution about the y axis, y0..y1: outer radius ro(θ) at the angles th, inner radius ri (0: solid)
function ring(m, th, ro, ri, y0, y1) {
  const P = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  for (let i = 0; i < th.length; i++) {
    const a0 = th[i], a1 = th[(i + 1) % th.length] + (i + 1 === th.length ? 2 * Math.PI : 0), am = (a0 + a1) / 2;
    const o0 = ro[i], o1 = ro[(i + 1) % th.length], out = [Math.cos(am), 0, Math.sin(am)];
    for (const [y, up] of [[y1, [0, 1, 0]], [y0, [0, -1, 0]]]) {
      if (ri) { m.tri(P(ri, a0, y), P(o0, a0, y), P(o1, a1, y), up); m.tri(P(ri, a0, y), P(o1, a1, y), P(ri, a1, y), up); }
      else m.tri([0, y, 0], P(o0, a0, y), P(o1, a1, y), up);
    }
    // the outer wall: its outward side is away from the axis (a flank of a tooth faces sideways, so use its own normal's sign)
    const w0 = P(o0, a0, y0), w1 = P(o1, a1, y0), w2 = P(o1, a1, y1), w3 = P(o0, a0, y1);
    const side = nrm(cross(sub(w1, w0), [0, 1, 0])), hint = dot(side, out) >= 0 ? side : side.map((x) => -x);
    m.tri(w0, w1, w2, hint); m.tri(w0, w2, w3, hint);
    if (ri) { const inn = out.map((x) => -x); m.tri(P(ri, a0, y0), P(ri, a1, y0), P(ri, a1, y1), inn); m.tri(P(ri, a0, y0), P(ri, a1, y1), P(ri, a0, y1), inn); }
  }
}
function box(m, [x0, y0, z0], [x1, y1, z1]) {
  const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  for (const [f, n] of [[[0, 1, 2, 3], [0, 0, -1]], [[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 5, 4], [0, -1, 0]], [[3, 2, 6, 7], [0, 1, 0]], [[0, 3, 7, 4], [-1, 0, 0]], [[1, 2, 6, 5], [1, 0, 0]]]) {
    m.tri(c[f[0]], c[f[1]], c[f[2]], n); m.tri(c[f[0]], c[f[2]], c[f[3]], n);
  }
}
const circle = (n) => Array.from({length: n}, (_, i) => 2 * Math.PI * i / n);

export function assembly() {
  const parts = [];
  const add = (name, build) => { const m = mesh(); build(m); parts.push({name, tris: m.tris}); };
  add('台', (m) => box(m, [-40, -6, -25], [40, 0, 25]));
  add('軸受け', (m) => { const th = circle(40); ring(m, th, th.map(() => 9), 5, 0, 8); });
  add('軸', (m) => { const th = circle(32); ring(m, th, th.map(() => 4.9), 0, 0, 50); });
  // a spur gear: 16 teeth, each a trapezoid between the root (17) and the tip (21) radii
  add('歯車', (m) => {
    const th = [], ro = [], Z = 16, f = [0, 0.3, 0.4, 0.7, 0.8], r = [17, 17, 21, 21, 17];
    for (let t = 0; t < Z; t++) f.forEach((x, i) => { th.push(2 * Math.PI * (t + x) / Z); ro.push(r[i]); });
    ring(m, th, ro, 5, 20, 30);
  });
  add('止め輪', (m) => { const th = circle(40); ring(m, th, th.map(() => 8), 5, 30, 34); });
  return parts;
}

export function stl(tris) {
  const b = Buffer.alloc(84 + 50 * tris.length);
  b.write('egatari m-model3d demo (computed)', 0, 'ascii'); b.writeUInt32LE(tris.length, 80);
  tris.forEach((t, i) => { let o = 84 + 50 * i; for (const v of [t.n, ...t.p]) for (const x of v) { b.writeFloatLE(x, o); o += 4; } });
  return b;
}
// glTF 2.0 binary: one node per part (its name), positions and normals (float), indices (uint16), in mm as a scale on the root
export function glb(parts) {
  const bins = [], json = {asset: {version: '2.0', generator: 'egatari m-model3d demo'}, scene: 0, scenes: [{nodes: [0]}],
    nodes: [{name: 'assembly', scale: [0.001, 0.001, 0.001], children: parts.map((_, i) => i + 1)}], meshes: [], accessors: [], bufferViews: []};
  let off = 0;
  const view = (buf, target) => { const pad = (4 - buf.length % 4) % 4; bins.push(buf, Buffer.alloc(pad)); json.bufferViews.push({buffer: 0, byteOffset: off, byteLength: buf.length, target}); off += buf.length + pad; return json.bufferViews.length - 1; };
  parts.forEach((p, i) => {
    const n = p.tris.length * 3, pos = Buffer.alloc(n * 12), nor = Buffer.alloc(n * 12), idx = Buffer.alloc(n * 2);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    p.tris.forEach((t, ti) => t.p.forEach((v, vi) => { const j = ti * 3 + vi; v.forEach((x, a) => { pos.writeFloatLE(x, j * 12 + a * 4); nor.writeFloatLE(t.n[a], j * 12 + a * 4); min[a] = Math.min(min[a], x); max[a] = Math.max(max[a], x); }); idx.writeUInt16LE(j, j * 2); }));
    const a0 = json.accessors.length;
    json.accessors.push({bufferView: view(pos, 34962), componentType: 5126, count: n, type: 'VEC3', min: min.map((x) => Math.fround(x)), max: max.map((x) => Math.fround(x))},
      {bufferView: view(nor, 34962), componentType: 5126, count: n, type: 'VEC3'}, {bufferView: view(idx, 34963), componentType: 5123, count: n, type: 'SCALAR'});
    json.meshes.push({name: p.name, primitives: [{attributes: {POSITION: a0, NORMAL: a0 + 1}, indices: a0 + 2, mode: 4}]});
    json.nodes.push({name: p.name, mesh: i});
  });
  const bin = Buffer.concat(bins); json.buffers = [{byteLength: bin.length}];
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
  const head = Buffer.alloc(12); head.write('glTF', 0, 'ascii'); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  const ch = (len, type) => { const c = Buffer.alloc(8); c.writeUInt32LE(len, 0); c.write(type, 4, 'ascii'); return c; };
  return Buffer.concat([head, ch(js.length, 'JSON'), js, ch(bin.length, 'BIN\0'), bin]);
}

function demo() {
  const parts = assembly(), g = glb(parts).toString('base64'), s = stl(parts.find((p) => p.name === '歯車').tris).toString('base64');
  const tris = parts.reduce((n, p) => n + p.tris.length, 0);
  const asm = (renderer) => `    <m-model3d${renderer ? ' renderer="svg"' : ''} style="height:440px">
      <script type="application/json">${JSON.stringify({models: [{src: 'data:model/gltf-binary;base64,' + g}],
        parts: {'台': {color: 'obj-gray'}, '軸受け': {color: 'obj-orange'}, '軸': {color: 'obj-gray'}, '歯車': {color: 'obj-blue'}, '止め輪': {color: 'obj-green'}},
        views: [{yaw: -30, pitch: 20}, {yaw: -30, pitch: 20, explode: 1, note: '分けて並べると、組み立ての順が見える'},
          {yaw: 20, pitch: 15, focus: '歯車', note: '歯車は軸に通り、止め輪で押さえる'},
          {yaw: -30, pitch: 20, section: {axis: 'z', at: 0}, note: '真ん中で切ると、軸が軸受けに入っているのが見える'}]})}</script>
    </m-model3d>`;
  return `<!DOCTYPE html>
<html lang="ja" data-theme="default">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>m-model3d の見本</title>
<!-- 生成物：node tools/model3d-demo.mjs が書く（形は台・軸受け・軸・歯車・止め輪の寸法から計算。${tris} 枚の三角形）。手で直さない -->
</head>
<body>
<div id="stage">

<section class="slide">
  <h2>歯車の軸の組み立て</h2>
  <div class="body">
${asm(false)}
  </div>
  <div class="concl"><span>→ 分けて並べると、どこに何が入るかが見える</span></div>
</section>

<section class="slide">
  <h2>歯車だけを読む（STL）</h2>
  <div class="body">
    <m-model3d style="height:440px">
      <script type="application/json">${JSON.stringify({models: [{src: 'data:model/stl;base64,' + s, name: '歯車', color: 'obj-blue'}],
        views: [{yaw: 0, pitch: 60}, {yaw: 40, pitch: 15, note: '歯は 16 枚'}, {yaw: 40, pitch: 15, section: {axis: 'x', at: 0}, note: '断面：中に軸の穴がある'}]})}</script>
    </m-model3d>
  </div>
  <div class="concl"><span>→ 1 つの形の STL も同じパーツで見せられる</span></div>
</section>

<section class="slide">
  <h2>同じ組み立てを SVG で描く（印刷・動画と同じ描き方）</h2>
  <div class="body">
${asm(true)}
  </div>
  <div class="concl"><span>→ GPU がないとき・印刷・動画はこの描き方</span></div>
</section>

</div>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv, file = path.join(ROOT, 'components', 'model3d', 'demo.html');
  if (a.includes('--stl')) fs.writeFileSync(a[a.indexOf('--stl') + 1], stl(assembly().find((p) => p.name === '歯車').tris));
  else if (a.includes('--glb')) fs.writeFileSync(a[a.indexOf('--glb') + 1], glb(assembly()));
  else if (a.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === demo(); console.log(same ? 'model3d demo: up to date' : 'model3d demo: out of date, run node tools/model3d-demo.mjs'); process.exitCode = same ? 0 : 1; }
  else { fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, demo()); console.log('wrote ' + path.relative(ROOT, file)); }
}
