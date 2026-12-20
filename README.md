# 余暇が出来たので模型製作を再開した件

プラモデル・AFV・飛行機模型・艦船模型の製作記録ギャラリー。
公開URL: **https://tony-models.com**

---

## このサイトの設計方針（最重要）

**生成されるページはすべて「JavaScript非依存の完全静的HTML」です。**

クローラーが JavaScript を実行しなくても、以下がすべて素のHTMLとして読めます。

- 作品タイトル（`<h1>`）・完成年月
- 作品説明・詳細説明文（本文）
- メイン画像・詳細写真（キャプション付き）
- `<meta name="description">`
- `<link rel="canonical">`
- OGP / Twitter Card
- JSON-LD（`VisualArtwork` / `CollectionPage` / `WebSite`）

つまり **「クローラーには白紙テンプレ画面しか見えない」ページは存在しません**。
生成HTMLに含まれる `<script>` は JSON-LD（`application/ld+json`）のみで、実行可能なスクリプトは 0 個です。

---

## 生成システム（tools/）

| ファイル | 役割 |
|---|---|
| `tools/build-core.js` | 生成ロジック本体（`window.StaticBuilder`） |
| `tools/release-files.js` | 反映用ファイルの収集（**案A**：一覧系＋sitemapは生成結果、詳細ページは承認済み実ファイル優先） |
| `tools/build.html` | 生成ツールUI（SEO検証・プレビュー・ZIPダウンロード） |
| `tools/verify-nojs.html` | 回帰テスト：全ページがJS非依存かを常時検査 |
| `preview.html` | **最終確認用プレビュー**（プロジェクト直下・本番CSSを直接適用） |

### 最終確認は `preview.html` で行う

`tools/build.html` 内のプレビューは iframe（`srcdoc`）で描画するため、
環境によっては相対パスのCSSが解決されず「左寄せ・タイル崩れ」に見えることがあります。

`preview.html` は **iframe も fetch も使わず**、プロジェクト直下の `css/style.css` を
ブラウザにそのまま読ませて生成HTMLを流し込みます。本番とほぼ同じ見た目になります。

- 上部の黒いバーに **`✓ CSS適用OK`** と出れば正しく描画されています
- セレクトでトップ／全作品一覧／各作品詳細を切り替え可能
- プレビュー内のリンクも遷移します（本番ファイルは変更されません）
- このファイルは確認専用です。**ZIPには含めないでください**（`<meta name="robots" content="noindex,nofollow">` 済み）

### 使い方

1. `tools/build.html` を開く
2. `js/works-data.js` を読み込み、全ページを自動生成
3. SEO検証テーブルで全項目 ✓ を確認
4. 「ZIPをダウンロード」→ リポジトリ直下へ上書き
5. commit & push → 1〜2分で GitHub Pages に公開（キャッシュパージの操作は不要）

ZIPの中身は **37ファイル**（トップ・一覧・ギャラリー・`work.html`・`sitemap.xml`・`robots.txt`・`works/` 31件）。

### ZIPの中身のルール（案A・2026-12-20 改訂）

| ファイル | ZIPに入るもの | 理由 |
|---|---|---|
| `index.html` `works.html` `gallery.html` `sitemap.xml` | **毎回生成結果** | 作品を追加したとき、新作品が一覧・トップ・sitemapに必ず載るようにするため |
| `works/{uuid}.html` | **実ファイル優先**（無い場合だけ生成結果） | 目視確認・承認済みの本文をそのまま保つ。新規作品は実ファイルが無いので生成結果が入る |
| `work.html` `robots.txt` | 実ファイル優先 | めったに変わらない |

> 既存作品のデータを `js/works-data.js` で書き換えた場合、詳細ページの実ファイルは古いままです。
> `tools/build.html` の「4. ダウンロード」の下に「⚠ 本文が違う詳細ページが N 件あります」と出るので、
> 生成版に差し替えたいページだけ「生成版を使う」を押します。
> ログには `[ZIP素材] 実ファイル=.. / 生成=.. / 合計=..` を出力します。

### 生成対象（URLはすべて現行のまま）

| 出力ファイル | URL |
|---|---|
| `index.html` | `https://tony-models.com/` |
| `works.html` | `https://tony-models.com/works.html` |
| `gallery.html` | `https://tony-models.com/gallery.html` |
| `works/{uuid}.html` × 31 | `https://tony-models.com/works/{uuid}.html` |
| `work.html` | 旧 `work.html?id=...` 用の案内＋転送（noindex, canonical→works.html） |
| `sitemap.xml` | `https://tony-models.com/sitemap.xml` |
| `robots.txt` | `https://tony-models.com/robots.txt` |

---

## データ源（単一の真実）

`js/works-data.js` の `window.worksData` 配列（31作品）が唯一のデータ源です。

### 作品オブジェクト

