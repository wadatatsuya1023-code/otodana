# おとだな（オフライン音楽プレイヤー）

Androidスマホ用の、自分専用の音楽プレイヤーです。曲はスマホのChromeの中に保存されるので、通信なしで再生できます。

## 入っているファイル
- index.html … アプリ本体
- sw.js … オフラインで起動するための仕組み
- manifest.webmanifest … ホーム画面アイコンなどの設定
- icon-*.png … アイコン

## スマホに入れる手順（GitHub Pages・無料）
1. https://github.com でアカウントを作る
2. 右上の「＋」→「New repository」。名前は `otodana` などにして **Public** で作成
3. 「uploading an existing file」から、このフォルダの中身を全部アップロードして「Commit changes」
4. リポジトリの「Settings」→「Pages」→ Branch を `main` / `(root)` にして Save
5. 1〜2分待つと `https://<ユーザー名>.github.io/otodana/` が開けるようになる
6. そのURLをAndroidのChromeで開き、メニュー（︙）→「ホーム画面に追加」→「インストール」

インストール後は機内モードでも起動・再生できます。

## メモ
- GitHubに上げるのはアプリのプログラムだけです。曲のファイルはスマホの中だけに保存され、どこにも送信されません。
- Chromeで「サイトデータを削除」をすると曲も消えます。元の音声ファイルは別に残しておいてください。
- 機種変更したときは、新しいスマホで同じURLを開いて、曲を取り込み直してください。
