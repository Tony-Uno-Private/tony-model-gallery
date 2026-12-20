# リポジトリ更新手順（ワンステップずつ）

対象リポジトリ: `tony-model-gallery`（`main` ブランチ）
公開先: https://tony-models.com （**GitHub Pages**）
作成日: 2026-12-15（2026-12-20 ホスティング先の記載を修正）

このサイトは静的ファイルのみで動きます。ビルドコマンドは不要で、
`main` に push すると **GitHub Pages** が自動で公開します。

> **2026-12-20 判明: このサイトの公開先は Cloudflare ではなく GitHub Pages です。**
> - `tony-models.com` の A レコード = `185.199.108〜111.153`（GitHub Pages の IP）
> - `www.tony-models.com` = `tony-uno-private.github.io`（CNAME）
> - リポジトリ直下に `CNAME`（中身: `tony-models.com`）
> - GitHub の Deployments は `github-pages`（ref: `main`）のみ
>
> そのため **Cloudflare のダッシュボード・キャッシュパージはこのサイトには存在しません**。
> また GitHub Pages には **ブランチのプレビューURLがありません**（`main` のみ公開）。

---

## 0. 反映するファイル（これだけ）

| # | パス | 種類 | 内容 |
|---|---|---|---|
| 1 | `works/` 配下 31ファイル | **変更なし**（確認のみ） | 作品詳細ページ。すでにリポジトリに同一内容がある |
| 2 | `index.html` | 上書き | トップ（新着5件を焼き込み） |
| 3 | `works.html` | 上書き | 全31作品の一覧 |
| 4 | `gallery.html` | 上書き | ジャンル別ギャラリー |
| 5 | `work.html` | 上書き | 旧URL用の案内＋転送ページ |
| 6 | `sitemap.xml` | 上書き | 33 URL（トップ＋一覧＋31作品） |
| 7 | `robots.txt` | 上書き | 管理・生成ツールを除外、sitemap明記 |

### アップロードしないもの

| パス | 理由 |
|---|---|
| `tools/` | 生成ツール本体。公開不要 |
| `preview.html` | 確認専用。公開不要 |
| `css/style.css` | 今回変更なし |
| `js/works-data.js` ほか `js/` | 今回変更なし（データ源なのでリポジトリには残す） |
| `admin*.html` `json-tool.html` `j.html` ほか | 今回変更なし。触らない |
| `README.md` `RELEASE_STEPS.md` | 任意。上げても動作に影響なし |

> 重要: `css/` と `js/` は**今回一切変更していません**。
> 触らなくて大丈夫です。

### 0-0. 反映用ファイルの入手方法（エディタの「Download files」）

このプロジェクトはプレビュー用URLを使わなくても、エディタ画面から
**ファイル一式をZIPで受け取る** ことができます。

1. Genspark のエディタ画面を開く
2. 右上の **「ファイルエクスプローラー」** タブを開く
3. その下の黒い **「Download files」** ボタンを押す
4. ダウンロードされた ZIP を展開する

> ZIPには **プロジェクトの全ファイル** が入っています（`tools/`・`js/`・`css/`・
> `admin.html` などの不要なものも含む）。**コピーするのは下の7種類だけ** です。

展開フォルダから、次の7種類だけをリポジトリ直下へコピーします（段階2）。

| コピーする | コピーしない |
|---|---|
| `works/`（31ファイル） | `tools/` |
| `index.html` | `js/` / `css/` |
| `works.html` | `admin*.html` / `j.html` / `json-*.html` |
| `gallery.html` | `preview.html` / `README.md` / `RELEASE_STEPS.md` |
| `work.html` | `backup-works.html` / `restore-works.html` |
| `sitemap.xml` | `GITHUB_UPLOAD.txt` / `MIGRATION_PLAN.md` |
| `robots.txt` | `google*.html` |

**確認**: 展開フォルダの直下に `index.html` `works.html` `gallery.html` `work.html`
`sitemap.xml` `robots.txt` と `works` フォルダがあればOKです。

> 展開してできたフォルダの中に、もう1段フォルダがある場合（例: `project/index.html`）は、
> その1段下がプロジェクトの直下です。そこからコピーしてください。

> **表示の注意（Windows）**: エクスプローラーの「表示」→「ファイル名拡張子」にチェックを入れると、
> `index.html` `robots.txt` のように拡張子まで見えます。
> チェックを入れないと `index` `robots` としか表示されず、`.txt` と `.html` の見分けがつかないため、
> **コピー作業の前にチェックを入れる** と安心です。

---

## 1. 事前準備（バックアップ）

**最初にやるのはここ（段階1）です。** ファイルを置く前に、作業ブランチを切ります。

### 1-1. 現在の状態にタグを付ける

GitHub Desktop を開き、左側の History タブで最新コミットを確認します。
ターミナルが使える場合は以下でも可（やらなくても、コミット履歴がバックアップになります）。

```
git tag before-static-migration
git push origin before-static-migration
```

### 1-2. 作業ブランチを作る

`main` を直接触らず、ブランチで確認してからマージします。

GitHub Desktop: 上部の **Current Branch** → **New Branch** → `seo-static-v2` → Create

これで、失敗しても `main` は無傷のまま戻せます。

> **注意**: ブランチ作成直後は「Publish branch」ボタンが目立つ位置に出ますが、
> **まだ押さないでください**。ファイルを配置してコミットした後に押します（段階4）。
> 押しても壊れはしませんが、空のブランチが GitHub に先に上がります。

---

## 2. ファイルの配置（配置1〜配置7）

> **番号について**
> この手順書には2種類の番号があります。
> - **段階1〜段階7** … 全体の流れ（バックアップ → 配置 → コミット → …）
> - **配置1〜配置7** … 段階2の中で、ファイルを1つずつ置く作業
>
> 「STEP 1」とご依頼いただいた場合は **配置1（`works/` の追加）** を指します。

エクスプローラー／Finder でリポジトリのフォルダを開き、以下の順で置きます。
**順番が大事です。** 詳細ページを先に置くと、途中でリンク切れが起きません。

### 現在の進捗

