import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const scripts = import.meta.dirname;

const FILES = {
  "publish.txt": "# 公開するファイル\nREADME.md\nindex.html\nsrc/\n",
  "README.md": "作品\n",
  "index.html": "<p>1</p>\n",
  "memo.md": "メモ\n",
  "src/app.js": "1;\n",
  "src/app.test.js": "test\n",
  "src/AGENTS.md": "test\n",
  "src/.env": "A=1\n",
  "src/.tool/settings.json": "{}\n",
  "src/.well-known/a.txt": "a\n",
};

// 開発用と公開用のリポジトリをローカルに作り、github.com へのアクセスをローカルに置き換える
function setup(t, files = {}) {
  const root = mkdtempSync(join(tmpdir(), "publish-"));
  t.after(() => rmSync(root, { recursive: true }));
  const dev = join(root, "dev");
  const pub = join(root, "public.git");
  writeFileSync(
    join(root, ".gitconfig"),
    `[user]
      name = test
      email = test@example.com
    [url "${pub}"]
      insteadOf = https://github.com/o/Work.git
      insteadOf = git@github.com:o/Work.git`,
  );
  const env = {
    PATH: process.env.PATH,
    HOME: root,
    PUBLIC_REPOSITORY: "o/Work",
    DEPLOY_KEY: "dummy",
  };
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
  git(root, "init", "-q", "--bare", "-b", "main", pub);
  git(root, "init", "-q", "-b", "main", dev);

  const repo = {
    dev: (...args) => git(dev, ...args),
    pub: (...args) => git(pub, ...args),
    path: (name) => join(dev, name),
    commit(title, changes = {}) {
      for (const [name, text] of Object.entries(changes)) {
        mkdirSync(dirname(join(dev, name)), { recursive: true });
        writeFileSync(join(dev, name), text);
      }
      git(dev, "add", "-A");
      git(dev, "commit", "-q", "--allow-empty", "-m", title);
      git(dev, "update-ref", "refs/remotes/origin/main", "main");
    },
    publish(tag, build = "") {
      git(dev, "tag", "-f", tag);
      const out = mkdtempSync(join(root, "out-"));
      const script = `
        "${scripts}/check-tag.sh"
        node "${scripts}/notes.mjs" > "${out}/notes.md"
        ${build}
        node "${scripts}/collect.mjs" "${out}/files"
        tar -C "${out}/files" -cf "${out}/files.tar" .
        "${scripts}/push.sh" "${out}"`;
      const { status, stdout, stderr } = spawnSync("bash", ["-eo", "pipefail", "-c", script], {
        cwd: dev,
        env: { ...env, GITHUB_REF_NAME: tag },
        encoding: "utf8",
      });
      return { ok: status === 0, log: stdout + stderr };
    },
    files: (tag) => git(pub, "ls-tree", "-r", "--name-only", tag).split("\n"),
    notes: (tag) => git(pub, "tag", "-l", "--format=%(contents)", tag),
  };
  repo.commit("feat: 初期実装 (#1)", { ...FILES, ...files });
  return repo;
}

function assertPublished({ ok, log }) {
  assert.ok(ok, log);
}

test("publish.txt のファイルだけを、1 つのコミットとタグで公開する", (t) => {
  const repo = setup(t);
  assertPublished(repo.publish("v0.1.0"));
  assert.deepEqual(repo.files("v0.1.0"), [
    ".github/workflows/release.yml",
    "README.md",
    "index.html",
    "src/.well-known/a.txt",
    "src/app.js",
  ]);
  assert.equal(repo.pub("log", "--format=%s", "main"), "v0.1.0");
  assert.equal(repo.notes("v0.1.0"), "最初のリリースです。");
});

