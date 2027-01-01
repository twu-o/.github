# main ブランチを保護する設定

GitHub の画面で行う設定です。保護の方法は、リポジトリの種類によって異なります。

| 種類                         | 例               | main の保護                                    |
| ---------------------------- | ---------------- | ---------------------------------------------- |
| 開発も行う公開リポジトリ     | `kit`、`.github` | ルールセットで PR と CI を必須にする           |
| 非公開リポジトリ             | 作品の開発用     | pre-push フックで直接の push を防ぐ            |
| リリース専用の公開リポジトリ | 作品の公開用     | ルールセットで force push と削除だけを禁止する |

無料プランの非公開リポジトリでは、ルールセットを使えません。

## 1. すべてのリポジトリ

**Settings → General → Pull Requests**

- `Allow merge commits`: オフ
- `Allow squash merging`: オン。`Default commit message` は `Pull request title`
- `Allow rebase merging`: オフ
- `Automatically delete head branches`: オン

**Settings → Actions → General**

- `Workflow permissions`: `Read repository contents and packages permissions`
- `Allow GitHub Actions to create and approve pull requests`: オフ

**Settings → Advanced Security**

- `Dependency graph`・`Dependabot alerts`・`Dependabot security updates`: オン
- `Secret Protection`・`Push protection`: オン（公開リポジトリのみ）

## 2. 開発も行う公開リポジトリ

**Settings → Rules → Rulesets → New ruleset → New branch ruleset**

1. `Ruleset name` を `main の保護`、`Enforcement status` を `Active` にする。
2. `Bypass list` は空のままにする。
3. `Target branches` に `Include default branch` を追加する。
4. 次の項目をオンにする。
   - `Restrict deletions`
   - `Require linear history`
   - `Require a pull request before merging`
     - `Required approvals`: 1 人で開発する場合は `0`（自分の PR は承認できないため）
     - `Require conversation resolution before merging`: オン
     - `Allowed merge methods`: `Squash` だけ
   - `Require status checks to pass`
     - `Require branches to be up to date before merging`: オン
     - `Add checks`: 必須にするチェック名（[ci.md](ci.md) の表）。PR で一度実行されると候補に表示される。このリポジトリでは `gitleaks / gitleaks` と `test`
   - `Block force pushes`
5. `Create` を押す。

設定したら、次の PR で、CI が通るまでマージできないことを確認します。

## 3. 非公開リポジトリ

- pre-push フックを入れる（[new-repository.md](new-repository.md) の 3）。
- CI が通っていない PR はマージしない。

## 4. 作品の公開用リポジトリ

[publish.md](publish.md) のワークフローが main に直接 push するため、PR や CI は必須にしません。

1. 2 と同じ画面で、`Restrict deletions` と `Block force pushes` だけをオンにしたルールセットを作る。
2. **Settings → General → Features** で、`Issues` と `Pull requests` をオフにする。

## 5. バージョンのタグ（公開リポジトリ）

一度付けたタグを変更・削除できないようにします。

**Settings → Rules → Rulesets → New ruleset → New tag ruleset**

1. `Ruleset name` を `タグの保護`、`Enforcement status` を `Active` にし、`Bypass list` は空のままにする。
2. `Target tags` の `Include by pattern` に `v*` を追加する。
3. `Restrict updates`・`Restrict deletions`・`Block force pushes` をオンにして、`Create` を押す。