| 項目 | 状態 |
|---|---|
| このプロジェクト内の反映用37ファイル | **準備完了**（検証済み・ZIP出力可） |
| 段階1（作業ブランチ `seo-static-v2` の作成） | **完了**（Current branch = `seo-static-v2`・ローカル変更なし） |
| 段階2-0（ZIPをダウンロードして展開） | **完了**（7種類とも欠ありを確認） |
| 配置1（`works/` 31ファイル） | **完了**（差分なし＝既存と同一） |
| 配置2（`index.html`） | **完了**（Changes = 1 changed files / index.html） |
| 配置3（`works.html`） | **完了**（Changes = 2 changed files / index.html + works.html） |
| 配置4（`gallery.html`） | **完了**（Changes = 3 changed files / + gallery.html） |
| 配置5（`work.html`） | **完了**（Changes = 4 changed files / + work.html） |
| 配置6（`sitemap.xml`） | **完了**（Changes = 5 changed files / + sitemap.xml・8KB表示・2026/12/20） |
| 配置7（`robots.txt`） | **完了**（Changes = 6 changed files / 6件そろいました） |
| コミット（段階3） | **完了**（`seo-static-v2` に1件・Changes 0 件 / 2026-12-20） |
| GitHub への push | **完了**（Publish branch 実行済・`seo-static-v2` のみ） |
| ホスティング先の確認 | **完了**（2026-12-20：GitHub Pages。Cloudflare ではない） |
| 段階4（プレビュー確認） | **不要**（GitHub Pages にブランチ別プレビューが無い。§4-2参照） |
| マージ前の検証（何が変わるか） | **完了**（6ファイルのみ・コンフリクト無し。§4-3） |
| 段階5（main へマージして Push origin） | **完了**（`Successfully merged seo-static-v2 into main` → Push origin・main = `99de4d98`） |
| 段階6（本番の反映確認） | **完了**（2026-12-20：自動確認（6-5）＋ブラウザでソース確認（6-6）。レイアウト崩れなし） |
| 段階7（Search Console） | **完了**（2026-12-20：sitemap 送信＝成功・33件 ✓／URL検査で代表5ページ リクエスト ✓／robots.txt 取得済み ✓。§7-7） |
| 本番サイトへの反映 | **完了**（GitHub Pages の Deploy 8703292862 = success / 2026-12-20 19:54 JST） |

### 配置1: `works` フォルダを追加（31ファイル）

本番（`tony-models.com`）の `works/{uuid}.html` はすでに静的HTMLで、
リポジトリにも同じ内容が入っています。そのため、コピーしても**差分は出ません**。

**Changes に `works/` が出ないのが正常です。** 次の確認だけしてください。

- リポジトリの `works` フォルダを開いて、ファイルが**31個**あること
- GitHub Desktop の Changes が **0 件のまま**であること（余計な変更が出ていないこと）

> もし `works/` のファイルが「Modified」で出てきた場合は、中身が違っているので
> いったん止めてください。

### 配置2: `index.html` を上書き

**確認**: ファイルサイズが約 10KB になっていること（旧版は約 8KB）。

**Changes の数**: **1 changed files**（`index.html` のみ）

### 配置3: `works.html` を上書き

**確認**: ファイルサイズが約 33KB になっていること。

**Changes の数**: **2 changed files**（`index.html` + `works.html`）

### 配置4: `gallery.html` を上書き

**確認**: ファイルサイズが約 31KB になっていること（旧版は約 26KB）。

**Changes の数**: **3 changed files**（+ `gallery.html`）

### 配置5: `work.html` を上書き

**確認**: ファイルサイズが約 3.4KB になっていること。

**Changes の数**: **4 changed files**（+ `work.html`）

### 配置6: `sitemap.xml` を上書き

**確認**: ファイルサイズが **8KB 表示**（7,590バイト。エクスプローラーは繰り上げ表示のため 8KB と出ます）になっていること。
（旧版は 12.6KB＝「13 KB」表示）
更新日時が今日になっていること。
`https://tony-models.com/works/` で始まる行が**31個**あること。`{{NEW_PROJECT_URL}}` という文字は無いこと。

**Changes の数**: **5 changed files**（+ `sitemap.xml`）

### 配置7: `robots.txt` を上書き

**確認**: ファイルサイズが **1KB 表示**（378バイト）になっていること。
中身: 先頭が `User-agent: *` で、最後の行が `Sitemap: https://tony-models.com/sitemap.xml`。
`Disallow:` の行が9行あること（`/admin.html` `/admin-new.html` `/backup-works.html`
`/restore-works.html` `/json-tool.html` `/json-generator.html` `/j.html` `/preview.html` `/tools/`）。

**Changes の数**: **6 changed files**（+ `robots.txt` ＝ これで6件そろいます）

#### Changes の数の早見表

| 終えた配置 | Changes の件数 | 内訳 |
|---|---|---|
| 配置1（`works/`） | 0 | 差分なし |
| 配置2 | 1 | index.html |
| 配置3 | 2 | + works.html |
| 配置4 | 3 | + gallery.html |
| 配置5 | 4 | + work.html |
| 配置6 | 5 | + sitemap.xml |
| 配置7 | 6 | + robots.txt（完成） |

※ 件数が合わないときは、その時点で止めて確認してください。
（多すぎる＝余分なファイルをコピーした / 少ない＝コピー先が違うフォルダ）

---

## 3. コミット（1回にまとめる）

GitHub Desktop の Changes タブで、変更内容を確認します。

- `works/` は**出てきません**（すでに同一内容のため）
- `index.html` `works.html` `gallery.html` `work.html` `sitemap.xml` `robots.txt` の**6件**が「Modified」

**意図しないファイルが混ざっていないか必ず確認してください。**
特に `css/` や `js/` に変更が出ていたら、いったん止めてください。

**数の目安**: Changes は **6 changed files**（上の6件だけ）。
`tools/` `js/` `css/` `admin*.html` `README.md` などが「変更」に並んでいたら、
余分にコピーしています。そのファイルを元に戻す（右クリック → Discard changes）か、
コピーし直してください。

コミットメッセージ例:

```
SEO対応: 全ページをJS非依存の静的HTMLへ移行

- index.html / works.html / gallery.html を静的化（新着・一覧を焼き込み）
- works/{uuid}.html 31ページは既存のまま（内容変更なし）
- 相対パス化により、プレビュー環境でもCSSが適用されるよう修正
- sitemap.xml のプレースホルダを実URLへ修正、33 URLに整理
- robots.txt に管理・生成ツールの除外を追加
- work.html を旧URL用の案内ページ（noindex・works.html へ canonical）に変更
```

**Commit to seo-static-v2** をクリック（`main` ではなくブランチへ）。

### 3-1. コミットの手順（GitHub Desktop の画面）

1. 左下の入力欄 **Summary**（必須）に1行目を入れる
   → `SEO対応: 全ページをJS非依存の静的HTMLへ移行`
