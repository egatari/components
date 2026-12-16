// Static checks of the part rules that no other test covers (handoff #167, from the GA must-test map of 2026-12-09):
//   network    spec §6.1: a part reads no other file while it plays. Refused in part code: fetch, XMLHttpRequest, Worker,
//              SharedWorker, EventSource, WebSocket, WebTransport, RTCPeerConnection, sendBeacon, importScripts,
//              serviceWorker; an http(s):// or protocol-relative URL where something is loaded: a src/href/srcset/poster/
//              data/action key or setAttribute, url(…) or @import in CSS text (import(…) is refused by tools/scan-code.mjs).
//              data: and blob: URLs are allowed; a URL in a licence note or as an XML namespace loads nothing.
//   colour     spec §8.4 Theme colours (M142): colours only through the theme's custom properties. Refused: a literal colour
//              (#hex, rgb()/hsl()/hwb()/lab()/lch()/oklab()/oklch() with numbers, a CSS colour name) where a colour is set:
//              a fill/stroke/color/…: key in an object, setAttribute("fill", …), el.style.fill = …, ctx.fillStyle = …, and
//              fill:…; in CSS text. The fallback of var(--obj-…, …) may be a literal colour of that name (spec §8.4).
//   vocabulary spec §8.4 (M147): every var(--name) is in the spec's vocabulary, is a property the part sets itself
//              (`--name:` in its CSS, setProperty("--name", …)), or carries its own fallback (var(--mm-gap, 18px): a knob
//              an author may set on the element); themes may add properties, parts must not depend on them.
//   fallback   spec §8.4 (M143): var(--lit, …), var(--obj-…, …) and var(--ramp-N, …) always carry a fallback; the fallback of
//              --lit and --ramp-N holds no literal colour (it is built from the roles).
//   motion     spec §6.1 / §8.4: a part draws from (k, t) only, so it starts no motion that runs on its own clock: no
//              element.animate(…), new Animation / KeyframeEffect, no animation… or transition… style property set from
//              script (style.x = …, style.setProperty("animation…", …)), no CSS animation, @keyframes or transition in its
//              CSS text, no SVG SMIL (an animate, animateTransform, animateMotion or set element, created or in markup),
//              no requestAnimationFrame, setInterval or setTimeout (the player's reduced-motion rule reaches CSS animations
//              but neither Web Animations nor SMIL; handoff #167, 12/15 and 12/16).
// Strings built by concatenation ("var(--" + role + ")") are checked where the pieces are literal: a piece that ends in
// var(--lit, var(--obj- or var(--ramp- must be followed, in the same expression, by a piece that starts with ",".
// Comments are skipped (the tokenizer of tools/scan-code.mjs).
//   node tools/test-rules.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokens } from './scan-code.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// spec §8.4: the roles, object colours, ramps, tints, series, fonts and --preview-opacity
const OBJ = ['white', 'black', 'red', 'green', 'yellow', 'blue', 'brown', 'purple', 'pink', 'orange', 'gray'];
export const VOCAB = new Set(['fg', 'bg', 'emph', 'term', 'accent2', 'muted', 'line', 'lit', 'caution', 'warn',
  ...OBJ.map((c) => 'obj-' + c), ...[1, 2, 3, 4, 5].map((i) => 'ramp-' + i), 'term-tint', 'emph-tint',
  ...[1, 2, 3, 4].map((i) => 'series-' + i), 'font-sans', 'font-mincho', 'font-cap', 'preview-opacity']);

// Allowed exceptions, with the reason: file → {rule: count}
export const ALLOW = {
  // a mask's luminance (white = show), never a colour on the screen
  'components/curves/index.js': { colour: 1 },
  // a 1×1 canvas parses a CSS colour: fillStyle is set to a sentinel to see whether the value was accepted; nothing is drawn with it
  'components/heatmap/index.js': { colour: 1 },
  'components/map-japan/index.js': { colour: 1 },
  'components/map-world/index.js': { colour: 1 },
  'components/orbit/index.js': { colour: 1 },
  // the same parse, resetting fillStyle to black first so that the computed colour, not the last one, is what gets read
  'components/view3d/index.js': { colour: 1 },
  // a library part (the facePart of the cast extension, spec extensions/cast.md §2.1), not an element on a slide: the caller
  // sets --cast-colour on the parent when it passes no opts.colour, as the part's README promises; §8.4's vocabulary is
  // what element parts read from the theme. A library part gets no ctx, so ctx.cast cannot replace it (standards, 12/16)
  'components/cast-face/index.js': { vocabulary: 1 },
};

