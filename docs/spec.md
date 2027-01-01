# AEL の仕様の書き方

AEL は、リポジトリの仕様を `.ael/` に記述し、コードと一致しているかを検査するツールです。バージョンは 0.3.0 を使います。

## 書き方

- 仕様とその理由だけを書く。使い方や作業手順は書かない。
- title と statement だけで内容がわかるようにする。
- ID は英語、title と statement は日本語で書く。1 つの項目には 1 つの仕様だけを書く。
- 詳しく書くのは、不具合の影響が大きい部分だけにする。
- 仕様の変更と `ael pin` の結果も、PR で確認してからマージする。

## 導入

1. リポジトリのルートで `ael setup --non-interactive` を実行する。先に `.ael/` を作ると `kcl.mod` が生成されず、`ael check` が `spec/schema` のエラーになる。
2. `starter/ael/` の中身をコピーし、`.ael/system.k` のサンプルをリポジトリに合わせて書き換える。
3. `ael check --strict </dev/null` が成功するまで修正する。
4. GitHub の Labels で `spec-breaking-ok` を作る（[ci.md](ci.md)）。
5. PR を作る。

コードのファイルを追加するときは、仕様のいずれかのコンポーネント（Component）に含めます。含めないと `bind/unowned-file` のエラーになります。

## よく使うコマンド

| コマンド                           | 内容                                                    |
| ---------------------------------- | ------------------------------------------------------- |
| `ael map`                          | 仕様の概要を表示する                                    |
| `ael check --strict`               | 仕様とコードが一致しているかを、CI と同じ条件で検査する |
| `ael inspect <id>`                 | 項目の詳細を表示する                                    |
| `ael contract <file>`              | ファイルに関係する仕様を表示する                        |
| `ael diff --base origin/main HEAD` | main との仕様の差分を表示する                           |
| `ael history <id>`                 | 項目の変更履歴を表示する                                |
| `ael vet`                          | 仕様の書き方を検査する                                  |
| `ael pin`                          | 現在の状態を記録する（`.ael/ael.pins` を更新する）      |
| `ael serve`                        | 仕様をブラウザーで表示する（http://127.0.0.1:5273）     |
| `ael doc rules`                    | 書き方のルールを表示する                                |
