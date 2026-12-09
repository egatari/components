// The tests build each component's demo with a pinned commit of Egatari Studio (tools/studio.json):
// its build (kit/build.mjs), runtime (kit/deck.js, kit/shape.js), themes, fonts and browser launcher.
// This keeps the harness small: nothing of Studio is copied into this repository.
//
//   node tools/studio.mjs          fetch the pinned Studio into .studio/ (if needed) and overlay this repository's components
//   import { studio } from './studio.mjs'; const S = await studio();   same, from a test
//
// tools/studio.json pins a full commit sha ("commit"); "ref" (or "tag") only names where it came from, for messages.
// .studio/ is a shallow fetch of exactly that commit (checked after checkout), with `npm ci` run in it.
// The overlay replaces Studio's own copy of the components with the files in components/ here:
//   - Studio up to v0.4.x reads components from <studio>/components/<name>/
//   - later Studio reads them from vendor/components/<name>/<version>/ with components.lock.json; the overlay then
//     writes version "0.0.0-test" and makes it the default in the lock
// Migrated element parts (2.0 parts with an element, e.g. m-bars): the pinned Studio has no parts registry, so the overlay
// writes, as their index.js, the registry shim with the parts they require and the part itself (tools/parts.mjs c2Bundle),
// and the tests play them through the shim's bridge to DECK; library parts are not overlaid. A Studio with the parts
// library 2.x gets this tree as a real catalogue instead (overlay2 below), and the tests use its own registry and player.
// Build-time rendering (spec §6.2): the pinned Studio does not render parts' declared fields yet, so build() first runs the
// stand-in producer (tools/katex-produce.mjs) on the deck when it uses a migrated part with katex fields, writing the result to
// <deck>.produced.html beside it (same folder, so relative files resolve) and building that. build(src, out, {produce: false})
// builds the deck as written (tools/test-c2-identity.mjs, for the 1.x side).
// Environment: EGATARI_STUDIO=<path> uses an existing Studio checkout instead (it is overlaid in place, so use a scratch copy).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalizeEol, toCrlf } from './identity.mjs';
import { isLibraryDir, migratedNames, c2Bundle } from './parts.mjs';
import { katexOf, katexParts, produceWith } from './katex-produce.mjs';

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const PIN = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'studio.json'), 'utf8'));
export const TEST_VERSION = '0.0.0-test';

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], shell: process.platform === 'win32' && cmd === 'npm' }).toString().trim();

// The parts of this repository: directories under components/ with an index.js
export function partNames() {
  return fs.readdirSync(path.join(ROOT, 'components'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(ROOT, 'components', d.name, 'index.js')))
    .map((d) => d.name).sort();
}
// The components (element parts, <m-<name>>): every part except the 2.0 library parts (tools/parts.mjs), which define no
// element and are not overlaid into Studio (the pinned Studio has no registry; tools/registry-shim.js stands in for tests)
export function componentNames() { return partNames().filter((n) => !isLibraryDir(path.join(ROOT, 'components', n))); }
// The 2.0 library parts (base, expr, …)
export function libraryNames() { return partNames().filter((n) => isLibraryDir(path.join(ROOT, 'components', n))); }

// Files of a component that are part of it (everything except out/ and dot files)
export function componentFiles(name) {
  const dir = path.join(ROOT, 'components', name), out = [];
  const walk = (rel) => {
    for (const d of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      if (d.name.startsWith('.') || (rel === '' && d.name === 'out')) continue;
      const r = rel ? `${rel}/${d.name}` : d.name;
      if (d.isDirectory()) walk(r); else if (d.isFile()) out.push(r);
    }
  };
  walk('');
  return out.sort();
}

function fetchStudio(dir) {
  const ok = () => {
    try { return run('git', ['rev-parse', 'HEAD'], dir) === PIN.commit && fs.existsSync(path.join(dir, 'node_modules', 'playwright-core')); } catch { return false; }
  };
  if (fs.existsSync(dir) && ok()) return;
  if (!/^[0-9a-f]{40}$/.test(PIN.commit || '')) throw new Error(`studio: tools/studio.json "commit" must be a full 40-hex sha, got ${JSON.stringify(PIN.commit)}`);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`studio: fetching ${PIN.repository} ${pinLabel()} into ${path.relative(ROOT, dir) || dir}`);
  // a shallow fetch of the exact commit (GitHub serves any reachable sha), whatever branch or tag it is on
  fs.mkdirSync(dir, { recursive: true });
  run('git', ['init', '--quiet'], dir);
  run('git', ['remote', 'add', 'origin', PIN.repository], dir);
  run('git', ['fetch', '--quiet', '--depth', '1', '--no-tags', 'origin', PIN.commit], dir);
  run('git', ['-c', 'advice.detachedHead=false', 'checkout', '--quiet', '--detach', 'FETCH_HEAD'], dir);
  const head = run('git', ['rev-parse', 'HEAD'], dir);
  if (head !== PIN.commit) throw new Error(`studio: fetched ${head}, expected ${PIN.commit} (stop and check)`);
  console.log('studio: npm ci');
  run('npm', ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], dir);
}

