import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("A prerelease is added or raised", () => {
  assert.deepEqual(new SemVer("1.2.3").inc("premajor").version, "2.0.0-0");
  assert.deepEqual(new SemVer("1.2.3").inc("preminor").version, "1.3.0-0");
  assert.deepEqual(new SemVer("1.2.3").inc("prepatch").version, "1.2.4-0");
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease").version, "1.2.4-0");
  assert.deepEqual(new SemVer("1.2.4-0").inc("prerelease").version, "1.2.4-1");
  assert.deepEqual(new SemVer("1.2.3-alpha").inc("prerelease").version, "1.2.3-alpha.0");
  assert.deepEqual(new SemVer("1.2.3-alpha.1.beta").inc("prerelease").version, "1.2.3-alpha.2.beta");
});

test("A prerelease is named by an identifier", () => {
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease", "beta").version, "1.2.4-beta.0");
  assert.deepEqual(new SemVer("1.2.4-beta.0").inc("prerelease", "beta").version, "1.2.4-beta.1");
  assert.deepEqual(new SemVer("1.2.4-alpha.3").inc("prerelease", "beta").version, "1.2.4-beta.0");
  assert.deepEqual(new SemVer("1.2.3").inc("premajor", "rc", "1").version, "2.0.0-rc.1");
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease", "dev", false).version, "1.2.4-dev");
});

test("A wrong identifier throws and changes nothing", () => {
  const v = new SemVer("1.0.0");
  assert.throws(() => v.inc("prerelease", "hot/mess"), { name: "Error", message: "invalid identifier: hot/mess" });
  assert.deepEqual(v.version, "1.0.0");
  assert.throws(() => new SemVer("1.2.3").inc("prerelease", "", false), { name: "Error", message: "invalid increment argument: identifier is empty" });
  assert.throws(() => new SemVer("1.2.3-dev").inc("prerelease", "dev", false), { name: "Error", message: "invalid increment argument: identifier already exists" });
});

test("An identifier that comes before the prerelease throws", () => {
  assert.throws(() => new SemVer("1.2.4-rc.1").inc("prerelease", "beta"), { name: "Error", message: "invalid increment argument: prerelease beta.0 is lower than rc.1" });
  assert.throws(() => new SemVer("1.2.4-beta.3").inc("pre", "alpha"), { name: "Error", message: "invalid increment argument: prerelease alpha.0 is lower than beta.3" });
  assert.throws(() => new SemVer("1.2.3-alpha.beta").inc("prerelease", "alpha"), { name: "Error", message: "invalid increment argument: prerelease alpha.0 is lower than alpha.beta" });
});

test("An identifier without a base that comes before the prerelease throws", () => {
  assert.throws(() => new SemVer("1.2.3-beta").inc("prerelease", "alpha", false), { name: "Error", message: "invalid increment argument: prerelease alpha is lower than beta" });
  assert.throws(() => new SemVer("1.2.3-rc.2").inc("prerelease", "beta", "1"), { name: "Error", message: "invalid increment argument: prerelease beta.1 is lower than rc.2" });
  assert.deepEqual(new SemVer("1.2.3-beta.1").inc("prerelease", "beta", false).version, "1.2.3-beta.2");
});

test("An increment that would go down leaves the version as it was", () => {
  const v = new SemVer("1.2.4-rc.1+build.7");
  assert.throws(() => v.inc("prerelease", "beta"), { name: "Error", message: "invalid increment argument: prerelease beta.0 is lower than rc.1" });
  assert.deepEqual(v.version, "1.2.4-rc.1");
  assert.deepEqual(v.prerelease, ["rc", 1]);
  assert.deepEqual(v.raw, "1.2.4-rc.1+build.7");
  assert.deepEqual(v.inc("prerelease", "rc").version, "1.2.4-rc.2");
});

test("An identifier that comes after the prerelease is taken", () => {
  assert.deepEqual(new SemVer("1.2.4-beta.3").inc("prerelease", "rc").version, "1.2.4-rc.0");
  assert.deepEqual(new SemVer("1.2.4-1").inc("prerelease", "alpha").version, "1.2.4-alpha.0");
  assert.deepEqual(new SemVer("1.2.4-alpha.1").inc("pre", "alpha.beta").version, "1.2.4-alpha.beta.0");
  assert.deepEqual(new SemVer("1.2.4-rc.1").inc("prerelease").version, "1.2.4-rc.2");
});

test("An increment without an identifier never goes down", () => {
  assert.deepEqual(new SemVer("1.2.4-rc.1").inc("pre").version, "1.2.4-rc.2");
  assert.deepEqual(new SemVer("1.2.4-beta").inc("pre").version, "1.2.4-beta.0");
  assert.deepEqual(new SemVer("1.2.4-alpha.9").inc("prerelease", "alpha").version, "1.2.4-alpha.10");
  assert.deepEqual(new SemVer("1.2.4-alpha.beta").inc("prerelease").version, "1.2.4-alpha.beta.0");
});

test("A release type that raises the version takes any identifier", () => {
  assert.deepEqual(new SemVer("1.2.4-rc.1").inc("prepatch", "beta").version, "1.2.5-beta.0");
  assert.deepEqual(new SemVer("1.2.0-rc.1").inc("preminor", "alpha").version, "1.3.0-alpha.0");
  assert.deepEqual(new SemVer("2.0.0-rc.1").inc("premajor", "beta").version, "3.0.0-beta.0");
});