2. その下の **Description** 欄に2行目以降（`- ` で始まる箇条書き）を貼る
   - Summary 欄で Enter を押すと Description 欄へ移動します
   - 空行を挟まずに箇条書きを続けて構いません（1行目の後は空行を入れても可）
3. 入力欄の下が **`Commit to seo-static-v2`** になっていることを確認（`main` ではない）
4. クリック → 自動で **History** タブに切り替わり、コミットが1件増える
   - このとき **Changes タブは 0 changed files** に戻ります
   - 画面上部のボタンが **Publish branch**（初回のみ。2回目以降は Push origin）になりますが、
     **まだ押さないでください**（段階4で押します）

> **「1 file changed」などと出ても慌てない**: コミット後に Changes が 0 件なら成功です。
> `LF will be replaced by CRLF` の黄色いバナーは改行コードの通知で、内容には影響ありません。

---

## 4. ブランチを push（完了）

### 4-1. Publish branch を押す（完了）

現状: 2026-12-20 時点で **Publish 完了**（`seo-static-v2` = コミット `99de4d98`）。
GitHub Desktop の上部は `Fetch origin / Last fetched just now`、
中央は「Preview the Pull Request from your current branch — already published to GitHub」に変わりました。

### 4-2. このサイトにプレビューURLはありません（重要）

GitHub Pages は **`main` ブランチ（本番）だけ**を公開します。
Cloudflare Pages のようなブランチ別のプレビュー（`seo-static-v2.xxx.pages.dev` など）は**存在しません**。

そのため、**表示の確認（5点）はマージ後の段階6で本番に対して行います。**

> **Cloudflare のダッシュボードは不要です。**
> 2026-12-20 に確認したところ、`tony-models.com` の公開先は GitHub Pages でした。
> - `tony-models.com` の A レコード = `185.199.108〜111.153`（GitHub Pages の IP）
> - `www.tony-models.com` = `tony-uno-private.github.io` への CNAME
> - リポジトリ直下に `CNAME`（中身: `tony-models.com`）
> - DNS は ムームードメイン側（名前サーバ `dns01/dns02.muumuu-domain.com`）
> - GitHub の Deployments は `github-pages`（ref: `main`）のみ
>
> Cloudflare アカウントの2段階認証で止まっても、この作業は最後まで進められます。

### 4-3. マージ前に確認できること（2026-12-20 検証済み）

- コミット `99de4d98` の変更ファイルは **6件のみ**
  （`gallery.html` / `index.html` / `robots.txt` / `sitemap.xml` / `work.html` / `works.html`）
- `css/` `js/` `tools/` は**無変更**
- `works/` 31ファイルは親コミットと同一（差分なし）
- `seo-static-v2` の親は `main` の最新（`175e3337`）→ **コンフリクト無しでマージ可能**
- 本番 `https://tony-models.com/` はまだ旧版（7,358バイトのJS駆動版）のまま

---

## 5. main へマージ（公開）

### 5-1. main に切り替える

GitHub Desktop: 上部の **Current Branch** → `main` を選択

（このとき Changes は 0 件のままで OK。まだ何も変わっていないはずです）

### 5-2. マージする

**Branch** メニュー → **Merge into Current Branch...** → `seo-static-v2` を選んでクリック →
「Merge into main」の確認画面で **Merge** を実行。

または、中央の **Preview Pull Request** ボタンから GitHub 上で Pull Request を作ってマージでも可。

> マージ後に「Choose a branch to merge into main」が閉じれば成功です。
> エラー（コンフリクト）は出ないはずです（`seo-static-v2` は `main` の最新から分岐しているため）。

### 5-3. Push origin

マージ後、上部の **Push origin** をクリックします。

**push した時点で本番公開が始まります。** GitHub Pages が自動でビルドします（通常1〜2分）。

- GitHub のリポジトリ → **Actions** タブ（または Deployments）で
  `pages build and deployment` が黄色（進行中）→ 緑（完了）になるのを待ちます
- ステータスは **https://github.com/Tony-Uno-Private/tony-model-gallery/deployments** でも見られます

---

## 6. 公開後の確認

### 6-1. 表示確認（ブラウザ）

| URL | 確認内容 |
|---|---|
| `https://tony-models.com/` | トップが正しく表示される |
| `https://tony-models.com/works.html` | 全31作品が並ぶ |
| `https://tony-models.com/works/7a1e0de9-2d38-424a-a427-df2caeefcccc.html` | F-104G その1の詳細（写真5枚＋キャプション） |
| `https://tony-models.com/sitemap.xml` | XMLとして表示される（エラー画面でない） |
| `https://tony-models.com/robots.txt` | テキストが表示される |

### 6-2. キャッシュのパージ（不要）

**GitHub Pages にキャッシュパージの操作はありません。**
Cloudflare ダッシュボードも使っていないので、この手順はまるごと飛ばして構いません。

古い表示が残ったときは、ブラウザ側で **Ctrl + F5**（強制再読み込み）してください。

### 6-3. URLが変わっていないことの確認

既存のブックマークや被リンクを壊さないため、以下が**そのまま**であることを確認します。

- `https://tony-models.com/` … 変更なし
- `https://tony-models.com/works/{uuid}.html` … 変更なし（今回から中身が静的HTML）

※ 旧 `work.html?id=...` でアクセスされた場合は、`work.html` が対応する `works/{uuid}.html` へ転送します。

### 6-4. 公開されたかどうかの見分け方（2026-12-20 の実測）

| ページ | 旧版（今回の変更前） | 新版（今回の変更後） |
|---|---|---|
| `/` | 7,358バイト・`js/main.js` を読む | 10,151バイト・本文・新着5件が焼き込み済み |
| `/works.html` | 38,500バイト | 33,318バイト |
| `/gallery.html` | 1,666バイト（空の一覧） | 31,510バイト（全作品が静的出力） |
| `/robots.txt` | 158バイト | 378バイト |
| `/sitemap.xml` | 12,642バイト・`lastmod` が 2026-07-07 | 7,590バイト・`lastmod` が 2026-12-15 |

ブラウザで各URLを開き、**ページを右クリック →「ページのソースを表示」**で
`<script src=` が見当たらず、作品タイトルが直接 HTML にあることを確認できれば新版です。

### 6-5. 反映の自動確認結果（2026-12-20 19:55 JST・実測）

`main` のマージ＆push 直後に本番URLを取得して確認しました。**すべて新版に切り替わっています。**

