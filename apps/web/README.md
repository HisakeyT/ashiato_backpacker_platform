# Web

React・TypeScript・Vite で構成したフロントエンドです。

## 開発

以下のコマンドはリポジトリのルートで実行します。初回と `apps/web/package*.json` を変更した後は、web イメージをビルドしてください。

```sh
docker compose build web
docker compose up web
```

## コードの確認と修正

| コマンド | 用途 |
| --- | --- |
| `docker compose run --rm web npm run lint` | Oxlint で問題を確認する |
| `docker compose run --rm web npm run lint -- --fix` | Oxlint が安全に自動修正できる問題を修正する |
| `docker compose run --rm web npm run format` | Oxfmt で `src` と Vite の設定ファイルを整形する |
| `docker compose run --rm web npm run format:check` | 整形が必要なファイルがないか確認する |
| `docker compose run --rm web npm run build` | TypeScript の型チェックと本番ビルドを行う |

Oxlint の設定は [`.oxlintrc.json`](./.oxlintrc.json) にあります。正しさ・疑わしいコードに関するルールと、React、TypeScript、import、JSX のアクセシビリティに関するルールを有効にしています。`max-lines-per-function`、`max-statements`、`max-params`、`max-lines` は Oxlint の既定上限を使用します。

import 文の並び順は [`.oxfmtrc.json`](./.oxfmtrc.json) の `sortImports` で「外部ライブラリ → `src/components` の共通コンポーネント → その他のプロジェクト内 import」に統一し、`docker compose run --rm web npm run format:check` で確認します。Oxlint の `sort-imports` は、各 import 文の `{ ... }` 内の名前順を検査します。

通常の `--fix` で残る指摘は内容を確認して手動で修正してください。Oxlint には `--fix-suggestions` と `--fix-dangerously` もありますが、これらはプログラムの動作を変える可能性があります。必要な場合だけ変更差分を確認しながら使ってください。

```sh
docker compose run --rm web npm run lint -- --fix-suggestions
docker compose run --rm web npm run lint -- --fix-dangerously
```

修正後は `docker compose run --rm web npm run lint`、`docker compose run --rm web npm run format:check`、`docker compose run --rm web npm run build` を実行します。

## 旅行詳細の地図

自分の旅行・公開旅行で `TravelMap` を共用し、取得済みの Plan だけを表示します。
地図用の API 呼び出しや認証は追加していません。表示順は `sort_order, id` で、
番号には位置情報のない Plan も含みます。同じ座標はピンをまとめ、詳細ダイアログに
各 Plan を表示します。地図の下のボタンからも各詳細を開けます。

Leaflet 1.9.4（BSD-2-Clause）を遅延読み込みしています。
背景は OpenStreetMap Standard タイルです。帰属表示を維持し、通常のブラウザの
Referer・HTTP キャッシュを利用します。事前取得・オフラインダウンロードはしません。
本番の Referrer-Policy でクロスオリジンの Referer を完全に無効化しないでください。
タイルに可用性保証はないため、背景の取得失敗時も一覧と詳細を利用できます。
アクセス規模が増えた場合はタイル提供元を見直してください。

- Leaflet ライセンス: https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE
- タイル利用条件: https://operations.osmfoundation.org/policies/tiles/
- 地図データの帰属: https://www.openstreetmap.org/copyright

確認コマンド: `npm test`、`npm run lint`、`npm run build`。

## 今後のUI方針（未実装）

[プロダクトコンセプト](../../PRODUCT_CONCEPT.md) と #84/#85 に従う。日本語UI、地図と行程一覧の同期、PC横並び・スマホ地図上部。既存Leafletと帰属表示・タイル利用条件を維持する。

## 共通ナビゲーションのブラウザテスト

ローカルの Node.js 環境で `apps/web` に移動し、以下を実行します。

```sh
npm ci
npx playwright install chromium
npm test
npm run test:e2e
```

`test:e2e` は Vite を起動し、PC（1440×900）とスマホ（390×844）の Chromium で確認します。
API はテスト内で置き換えるため、DB・API サーバーは不要です。実 API・DB との結合確認は別途行ってください。
認証後の遷移、内部復帰、401/403、公開 URL、キーボード・タッチ・フォーカス、狭幅・文字拡大を対象にしています。
失敗時の画像と各画面の確認画像は `test-results/` に保存されます（Git 管理対象外）。
