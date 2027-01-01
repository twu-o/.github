# 公開用リポジトリへの公開

作品は、開発用（private）と公開用（public）の 2 つのリポジトリで管理します。
開発用リポジトリの main にタグを付けると、そのバージョンが 1 つのコミットとして公開用リポジトリに反映されます。

## 仕組み

1. 開発用リポジトリの main に、`v1.2.3` の形式のタグを付ける。
2. タグの形式が正しいか、main に含まれるコミットか、未公開のバージョンかを確認する。
3. ビルドコマンドがあれば実行する。
4. `publish.txt` に書いたファイルを集める。
5. 集めたファイルを gitleaks で検査する。
6. 公開用リポジトリの main に `v1.2.3` という名前のコミットを追加し、同じタグを付ける。
7. 公開用リポジトリで、タグからリリースを作成する。

push の前に失敗した場合、公開用リポジトリは変更されません。

- リリースノートは、前回公開したバージョン以降の PR のタイトルから作る。`feat` は「追加」、`fix` は「修正」、`!` が付いたものは「互換性のない変更」に入る。`docs`・`ci`・`chore` は載らない。
- `v1.2.3-rc.1` のようなプレリリースのタグでは実行されない。

### 公開されないファイル

`publish.txt` に書いたフォルダーの中にあっても、次のファイルは公開されません。除外したファイルの一覧は、Actions の実行結果に表示されます。

- `.` で始まるフォルダー（`.well-known/` を除く）と `node_modules/`
- テスト（`test/`・`tests/`・`__tests__/` のフォルダー、`*.test.*`・`*.spec.*`）
- `.env`・`.env.*`（`.env.example` を除く）
- 開発用の設定（`*.local.*`・`publish.txt` など）

除外の条件は、`publish/collect.mjs` の `NEVER` で定義しています。

## 準備

### 1. 公開用リポジトリを作る

空の公開リポジトリを作り、[protect-main.md](protect-main.md) の 1・4・5 の設定をします。

### 2. デプロイキーを作る

公開用リポジトリだけに書き込めるデプロイキーを、作品ごとに作ります。

```sh
ssh-keygen -t ed25519 -N "" -C "publish <リポジトリ名>" -f publish-key
```

1. **公開用リポジトリ**の Settings → Deploy keys → Add deploy key に `publish-key.pub` の内容を登録し、`Allow write access` をオンにする。
2. **開発用リポジトリ**の Settings → Secrets and variables → Actions → New repository secret に、`publish-key` の内容を `PUBLISH_DEPLOY_KEY` という名前で登録する。
3. ローカルの `publish-key` と `publish-key.pub` を削除する。

### 3. 一覧とワークフローを追加する

`starter/publish/` の中身を、開発用リポジトリのルートにコピーします。

- `publish.txt`: 公開するファイルを 1 行に 1 つ書く。フォルダーは末尾に `/` を付ける。
- `.github/workflows/publish.yml`: `public-repository` に公開用リポジトリを指定する。ビルドが必要なら `build` も指定する。

## 公開する

[release.md](release.md) の確認を済ませてから、タグを付けます。

```sh
git switch main
git pull
git tag v0.1.0
git push origin v0.1.0
```

Actions の実行結果で、公開したファイルの一覧を確認します。公開用リポジトリに、コミット、タグ、リリースが作られていることも確認します。

## 失敗したとき

| エラー                                     | 対処                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| main に含まれないコミットのタグです        | main にマージしてから、次のバージョンのタグを付ける                           |
| 公開済みのバージョンです                   | 次のバージョンのタグを付ける                                                  |
| publish.txt に書かれたファイルがありません | 一覧を修正してマージし、次のバージョンのタグを付ける                          |
| gitleaks の `leaks found`                  | [ci.md](ci.md) の「失敗したとき」に従って修正し、次のバージョンのタグを付ける |
| `Permission denied (publickey)`            | デプロイキーの設定を見直し、Actions の画面で「Re-run failed jobs」を押す      |
| コミットとタグはあるが、リリースがない     | 公開用リポジトリの Actions の画面で `release` を開き、「Re-run」を押す        |