| フィールド | 型 | 内容 |
|---|---|---|
| `id` | text | UUID（ファイル名・URLに使用） |
| `title` | text | 作品タイトル |
| `genre` | text | `aircraft` / `afv` / `ship` / `robot` / `other` |
| `completed_date` | text | 完成年月 |
| `main_image` | text | メイン画像URL |
| `description` | text | 作品説明（meta descriptionの素材） |
| `detail_text` | text | 詳細説明文（`\n\n` 区切りで段落化） |
| `additional_images` | array | `[{ url, caption }]` |
| `likes` | number | いいね数 |
| `is_new` | number | 新着フラグ（トップの新着枠に反映） |
| `sort_order` | number | 表示順 |

### 作品を追加・更新する手順

1. `js/works-data.js` に作品オブジェクトを追加／編集
2. `tools/build.html` を開いて再生成
3. ZIPをダウンロードしてリポジトリ直下へ上書き
4. commit & push（本番公開まで1〜2分）

これで詳細ページ・一覧ページ・トップの新着・sitemap がすべて同時に更新されます。

- **追加の場合**: 新作品の `works/{uuid}.html` は生成結果が入り、`index.html`／`works.html`／`gallery.html`／`sitemap.xml` も生成結果なので、
  新作品が一覧・トップ・sitemapに自動で載ります。既存31ページは承認済み実ファイルのままです。
- **既存作品の本文を直した場合**: その詳細ページだけは実ファイルが優先されるため、
  `tools/build.html` の「⚠ 本文が違う詳細ページ」欄で「生成版を使う」を押してからZIPをダウンロードしてください。

---

## ジャンル構成（31作品）

| ジャンル | キー | 件数 |
|---|---|---|
| 飛行機モデル | `aircraft` | 15 |
| AFVモデル | `afv` | 8 |
| 艦船モデル | `ship` | 3 |
| ロボット・SFモデル | `robot` | 3 |
| その他モデル | `other` | 2 |

---

## SEO実装状況

- [x] 各ページ固有の `<title>`（`作品名 | サイト名`）
- [x] 各ページ固有の `<meta name="description">`（80〜160字目安）
- [x] 自己参照 canonical（詳細ページ・一覧・トップ）
- [x] OGP / Twitter Card（`og:image` は作品メイン画像）
- [x] JSON-LD（`VisualArtwork` + `dateCreated` + `author`）
- [x] `sitemap.xml`（33 URL = 31作品 + トップ + 一覧、`image:image` は全31作品に付与・11,078バイト）
  - 2026-12-20 に「最新7作品のみ」から全31作品へ復元（詳細は `RELEASE_STEPS.md` §10・§11）
  - 生成側の `tools/build-core.js` `buildSitemap()` も全作品に `image:image` を出すため、手動修正は不要
- [x] `robots.txt`（管理・生成ツールは Disallow、sitemap 明記）
- [x] Google Search Console 所有権確認タグ（`google-site-verification` ＋ `google37ff654542f0d005.html`）
- [x] Search Console でサイトマップ送信済み（2026-12-20・「成功しました」・検出 33 ページ）
- [x] `image:image` 復元の反映後に Search Console で `sitemap.xml` を**再送信**（2026-12-20）
  - 次回確認（再送信から3〜7日後）: サイトマップの「最終読み込み日時」が 2026/12/20 以降に進んでいるか → `RELEASE_STEPS.md` §10-5
- [x] 全ページが JS 非依存（本文・画像がHTMLに焼き込み済み）
- [x] 一覧ページからの静的リンクで全31作品に到達可能

### sitemap.xml の `image:image`

`<image:image>` は全31作品に1枚ずつ（各作品の `main_image`）付与しています。
`<image:title>` は `works.html` のカードの作品名と同じ表記（スペース1つ）に揃えています。
トップ `/` と一覧 `/works.html` には画像情報を付けておらず、`<url>` は合計33件です。

ブラウザのページ内検索で「`image:image`」を探すと **63件** ヒットしますが、これは正しい状態です。
内訳は開始タグ31＋終了タグ31＝62件に、GitHub 画面上部のコミットメッセージ分が1件加わったものです
（タグとしては31作品ぶん、が正解です。詳細は `RELEASE_STEPS.md` §10-4）。

### canonical の扱い

`gallery.html` は `works.html` と内容が重複するため、
canonical を `works.html` に向け、`noindex,follow` を付与し、sitemap には掲載していません。

`index.html` の canonical は `https://tony-models.com/` のため、Search Console では
`index.html` が「代替ページ（適切な canonical タグあり）」と表示されるのが正常です
（正規URLは `/` のみ。`index.html` はインデックス対象外が狙いどおり）。
`work.html` も canonical → `works.html` ＋ `noindex,follow` で同様に登録されません。

