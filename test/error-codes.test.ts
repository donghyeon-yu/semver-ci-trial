import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { cmp } from "semver/functions/cmp";
import { compare } from "semver/functions/compare";
import { diff } from "semver/functions/diff";
import { major } from "semver/functions/major";
import { parse } from "semver/functions/parse";
import type { ErrorCode } from "semver/internal/coded-type-error";
import { gtr } from "semver/ranges/gtr";
import { intersects } from "semver/ranges/intersects";
import { minVersion } from "semver/ranges/min-version";
import { outside } from "semver/ranges/outside";
import { toComparators } from "semver/ranges/to-comparators";

const throwsWithCode = (act: () => unknown, code: ErrorCode, message: string) =>
  assert.throws(act, { name: "TypeError", code, message });

test("A value that is not a text or a text that is too long has the code of a version", () => {
  throwsWithCode(() => new SemVer(1.2), "ERR_INVALID_VERSION", 'Invalid version. Must be a string. Got type "number".');
  throwsWithCode(() => new SemVer(null), "ERR_INVALID_VERSION", 'Invalid version. Must be a string. Got type "object".');
  throwsWithCode(() => new SemVer("1".repeat(254) + ".0.0"), "ERR_INVALID_VERSION", "version is longer than 256 characters");
});

test("A text not in the form of a version has the code of a version", () => {
  throwsWithCode(() => new SemVer("1.2"), "ERR_INVALID_VERSION", "Invalid Version: 1.2");
  throwsWithCode(() => new SemVer("=1.2.3"), "ERR_INVALID_VERSION", "Invalid Version: =1.2.3");
  throwsWithCode(() => new SemVer("1.2.3foo", { loose: false }), "ERR_INVALID_VERSION", "Invalid Version: 1.2.3foo");
});

test("Each number that is too large has the code of a version", () => {
  throwsWithCode(() => new SemVer("9007199254740992.0.0"), "ERR_INVALID_VERSION", "Invalid major version");
  throwsWithCode(() => new SemVer("0.9007199254740992.0"), "ERR_INVALID_VERSION", "Invalid minor version");
  throwsWithCode(() => new SemVer("0.0.9007199254740992"), "ERR_INVALID_VERSION", "Invalid patch version");
  throwsWithCode(
    () => new SemVer("0.0.1", true).compare("0.0.9007199254740992"),
    "ERR_INVALID_VERSION",
    "Invalid patch version"
  );
});

test("A comparator that cannot be read has the code of a comparator", () => {
  throwsWithCode(() => new Comparator("foo bar baz"), "ERR_INVALID_COMPARATOR", "Invalid comparator: foo bar baz");
  throwsWithCode(() => new Comparator(">=01.2.3"), "ERR_INVALID_COMPARATOR", "Invalid comparator: >=01.2.3");
  throwsWithCode(() => new Range("1.2.3 || blerg"), "ERR_INVALID_COMPARATOR", "Invalid comparator: blerg");
});

test("A loose comparator that cannot be read has the code of a comparator", () => {
  throwsWithCode(() => new Comparator(">=1.2.3 junk", true), "ERR_INVALID_COMPARATOR", "Invalid comparator: >=1.2.3 junk");
  throwsWithCode(() => new Comparator("~1.2.3", { loose: true }), "ERR_INVALID_COMPARATOR", "Invalid comparator: ~1.2.3");
  throwsWithCode(() => new Comparator("1.2.3 || 2.0.0"), "ERR_INVALID_COMPARATOR", "Invalid comparator: 1.2.3 || 2.0.0");
});

test("A comparator or a range that holds a version too large has the code of a version", () => {
  throwsWithCode(() => new Comparator(">=9007199254740992.0.0"), "ERR_INVALID_VERSION", "Invalid major version");
  throwsWithCode(() => new Range("^1.2.3 || 9007199254740992.0.0"), "ERR_INVALID_VERSION", "Invalid major version");
  throwsWithCode(() => new Range("<=1.2.3 9007199254740992.0.0", true), "ERR_INVALID_VERSION", "Invalid major version");
});

test("A range left without a set has the code of a range", () => {
  throwsWithCode(() => new Range("sadf||asdf", { loose: true }), "ERR_INVALID_RANGE", "Invalid SemVer Range: sadf||asdf");
  throwsWithCode(() => new Range("bad ^x bad", true), "ERR_INVALID_RANGE", "Invalid SemVer Range: bad ^x bad");
  throwsWithCode(() => new Range("1.2.3-dev= 1", true), "ERR_INVALID_RANGE", "Invalid SemVer Range: 1.2.3-dev= 1");
});

test("An operator that is not known has the code of an operator", () => {
  const messageOfHilo = 'Must provide a hilo val of "<" or ">"';
  throwsWithCode(() => cmp("1.2.3", "a frog", "4.5.6"), "ERR_INVALID_OPERATOR", "Invalid operator: a frog");
  throwsWithCode(() => cmp("1.2.3", "=>", "4.5.6"), "ERR_INVALID_OPERATOR", "Invalid operator: =>");
  throwsWithCode(() => outside("1.2.3", ">1.5.0", "blerg"), "ERR_INVALID_OPERATOR", messageOfHilo);
  throwsWithCode(() => outside("1.2.3", ">1.5.0", ">="), "ERR_INVALID_OPERATOR", messageOfHilo);
});

test("An argument that is not a comparator or a range has the code of a wrong type", () => {
  throwsWithCode(() => new Comparator(">=1.2.3").intersects("1.2.3"), "ERR_INVALID_ARG_TYPE", "a Comparator is required");
  throwsWithCode(() => new Range("1.0.0").intersects(">=1.0.0"), "ERR_INVALID_ARG_TYPE", "a Range is required");
  throwsWithCode(() => new Range("1.0.0").intersects(new Comparator("1.0.0")), "ERR_INVALID_ARG_TYPE", "a Range is required");
});

test("A function on versions that lets an error through keeps its code", () => {
  throwsWithCode(() => parse("bad", null, true), "ERR_INVALID_VERSION", "Invalid Version: bad");
  throwsWithCode(() => diff("1.2.3", "1.2"), "ERR_INVALID_VERSION", "Invalid Version: 1.2");
  throwsWithCode(() => compare("=1.2.3", "1.2.3"), "ERR_INVALID_VERSION", "Invalid Version: =1.2.3");
  throwsWithCode(() => major("1.2"), "ERR_INVALID_VERSION", "Invalid Version: 1.2");
});

test("A function on ranges that lets an error through keeps its code", () => {
  throwsWithCode(() => toComparators("1.2.3 || blerg"), "ERR_INVALID_COMPARATOR", "Invalid comparator: blerg");
  throwsWithCode(() => minVersion("blerg"), "ERR_INVALID_COMPARATOR", "Invalid comparator: blerg");
  throwsWithCode(() => intersects("1.x", "sadf||asdf", true), "ERR_INVALID_RANGE", "Invalid SemVer Range: sadf||asdf");
  throwsWithCode(() => gtr("1.2", "^1.0.0"), "ERR_INVALID_VERSION", "Invalid Version: 1.2");
});

test("The errors of an increment have no code", () => {
  let thrown = null;
  try {
    new SemVer("1.2.3").inc("fake");
  } catch (error) {
    thrown = error;
  }
  assert.deepEqual(thrown.name, "Error");
  assert.deepEqual(thrown.message, "invalid increment argument: fake");
  assert.deepEqual(thrown.code, undefined);
});