| 確認項目 | 結果 |
|---|---|
| GitHub `main` のコミット | `99de4d98`（`seo-static-v2` と同じ） |
| GitHub Pages の Deploy | id `8703292862` / state **success** / 2026-12-20 19:54:32 JST |
| `https://tony-models.com/` | **10,151バイト**（旧 7,358）・`js/main.js` の読み込み無し・新着5件（`.new-work-item`）が5件焼き込み済み |
| `https://tony-models.com/works.html` | **33,318バイト**（旧 38,500）・`.work-card` あり・5ジャンルのセクション（aircraft/afv/ship/robot/other）あり |
| `https://tony-models.com/gallery.html` | **31,510バイト**（旧 1,666）・全作品が静的出力（例 `f6a95b4a…` のカードあり） |
| `https://tony-models.com/work.html` | **3,468バイト**・`noindex,follow` あり（旧URL用の案内ページ） |
| `https://tony-models.com/sitemap.xml` | **7,590バイト**（旧 12,642）・`image:image` 7件あり |
| `https://tony-models.com/robots.txt` | **378バイト**（旧 158）・`Disallow` 9行＋ `Sitemap: https://tony-models.com/sitemap.xml` |
| `https://tony-models.com/works/7a1e0de9-…html` | **12,470バイト**・静的HTML（`work-title` あり）・canonical 自分自身・戻るリンク `../gallery.html?genre=aircraft` |

**残りは、お手元のブラウザでの見た目の確認だけです**（下の「6-6」）。

### 6-6. ブラウザで見る5点（最後の確認）

| # | 操作 | 期待どおりの表示 |
|---|---|---|
| 1 | `https://tony-models.com/` を開く | タイトルが中央寄せ、ジャンルが6枚のタイル、新着5件が写真付きで並ぶ |
| 2 | 「全31作品 一覧を見る」をクリック | `works.html` に移り、5ジャンルの見出しと作品カードが並ぶ |
| 3 | 作品カードをクリック | 詳細ページが開き、本文と写真が表示される |
| 4 | 詳細ページの「ギャラリーに戻る」をクリック | 該当ジャンルの位置へスクロールする |
| 5 | 詳細ページの下までスクロールする | 上部の 🏠 ホームリンクが押せる（sticky ヘッダーが隠れていない） |

> 古い表示が残ったら **Ctrl + F5** で強制再読み込みしてください。
> それでも古ければ、`https://tony-models.com/` の末尾に `?v=2` を付けて開くと切り分けられます。

### 6-7. ブラウザ「ページのソースを表示」での確認結果（2026-12-20・実施済み）

公開後に、お手元のブラウザで各ページのソースを開いて確認しました。**すべて期待どおり＝新版です。**

| ページ | 検索した文字列 | 結果 | 判定 |
|---|---|---|---|
| `index.html` | `new-work-item` | **5件**ヒット（新着5作品が HTML に直接書かれている） | PASS |
| `index.html` | `js/main.js` | **0件**（動的読み込みなし） | PASS |
| `index.html` | `newWorksList` | `id="newWorksList"` があり、中に5件が焼き込み済み | PASS |
| `index.html` | `canonical` / JSON-LD / OGP | `https://tony-models.com/`・`application/ld+json`・`og:*` あり | PASS |
| `works.html` | `section-aircraft` / `genre-count` | `section-aircraft` に `15作品`、`.work-card` が並ぶ | PASS |
| `works.html` | `scroll-padding-top` | `132px`（ヘッダー高さぶんのアンカー補正） | PASS |
| `works.html` | `genre-header` | `position: static`（sticky ヘッダーに隠れない） | PASS |
| `works.html` | `works-count-badge` | **2件ヒット**（下記のとおり正常） | PASS |
| 作品詳細 | `work-title` | `<h1 class="work-title">…</h1>` に作品名が直接入っている | PASS |
| 作品詳細 | `gallery.html?genre=` | 戻るリンクが `../gallery.html?genre=aircraft` | PASS |

#### `works-count-badge` が2件ヒットする理由（正常）

`works.html` の中には、同じ名前が**役割の違う2か所**に出てきます。

| # | 行 | 内容 |
|---|---|---|
| 1 | 52行目付近（`<style>` の中） | `.works-count-badge { … }` ← 見た目を決める **CSSのルール** |
| 2 | 116行目付近 | `<span class="works-count-badge">全31作品</span>` ← 画面に出る **実際のバッジ** |

1回検索すると CSS 定義と本文の両方が引っかかるので **2件で正解**です。
画面上のバッジ1個だけを探したいときは `class="works-count-badge"` で検索してください（こちらは1件ヒット）。

---

## 7. 公開後のSEO作業（任意・数日以内）

**いまの状態（2026-12-20 確認済み）**

| 項目 | 状態 |
|---|---|
| 所有権確認 | **済み** — `index.html` 14行目の `<meta name="google-site-verification" content="google37ff654542f0d005">` と、`https://tony-models.com/google37ff654542f0d005.html` が公開中 → **再確認の操作は不要** |
| サイトマップ | 公開中 — `https://tony-models.com/sitemap.xml`（7,590バイト・URL 33件・`image:image` 7件）→ 2026-12-20 夜に `image:image` を **全31作品**に増やす修正を作成（**§10**、未反映） |
| robots.txt | 公開中 — `https://tony-models.com/robots.txt`（378バイト・`Sitemap:` 行あり） |

> **この段階は 2026-12-20 に実施済みです。** 結果は **§7-7** にあります。
> 以下は「次に同じ作業をするとき」の手順として残しています。

作業は **4つだけ・合計10〜15分**です。

| 手順 | やること | 目安 |
|---|---|---|
| 7-1 | Search Console を開き、プロパティを選ぶ | 1分 |
| 7-2 | サイトマップを再送信する | 1分 |
| 7-3 | URL検査 → 代表3〜5ページのインデックス登録をリクエスト | 5〜10分 |
| 7-4 | robots.txt が読めているか確認（任意） | 1分 |
| 7-5 | 1〜2週間後に「ページ」レポートを見る | — |

> 下の画面は日本語表示のときの見え方を**模式図**にしたものです。
> 細かい文言は Google 側の更新で変わることがありますが、**ボタン名と場所**は同じです。

### 7-1. Search Console を開く

ブラウザで `https://search.google.com/search-console` を開き、**サイトの所有者になっている Google アカウント**でログインします。

```
┌──────────────────────────────────────────────────────────┐
   Google Search Console                       [ 10:15 ]

   ┌───────────────────────────────┐
   │ 🔍 プロパティを検索            │      tony-models.com ▾
   └───────────────────────────────┘
   ────────────────────────────────────────────────────────
   ≡  概要
      パフォーマンス
      URL 検査          ← 7-3 で使う
      サイトマップ      ← 7-2 で使う
      設定              ← 7-4 で使う
└──────────────────────────────────────────────────────────┘
```

