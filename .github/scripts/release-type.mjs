import { execFileSync } from "node:child_process";

const baseline = process.argv[2];
if (!baseline || !/^[0-9a-f]{40}$/.test(baseline)) {
  throw new Error("A full release baseline commit SHA is required.");
}

execFileSync("git", ["merge-base", "--is-ancestor", baseline, "HEAD"]);

const lastRelease = execFileSync(
  "git",
  [
    "log",
    "-1",
    "--format=%H",
    "--grep=^A11yian-Release-Source: [0-9a-f]\\{40\\}$",
    `${baseline}..HEAD`,
  ],
  { encoding: "utf8" },
).trim();

const messages = execFileSync(
  "git",
  ["log", "--format=%B%x00", `${lastRelease || baseline}..HEAD`],
  { encoding: "utf8" },
).split("\0");

let release = "none";
for (const message of messages) {
  const [subject, ...body] = message.trim().split("\n");
  const match = /^([a-z]+)(?:\([^)]+\))?(!)?: .+/i.exec(subject);
  if (!match) continue;

  if (match[2] || body.some((line) => /^BREAKING[ -]CHANGE: .+/.test(line))) {
    release = "major";
    break;
  }
  if (match[1].toLowerCase() === "feat") {
    release = "minor";
  } else if (release === "none" && /^(fix|perf)$/i.test(match[1])) {
    release = "patch";
  }
}

if (release === "none" && lastRelease) {
  const deployed = execFileSync(
    "git",
    ["tag", "--list", `a11yian-deployed-${lastRelease}`],
    { encoding: "utf8" },
  ).trim();
  if (!deployed) release = "pending";
}

console.log(process.argv[3] === "--last-release" ? lastRelease : release);
