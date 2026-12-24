import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { nextVersions } from "semver/functions/next-versions";

test("Each release type gives its next version", () => {
  assert.deepEqual(nextVersions("1.2.3-beta.1"), {
    major: "2.0.0",
    premajor: "2.0.0-0",
    minor: "1.3.0",
    preminor: "1.3.0-0",
    patch: "1.2.3",
    prepatch: "1.2.4-0",
    prerelease: "1.2.3-beta.2",
    release: "1.2.3",
  });
  assert.deepEqual(Object.keys(nextVersions("1.2.3")), [
    "major",
    "premajor",
    "minor",
    "preminor",
    "patch",
    "prepatch",
    "prerelease",
    "release",
  ]);
});

test("A release type that does not apply gives null", () => {
  assert.deepEqual(nextVersions("1.2.3").release, null);
  assert.deepEqual(nextVersions("1.2.3").patch, "1.2.4");
  assert.deepEqual(nextVersions("not a version"), {
    major: null,
    premajor: null,
    minor: null,
    preminor: null,
    patch: null,
    prepatch: null,
    prerelease: null,
    release: null,
  });
});

test("An identifier names the prereleases", () => {
  assert.deepEqual(nextVersions("1.2.3", "rc"), {
    major: "2.0.0",
    premajor: "2.0.0-rc.0",
    minor: "1.3.0",
    preminor: "1.3.0-rc.0",
    patch: "1.2.4",
    prepatch: "1.2.4-rc.0",
    prerelease: "1.2.4-rc.0",
    release: null,
  });
  assert.deepEqual(nextVersions("1.2.3", { loose: false }, "rc").prepatch, "1.2.4-rc.0");
});

test("A base follows an identifier given in place of the options", () => {
  assert.deepEqual(nextVersions("1.2.3", "rc", "1").premajor, "2.0.0-rc.1");
  assert.deepEqual(nextVersions("1.2.3", "rc", "1").prerelease, "1.2.4-rc.1");
  assert.deepEqual(nextVersions("1.2.3-rc.4", "rc", "1").prerelease, "1.2.3-rc.5");
});

test("The options are read as inc reads them", () => {
  assert.deepEqual(nextVersions("=1.2.3", true).patch, "1.2.4");
  assert.deepEqual(nextVersions("=1.2.3").patch, null);
  assert.deepEqual(nextVersions("=1.2.3-beta.1", { loose: true }).release, "1.2.3");
});

test("The version given does not change", () => {
  const v = new SemVer("1.2.3-beta.1+build.5");
  const next = nextVersions(v);
  assert.deepEqual(next.major, "2.0.0");
  assert.deepEqual(next.release, "1.2.3");
  assert.deepEqual(v.version, "1.2.3-beta.1");
  assert.deepEqual(v.raw, "1.2.3-beta.1+build.5");
});
