import assert from "node:assert/strict";
import { test } from "node:test";
import { compareIdentifiers, rcompareIdentifiers } from "semver/internal/identifiers";

test("Identifiers of digits compare as numbers", () => {
  assert.deepEqual(compareIdentifiers("2", "10"), -1);
  assert.deepEqual(compareIdentifiers(10, 2), 1);
  assert.deepEqual(compareIdentifiers("01", 1), 0);
  assert.deepEqual(compareIdentifiers(1, 1), 0);
  assert.deepEqual(compareIdentifiers("20261219093015124", "20261219093015123"), 1);
});

test("An identifier of digits comes before one with other characters", () => {
  assert.deepEqual(compareIdentifiers("999", "alpha"), -1);
  assert.deepEqual(compareIdentifiers("beta", "1"), 1);
  assert.deepEqual(compareIdentifiers("alpha", "beta"), -1);
  assert.deepEqual(compareIdentifiers("beta", "Beta"), 1);
  assert.deepEqual(rcompareIdentifiers("alpha", "beta"), 1);
  assert.deepEqual(rcompareIdentifiers("0", "0"), 0);
});

test("Identifiers of more digits than a safe integer compare exactly", () => {
  assert.deepEqual(compareIdentifiers("9007199254740993", "9007199254740992"), 1);
  assert.deepEqual(compareIdentifiers("12345678901234567890", "12345678901234567891"), -1);
  assert.deepEqual(compareIdentifiers("100000000000000000000", "99999999999999999999"), 1);
  assert.deepEqual(compareIdentifiers("0009007199254740993", "9007199254740993"), 0);
  assert.deepEqual(rcompareIdentifiers("20261219093015124", "20261219093015123"), -1);
});

test("The zeros that an identifier of digits starts with do not count", () => {
  assert.deepEqual(compareIdentifiers("0010", "9"), 1);
  assert.deepEqual(compareIdentifiers("000", "0"), 0);
  assert.deepEqual(compareIdentifiers("007", "0007"), 0);
  assert.deepEqual(compareIdentifiers("00020261219093015123", "20261219093015124"), -1);
});

test("A number compares exactly with a long text of digits", () => {
  assert.deepEqual(compareIdentifiers(9007199254740991, "9007199254740993"), -1);
  assert.deepEqual(compareIdentifiers("20261219093015123", 5), 1);
  assert.deepEqual(compareIdentifiers(42, "00042"), 0);
});