const COLOUR_PROPS = ['fill', 'stroke', 'color', 'background', 'background-color', 'stop-color', 'flood-color', 'lighting-color',
  'border-color', 'outline-color', 'caret-color', 'text-decoration-color', 'column-rule-color', 'fillStyle', 'strokeStyle',
  'shadowColor', 'backgroundColor', 'stopColor', 'floodColor', 'borderColor', 'outlineColor'];
const PROP_RE = new RegExp('^(' + COLOUR_PROPS.join('|') + ')$');
const CSS_RE = new RegExp('(?:^|[;{\\s"])(' + COLOUR_PROPS.filter((p) => /^[a-z-]+$/.test(p)).join('|') + ')\\s*:\\s*([^;}]*)', 'g');
const NAMED = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
  'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen ' +
  'darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray ' +
  'darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia ' +
  'gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender ' +
  'lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink ' +
  'lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta ' +
  'maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise ' +
  'mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
  'palegoldenrod palegreen palevioletred papayawhip peru pink plum powderblue purple rebeccapurple red rosybrown royalblue ' +
  'saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue ' +
  'tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const LIT_RE = /#[0-9a-f]{3,8}(?![0-9a-z])|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.+-]/i;
// a literal colour in a value, outside the fallback of var(--obj-…, …)
export const literalColour = (v) => {
  v = v.replace(/var\(--obj-[a-z]+\s*,[^)]*\)/g, '');
  return LIT_RE.test(v) || v.split(/[\s,()/]+/).some((w) => NAMED.has(w.toLowerCase()));
};
const NETWORK = new Set(['fetch', 'XMLHttpRequest', 'Worker', 'SharedWorker', 'EventSource', 'WebSocket', 'WebTransport',
  'RTCPeerConnection', 'sendBeacon', 'importScripts', 'serviceWorker']);