test("次のバージョンで、削除したファイルを除き、PR のタイトルからリリースノートを作る", (t) => {
  const repo = setup(t);
  assertPublished(repo.publish("v0.1.0"));
  repo.commit("feat!: URL を変更 (#2)", { "publish.txt": "README.md\n" });
  repo.commit("feat(tab): タブを追加 (#3)");
  repo.commit("fix: 保存に失敗する不具合を修正 (#4)");
  repo.commit("ci: Actions を更新 (#5)");
  repo.commit("種類のないタイトル (#6)");
  assertPublished(repo.publish("v0.2.0"));
  assert.equal(repo.pub("log", "--format=%s", "main"), "v0.2.0\nv0.1.0");
  assert.deepEqual(repo.files("v0.2.0"), [".github/workflows/release.yml", "README.md"]);
  assert.equal(
    repo.notes("v0.2.0"),
    `## 互換性のない変更

- URL を変更

## 追加

- タブを追加

## 修正

- 保存に失敗する不具合を修正

## その他の変更

- 種類のないタイトル`,
  );
});

test("公開しなかったバージョンの変更を、次のリリースノートに含める", (t) => {
  const repo = setup(t);
  assertPublished(repo.publish("v0.1.0"));
  repo.commit("fix: 一つ目 (#2)");
  repo.dev("tag", "v0.1.1");
  repo.commit("fix: 二つ目 (#3)");
  assertPublished(repo.publish("v0.1.2"));
  assert.match(repo.notes("v0.1.2"), /一つ目\n- 二つ目/);
});

test(".gitignore の対象になっているビルド結果も公開する", (t) => {
  const repo = setup(t, { ".gitignore": "dist/\n", "publish.txt": ".gitignore\ndist/\n" });
  assertPublished(repo.publish("v0.1.0", "mkdir dist && echo ok > dist/a.html"));
  assert.ok(repo.files("v0.1.0").includes("dist/a.html"));
});

test("公開済みのバージョンは公開しない", (t) => {
  const repo = setup(t);
  assertPublished(repo.publish("v0.1.0"));
  assert.match(repo.publish("v0.1.0").log, /公開済みのバージョン/);
});

const list = (text) => (repo) => repo.commit("x", { "publish.txt": text });
const refusals = {
  "main に含まれないコミット": [
    /main に含まれないコミット/,
    (repo) => {
      repo.dev("checkout", "-q", "-b", "side");
      repo.dev("commit", "-q", "--allow-empty", "-m", "x");
    },
  ],
  "publish.txt がない": [
    /publish\.txt がありません/,
    (repo) => {
      rmSync(repo.path("publish.txt"));
      repo.commit("x");
    },
  ],
  "publish.txt が空": [/公開するファイルがありません/, list("# なし\n")],
  公開できないファイルがある: [/公開できないファイル/, list("src/AGENTS.md\n")],
  ファイルが存在しない: [/書かれたファイルがありません: none\.md/, list("none.md\n")],
  "フォルダーの末尾に / がない": [/末尾に \/ を/, list("src\n")],
  "パスに .. がある": [/シンボリックリンクや \.\. を含む/, list("src/../memo.md\n")],
  一覧にないファイルへのシンボリックリンク: [
    /シンボリックリンクや \.\. を含む/,
    (repo) => {
      symlinkSync("../memo.md", repo.path("src/link.md"));
      repo.commit("x");
    },
  ],
};
for (const [name, [message, prepare]] of Object.entries(refusals)) {
  test(`push せずに失敗する: ${name}`, (t) => {
    const repo = setup(t);
    prepare(repo);
    const { ok, log } = repo.publish("v0.1.0");
    assert.ok(!ok);
    assert.match(log, message);
    assert.equal(repo.pub("for-each-ref"), "");
  });
}

test("push せずに失敗する: タグの形式が違う", (t) => {
  const repo = setup(t);
  for (const tag of ["v1.0", "v1.0.0-rc.1"]) assert.match(repo.publish(tag).log, /v1\.2\.3 の形式/);
  assert.equal(repo.pub("for-each-ref"), "");
});
