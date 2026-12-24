import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { build } from "semver/functions/build";
import { major } from "semver/functions/major";
import { minor } from "semver/functions/minor";
import { patch } from "semver/functions/patch";
import { prerelease } from "semver/functions/prerelease";

test("The numbers of a version are read", () => {
  assert.deepEqual(major(" v8.2.3 "), 8);
  assert.deepEqual(minor("1.2.3"), 2);
  assert.deepEqual(patch("1.2.3-4"), 3);
  assert.deepEqual(major("=21.2.3", true), 21);
  assert.throws(() => major("1.2"), { name: "TypeError", message: "Invalid Version: 1.2" });
});

test("The prerelease of a version is read", () => {
  assert.deepEqual(prerelease("1.2.2-alpha.1"), ["alpha", 1]);
  assert.deepEqual(prerelease("0.6.1beta", true), ["beta"]);
  assert.deepEqual(prerelease("1.0.0"), null);
  assert.deepEqual(prerelease("~2.0.0-alpha.1"), null);
});

test("The build metadata of a version is read", () => {
  assert.deepEqual(build("3.4.1+sha.5114f85"), ["sha", "5114f85"]);
  assert.deepEqual(build("1.2.3-beta.1+exp.sha.5114f85"), ["exp", "sha", "5114f85"]);
  assert.deepEqual(build(" v1.2.3+build.5 "), ["build", "5"]);
});

test("Build identifiers stay texts as they are written", () => {
  assert.deepEqual(build("1.2.3+001.0010"), ["001", "0010"]);
  assert.deepEqual(build("1.2.3+" + "9".repeat(20)), ["99999999999999999999"]);
  assert.deepEqual(build("1.2.3+build.-1"), ["build", "-1"]);
});

test("A version without build metadata gives null", () => {
  assert.deepEqual(build("1.2.3"), null);
  assert.deepEqual(build("1.2.3-beta"), null);
  assert.deepEqual(build("not a version"), null);
  assert.deepEqual(build("1.2+build"), null);
  assert.deepEqual(build("~1.2.3+build"), null);
});

test("The build metadata of a loose version is read with the options", () => {
  assert.deepEqual(build("=1.2.3+b.1", true), ["b", "1"]);
  assert.deepEqual(build("=1.2.3+b.1"), null);
  assert.deepEqual(build("01.2.3+b.1", { loose: true }), ["b", "1"]);
  assert.deepEqual(build("1.2.3foo+b.1", true), ["b", "1"]);
});

test("The build metadata of a SemVer is read", () => {
  const v = new SemVer("1.2.3+build.5");
  assert.deepEqual(build(v), ["build", "5"]);
  assert.deepEqual(build(v) === v.build, true);
  assert.deepEqual(build(new SemVer("1.2.3")), null);
  assert.deepEqual(build(new SemVer("=1.2.3+b", true), false), ["b"]);
});
