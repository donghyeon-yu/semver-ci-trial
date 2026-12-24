import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { truncate } from "semver/functions/truncate";
import { RELEASE_TYPES } from "semver/internal/constants";

test("A version is cut down to a release type", () => {
  assert.deepEqual(truncate("1.2.3-foo", "patch"), "1.2.3");
  assert.deepEqual(truncate("1.2.3", "minor"), "1.2.0");
  assert.deepEqual(truncate("4.5.6-rc2+dadb0d", "major"), "4.0.0");
  assert.deepEqual(truncate("4.5.6-rc2+dadb0d", "prerelease"), "4.5.6-rc2");
  assert.deepEqual(truncate("4.5.6+dadb0d", "premajor"), "4.5.6");
});

test("A wrong type or version gives null", () => {
  assert.deepEqual(truncate("1.2.3", "fake"), null);
  assert.deepEqual(truncate("1.2.3", "pre"), null);
  assert.deepEqual(truncate("fake", "major"), null);
  assert.deepEqual(truncate(Object.freeze(new SemVer("1.2.3-beta")), "minor"), "1.2.0");
});

test("A version is cut down to its release", () => {
  assert.deepEqual(truncate("2.0.0-rc.3", "release"), "2.0.0");
  assert.deepEqual(truncate("4.5.6-rc2+dadb0d", "release"), "4.5.6");
  assert.deepEqual(truncate("1.2.3", "release"), "1.2.3");
  assert.deepEqual(truncate("0.0.1-0", "release"), "0.0.1");
});

test("A version is cut down to its release with the options", () => {
  assert.deepEqual(truncate("=1.2.3-beta", "release", true), "1.2.3");
  assert.deepEqual(truncate("=1.2.3-beta", "release"), null);
  assert.deepEqual(truncate("1.2.3-beta", "release", { includePrerelease: true }), "1.2.3");
  assert.deepEqual(truncate("1.2.3-beta.01", "release", { loose: true }), "1.2.3");
});

test("Cutting a version down to its release leaves the version given as it was", () => {
  const v = new SemVer("2.0.0-rc.3+build.9");

  assert.deepEqual(truncate(v, "release"), "2.0.0");
  assert.deepEqual(v.version, "2.0.0-rc.3");
  assert.deepEqual(v.prerelease, ["rc", 3]);
  assert.deepEqual(v.raw, "2.0.0-rc.3+build.9");
});

test("Each release type of the list is taken", () => {
  assert.deepEqual(
    RELEASE_TYPES.map((type) => truncate("1.2.3-rc.1+b", type)),
    ["1.0.0", "1.2.3-rc.1", "1.2.0", "1.2.3-rc.1", "1.2.3", "1.2.3-rc.1", "1.2.3-rc.1", "1.2.3"],
  );
  assert.deepEqual(
    RELEASE_TYPES.map((type) => truncate("1.2.3", type)),
    ["1.0.0", "1.2.3", "1.2.0", "1.2.3", "1.2.3", "1.2.3", "1.2.3", "1.2.3"],
  );
});