- 右上（または左上）の **プロパティ名** が `tony-models.com` または `https://tony-models.com/` になっていることを確認
- 両方ある場合は **どちらか1つ** に決めて、最後まで同じものを使う
- 一覧に無い場合だけ: 「プロパティを追加」→ **URL プレフィックス** → `https://tony-models.com/` → 確認方法で **HTML タグ** を選ぶ → 表示されたタグは `index.html` 14行目と同じはずなので、そのまま **確認** を押す

### 7-2. サイトマップを再送信する（1分）

左メニュー **サイトマップ** を開きます。

```
┌──────────────────────────────────────────────────────────┐
   サイトマップ

   新しいサイトマップの追加
   ┌────────────────────────────────────────┐ ┌────────┐
   │ https://tony-models.com/            ▾  │ │ 送信   │  ← ここ
   └────────────────────────────────────────┘ └────────┘

   保存されたサイトマップ
   ┌──────────────┬────────────┬────────────┬──────────────┐
   │ サイトマップ │ 送信済み…  │ 最後に読込 │ 状態         │
   ├──────────────┼────────────┼────────────┼──────────────┤
   │ sitemap.xml  │ 2026/…     │ 2026/12/…  │ 成功（33件） │
   └──────────────┴────────────┴────────────┴──────────────┘
└──────────────────────────────────────────────────────────┘
```

1. 「新しいサイトマップの追加」の入力欄に **`sitemap.xml`** と入れる（`https://tony-models.com/` は自動で補われる）
2. **送信** をクリック
3. 一覧に `sitemap.xml` が **状態「成功」・検出されたページ数 33** と出ればOK

> すでに `sitemap.xml` が一覧にある場合も、**もう一度「送信」するだけで再送信**できます（消す必要はありません）。
> 「取得できませんでした」と出たら、**翌日にもう一度**送信してください（表示が追いつくまで時間がかかることがあります）。

### 7-3. URL検査 → インデックス登録をリクエスト（5〜10分）

左メニュー **URL 検査** を開き、上の検索欄にURLを貼り付けて **検索**。

```
┌──────────────────────────────────────────────────────────┐
   URL 検査
   ┌────────────────────────────────────────────┐ ┌──────┐
   │ https://tony-models.com/                   │ │ 検索 │
   └────────────────────────────────────────────┘ └──────┘
   ────────────────────────────────────────────────────────
   ● URL が Google に登録されていません
     ┌────────────────────────────────┐
     │ インデックス登録をリクエスト   │   ← これを押す
     └────────────────────────────────┘
     ┌────────────────────────────────┐
     │ 公開 URL をテスト              │   ← 押すと今の状態を再確認
     └────────────────────────────────┘
└──────────────────────────────────────────────────────────┘
```

1. URL を貼り付けて **検索**
2. 「**インデックス登録をリクエスト**」のボタンを押す
   - 「URL が Google に登録されています」と出たページでも、同じボタン（または「再クロールをリクエスト」）を押してOK
3. 「**公開 URL をテスト**」→「**テストを実行**」も押しておくと、新しい静的HTMLが読めるかをその場で確認できます（30秒〜1分待つ）
   - 「ページの読み込み: **成功**」・「インデックス登録をリクエストできる状態です」と出ればOK
   - 画面下の「**HTML**」タブに作品名・`<a class="new-work-item">` などが見えていれば、**クローラと同じ目で静的HTMLが読めている**証拠です

**リクエストするURL（この順で 3〜5件）**

| 順 | URL | 理由 |
|---|---|---|
| 1 | `https://tony-models.com/` | トップページ |
| 2 | `https://tony-models.com/works.html` | 全作品一覧（31作品の入口） |
| 3 | `https://tony-models.com/works/7a1e0de9-2d38-424a-a427-df2caeefcccc.html` | 作品詳細の代表例 |
| 4 | `https://tony-models.com/works/00f07b3b-6175-4922-bce7-02a11658aab5.html` | 新着（1/48 メッサーシュミットBf109G-6 ハルトマン少尉機） |
| 5 | `https://tony-models.com/works/e7360434-a85e-42b9-b471-99acf78da4e8.html` | 新着（RX-0 ユニコーンガンダム） |

**リクエストしないページ（重要）**

| URL | 理由 |
|---|---|
| `https://tony-models.com/gallery.html` | `noindex,follow` ＋ canonical が `works.html`。インデックスさせない設計 |
| `https://tony-models.com/work.html` | `noindex,follow` の旧URL案内ページ（`?id=` 付きで来た人だけ振り分け） |
| `https://tony-models.com/index.html` | canonical が `https://tony-models.com/` なので「**代替ページ（適切な canonical タグあり）**」になるのが**正常**。`/` を登録させれば十分 |
| 残り28作品の詳細ページ | サイトマップ（33件）に入っているので自然にクロールされます。リクエストは代表だけ |

> 1日に何十件も押すと「**リクエストの割り当てを超過しました**」と出ることがあります。その場合は **翌日** に残りを押せばOK（急ぐ必要はありません）。

### 7-4. robots.txt の確認（任意・1分）

左メニュー **設定** → **robots.txt**（またはブラウザで `https://tony-models.com/robots.txt` を開く）。

```
┌──────────────────────────────────────────────────────────┐
   robots.txt
   取得した robots.txt
     User-agent: *
     Allow: /
     …（Disallow が 9行）…
     Sitemap: https://tony-models.com/sitemap.xml
└──────────────────────────────────────────────────────────┘
```

- 上の内容（378バイト・最終行が `Sitemap:`）と一致していればOK
- `Disallow` の中に `/works/` が **無い** ことだけ確認（作品ページは全部クロールOK）

### 7-5. 1〜2週間後に結果を見る

左メニュー **インデックス登録 → ページ** を開きます。

```
┌──────────────────────────────────────────────────────────┐
│  インデックス登録 → ページ
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│  │ インデックス │ │ 未登録      │ │ クロール済み │
│  │ 登録済み 33  │ │ 0 に近い    │ │ 0 に近い     │
│  └─────────────┘ └─────────────┘ └─────────────┘
└──────────────────────────────────────────────────────────┘
```

