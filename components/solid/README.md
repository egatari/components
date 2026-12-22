---
name: m-solid
display: 形の模型 / Shape model
version: 2.0.0
series: academic
tier: extra
summary: glTF（.glb）か STL の立体の形。ステップごとに向きを変え、形を分けて並べる・平面で切る・1 つを目立たせる。学習者はドラッグや矢印キーで回せる
steps: views の数 − 1（最初の view がステップ 0）
purposes: model
subjects: science
audiences: high-school
props: renderer, key, dur
---

試作（名前は仮）。歯車と軸のかみ合い、機械の断面、建物や道具の形を立体で見せるときに使う。

```json
{"models": [{"src": "data:model/gltf-binary;base64,…"}],
 "parts": {"歯車": {"color": "series-1", "explode": [0, 20, 0]}},
 "views": [{"yaw": -30, "pitch": 20}, {"explode": 1, "note": "分けて並べる"}, {"section": {"axis": "z", "at": 0}}]}
```

- `models`：`src` は .glb か STL の中身の base64。STL は 1 つにつき 1 つの形で、`name`・`color`・`explode` を付けられる
- `parts`：glTF のノードの名前ごとの `color`（`obj-…` か `series-…`）と `explode`（分けるときに動く向きと長さ。ファイルの単位。なければ中心から外へ）
- `views`：`yaw`・`pitch`（度）・`zoom`・`focus`（目立たせる形の名前）・`explode`（0〜1）・`section`（`axis` の軸に垂直な平面で切り、見ている側を外す。`at` は半分の大きさに対する −1〜1）・`note`（図の下の 1 行）
- 読まないもの：テクスチャ、材質、動き、圧縮（Draco、meshopt）、.glb の外のファイル

サンプルは `demo.html`。形は `tools/solid-demo.mjs` が寸法から計算したもので、ほかの人のデータは使っていない。
