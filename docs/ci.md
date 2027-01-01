# CI の使い方

共通ワークフローの呼び出し方、バージョンの更新方法、失敗したときの対処をまとめています。

## 方針

- 権限は `contents: read` を基本とし、書き込みが必要なジョブにだけ追加する。
- checkout には `persist-credentials: false` を付け、認証情報をジョブに残さない。
- 外部の Actions はコミットハッシュで、ツール（ael、gitleaks）はバージョンと SHA-256 で固定する。
- このリポジトリと `kit` は、バージョンのタグで指定する。タグは変更できないように保護する（[protect-main.md](protect-main.md) の 5）。
- 新しいバージョンは、公開から 7 日以上たってから導入する。

## 呼び出し方

`starter/` の各フォルダーの `.github/workflows/` に、そのまま使えるファイルがあります。

| ワークフロー   | 入力                                                                                                                   | チェック名                  |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `gitleaks.yml` | なし                                                                                                                   | `gitleaks / gitleaks`       |
| `ael.yml`      | なし                                                                                                                   | `ael / check`               |
| `a11y.yml`     | `pairs`: 色の組み合わせの JSON（既定値は `a11y/contrast.json`）                                                        | `a11y / contrast`           |
| `publish.yml`  | `public-repository`: 公開用リポジトリ、`build`: ビルドコマンド（省略可）、`deploy-key`: 公開用リポジトリのデプロイキー | なし（PR では実行されない） |

チェック名は「呼び出し側のジョブ名 / 共通ワークフローのジョブ名」です。ルールセットで必須にするときは、この名前を選びます。

### 仕様の破壊的変更を許可する

AEL の仕様を削除したり緩めたりする PR では、`ael` のチェックが失敗します。
意図した変更であれば、PR にラベル `spec-breaking-ok` を付けます。

## バージョンの更新

- **Actions と共通ワークフロー**: Dependabot が PR を作る。変更内容を確認してマージする。
- **`kit`**: `a11y.yml` の `ref` を変更する。
- **ael・gitleaks**: ワークフローの `VERSION` と `SHA256` を同時に変更する。

ael と gitleaks の SHA-256 は、次の手順で確認します。

1. 更新後のバージョンのファイルをダウンロードし、ハッシュを計算する。

   ```sh
   curl -sSfL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz | sha256sum
   curl -sSfL https://github.com/0xff-ai/ael/releases/download/v0.3.0/ael-x86_64-unknown-linux-gnu.tar.gz | sha256sum
   ```

2. リリースページ（[gitleaks](https://github.com/gitleaks/gitleaks/releases)・[ael](https://github.com/0xff-ai/ael/releases)）に表示される `sha256:` の値と一致することを確認する。

## このリポジトリを変更するとき

- `publish/` を変更したら `node --test` を実行する。ローカルに作ったリポジトリで、公開の処理を最初から最後までテストする。
- 変更は、タグを付けると利用できるようになる（[versioning.md](versioning.md)）。`starter/` で指定しているバージョンも更新する。

## 失敗したとき

| エラー                     | 対処                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `sha256sum` の `FAILED`    | 配布ファイルの内容が変わっている。`SHA256` は変更せず、リリースページで理由を調べる                |
| gitleaks の `leaks found`  | 本物の秘密情報なら、すぐに無効化して再発行する。サンプルの値なら、その行に `gitleaks:allow` と書く |
| ael の `bind/unowned-file` | どのコンポーネント（Component）にも属さないファイルがある。仕様の `owns` に追加する                |
| a11y の `NG`               | 色の組み合わせがコントラストの基準を満たしていない。色を変更する                                   |
