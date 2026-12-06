# ライブレーダー (live)

公開URL: https://live.hisator-notebook.com/

現在地や指定した地点から **半径◯km以内** で開催されるライブ・コンサート・フェス・ライブハウス公演を、地図と一覧で探せる Web アプリです。登録不要・無料。GitHub Pages で公開しています。

## 主な機能

- **半径検索**: 1〜100km のスライダーと 3 / 5 / 10 / 30 / 50km のワンタップ切り替え。地図上に検索範囲の円を表示
- **中心地点の指定**:
  - 「現在地から探す」で端末の位置情報を使用（ブラウザで許可済みなら開いたときに自動で現在地を使う）
  - 地名・駅名で検索（OpenStreetMap の Nominatim）
  - 地図をタップした地点を中心にする
- **一覧と地図の連動**: 近い順の番号付きピンと一覧カード。カードを押すと地図がその会場へ移動し詳細を展開、ピンを押すと一覧の該当カードへスクロール
- **ライブ向けの絞り込み・並び替え**:
  - アーティスト名・会場名のリアルタイムキーワード絞り込み
  - ワンタップ条件（「SOLD OUTを除く」「ライブハウス」「ホール・アリーナ」）
  - ジャンル（ロック・バンド / J-POP・ポップス / アイドル / フェス・対バン / ジャズ・アコースティック / クラシック / お笑い・ステージ）
  - 日程（今日・明日 / 7日以内 / 30日以内 / 土日のみ）、情報源（サイト別）、並び順（近い順 / 開催日が早い順 / 料金が安い順）
- **全18サイトの情報源に対応（全国47都道府県）**:
  - **地図・一覧にリアルタイム掲載（12サイト・毎日自動更新）**: Zepp ホールネットワーク / DISK GARAGE / SUNDAY FOLK / SOUND CREATOR / 清水音泉 / キョードー西日本 / キョードー東北 / キョードー北陸 / Mount Alive / DUKE / キャンディープロモーション / TIGET
  - **さらに探せる外部チケットサイト（6サイト）**: イープラス (e+) / チケットぴあ / ローチケ / LivePocket / LiveFans / Peatix
  - 検索中心から最寄りの都道府県を自動判定し、各サイトの該当エリア検索ページへ直接移動できます
- **条件の共有**: `?lat=…&lng=…&r=…&q=…&cond=…&cat=…&d=…&src=…&sort=…` の URL で検索条件を共有
- **来客数カウンター**: フッターに来客数を表示（Abacus API を使用し、1ブラウザにつき1日1回カウント）
- **地図**: Leaflet 1.9.4 + OpenStreetMap タイル

## 広告（HisatorNotebook）

- **HisatorNotebook の広告（ロゴ付き）を画面中央にポップアップ表示（30分に1回）** ＋ サイドバーの PR カード ＋ ヘッダー右端の「HisatorNotebook 広告」ボタン
- **広告非表示（HisatorNotebook の利用者 ID）**: フッターの「広告非表示」から利用者 ID (UID) を登録し、`GET https://api.hisator-notebook.com/adfree?uid=…` で確認できたアカウントは広告を非表示
- `?previewAd=1` で画面中央広告をプレビュー表示

## ライブ情報の取得・自動更新

`scripts/fetch_events.py`（Python 3 標準ライブラリのみ・外部パッケージ不要）が全国12サイトの公開スケジュールを収集・正規化し、`dist/data/events.json` を生成します。

```bash
python3 scripts/fetch_events.py --output dist/data/events.json
```

`.github/workflows/update-events.yml` により、**毎日 06:00 JST** に自動で最新のライブ情報を取得・コミットし、GitHub Pages へ反映します。

## ローカルで確認

```bash
cd dist
python3 -m http.server 8000
# http://localhost:8000/ を開く
```
