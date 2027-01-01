import { execFileSync } from "node:child_process";

// docs・ci・chore は利用者に影響しないため載せない
const SECTIONS = {
  breaking: "互換性のない変更",
  feat: "追加",
  fix: "修正",
  other: "その他の変更",
};

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);

function parse(title) {
  // 開発用リポジトリの PR 番号は、公開用リポジトリでは別の PR へのリンクになるため取り除く
  const text = title.replace(/ \(#\d+\)$/, "");
  const match = text.match(/^(feat|fix|docs|ci|chore)(?:\([^)]*\))?(!?): *(.+)$/);
  if (!match) return { kind: "other", text };
  return { kind: match[2] ? "breaking" : match[1], text: match[3] };
}

function notes(titles) {
  const changes = titles.map(parse);
  return Object.entries(SECTIONS)
    .map(([kind, heading]) => [heading, changes.filter((change) => change.kind === kind)])
    .filter(([, items]) => items.length > 0)
    .map(
      ([heading, items]) => `## ${heading}\n\n${items.map(({ text }) => `- ${text}\n`).join("")}`,
    )
    .join("\n");
}

const published = new Set(
  git(
    "ls-remote",
    "--tags",
    "--refs",
    `https://github.com/${process.env.PUBLIC_REPOSITORY}.git`,
  ).map((line) => line.split("refs/tags/")[1]),
);
// 公開に失敗したバージョンを除き、最後に公開したバージョンと比較する
const previous = git("tag", "--merged", "HEAD", "--sort=-v:refname").find((tag) =>
  published.has(tag),
);

if (!previous) {
  console.log("最初のリリースです。");
} else {
  const titles = git("log", "--first-parent", "--reverse", "--format=%s", `${previous}..HEAD`);
  console.log(notes(titles) || "機能の変更はありません。");
}