const URL_RE = /^\s*(https?:)?\/\/[^\s]/i;
const URL_PROPS = /^["']?(src|href|xlink:href|srcset|poster|data|action|formAction)["']?$/;
const CSS_URL_RE = /url\(\s*["']?\s*(https?:)?\/\/|@import/i;
const MOTION_PROPS = /^(animation|animation[A-Z]\w*|webkitAnimation\w*|transition|transition[A-Z]\w*|webkitTransition\w*)$/;
const MOTION_CSS = /(?:^|[;{\s"])(animation(?:-[a-z-]+)?|transition(?:-[a-z-]+)?)\s*:|@keyframes/;
const MOTION_PROP_NAME = /^(-webkit-)?(animation|transition)(-[a-z-]+)?$/;
const SMIL = /^(animate|animateTransform|animateMotion|set)$/;
const SMIL_MARKUP = /<(animate|animateTransform|animateMotion|set)[\s/>]/;
const MAKERS = /^(el|createElement|createElementNS)$/;
const CLOCKS = new Set(['requestAnimationFrame', 'setInterval', 'setTimeout']);
const NEEDS_FALLBACK = /var\(--(lit|obj-[a-z]+|ramp-[1-5])\s*(\)|$)/;
const OPEN_FALLBACK = /var\(--(lit|obj-|ramp-)$/;

export function check(src, rel) {
  const found = [], counts = Object.create(null);
  const exc = (rule, msg) => { counts[rule] = (counts[rule] || 0) + 1; found.push({ rule, msg }); };
  const t = tokens(src);
  const own = new Set();
  for (const x of t) if (x.k === 'str') {
    for (const m of x.s.matchAll(/(?:^|[;{\s"])--([a-zA-Z0-9-]+)\s*:/g)) own.add(m[1]);
    if (/^--[a-zA-Z0-9-]+$/.test(x.s)) own.add(x.s.slice(2));   // setProperty("--name", …), getPropertyValue("--name")
  }
  for (let j = 0; j < t.length; j++) {
    const x = t[j], p1 = t[j - 1], p2 = t[j - 2], p3 = t[j - 3], n1 = t[j + 1];
    const at = `${rel}:${x.line}`;
    if (x.k === 'id' && NETWORK.has(x.s)) exc('network', `${at}: ${x.s} (spec §6.1: a part reads no other file while it plays)`);
    if (x.k === 'id' && MOTION_PROPS.test(x.s) && p1 && p1.s === '.' && n1 && n1.s === '=') exc('motion', `${at}: .${x.s} = … (a motion on its own clock; draw from (k, t))`);
    if (x.k === 'id' && x.s === 'animate' && p1 && p1.s === '.' && n1 && n1.s === '(') exc('motion', `${at}: .animate(…) (Web Animations run on their own clock and ignore reduced motion)`);
    if (x.k === 'id' && (x.s === 'Animation' || x.s === 'KeyframeEffect') && p1 && p1.s === 'new') exc('motion', `${at}: new ${x.s}(…) (Web Animations run on their own clock and ignore reduced motion)`);
    if (x.k === 'id' && CLOCKS.has(x.s)) exc('motion', `${at}: ${x.s} (a real-time clock; draw from (k, t))`);
    if (x.k !== 'str') continue;
    const s = x.s;
    const urlKey = p1 && p1.s === ':' && p2 && URL_PROPS.test(p2.s) && p3 && /^[{,]$/.test(p3.s)
      || p1 && p1.s === ',' && p2 && p2.k === 'str' && URL_PROPS.test(p2.s) && p3 && p3.s === '('
      || p1 && p1.s === '=' && p2 && URL_PROPS.test(p2.s) && p3 && p3.s === '.';
    if (urlKey && URL_RE.test(s) || CSS_URL_RE.test(s)) exc('network', `${at}: loads ${JSON.stringify(s.slice(0, 60))} (spec §6.1: no other file; data: and blob: only)`);
    if (MOTION_CSS.test(s)) exc('motion', `${at}: CSS animation, transition or @keyframes in ${JSON.stringify(s.slice(0, 60))}`);
    if (MOTION_PROP_NAME.test(s) && p1 && p1.s === '(' && p2 && p2.s === 'setProperty') exc('motion', `${at}: setProperty("${s}", …) (a motion on its own clock)`);
    if (SMIL_MARKUP.test(s)) exc('motion', `${at}: SVG SMIL in markup ${JSON.stringify(s.slice(0, 60))} (runs on its own clock; reduced motion does not reach it)`);
    if (SMIL.test(s)) {
      // the element name given to el("animate", …), createElement("set") or createElementNS(ns, "animateMotion")
      let call = null;
      if (p1 && p1.s === '(') call = p2;
      else if (p1 && p1.s === ',') for (let b = j - 2, depth = 0; b >= 0 && b > j - 12; b--) {   // the second argument: back to the call's "("
        const y = t[b];
        if (y.s === ')') depth++; else if (y.s === '(') { if (depth === 0) { call = t[b - 1]; break; } depth--; } else if (depth === 0 && /^[;,{}]$/.test(y.s)) break;
      }
      // animate, animateTransform and animateMotion as the first argument of any call (a helper such as svg(tag, …) or
      // add(tag, …)); "set" only where an element is made, since set is a common word in data
      if (call && call.k === 'id' && (MAKERS.test(call.s) || s !== 'set' && p1.s === '(')) exc('motion', `${at}: an SVG <${s}> element (SMIL runs on its own clock; reduced motion does not reach it)`);
    }
    // colours set from a literal
    for (const m of s.matchAll(CSS_RE)) if (literalColour(m[2])) exc('colour', `${at}: ${m[1]}: ${m[2].trim().slice(0, 40)} (spec §8.4: theme colours only)`);
    const key = p1 && p1.s === ':' && p2 && PROP_RE.test(p2.s.replace(/^["']|["']$/g, '')) && p3 && /^[{,]$/.test(p3.s) ? p2.s
      : p1 && p1.s === ',' && p2 && p2.k === 'str' && PROP_RE.test(p2.s) && p3 && p3.s === '(' ? p2.s
      : p1 && p1.s === '=' && p2 && PROP_RE.test(p2.s) && p3 && p3.s === '.' ? p2.s : null;
    if (key && literalColour(s)) exc('colour', `${at}: ${key} = ${JSON.stringify(s.slice(0, 40))} (spec §8.4: theme colours only)`);
    // vocabulary
    for (const m of s.matchAll(/var\(--([a-zA-Z0-9-]+)\s*(,?)/g)) {
      const nm = m[1];
      if (VOCAB.has(nm) || own.has(nm) || m[2] === ',') continue;
      if (/^(ramp|obj|series)-$/.test(nm) || nm === '') continue;   // the start of a name built by concatenation
      exc('vocabulary', `${at}: var(--${nm}) is not in spec §8.4's vocabulary and the part does not set it (themes may add properties; parts must not depend on them)`);
    }
    // fallbacks
    const nf = s.match(NEEDS_FALLBACK);
    if (nf) exc('fallback', `${at}: var(--${nf[1]}) without a fallback (spec §8.4: var(--${nf[1]}, …))`);
    for (const m of s.matchAll(/var\(--(lit|ramp-[1-5])\s*,([^)]*\)?)/g)) if (literalColour(m[2])) exc('fallback', `${at}: the fallback of --${m[1]} holds a literal colour (spec §8.4: built from the roles)`);
    if (OPEN_FALLBACK.test(s)) {
      // "var(--obj-" + name + ", " + …: the next literal piece of the same expression starts the fallback
      let k = j + 1, depth = 0, next = null;
      for (; k < t.length && k < j + 16; k++) {
        const y = t[k];
        if (y.s === '(') depth++; else if (y.s === ')') { if (depth === 0) break; depth--; } else if (depth === 0 && /^[;,:?]$/.test(y.s)) break;
        if (y.k === 'str') { next = y; break; }
      }
      if (!next || !/^\s*[)a-z0-9-]*\s*,/.test(next.s)) exc('fallback', `${at}: ${JSON.stringify(s.slice(-20))} + … is not followed by a fallback (", …")`);
    }
  }
  const allow = Object.assign(Object.create(null), ALLOW[rel]);
  const out = [];
  for (const rule of new Set(found.map((f) => f.rule))) {
    if ((counts[rule] || 0) > (allow[rule] || 0)) out.push(...found.filter((f) => f.rule === rule).map((f) => f.msg));
  }
  for (const [rule, k] of Object.entries(allow)) if ((counts[rule] || 0) !== k) out.push(`${rel}: ALLOW lists ${k} ${rule} but there are ${counts[rule] || 0} (tools/test-rules.mjs ALLOW)`);
  return out;
}

export function partFiles(root = ROOT) {
  return fs.readdirSync(path.join(root, 'components')).sort()
    .map((d) => `components/${d}/index.js`).filter((f) => fs.existsSync(path.join(root, f)));
}

// Each rule on its own examples: it must find each bad one and nothing in the good ones
const PROBES = [
  ['fetch("x.json")', 1], ['new Worker(u)', 1], ['navigator.sendBeacon(u, d)', 1], ['var s = new WebSocket(u)', 1],
  ['img.src = "https://example.org/a.png"', 1], ['img.src = "//cdn.example.org/a.js"', 1], ['el("image", {href: "https://x.org/a.png"})', 1],
  ['e.setAttribute("src", "http://x.org/a.js")', 1], ['s = "a{background:url(https://x.org/a.png)}"', 1], ['s = "@import \'t.css\';"', 1],
  ['var note = {source: "https://github.com/x/y"}', 0],
  ['document.createElementNS("http://www.w3.org/2000/svg", "g")', 0], ['img.src = "data:image/png;base64,AAAA"', 0],
  ['el("rect", {fill: "#d62728"})', 1], ['el("rect", {"stroke": "red"})', 1], ['e.setAttribute("fill", "rgb(1, 2, 3)")', 1],
  ['e.style.color = "white"', 1], ['g.fillStyle = "#000"', 1], ['s = "fill:#ff0000;stroke:var(--fg)"', 1],
  ['el("rect", {fill: "var(--emph)"})', 0], ['el("rect", {fill: "var(--obj-red, #d62728)"})', 0], ['var c = x ? y.color : "white"', 0],
  ['var label = "white keys"', 0], ['el("rect", {fill: "none", stroke: "currentColor"})', 0],
  ['el("rect", {fill: "var(--brand)"})', 1], ['s = "a{gap:var(--mm-gap,18px)}"', 0], ['s = ":host{--gap:4px} a{margin:var(--gap)}"', 0], ['e.style.setProperty("--n", 3); s = "var(--n)"', 0],
  ['el("circle", {fill: "var(--lit)"})', 1], ['el("circle", {fill: "var(--lit, var(--accent2))"})', 0],
  ['el("circle", {fill: "var(--lit, #ffd700)"})', 2], ['el("circle", {fill: "var(--obj-red)"})', 1],
  ['return "var(--obj-" + en + ", " + OBJ[en] + ")"', 0], ['return "var(--obj-" + en + ")"', 1],
  ['return "var(--ramp-" + (k + 1) + ", " + old + ")"', 0],
  ['e.animate([{opacity: 0}, {opacity: 1}], {duration: 600, iterations: Infinity})', 1], ['e.style.animation = "spin 1s infinite"', 1],
  ['e.style.animationIterationCount = "infinite"', 1], ['s = "@keyframes spin{to{transform:rotate(1turn)}}"', 1],
  ['s = "a{transition:opacity .2s}"', 1], ['var transitionLabel = 1; o.transitions = []', 0],
  ['D.el("animate", {attributeName: "r", dur: "1s", repeatCount: "indefinite"}, c)', 1], ['document.createElementNS(NS, "animateTransform")', 1],
  ['base.el("animateMotion", {dur: "2s"}, g)', 1], ['svg("animateTransform", {type: "rotate"}, g)', 1], ['add("animate", a)', 1], ['add("set", a)', 0], ['document.createElementNS("http://www.w3.org/2000/svg", "set")', 1],
  ['g.innerHTML = "<animate attributeName=\'x\' dur=\'1s\'/>"', 1], ['var kind = KIND[d.kind || "set"]; m.set("a", 1)', 0],
  ['e.style.setProperty("animation", "spin 1s infinite")', 1], ['e.style.setProperty("transition-duration", "1s")', 1], ['e.style.setProperty("--n", 3)', 0],
  ['var a = new Animation(new KeyframeEffect(e, [], 1000))', 2], ['requestAnimationFrame(draw)', 1], ['var h = setInterval(tick, 1000)', 1], ['setTimeout(f, 10)', 1],
];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const [src, n] of PROBES) {
    const got = check(src, 'probe').length;
    if (got !== n) { console.log(`FAIL test-rules self-check: ${src} gave ${got}, expected ${n}`); bad++; }
  }
  if (bad) process.exit(1);
  const found = [];
  for (const rel of partFiles()) found.push(...check(fs.readFileSync(path.join(ROOT, rel), 'utf8'), rel));
  for (const rel of Object.keys(ALLOW)) if (!partFiles().includes(rel)) found.push(`${rel}: listed in ALLOW but not a part`);
  for (const f of found) console.log('FAIL ' + f);
  console.log(found.length ? `\n${found.length} problem(s): part rules (spec §6.1, §8.4; handoff #167)` : `test-rules: ok (${partFiles().length} parts, ${PROBES.length} probes)`);
  process.exit(found.length ? 1 : 0);
}
