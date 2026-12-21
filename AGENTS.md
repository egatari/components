# AGENTS.md — Egatari components

Rules for anyone, human or AI agent, changing this repository. How to propose and write a component is in [CONTRIBUTING.md](CONTRIBUTING.md); how releases are made is in [RELEASING.md](RELEASING.md).

- A component's name is decided by the maintainer in its proposal issue, and names are permanent. A new element component starts at 2.0.0, a library component (`kind: library`) at 1.0.0.
- Once a `name@version` is released, its `index.js` never changes (`tools/published.mjs` guards this). Changing `index.js` raises the component's version, its meta and its CHANGELOG. Tags are never moved, deleted or reused: a mistake is fixed in the next version.
- Pictures come only from the step and time (`render(k, t)`): no real-time clocks, timers or unseeded random. Colours come only from theme variables; one meaning keeps one colour in every component (`--emph` red is a marker, not the colour of a thing; domain colours use `--obj-*`). No network loads, no eval-like code. `tools/test-rules.mjs` and `tools/scan-code.mjs` check these.
- Text never overlaps whatever the data; only text meant to overlap carries `data-overlap="ok"`.
- Generated files are not edited by hand: after changing a README's frontmatter run `node tools/catalog.mjs` (CATALOG.md) and `node tools/gallery.mjs`.
- Quick checks before a push: `node tools/lint.mjs`, `node tools/test-terms.mjs`, `node tools/catalog.mjs --check`, `node tools/gallery.mjs --check`, and the component's own `tools/test-<name>.mjs`. Without `--check` the tools rewrite files. The full `npm test` uses browsers (30–40 minutes); look at the screenshots it writes.
- CI runs on `main`, tags and pull requests; for another branch run `gh workflow run test.yml --ref <branch>` and check the run's `headSha`.
- Wording follows Egatari Studio's glossary (`docs/terms.md`); keep established technical terms. README.en.md is not longer than README.md, and both have the same `<!-- llm: omit -->` blocks.
- Demo data is yours, public domain or fictional (A City, B Trading), with sources and licences named. Commit messages end with `Co-Authored-By:` lines only; no links to AI sessions or to private trackers.