// "v0.4.3 (8419183)" or "main@03eaf06"
export function pinLabel() {
  const short = PIN.commit.slice(0, 7);
  return PIN.tag ? `${PIN.tag} (${short})` : `${PIN.ref || 'commit'}@${short}`;
}

// Studio's content hash of a part's folder (tools/components-update.mjs contentHash): sha256 of the JSON array of
// [relative path, sha256 of the file's bytes], sorted by path, plus LF
const sha = (b) => createHash('sha256').update(b).digest('hex');
export function contentHash(files) {
  return sha(JSON.stringify([...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([p, b]) => [p, sha(b)])) + '\n');
}

// Studio with the parts library 2.x (components2.lock.json, v0.6.2x): this repository's parts become a test catalogue the way
// a teacher's Studio gets a release. tools/release.mjs makes the release assets (manifest.json and the tarball) for
// TEST_CATALOGUE into .studio-release/, and Studio's own importer (tools/components2-update.mjs --from … --default) checks the
// tarball against the manifest, every file against its sha256, each index.js against the lock, and writes
// vendor/components/sha256/<content hash>/, vendor/components-2/manifest-<version>.json and components2.lock.json. Decks are
// built with --components-catalogue TEST_CATALOGUE; the 1.x catalogue stays as Studio ships it (its real 1.x versions).
// The two lock files and vendor/ are restored to Studio's commit first, so an earlier test catalogue never lingers; the import is
// skipped when the catalogue already there has the same manifest sha256.
// (read when a Studio is overlaid, not on import: tools/gallery.mjs runs from a copy of tools/ with no package.json beside it)
export const testCatalogue = () => `${JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/-.*$/, '')}-rc.999`;
async function overlay2(dir) {
  const TEST_CATALOGUE = testCatalogue();
  const lock2File = path.join(dir, 'components2.lock.json');
  // tools/release.mjs in a process of its own (it imports this module)
  const rel = path.join(ROOT, '.studio-release', TEST_CATALOGUE);
  fs.rmSync(rel, { recursive: true, force: true });
  run(process.execPath, [path.join(ROOT, 'tools', 'release.mjs'), TEST_CATALOGUE, '--out', rel], ROOT);
  const msha = createHash('sha256').update(fs.readFileSync(path.join(rel, 'manifest.json'))).digest('hex');
  const now = JSON.parse(fs.readFileSync(lock2File, 'utf8')), cat = now.catalogues && now.catalogues[TEST_CATALOGUE];
  if (!(cat && cat.manifestSha256 === msha && now.default === TEST_CATALOGUE)) {
    run('git', ['checkout', '--quiet', 'HEAD', '--', 'components.lock.json', 'components2.lock.json'], dir);
    run('git', ['clean', '-fdq', '--', 'vendor/components', 'vendor/components-2'], dir);
    run(process.execPath, [path.join(dir, 'tools', 'components2-update.mjs'), 'v' + TEST_CATALOGUE, '--from', rel, '--default'], dir);
  }
  const lock2 = JSON.parse(fs.readFileSync(lock2File, 'utf8')), content = lock2.catalogues[TEST_CATALOGUE].content;
  return { dir, layout: `catalogue ${TEST_CATALOGUE}`, catalogue: TEST_CATALOGUE, compDir: (name) => path.join(dir, 'vendor', 'components', 'sha256', content[name]) };
}

function overlay(dir) {
  const names = componentNames(), migrated = new Set(migratedNames(ROOT));
  // the code Studio reads for a component: its index.js, or for a migrated part the shim bundle
  const codeOf = (name) => migrated.has(name) ? Buffer.from(c2Bundle(ROOT, name)) : fs.readFileSync(path.join(ROOT, 'components', name, 'index.js'));
  const lockFile = path.join(dir, 'components.lock.json');
  const copy = (name, dest) => {
    fs.rmSync(dest, { recursive: true, force: true });
    for (const f of componentFiles(name)) {
      fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
      fs.copyFileSync(path.join(ROOT, 'components', name, f), path.join(dest, f));
    }
    if (migrated.has(name)) fs.writeFileSync(path.join(dest, 'index.js'), codeOf(name));
  };
  if (fs.existsSync(lockFile)) {
    // Studio with vendored components
    const lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
    lock.components ||= {};
    // Studio from v0.6.2x keeps each copy at vendor/components/sha256/<content hash>/ (the lock's "content" per version);
    // earlier Studio at vendor/components/<name>/<version>/
    const byContent = Object.values(lock.components).some((c) => c && c.content);
    const where = {};
    for (const name of names) {
      const c = lock.components[name] ||= { default: TEST_VERSION, versions: [], sha256: {}, ...(byContent ? { content: {} } : {}) };
      if (byContent) {
        const files = new Map(componentFiles(name).map((f) => [f, f === 'index.js' ? codeOf(name) : fs.readFileSync(path.join(ROOT, 'components', name, f))]));
        const hash = contentHash(files), dest = path.join(dir, 'vendor', 'components', 'sha256', hash);
        if (!fs.existsSync(dest)) copy(name, dest);
        c.content = { ...(c.content || {}), [TEST_VERSION]: hash };
        where[name] = dest;
      } else {
        copy(name, where[name] = path.join(dir, 'vendor', 'components', name, TEST_VERSION));
      }
      const code = normalizeEol(codeOf(name));
      const sha = createHash('sha256').update(code).digest('hex'), crlf = createHash('sha256').update(toCrlf(code)).digest('hex');
      c.default = TEST_VERSION;
      if (!c.versions.includes(TEST_VERSION)) c.versions.push(TEST_VERSION);
      c.sha256 = { ...c.sha256, [TEST_VERSION]: sha };
      if (c.crlfSha256) c.crlfSha256 = { ...c.crlfSha256, [TEST_VERSION]: crlf };
    }
    fs.writeFileSync(lockFile, JSON.stringify(lock, null, 2) + '\n');
    return { dir, layout: byContent ? 'vendor-sha256' : 'vendor', compDir: (name) => where[name] };
  }
  // Studio with components/ in the repository: replace them all (components removed here must not linger)
  const base = path.join(dir, 'components');
  for (const d of fs.existsSync(base) ? fs.readdirSync(base, { withFileTypes: true }) : []) if (d.isDirectory()) fs.rmSync(path.join(base, d.name), { recursive: true, force: true });
  for (const name of names) copy(name, path.join(base, name));
  return { dir, layout: 'components', compDir: (name) => path.join(base, name) };
}

