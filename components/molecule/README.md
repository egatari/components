---
name: m-molecule
version: 2.0.0
series: academic
tier: extra
summary: 分子の立体の模型（球と棒）。ステップごとにカメラの向きを変え、1 つの分子を目立たせる（試作）
steps: views の数 − 1（最初の view がステップ 0）
purposes: model
subjects: science
audiences: high-school
props: renderer, symbols, spin, dur
---

**試作（handoff #117）**。大きさ・表示が決定的か・iPad での重さを測るためのもので、まだパーツ集に入れない。

分子の形（水の折れ曲がり、エタノールの骨格、ベンゼンの平らな環）を立体で見せるときに使う。原子は球、結合は棒。ステップごとにカメラの向きが次の view へ回り、`focus` の分子のほかは薄くなる。

```json
{"molecules": [{"name": "水", "atoms": [["O", 0, 0, 0], ["H", 0.757, 0.586, 0], ["H", -0.757, 0.586, 0]]}],
 "views": [{"yaw": 0, "pitch": 0}, {"yaw": 90, "pitch": 20, "note": "横から見る"}]}
```

- `molecules`：分子の並び（8 つまで）。`atoms` は `[元素, x, y, z]`（Å）、`bonds`（省略可）は `[i, j, 次数]`（その分子の中の原子の番号、0 から。次数は 1〜3）。`bonds` がなければ原子の距離から単結合をつなぐ。`at`（省略可）は分子の中心を置く位置。なければ横に並べる
- `views`：カメラの向き。`yaw`（縦の軸のまわり、度）・`pitch`（横の軸のまわり、度）・`zoom`（既定 1）・`focus`（目立たせる分子の `name`）・`note`（図の下に出す 1 行。読み上げの名前にも入る）
- 色：C は `--fg`、H は `--line`、O は `--emph`、N は `--term`、そのほかは `--accent2`
- 属性：`renderer`（`webgl` 既定・`svg`）、`symbols`（原子の記号を球に書く、既定 true。球が小さい・隠れているときは書かない）、`spin`（`each`：分子ごとにその場で回す。分子が 2 つ以上のときの既定／`all`：全体を 1 つとして回す）、`dur`（1 ステップの秒数、既定 1.5）

<!-- llm: omit -->
作る人向けの注（試作で確かめたこと）

- 描き方は 2 つ。WebGL：ページに 1 つの WebGL の文脈（context）をすべての m-molecule で共有し、描いた絵を要素ごとの 2D の canvas に写す（ブラウザは文脈を 16 ほどしか持たず、古いものから捨てる。要素ごとに文脈を作ると 24 枚の教材で 8 枚が失われた）。頂点は mount で 1 度だけ作り、1 コマは 1 回の drawArrays。SVG：球を円、棒を線にして奥から順に重ねる。WebGL がないとき・GPU がなくソフトウェアで描くとき（SwiftShader・llvmpipe など。1 コマ約 8 ms で SVG の 0.5 ms より遅く、絵を写すたびに画素を読み戻す）・文脈が失われているあいだ・印刷（beforeprint〜afterprint）・`renderer="svg"` で使う
- 絵は (k, t) だけで決まる：カメラは views[k−1] から views[k] へ `base.prog` で補間し、自動で回り続けない。同じ GPU なら同じ (k, t) で同じ画素（Chromium の Metal と SwiftShader で確かめた）。GPU が違えば画素は少し違う（試験は画素ではなく SVG の道で比べる）
- 文脈が失われたら SVG で描き、戻ったら頂点を作り直して WebGL に戻る（WEBGL_lose_context で確かめた）
- 色はテーマの変数を 1×1 の canvas で RGB にして WebGL に渡す（m-heatmap と同じやり方。oklch も読める）
- 字（分子の名前・原子の記号・view の note）は SVG で canvas の上に重ねる。24px 以上。原子の記号には球の色の縁取りを付ける（どちらの描き方でも読め、コントラストの試験にも見える）。薄くした分子には記号を書かず、名前は --muted にする
<!-- llm: end -->
