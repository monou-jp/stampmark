# StampMark

[![CI](https://github.com/monou-jp/stampmark/actions/workflows/ci.yml/badge.svg)](https://github.com/monou-jp/stampmark/actions/workflows/ci.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](LICENSE)

**日付印や認印の見た目を、画面と印刷に出すライブラリ**

紙の回覧や稟議をシステムに移しても、「誰がいつ確認したか」が印影の形で並んでいるほうが、ひと目で分かる職場は多くあります。名前と日付を渡すだけで、印影と押印欄を SVG で描きます。

![4つの種類](docs/img/kinds.png)

- **説明・デモ・使い方の例**: <https://monou-jp.github.io/stampmark/>
- [English summary](README.en.md)

## こんなときに

- 紙の回覧・稟議をシステムに移したが、押印欄は残したい
- 誰がいつ確認したかを、ひと目で分かるようにしたい
- 印刷した報告書や点検表に、日付印を入れたい
- 社内の書類に「承認」「済」の印を出したい

## 特徴

- 認印・日付印・角印・「承認」などの角枠の4種類
- 日付は西暦・和暦（令和）・元号つき（R8.12.23 / H31.4.30 / S64.1.7）
- 押印欄（部長・課長・担当の枠）もまとめて作れる
- 文字数に合わせて、縦書きの配置を自動で調整
- 拡大しても印刷しても、ぼやけない（SVG）。大きさは mm で指定できる
- PNG・SVG ファイルや data: URL としても取り出せる
- 後から足した要素や、`data-*` の書き換えも自動で描き直す
- 利用者の入力をそのまま渡しても安全（すべてエスケープ）
- 依存ライブラリなし、1ファイル（圧縮版 約10KB）、TypeScript の型つき

## すぐに試す

1. [stampmark.min.js](https://monou-jp.github.io/stampmark/stampmark.min.js) をダウンロードする
2. 同じフォルダに、次の内容で `test.html` を作り、ブラウザで開く

```html
<!DOCTYPE html>
<html lang="ja">
<head><meta charset="UTF-8"><title>StampMark</title></head>
<body>
  <span data-stampmark="date" data-name="山田" data-top="総務部" data-date="2026-12-23"></span>
  <span data-stampmark="name" data-name="佐藤" data-size="12"></span>
  <span data-stampmark="square" data-name="株式会社見本商事"></span>
  <span data-stampmark="label" data-name="承認"></span>

  <div id="approval"></div>

  <script src="stampmark.min.js"></script>
  <script>
    StampMark.box('#approval', [
      { label: '部長' },                                     // まだ押していない枠
      { label: '課長', name: '佐藤', date: '2026-12-23' },
      { label: '担当', name: '山田', date: '2026-12-22' }
    ], { format: 'wareki' });
  </script>
</body>
</html>
```

サーバーは不要です。ファイルを開くだけで動きます。

## 導入のしかた

### ファイルを置く（おすすめ）

[リリース](https://github.com/monou-jp/stampmark/releases)または上のリンクから `stampmark.min.js` を取得し、サイトの中に置いて読み込みます。業務システムや、外部に接続できない環境ではこの方法を使ってください。

```html
<script src="/js/stampmark.min.js" defer></script>
```

### CDN

```html
<script src="https://cdn.jsdelivr.net/gh/monou-jp/stampmark@1.1.0/stampmark.min.js"
        integrity="sha384-8Nfo3ZLzOTiW9cYEGlsmOCiUY+OJ2ZO2gxeUZ3BUbQqGhdERN7dqe7tPr19lptlQ"
        crossorigin="anonymous" defer></script>
```

`integrity` は版ごとに変わります。各リリースのノートに載せている値を使ってください。

### npm

```sh
npm install github:monou-jp/stampmark#v1.1.0
```

```js
const StampMark = require('stampmark');   // または import StampMark from 'stampmark'
```

Node.js の中では `svg()`・`dataURL()`・`dateText()`・`today()` が使えます。

## 画面の例

### 押印欄

![押印欄](docs/img/box.png)

### 稟議書の見本

![稟議書の見本](docs/img/ringi.png)

[稟議書の見本](https://monou-jp.github.io/stampmark/examples/ringi.html)・[点検表の見本](https://monou-jp.github.io/stampmark/examples/checklist.html)

## 指定できる項目

| 属性 | 既定値 | 内容 |
|---|---|---|
| `data-stampmark` | `name` | `name`: 認印（6文字まで） / `date`: 日付印 / `square`: 角印（25文字まで） / `label`: 角枠 |
| `data-name` | なし | 名前や会社名。`label` では表示する文字（既定は「承認」） |
| `data-top` | なし | 日付印の上の段（部署など） |
| `data-date` | 今日（日本時間） | `2026-12-23` の形。日付以外の文字はそのまま出る |
| `data-format` | `short` | `short`（'26.12.23） / `wareki`（8.12.23・令和のみ） / `era`（R8.12.23・明治以降） / `iso` |
| `data-size` | `14` | 高さ。数字だけなら mm。`40px`・`1.5cm` なども可 |
| `data-color` | `#c8261c` | 色。`#rrggbb`・`navy`・`rgb()`・`hsl()`・`var(--x)` |
| `data-rotate` | `0` | 傾き（度） |
| `data-line` | `3.5`（角印は `5`） | 線の太さ（12 まで） |
| `data-fill` | `true` | 角印の余りを「印」「之印」で埋めるか |
| `data-font` | 明朝体 | 書体（CSS の `font-family` の形） |

JavaScript から使うときは、`data-` を除いた名前（`data-stampmark` は `type`）で渡します。
指定が誤っているときは印を描かず、要素の `data-stampmark-error` 属性とコンソールに理由を出します。

## JavaScript から使う

```js
StampMark.box('#approval', list, options);                   // 押印欄（table を返す）
StampMark.svg({ type: 'square', name: '株式会社見本商事' });   // SVG の文字列
StampMark.dataURL({ name: '山田' });                         // <img src> に渡せる data: URL
await StampMark.png({ name: '山田' }, 400);                    // PNG の Blob（高さ 400px）
await StampMark.download({ name: '山田' }, 'yamada.png');      // ファイルとして保存（.svg なら SVG）

StampMark.defaults.format = 'wareki';                         // すべての印の既定値を変える
StampMark.dateText('2026-12-23', 'era');                      // 'R8.12.23'
StampMark.today();                                            // 日本時間の今日 'YYYY-MM-DD'

StampMark.init(root);       // [data-stampmark] を描く（ふつうは自動）
StampMark.disconnect();     // 自動の描き直しをやめる（<script data-stampmark-manual> で最初から止められる）
```

押印欄の枠の大きさは CSS 変数 `--stampmark-cell`（既定 18mm）、罫線の色は `--stampmark-line` で変えられます。
くわしくは [説明ページ](https://monou-jp.github.io/stampmark/#api) と [型定義](stampmark.d.ts) を見てください。

## 注意点

- **見た目だけの印影です。電子署名や電子印鑑としての証明力はありません。** 誰がいつ承認したかは、ログイン情報と操作ログなど、サーバー側の記録で残してください。
- 契約書など、法的に押印や電子署名が必要な書類には使わないでください。
- 他人の印影に似せたものを作る目的では使わないでください。
- 文字の形は、表示する端末に入っている明朝体によって変わります。
- 角印は、文字が余ると「印」「之印」を自動で足します。足したくないときは `data-fill="false"` を指定してください。
- 「今日」は日本時間で決めます。

## 動作環境

Chrome・Edge・Firefox・Safari の最近の版を想定しています。Internet Explorer では動きません。
動作確認は Chromium で行っています。ほかのブラウザで使う場合は、公開前に確認してください。

## 開発

```sh
npm install
npm test          # テスト
npm run build     # 圧縮版を作り、docs/ にコピー
npm run serve     # docs/ を http://127.0.0.1:8080/ で表示
```

くわしくは [CONTRIBUTING.md](CONTRIBUTING.md) を見てください。変更履歴は [CHANGELOG.md](CHANGELOG.md)、脆弱性の報告は [SECURITY.md](SECURITY.md) です。

## ライセンス

[BSD 3-Clause License](LICENSE) © 2026 [門王](https://monou.jp)

説明ページの写真は [Unsplash](https://unsplash.com/license) のものです（Wesley Tingey、Kieran）。
