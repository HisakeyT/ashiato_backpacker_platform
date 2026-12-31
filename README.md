# Ashiato（Backpacker Travel Sharing Platform）

Ashiato は、長期旅行者が旅を構想・計画し、実行・記録した経験を次の旅行者へつなぐサービスです。最初の目標は、世界一周のルート・予算・調査情報を一人でも管理できることです。

## 現在の機能

- ニックネーム・メールアドレス・パスワードによるユーザー登録とログイン
- 自分の旅行の作成・一覧表示・編集・削除（タイトル、期間、公開状態）
- 旅行内のプランの作成・編集・削除（滞在期間、場所、内容、表示順）
- Nominatim を使った場所検索と、国・州／県・都市・座標の登録
- 公開旅行の一覧・詳細の閲覧（ログイン不要）
- 公開旅行を自分の非公開旅行としてコピーし、編集する機能

## 技術スタック

| 領域 | 技術 |
| --- | --- |
| Web | React、TypeScript、Vite、React Router、MUI |
| API | Go、Gin、GORM |
| データベース・マイグレーション | MySQL、goose |
| 認証 | JWT、bcrypt |
| 場所検索 | Nominatim（OpenStreetMap） |
| ローカル開発 | Docker Compose、Air |

## リポジトリ構成

Web と API を同じリポジトリで管理するモノレポです。ローカル開発では Docker Compose で Web・API・MySQL を起動し、Web からの `/api/*` を Vite が API に転送します。

```text
.
├── apps/
│   ├── web/              # React の SPA
│   └── api/              # Go の API と DB マイグレーション
├── compose.yml           # ローカル開発用のサービス定義
├── ARCHITECTURE.md       # 各アプリの設計とコードの配置
└── PRODUCT_BACKLOG.md    # 実装状況と開発順序
```

各アプリの起動・開発手順は [Web README](apps/web/README.md) と [API README](apps/api/README.md) を参照してください。設計の詳細は [アーキテクチャ](ARCHITECTURE.md) にまとめています。

## Issue・PRの作成

GitHubの「Issues → New issue」で「開発タスク」を選び、背景・目的、対応内容、完了条件を記載してください。必要に応じて親Issue・関連Issue・着手依存も記載します。テンプレートは [開発タスク](.github/ISSUE_TEMPLATE/task.md) にあります。

PRを新規作成すると、[PRテンプレート](.github/pull_request_template.md) が本文に自動入力されます。変更内容と目的が分かるタイトルを付け、概要・理由、変更内容、テスト・Lintのコマンドと結果、関連Issueを記載してください。未実行の確認は理由を明記し、そのPRで完了するIssueには `Closes #番号`、参照のみの場合は `Refs #番号` を使用します。任意の節が不要な場合は削除できます。

テンプレートはデフォルトブランチへ取り込まれた後に利用できます。

## プロダクト方針

日本語・個人利用・地図中心・長期旅行を優先。Discover → Plan → Travel → Share のうち初期MVPは旅の構想と計画。

[プロダクトコンセプトと画面方針](PRODUCT_CONCEPT.md)

## 開発ロードマップ（2027-01-01）

最新の優先順位は [#1](https://github.com/HisakeyT/ashiato_backpacker_platform/issues/1) を正とする。

1. #83/#84: コンセプト・日本語UI設計。認証 #42/#53〜57 と認可 #21 を先行。
2. #79/#39/#76/#85: 予定と実績の設計、日付未定のルート、地図中心のダッシュボード。
3. #78: 訪問候補・調査情報。
4. #8〜13/#77: 移動、概算予算、計画複製・比較。実績費用は後続。
5. #86/#75/#80: データ出力、E2E、実際の世界一周計画で利用検証。ここまでが計画MVP。
6. Travel: 旅行準備・実行・実績管理を出発前に整備・検証。
7. Share: 公開・検索・経験の再利用。SNSは必要性を確認して追加。

#41 は見送り済み。過去のPR一覧を未完了扱いしない。既存コピーと所有者専用複製を区別する。初期予算は基準通貨の手入力。期限は出発日確定後に設定する。

[プロダクトバックログ](PRODUCT_BACKLOG.md)
