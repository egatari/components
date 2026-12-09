// Known difference 1: brief (TMLlaboratory/egatari-handoff #163). Studio 3aeb7f9 (2026-11-02, in v0.6.16 and later) gave every
// field of a data shape its type in DECK.shape.brief; components/shape 1.0.0 is a copy of kit/shape.js@03eaf06, before that.
// The spec does not fix the brief's text (a sentence for people and the AI, not a rule; standards ruling on #157), so the
// shape part is re-copied as 1.0.1 with base 1.3.1 in the same release as #160 (#163). Until then test-part-shape and test-base
// accept a brief that differs only as one of the fixed pairs in known-brief.json: [shape@1.0.0's brief, the pinned Studio's],
// for the pinned Studio commit only. Any other difference, in brief or in any other field, still fails.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, PIN } from './studio.mjs';

const K = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'known-brief.json'), 'utf8'));
const pairs = new Map(K.pairs);
const shapeVersion = (fs.readFileSync(path.join(ROOT, 'components', 'shape', 'index.js'), 'utf8').match(/name: *"shape", *version: *"([^"]+)"/) || [])[1];
// the pairs apply only to the shape part and the Studio commit they were taken from
export const known = PIN.commit === K.studioCommit && shapeVersion === K.shape;
export const label = `既知の違い 1：brief（${K.issue}）`;
export const used = new Set();
// true when the part's brief and the reference's are the same, or are one of the fixed pairs
export function briefSame(part, ref) {
  if (part === ref) return true;
  if (known && pairs.get(part) === ref) { used.add(part); return true; }
  return false;
}
export const note = () => known
  ? `${label}: shape@${K.shape} vs Studio ${K.studioCommit.slice(0, 7)} — ${used.size} of the ${pairs.size} fixed pairs met here; every other field must be equal`
  : `${label}: not applied (shape ${shapeVersion}, Studio ${PIN.commit.slice(0, 7)}): briefs must be equal`;
