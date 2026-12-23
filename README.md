# StampMark

**日付印や認印の見た目を、画面と印刷に出すライブラリ**

紙の書類をシステムに移しても、「誰がいつ確認したか」が印影の形で残っているほうが見やすい職場は多くあります。名前と日付を渡すだけで、印影と押印欄を描きます。

![4つの種類](docs/img/kinds.png)

## こんなときに

- 紙の回覧をシステムに移したが、押印欄は残したい
- 誰がいつ確認したかを、一目で見えるようにしたい
- 印刷した報告書に、日付印を入れたい
- 社内の書類に「承認」「済」の印を出したい

## デモ・マニュアル

[https://monou-jp.github.io/stampmark/](https://monou-jp.github.io/stampmark/)

手元で確認する場合は、`docs/index.html` をブラウザで開いてください。

## 特徴

- 認印・日付印・角印・「承認」などの角枠の4種類
- 日付は西暦・和暦のどちらでも
- 押印欄（部長・課長・担当の枠）もまとめて作れる
- 文字数に合わせて、縦書きの配置を自動で調整
- 拡大しても印刷しても、ぼやけない（SVG）
- mm で大きさを指定でき、帳票の枠に合わせられる
- PNG 画像としても取り出せる
- 依存ライブラリなし、1ファイル（圧縮版は約7KB）

## 使い方の流れ

![使い方の流れ](docs/img/flow.svg)

## 使い方

```html
<span data-stampmark="date" data-name="山田" data-top="総務部" data-date="2026-12-23"></span>
<span data-stampmark="name" data-name="佐藤" data-size="12"></span>

<script src="stampmark.js" defer></script>
```

圧縮版を使う場合は、`stampmark.min.js` に読み替えてください。

CDN から読み込む場合:

```html
<script src="https://cdn.jsdelivr.net/gh/monou-jp/stampmark@1.0.0/stampmark.min.js" defer></script>
```

## 画面の例

### 押印欄

![押印欄](docs/img/box.png)

## 指定できる項目

| 指定 | 既定値 | 内容 |
|---|---|---|
| `data-stampmark` | `name` | `name`: 認印（6文字まで） / `date`: 日付印 / `square`: 角印（25文字まで） / `label`: 角枠 |
| `data-name` | なし | 名前や会社名 |
| `data-top` | なし | 日付印の上の段（部署など） |
| `data-date` | 今日 | `2026-12-23` の形。日付以外の文字はそのまま出る |
| `data-format` | `short` | `short`（'26.12.23） / `wareki`（8.12.23） / `iso` |
| `data-size` | `14` | 高さ。数字だけなら mm |
| `data-color` | `#c8261c` | 色 |
| `data-rotate` | `0` | 傾き（度） |

## JavaScript から使う

```js
StampMark.box('#approval', [
  { label: '部長' },                                            // まだ押していない枠
  { label: '課長', name: '佐藤', date: '2026-12-23' },
  { label: '担当', name: '山田', date: '2026-12-22' }
]);

StampMark.svg({ type: 'square', name: '株式会社見本商事' });    // SVG の文字列
await StampMark.png({ name: '山田' }, 400);                     // PNG の Blob
```

`box` の3つ目の引数で、`{ format: 'wareki' }` のように全体の指定ができます。

## 注意点

- **見た目だけの印影です。電子署名や電子印鑑としての証明力はありません。** 誰がいつ承認したかは、ログイン情報と操作ログで残してください。
- 契約書など、押印や電子署名が必要な書類には使わないでください。
- 他人の印影に似せたものを作る目的では使わないでください。
- 文字の形は、表示する端末に入っている明朝体によって変わります。
- 角印は、文字が余ると「印」「之印」を自動で足します。足したくないときは、`StampMark.svg()` で `fill: false` を指定してください。

## 動作環境

Chrome・Edge・Firefox・Safari の最近の版を想定しています。Internet Explorer では動きません。
動作確認は Chromium で行っています。ほかのブラウザで使う場合は、公開前に確認してください。

## テスト

```
npm test
```

Node.js 18 以降で動きます。

## ライセンス

[BSD 3-Clause License](LICENSE)

制作: [門王](https://monou.jp)
