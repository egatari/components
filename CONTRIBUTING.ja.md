# 貢献の手引き

[English](CONTRIBUTING.md)（英語が正本）

提案・不具合の報告・プルリクエストを歓迎します。日本語でも英語でも構いません。

## 1. パーツにする前に：図はスライドの中で描く

たいていの図はパーツにしなくて済みます。スライドにはインライン SVG を描き、`data-step`・印・モーフ・カメラ（Studio の動きの素。Studio の[規約](https://github.com/egatari/egatari-studio/blob/main/docs/contract.ja.md)）で動かせます。1 つのファイルでそれ以上が要るなら、**ファイルの中のパーツ**（`<デッキ>/components/<名前>/index.js`）を書きます。Studio のビルドはそこを先に探します。Studio の `motion-components` スキルが手順を案内します。

実際のファイルで使い、ほかのファイルにも役立ちそうになったら、ここに提案してください。

## 2. Issue で提案する

[提案](https://github.com/egatari/components/issues/new?template=proposal.yml)を開きます。テンプレートが聞くこと：

| 欄 | 理由 |
|---|---|
| **例** | スライドの中のインライン SVG の図、または画像（スケッチ・スクリーンショット・板書の写真） |
| **使ったファイル** | ここのパーツは、実際に使われたファイルから生まれたもの |
| **データの形（案）** | 書く人（や AI）が書くもの：子の JSON か字と、属性 |
| **最終状態** | 最後のステップに見えるもの。印刷と、動きを止めたときの姿になる |
| **インライン SVG と動きの素では足りない理由** | パーツはどのファイルも信頼して動かすコード。それだけの理由が要る |
| **権利** | 例とサンプルに入る文章・データ・画像・コードの出典とライセンス |
| **静止したときに読めなければならないもの** | 印刷・本・スクリーンリーダーで |
| **ほかの分野での使い道** | パーツは 1 つのファイルのためのものではない |

**名前は管理者が Issue で決めます**（`m-<名前>`、パーツライブラリの名前 `^[a-z][a-z0-9-]{0,63}$`）。コードを取り込む前です。名前は変えません。ファイルが名前を記録するので、別のパーツに使い回すこともしません。

## 3. プルリクエスト

提案が受け入れられ名前が決まったら、`components/<名前>/` を足すプルリクエストを開きます。見せ方の種類（最初が既定。シード値はない）、箱と線の図、伝えたいことの宣言は[共通の決まり](docs/conventions.ja.md)（下書き）に従います。

- [ ] `index.js` が `<m-<名前>>` を定義し、[パーツの規約](https://github.com/egatari/egatari-studio/blob/main/docs/contract.ja.md)に従う：`render(k, t)` はステップと時刻だけで画面を決める（`setTimeout`・`requestAnimationFrame`・`Date`・シードのない乱数を使わない。`t = Infinity` が最終状態）、色はテーマの変数だけ（`var(--term)` `var(--emph)` `var(--muted)` `var(--accent2)` `var(--line)` `var(--fg)` `var(--series-1..4)`）、データの形を `static shape` で宣言、ファイル固有の文言・数値を持たない
- [ ] パーツの中の字は、どんなデータでも互いに重ならず、線にもかからない（Studio の点検は svg の字どうしの重なりを警告する）。わざと重ねるところは、その `<text>` か上の `<g>` に `data-overlap="ok"` を付ける（わざと切る字の `data-clip` と同じ考え）
- [ ] コードを実行する書き方がない（`npm test` の `tools/scan-code.mjs`）：`eval`・`Function`・`constructor`・文字列のタイマー・`import`・`innerHTML` などを使わない。作者が書く式は JavaScript として実行せず `tools/expr.js` で計算する（`node tools/expr-sync.mjs` でコピーし、その `USERS` にパーツを足す。[SECURITY.md](SECURITY.md)）
- [ ] `README.md`：frontmatter の `name`・`version`（そのパーツ自身のバージョン X.Y.Z。1.x のパーツは最後に出たパーツライブラリのバージョン）・`series`（`common`＝標準パーツ・`academic`・`business`・`kokugo`・`info`・`social`・`music`・`english`）・`tier`（段：`standard` 標準・`specialized` 専門・`extra` 特殊。専門は `set`（セット）も：`stats` 統計・`math` 数学・`maps` 地図・`kokugo` 国語・`english` 英語・`music` 音楽・`business` ビジネス・`tools` 道具）・あれば `display`（タグと別の名前、`<日本語> / <英語>`）・`summary`・`steps`・`props` と、いつ使うかの本文
- [ ] `demo.html`：1〜3 枚のサンプル（見せ方の種類があれば、それを並べた 1 枚を足す）。文章とデータは自作・パブリックドメイン・架空のもの
- [ ] `tools/test-shape.mjs` に形の違うデータの例を 1 行
- [ ] `node tools/catalog.mjs` で CATALOG.md を作り直す（手で直さない）
- [ ] `npm test` が通り、書き出された画像（ステップの途中と最終状態）を目で見た
- [ ] `CHANGELOG.md` の `## Unreleased` に 1 行

今あるパーツを直すとき：使っているファイルを壊さないこと。今あるデータの描き方（配置・時間・ステップの数）が変わる直しは、少なくともマイナーのバージョンにします。プルリクエストにそう書いてください。

## テスト

```bash
npm test                                   # すべて
node tools/test-all.mjs --only test-components
node tools/test-components.mjs bars        # サンプル 1 つ（画像は components/bars/out/shots/）
```

テストは、固定したコミットの Egatari Studio（`tools/studio.json` にコミットの sha をすべて書く。`tools/studio.mjs` が `.studio/` に取ってきて、checkout の後に確かめる）でサンプルをビルドします。別の Studio（作業用のコピー）で試すときは `EGATARI_STUDIO=<作業用のコピーのパス>` を指定します（ここのパーツをそこへコピーします）。Studio がパーツの規約を変えたら、固定するコミットをそれを含む Studio のコミット（リリースのタグのコミット、または `main` のコミット）に移します。sha はいつも同じコードです。手順は RELEASING.md の「Moving the Studio pin」。

## リリース

リリースのタグは管理者だけが付けます：[RELEASING.md](RELEASING.md)。タグは付け替えません。

## ライセンス

貢献したものは [MIT ライセンス](LICENSE)で公開されることに同意したものとします。