| 見え方 | 意味 |
|---|---|
| 「インデックス登録済み」が**33件に近づいていく** | 正常。少しずつ登録されます |
| 「未登録」の理由が「**クロール済み - 現在インデックス登録されていません**」 | 中身は読めている状態。時間が経てば登録されることが多い |
| 「未登録」の理由が「**検出 - 現在インデックス登録されていません**」 | まだクロール待ち。もう1〜2週間待つ |
| 「**取得できませんでした（403 など）**」 | 配信側の問題。要相談 |

> `sitemap.xml` の `lastmod` は 2026-12-15 のままです（作品データの更新日を出力しているため）。
> これは不具合ではありませんが、**2週間たっても「検出 - 未登録」のまま増えない**場合の対策として、
> `lastmod` を 2026-12-20 に更新して再 push する方法があります。そのときは声をかけてください。

### 7-6. 完了チェック

- [x] 7-1 Search Console を開き、プロパティを選んだ
- [x] 7-2 サイトマップ `sitemap.xml` を送信 → 状態「成功」・33件
- [x] 7-3 トップ＋`works.html`＋代表作品で「インデックス登録をリクエスト」
- [x] 7-4 robots.txt に `Sitemap:` があり `/works/` が Disallow されていない
- [ ] （1〜2週間後）7-5「ページ」レポートで登録済みが増えている

### 7-7. 実施結果（2026-12-20 20:46 前後・お手元の画面より）

| 対象 | 画面に表示された内容 | 判定 |
|---|---|---|
| サイトマップ送信 | 「サイトマップを送信しました」／一覧 `/sitemap.xml`・型 サイトマップ・送信 2026/12/20・最終読み込み 2026/12/16・**成功しました**・検出されたページ数 **33**・動画 0 | PASS |
| `https://tony-models.com/` | URL は Google に登録されています／ページはインデックスに登録済み／HTTPS | PASS |
| `https://tony-models.com/works.html` | インデックスに登録されていません: **検出 - インデックス未登録** → リクエスト済み（参照元: sitemap.xml・`/`・`/index.html`） | PASS（クロール待ち） |
| `https://tony-models.com/works/7a1e0de9-…html` | 登録済み・HTTPS | PASS |
| `https://tony-models.com/works/00f07b3b-…html` | 登録済み・HTTPS | PASS |
| `https://tony-models.com/works/e7360434-…html` | 登録済み・HTTPS | PASS |
| `https://tony-models.com/index.html` | インデックスに登録されていません: **代替ページ（適切な canonical タグあり）** → リクエスト済み | PASS（**正常**：canonical が `/` のため） |
| robots.txt | 設定 › robots.txt：**取得済み**・378バイト・問題の件数「-」・確認日時 2026/12/20 20:46 | PASS |

#### 画面の見方メモ

| 表示 | 意味 | 対応 |
|---|---|---|
| `index.html` が「**代替ページ（適切な canonical タグあり）**」 | `index.html` の canonical は `https://tony-models.com/`。Google は `/` を正規ページにして、`index.html` は重複として登録しない ＝ **狙いどおり** | 何もしない。今後 `index.html` はリクエストしない（`/` だけ） |
| `works.html` が「検出 - インデックス未登録」 | サイトマップ・`/`・`index.html` から見つかっているが、まだクロールされていないだけ | 1〜2週間待つ |
| `index.html` の「検出 › サイトマップ: **一時的な処理エラー**」 | 送信した直後の Google 側の一時的な状態 | 数日後に再確認。直っていなければスクリーンショットを送る |
| サイトマップの「最終読み込み日時 **2026/12/16**」 | 送信前（旧 sitemap）に読んだ日時。再取得されると 2026/12/20 以降に変わる | 数日後にサイトマップ画面で日時が進んでいるか確認 |
| 参照元ページに `https://tony-models.com/work.html?id=…` | 旧形式URL。Google がまだ古いリンクを覚えているだけ。`work.html` は `noindex,follow`＋JSで `works/{uuid}.html` へ移動 | 何もしない。数週間で自然に消える |

**次回やること（1〜2週間後）**: インデックス登録 → ページ を開き、登録済みが 33 に近づいているか確認。
そのとき、サイトマップの「最終読み込み日時」が 2026/12/20 以降に更新されているかもあわせて見る。

### 7-8. 追加修正：`image:image` を全31作品に戻す（2026-12-20 作成・未反映）

公開した `sitemap.xml` は 7,590バイトで、`image:image` が**最新7作品ぶん**しか入っていませんでした
（リリース前の 12,642バイト版は 33件＝トップ・一覧・全31作品に付いていました）。
画像検索からの流入を戻すため、**全31作品に `image:image` を付けた版**を作り直しました。

| 項目 | 修正前（公開中） | 修正後（プロジェクト内・これから反映） |
|---|---|---|
| ファイルサイズ | 7,590バイト | **11,078バイト** |
| `<url>` の数 | 33 | 33（変更なし） |
| `<image:image>` の数 | 7 | **31**（全作品） |
| `lastmod` | 2026-12-15 | 2026-12-15（変更なし） |
| `<loc>` のURL | `works/{uuid}.html` ×31 | 同じ（変更なし） |

- 差し替えるファイルは **`sitemap.xml` の1つだけ**です（`works/` や各HTMLは触りません）。
- 生成側（`tools/build-core.js` の `buildSitemap()`）は元々すべての作品に `image:image` を出す作りでした。
  今回はリリース時に手で整えた結果 7件に減っていたものを、生成側と同じ「全作品あり」に揃えた形です。
  ツールの修正は不要です。
- 反映は **§11** の手順（GitHub Desktop・1ファイル）を見てください。
- 反映後、Search Console の「サイトマップ」画面で `/sitemap.xml` を一度 **再送信**すると、
  再取得が早まります。URL 数は 33 のままなので、表示は「成功しました／33」のままです。

---

## 8. 困ったときの切り戻し

| 症状 | 対処 |
|---|---|
| レイアウトが崩れた | GitHub でこのマージコミットを Revert、または下の「公開前に戻す」 |
| コードを戻したい | GitHub で該当コミットを Revert、またはブランチ `seo-static-v2` を削除して本番未反映のまま破棄 |
| 一部ページだけおかしい | そのファイルだけ修正して再コミット（全体を戻す必要なし） |

**公開前に戻す（マージ前に取りやめたい場合）**:
ブランチ `seo-static-v2` を GitHub 上で削除すれば元のままです。
（GitHub の Branches 画面、または GitHub Desktop の Branch メニューから）

**公開後に戻す（マージを push してしまった場合）**:
- GitHub の履歴でマージコミットを選び **Revert** → main に comit & push
- もしくは GitHub Desktop で `Current Branch` → `main` → History から該当コミットを右クリック → **Revert changes**

