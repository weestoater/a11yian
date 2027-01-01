import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";

const script = fileURLToPath(new URL("../.github/scripts/release-type.mjs", import.meta.url));
let directory;
let baseline;

function git(...args) {
  return execFileSync("git", args, { cwd: directory, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function commit(message) {
  git("-c", "core.hooksPath=/dev/null", "commit", "--allow-empty", "-m", message);
}

function releaseType() {
  return execFileSync(process.execPath, [script, baseline], { cwd: directory, encoding: "utf8" }).trim();
}

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "a11yian-release-test-"));
  git("init", "-q");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  commit("feat: historical change");
  baseline = git("rev-parse", "HEAD");
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

test("defaults new commits to a patch without including historical commits", () => {
  assert.equal(releaseType(), "none");
  commit("automating version incrementing with CI process");
  assert.equal(releaseType(), "patch");
  commit("docs: update deployment instructions");
  assert.equal(releaseType(), "patch");
});

test("chooses the highest release type across commits", () => {
  commit("fix(footer): correct version display");
  commit("feat: add a page");
  commit("perf: improve loading");
  assert.equal(releaseType(), "minor");
});

test("recognises breaking changes in headers and footers", () => {
  commit("refactor!: change an interface");
  assert.equal(releaseType(), "major");
  commit(`chore(release): v2.0.0 [skip ci]\n\nA11yian-Release-Source: ${"a".repeat(40)}`);
  commit("fix: change an interface\n\nBREAKING CHANGE: the interface changed");
  assert.equal(releaseType(), "major");
});

test("starts again after an automated version commit", () => {
  commit("feat: add a page");
  commit(`chore(release): v1.3.0 [skip ci]\n\nA11yian-Release-Source: ${"a".repeat(40)}`);
  const release = git("rev-parse", "HEAD");
  assert.equal(releaseType(), "pending");
  commit("docs: clarify the guide");
  assert.equal(releaseType(), "patch");
  git("tag", `a11yian-deployed-${release}`);
  assert.equal(releaseType(), "patch");
});

test("does not create another version when there are no new commits", () => {
  commit("feat: add a page");
  commit(`chore(release): v1.3.0 [skip ci]\n\nA11yian-Release-Source: ${"a".repeat(40)}`);
  git("tag", `a11yian-deployed-${git("rev-parse", "HEAD")}`);
  assert.equal(releaseType(), "none");
  commit("fix: correct a typo");
  assert.equal(releaseType(), "patch");
});
