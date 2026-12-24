import assert from "node:assert/strict";
import { test } from "node:test";
import { compareBuild } from "semver/functions/compare-build";
import { rsort } from "semver/functions/rsort";
import { sort } from "semver/functions/sort";

test("Equal versions are ordered by their build metadata", () => {
  assert.deepEqual(compareBuild("1.0.0+0", "1.0.0"), 1);
  assert.deepEqual(compareBuild("1.0.0", "1.0.0+0"), -1);
  assert.deepEqual(compareBuild("1.0.1", "1.0.0+9"), 1);
  assert.deepEqual(compareBuild("1.0.0+1.0", "1.0.0+1"), 1);
});

test("A list is sorted in place", () => {
  const list = ["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"];
  assert.deepEqual(sort(list) === list, true);
  assert.deepEqual(list, ["0.1.2", "1.2.3", "1.2.3+0", "1.2.3+1", "5.9.6"]);
  assert.deepEqual(rsort(["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"]), ["5.9.6", "1.2.3+1", "1.2.3+0", "1.2.3", "0.1.2"]);
});

test("Nightlies numbered past a safe integer are sorted", () => {
  assert.deepEqual(
    sort(["2.4.0-nightly.20261219093015124", "2.4.0-nightly.20261219093015122", "2.4.0-nightly.20261219093015123"]),
    ["2.4.0-nightly.20261219093015122", "2.4.0-nightly.20261219093015123", "2.4.0-nightly.20261219093015124"],
  );
  assert.deepEqual(rsort(["2.4.0-nightly.20261219093015123", "2.4.0-nightly.20261219093015124", "2.4.0"]), [
    "2.4.0",
    "2.4.0-nightly.20261219093015124",
    "2.4.0-nightly.20261219093015123",
  ]);
});

test("Build numbers past a safe integer are ordered by value", () => {
  assert.deepEqual(compareBuild("1.0.0+20261219093015124", "1.0.0+20261219093015123"), 1);
  assert.deepEqual(compareBuild("1.0.0+build.9007199254740993", "1.0.0+build.9007199254740992"), 1);
  assert.deepEqual(rsort(["1.0.0+20261219093015123", "1.0.0+20261219093015124"]), [
    "1.0.0+20261219093015124",
    "1.0.0+20261219093015123",
  ]);
});