**データは消えません。** `js/works-data.js` は今回変更していないため、
作品データ（31件）はそのまま残っています。

---

## 9. 次回以降、作品を追加するとき

```
1. js/works-data.js に作品オブジェクトを追加
2. tools/build.html をブラウザで開く
3. 自動生成された内容を確認（SEO検証がすべて✓になること）
4. ZIPをダウンロード
5. works/ と index.html・works.html・gallery.html・work.html・sitemap.xml・robots.txt を差し替え
6. commit & push
```

`tools/verify-nojs.html` を開くと、全ページがJavaScript非依存か毎回チェックできます。
「総合判定=PASS」が出れば、クローラーに白紙ページを見せる心配はありません。

### 9-1. ZIPの中身のルール（案A・2026-12-20 改訂）

| ファイル | ZIPに入るもの |
|---|---|
| `index.html` `works.html` `gallery.html` `sitemap.xml` | **毎回生成結果**（新作品が一覧・トップ・sitemapに必ず載る） |
| `works/{uuid}.html` | **承認済み実ファイル優先**。無いもの（新規作品）だけ生成結果 |
| `work.html` `robots.txt` | 実ファイル優先 |

**確認の仕方**: `tools/build.html` を開いたときのブラウザのコンソール（F12）に
`[ZIP素材] 実ファイル=33 / 生成=4 / 合計=37 / 本文が違う詳細=1件` のように出ます。

- いつもどおり作品を**追加**するだけなら、何も選ばなくてOK。
  7件目・32件目の詳細ページは自動で生成結果が入り、一覧・トップ・sitemapも更新されます。
- **既存作品の本文を書き換えた**場合は、「4. ダウンロード」の下に
  「⚠ 本文が違う詳細ページが N 件あります」と表示されます。
  そのページだけ「生成版を使う」を押してからZIPをダウンロードしてください。
  （押さないと、承認済みの古い本文がZIPに入ります）

> 2026-12-20 時点の既知の差: `works/7a1e0de9-2d38-424a-a427-df2caeefcccc.html`（F-104G その1）だけ、
> 実ファイルに説明文の最後の1段落が入っていない（`works-data.js` にはある）。
> 故意に修正する場合は上の「生成版を使う」を押してZIPを取れば直せます（今回は触っていません）。

### 9-2. 案Aになって**初めてZIPを取ったとき**に変わる点（2026-12-20 検証時の実測）

一覧系は毎回生成結果になるため、これまで手直ししていた実ファイルとの間に次の差が出ます。
どれも「データ（`works-data.js`）どおりの正しい内容」で、SEO上の不利益はありません。

| ファイル | 変わる点 | 見え方 |
|---|---|---|
| `works.html` `gallery.html` | カードの説明文 3件が `works-data.js` の全文に揃う（F-4D ファントムⅡ／F-16C／RX-78-02） | F-16C の `"` は `&quot;` で出力されるが**表示は同じ**。RX-78-02 は全角「サイド７・１」。F-4D は説明が少し長くなる |
| `works.html` | JSON-LD（構造化データ）に `"author"` が入る | 検索結果の見え方は実質同じ。クローラー向けの補強 |
| `gallery.html` | インライン CSS に一覧共通の `.page-header` 等の規則が足される（+576バイト） | ギャラリーには該当する要素が無いので**画面は変わらない** |
| `sitemap.xml` | 生成版は1行1要素の整形出力になり、`lastmod` が **生成日** になる | 11,078 → **11,681バイト**／`<loc>` 33件／`<image:image>` 31件／`lastmod` = ZIPを作った日 |
| `works/{uuid}.html` ×31 | **実ファイルのまま（無変更）** | 承認済みの本文がそのまま残る |

> これらは「初回だけ」の差です。`index.html` は実ファイルと生成結果が一致（空白・コメントのみ）しています。
> 差が出た理由は、一覧系の実ファイルに「手で足した・手で消した」箇所があったためです。
> 案Aでは今後も一覧系は生成結果が入るので、**次回以降この差は出ません**。
> `sitemap.xml` の `lastmod` は生成日（＝ZIPを作った日）になるので、未来の日付になることはありません。

---

## 10. 追加修正（2026-12-20 作成）：`sitemap.xml` の `image:image` を全31作品に復元

### 10-1. 何を直したか

リリース版の `sitemap.xml` は、画像情報（`<image:image>`）が**最新7作品**にしか付いていませんでした。
リリース前の版には 33件（トップ・一覧・全31作品）付いていたので、そこへ戻します。

| 項目 | 修正前（公開中） | 修正後（これから反映） |
|---|---|---|
| ファイルサイズ | 7,590バイト | **11,078バイト** |
| `<loc>`（URL）の数 | 33 | 33（変更なし） |
| `<image:image>` の数 | 7 | **31**（全作品に1枚ずつ） |
| 画像の場所 | 最新7作品のみ | 全31作品の `main_image` |
| `lastmod` | 2026-12-15 | 2026-12-15（変更なし） |

作品ごとの `<image:loc>` は `works.html` のカードに出ているメイン画像、
`<image:title>` はカードの作品名と同じ表記（スペース1つ）に揃えています。
URL（`https://tony-models.com/works/{uuid}.html`）は一切変わっていません。

### 10-2. 直したファイルは 1つだけ

```
sitemap.xml   ← これだけ（11,078バイト）
```

- `works/` の31ファイル、`index.html`・`works.html`・`gallery.html`・`work.html`・`robots.txt` は
  **触っていません**（前回リリースのまま）。
- `tools/build-core.js` の `buildSitemap()` は元々すべての作品に `image:image` を出力する作りです。
  ツール側の修正は不要です（今回は手作業で生成物と同じ状態に揃えました）。

### 10-3. 反映後の確認（軽めに3つだけ）

| # | 見る場所 | 期待どおりの表示 |
|---|---|---|
| 1 | `https://tony-models.com/sitemap.xml` を Ctrl+F5 | `<image:image>` が **31件**（ページ内検索で件数を確認） |
| 2 | 同じページの先頭付近 | `<urlset ... xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ...>` がある |
| 3 | Search Console › サイトマップ | `/sitemap.xml` を再送信 → 「成功しました／33」のまま（数日後に「最終読み込み日時」が進む） |

> 「最終読み込み日時」が 2026/12/16 のままでも、すぐ反映されないだけで異常ではありません。
> 数日〜1週間ほどで更新されます。

### 10-4. 反映結果（2026-12-20・完了）

