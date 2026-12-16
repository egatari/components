# /// script
# requires-python = ">=3.10"
# ///
"""The m-molecule demo coordinates (Å), computed here from typical bond lengths and angles; no coordinates are taken from a
database or another program, so the demo carries no third-party data (handoff #117). Prints one JSON line per molecule:
water, ethanol, benzene.

- water: O–H 0.9572 Å, H–O–H 104.52° (the measured gas-phase geometry), in the xy plane, O at the origin
- ethanol: C–C 1.512, C–O 1.425, C–H 1.093, O–H 0.963 Å; tetrahedral angles (109.47°) at both carbons, C–O–H 108.5°;
  staggered, with C–C–O–H anti (the O–H in the plane of C, C and O), the C, C, O plane as z = 0, centred on the mean of C, C, O
- benzene: a regular hexagon, C–C 1.39 Å, C–H 1.09 Å, in the xy plane, centred at the origin
Usage: python3 tools/molecule-demo.py            (prints the three molecules)
       python3 tools/molecule-demo.py --check    (fails unless components/molecule/demo.html uses exactly these)
"""
import json
import math
import re
import sys
from pathlib import Path


def r4(v):
    v = round(v, 4)
    return 0 if v == 0 else v


def place(a, b, c, bond, angle, torsion):
    """The point d with |cd| = bond, angle b-c-d = angle, torsion a-b-c-d = torsion (degrees)."""
    def sub(p, q): return [p[i] - q[i] for i in range(3)]
    def cross(p, q): return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
    def unit(p):
        n = math.sqrt(sum(x * x for x in p))
        return [x / n for x in p]
    bc = unit(sub(c, b))
    n = unit(cross(sub(b, a), bc))
    m = cross(n, bc)
    th, ph = math.radians(angle), math.radians(torsion)
    d2 = [-bond * math.cos(th), bond * math.sin(th) * math.cos(ph), bond * math.sin(th) * math.sin(ph)]
    return [c[i] + d2[0] * bc[i] + d2[1] * m[i] + d2[2] * n[i] for i in range(3)]


def water():
    half = math.radians(104.52 / 2)
    x, y = 0.9572 * math.sin(half), 0.9572 * math.cos(half)
    return [["O", 0, 0, 0], ["H", r4(x), r4(y), 0], ["H", r4(-x), r4(y), 0]]


def ethanol():
    T = 109.47
    c1 = [0.0, 0.0, 0.0]
    c2 = [1.512, 0.0, 0.0]
    o = [c2[0] - 1.425 * math.cos(math.radians(T)), 1.425 * math.sin(math.radians(T)), 0.0]
    h_o = place(c1, c2, o, 0.963, 108.5, 180)          # C–C–O–H anti, so the O–H stays in the plane
    h1 = place(o, c2, c1, 1.093, T, 180)               # the methyl H anti to O, in the plane
    h2 = place(o, c2, c1, 1.093, T, 60)
    h3 = place(o, c2, c1, 1.093, T, -60)
    h4 = place(o, c1, c2, 1.093, T, 120)               # the CH2 hydrogens, above and below the plane
    h5 = place(o, c1, c2, 1.093, T, -120)
    atoms = [("C", c1), ("C", c2), ("O", o)]
    atoms += [("H", h1), ("H", h2), ("H", h3), ("H", h4), ("H", h5), ("H", h_o)]
    cx = [(c1[i] + c2[i] + o[i]) / 3 for i in range(3)]
    return [[e, r4(p[0] - cx[0]), r4(p[1] - cx[1]), r4(p[2] - cx[2])] for e, p in atoms]


def benzene():
    out = []
    for e, d in (("C", 1.39), ("H", 1.39 + 1.09)):
        for k in range(6):
            a = math.radians(60 * k)
            out.append([e, r4(d * math.cos(a)), r4(d * math.sin(a)), 0])
    return out


MOLS = {"水": water(), "エタノール": ethanol(), "ベンゼン": benzene()}

if __name__ == "__main__":
    if "--check" in sys.argv:
        demo = Path(__file__).resolve().parent.parent / "components" / "molecule" / "demo.html"
        text = demo.read_text(encoding="utf-8")
        bad = 0
        for m in re.finditer(r'<script type="application/json">(.*?)</script>', text, re.S):
            for mol in json.loads(m.group(1))["molecules"]:
                want = MOLS["ベンゼン"] if mol["name"] == "" else MOLS.get(mol["name"])
                if want is None or mol["atoms"] != want:
                    print(f"FAIL {demo.name}: {mol['name'] or '(no name)'} is not the computed geometry (tools/molecule-demo.py)")
                    bad += 1
        print("molecule-demo: ok" if not bad else f"{bad} molecule(s) differ")
        sys.exit(1 if bad else 0)
    for name, atoms in MOLS.items():
        print(json.dumps({"name": name, "atoms": atoms}, ensure_ascii=False))
