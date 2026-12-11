# Egatari のパーツ

[English](README.md)（英語が正本）

[Egatari Studio](https://github.com/egatari/egatari-studio) のパーツ（Web Components）です。ステップごとに伸びる棒、組み上がる流れ図、1 本ずつ引く線、読む順に字をたどる漢文など。Studio がこれらを Egatari ファイル（[形式](https://github.com/egatari/egatari-spec)。オフラインで再生できる 1 つの HTML）に入れてビルドします。動くところは[ギャラリー](https://egatari.org/gallery/)で見られ、[Egatari Studio](https://studio.egatari.org/) で使えます。

作成者は Studio の中でパーツを使うので、このリポジトリを見る必要はありません。ここは、パーツを提案する人・実装する人・Studio の管理者のためのものです。

一覧は **[CATALOG.md](CATALOG.md)**。載っているのは要素のパーツで、それぞれ要素 `<m-<名前>>` を定義し、`components/<名前>/` にあります。

| ファイル | 中身 |
|---|---|
| `index.js` | カスタム要素 `<m-<名前>>`（Studio の[パーツの規約](https://github.com/egatari/egatari-studio/blob/main/docs/contract.ja.md#3-パーツweb-components)に従う） |
| `README.md` | 先頭の frontmatter（`name`・`version`・`series`・`tier`（と `set`）・`summary`・`steps`・`props`）と使い方 |
| `demo.html` | 1〜2 枚のサンプル |

ほかのフォルダはライブラリのパーツ（README に `kind: library`）です。要素のパーツが `requires` で共有するコードで、`base`・`shape`・`plot`・`icons`・`*-core` などがあります。要素を定義せず、`demo.html` はなく、CATALOG.md にも載りません。

## 使い方

ここから何かを入れる必要はありません。Studio の各バージョンは、テストを通したパーツのコピーを持っています（`vendor/components/<名前>/<バージョン>/`、バージョンは `components2.lock.json` で固定）。Studio の管理者が新しいバージョンを取り込むには

```bash
node tools/components2-update.mjs vX.Y.Z --default
```

を使います。リリースの tarball を取ってきて `manifest.json` と照らし、取り込んだバージョンをすべて残します（古いバージョンでビルドしたファイルも、そのとおりに再ビルドできるように）。

## リリースとバージョン

番号は 3 種類あります。

1. **リリースの番号 `vX.Y.Z`（2.x）。** パーツライブラリ全体のリリースで、tarball と manifest の付いたタグです。2.0 で要素のパーツの規約が変わりました。
2. **各パーツの `version`**（README の frontmatter。たとえば `base` 1.3.1、`bars` 2.1.2）。Egatari ファイルが記録するのはこちらで、リリースの番号ではありません。1 つのリリースに多くのパーツのバージョンが入り、パーツのバージョンはコードが変わるまでリリースをまたいで同じです。
3. **1.x のリリース（v1.13.1 まで）。** 2.0 より前のパーツです。2.0 より前にビルドしたファイルを再ビルドできるように、Studio が持ち続けています（2.x の `components2.lock.json` とは別の `components.lock.json`）。

- リリースはタグ `vX.Y.Z` と 2 つのファイル：`egatari-components-vX.Y.Z.tar.gz`（全パーツのファイルと `LICENSE`）と `manifest.json`（`name`・`version`・tarball の SHA-256・各ファイルの SHA-256。`index.js` も）。リリースの説明にも tarball の SHA-256 を書きます。tarball の hash はバイトのまま、各ファイルの hash は[仕様 §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles)の同一性の hash です（字のファイルは、CRLF と単独の CR を LF にし、先頭の UTF-8 の BOM を除いてから hash する。どの OS の checkout でも同じ hash）。ファイルは LF で置きます。
- **取り下げ（yank）。** リリースは、たとえば安全性の修正のあとに取り下げられます。取り下げたバージョンも手に入るままで、最新のリリースの `manifest.json` の `yanked` に、置き換え先のバージョン（`replacement`）・理由（`reason`）・日付（`date`）とともに載ります。2.0 からは、パーツの 1 つのバージョンも同じように取り下げられ、そのパーツの項目の `withdrawn` に載ります（[SECURITY.md](SECURITY.md#yanked-versions)）。編集アプリは再ビルドを勧め、黙って置き換えてはなりません（[仕様 §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles)）。
- **タグは付け替えず、使い回しません。** 直しは新しいバージョンにします。
- Egatari のファイルはパーツライブラリのパーツを `{name, version, sha256}` で記録し、`sha256` は `index.js` だけのハッシュです（[仕様 §6](https://github.com/egatari/egatari-spec/blob/main/egatari-1.0.md#6-components-and-profiles)）。`index.js` を（改行のほかで）変えるとハッシュが変わるので、編集アプリはファイルが要るバージョンを見分けられます。
- バージョンの番号：今あるファイルの見え方（配置・時間・ステップ）が変わりうる変更はマイナー以上、ファイルが書くデータの形を壊す変更はメジャー。

リリースの手順は [RELEASING.md](RELEASING.md)。

## パーツの提案

[提案の Issue](https://github.com/egatari/components/issues/new?template=proposal.yml) を開いてください。例・使ったファイル・データの形の案・最終状態・インライン SVG と Studio の動きの素では足りない理由・権利・静止したときに読めなければならないもの・ほかの分野での使い道を聞きます。名前はこのステップで管理者が決めます。詳しくは [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)。

パーツの不具合は[不具合の報告](https://github.com/egatari/components/issues/new?template=bug.yml)へ。Studio・ビルド・ファイルの不具合は [Egatari Studio](https://github.com/egatari/egatari-studio/issues) へ。

## テスト

```bash
npm test
```

Node 22 以上と、Chrome・Edge・Playwright の Chromium のどれか。テストは、固定したコミットの Egatari Studio（[tools/studio.json](tools/studio.json) に書いたコミットの sha）でサンプルをビルドします。初回はそのコミットだけを `.studio/` に取ってきて `npm ci` します（ネットワークを使うのはここだけ）。サンプルごとに Studio 自身の品質チェック（`kit/check.mjs`）も走らせ、エラーがないことを確かめます（警告は一覧に出すだけ）。サンプルごとに、コンソールのエラーがないこと、ステップごとの画像（動きの途中と最終状態）、決定性（ほかの位置へ飛んで戻っても同じ画素）、字が 24px 以上、字の重なりとスライドからのはみ出しがないこと、形の違うデータでは例外を出さずにその場に代わりの表示を出すことを確かめます。CI は Linux・macOS・Windows で走らせます。

## 安全

パーツはファイルのデータをコードとして実行しません。`m-sweep` と `m-curves` の式は小さな算術の構文解析器で計算します（`tools/scan-code.mjs` がコードを実行する書き方をテストで止めます）。書ける式・パーツごとの点検・脆弱性の報告先：[SECURITY.md](SECURITY.md)。

## 経緯

これらのパーツは Egatari Studio（旧 motion-academic-slides）の中で作られ、2026 年 10 月に履歴ごとここへ移りました。v1.0.0 は Studio v0.4.3（commit 8419183）の `components/` とバイト単位で同じです。

## ライセンス

[MIT](LICENSE)（Egatari Studio と同じ）。サンプルの文章は作者の書き下ろし、パブリックドメイン（漢文・古文）、または架空（社名と数値）です。

ただし `components/kakijun/index.js` には OFL-1.1 のデータの区切り（strokesvg（Klee One）から派生したかなの画の形。`/*@egatari-block strokes*/` と `/*@egatari-block-end*/` の間）があり、このパーツのライセンスは `MIT AND OFL-1.1` です。[components/kakijun/OFL.txt](components/kakijun/OFL.txt) と [NOTICE](NOTICE) を見てください。
