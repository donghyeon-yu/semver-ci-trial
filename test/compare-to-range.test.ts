import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { compareToRange } from "semver/ranges/compare-to-range";

test("A version is placed below, within or above a range", () => {
  assert.deepEqual(compareToRange("0.9.0", "^1.0.0"), -1);
  assert.deepEqual(compareToRange("1.5.0", "^1.0.0"), 0);
  assert.deepEqual(compareToRange("2.0.0", "^1.0.0"), 1);
  assert.deepEqual(compareToRange("2.5.0", "<1.0.0 || >=3.0.0"), 0);
});

test("A prerelease is placed by the bounds of the range", () => {
  assert.deepEqual(compareToRange("1.5.0-beta", "^1.0.0"), 0);
  assert.deepEqual(compareToRange("1.0.0-beta", "^1.0.0"), -1);
  assert.deepEqual(compareToRange("2.0.0-beta", "^1.0.0"), 1);
  assert.deepEqual(compareToRange("1.0.0-beta", "^1.0.0", { includePrerelease: true }), -1);
});

test("A range of one comparator places a version by its operator", () => {
  assert.deepEqual(compareToRange("1.2.3", ">1.2.3"), -1);
  assert.deepEqual(compareToRange("1.2.4", "<=1.2.3"), 1);
  assert.deepEqual(compareToRange("1.2.3", "1.2.3"), 0);
  assert.deepEqual(compareToRange("1.2.3", "*"), 0);
  assert.deepEqual(compareToRange("1.2.3", new Range(new Comparator(">=1.0.0"))), 0);
});

test("The options are read as outside reads them", () => {
  assert.deepEqual(compareToRange("=2.0.0", "^1.0.0", true), 1);
  assert.throws(() => compareToRange("=2.0.0", "^1.0.0"), { name: "TypeError", message: "Invalid Version: =2.0.0" });
  assert.throws(() => compareToRange("1.2.3", "blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
  assert.deepEqual(compareToRange(new SemVer("0.1.0"), "^1.0.0"), -1);
});
