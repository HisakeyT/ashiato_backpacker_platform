# 開発・検証コマンド

特記しない限り、リポジトリのルートで実行する。Docker Compose を使う前に Docker を起動する。

## 前提と起動するサービス

- ルートの `.env` に `DB_*`、`MYSQL_*`、`JWT_SECRET` を設定する。値はログや回答に出力しない。API 用の `DB_HOST=mysql`、`DB_PORT=3306` とし、DB のユーザー・パスワード・データベース名は MySQL 側の設定と一致させる。
- API の現在の単体テストと Lint はホストの `mise` で実行でき、コンテナや DB の起動は不要。
- Web のテスト・Lint・ビルドは `docker compose run --rm web ...` で実行する。Web の常駐コンテナと API・MySQL の起動は不要。
- API の動作確認とマイグレーションには `api` と `mysql` が必要。`api` を起動すると、依存する `mysql` も起動し、ヘルスチェックの成功を待つ。
- 画面から API を含めて動作確認する場合は `web`・`api`・`mysql` を起動する。

## コンテナの起動・確認・停止

| 用途 | コマンド |
| --- | --- |
| 初回の全イメージビルド | `docker compose build` |
| API イメージのビルド | `docker compose build api` |
| Web イメージのビルド | `docker compose build web` |
| API と MySQL の起動 | `docker compose up -d api` |
| 全サービスの起動 | `docker compose up -d` |
| Web だけ起動 | `docker compose up -d web` |
| 起動状態の確認 | `docker compose ps` |
| API のヘルスチェック | `curl --fail http://localhost:8080/health` |
| API・MySQL のログ | `docker compose logs --tail=100 api mysql` |
| Web のログ | `docker compose logs --tail=100 web` |
| 全サービスの停止（コンテナを保持） | `docker compose stop` |
| 全サービスの停止・コンテナの削除 | `docker compose down` |

API は `http://localhost:8080`、Web は `http://localhost:5173`。API は Air、Web は Vite が変更を検知する。

`apps/api/go.mod`・`go.sum`・Dockerfile を変更したら API イメージを再ビルドする。Web の `package*.json`・Dockerfile を変更したら Web イメージを再ビルドする。既存の `web-node-modules` ボリュームには古い依存が残るため、Web の依存変更後は `docker compose run --rm web npm ci` も実行して同期する。

`docker compose down` は名前付きボリュームを保持する。`down -v` は MySQL のデータも削除するため、通常の停止や依存更新には使わない。

## API：テスト・Lint・整形

この表のコマンドは **`apps/api` ディレクトリ**で実行する。初回は `mise install` で `mise.toml` の Go と golangci-lint を用意する。

| 用途 | コマンド |
| --- | --- |
| 全テスト（ケース名を表示） | `mise exec -- go test -v ./...` |
| キャッシュを使わず全テスト | `mise exec -- go test -v -count=1 ./...` |
| パッケージを指定 | `mise exec -- go test -v ./internal/usecase` |
| テスト関数を指定 | `mise exec -- go test -v ./internal/usecase -run '^TestFunctionName$'` |
| サブテストを指定 | `mise exec -- go test -v ./internal/usecase -run '^TestFunctionName$/ケース名'` |
| Lint | `mise exec -- golangci-lint run ./...` |
| 整形 | `mise exec -- golangci-lint fmt ./...` |
| 整形差分の確認 | `mise exec -- golangci-lint fmt --diff ./...` |

`TestFunctionName` とケース名は実際の名前に置き換える。`-run` は正規表現として解釈される。
API を変更したら、全テスト・Lint・整形差分の確認を実行する。整形は `.golangci.yml` の gci と gofmt に従う。

コンテナ内の Go でテストする場合は、ルートで `docker compose run --rm --no-deps api go test -v ./...` を使える。これは DB を起動しない。API イメージには golangci-lint が入っていないため、Lint は上記の `mise` を使う。

## Web：テスト・Lint・整形・ビルド

| 用途 | コマンド |
| --- | --- |
| 全テスト | `docker compose run --rm web npm test` |
| テストファイルを指定 | `docker compose run --rm web node --test tests/travelSchedule.test.mjs` |
| Lint | `docker compose run --rm web npm run lint` |
| Lint の自動修正 | `docker compose run --rm web npm run lint -- --fix` |
| 整形 | `docker compose run --rm web npm run format` |
| 整形チェック | `docker compose run --rm web npm run format:check` |
| 型チェックと本番ビルド | `docker compose run --rm web npm run build` |

Web を変更したら、全テスト・Lint・整形チェック・ビルドを実行する。自動修正後は差分を確認する。`--fix-suggestions`・`--fix-dangerously` は動作を変える可能性があるため、必要な場合だけ差分を確認しながら使う。

## DB マイグレーションと Make

事前に `docker compose up -d api` で API と MySQL を起動する。`make` はルートで実行する。

| 用途 | コマンド |
| --- | --- |
| 未適用マイグレーションをすべて適用 | `make migrate-up` |
| 最新のマイグレーションを1段階戻す | `make migrate-down` |
| 適用状況の確認 | `docker compose exec api sh -c 'goose -dir /app/db/migrations mysql "$DB_USER:$DB_PASSWORD@tcp($DB_HOST:$DB_PORT)/$DB_NAME?parseTime=true" status'` |
| SQL マイグレーションの新規作成 | `docker compose exec api goose -dir /app/db/migrations create change_name sql` |

`change_name` は変更内容を表す名前に置き換える。DB スキーマ変更時は `apps/api/db/migrations` に新しいマイグレーションを追加する。`migrate-down` は変更内容によってデータを削除するため、戻す対象と影響を確認してから実行する。

現在の Makefile のターゲットは `migrate-up` と `migrate-down` のみ。引数なしの `make` も先頭の `migrate-up` を実行するため、ターゲットを明記する。

## 検証結果の報告

変更範囲に応じた上記のチェックに加えて、ルートで `git diff --check` を実行する。ドキュメントのみの変更では、リンク先と記載コマンドを定義元と照合する。実行したチェックと結果、実行できなかったチェックと理由を報告する。
