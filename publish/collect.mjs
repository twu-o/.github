import { cpSync, existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// publish.txt に書かれていても公開しないファイル
const NEVER = [
  /(^|\/)\.(?!\.\/|well-known\/)[^/]+\//i,
  /(^|\/)(node_modules|tests?|__tests__)\//i,
  /\.(test|spec|local)\.[^/]+$/i,
  /(^|\/)\.env(\.(?!example$)[^/]+)?$/i,
  /(^|\/)(agents\.md|claude\.md|publish\.txt)$/i,
];
const isNever = (path) => NEVER.some((pattern) => pattern.test(path));

const root = realpathSync(".");
const out = process.argv[2];

function stop(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

function expand(path) {
  if (!existsSync(path)) stop(`publish.txt に書かれたファイルがありません: ${path}`);
  if (!path.endsWith("/")) {
    if (statSync(path).isDirectory()) stop(`フォルダーは末尾に / を付けてください: ${path}`);
    if (isNever(path)) stop(`公開できないファイルが publish.txt に書かれています: ${path}`);
    return [path];
  }
  return readdirSync(path, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => path + relative(path, join(entry.parentPath, entry.name)));
}

if (!existsSync("publish.txt")) stop("ルートに publish.txt がありません");
const paths = readFileSync("publish.txt", "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .flatMap(expand)
  .sort();
const files = paths.filter((path) => !isNever(path));
if (files.length === 0) stop("公開するファイルがありません。publish.txt を確認してください");

for (const path of files) {
  // シンボリックリンクや .. で、一覧にないファイルが公開されるのを防ぐ
  if (realpathSync(path) !== `${root}/${path}`)
    stop(`シンボリックリンクや .. を含むパスは公開できません: ${path}`);
  cpSync(path, join(out, path));
}
// デプロイキーではリリースを作成できないため、公開用リポジトリのワークフローで作成する
cpSync(join(import.meta.dirname, "release.yml"), join(out, ".github/workflows/release.yml"));

const list = (items) => items.map((path) => `- ${path}\n`).join("");
console.log(`## 公開するファイル\n\n${list(files)}`);
const skipped = paths.filter(isNever);
if (skipped.length > 0) console.log(`## 除外したファイル\n\n${list(skipped)}`);