let cached = null;
// Returns {dir, layout, catalogue?, compDir(name), build(src, out, {produce, catalogue}), produced(src, dir), bundle(name),
// folder(src, work, {catalogue}), browser: {launch, fileUrl}}
export async function studio() {
  if (cached) return cached;
  const dir = process.env.EGATARI_STUDIO ? path.resolve(process.env.EGATARI_STUDIO) : path.join(ROOT, '.studio');
  if (!process.env.EGATARI_STUDIO) fetchStudio(dir);
  const s = fs.existsSync(path.join(dir, 'components2.lock.json')) ? await overlay2(dir) : overlay(dir);
  const browser = await import(pathToFileURL(path.join(dir, 'kit', 'browser.mjs')).href);
  // a Studio with the 2.x catalogue renders the parts' declared fields itself (spec §6.2): no stand-in producer
  const K = s.catalogue ? null : await katexOf(), parts = s.catalogue ? {} : katexParts();
  // The deck as the producer would build it: src itself, or <deck>.produced.html beside it (in dir, when given: a folder with
  // the same files, e.g. the overlaid copy of a component, so that nothing is written into components/)
  const produced = (src, dir = null) => {
    if (!Object.keys(parts).length) return src;
    const html = fs.readFileSync(src, 'utf8'), r = produceWith(K, html, { deckDir: path.dirname(path.resolve(src)), parts });
    if (r.html === html) return src;
    const out = path.join(dir || path.dirname(src), path.basename(src).replace(/\.html?$/i, '') + '.produced.html');
    fs.writeFileSync(out, r.html);
    return out;
  };
  // catalogue: the parts library to build with: the test catalogue (default, when Studio has 2.x), or '1' for 1.x as shipped
  const build = (src, out, { produce = true, catalogue = s.catalogue } = {}) =>
    execFileSync(process.execPath, [path.join(dir, 'kit', 'build.mjs'), produce ? produced(src) : src, '-o', out, ...(catalogue ? ['--components-catalogue', catalogue] : [])], { stdio: 'pipe' });
  // bundle(name): a library or element part with the parts it requires, for a page that is not a Studio deck: through Studio's own
  // registry (kit/parts-registry.js) when Studio has one, else the shim
  const regFile = path.join(dir, 'kit', 'parts-registry.js');
  const bundle = (name) => c2Bundle(ROOT, name, s.catalogue && fs.existsSync(regFile) ? { registry: fs.readFileSync(regFile, 'utf8') } : {});
  // folder(src, work): a working folder as a teacher has it: src's folder copied to work (its out/ left out), with egatari.json
  // naming the catalogue (kit/check.mjs reads it there; build gets it as --components-catalogue). Returns the copied deck's path.
  const folder = (src, work, { catalogue = s.catalogue } = {}) => {
    const from = path.dirname(path.resolve(src));
    fs.mkdirSync(work, { recursive: true });
    fs.cpSync(from, work, { recursive: true, filter: (f) => path.relative(from, f).split(path.sep)[0] !== 'out' });
    if (catalogue) {
      const cfg = path.join(work, 'egatari.json'), j = fs.existsSync(cfg) ? JSON.parse(fs.readFileSync(cfg, 'utf8')) : {};
      fs.writeFileSync(cfg, JSON.stringify({ ...j, componentsCatalogue: catalogue }, null, 2) + '\n');
    }
    return path.join(work, path.basename(src));
  };
  cached = { ...s, build, produced, bundle, folder, browser };
  return cached;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = await studio();
  console.log(`studio: ${pinLabel()} at ${s.dir}, ${componentNames().length} components overlaid (${s.layout})`);
}
