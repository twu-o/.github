#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
publish="$(cd "$1" && pwd)"
tag="$GITHUB_REF_NAME"

key="$(mktemp)"
# Windows で登録した鍵には CR が含まれることがある
tr -d '\r' <<<"$DEPLOY_KEY" >"$key"
export GIT_SSH_COMMAND="ssh -i $key -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$here/known_hosts"

cd "$(mktemp -d)"
git init -q -b main
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git remote add origin "git@github.com:$PUBLIC_REPOSITORY.git"

main="$(git ls-remote origin refs/heads/main)"
if [ -n "$main" ]; then
  git fetch -q --depth 1 origin main
  git reset -q --soft FETCH_HEAD
fi

tar -xf "$publish/files.tar"
# .gitignore の対象になっているビルド結果も公開する
git add -A -f
git commit -q --allow-empty -m "$tag"
git tag -a "$tag" --cleanup=verbatim -F "$publish/notes.md"
git push --atomic origin main "$tag"
