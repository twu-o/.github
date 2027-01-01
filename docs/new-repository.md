# 新しいリポジトリの作り方

リポジトリを作成してから、最初の PR をマージできる状態にするまでの手順です。

## 前提

- リポジトリ名は [naming.md](naming.md) のルールに従う。
- 公開する作品には、公開用（public）と開発用（private）の 2 つのリポジトリを作る。
- AEL を使う場合は、AEL 0.3.0 をインストールしておく（`ael --version` で確認できる）。

## 手順

### 1. 初期ファイルをコピーする

`starter/` から必要なフォルダーを選び、**中身**をリポジトリのルートにコピーします。

| フォルダー         | 内容                                                                       | 対象                        |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| `starter/all/`     | 改行・文字コード・フォーマットの設定、`.gitignore`、Dependabot、gitleaks   | すべてのリポジトリ          |
| `starter/ael/`     | 仕様のサンプル、AEL のチェック（先に [spec.md](spec.md) の「導入」を読む） | AEL を使うリポジトリ        |
| `starter/screen/`  | 色の組み合わせの一覧、コントラストのチェック                               | 画面のあるリポジトリ        |
| `starter/publish/` | 公開するファイルの一覧、公開ワークフロー（[publish.md](publish.md)）       | 作品の開発用リポジトリ      |
| `starter/js/`      | ESLint の設定                                                              | JavaScript を使うリポジトリ |

- `.gitignore` がすでにある場合は、上書きせずに追記する。
- npm を使う場合は、`dependabot.yml` の npm の部分のコメントを外す。
- issue と PR のテンプレート、`CONTRIBUTING.md` は、このリポジトリのものが自動で適用されるため、コピーしない。

### 2. GitHub の設定をする

[protect-main.md](protect-main.md) のうち、リポジトリの種類に合う設定をします。

### 3. main への push を防ぐ（非公開リポジトリ）

`starter/githooks/pre-push` を、clone したフォルダーの `.git/hooks/pre-push` にコピーします。clone するたびに必要です。

次のコマンドで `1` が表示されれば、フックが動いています。

```sh
echo "x 0 refs/heads/main 0" | sh .git/hooks/pre-push; echo $?
```

### 4. 最初の PR を作る

コピーしたファイルで PR を作り、CI が通ることと、本文に PR のテンプレートが入ることを確認します。

## トラブルシューティング

- **Windows で `ael check` の結果が変わる**: `.gitattributes`（改行を LF に統一する設定）があるかを確認する。
- **CI が失敗する**: [ci.md](ci.md) の「失敗したとき」を参照する。
