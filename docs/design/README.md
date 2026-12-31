# Ashiato UI 仕様 — 計画 MVP

**2027-01-01 / 全9画面 v1.1 デザイン承認済み（実装承認ではない）**

[プロダクトコンセプト](../../PRODUCT_CONCEPT.md) · [バックログ #1](https://github.com/HisakeyT/ashiato_backpacker_platform/issues/1) · [設計 #84](https://github.com/HisakeyT/ashiato_backpacker_platform/issues/84) · [親 Epic #83](https://github.com/HisakeyT/ashiato_backpacker_platform/issues/83)

開発者自身の家族の世界一周を最初のユースケースとする。Discover（旅の構想）→ Plan（旅の計画）→ Travel（旅の実行）→ Share（旅の共有）。初期 MVP は Discover / Plan。日本語、個人利用・非公開、地図中心、長期旅行を最優先。既存の Go / React / MySQL と Leaflet を再利用する。

## 画面別仕様とワイヤーフレーム

| # | 仕様 | デスクトップ | モバイル | レビュー状況 |
| --- | --- | --- | --- | --- |
| 1 | [旅行計画ダッシュボード](screens/planning-dashboard.md) | [PC](wireframes/desktop/planning-dashboard.svg) | [スマホ](wireframes/mobile/planning-dashboard.svg) | v1.1 承認済み |
| 2 | [訪問先の詳細](screens/destination-details.md) | [PC](wireframes/desktop/destination-details.svg) | [スマホ](wireframes/mobile/destination-details.svg) | v1.1 承認済み |
| 3 | [訪問先の編集](screens/destination-editor.md) | [PC](wireframes/desktop/destination-editor.svg) | [スマホ](wireframes/mobile/destination-editor.svg) | v1.1 承認済み |
| 4 | [訪問順の変更](screens/route-reordering.md) | [PC](wireframes/desktop/route-reordering.svg) | [スマホ](wireframes/mobile/route-reordering.svg) | v1.1 承認済み |
| 5 | [旅の構想](screens/discover.md) | [PC](wireframes/desktop/discover.svg) | [スマホ](wireframes/mobile/discover.svg) | v1.1 承認済み |
| 6 | [自分の旅行一覧](screens/my-trips.md) | [PC](wireframes/desktop/my-trips.svg) | [スマホ](wireframes/mobile/my-trips.svg) | v1.1 承認済み |
| 7 | [旅行の作成](screens/create-trip.md) | [PC](wireframes/desktop/create-trip.svg) | [スマホ](wireframes/mobile/create-trip.svg) | v1.1 承認済み |
| 8 | [旅行の設定](screens/trip-settings.md) | [PC](wireframes/desktop/trip-settings.svg) | [スマホ](wireframes/mobile/trip-settings.svg) | v1.1 承認済み |
| 9 | [ナビゲーション](screens/navigation.md) | [PC](wireframes/desktop/navigation.svg) | [スマホ](wireframes/mobile/navigation.svg) | v1.1 承認済み |

[共通デザインシステム](design-system.md) / [画面遷移・実装順・依存関係](screen-flow.md)

各画面の仕様は利用目的、配置、操作、状態、完了条件を定義する。SVG は静的な設計図であり、UI実装や動作確認済み画面ではない。地図は説明用の概略図、ルート・日付・人数・金額は架空のサンプル。地理精度・所要時間・実際の経路を示すものではない。PC 1440×900、スマホ 390×844 のレビュー基準を用いる。スクロールが必要な場合は画面ごとに明記する。SVGを開き、原寸で確認できる。

## 運用

- 新 UI の判断はこの画面仕様を参照する。合意変更は仕様・対応するSVGを同じPRで修正し、変更理由をレビューする。
- 未確定事項は既存Issueで設計を詰める。仕様に記載の将来項目のために未実装UIを表示したり、現行APIの制約を回避したりしない。
- 本PRは設計文書のみ。Issue #84 はここではクローズせず、Issueの追加・更新、アプリ改修、公開状態変更を行わない。
- 文書のレビュー・マージ後に画面ごとのSBI案を確認し、承認後にIssue登録・実装する。最新の着手順は #1 を正とする。
