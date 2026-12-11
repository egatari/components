# Egatari components

[日本語](README.ja.md)

Animated figures (Web Components) for [Egatari Studio](https://github.com/egatari/egatari-studio): bars that grow step by step, flow diagrams that assemble, curves drawn one by one, kanbun read in order, and more. Studio builds them into Egatari files ([format](https://github.com/egatari/egatari-spec)): one HTML file that plays offline. See them in the [gallery](https://egatari.org/gallery/) or use them in [Egatari Studio](https://studio.egatari.org/).

Authors use the parts inside Studio and never need this repository. It is for people who propose a part, implement one, or maintain Studio.

The list is in **[CATALOG.md](CATALOG.md)**. It lists the element parts: each defines an element `<m-<name>>` and lives in `components/<name>/`:

| File | What it is |
|---|---|
| `index.js` | the custom element `<m-<name>>` (it follows Studio's [part contract](https://github.com/egatari/egatari-studio/blob/main/docs/contract.md#3-parts-web-components)) |
| `README.md` | frontmatter (`name`, `version`, `series`, `tier` (and `set`), `summary`, `steps`, `props`) and how to use it |
| `demo.html` | a 1–2 slide sample file |

The other folders are library parts (`kind: library` in their README): code that element parts share through `requires`, such as `base`, `shape`, `plot`, `icons` and the `*-core` parts. They define no element, have no `demo.html` and are not in CATALOG.md.

## Using them

You do not install anything from here. Each Studio release carries a copy of the parts it was tested with (`vendor/components/<name>/<version>/`, pinned in `components2.lock.json`). Studio maintainers bring in a new release with

```bash
node tools/components2-update.mjs vX.Y.Z --default
```

which downloads the release tarball, checks it against `manifest.json` and keeps every version it has ever brought in, so that a file built with an older version can still be rebuilt exactly.

## Releases and versions

Three kinds of number appear:

1. **The release, `vX.Y.Z` (2.x).** A release of the whole library: a tag with a tarball and a manifest. 2.0 changed the contract for element parts.
2. **Each part's `version`** (in its README's frontmatter, for example `base` 1.3.1 or `bars` 2.1.2). An Egatari file records this number, not the release's. One release carries many part versions, and a part keeps its version across releases until its code changes.
3. **The 1.x releases (up to v1.13.1).** Parts from before 2.0. Studio keeps them (in `components.lock.json`, beside `components2.lock.json` for 2.x) so that files built before 2.0 still rebuild.

- A release is a tag `vX.Y.Z` with two assets: `egatari-components-vX.Y.Z.tar.gz` (every part's files and `LICENSE`) and `manifest.json` (`name`, `version`, the SHA-256 of the tarball, and the SHA-256 of every file, including each `index.js`). The release notes repeat the tarball's SHA-256. The tarball's hash is byte-exact; the per-file hashes are identity hashes as in [spec §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles): for text files, CRLF and lone CR become LF and a leading UTF-8 BOM is removed before hashing, so a checkout on any system gives the same hash. Files are stored with LF.
- **Yanked releases.** A release may be withdrawn (for example after a security fix). It stays available; the newest release's `manifest.json` lists it under `yanked` with the `replacement` version, a `reason` and a `date`. From 2.0, a single part's version may be withdrawn the same way: the part's entry lists it under `withdrawn` ([SECURITY.md](SECURITY.md#yanked-versions)). Editors offer a rebuild and never substitute silently ([spec §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles)).
- **Tags are never moved or reused.** A fix is a new version.
- An Egatari file records each registry part as `{name, version, sha256}`, where `sha256` covers `index.js` only ([spec §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles)). Changing a part's `index.js` (other than its line endings) changes its hash, so editors can tell which version a file needs.
- Version numbers: a change that can alter how an existing file looks (layout, timing, steps) is a minor or major version; a major version also breaks the data a file writes.

How a release is made: [RELEASING.md](RELEASING.md).

## Proposing a part

Open a [proposal issue](https://github.com/egatari/components/issues/new?template=proposal.yml). It asks for an example, where you used it, a draft of the data, the final state, why inline SVG with Studio's motion primitives is not enough, the rights to everything in it, what must stay readable when static, and where else it would help. The maintainer decides the name at that stage. Details: [CONTRIBUTING.md](CONTRIBUTING.md).

Bugs in a part: [bug report](https://github.com/egatari/components/issues/new?template=bug.yml). Bugs in Studio, the build or a file go to [Egatari Studio](https://github.com/egatari/egatari-studio/issues).

## Tests

```bash
npm test
```

Node 22 or later and Chrome, Edge or Playwright's Chromium. The tests build every demo with a pinned commit of Egatari Studio (the full commit sha in [tools/studio.json](tools/studio.json)); the first run fetches exactly that commit into `.studio/` and runs `npm ci` there (the only network access). They run Studio's own checker (`kit/check.mjs`) on every demo: no errors (warnings are listed). They also scan part code for eval-like code (`tools/scan-code.mjs`) and test the expression evaluator of `m-sweep` and `m-curves` (`tools/test-expr.mjs`). They check, for each demo: no console errors, a screenshot of each step (mid-motion and final), determinism (the same position draws the same pixels after jumping elsewhere and back), text at least 24 px, no overlapping text or text outside the slide; and that wrong-shaped data shows an inline placeholder instead of throwing. CI runs them on Linux, macOS and Windows.

## Security

Parts never run a file's data as code; `m-sweep` and `m-curves` evaluate their formulas with a small arithmetic parser. Grammar, audit and how to report a vulnerability: [SECURITY.md](SECURITY.md).

## History

These parts were developed inside Egatari Studio (formerly motion-academic-slides) and moved here with their history in October 2026; v1.0.0 is byte-identical to `components/` in Studio v0.4.3 (commit 8419183).

## License

[MIT](LICENSE), the same as Egatari Studio. The demos' texts are the authors' own, public domain (classical Chinese and Japanese texts) or fictional (company names and numbers).

One exception: `components/kakijun/index.js` contains an OFL-1.1 data block (kana stroke shapes derived from strokesvg (Klee One), between `/*@egatari-block strokes*/` and `/*@egatari-block-end*/`), so that part is `MIT AND OFL-1.1`; see [components/kakijun/OFL.txt](components/kakijun/OFL.txt) and [NOTICE](NOTICE).