| 確認 | 結果 |
|---|---|
| GitHub 上の `sitemap.xml` | コミット `sitemap.xml: image:image を全31作品に復元` が `main` に入りました（126 lines / 10.8 KB 表示） |
| 公開中の `https://tony-models.com/sitemap.xml` | **11,078バイト**。全31作品に `<image:image>` あり（`<url>` 33件） |
| ブラウザのページ内検索「image:image」 | **63件** — 内訳：`<image:image>` と `</image:image>` が 31作品×2＝**62**、＋GitHub 画面上部のコミットメッセージ「`sitemap.xml: image:image を全31作品に復元`」の **1** ＝ 63 |
| `lastmod` | 2026-12-15 のまま |

> ページ内検索の件数は「タグの数」ではなく「文字列の出現回数」です。
> 1作品に開始タグ・終了タグの2つがあるので 62、そこにコミットメッセージ分が足されて 63 になります。
> **31作品ぶん入っている、が正しい状態**です。

### 10-5. 再送信と数日後の確認（2026-12-20 再送信済み）

2026-12-20 に Search Console で `sitemap.xml` を**再送信**しました（オーナー操作）。
以降は**待つだけ**で、操作は不要です。再送信から**3〜7日後**に次の3つを見ます。

| # | 見る場所 | 期待どおり | そうでないとき |
|---|---|---|---|
| 1 | Search Console › **サイトマップ** | 「最終読み込み日時」が **2026/12/20 以降**に進んでいる／状態は「成功しました」／検出 33 ページ | 2026/12/16 のまま、または「取得できませんでした」→ 数日さらに待つ。続くならスクリーンショットを送る |
| 2 | Search Console › **ページ**（インデックス登録） | 登録済みが 33 に近づいている（`works.html` が「検出 - インデックス未登録」から「登録済み」へ） | 未登録のままでも「検出」にあれば正常。数週間単位で進みます |
| 3 | `https://tony-models.com/sitemap.xml` を Ctrl+F5 | 11,078バイト／`<image:image>` 31作品ぶん（63ヒット）のまま | 7件に戻っていたら、push が届いていないので §11 をやり直す |

> 「ページ」レポートで `index.html` が「代替ページ（適切な canonical タグあり）」のままなのは**正常**です
> （canonical が `/` を指しているため。§7-7 の画面の見方メモ参照）。
> `gallery.html`・`work.html` が「URL が Google に送信されていません」や「インデックス登録対象外」に見えても、
> `noindex,follow` を付けているので**狙いどおり**です。

**これ以降にやること（任意）**: 画像検索での露出は、Search Console の「パフォーマンス」→「検索タイプ: 画像」で
数週間後に確認できます。すぐに数字が出なくても異常ではありません。

---

## 11. 追加修正の反映手順（1ファイル・GitHub Desktop）

**変更ファイル数は 1 だけです。** ブランチを切らずに `main` へ直接コミットして構いません。

### 11-1. ファイルを手元に用意する

1. エディタのプロジェクト（`sitemap.xml`）を開き、**Download files**（または該当ファイルのダウンロード）で `sitemap.xml` を保存。
2. 保存先はデスクトップなど、あとで分かる場所でOK。

> 念のため、差し替える前の `sitemap.xml` は「名前を変えて」同じフォルダに残しておくと安心です
> （例: `sitemap_before_20261220.xml`）。**リポジトリには入れないでください。**

### 11-2. リポジトリの `sitemap.xml` を置き換える

```
┌─────────────────────────────────────────────┐
│  tony-model-gallery/                        │
│   ├ .git/                        （触らない）│
│   ├ css/                        （触らない）│
│   ├ js/                         （触らない）│
│   ├ tools/                      （触らない）│
│   ├ works/                      （触らない）│
│   ├ index.html                  （触らない）│
│   ├ works.html                  （触らない）│
│   ├ gallery.html                （触らない）│
│   ├ work.html                   （触らない）│
│   ├ robots.txt                  （触らない）│
│   └ sitemap.xml   ← ★これだけ上書き        │
└─────────────────────────────────────────────┘
```

1. GitHub Desktop のメニュー → **Repository › Show in Explorer**（Mac は Show in Finder）でフォルダを開く。
2. ダウンロードした新しい `sitemap.xml` を、そのフォルダへコピー。
3. 「同じ名前のファイルがあります」と出たら **ファイルを置き換える**（上書き）を選ぶ。

### 11-3. GitHub Desktop で確認 → コミット → push

```
┌──────────────────────────────────────────────┐
│ GitHub Desktop                               │
│  Current Branch: main            [ Fetch ]   │
│ ──────────────────────────────────────────── │
│  Changes        ★ 1 changed file ★          │
│     ☑ sitemap.xml                            │
│ ──────────────────────────────────────────── │
│  Summary: sitemap.xml: image:image を全31作品に復元 │
│  [ Commit to main ]                          │
└──────────────────────────────────────────────┘
```

1. 左上の **Changes** が **1**（`sitemap.xml` のみ）になっていることを確認。
   - もし **2 以上**（`css/` や `js/` など）が出ていたら、そこで止まってスクリーンショットを送ってください。
2. 左下の Summary に `sitemap.xml: image:image を全31作品に復元` と入力。
3. **Commit to main** をクリック。
4. 上部の **Push origin** をクリック。
5. 1〜2分待ち、`https://tony-models.com/sitemap.xml` を **Ctrl+F5** で開いて §10-3 の3点を確認。

### 11-4. Search Console での再送信（任意・1分）

1. Search Console › 左メニュー **サイトマップ**。
2. `sitemap.xml` の行があるので、右上の「**新しいサイトマップの追加**」に `sitemap.xml` と入力 → **送信**。
   （上書きではなく行の横に「⋮ › 削除して再送信」がある場合は、そちらでも構いません）
3. 状態が「成功しました」／検出 33 ページのままならOK。

**実施記録**: 2026-12-20 に再送信済み（オーナー操作）。次は **§10-5** の「数日後の確認」を待つだけです。

### 11-5. これをやらない方がよいこと

| やらないこと | 理由 |
|---|---|
| `rebuild_db` 等の再構築・`works/` の再生成 | 変更は sitemap 1ファイルのみ。他のファイルを触る必要はありません |
| ブランチ `seo-static-v2` を今ここで消す | 作業とは無関係。次回でOK（§8） |
| `lastmod` を 2026-12-20 に上げる | 今回は 2026-12-15 のままにしています。上げたい場合は1行 `sitemap.xml` を直接書き換えて同じ手順で push できます（必須ではありません） |
