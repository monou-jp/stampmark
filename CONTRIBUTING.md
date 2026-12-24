# 開発に参加するには

不具合の報告・提案・プルリクエストを歓迎します。

## 準備

Node.js 22 以上が必要です（ライブラリ自体は Node.js なしで動きます。テストとビルドに使います）。

```sh
git clone https://github.com/monou-jp/stampmark.git
cd stampmark
npm install
```

## よく使うコマンド

| コマンド | 内容 |
|---|---|
| `npm test` | テストを実行する（`node:test` と jsdom） |
| `npm run build` | `stampmark.min.js` を作り、`docs/` にコピーする |
| `npm run check` | ビルド結果が最新かを確かめる（CI でも実行） |
| `npm run serve` | `docs/` を http://127.0.0.1:8080/ で表示する（`PORT=8765 npm run serve` で番号を変えられる） |
| `npm run shots` | `docs/img` のスクリーンショットを Chrome で撮り直す |

## ファイルの配置

```
stampmark.js        本体（ここを編集する）
stampmark.min.js    圧縮版（npm run build で作る。直接編集しない）
stampmark.d.ts      TypeScript の型定義
test/               テスト
scripts/            ビルド・確認用のサーバー・スクリーンショット
  shots/            スクリーンショット用のページ
docs/               GitHub Pages（説明ページ・デモ・例）
  stampmark*.js     本体のコピー（npm run build で作る）
  examples/         使い方の例
  img/              画像
```

## 変更するときの約束

- `stampmark.js` を変えたら、`npm run build` を実行して、`stampmark.min.js` と `docs/` のコピーも一緒にコミットしてください。
- 外部のライブラリには依存しません。ブラウザの標準機能だけで書きます。
- 利用者の値を SVG や HTML に入れるときは、必ず `esc()` を通すか、形を決めて検査してください。
- 動きを変えたときは、テストを足してください。
- 見た目が変わるときは、変更前と変更後の画面をプルリクエストに添えてください。

## リリースの手順（管理者向け）

1. `package.json` の `version`、`stampmark.js` の `VERSION` と先頭のコメントを上げる
2. `npm run build`（表示される integrity の値を控える）
3. `CHANGELOG.md` を書く
4. README と docs の CDN の URL の版を上げる
5. コミットして `vX.Y.Z` のタグを付け、GitHub でリリースを作る（integrity の値を載せる）
