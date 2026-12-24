import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("Major, minor and patch numbers are compared first", () => {
  const v = new SemVer("1.2.3");
  assert.deepEqual(v.compare("1.2.4"), -1);
  assert.deepEqual(v.compare("1.10.0"), -1);
  assert.deepEqual(v.compare("0.9.9"), 1);
  assert.deepEqual(v.compare("1.2.3+build"), 0);
  assert.deepEqual(v.compareMain("1.2.3-pre"), 0);
  assert.throws(() => v.compare("=1.2.3"), { name: "TypeError", message: "Invalid Version: =1.2.3" });
  assert.deepEqual(new SemVer("1.2.3", true).compare("=1.2.3"), 0);
});

test("A prerelease is lower than its release", () => {
  assert.deepEqual(new SemVer("1.0.0-alpha").compare("1.0.0-alpha.1"), -1);
  assert.deepEqual(new SemVer("1.0.0-alpha.1").compare("1.0.0-alpha.beta"), -1);
  assert.deepEqual(new SemVer("1.0.0-beta.11").compare("1.0.0-beta.2"), 1);
  assert.deepEqual(new SemVer("1.0.0-rc.1").compare("1.0.0"), -1);
  assert.deepEqual(new SemVer("1.2.3-alpha.0.pr.1").comparePre("9.9.9-alpha.0.pr.1"), 0);
});

test("Prerelease numbers of more digits than a safe integer are ordered by value", () => {
  assert.deepEqual(new SemVer("2.4.0-nightly.20261219093015124").compare("2.4.0-nightly.20261219093015123"), 1);
  assert.deepEqual(new SemVer("2.4.0-nightly.20261219093015123").compare("2.4.0-nightly.20261219093015124"), -1);
  assert.deepEqual(new SemVer("1.0.0-9007199254740993").compare("1.0.0-9007199254740992"), 1);
  assert.deepEqual(new SemVer("1.0.0-99999999999999999999").compare("1.0.0-100000000000000000000"), -1);
});

test("A long prerelease number keeps its place among other identifiers", () => {
  assert.deepEqual(new SemVer("1.0.0-99999999999999999999").compare("1.0.0-alpha"), -1);
  assert.deepEqual(new SemVer("1.0.0-alpha.99999999999999999999").compare("1.0.0-alpha.100000000000000000000"), -1);
  assert.deepEqual(new SemVer("1.0.0-20261219093015123").compare("1.0.0-20261219093015123.1"), -1);
  assert.deepEqual(new SemVer("1.0.0-20261219093015124").compare("1.0.0-20261219093015123.1"), 1);
});
