# .github

twu-o のリポジトリで共通に使うテンプレート、ワークフロー、開発ルールをまとめたリポジトリです。
issue と PR のテンプレート、`CONTRIBUTING.md` は、それぞれのファイルを持たないリポジトリに自動で適用されます。

## 構成

| 場所                                                          | 内容                                   |
| ------------------------------------------------------------- | -------------------------------------- |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                          | 開発の進め方                           |
| `.github/ISSUE_TEMPLATE/`・`.github/pull_request_template.md` | issue と PR のテンプレート             |
| `.github/workflows/`                                          | 共通ワークフロー                       |
| `publish/`                                                    | `publish.yml` が使うスクリプトとテスト |
| `starter/`                                                    | 新しいリポジトリの初期ファイル         |
| `docs/`                                                       | ルールと手順の詳細                     |

### 共通ワークフロー

| ファイル       | 内容                                               | 対象                   |
| -------------- | -------------------------------------------------- | ---------------------- |
| `gitleaks.yml` | コミットに秘密情報が含まれていないかを検査する     | すべてのリポジトリ     |
| `ael.yml`      | AEL の仕様とコードが一致しているかを検査する       | AEL を使うリポジトリ   |
| `a11y.yml`     | 色のコントラストを検査する                         | 画面のあるリポジトリ   |
| `publish.yml`  | タグを付けたバージョンを公開用リポジトリに反映する | 作品の開発用リポジトリ |

`ci.yml` は、このリポジトリ自体の CI です。

### ドキュメント

| ファイル                                         | 内容                                                |
| ------------------------------------------------ | --------------------------------------------------- |
| [docs/new-repository.md](docs/new-repository.md) | 新しいリポジトリの作り方                            |
| [docs/ci.md](docs/ci.md)                         | 共通ワークフローの使い方と、CI が失敗したときの対処 |
| [docs/protect-main.md](docs/protect-main.md)     | GitHub の設定                                       |
| [docs/publish.md](docs/publish.md)               | 公開用リポジトリの準備と公開の仕組み                |
| [docs/release.md](docs/release.md)               | リリースとロールバックの手順                        |
| [docs/versioning.md](docs/versioning.md)         | バージョン番号の付け方                              |
| [docs/naming.md](docs/naming.md)                 | 命名規則                                            |
| [docs/documents.md](docs/documents.md)           | ドキュメントと PR の書き方                          |
| [docs/spec.md](docs/spec.md)                     | AEL の仕様の書き方                                  |

## 使い方

新しいリポジトリを作るときは、[docs/new-repository.md](docs/new-repository.md) の手順に従います。
共通ワークフローは、バージョンを指定して呼び出します。

```yaml
jobs:
  gitleaks:
    uses: twu-o/.github/.github/workflows/gitleaks.yml@v1.0.0
```

## 注意

リポジトリに `.github/ISSUE_TEMPLATE/` があると、このリポジトリの issue テンプレートは適用されません。独自のテンプレートを追加するときは、共通のテンプレートも一緒にコピーします。
