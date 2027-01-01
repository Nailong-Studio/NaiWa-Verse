<p align="center">
  <img src="readme/banner.webp" alt="NaiWa Verse — 奶蛙宇宙" width="100%">
</p>

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><img src="https://img.shields.io/badge/LIVE-naiwa--verse.pages.dev-f6c544?style=for-the-badge&logo=cloudflare&logoColor=111111" alt="ライブサイト"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/releases/tag/v1.18.3"><img src="https://img.shields.io/badge/version-v1.18.3-2f6b5b?style=for-the-badge" alt="バージョン v1.18.3"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6?style=for-the-badge" alt="MIT ライセンス"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/stargazers"><img src="https://img.shields.io/github/stars/NaiwaStudio/NaiWa-Verse?style=for-the-badge&logo=github&color=f6c544" alt="GitHub スター"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b>
</p>

<p align="center">
  <img src="readme/demo.gif" alt="NaiWa Verse ホーム：笑うナイワのループ、3D 星野、アーカイブのカウンター" width="88%">
</p>

## ちいさなカエル、ひとつの宇宙。

**NaiWa Verse（奶蛙宇宙）** は、ファンコミュニティが運営する **ナイワ（奶蛙）とナイワファミリー** のオープン・アーカイブです。ナイロン（奶龙）のファンによる二次創作キャラクター「ナイワ」から始まり、AI の読み違いをきっかけに、**13 の星座・2,253 点のコレクション**、起源クロニクル、出典台帳、230 人の GitHub フレンドを収めた「生きた星図」になりました。

- **13 の星座、2,253 の星** — 全アイテムに `NW-<星座>-<番号>` の ID、出典カード、ライセンス、物語があります。
- **8 つのインタラクティブなページ** — スターゲート、星図、天体アーカイブ、ナイワファミリー、前世今生、オープンコレクション、外部リンク台帳、ナイワ・サークル。
- **動く体験** — ヒーローの笑うナイワ映像、ドラッグできる 36 人の家族グラフ、76 本のゲームカバーの 3D リング、⌘K / Ctrl K 検索、オフライン PWA。
- **長く続く設計** — 実行時フレームワークなし、外部 CDN なし、フォント自前配信。Nunjucks、Pagefind、focus-trap、html-validate、Playwright + axe + Lighthouse で品質を自動チェック。

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><b>🚀 ライブアーカイブを開く →</b></a><br>
  <sub>インストールもログインも不要。<kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> でどこからでも検索。</sub>
</p>

| スターゲート | 星図 | ナイワファミリー |
| --- | --- | --- |
| ![笑うナイワのループがあるホーム](readme/home.webp) | ![13 星座のインタラクティブ星図](readme/atlas.webp) | ![ドラッグできる家族関係グラフ](readme/family.webp) |

## 収録コンテンツ

| ページ | できること |
| --- | --- |
| **スターゲート** | 笑うナイワのループから入場し、全サイト検索、13 星座、年表プレビュー。 |
| **星図** | 空の星をクリック、グリッド表示、番号・作者・物語で検索、ランダムに 1 つ見る。 |
| **天体アーカイブ** | 画像・動画・音声を大きく表示。キャラクター、出典、ライセンス、出典カード付き。 |
| **ナイワファミリー** | 36 人のメンバーと 38 の関係をドラッグ可能な物理グラフで。公式ループ映像、オリジナル BGM、3D カバーリングも。 |
| **前世今生** | 2024-10-02 の AI 読み違いから現在までの 11 のマイルストーン。証拠の強さと出典付き。 |
| **オープンコレクション** | 出典台帳：外部ソース、作者、ライセンス、件数を一覧。 |
| **外部リンク台帳** | Bilibili の作品、ファンアニメ、粘土細工、Douyin / 小紅書、GIF アーカイブなど 63 のリンク。 |
| **ナイワ・サークル** | 8 つの輪に分かれた 230 人の GitHub フレンド。アバター、プレビューカード、検索、ランダム訪問、ディープリンク名刺。 |

## ローカルで見る・検証する

```bash
# ビルド不要でプレビュー
python3 -m http.server 8765 --directory docs   # http://127.0.0.1:8765

# フルチェック
npm ci
npm run build:templates && npm run build:search
python3 scripts/check_site.py
npm run qa
```

- **唯一のデータソース**：`docs/assets.json`、各素材の横に同名著者の `.txt` 出典カード。
- **履歴と参加方法**：[CHANGELOG.md](CHANGELOG.md) · [VERSIONING.md](VERSIONING.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
- **データメモ**：`docs/SOURCES.md` · `docs/DUPLICATES.md` · `docs/AUDIT.md` · `docs/VOICE.md`

## Naiwa Studio のほかの作品

| プロジェクト | 内容 |
| --- | --- |
| **[NaiWa-Wallpaper](https://github.com/NaiwaStudio/NaiWa-Wallpaper)** | Windows / Linux デスクトップアプリ＋Chrome / Edge 新規タブ拡張。135 枚の壁紙を内蔵。 |
| **[naiwa](https://github.com/NaiwaStudio/naiwa)** | 『The Binding of Naiwa』— ブラウザで遊べるファン制作のピクセル・ローグライク。 |
| **[naiwa-pixel-stickers](https://github.com/NaiwaStudio/naiwa-pixel-stickers)** | ナイワファミリーの動く WeChat ピクセルスタンプを作る Codex Skill。 |

気に入ったら ⭐ を。寄付もアカウント登録も不要です。

## ライセンスと境界

コードは **MIT**。素材はアイテムごとのライセンス（多くは MIT、一部 CC BY 4.0 または作者の声明）に従い、出典カードに明記しています。本サイトは非公式のファンアーカイブで、ナイワとナイワファミリーのみを扱い、ナイロン公式キャラクター・公式素材は含みません。ナイワはナイロンのファンによる二次創作であり、原キャラクターの権利は元の権利者に帰属します。権利者の方で調整・削除をご希望の場合は Issue でご連絡ください。
