#!/usr/bin/env bash
set -euo pipefail

stop() {
  echo "::error::$1"
  exit 1
}

tag="$GITHUB_REF_NAME"
[[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || stop "タグは v1.2.3 の形式にしてください: $tag"
git merge-base --is-ancestor HEAD origin/main || stop "main に含まれないコミットのタグです: $tag"

published="$(GIT_TERMINAL_PROMPT=0 git ls-remote --tags "https://github.com/$PUBLIC_REPOSITORY.git" "refs/tags/$tag")" \
  || stop "公開用リポジトリを読み込めません。名前と公開設定を確認してください: $PUBLIC_REPOSITORY"
[ -z "$published" ] || stop "公開済みのバージョンです。次のバージョンのタグを付けてください: $tag"
