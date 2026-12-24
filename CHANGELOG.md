# 変更履歴

この形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) にならい、版の付け方は [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [1.1.0] - 2026-12-24

### 追加

- 日付の書き方 `era`（`R8.12.23` のように元号の頭文字つき。明治以降に対応）
- `date` に `Date` を渡せるようにした
- `StampMark.defaults`：色・日付の書き方などの既定値を、まとめて変えられる
- `StampMark.dataURL()`：`<img src>` や PDF 作成ツールに渡せる data: URL
- `StampMark.download()`：PNG または SVG のファイルとして保存
- `StampMark.today()`、`StampMark.observe()`、`StampMark.disconnect()`
- `data-line`（線の太さ）、`data-fill`（角印の余りを埋めるか）、`data-font`（書体）、`font` の指定
- `data-*` を書き換えたとき、自動で描き直す
- `<script data-stampmark-manual>` で、自動の描き直しを止められる
- 指定が誤っているとき、要素に `data-stampmark-error` で理由を残す
- 色に `hsl()` を使えるようにした。大きさに `cm`・`pt` を使えるようにした
- 押印欄の枠の大きさを CSS 変数 `--stampmark-cell` で変えられる。印刷時に押印欄が途中で切れないようにした
- TypeScript の型定義（`stampmark.d.ts`）
- テスト（jsdom でのブラウザの動き）、ビルドの仕組み、CI

### 修正

- `format` の綴りを間違えたとき、黙って `short` になっていたのをエラーにした
- `2026-12-234` のように、日付のあとに数字が続く文字を日付と見なしていたのを直した
- `line` に 0 以下を渡すと、線の太さが負になっていたのを直した
- `png()` で傾けた印の角が切れていたのを直した
- `png()` で色に `var(--x)` を使うと、黒くなっていたのを直した
- `box()` の置き場所が見つからないとき、分かりにくいエラーになっていたのを直した
- オプションに `__proto__` を含めたとき、オブジェクトの元が書き換わるおそれがあったのを直した
- 押印欄の見出しを `<thead>` に入れ、読み上げで分かりやすくした

## [1.0.0] - 2026-12-23

- 最初の公開

[1.1.0]: https://github.com/monou-jp/stampmark/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/monou-jp/stampmark/releases/tag/v1.0.0