作品詳細ページの「ギャラリーに戻る」は `gallery.html?genre=xxx` を指します。
`gallery.html` 側は一覧をすべて静的出力済みで、`?genre=` がある場合だけ該当ジャンルへ
スクロールする補助スクリプトを末尾に置いています（JS無効でも全作品が表示されます）。

---

## 一覧ページのヘッダー（sticky の注意点）

`css/style.css` の `header { position: sticky; top: 0; z-index: 100; }` は
**すべての `<header>` 要素**に適用されます。

そのため `works.html` / `gallery.html` のジャンル見出し（`<header class="genre-header">`）が
画面上部に貼り付き、サイトヘッダー（🏠 ホームリンク）を覆い隠してしまいます。
一番上までスクロールしないとトップページへ戻れなくなるのはこのためです。

対策として、両ページのインライン `<style>` で `.genre-header` に
`position: static; z-index: auto; background: transparent; box-shadow: none;` を指定し、
サイトヘッダーの sticky だけが有効になるようにしています。

**新しく `<header>` 要素を追加するときは、この点に注意してください。**

### アンカー移動時の見出し位置

サイトヘッダーは sticky で常に画面上部に残るため、アンカー移動
（トップのジャンルカード → `works.html#section-robot`、
詳細ページの「ギャラリーに戻る」→ `gallery.html?genre=robot`）のとき、
余白が足りないとジャンル見出しがヘッダーの下に潜り込みます。

対策として両ページで `html { scroll-padding-top }` を指定しています。

| 画面幅 | 値 |
|---|---|
| 769px 以上 | 132px |
| 481〜768px | 122px |
| 480px 以下 | 114px |

ヘッダーの高さは画面幅で変わる（`.site-title` のフォントサイズが
`1.8rem` → `1.4rem` → `1.2rem` と変わる）ため、ブレイクポイントごとに
余裕を含めた値を指定しています。`scroll-margin-top` ではなく
`scroll-padding-top` を使うことで、ハッシュ遷移と `scrollIntoView()` の
両方に効きます。

---

## ファイル構成

```
├── index.html              # トップ（静的・新着焼き込み）
├── works.html              # 全作品一覧（静的・ジャンル別セクション）
├── gallery.html            # ジャンル別ギャラリー（静的・canonical→works.html）
├── works/                  # 作品詳細 31ページ（静的・配置済み）
│   └── {uuid}.html × 31
├── sitemap.xml
├── robots.txt
├── css/style.css
├── js/
│   └── works-data.js       # ★唯一のデータ源（31作品）
├── tools/
│   ├── build-core.js       # 生成ロジック
│   ├── release-files.js    # 反映用ファイルの収集（ZIP用）
│   ├── build.html          # 生成ツールUI
│   └── verify-nojs.html    # JS非依存の回帰テスト
├── RELEASE_STEPS.md        # リポジトリ更新手順（ワンステップずつ）
└── README.md
```

### works/ 配下について（重要）

`works/{uuid}.html` の31ファイルは**プロジェクト内に実在させてください**。
これが無いと、一覧ページのカードをクリックした時点で 404（`File not found: works/...`）になります。

現在の31ファイルは本番 `https://tony-models.com/works/{uuid}.html` と同一内容を取り込んだものです。
`js/works-data.js` を更新したら、`tools/build.html` で再生成して差し替えてください。

### 旧ページについて

以下は静的化前の名残で、現在の生成物からは参照されません（残置可・削除任意）。

- `work.html` … 旧・動的詳細ページ。現在は「移動しました」の静的案内ページ（`?id=` 付きアクセスは静的ページへ転送）
- `js/work.js` / `js/main.js` / `js/gallery.js` … 旧・描画スクリプト
- `admin.html` / `js/admin.js` … 旧・管理画面（D1依存のため公開環境では動作しません）
- `admin-new.html` / `json-generator.html` / `restore-works.html` ほか

**作品の更新は `js/works-data.js` + `tools/build.html` の再生成で行ってください。**

---

## ホスティング

- **ホスト**: GitHub Pages（リポジトリ直下の `CNAME` = `tony-models.com`）
- **リポジトリ**: GitHub `Tony-Uno-Private/tony-model-gallery`（`main` ブランチ）
- **反映**: `main` に commit & push → GitHub Pages が自動でビルド（1〜2分）
- **ドメイン**: `tony-models.com`（A レコードを GitHub Pages に向けている。DNS はムームードメイン）
- **注意**: `main` 以外のブランチ（例: `seo-static-v2`）にプレビューURLは無い。表示確認は本番で行う

> 2026-12-20 時点で公開先は GitHub Pages。Cloudflare は使っていない（キャッシュパージも不要）。

---

## SNS

- **X (Twitter)**: [@uno_qu_tony](https://x.com/uno_qu_tony) - 徒仁伊

## ライセンス

© 2026 余暇が出来たので模型製作を再開した件. All rights reserved.
